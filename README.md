# FitVerse — Your Body. Your Avatar. Your Arena. 🚀

**A social fitness web app with camera-based rep counting, a Sarvam AI voice coach, 3D avatars and GPS running.**

Built for the **Sarvam AI Year-End Hackathon**.

- Frontend: https://fitverse-web.vercel.app
- Backend API: https://fitverse-api-lr1q.onrender.com ([health](https://fitverse-api-lr1q.onrender.com/health))

## ✨ Features

### 🏋️ Camera workouts
- Pose estimation with MediaPipe, running in the browser. Video stays on your device.
- Rep counting for squats, push-ups and bicep curls, with an animated how-to guide.
- A 3D avatar that mirrors your movement.

### 🎙️ AI voice coach
- Speak or type a request.
- Answers questions about your stats, today's totals, streak, rank and recent workouts.
- Prepares food and water logs, which are saved only after you press **Confirm**.
- Points you to the right exercise when you ask to start a workout.
- Falls back to basic keyword replies if Sarvam chat fails.

| Sarvam product | Model | Use |
|---|---|---|
| Saaras | `saaras:v4` | Speech to text, keeping mixed-language speech |
| Bulbul | `bulbul:v4-flash` | Spoken replies |
| Sarvam 105B Conversations | `sarvam-105b-conversations` | Understanding requests and tool calling |

The coach is asked to reply in the user's language. Multilingual voice and the 105B tool calling still need testing against the live Sarvam API.

### 🥗 Food and water
- Log food (kcal) and water (ml) and see today's totals.

### 🏃 Outdoor run
- GPS route on a map, with distance, pause, resume and discard.
- Filtering of inaccurate GPS points and impossible jumps.
- Private run history with distance and pace.

### ⚔️ Social and progress
- Friend requests by username and side-by-side stat comparison.
- Global leaderboard, streaks and fitness tiers.
- Three daily exercise challenges.
- A scroll-driven 3D gym dashboard.

## 🧠 Tech stack

| Component | Technology |
|---|---|
| Frontend | React 19, Vite, JavaScript, Tailwind CSS, React Router |
| 3D | Three.js, React Three Fiber |
| Computer vision | MediaPipe Tasks Vision |
| Maps | Leaflet, OpenStreetMap |
| Backend | Python, FastAPI, SQLAlchemy |
| Database | PostgreSQL (Neon), SQLite locally |
| Authentication | JWT, bcrypt |
| Hosting | Vercel (frontend), Render (backend) |

## 📁 Project structure

```text
frontend/src/      main.jsx, api.js, Workout.jsx, Run.jsx, Avatar.jsx,
                   Journey.jsx, Extras.jsx, Friends.jsx, Guide.jsx, Menu.jsx
backend/           main.py, db.py, features.py, coach.py, social.py,
                   test_api.py, test_coach.py
```

## ⚙️ Local setup

You need Node.js, Python 3.10+ and a Sarvam API key for voice and AI features.

```bash
git clone https://github.com/Naseer1708/FitVerse.git
cd FitVerse
```

Backend (PowerShell):

```powershell
cd backend
python -m pip install -r requirements.txt
$env:SARVAM_API_KEY="your-key"
python -m uvicorn main:app --reload
```

On macOS or Linux, use `export SARVAM_API_KEY="your-key"`. Without `DATABASE_URL`, a local SQLite database is used. API docs are at http://localhost:8000/docs.

Frontend, in a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## 🧪 Tests

From `backend`:

```bash
python test_api.py
python test_coach.py
```

`test_coach.py` uses a fake Sarvam, so it needs no API key.

## 🌐 Deployment

| Variable | Where | Purpose |
|---|---|---|
| `DATABASE_URL` | Backend | PostgreSQL connection string |
| `SECRET_KEY` | Backend | JWT signing key, 32+ characters |
| `SARVAM_API_KEY` | Backend | Sarvam access |
| `CORS_ORIGINS` | Backend | Frontend URL |
| `VITE_API_URL` | Frontend | Backend URL |

See `DEPLOY.md` for steps.

## 🔐 Security

- Passwords are hashed and API routes for user data require login.
- The Sarvam key stays on the backend.
- The AI coach cannot write to the database.
- Never commit `.env` files, credentials or API keys.

## 🔮 Roadmap

- UI redesign and Avatar Studio with saved customization
- MapLibre and MapTiler outdoor map
- Mayura translation and a language selector
- Sarvam Vision for nutrition labels
- More exercises and form feedback
- Friend challenges, achievements and notifications

**Your Body. Your Avatar. Your Arena.**
