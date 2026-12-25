import sys
from sqlalchemy import select
from db import Session, User

with Session() as db:
    u = db.scalar(select(User).where(User.email == sys.argv[1].lower()))
    if not u: sys.exit("No user with that email. Register first.")
    u.role = "admin"
    db.commit()
    print(u.username, "is now an admin")
