"""Quick Rivalry: queue, match on closest score, timed battle. Clients poll every second."""
from datetime import timedelta, timezone
from typing import Literal
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import func, or_, select
from db import Duel, User, Workout, now
from main import current_user, get_db

router = APIRouter()
aware = lambda d: d if d.tzinfo else d.replace(tzinfo=timezone.utc)
score_of = lambda db, uid: db.scalar(select(func.coalesce(func.sum(Workout.reps), 0)).where(Workout.user_id == uid))

class Join(BaseModel):
    exercise: Literal["squat", "pushup", "curl"]
    seconds: Literal[60, 90, 120]

def view(d, u, db):
    mine = d.p1 == u.id
    other = db.get(User, d.p2 if mine else d.p1) if d.p2 else None
    start = aware(d.starts_at) if d.starts_at else None
    left = (start + timedelta(seconds=d.seconds) - now()).total_seconds() if start else None
    a, b = (d.s1, d.s2) if mine else (d.s2, d.s1)
    over = start is not None and left < -8  # short grace for the last update
    return {"id": d.id, "exercise": d.exercise, "seconds": d.seconds, "you": a, "them": b,
            "opponent": other and other.username, "opponent_gender": other and other.gender,
            "countdown": start and max(0, round((start - now()).total_seconds())), "left": start and max(0, round(left)),
            "result": ("draw" if a == b else "win" if a > b else "loss") if over else None}

def mine_or_404(db, duel_id, u):
    d = db.scalar(select(Duel).where(Duel.id == duel_id).with_for_update())
    if not d or u.id not in (d.p1, d.p2): raise HTTPException(404, "Match not found")
    return d

@router.post("/duels")
def join(body: Join, u=Depends(current_user), db=Depends(get_db)):
    fresh = now() - timedelta(seconds=10)  # only people still waiting on screen
    waiting = db.scalars(select(Duel).where(Duel.p2.is_(None), Duel.p1 != u.id, Duel.seen_at > fresh,
              Duel.exercise == body.exercise, Duel.seconds == body.seconds).with_for_update(skip_locked=True)).all()
    if waiting:
        score = score_of(db, u.id)
        d = min(waiting, key=lambda w: abs(score_of(db, w.p1) - score) - (now() - aware(w.created_at)).total_seconds())
        d.p2, d.starts_at = u.id, now() + timedelta(seconds=10)
    else:
        d = Duel(p1=u.id, exercise=body.exercise, seconds=body.seconds, seen_at=now())
        db.add(d)
    db.commit()
    return view(d, u, db)

@router.get("/duels")
def record(u=Depends(current_user), db=Depends(get_db)):
    rows = db.scalars(select(Duel).where(or_(Duel.p1 == u.id, Duel.p2 == u.id), Duel.p2.is_not(None)).order_by(Duel.id.desc()).limit(50))
    return [v for v in (view(d, u, db) for d in rows) if v["result"]]

@router.get("/duels/{duel_id}")
def poll(duel_id: int, u=Depends(current_user), db=Depends(get_db)):
    d = mine_or_404(db, duel_id, u)
    if not d.p2: d.seen_at = now()
    out = view(d, u, db); db.commit()
    return out

class Score(BaseModel):
    reps: int = Field(ge=0, le=200)

@router.post("/duels/{duel_id}/score")
def report(duel_id: int, body: Score, u=Depends(current_user), db=Depends(get_db)):
    d = mine_or_404(db, duel_id, u)
    elapsed = (now() - aware(d.starts_at)).total_seconds() if d.starts_at else -1
    if elapsed < 0 or elapsed > d.seconds + 8: raise HTTPException(409, "The match is not running")
    if body.reps > min(elapsed, d.seconds) * 1.2 + 1: raise HTTPException(422, "Too many reps too fast")
    if d.p1 == u.id: d.s1 = max(d.s1, body.reps)
    else: d.s2 = max(d.s2, body.reps)
    db.commit()
    return view(d, u, db)

@router.delete("/duels/{duel_id}", status_code=204)
def cancel(duel_id: int, u=Depends(current_user), db=Depends(get_db)):
    d = mine_or_404(db, duel_id, u)
    if not d.p2: db.delete(d); db.commit()
