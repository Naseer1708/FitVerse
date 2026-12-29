import os
from datetime import date, datetime, timezone
from sqlalchemy import DateTime, ForeignKey, String, UniqueConstraint, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, sessionmaker

url = os.getenv("DATABASE_URL", "sqlite:///./fitverse.db")
for prefix in ("postgres://", "postgresql://"):
    if url.startswith(prefix):
        url = "postgresql+psycopg://" + url[len(prefix):]
engine = create_engine(url, pool_pre_ping=True)
Session = sessionmaker(engine)
now = lambda: datetime.now(timezone.utc)

class Base(DeclarativeBase):
    type_annotation_map = {datetime: DateTime(timezone=True)}

class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    username: Mapped[str] = mapped_column(String(20), unique=True, index=True)
    email: Mapped[str] = mapped_column(String(254), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(100))
    gender: Mapped[str] = mapped_column(String(6))
    birth_date: Mapped[date]
    country: Mapped[str] = mapped_column(String(60))
    role: Mapped[str] = mapped_column(String(5), default="user")
    token_version: Mapped[int] = mapped_column(default=0)
    created_at: Mapped[datetime] = mapped_column(default=now)

class Workout(Base):  # filled by the Day 2 camera tracker
    __tablename__ = "workout_sessions"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    exercise: Mapped[str] = mapped_column(String(40))
    reps: Mapped[int] = mapped_column(default=0)
    seconds: Mapped[int] = mapped_column(default=0)
    calories: Mapped[float] = mapped_column(default=0)
    created_at: Mapped[datetime] = mapped_column(default=now)

class Log(Base):  # food (amount = kcal) and water (amount = ml)
    __tablename__ = "logs"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    kind: Mapped[str] = mapped_column(String(5))
    name: Mapped[str] = mapped_column(String(60))
    amount: Mapped[int]
    created_at: Mapped[datetime] = mapped_column(default=now)

class Friendship(Base):
    __tablename__ = "friendships"
    __table_args__ = (UniqueConstraint("low_id", "high_id"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    low_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    high_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    requested_by: Mapped[int] = mapped_column(ForeignKey("users.id"))
    accepted: Mapped[bool] = mapped_column(default=False)

class Run(Base):
    __tablename__ = "runs"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    metres: Mapped[float]
    seconds: Mapped[int]
    date: Mapped[datetime] = mapped_column(default=now)

class AvatarStyle(Base):
    __tablename__ = "avatar_styles"
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), primary_key=True)
    top: Mapped[str] = mapped_column(String(7))
    bottom: Mapped[str] = mapped_column(String(7))
    skin: Mapped[str] = mapped_column(String(7))
    band: Mapped[str] = mapped_column(String(7))

class Event(Base):
    __tablename__ = "events"
    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(60))
    exercise: Mapped[str] = mapped_column(String(10))
    starts_at: Mapped[datetime]
    ends_at: Mapped[datetime]

class Duel(Base):
    __tablename__ = "duels"
    id: Mapped[int] = mapped_column(primary_key=True)
    exercise: Mapped[str] = mapped_column(String(10))
    seconds: Mapped[int]
    p1: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    p2: Mapped[int | None] = mapped_column(ForeignKey("users.id"), index=True)
    s1: Mapped[int] = mapped_column(default=0)
    s2: Mapped[int] = mapped_column(default=0)
    starts_at: Mapped[datetime | None]
    seen_at: Mapped[datetime]
    created_at: Mapped[datetime] = mapped_column(default=now)

class Message(Base):
    __tablename__ = "messages"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    text: Mapped[str] = mapped_column(String(300))
    reports: Mapped[int] = mapped_column(default=0)
    created_at: Mapped[datetime] = mapped_column(default=now)

class Moderation(Base):
    __tablename__ = "moderation"
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), primary_key=True)
    blocked: Mapped[bool] = mapped_column(default=False)

class Presence(Base):
    __tablename__ = "presence"
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), primary_key=True)
    seen_at: Mapped[datetime]
    invite: Mapped[int | None]

class Lobby(Base):
    __tablename__ = "lobbies"
    id: Mapped[int] = mapped_column(primary_key=True)
    exercise: Mapped[str] = mapped_column(String(10))
    public: Mapped[bool]
    starts_at: Mapped[datetime | None]

class Member(Base):
    __tablename__ = "lobby_members"
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), primary_key=True)
    lobby_id: Mapped[int] = mapped_column(index=True)
    reps: Mapped[int] = mapped_column(default=0)
    seen_at: Mapped[datetime]
    joined_at: Mapped[datetime] = mapped_column(default=now)

class Notification(Base):
    __tablename__ = "notifications"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    kind: Mapped[str] = mapped_column(String(16))
    title: Mapped[str] = mapped_column(String(80))
    body: Mapped[str] = mapped_column(String(240))
    link: Mapped[str] = mapped_column(String(80), default="/")
    read: Mapped[bool] = mapped_column(default=False)
    created_at: Mapped[datetime] = mapped_column(default=now)

class VoicePref(Base):
    __tablename__ = "voice_prefs"
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), primary_key=True)
    speaker: Mapped[str] = mapped_column(String(48), default="ishita_enhi_companion")
    pace: Mapped[str] = mapped_column(String(8), default="1.0")
    label: Mapped[str] = mapped_column(String(60), default="Coach Ishita (Default)")
    custom_note: Mapped[str] = mapped_column(String(240), default="")

class Feedback(Base):
    __tablename__ = "feedback"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    text: Mapped[str] = mapped_column(String(500))
    created_at: Mapped[datetime] = mapped_column(default=now)

class Extra(Base):
    __tablename__ = "avatar_extras"
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), primary_key=True)
    face: Mapped[str] = mapped_column(String(10))
    extra: Mapped[str] = mapped_column(String(12))
