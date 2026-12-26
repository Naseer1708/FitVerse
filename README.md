# FitVerse: Your Body. Your Avatar. Your Arena.

**An AI-powered social fitness app that turns real workouts into a game.**

[Live app](https://fitverse-web.vercel.app) · [API health](https://fitverse-api-lr1q.onrender.com/health) · [Repository](https://github.com/Naseer1708/FitVerse)

Built for the **Sarvam AI Year-End Hackathon**. The backend may take a short while to answer the first request after being idle.

## The problem

Fitness apps often ask you to log reps by hand, feel repetitive, train you alone and assume you are comfortable in English.

## Our solution

| Challenge | FitVerse approach |
|---|---|
| Manual tracking | Your camera counts the reps |
| Low motivation | An avatar that grows, streaks, ranks and contests |
| Training alone | Squad lobbies, friends and global chat |
| Language barriers | A Sarvam-powered coach and chat translation |

## Features

**Train**
- Camera-counted squats, push-ups and bicep curls, with a small resizable window showing your pose skeleton. Video stays on your device.
- A full-screen avatar that demonstrates each exercise and mirrors your movements.
- GPS runs on an OpenFreeMap map with distance, duration, pace, estimated calories and history.

**Compete and connect**
- Squad lobby for up to 4: quick match or private squad, friend invites and a 60-second rep battle.
- A 3D gym where online friends appear with their names, and bots fill empty spots.
- Weekly Clash every Sunday, 6 to 9 AM IST, plus admin-scheduled contests with countdowns.
- Friends, stat comparison, leaderboard and global chat with translation and reporting.

**Progress**
- Daily streak, daily challenges, weekly reps chart and training mix.
- Avatar studio for top, shorts, skin and headband colours. Muscles grow with your score.

**Fuel and coaching**
- AI coach by voice or text. Food and water logs are saved only after you confirm.
- Food and water logging, and a nutrition label scanner you review before saving.

**Accounts and safety**
- Password reset and email alerts.
- Admin panel showing users and activity, with warn and block.

## Sarvam AI

| Product | Model | Used for |
|---|---|---|
| Saaras | `saaras:v4` | Speech to text |
| Bulbul | `bulbul:v4-flash` | Spoken coach replies |
| Sarvam 105B | `sarvam-105b-conversations` | Coach conversations, tool calling and label values |
| Mayura | `mayura:v1` | Translating coach replies and chat messages |
| Sarvam Translate | `sarvam-translate:v1` | Text replies in eight more languages |
| Document AI | Document Intelligence | Reading nutrition labels |
| Sarvam Prism | `sarvam-prism` | Screening global chat messages |

**Coach reply languages:** English, Hindi, Bengali, Tamil, Telugu, Kannada, Malayalam, Marathi, Gujarati, Punjabi and Odia. **Text only:** Assamese, Urdu, Nepali, Konkani, Maithili, Sindhi, Sanskrit and Dogri.

Sarvam keys stay on the backend. The coach cannot write to the database and only sees the logged-in user's data.

## Architecture

```mermaid
flowchart TD
    U[User] --> F[React frontend]
    F --> P[Pose tracking in the browser]
    F --> A[FastAPI backend]
    P --> F
    A --> D[(PostgreSQL)]
    A --> S[Sarvam AI APIs]
    A --> E[Email service]
```

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS, React Router |
| 3D and vision | Three.js, React Three Fiber, MediaPipe Pose |
| Maps | Leaflet, MapLibre GL, OpenFreeMap, OpenStreetMap data |
| Backend | Python, FastAPI, SQLAlchemy |
| Database | PostgreSQL (Neon), SQLite for local development |
| Auth | JWT, bcrypt |
| Hosting | Vercel and Render |

## Getting started

You need Git, Python 3.10+, Node.js 20.19+ or 22.12+ and a [Sarvam API key](https://dashboard.sarvam.ai).

```bash
git clone https://github.com/Naseer1708/FitVerse.git
cd FitVerse/backend
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
python -m pip install -r requirements.txt
```

Create `backend/.env`:

```env
SECRET_KEY=a_random_string_of_at_least_32_characters
SARVAM_API_KEY=your_key
CORS_ORIGINS=http://localhost:5173
APP_URL=http://localhost:5173
# DATABASE_URL=postgresql://...   leave commented out to use SQLite
# Email: either Gmail (local) or Brevo (needed on Render's free plan)
SMTP_EMAIL=
SMTP_APP_PASSWORD=
BREVO_API_KEY=
MAIL_FROM=
```

```bash
python -m uvicorn main:app --reload --env-file .env
```

In a second terminal, from the `FitVerse` folder:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. To make yourself an admin, run `UPDATE users SET role='admin' WHERE email='you@example.com';` on your database.

## Tests

From `backend`: `python test_api.py`, `python test_coach.py` and `python test_community.py`. Don't run them with `DATABASE_URL` pointing at your live database.

## Deployment

| Variable | Where | Value |
|---|---|---|
| `DATABASE_URL` | Render | Neon connection string |
| `SECRET_KEY`, `SARVAM_API_KEY` | Render | Your secrets |
| `CORS_ORIGINS`, `APP_URL` | Render | `https://fitverse-web.vercel.app` |
| `BREVO_API_KEY`, `MAIL_FROM` | Render | Brevo key and verified sender |
| `VITE_API_URL` | Vercel | `https://fitverse-api-lr1q.onrender.com` |

## Privacy and limitations

- Camera processing stays in the browser. Location is used only during runs, and routes are private.
- Admins can see user emails and activity in order to moderate.
- Rep counts and GPS points come from the browser and can be faked.
- The squad lobby updates by polling about once a second.
- Calorie values are estimates, not medical advice.

## Roadmap

Form analysis, more exercises, richer avatar models, progress reports, unlockable rewards and wearable support.
