import os
import math
from datetime import timedelta
from typing import Literal
import httpx
from fastapi import APIRouter, Depends, HTTPException, UploadFile
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from db import Log, Run, User, Workout, now
from main import current_user, get_db, limit

router = APIRouter()
KCAL_PER_REP = {"pushup": 0.35, "squat": 0.32, "curl": 0.2, "lunge": 0.34, "press": 0.28, "jj": 0.18}  # rough estimates

class WorkoutIn(BaseModel):
    exercise: Literal["pushup", "squat", "curl", "lunge", "press", "jj"]
    reps: int = Field(ge=1, le=1000)
    seconds: int = Field(ge=1, le=7200)

@router.post("/workouts", status_code=201)
def save(body: WorkoutIn, u=Depends(current_user), db=Depends(get_db)):
    if body.reps > body.seconds: raise HTTPException(422, "Too many reps for that duration")
    db.add(Workout(user_id=u.id, calories=body.reps * KCAL_PER_REP[body.exercise], **body.model_dump()))
    db.commit()
    return {"points": body.reps}

class LogIn(BaseModel):
    kind: Literal["food", "water"]
    name: str = Field(min_length=1, max_length=60)
    amount: int = Field(ge=1, le=5000)

@router.post("/logs", status_code=201)
def add_log(body: LogIn, u=Depends(current_user), db=Depends(get_db)):
    db.add(Log(user_id=u.id, **body.model_dump())); db.commit()
    return {"ok": True}

@router.get("/leaderboard")
def leaderboard(u=Depends(current_user), db=Depends(get_db)):
    score = func.coalesce(func.sum(Workout.reps), 0)
    rows = db.execute(select(User.id, User.username, User.country, score).outerjoin(Workout)
                      .group_by(User.id, User.username, User.country).order_by(score.desc(), User.id)).all()
    ranked = [dict(rank=i, username=r[1], country=r[2], score=r[3], me=r[0] == u.id) for i, r in enumerate(rows, 1)]
    mine = next(r for r in ranked if r["me"])
    return {"top": ranked[:10], "me": mine}

@router.get("/today")
def today(u=Depends(current_user), db=Depends(get_db)):
    ist = timedelta(hours=5, minutes=30)
    start = (now() + ist).replace(hour=0, minute=0, second=0, microsecond=0) - ist
    sums = dict(db.execute(select(Log.kind, func.sum(Log.amount))
                .where(Log.user_id == u.id, Log.created_at >= start).group_by(Log.kind)).all())
    reps = dict(db.execute(select(Workout.exercise, func.sum(Workout.reps))
                 .where(Workout.user_id == u.id, Workout.created_at >= start).group_by(Workout.exercise)).all())
    challenges = [
        {"title": "50 squats", "done": reps.get("squat", 0), "target": 50},
        {"title": "20 push-ups", "done": reps.get("pushup", 0), "target": 20},
        {"title": "10 curls", "done": reps.get("curl", 0), "target": 10},
        {"title": "20 lunges", "done": reps.get("lunge", 0), "target": 20},
    ]
    return {"food_kcal": sums.get("food", 0), "water_ml": sums.get("water", 0), "challenges": challenges}

class RunIn(BaseModel):
    points: list[list[float]] = Field(min_length=2, max_length=10000)

def haversine(a, b):
    lat1, lon1 = math.radians(a[0]), math.radians(a[1])
    lat2, lon2 = math.radians(b[0]), math.radians(b[1])
    dlat, dlon = lat2 - lat1, lon2 - lon1
    h = math.sin(dlat / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2) ** 2
    h = min(1.0, max(0.0, h))
    return 6371000 * 2 * math.atan2(math.sqrt(h), math.sqrt(1 - h))

@router.post("/runs", status_code=201)
def save_run(body: RunIn, u=Depends(current_user), db=Depends(get_db)):
    metres = 0.0
    previous = None
    timestamps = []
    for point in body.points:
        if len(point) < 3:
            raise HTTPException(422, "Each route point needs latitude, longitude, and timestamp")
        lat, lon, timestamp = point[:3]
        if not all(math.isfinite(value) for value in (lat, lon, timestamp)):
            raise HTTPException(422, "Invalid route coordinates or timestamp")
        if not -90 <= lat <= 90 or not -180 <= lon <= 180:
            raise HTTPException(422, "Invalid route coordinates")
        if len(point) > 3:
            try:
                segment = int(point[3])
            except (TypeError, ValueError, OverflowError):
                raise HTTPException(422, "Invalid route segment")
            if segment < 1 or segment != point[3]:
                raise HTTPException(422, "Invalid route segment")
        else:
            segment = 1
        if timestamp < 0:
            raise HTTPException(422, "Invalid route timestamp")
        if timestamps and timestamp < timestamps[-1]:
            raise HTTPException(422, "Route timestamps must be in chronological order")
        timestamps.append(timestamp)
        if previous and segment == previous[2]:
            distance = haversine(previous[:2], [lat, lon])
            elapsed = timestamp - previous[3]
            if elapsed > 0 and distance >= 3 and distance / elapsed <= 12:
                metres += distance
        previous = [lat, lon, segment, timestamp]
    seconds = max(1, int(round(max(timestamps) - min(timestamps))))
    if metres < 1:
        raise HTTPException(422, "Route is too short")
    run = Run(user_id=u.id, metres=round(metres, 1), seconds=seconds)
    db.add(run)
    db.commit()
    db.refresh(run)
    return {"id": run.id, "metres": run.metres, "seconds": run.seconds}

@router.get("/runs")
def runs(u=Depends(current_user), db=Depends(get_db)):
    rows = db.scalars(select(Run).where(Run.user_id == u.id).order_by(Run.date.desc()).limit(100))
    return [{"id": r.id, "date": r.date.isoformat(), "metres": r.metres, "seconds": r.seconds} for r in rows]

# ---- Sarvam voice coach: set SARVAM_API_KEY in backend/.env ----
import time as _time
TELEMETRY = {"total_calls": 0, "last_ms": 0, "by_product": {}}

def _product_for(path, payload):
    if path == "speech-to-text": return "saaras"
    if path == "v2/dictate": return "dictate"
    if path == "text-to-speech": return "bulbul"
    if path == "v1/chat/completions": return "llm"
    if path == "v2/systemone": return "prism"
    if path == "translate":
        model = (payload or {}).get("model", "")
        return "translate" if "sarvam-translate" in model else "mayura"
    return "other"

def record_product_call(product, ms):
    TELEMETRY["total_calls"] += 1
    TELEMETRY["last_ms"] = ms
    TELEMETRY["by_product"][product] = TELEMETRY["by_product"].get(product, 0) + 1

def sarvam(path, **kw):
    key = os.getenv("SARVAM_API_KEY")
    if not key: raise HTTPException(503, "Voice is off: SARVAM_API_KEY is not set")
    t0 = _time.perf_counter()
    try:
        r = httpx.post(f"https://api.sarvam.ai/{path}", headers={"api-subscription-key": key}, timeout=30, **kw)
        r.raise_for_status()
    except (httpx.HTTPError, ValueError):
        raise HTTPException(502, "Sarvam request failed. Check the key and try again.")
    ms = int((_time.perf_counter() - t0) * 1000)
    prod = _product_for(path, kw.get("json"))
    record_product_call(prod, ms)
    try:
        return r.json()
    except ValueError:
        raise HTTPException(502, "Sarvam returned an invalid response.")

def reply_to(text, u, db):
    t = text.lower()
    board = leaderboard(u, db)["me"]
    if "calorie" in t:
        total = db.scalar(select(func.coalesce(func.sum(Workout.calories), 0)).where(Workout.user_id == u.id))
        return f"You have burned about {round(total)} calories in total."
    if "score" in t or "rank" in t: return f"Your score is {board['score']} and your rank is {board['rank']}."
    if "start" in t or "workout" in t: return "Choose your exercise and press start camera. Let's begin!"
    return "Ask me about your score, rank, calories, or starting a workout."

TEXT_ONLY = ("as-IN", "ur-IN", "ne-IN", "kok-IN", "mai-IN", "sd-IN", "sa-IN", "doi-IN")  # Sarvam Translate; no Bulbul voice
LANGS = (*TEXT_ONLY, "auto", "en-IN", "hi-IN", "bn-IN", "ta-IN", "te-IN", "kn-IN", "ml-IN", "mr-IN", "gu-IN", "pa-IN", "od-IN")

def answer(text, u, db, language="auto"):
    from coach import think
    actions = []
    pipeline = []
    try:
        if not text.strip(): raise ValueError
        reply, actions = think(text if language == "auto" else text + "\n(Answer in English.)", u, db)
        pipeline.append("sarvam-105b-conversations")
    except (HTTPException, ValueError, KeyError, IndexError, TypeError):
        reply = reply_to(text, u, db)  # basic offline answers
        pipeline.append("offline-fallback")
    lang = next((code for lo, hi, code in ((0x900, 0x97f, "hi-IN"), (0xb80, 0xbff, "ta-IN"), (0xc00, 0xc7f, "te-IN"),
                 (0xc80, 0xcff, "kn-IN"), (0xd00, 0xd7f, "ml-IN")) if any(lo <= ord(c) <= hi for c in reply)), "en-IN")
    if language not in ("auto", "en-IN"):  # Mayura translates the English reply
        model = "sarvam-translate:v1" if language in TEXT_ONLY else "mayura:v1"
        try:
            reply = sarvam("translate", json={"input": reply[:1000], "source_language_code": "en-IN",
                           "target_language_code": language, "model": model})["translated_text"]
            lang = language
            pipeline.append(model)
        except (HTTPException, KeyError, TypeError):
            lang = "en-IN"
    elif language == "en-IN":
        lang = "en-IN"
    voice = {"text": reply[:1000], "target_language_code": lang, "model": "bulbul:v4-flash"}
    if lang in ("en-IN", "hi-IN"): voice["speaker"] = "ishita_enhi_companion"
    try:
        if lang in TEXT_ONLY: raise KeyError(lang)
        payload = sarvam("text-to-speech", json=voice)
        audios = payload.get("audios") if isinstance(payload, dict) else None
        audio = audios[0] if audios else None
        if audio: pipeline.append("bulbul:v4-flash")
    except (HTTPException, KeyError, IndexError, TypeError):
        audio = None
    return {"heard": text, "reply": reply, "audio": audio, "actions": actions, "language": lang, "pipeline": pipeline}

class Ask(BaseModel):
    text: str = Field(min_length=1, max_length=300)
    language: Literal[LANGS] = "auto"

@router.post("/voice/coach-response")
def coach(body: Ask, u=Depends(current_user), db=Depends(get_db)):
    limit(f"voice:{u.id}", 15, 60)
    return answer(body.text, u, db, body.language)

@router.post("/voice/transcribe")
def transcribe(file: UploadFile, language: Literal[LANGS] = "auto", u=Depends(current_user), db=Depends(get_db)):
    limit(f"voice:{u.id}", 15, 60)
    kind = (file.content_type or "audio/webm").split(";")[0]
    data = file.file.read(2_000_001)
    if len(data) > 2_000_000: raise HTTPException(413, "Recording is too long")
    out = sarvam("speech-to-text", files={"file": ("speech." + kind.split("/")[-1], data, kind)},
                 data={"model": "saaras:v4", "mode": "codemix"})
    transcript = out.get("transcript", "") if isinstance(out, dict) else ""
    return answer(transcript or "", u, db, language)

from db import AvatarStyle  # noqa: E402
HEX = r"^#[0-9a-fA-F]{6}$"

class StyleIn(BaseModel):
    top: str = Field(pattern=HEX)
    bottom: str = Field(pattern=HEX)
    skin: str = Field(pattern=HEX)
    band: str = Field(pattern=r"^(#[0-9a-fA-F]{6})?$")

@router.get("/avatar")
def get_avatar(u=Depends(current_user), db=Depends(get_db)):
    row = db.get(AvatarStyle, u.id)
    return {k: getattr(row, k) for k in StyleIn.model_fields} if row else {}

@router.put("/avatar")
def put_avatar(body: StyleIn, u=Depends(current_user), db=Depends(get_db)):
    db.merge(AvatarStyle(user_id=u.id, **body.model_dump())); db.commit()
    return body

@router.get("/streak")
def streak(u=Depends(current_user), db=Depends(get_db)):
    ist = timedelta(hours=5, minutes=30)
    days = sorted({(d + ist).date() for d in db.scalars(select(Workout.created_at).where(Workout.user_id == u.id))})
    longest = run = 0
    for i, d in enumerate(days):
        run = run + 1 if i and (d - days[i - 1]).days == 1 else 1
        longest = max(longest, run)
    today = (now() + ist).date()
    current = run if days and (today - days[-1]).days <= 1 else 0
    return {"current": current, "longest": longest, "days": [d.isoformat() for d in days[-30:]]}

@router.get("/week")
def week(u=Depends(current_user), db=Depends(get_db)):
    ist = timedelta(hours=5, minutes=30)
    days = [((now() + ist) - timedelta(days=i)).date() for i in range(6, -1, -1)]
    reps, kinds = dict.fromkeys(days, 0), {"squat": 0, "pushup": 0, "curl": 0, "lunge": 0, "press": 0, "jj": 0}
    for w in db.scalars(select(Workout).where(Workout.user_id == u.id, Workout.created_at > now() - timedelta(days=8))):
        d = (w.created_at + ist).date()
        if d in reps: reps[d] += w.reps; kinds[w.exercise] = kinds.get(w.exercise, 0) + w.reps
    return {"days": [{"day": d.strftime("%a"), "reps": n} for d, n in reps.items()], "kinds": kinds}
