import difflib
from concurrent.futures import ThreadPoolExecutor
from typing import Annotated
from features import sarvam
from typing import Literal
from fastapi import APIRouter, Depends, Request
from pydantic import BaseModel, Field
from sqlalchemy import select
from db import Extra, Feedback, User
from main import admin, current_user, get_db, limit
from social import stats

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
    face: Literal["calm", "happy", "wow", "grin", "smirk", "wink", "sleepy"] = "calm"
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

@router.get("/users/search")
def search(q: str, u=Depends(current_user), db=Depends(get_db)):
    limit(f"search:{u.id}", 60, 60)
    q = q.strip().lower()[:20]
    if len(q) < 2: return []
    names = db.scalars(select(User.username).where(User.id != u.id).limit(2000)).all()
    close = [n for n in names if q in n] + difflib.get_close_matches(q, names, n=5, cutoff=0.6)
    out = []
    for name in list(dict.fromkeys(close))[:6]:
        x = db.scalar(select(User).where(User.username == name))
        s = stats(db, x.id)
        out.append({"username": name, "country": x.country, "score": s["score"], "streak": s["streak"]})
    return out

MAYURA = {"hi-IN", "bn-IN", "ta-IN", "te-IN", "kn-IN", "ml-IN", "mr-IN", "gu-IN", "pa-IN", "od-IN"}
translated = {}  # interface text is the same for everyone, so translate it once

class Page(BaseModel):
    language: str = Field(pattern=r"^[a-z]{2,3}-IN$")
    texts: list[Annotated[str, Field(max_length=200)]] = Field(max_length=40)

@router.post("/i18n")
def interface(body: Page, request: Request):
    limit(f"i18n:{request.headers.get('x-forwarded-for', request.client.host).split(',')[0]}", 40, 60)
    def one(text):
        key = (body.language, text)
        if key not in translated:
            out = sarvam("translate", json={"input": text, "source_language_code": "en-IN", "target_language_code": body.language,
                         "model": "mayura:v1" if body.language in MAYURA else "sarvam-translate:v1"})["translated_text"]
            if len(translated) > 8000: translated.clear()
            translated[key] = out
        return translated[key]
    with ThreadPoolExecutor(8) as pool:
        return {"out": list(pool.map(one, body.texts))}
