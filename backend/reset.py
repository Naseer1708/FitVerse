"""Password reset with a 6-digit code, so it works from whichever site asked for it."""
import hashlib, hmac, time
import bcrypt
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select
import mailer
from db import User
from main import SECRET, get_db, limit

router = APIRouter()

def code_for(u, window):  # changes when the password changes, expires after 15-30 minutes
    digest = hmac.new(SECRET.encode(), f"{u.id}:{u.password_hash}:{window}".encode(), hashlib.sha256).digest()
    return f"{int.from_bytes(digest[:4], 'big') % 1_000_000:06d}"

class Forgot(BaseModel):
    email: EmailStr

class Reset(Forgot):
    code: str = Field(pattern=r"^\d{6}$")
    password: str = Field(min_length=8, max_length=72)

@router.post("/auth/forgot")
def forgot(body: Forgot, tasks: BackgroundTasks, db=Depends(get_db)):
    email = body.email.lower()
    limit(f"forgot:{email}", 5, 900)
    u = db.scalar(select(User).where(User.email == email))
    if u:
        tasks.add_task(mailer.send, email, "Your FitVerse reset code",
                       f"Your code is {code_for(u, int(time.time() // 900))}. It works for at least 15 minutes.")
    return {"message": "If that email is registered, a code is on its way. Check spam too."}

@router.post("/auth/reset")
def reset(body: Reset, db=Depends(get_db)):
    limit(f"reset:{body.email.lower()}", 5, 900)
    u = db.scalar(select(User).where(User.email == body.email.lower()))
    w = int(time.time() // 900)
    if not u or not any(hmac.compare_digest(body.code, code_for(u, x)) for x in (w, w - 1)):
        raise HTTPException(400, "Wrong or expired code")
    if len(body.password.encode()) > 72: raise HTTPException(422, "Password is too long")
    u.password_hash = bcrypt.hashpw(body.password.encode(), bcrypt.gensalt()).decode()
    u.token_version += 1
    db.commit()
    return {"message": "Password changed. Log in with your new password."}
