 
# FitVerse — Your Body. Your Avatar. Your Arena. 🚀

**An AI-powered social fitness platform that transforms workouts into an interactive, competitive, and personalized experience.**

FitVerse combines computer vision, voice AI, 3D avatars, fitness tracking, and social gamification to make staying active more engaging.

Built as part of the **Sarvam AI Year-End Hackathon**, FitVerse explores how AI can make fitness more accessible, interactive, and enjoyable.

---

## 🌟 Vision

Traditional fitness applications focus primarily on tracking activity. FitVerse aims to take that experience further by turning every workout into measurable progress, every achievement into motivation, and every fitness goal into an opportunity to connect and compete.

Users can track workouts, interact with an AI voice coach, evolve their virtual avatars, challenge friends, and participate in fitness competitions.

## ✨ Key Features

### 🏋️ AI-Powered Workout Tracking
- Real-time exercise recognition using computer vision.
- Human pose estimation with MediaPipe.
- Repetition counting and exercise-state validation.
- Support for exercises such as push-ups, squats, lunges, jumping jacks, and more.
- Workout history and activity tracking.

### 🧍 Evolving 3D Avatars
- Interactive 3D fitness avatars.
- Avatar progression based on fitness achievements and consistency.
- Visual representation of user activity and milestones.

### 🎙️ Sarvam AI Voice Coach
Voice-first interaction to make fitness management more natural.

Integrated Sarvam technologies:
- **Saaras v4:** Speech-to-text conversion.
- **Bulbul v4 Flash:** Natural text-to-speech generation.
- **Sarvam 105B:** Conversational intelligence and AI-powered interactions.
- **Mayura:** Multilingual translation capabilities.

The goal is to enable users to interact with FitVerse through natural voice commands, ask fitness-related questions, and access platform features conversationally.

### 🥗 Nutrition & Calorie Tracking
- Food and meal logging.
- Calorie intake tracking.
- Workout-based calorie expenditure estimates.
- Daily activity summaries.

### 🏃 Outdoor GPS Running
- GPS-based running activity tracking.
- Distance, duration, and pace monitoring.
- Route visualization.

### ⚔️ Social Fitness & Competition
- Friend discovery and friend requests.
- Fitness challenges and rivalries.
- Workout comparisons.
- Global and exercise-specific leaderboards.
- Shared virtual gym experience.

### 🏆 Gamification
- Daily fitness challenges.
- Activity streaks and milestones.
- Experience points and rewards.
- Weekly competitions.
- Competitive rankings and achievements.

---

## 🧠 AI & Technology

| Component | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, Tailwind CSS |
| 3D Environment | Three.js, React Three Fiber, Drei |
| Computer Vision | MediaPipe |
| Backend | Python, FastAPI |
| Database | PostgreSQL, SQLAlchemy |
| Authentication | JWT |
| Real-time Communication | WebSockets |
| Voice Recognition | Sarvam Saaras v4 |
| Voice Generation | Sarvam Bulbul v4 Flash |
| Conversational AI | Sarvam 105B |
| Translation | Sarvam Mayura |
| GPS Maps | Leaflet, OpenStreetMap |
| Charts | Recharts |
| Deployment | Vercel, Render |
| Database Hosting | Neon PostgreSQL |

---

## 🏗️ Architecture

```text
                  FITVERSE
                     |
       +-------------+-------------+
       |                           |
   FRONTEND                    BACKEND
 React + Vite                  FastAPI
       |                           |
       |                    Authentication
       |                    Fitness APIs
       |                    Social APIs
       |                    Voice APIs
       |                           |
       +-------------+-------------+
                     |
              PostgreSQL
                     |
       +-------------+-------------+
       |             |             |
   COMPUTER       SARVAM        FITNESS
   VISION           AI           SYSTEMS
       |             |             |
   MediaPipe     Saaras v4     Workout Logs
   Pose          Bulbul v4     Nutrition
   Estimation    Sarvam 105B   Leaderboards
                 Mayura        GPS Activities
```

## 📁 Project Structure

```text
FitVerse/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── api.js
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── main.py
│   ├── db.py
│   ├── features.py
│   ├── social.py
│   ├── requirements.txt
│   └── ...
│
└── README.md
```

## ⚙️ Local Setup

### Prerequisites
- Node.js and npm
- Python 3.10+
- PostgreSQL (or SQLite for local development)
- Sarvam AI API key for voice features

### 1. Clone the repository

```bash
git clone https://github.com/Naseer1708/FitVerse.git
cd FitVerse
```

### 2. Start the backend

```bash
cd backend
pip install -r requirements.txt
```

Configure the backend environment variables:

```env
DATABASE_URL=sqlite:///./fitverse.db
SECRET_KEY=replace_with_a_secure_secret
CORS_ORIGINS=http://localhost:5173
SARVAM_API_KEY=your_sarvam_api_key
```

Start the FastAPI server:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend API:

`http://localhost:8000`

API documentation:

`http://localhost:8000/docs`

### 3. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend:

`http://localhost:5173`

Configure the frontend API URL using the environment configuration supported by the Vite build.

---

## 🌐 Deployment

FitVerse uses a separated frontend and backend deployment architecture.

| Service | Platform |
|---|---|
| Frontend | Vercel |
| Backend API | Render |
| Database | Neon PostgreSQL |

**Deployment URLs**

- Frontend: https://fitverse-web.vercel.app
- Backend API: https://fitverse-api-lr1q.onrender.com
- Health endpoint: https://fitverse-api-lr1q.onrender.com/health

---

## 🔐 Security

- Password hashing for user authentication.
- JWT-based API authentication.
- Environment-based configuration for sensitive credentials.
- API keys kept on the backend.
- Camera-based pose processing designed to run locally in the browser by default.

**Important:** Never commit `.env` files, database credentials, JWT secrets, or API keys to GitHub.

---

## 🚀 Hackathon

**Event:** Sarvam AI Year-End Hackathon

**Project:** FitVerse

**Focus Areas:**
- Artificial Intelligence
- Computer Vision
- Voice AI
- 3D Interactive Experiences
- Social Fitness
- Gamification

The hackathon provided an opportunity to explore Sarvam's language and speech technologies and integrate them into a practical AI-powered application.

---

## 🔮 Future Scope

- More accurate exercise recognition and form correction.
- Personalized AI-generated fitness recommendations.
- Expanded multilingual voice interactions.
- More interactive 3D avatar experiences.
- Real-time multiplayer fitness competitions.
- Personalized nutrition recommendations.
- Deeper integration between fitness progress and gamification.

---

## 💡 Our Goal

We want to make fitness more than a routine.

We want to make it an experience where technology motivates people to move, progress, compete, and grow.

**Your Body. Your Avatar. Your Arena.**

---

*Built with curiosity, experimentation, and a vision to make fitness smarter.*

