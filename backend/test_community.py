import os, tempfile
os.environ["DATABASE_URL"] = "sqlite:///" + tempfile.mktemp()
os.environ["SECRET_KEY"] = "test-only-" * 4
from fastapi.testclient import TestClient
from main import app
import mailer, community
from db import Session, User
sent = []; mailer.send = lambda *a: sent.append(a)
community.sarvam = lambda path, **kw: {"answers": {"bad": {"noul": .9 if "idiot" in kw["json"]["state"] else .1}}}
c = TestClient(app)
def signup(n):
    r = c.post("/auth/register", json=dict(username=n, email=n + "@example.com", password="secret123", gender="male", birth_date="2000-01-01", country="India"))
    return {"Authorization": "Bearer " + r.json()["token"]}
a, b = signup("boss"), signup("user2")
with Session() as db: db.get(User, 1).role = "admin"; db.commit()
assert c.post("/chat", json={"text": "hi all"}, headers=b).status_code == 201
assert c.post("/chat", json={"text": "you idiot"}, headers=b).status_code == 422
assert c.get("/admin/overview", headers=b).status_code == 403
assert c.get("/admin/overview", headers=a).json()[1]["email"] == "user2@example.com"
assert c.post("/admin/users/2", json={"action": "block"}, headers=a).status_code == 200
assert c.get("/chat", headers=b).status_code == 403
assert c.post("/auth/login", json={"email": "user2@example.com", "password": "secret123"}).status_code == 403
c.post("/auth/forgot", json={"email": "boss@example.com"})
code = sent[-1][2].split("#reset=")[1].split()[0]
assert c.post("/auth/reset", json={"token": code, "password": "newpass123"}).status_code == 200
assert c.post("/auth/reset", json={"token": code, "password": "newpass456"}).status_code == 400
print("Community and reset tests passed")

a = {"Authorization": "Bearer " + c.post("/auth/login", json={"email": "boss@example.com", "password": "newpass123"}).json()["token"]}
d = signup("user3")
assert c.post("/friends/requests", json={"username": "user3"}, headers=a).status_code == 201
fid = c.get("/friends", headers=d).json()["friends"][0]["id"]
c.post(f"/friends/requests/{fid}/accept", headers=d); c.post("/presence", headers=d)
lob = c.post("/party", json={"exercise": "squat", "public": False}, headers=a).json()
assert c.post(f"/party/{lob['id']}/join", headers=d).status_code == 403
assert c.post(f"/party/{lob['id']}/invite", json={"username": "user3"}, headers=a).status_code == 200
assert len(c.post(f"/party/{lob['id']}/join", headers=d).json()["members"]) == 2
assert c.post(f"/party/{lob['id']}/start", headers=d).status_code == 403
assert c.post(f"/party/{lob['id']}/start", headers=a).json()["countdown"] > 0
assert len(c.get("/week", headers=a).json()["days"]) == 7
print("Party tests passed")

assert c.get("/users/search?q=usr3", headers=a).json()[0]["username"] == "user3"
print("Search test passed")

room = c.post("/party", json={"exercise": "curl", "public": False}, headers=a).json()
t = c.post(f"/party/{room['id']}/talk", json={"text": "hello"}, headers=a).json()
assert t["chat"][-1]["text"] == "hello"
assert c.post(f"/party/{room['id']}/talk", json={"text": "x"}, headers=d).status_code == 404
assert c.delete("/party", headers=a).status_code == 204
print("Lobby chat tests passed")
