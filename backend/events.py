"""Competitions: the automatic Sunday Weekly Clash plus admin-scheduled events."""
from datetime import datetime, timedelta, timezone
from typing import Literal
import mailer
from fastapi import BackgroundTasks, APIRouter, Depends, HTTPException
from pydantic import AwareDatetime, BaseModel, Field
from sqlalchemy import func, select
from db import Event, User, Workout, now
from main import admin, current_user, get_db

router = APIRouter()
IST = timezone(timedelta(hours=5, minutes=30))
aware = lambda d: d if d.tzinfo else d.replace(tzinfo=timezone.utc)  # SQLite drops the zone

def weekly_clash():
    t = now().astimezone(IST)
    start = (t + timedelta(days=(6 - t.weekday()) % 7)).replace(hour=6, minute=0, second=0, microsecond=0)
    if t >= start + timedelta(hours=3): start += timedelta(days=7)
    return {"id": None, "title": "Weekly Clash", "exercise": "any", "start": start, "end": start + timedelta(hours=3)}

@router.get("/events")
def events(u=Depends(current_user), db=Depends(get_db)):
    rows = db.scalars(select(Event).where(Event.ends_at > now() - timedelta(days=7)).order_by(Event.starts_at).limit(20))
    out = [weekly_clash()] + [{"id": e.id, "title": e.title, "exercise": e.exercise,
                              "start": aware(e.starts_at), "end": aware(e.ends_at)} for e in rows]
    for e in out:
        score = func.sum(Workout.reps)
        q = select(User.username, score).join(Workout).where(
            Workout.created_at >= e["start"].astimezone(timezone.utc), Workout.created_at < e["end"].astimezone(timezone.utc))
        if e["exercise"] != "any": q = q.where(Workout.exercise == e["exercise"])
        e["leaders"] = [{"username": n, "reps": r} for n, r in db.execute(q.group_by(User.id).order_by(score.desc()).limit(5))]
    return sorted(out, key=lambda e: e["start"])

class EventIn(BaseModel):
    title: str = Field(min_length=3, max_length=60)
    exercise: Literal["any", "squat", "pushup", "curl"] = "any"
    starts_at: AwareDatetime
    minutes: int = Field(ge=10, le=10080)

@router.post("/admin/events", status_code=201)
def create(body: EventIn, tasks: BackgroundTasks, _=Depends(admin), db=Depends(get_db)):
    start = body.starts_at.astimezone(timezone.utc)
    end = start + timedelta(minutes=body.minutes)
    if end <= now(): raise HTTPException(422, "That competition would already be over")
    db.add(Event(title=body.title, exercise=body.exercise, starts_at=start, ends_at=end)); db.commit()
    for email in db.scalars(select(User.email).limit(200)):
        tasks.add_task(mailer.send, email, f"New competition: {body.title}", f"Starts {start.astimezone(IST):%d %b, %I:%M %p} IST. {mailer.APP_URL}/#/events")
    return {"ok": True}

@router.delete("/admin/events/{event_id}", status_code=204)
def delete(event_id: int, _=Depends(admin), db=Depends(get_db)):
    e = db.get(Event, event_id)
    if not e: raise HTTPException(404, "Competition not found")
    db.delete(e); db.commit()
