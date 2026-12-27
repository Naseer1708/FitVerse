from datetime import timedelta
import mailer
from fastapi import BackgroundTasks, APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import func, or_, select
from sqlalchemy.exc import IntegrityError
from db import Friendship, Notification, User, Workout, now
from main import current_user, get_db, limit

router = APIRouter()

def stats(db, uid):
    rows = db.execute(select(Workout.exercise, func.sum(Workout.reps))
                      .where(Workout.user_id == uid).group_by(Workout.exercise)).all()
    by = {k: v for k, v in rows}
    ist = timedelta(hours=5, minutes=30)
    days = {(d + ist).date() for d in db.scalars(select(Workout.created_at).where(Workout.user_id == uid))}
    day = (now() + ist).date()
    if day not in days: day -= timedelta(days=1)  # today can still be completed
    streak = 0
    while day in days: streak, day = streak + 1, day - timedelta(days=1)
    return {"score": sum(by.values()), "streak": streak, **{k: by.get(k, 0) for k in ("squat", "pushup", "curl")}}

class Invite(BaseModel):
    username: str = Field(min_length=1, max_length=20)

@router.get("/friends")
def friends(u=Depends(current_user), db=Depends(get_db)):
    out = []
    for f in db.scalars(select(Friendship).where(or_(Friendship.low_id == u.id, Friendship.high_id == u.id))):
        other = db.get(User, f.high_id if f.low_id == u.id else f.low_id)
        out.append({"id": f.id, "username": other.username, "accepted": f.accepted,
                    "incoming": not f.accepted and f.requested_by != u.id,
                    "stats": stats(db, other.id) if f.accepted else None})
    return {"me": stats(db, u.id), "friends": out}

@router.post("/friends/requests", status_code=201)
def invite(body: Invite, tasks: BackgroundTasks, u=Depends(current_user), db=Depends(get_db)):
    limit(f"invite:{u.id}", 20, 3600)
    other = db.scalar(select(User).where(User.username == body.username.strip().lower()))
    if not other or other.id == u.id: raise HTTPException(404, "No other user with that username")
    low, high = sorted((u.id, other.id))
    db.add(Friendship(low_id=low, high_id=high, requested_by=u.id))
    db.add(Notification(user_id=other.id, kind="friend", title="New Friend Request", body=f"{u.username} sent you a friend request.", link="/friends"))
    try: db.commit()
    except IntegrityError: raise HTTPException(409, "You are already friends or a request is pending")
    tasks.add_task(mailer.send, other.email, f"{u.username} wants to be your FitVerse friend", f"Accept or reject: {mailer.APP_URL}/#/friends")
    return {"ok": True}

def mine(db, fid, u):
    f = db.get(Friendship, fid)
    if not f or u.id not in (f.low_id, f.high_id): raise HTTPException(404, "Request not found")
    return f

@router.post("/friends/requests/{fid}/accept")
def accept(fid: int, u=Depends(current_user), db=Depends(get_db)):
    f = mine(db, fid, u)
    if f.accepted:
        return {"ok": True}
    if f.requested_by == u.id: raise HTTPException(403, "Only the invited person can accept")
    f.accepted = True
    db.add(Notification(user_id=f.requested_by, kind="friend", title="Friend Request Accepted", body=f"{u.username} accepted your friend request.", link="/friends"))
    db.commit()
    return {"ok": True}

@router.delete("/friends/{fid}", status_code=204)
def remove(fid: int, u=Depends(current_user), db=Depends(get_db)):
    db.delete(mine(db, fid, u)); db.commit()
