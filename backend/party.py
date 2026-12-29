"""Squad lobbies (up to 4), quick match, invites, and who is online."""
from datetime import timedelta, timezone
from typing import Literal
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import delete, func, or_, select
from db import AvatarStyle, Friendship, Lobby, Member, Notification, Presence, User, Workout, now
from main import current_user, get_db

router = APIRouter()
SECONDS = 60
aware = lambda d: d if d.tzinfo else d.replace(tzinfo=timezone.utc)
cutoff = lambda s: now() - timedelta(seconds=s)

def person(db, uid):
    u, s = db.get(User, uid), db.get(AvatarStyle, uid)
    return {"username": u.username, "gender": u.gender,
            "style": {k: getattr(s, k) for k in ("top", "bottom", "skin", "band")} if s else None}

def friend_ids(db, uid):
    rows = db.scalars(select(Friendship).where(Friendship.accepted, or_(Friendship.low_id == uid, Friendship.high_id == uid)))
    return [f.high_id if f.low_id == uid else f.low_id for f in rows]

@router.post("/presence")
def presence(u=Depends(current_user), db=Depends(get_db)):
    db.merge(Presence(user_id=u.id, seen_at=now(), invite=(p := db.get(Presence, u.id)) and p.invite)); db.commit()
    online = db.scalars(select(Presence.user_id).where(Presence.user_id.in_(friend_ids(db, u.id)), Presence.seen_at > cutoff(30)))
    mine = db.get(Presence, u.id)
    return {"friends": [person(db, i) for i in online], "invite": mine.invite}

def view(db, lobby, u):
    db.execute(delete(Member).where(Member.seen_at < cutoff(15)), execution_options={"synchronize_session": False})
    rows = db.scalars(select(Member).where(Member.lobby_id == lobby.id).order_by(Member.joined_at)).all()
    host = rows[0].user_id if rows else None
    start = aware(lobby.starts_at) if lobby.starts_at else None
    return {"id": lobby.id, "exercise": lobby.exercise, "host": host == u.id,
            "countdown": start and max(0, round((start - now()).total_seconds())),
            "left": start and max(0, round((start + timedelta(seconds=SECONDS) - now()).total_seconds())),
            "members": [{**person(db, m.user_id), "reps": m.reps, "me": m.user_id == u.id} for m in rows]}

def enter(db, lobby, u):
    db.execute(delete(Member).where(or_(Member.user_id == u.id, Member.seen_at < cutoff(15))), execution_options={"synchronize_session": False})
    if db.scalar(select(func.count()).select_from(Member).where(Member.lobby_id == lobby.id)) >= 4:
        raise HTTPException(409, "That lobby is full")
    db.add(Member(user_id=u.id, lobby_id=lobby.id, seen_at=now())); db.commit()

def member(db, lid, u):
    m, lobby = db.get(Member, u.id), db.get(Lobby, lid)
    if not m or not lobby or m.lobby_id != lid: raise HTTPException(404, "You are no longer in this lobby")
    return m, lobby

class New(BaseModel):
    exercise: Literal["squat", "pushup", "curl", "lunge", "press", "jj"]
    public: bool = True

@router.post("/party")
def match(body: New, u=Depends(current_user), db=Depends(get_db)):
    if body.public:
        for lobby in db.scalars(select(Lobby).where(Lobby.public, Lobby.exercise == body.exercise, Lobby.starts_at.is_(None)).order_by(Lobby.id.desc()).limit(20).with_for_update(skip_locked=True)):
            n = db.scalar(select(func.count()).select_from(Member).where(Member.lobby_id == lobby.id, Member.seen_at > cutoff(15)))
            if 0 < n < 2:  # quick match is a duel
                enter(db, lobby, u); return view(db, lobby, u)
    lobby = Lobby(exercise=body.exercise, public=body.public); db.add(lobby); db.flush()
    enter(db, lobby, u)
    return view(db, lobby, u)

@router.get("/party/{lid}")
def poll(lid: int, u=Depends(current_user), db=Depends(get_db)):
    m, lobby = member(db, lid, u); m.seen_at = now()
    out = view(db, lobby, u); db.commit(); return out

class Name(BaseModel):
    username: str

@router.post("/party/{lid}/invite")
def invite(lid: int, body: Name, u=Depends(current_user), db=Depends(get_db)):
    member(db, lid, u)
    uname = body.username.strip().lower()
    other = db.scalar(select(User).where(User.username == uname))
    if not other or other.id not in friend_ids(db, u.id):
        raise HTTPException(404, "Add this athlete as a friend first to invite them")
    p = db.get(Presence, other.id)
    if p:
        p.invite = lid
    else:
        db.add(Presence(user_id=other.id, seen_at=cutoff(60), invite=lid))
    db.add(Notification(
        user_id=other.id,
        kind="invite",
        title="Squad Battle Invite",
        body=f"{u.username} invited you to join their 3D Squad Lobby.",
        link="/rivalry",
    ))
    db.commit()
    return {"ok": True, "online": bool(p and aware(p.seen_at) > cutoff(30))}

@router.post("/party/{lid}/join")
def join(lid: int, u=Depends(current_user), db=Depends(get_db)):
    p, lobby = db.get(Presence, u.id), db.get(Lobby, lid)
    if not lobby or not p or p.invite != lid: raise HTTPException(403, "You need an invite for this lobby")
    p.invite = None
    enter(db, lobby, u); return view(db, lobby, u)

@router.post("/party/{lid}/start")
def start(lid: int, u=Depends(current_user), db=Depends(get_db)):
    _, lobby = member(db, lid, u)
    if not view(db, lobby, u)["host"]: raise HTTPException(403, "Only the host can start")
    lobby.starts_at = now() + timedelta(seconds=8)
    for m in db.scalars(select(Member).where(Member.lobby_id == lid)): m.reps = 0
    db.commit(); return view(db, lobby, u)

class Reps(BaseModel):
    reps: int = Field(ge=0, le=200)

@router.post("/party/{lid}/reps")
def reps(lid: int, body: Reps, u=Depends(current_user), db=Depends(get_db)):
    m, lobby = member(db, lid, u)
    t = (now() - aware(lobby.starts_at)).total_seconds() if lobby.starts_at else -1
    if t < 0 or t > SECONDS + 8 or body.reps > min(t, SECONDS) * 1.2 + 1: raise HTTPException(422, "Rep count rejected")
    m.reps, m.seen_at = max(m.reps, body.reps), now()
    out = view(db, lobby, u); db.commit(); return out

# chat, voice-call setup and current exercise; kept in memory (one server process)
chats, signals, doing = {}, {}, {}

class Talk(BaseModel):
    text: str = Field(default="", max_length=200)
    exercise: str = Field(default="", max_length=10)
    send: list[dict] = Field(default=[], max_length=6)

@router.post("/party/{lid}/talk")
def talk(lid: int, body: Talk, u=Depends(current_user), db=Depends(get_db)):
    member(db, lid, u)
    if body.text.strip(): chats[lid] = [*chats.get(lid, []), {"from": u.username, "text": body.text.strip()}][-30:]
    if body.exercise: doing[u.id] = body.exercise; doing[u.username] = body.exercise
    for s in body.send:
        if len(str(s)) < 12000: signals.setdefault((lid, str(s.get("to"))), []).append({"from": u.username, "data": s.get("data")})
    return {"chat": chats.get(lid, []), "signals": signals.pop((lid, u.username), []), "doing": {k: v for k, v in doing.items() if isinstance(k, str)}}

@router.delete("/party", status_code=204)
def leave(u=Depends(current_user), db=Depends(get_db)):
    db.execute(delete(Member).where(Member.user_id == u.id)); db.commit()
