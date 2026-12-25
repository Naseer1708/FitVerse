# FitVerse 

React + Vite + Tailwind + React Three Fiber, with FastAPI + SQLAlchemy + PostgreSQL.

    frontend/  index.html, src/{main.jsx, Avatar.jsx, api.js, index.css}
    backend/   main.py (API), db.py (models), make_admin.py, test_api.py

## Run locally (Python 3.10+, Node 20.19+ or 22.12+)
Terminal 1:

    cd backend
    python -m venv .venv
    source .venv/bin/activate      # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    cp .env.example .env         # edit it; delete the DATABASE_URL line to use SQLite
    uvicorn main:app --reload --env-file .env

Terminal 2:

    cd frontend
    npm install
    npm run dev

Open http://localhost:5173. Without DATABASE_URL, a local SQLite file is used.
Make an admin (after registering): `python make_admin.py you@example.com`
Test: `python test_api.py`

## Deploy
1. Database: create a managed PostgreSQL (e.g. Neon or Supabase).
2. Backend (e.g. Render): root `backend`, build `pip install -r requirements.txt`,
   start `uvicorn main:app --host 0.0.0.0 --port $PORT`.
   Set SECRET_KEY, DATABASE_URL, CORS_ORIGINS (your frontend URL, no trailing slash).
3. Frontend (e.g. Vercel): root `frontend`, build `npm run build`, output `dist`,
   set VITE_API_URL to the backend HTTPS URL.

The app reads real environment variables; `.env.example` only lists them.

## Keys
Put SARVAM_API_KEY in backend/.env (locally) or your host's environment settings. Never in frontend code.

## Not built yet
Rivalry, virtual gym, XP and additional avatar tiers,
Weekly Clash, notifications, admin management, forgot password, other 9 exercises, migrations, rate limiting.

## Known security gap
Rep counts come from the browser, so a user can fake them. The server only checks basic limits.
