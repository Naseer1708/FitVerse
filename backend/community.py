"""Global chat (moderated by Sarvam Prism, translated by Mayura) and admin moderation."""
from typing import Literal
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, UploadFile
from pydantic import BaseModel, Field
from sqlalchemy import func, select
import mailer
from db import Message, Moderation, Notification, User, Workout
from features import sarvam
from main import admin, current_user, get_db, limit

router = APIRouter()

def find(node, key):
    if isinstance(node, dict):
        if key in node: return node[key]
        node = list(node.values())
    for child in node if isinstance(node, list) else []:
        got = find(child, key)
        if got is not None: return got

def abusive(text):
    try:
        out = sarvam("v2/systemone", json={"model": "sarvam-prism", "state": text, "questions": {
            "bad": {"type": "noul", "instructions": "Is this chat message abusive, hateful, sexual, threatening or spam?"}}})
        return (find(out, "noul") or 0) > 0.7
    except HTTPException:
        return False  # chat keeps working if Prism is unavailable; users can still report

class Say(BaseModel):
    text: str = Field(min_length=1, max_length=300)

@router.get("/chat")
def read(u=Depends(current_user), db=Depends(get_db)):
    rows = db.execute(select(Message, User.username).join(User).where(Message.reports < 3).order_by(Message.id.desc()).limit(40)).all()
    return [{"id": m.id, "text": m.text, "username": n, "me": m.user_id == u.id} for m, n in reversed(rows)]

@router.post("/chat", status_code=201)
def post(body: Say, u=Depends(current_user), db=Depends(get_db)):
    limit(f"chat:{u.id}", 10, 60)
    if abusive(body.text): raise HTTPException(422, "That message was blocked by moderation")
    db.add(Message(user_id=u.id, text=body.text.strip())); db.commit()
    return {"ok": True}

class To(BaseModel):
    language: Literal["en-IN", "hi-IN", "bn-IN", "ta-IN", "te-IN", "kn-IN", "ml-IN", "mr-IN", "gu-IN", "pa-IN", "od-IN", "as-IN", "ur-IN", "ne-IN", "kok-IN", "mai-IN", "sd-IN", "sa-IN", "doi-IN"]

TEXT_ONLY_CHAT = ("as-IN", "ur-IN", "ne-IN", "kok-IN", "mai-IN", "sd-IN", "sa-IN", "doi-IN")

@router.post("/chat/{mid}/translate")
def translate(mid: int, body: To, u=Depends(current_user), db=Depends(get_db)):
    limit(f"tr:{u.id}", 30, 60)
    m = db.get(Message, mid)
    if not m: raise HTTPException(404, "Message not found")
    model = "sarvam-translate:v1" if body.language in TEXT_ONLY_CHAT else "mayura:v1"
    return {"text": sarvam("translate", json={"input": m.text, "source_language_code": "auto",
            "target_language_code": body.language, "model": model})["translated_text"], "model": model}

@router.post("/chat/{mid}/report")
def report(mid: int, u=Depends(current_user), db=Depends(get_db)):
    limit(f"report:{u.id}:{mid}", 1, 86400)
    m = db.get(Message, mid)
    if not m: raise HTTPException(404, "Message not found")
    m.reports += 1; db.commit()
    return {"ok": True}

@router.get("/admin/overview")
def overview(_=Depends(admin), db=Depends(get_db)):
    reps = {i: (n, r) for i, n, r in db.execute(select(Workout.user_id, func.count(), func.sum(Workout.reps)).group_by(Workout.user_id))}
    flags = dict(db.execute(select(Message.user_id, func.sum(Message.reports)).group_by(Message.user_id)).all())
    blocked = set(db.scalars(select(Moderation.user_id).where(Moderation.blocked)))
    return [{"id": x.id, "username": x.username, "email": x.email, "country": x.country, "role": x.role,
             "workouts": reps.get(x.id, (0, 0))[0], "reps": reps.get(x.id, (0, 0))[1], "reports": flags.get(x.id, 0),
             "blocked": x.id in blocked} for x in db.scalars(select(User).order_by(User.id).limit(500))]

class Action(BaseModel):
    action: Literal["warn", "block", "unblock"]

@router.post("/chat/dictate")
def dictate(file: UploadFile, u=Depends(current_user)):
    limit(f"dictate:{u.id}", 20, 60)
    kind = (file.content_type or "audio/webm").split(";")[0]
    data = file.file.read(2_000_001)
    if len(data) > 2_000_000: raise HTTPException(413, "Recording is too long")
    audio = {"file": ("speech." + kind.split("/")[-1], data, kind)}
    try:  # Sarvam Dictate: writes what you meant to type
        text = sarvam("v2/dictate", files=audio)["text"]
    except (HTTPException, KeyError, TypeError):
        text = sarvam("speech-to-text", files=audio, data={"model": "saaras:v4", "mode": "codemix"}).get("transcript", "")
    return {"text": (text or "").strip()}

@router.post("/admin/users/{uid}")
def act(uid: int, body: Action, tasks: BackgroundTasks, me=Depends(admin), db=Depends(get_db)):
    x = db.get(User, uid)
    if not x or x.id == me.id or x.role == "admin": raise HTTPException(400, "That account can't be moderated")
    if body.action == "warn":
        db.add(Notification(user_id=uid, kind="warn", title="Community Warning",
                            body="Your activity was reviewed by an admin. Please keep FitVerse respectful and fair.", link="/chat"))
        db.commit()
        tasks.add_task(mailer.send, x.email, "FitVerse community warning", "Your activity was reported. Please keep FitVerse friendly and fair.")
    else:
        db.merge(Moderation(user_id=uid, blocked=body.action == "block")); db.commit()
    return {"ok": True}
