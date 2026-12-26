from datetime import timedelta
import bcrypt, jwt
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from pydantic import BaseModel, EmailStr, Field, field_validator
from sqlalchemy import select
import mailer
from db import User, now
from main import SECRET, get_db, limit

router = APIRouter()
# signed with the current password hash, so a link stops working once used
key = lambda u: SECRET + u.password_hash

class Forgot(BaseModel):
    email: EmailStr

class Reset(BaseModel):
    token: str = Field(max_length=600)
    password: str = Field(min_length=8, max_length=72)

    @field_validator("password")
    def password_is_bcrypt_safe(cls, value):
        if len(value.encode()) > 72:
            raise ValueError("Password is too long")
        return value

@router.post("/auth/forgot")
def forgot(body: Forgot, tasks: BackgroundTasks, db=Depends(get_db)):
    email = body.email.lower()
    limit(f"forgot:{email}", 3, 900)
    u = db.scalar(select(User).where(User.email == email))
    if u:
        token = jwt.encode({"sub": str(u.id), "exp": now() + timedelta(minutes=30)}, key(u), algorithm="HS256")
        tasks.add_task(mailer.send, email, "Reset your FitVerse password",
                       f"Open this link within 30 minutes:\n{mailer.APP_URL}/#reset={token}\n\nIf you didn't ask, ignore this email.")
    return {"message": "If that email is registered, a reset link is on its way. Check spam too."}

@router.post("/auth/reset")
def reset(body: Reset, db=Depends(get_db)):
    bad = HTTPException(400, "That link is invalid or has expired")
    try:
        u = db.get(User, int(jwt.decode(body.token, options={"verify_signature": False})["sub"]))
        if not u: raise bad
        jwt.decode(body.token, key(u), algorithms=["HS256"])
    except (jwt.PyJWTError, KeyError, ValueError):
        raise bad
    if len(body.password.encode()) > 72: raise HTTPException(422, "Password is too long")
    u.password_hash = bcrypt.hashpw(body.password.encode(), bcrypt.gensalt()).decode()
    u.token_version += 1
    db.commit()
    return {"message": "Password changed. Log in with your new password."}
