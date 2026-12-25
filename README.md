# FitVerse: Your Body. Your Avatar. Your Arena.

A social fitness web app that counts your reps through the camera, coaches you by voice in Indian languages and grows your 3D avatar as you train.

Built for the **Sarvam AI Year-End Hackathon**.

- **Live app:** https://fitverse-web.vercel.app
- **API health:** https://fitverse-api-lr1q.onrender.com/health

The backend may take a short while to answer the first request after being idle.

## Features

- **Camera workouts:** squats, push-ups and bicep curls counted with MediaPipe Pose. Video stays on your device. An animated demo shows each movement.
- **3D avatar:** mirrors your movements, and its muscles grow with your score.
- **Avatar studio:** choose top, shorts, skin and headband colours, saved to your account.
- **AI coach:** speak or type. It answers from your own stats and prepares food or water logs that are saved only after you press **Confirm**.
- **Outdoor run:** GPS route, distance, duration, pace, estimated calories and history.
- **Social:** friend requests, stat comparison, leaderboard, streaks and daily challenges.
- **Food and water:** daily logging.
- **Interface:** animated front page and a scroll-driven 3D gym dashboard.

- **Competitions:** a Weekly Clash every Sunday, 6 to 9 AM IST, plus admin-scheduled events with countdowns and live standings.
- **Label scanner:** reads a food label and lets you check the values before saving.

## Sarvam AI

| Product | Model | Used for |
|---|---|---|
| Saaras | `saaras:v4` | Speech to text, including mixed-language speech |
| Bulbul | `bulbul:v4-flash` | Spoken coach replies |
| Sarvam 105B | `sarvam-105b-conversations` | Understanding requests and tool calling |
| Document AI | Document Intelligence | Reading nutrition labels |
| Sarvam Translate | `sarvam-translate:v1` | Text replies in eight more languages |
| Mayura | `mayura:v1` | Translating replies into the chosen language |

**Selectable reply languages:** English, Hindi, Bengali, Tamil, Telugu, Kannada, Malayalam, Marathi, Gujarati, Punjabi and Odia. Text only: Assamese, Urdu, Nepali, Konkani, Maithili, Sindhi, Sanskrit and Dogri. Text and voice support can differ by language.

The coach cannot write to the database, and it only sees the logged-in user's data. If Sarvam chat fails, basic keyword replies are used.

## Tech stack

| Part | Technology |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS, React Router |
| 3D and vision | Three.js, React Three Fiber, MediaPipe Tasks Vision |
| Maps | Leaflet, OpenStreetMap data, CARTO tiles |
| Backend | Python, FastAPI, SQLAlchemy |
| Database | PostgreSQL (Neon); SQLite for local development |
| Auth | JWT, bcrypt |
| Hosting | Vercel and Render |

## Local setup

You need Git, Python 3.10+, Node.js 20.19+ or 22.12+, and a [Sarvam API key](https://dashboard.sarvam.ai) for the coach.

```bash
git clone https://github.com/Naseer1708/FitVerse.git
cd FitVerse/backend
python -m venv .venv
```

Activate the environment:

```bash
.venv\Scripts\activate        # Windows
source .venv/bin/activate     # macOS or Linux
```

Copy `.env.example` to `.env` and set:

```
SARVAM_API_KEY=your_key
SECRET_KEY=a_random_string_of_at_least_32_characters
CORS_ORIGINS=http://localhost:5173
DATABASE_URL=
```

For local SQLite, **delete the `DATABASE_URL` line**. For PostgreSQL, set it to your connection string. Then run:

```bash
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload --env-file .env
```

In a second terminal, from the `FitVerse` folder:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Allow camera, microphone and location access when you use those features.

## Tests

From `backend`:

```bash
python test_api.py
python test_coach.py
```

The tests need no Sarvam key. Don't run them with `DATABASE_URL` pointing at your live database.

## Deployment

| Variable | Set on | Value |
|---|---|---|
| `DATABASE_URL` | Backend | PostgreSQL connection string |
| `SECRET_KEY` | Backend | Random string, 32+ characters |
| `SARVAM_API_KEY` | Backend | Sarvam key |
| `CORS_ORIGINS` | Backend | Frontend URL, no trailing slash |
| `VITE_API_URL` | Frontend | Backend URL, no trailing slash |

See [DEPLOY.md](DEPLOY.md) for more.

## Known limitations

- Rep counts and GPS points come from the browser and can be faked.
- Rate limits are held in memory and reset when the server restarts.
- Run tracking needs the screen to stay open.
- Calorie figures are rough estimates, not medical advice.

## Roadmap

Live head-to-head rivalries, virtual gym, more exercises, richer avatar models, notifications, password reset and database migrations.
