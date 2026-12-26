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
code = sent[-1][2].split()[3].rstrip(".")
assert c.post("/auth/reset", json={"email": "boss@example.com", "code": code, "password": "newpass123"}).status_code == 200
assert c.post("/auth/reset", json={"email": "boss@example.com", "code": code, "password": "newpass456"}).status_code == 400
print("Community and reset tests passed")
