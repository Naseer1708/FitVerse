import os, tempfile
os.environ.setdefault("DATABASE_URL", "sqlite:///" + tempfile.mktemp())
os.environ.setdefault("SECRET_KEY", "test-only-" * 4)
from fastapi.testclient import TestClient
from db import Session, User
from main import app

c = TestClient(app)
body = dict(username="Asha_1", email="a@example.com", password="secret123",
            gender="female", birth_date="2000-01-01", country="India", role="admin")
r = c.post("/auth/register", json=body)
assert r.status_code == 201 and r.json()["user"]["role"] == "user"  # no self-promotion
assert c.post("/auth/register", json=body).status_code == 409
assert c.post("/auth/login", json={"email": body["email"], "password": "nope"}).status_code == 401
t = c.post("/auth/login", json={"email": body["email"], "password": body["password"]}).json()["token"]
h = {"Authorization": f"Bearer {t}"}
assert c.get("/dashboard", headers=h).json()["workouts"] == 0
assert c.get("/admin/users", headers=h).status_code == 403
with Session() as db:
    db.get(User, 1).role = "admin"; db.commit()
assert c.get("/admin/users", headers=h).status_code == 200
assert c.post("/auth/logout", headers=h).status_code == 204
assert c.get("/auth/me", headers=h).status_code == 401
print("All API tests passed")

h = {"Authorization": "Bearer " + c.post("/auth/login", json={"email": body["email"], "password": body["password"]}).json()["token"]}
w = {"exercise": "squat", "reps": 10, "seconds": 30}
assert c.post("/workouts", json=w, headers=h).status_code == 201
assert c.post("/workouts", json={**w, "reps": 99}, headers=h).status_code == 422
assert c.get("/leaderboard", headers=h).json()["me"]["score"] == 10
assert c.post("/logs", json={"kind": "water", "name": "Water", "amount": 250}, headers=h).status_code == 201
assert c.get("/today", headers=h).json()["water_ml"] == 250
today = c.get("/today", headers=h).json()
assert len(today["challenges"]) >= 3
assert c.post("/runs", json={"points": [[20.0, 78.0, 1000, 1], [20.001, 78.0, 1060, 1], [20.002, 78.0, 1120, 1]]}, headers=h).status_code == 201
assert len(c.get("/runs", headers=h).json()) == 1
assert c.post("/runs", json={"points": [[20.0, 78.0, 20], [20.001, 78.0, 10]]}, headers=h).status_code == 422
assert c.post("/runs", json={"points": [[20.0, 78.0, 1, "bad"], [20.001, 78.0, 2, "bad"]]}, headers=h).status_code == 422
os.environ.pop("SARVAM_API_KEY", None)
assert c.post("/voice/coach-response", json={"text": "my score"}, headers=h).json()["audio"] is None
print("Feature tests passed")

b = c.post("/auth/register", json={**body, "username": "ravi", "email": "r@example.com"}).json()
hb = {"Authorization": "Bearer " + b["token"]}
assert c.post("/friends/requests", json={"username": "ravi"}, headers=h).status_code == 201
assert c.post("/friends/requests", json={"username": "asha_1"}, headers=hb).status_code == 409
fid = c.get("/friends", headers=hb).json()["friends"][0]["id"]
assert c.post(f"/friends/requests/{fid}/accept", headers=h).status_code == 403
assert c.post(f"/friends/requests/{fid}/accept", headers=hb).status_code == 200
f = c.get("/friends", headers=hb).json()["friends"][0]
assert f["stats"]["score"] == 10 and f["stats"]["streak"] == 1
assert c.delete(f"/friends/{fid}", headers=h).status_code == 204
print("Friend tests passed")

look = {"top": "#c06b35", "bottom": "#222222", "skin": "#e0ac86", "band": ""}
assert c.put("/avatar", json=look, headers=h).status_code == 200 and c.get("/avatar", headers=h).json() == look
assert c.put("/avatar", json={**look, "top": "red"}, headers=h).status_code == 422
print("Avatar tests passed")
from datetime import datetime, timedelta, timezone
assert c.get("/events", headers=h).json()[0]["title"]
with Session() as db: db.get(User, 1).role = "user"; db.commit()
ev = {"title": "Monday Munch", "exercise": "any", "starts_at": datetime.now(timezone.utc).isoformat(), "minutes": 60}
assert c.post("/admin/events", json=ev, headers=h).status_code == 403
with Session() as db: db.get(User, 1).role = "admin"; db.commit()
assert c.post("/admin/events", json=ev, headers=h).status_code == 201
assert any(e["title"] == "Monday Munch" for e in c.get("/events", headers=h).json())
assert c.post("/nutrition/scan", files={"file": ("a.txt", b"x", "text/plain")}, headers=h).status_code == 422
print("Event tests passed")
assert c.get("/streak", headers=h).json()["current"] == 1; print("Streak test passed")

import mailer, jwt as _j
sent = []; mailer.send = lambda *a: sent.append(a)
c.post("/auth/forgot", json={"email": "r@example.com"})
tok = sent[0][2].split("#reset=")[1].split()[0]
body_ = {"token": tok, "password": "newpass123"}
assert c.post("/auth/reset", json=body_).status_code == 200
assert c.post("/auth/reset", json=body_).status_code == 400
hb = {"Authorization": "Bearer " + c.post("/auth/login", json={"email": "r@example.com", "password": "newpass123"}).json()["token"]}
q = {"exercise": "squat", "seconds": 60}
a = c.post("/duels", json=q, headers=h).json(); b = c.post("/duels", json=q, headers=hb).json()
assert a["id"] == b["id"] and b["opponent"] == "asha_1"
assert c.post(f"/duels/{a['id']}/score", json={"reps": 5}, headers=h).status_code == 409  # countdown
print("Reset and rivalry tests passed")

assert c.post("/auth/login", json={"email": "ravi", "password": "newpass123"}).status_code == 200
assert c.post("/auth/login", json={"email": "ravi", "password": "nope"}).status_code == 401
import more; more.sarvam = lambda path, **kw: {"translated_text": "x:" + kw["json"]["input"]}
assert c.post("/i18n", json={"language": "te-IN", "texts": ["Log in"]}).json()["out"] == ["x:Log in"]
print("Login and translation tests passed")

import agent; agent.sarvam = lambda path, **kw: {"audios": ["a"]} if path == "text-to-speech" else {"transcript": "open workout"}
assert c.post("/agent/say", json={"text": "hi"}).json()["audio"] == "a"
assert c.post("/agent/listen", files={"file": ("a", b"x", "audio/webm")}).json()["text"] == "open workout"
print("Voice agent tests passed")

agent.sarvam = lambda path, **kw: {"choices": [{"message": {"content": 'ok {"say": "Training found", "actions": [{"do": "open", "page": "workout"}]}'}}]}
r = c.post("/agent/think", json={"text": "i want to do training"}).json()
assert r["say"] == "Training found" and r["actions"][0]["page"] == "workout"
print("Agent brain test passed")

assert c.get("/agent/live/orgs/x").status_code in (401, 403)
for k in ("SARVAM_ORG_ID", "SARVAM_WORKSPACE_ID", "SARVAM_APP_ID", "SARVAM_AGENTS_KEY"): os.environ.pop(k, None)
tok2 = c.post("/auth/login", json={"email": "ravi", "password": "newpass123"}).json()["token"]
h3 = {"Authorization": "Bearer " + tok2}
assert c.get("/agent/live-config", headers=h3).json()["ready"] is False
assert c.get("/agent/live/orgs/x", headers=h3).status_code == 404
print("Live agent proxy tests passed")

import features as f
status = c.get("/sarvam/status").json()
assert status["product_count"] == 9
assert {p["id"] for p in status["products"]} == {
    "saaras", "dictate", "bulbul", "llm", "mayura", "translate", "docai", "prism", "voice_agents"
}
assert f._product_for("v2/dictate", None) == "dictate"
print("Sarvam product catalog tests passed")

import httpx
for key, value in (
    ("SARVAM_ORG_ID", "org"),
    ("SARVAM_WORKSPACE_ID", "workspace"),
    ("SARVAM_APP_ID", "app"),
    ("SARVAM_AGENTS_KEY", "test-key"),
):
    os.environ[key] = value
original_get = httpx.get
def fail_agent_request(*args, **kwargs):
    raise httpx.ConnectError("test connection failure")
httpx.get = fail_agent_request
try:
    assert c.get("/agent/live/orgs/org/workspaces/workspace/apps/app", headers=h3).status_code == 502
finally:
    httpx.get = original_get
    for key in ("SARVAM_ORG_ID", "SARVAM_WORKSPACE_ID", "SARVAM_APP_ID", "SARVAM_AGENTS_KEY"):
        os.environ.pop(key, None)
print("Live agent proxy error handling test passed")
