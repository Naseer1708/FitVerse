import os, secrets, time
from dotenv import load_dotenv
load_dotenv()
from datetime import date, timedelta
from typing import Literal
import bcrypt, jwt
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer
from pydantic import BaseModel, EmailStr, Field, field_validator
from sqlalchemy import func, or_, select
from sqlalchemy.exc import IntegrityError
from db import Moderation, Base, Session, User, Workout, engine, now

if engine.dialect.name != "sqlite" and len(os.getenv("SECRET_KEY", "")) < 32:
    raise RuntimeError("Set SECRET_KEY (32+ characters) in production")
SECRET = os.getenv("SECRET_KEY") or secrets.token_hex(32)  # random = logins reset on restart
Base.metadata.create_all(engine)
app = FastAPI(title="FitVerse API")
app.add_middleware(CORSMiddleware, allow_methods=["*"], allow_headers=["*"],
                   allow_origins=[v.strip() for v in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",") if v.strip()])

hits = {}  # in memory: fine for one server process
def limit(key, count, seconds):
    t = time.monotonic()
    recent = [x for x in hits.get(key, []) if t - x < seconds]
    if len(recent) >= count: raise HTTPException(429, "Too many attempts. Try again later.")
    hits[key] = recent + [t]

def get_db():
    with Session() as db:
        yield db

class Register(BaseModel):
    username: str = Field(pattern=r"^[A-Za-z0-9_]{3,20}$")
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)
    gender: Literal["male", "female"]
    birth_date: date
    country: str = Field(min_length=2, max_length=60)

    @field_validator("password")
    def fits_bcrypt(cls, v):
        if len(v.encode()) > 72: raise ValueError("Password is too long")
        return v

    @field_validator("birth_date")
    def old_enough(cls, v):
        today = date.today()
        age = today.year - v.year - ((today.month, today.day) < (v.month, v.day))
        if not 13 <= age <= 110:
            raise ValueError("You must be between 13 and 110 years old")
        return v

class Login(BaseModel):
    email: str = Field(min_length=3, max_length=254)  # email or username
    password: str = Field(max_length=72)

def public(u: User):
    return {k: getattr(u, k) for k in ("id", "username", "email", "gender", "country", "role")}

def session_for(u: User):
    token = jwt.encode({"sub": str(u.id), "v": u.token_version,
                        "exp": now() + timedelta(days=1)}, SECRET, algorithm="HS256")
    return {"token": token, "user": public(u)}

def check_blocked(db, u):
    m = db.get(Moderation, u.id)
    if m and m.blocked: raise HTTPException(403, "This account is blocked. Contact the admin.")

def current_user(cred=Depends(HTTPBearer()), db=Depends(get_db)):
    try:
        data = jwt.decode(cred.credentials, SECRET, algorithms=["HS256"])
        u = db.get(User, int(data["sub"]))
        assert u and u.token_version == data["v"]
    except (jwt.PyJWTError, KeyError, TypeError, ValueError, AssertionError):
        raise HTTPException(401, "Please log in again")
    check_blocked(db, u)
    return u

def admin(u=Depends(current_user)):
    if u.role != "admin": raise HTTPException(403, "Administrators only")
    return u

@app.post("/auth/register", status_code=201)
def register(body: Register, db=Depends(get_db)):
    name, email = body.username.lower(), body.email.lower()
    if db.scalar(select(User).where(or_(User.username == name, User.email == email))):
        raise HTTPException(409, "That username or email is already registered")
    u = User(**body.model_dump(exclude={"password", "username", "email"}), username=name, email=email,
             password_hash=bcrypt.hashpw(body.password.encode(), bcrypt.gensalt()).decode())
    db.add(u)
    try: db.commit()
    except IntegrityError: raise HTTPException(409, "That username or email is already registered")
    return session_for(u)

@app.post("/auth/login")
def login(body: Login, db=Depends(get_db)):
    who = body.email.strip().lower()
    u = db.scalar(select(User).where(User.username == who if "@" not in who else User.email == who))
    limit(f"login:{u.id if u else who}", 10, 900)
    if not u or not bcrypt.checkpw(body.password.encode()[:72], u.password_hash.encode()):
        raise HTTPException(401, "Wrong username, email or password")
    check_blocked(db, u)
    return session_for(u)

@app.post("/auth/logout", status_code=204)
def logout(u=Depends(current_user), db=Depends(get_db)):
    u.token_version += 1  # revokes existing tokens
    db.commit()

@app.get("/auth/me")
def me(u=Depends(current_user)):
    return public(u)

@app.get("/dashboard")
def dashboard(u=Depends(current_user), db=Depends(get_db)):
    count, reps, secs, cals = db.execute(select(
        func.count(Workout.id), func.coalesce(func.sum(Workout.reps), 0),
        func.coalesce(func.sum(Workout.seconds), 0), func.coalesce(func.sum(Workout.calories), 0),
    ).where(Workout.user_id == u.id)).one()
    return {"workouts": count, "reps": reps, "minutes": secs // 60, "calories_burned": round(cals)}

@app.get("/admin/users")
def users(_=Depends(admin), db=Depends(get_db)):
    return [public(u) for u in db.scalars(select(User).order_by(User.id).limit(200))]

from features import router  # noqa: E402
app.include_router(router)
from social import router as social  # noqa: E402
app.include_router(social)

@app.get("/health")
def health():
    return {"ok": True}

from events import router as events  # noqa: E402
from scan import router as scan  # noqa: E402
app.include_router(events)
app.include_router(scan)

from reset import router as reset  # noqa: E402
from rivalry import router as rivalry  # noqa: E402
app.include_router(reset)
app.include_router(rivalry)

from community import router as community  # noqa: E402
app.include_router(community)
from party import router as party  # noqa: E402
app.include_router(party)
from ai_studio import router as ai_studio  # noqa: E402
app.include_router(ai_studio)
from more import router as more  # noqa: E402
app.include_router(more)
from agent import router as agent  # noqa: E402
app.include_router(agent)
