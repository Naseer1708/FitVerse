# FitVerse: Your Body. Your Avatar. Your Arena.

**India's voice-first 3D AI fitness arena — powered by 7 Sarvam AI products across 19 Indian languages.**

[Live app](https://fitverse-web.vercel.app) · [API health](https://fitverse-api-lr1q.onrender.com/health) · [Repository](https://github.com/Naseer1708/FitVerse)

Built for the **Sarvam AI Year-End Hackathon**.

> The hosted backend runs on a free Render instance and may take a few seconds to wake on the first request.

## Why FitVerse?

Fitness apps usually force manual rep logging, feel lonely, ignore Indian diets, and assume everyone speaks English. **FitVerse turns your New Year fitness resolution into a live multiplayer 3D game that speaks your language.**

| Challenge | FitVerse Solution |
|---|---|
| Manual rep counting | MediaPipe pose tracking counts squats, push-ups & curls directly in your browser (video never leaves your device) |
| Broken New Year resolutions | **AI Resolution Architect** (`sarvam-105b-conversations`) builds a custom 7-day home workout & Desi Indian meal blueprint |
| English-only fitness apps | **12 full-app Indian UI languages** + **19 languages** in Voice Coach & Global Chat translation |
| Lonely training | 4-player **Squad Arena**, live 3D gym presence, Weekly Clash contests, friend stat comparisons & leaderboard |
| Hard nutrition tracking | **Document AI** nutrition label scanner + **AI Desi Meal Estimator** (`"2 masala dosa + sambar"`) |

## 7 Sarvam AI Products Integrated

| # | Product | Model | Where It Powers FitVerse |
|---|---|---|---|
| 1 | **Saaras** | `saaras:v4` | Codemix speech-to-text for the AI Voice Coach (`/voice/transcribe`) |
| 2 | **Bulbul** | `bulbul:v4-flash` | Spoken coach replies, daily briefings, resolution mantras & live workout cues (`/voice/coach-response`, `/voice/cue`, `/ai/briefing`, `/ai/plan`) |
| 3 | **Sarvam 105B** | `sarvam-105b-conversations` | Tool-calling coach (7 read-only data tools + confirmation-gated write proposals), 7-day Resolution Architect, Daily Briefing, Desi Meal Estimator & label value extraction |
| 4 | **Mayura** | `mayura:v1` | Neural translation across 11 Indian languages in coach replies, briefings, plans & global chat |
| 5 | **Sarvam Translate** | `sarvam-translate:v1` | Extended translation for 8 more Indian languages (Assamese, Urdu, Nepali, Konkani, Maithili, Sindhi, Sanskrit, Dogri) |
| 6 | **Document AI** | Document Intelligence | OCR parsing of JPG, PNG & PDF nutrition labels (`/nutrition/scan`) |
| 7 | **Sarvam Prism** | `sarvam-prism` | Real-time global chat moderation & safety screening (`/chat`) |

Open the in-app **Sarvam AI Hub (`/sarvam`)** to inspect live API status, session call counters across all 7 models, and latency telemetry.

### Language Support

- **12 Full-App UI Languages:** English, हिन्दी, বাংলা, தமிழ், తెలుగు, ಕನ್ನಡ, മലയാളം, मराठी, ગુજરાતી, ਪੰਜਾਬੀ, ଓଡ଼ିଆ, اردو (with RTL support)
- **11 Voice + Text Languages (Coach & Chat):** English, Hindi, Bengali, Tamil, Telugu, Kannada, Malayalam, Marathi, Gujarati, Punjabi, Odia
- **8 Additional Text Languages (19 total):** Assamese, Urdu, Nepali, Konkani, Maithili, Sindhi, Sanskrit, Dogri

## Key Features

- **Scroll-Driven 3D Gym & Avatar:** Three.js / React Three Fiber gym where online friends appear with custom outfits and muscle mass scales with XP score (up to 1,000 XP).
- **Camera Workout Arena:** Real-time pose skeleton overlay, joint-angle HUD, celebration confetti, and **live multilingual voice cues every 5 reps**.
- **AI Resolution Architect (`/plan`):** Personalized 7-day workout & Desi meal plan (Indian Veg, Eggetarian, Non-Veg, Jain) with spoken mantra.
- **Daily AI Briefing:** Instant personalized dashboard coaching pulse based on real DB stats, streak, runs & nutrition.
- **AI Voice Coach (`/coach`):** Conversational thread, live audio waveform, quick prompts, Sarvam pipeline trace badges, and confirmation-gated food/water logging.
- **Nutrition & OCR (`/food`):** Quick hydration buttons (+250/+500/+1000 ml), **AI Desi Meal Estimator** with macros, and **Document AI** label scanner.
- **Global Chat (`/chat`):** Real-time chat moderated by **Sarvam Prism**, one-click message translation, **Translate Recent** batch button, and reporting.
- **Squad Lobby (`/rivalry`):** 4-player quick match or private squad, friend invites, and 60-second rep battles with automatic score saving.
- **Outdoor GPS Runs (`/run`):** OpenFreeMap + MapLibre route tracking, live pace, duration, calories & private history.
- **Contests, Streaks, Friends & Admin:** Sunday Weekly Clash (6–9 AM IST), admin-scheduled events, streak tracker, head-to-head friend stats, and moderation console.

## Architecture

```mermaid
flowchart LR
    U[User · 12 UI Languages] --> F[React 19 + Three.js + MediaPipe]
    F --> A[FastAPI Backend]
    A --> D[(PostgreSQL / SQLite)]
    A --> S[Sarvam AI · 7 Products]
    S --> S1[Saaras v4 · STT]
    S --> S2[Sarvam 105B · Tools & Plans]
    S --> S3[Mayura & Translate · 19 Langs]
    S --> S4[Bulbul v4 Flash · TTS]
    S --> S5[Document AI · OCR]
    S --> S6[Sarvam Prism · Safety]
```

## Quick Start (Local Setup)

Requirements: Git, Python 3.10+, Node.js 20.19+ or 22.12+, and a [Sarvam API key](https://dashboard.sarvam.ai).

### 1. Backend

```bash
git clone https://github.com/Naseer1708/FitVerse.git
cd FitVerse/backend
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
python -m pip install -r requirements.txt
```

Create `backend/.env`:

```env
SECRET_KEY=replace_with_a_random_string_of_at_least_32_chars
SARVAM_API_KEY=your_sarvam_api_key
CORS_ORIGINS=http://localhost:5173
APP_URL=http://localhost:5173
# Optional PostgreSQL (leave empty to use local SQLite)
# DATABASE_URL=postgresql://...
SMTP_EMAIL=
SMTP_APP_PASSWORD=
```

Start the API server:

```bash
python -m uvicorn main:app --reload --env-file .env
```

### 2. Frontend

In a second terminal:

```bash
cd FitVerse/frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## Running Tests

From `backend/` (uses temporary SQLite databases — never touches live DB):

```bash
python test_api.py
python test_coach.py
python test_community.py
```

## Security & Privacy

- `SARVAM_API_KEY` stays strictly on the FastAPI backend.
- Camera frames are processed 100% locally in the browser via MediaPipe WASM.
- The AI coach cannot directly mutate the database; `log_food` / `log_water` return proposed actions that require explicit user confirmation.
- GPS routes are private and never shared publicly.

## 2-Minute Judge Demo Flow

1. Open the Landing Page → switch the **12-language Indian dropdown**, preview the 3D avatar exercises & 90-day resolution calculator.
2. Sign in → scroll the **3D Gym Journey** & generate your **Daily AI Briefing** (listen via Bulbul TTS).
3. Visit **AI Plan (`/plan`)** → generate a personalized 7-day Indian Veg workout & meal plan in Hindi/Tamil/Telugu.
4. Open **Workout (`/workout`)** → start camera rep counting with live multilingual voice cues every 5 reps.
5. Open **AI Coach (`/coach`)** → speak/type *"Log 500 ml water"* and observe the **Sarvam pipeline trace** + confirmation button.
6. Open **Nutrition (`/food`)** → test the **AI Desi Meal Estimator** & **Document AI** label scanner.
7. Open **Global Chat (`/chat`)** → test **Sarvam Prism** safety + **Translate Recent**.
8. Open **Sarvam AI Hub (`/sarvam`)** → inspect live call counters across all 7 integrated products!

## Docker

`docker compose up --build`, then open http://localhost:8080. The API reads `backend/.env`; with PostgreSQL it needs `DATABASE_URL` and `SECRET_KEY`.

## Voice mode

Press **Alt+V** or the Voice mode button, or say "voice mode on" once the microphone is allowed (Chrome and Edge). The guide, Nova, understands natural requests with Sarvam 105B, hears with Saaras and speaks with Bulbul. Passwords are never sent to the language model.

## Squad lobby

Quick 1v1 with a bot after 8 seconds if nobody joins, private squads of up to 4, squad chat, peer-to-peer voice, rivals’ avatars and rep counts, and exercise switching during a match.
