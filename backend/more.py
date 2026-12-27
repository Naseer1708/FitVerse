from typing import Literal
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy import select
from db import Extra, Feedback, User
from main import admin, current_user, get_db, limit

router = APIRouter()

class Note(BaseModel):
    text: str = Field(min_length=3, max_length=500)

@router.post("/feedback", status_code=201)
def give(body: Note, u=Depends(current_user), db=Depends(get_db)):
    limit(f"feedback:{u.id}", 5, 3600)
    db.add(Feedback(user_id=u.id, text=body.text)); db.commit()
    return {"ok": True}

@router.get("/admin/feedback")
def inbox(_=Depends(admin), db=Depends(get_db)):
    rows = db.execute(select(Feedback, User.username).join(User).order_by(Feedback.id.desc()).limit(100)).all()
    return [{"id": f.id, "username": n, "text": f.text, "date": f.created_at} for f, n in rows]

class Look(BaseModel):
    face: Literal["calm", "happy", "wow"] = "calm"
    extra: Literal["none", "glasses", "shades", "cap", "headphones"] = "none"
    gender: Literal["male", "female"]

@router.get("/looks")
def looks(u=Depends(current_user), db=Depends(get_db)):
    e = db.get(Extra, u.id)
    return {"face": e.face, "extra": e.extra} if e else {"face": "calm", "extra": "none"}

@router.put("/looks")
def save(body: Look, u=Depends(current_user), db=Depends(get_db)):
    db.merge(Extra(user_id=u.id, face=body.face, extra=body.extra)); u.gender = body.gender; db.commit()
    return {"ok": True}
