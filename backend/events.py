"""Competitions: the automatic Sunday Weekly Clash plus admin-scheduled events."""
from datetime import datetime, timedelta, timezone
from typing import Literal
import mailer
from fastapi import BackgroundTasks, APIRouter, Depends, HTTPException
from pydantic import AwareDatetime, BaseModel, Field
from sqlalchemy import func, select
from db import Event, Notification, User, Workout, now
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

@router.get("/events/{event_id}")
def event_detail(event_id: str, u=Depends(current_user), db=Depends(get_db)):
    if event_id == "weekly":
        e = weekly_clash()
    else:
        try:
            row = db.get(Event, int(event_id))
        except ValueError:
            raise HTTPException(404, "Contest not found")
        if not row:
            raise HTTPException(404, "Contest not found")
        e = {"id": row.id, "title": row.title, "exercise": row.exercise, "start": aware(row.starts_at), "end": aware(row.ends_at)}
    score = func.sum(Workout.reps)
    q = select(User.id, User.username, User.gender, score).join(Workout).where(
        Workout.created_at >= e["start"].astimezone(timezone.utc),
        Workout.created_at < e["end"].astimezone(timezone.utc),
    )
    if e["exercise"] != "any":
        q = q.where(Workout.exercise == e["exercise"])
    rows = db.execute(q.group_by(User.id, User.username, User.gender).order_by(score.desc(), User.id).limit(25)).all()
    leaders = [{"user_id": uid, "username": name, "gender": gender, "reps": reps, "me": uid == u.id, "crown": i == 0 and reps > 0}
               for i, (uid, name, gender, reps) in enumerate(rows)]
    top_reps = leaders[0]["reps"] if leaders else 0
    target = max(100, int((top_reps * 1.25) // 10 * 10 + 10))
    finished = now() >= e["end"].astimezone(timezone.utc)
    return {
        **e,
        "badge_name": f"{e['title']} Champion",
        "target_reps": target,
        "finished": finished,
        "crown_holder": leaders[0]["username"] if leaders and leaders[0]["reps"] > 0 else None,
        "me_reps": next((r["reps"] for r in leaders if r["me"]), 0),
        "earned_badge": bool(leaders and leaders[0]["me"] and leaders[0]["reps"] > 0),
        "leaders": leaders,
    }

class EventIn(BaseModel):
    title: str = Field(min_length=3, max_length=60)
    exercise: Literal["any", "squat", "pushup", "curl", "lunge", "press", "jj"] = "any"
    starts_at: AwareDatetime
    minutes: int = Field(ge=10, le=10080)

@router.post("/admin/events", status_code=201)
def create(body: EventIn, tasks: BackgroundTasks, _=Depends(admin), db=Depends(get_db)):
    start = body.starts_at.astimezone(timezone.utc)
    end = start + timedelta(minutes=body.minutes)
    if end <= now(): raise HTTPException(422, "That competition would already be over")
    ev = Event(title=body.title, exercise=body.exercise, starts_at=start, ends_at=end)
    db.add(ev)
    db.flush()
    for uid, email in db.execute(select(User.id, User.email).limit(200)).all():
        db.add(Notification(user_id=uid, kind="contest", title=f"New Contest: {body.title}",
                            body=f"Starts {start.astimezone(IST):%d %b, %I:%M %p} IST · Win the {body.title} Badge!", link=f"/events/{ev.id}"))
        tasks.add_task(mailer.send, email, f"New competition: {body.title}", f"Starts {start.astimezone(IST):%d %b, %I:%M %p} IST. {mailer.APP_URL}/#/events/{ev.id}")
    db.commit()
    return {"ok": True, "id": ev.id}

@router.delete("/admin/events/{event_id}", status_code=204)
def delete(event_id: int, _=Depends(admin), db=Depends(get_db)):
    e = db.get(Event, event_id)
    if not e: raise HTTPException(404, "Competition not found")
    db.delete(e); db.commit()
