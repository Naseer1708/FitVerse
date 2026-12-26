# FITVERSE — Your Body. Your Avatar. Your Arena.

\<p align="center">   \<strong>An AI-powered social fitness platform that transforms real-world workouts into interactive fitness experiences.\</strong> \</p>

\<p align="center">   \<a href="[https://fitverse-web.vercel.app](https://fitverse-web.vercel.app)">Live Application\</a> ·   \<a href="[https://fitverse-api-lr1q.onrender.com/health](https://fitverse-api-lr1q.onrender.com/health)">API Health\</a> ·   \<a href="[https://github.com/Naseer1708/FitVerse](https://github.com/Naseer1708/FitVerse)">GitHub Repository\</a> \</p>

---

## Overview

**FitVerse** is a gamified fitness platform that combines artificial intelligence, computer vision, 3D visualization, voice interaction and social competition to make fitness more engaging and measurable.

Traditional fitness applications primarily record activity. FitVerse aims to make the experience interactive: users can perform workouts, track their progress, develop a virtual fitness identity, compete with friends and interact with an AI fitness coach.

The platform connects physical activity with a digital fitness experience through intelligent workout tracking, personalized progress, social challenges and AI-powered assistance.

**Our vision:** Make fitness feel less like a routine and more like an experience worth returning to.

## The Problem

Many fitness applications focus on passive tracking, leaving several gaps:

- Workout tracking often requires manual input.
- Users may not receive meaningful feedback about exercise execution.
- Fitness routines can become repetitive without motivation or social interaction.
- Fitness data is frequently disconnected from personalized coaching.
- Language barriers can make voice-based fitness assistance less accessible.

## Our Solution

FitVerse brings these experiences together in one platform:

| Challenge                      | FitVerse approach                                  |
| ------------------------------ | -------------------------------------------------- |
| Manual workout tracking        | Camera-based pose estimation and exercise tracking |
| Lack of engagement             | Gamification, XP, streaks and evolving avatars     |
| Limited motivation             | Friends, leaderboards and competitive challenges   |
| Disconnected fitness data      | Unified activity and progress dashboard            |
| Limited interaction            | Sarvam-powered AI Voice Coach                      |
| Repetitive workout experiences | Rivalries and virtual gym experiences              |

## Core Features

### 1. AI-Powered Workout Tracking

FitVerse uses computer vision to make workouts more interactive.

- Camera-based pose estimation.
- Body landmark detection and visualization.
- Exercise-specific repetition tracking.
- Workout duration and activity summaries.
- Form-awareness and movement feedback.

The intended processing pipeline is:

`Webcam → Pose Estimation → Landmark Analysis → Exercise Logic → Rep Validation → Workout Summary`

Pose processing is designed to run in the browser, reducing the need to upload camera footage to the backend.

### 2. 3D Avatar and Fitness Identity

Users can build a virtual representation of their fitness journey.

- 3D fitness avatar.
- Avatar customization.
- Fitness progression and experience points.
- Achievement-based progression.
- Visual representation of fitness milestones.

The avatar is a gamified representation of progress, not a medical assessment of body composition.

### 3. Sarvam AI Voice Coach

One of FitVerse's key differentiators is its integration with Sarvam AI.

Instead of requiring users to navigate every feature manually, the Voice Coach is designed to support natural voice interaction.

**Speech-to-Text — Saaras**

Converts spoken user commands into text.

**Text-to-Speech — Bulbul**

Generates spoken responses from the AI Coach.

**Multilingual interaction**

Sarvam language capabilities can help make fitness interaction more accessible across supported Indian languages.

Example interactions:

- "Start my squat workout."
- "Show my fitness score."
- "How many calories have I logged?"
- "Tell me about my workout progress."
- "Prepare a challenge for my friend."

**Voice interaction architecture:**

`User Speech → Browser Microphone → FastAPI Backend → Sarvam Saaras → Command Processing → Application Service → Response → Sarvam Bulbul → Audio Playback`

All Sarvam API credentials remain on the backend. Commands that trigger consequential actions should require user confirmation.

### 4. Social Fitness

FitVerse is designed to make fitness a shared experience.

- Friend discovery and connections.
- Fitness progress comparisons.
- Competitive workout challenges.
- Activity-based engagement.
- Social fitness experiences.

### 5. Quick Rivalry

A competitive workout experience where users can challenge one another.

The planned rivalry flow includes:

1. Select a supported exercise.
2. Find an opponent or invite a friend.
3. Synchronize the match countdown.
4. Complete the workout within the match duration.
5. Compare validated results.
6. Record the match outcome.

### 6. Fitness Dashboard

A unified view of a user's fitness journey.

- Workout activity.
- Fitness score and progression.
- Estimated calories consumed and burned.
- Daily activity and streaks.
- Challenges and achievements.
- Leaderboard position.

### 7. Outdoor Running

The platform also incorporates an outdoor fitness experience.

- GPS-based route tracking.
- Running distance and duration.
- Pace calculation.
- Route visualization.
- Activity history.

Location sharing should remain opt-in and restricted to the user's selected audience.

### 8. Gamification and Competition

FitVerse introduces game-inspired motivation into fitness.

- XP and progression.
- Daily challenges.
- Fitness streaks.
- Global leaderboards.
- Exercise-specific rankings.
- Weekly competition events.
- Achievement-based rewards.

The highest-ranked overall participant earns the title:

**THE CONQUEROR**

---

## What Makes FitVerse Different?

FitVerse is not designed to be just another workout tracker.

| Dimension               | Our approach                             |
| ----------------------- | ---------------------------------------- |
| Artificial Intelligence | Sarvam-powered voice interaction         |
| Computer Vision         | Camera-based pose estimation             |
| Personalization         | 3D avatar and fitness progression        |
| Competition             | Quick Rivalry and leaderboards           |
| Accessibility           | Multilingual voice interaction           |
| Engagement              | XP, challenges, streaks and achievements |
| Connectivity            | Social fitness and shared experiences    |

The central idea is to connect **physical movement, intelligent assistance and social motivation** into one continuous fitness experience.

## System Architecture

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[Fitness Dashboard]
    B --> D[Camera and Pose Tracking]
    B --> E[3D Avatar]
    B --> F[Voice Coach]
    B --> G[Social and Competition]

    D --> H[Pose and Exercise Analysis]
    F --> I[FastAPI Backend]
    G --> I
    C --> I
    H --> I

    I --> J[Authentication and Application Services]
    I --> K[PostgreSQL Database]
    I --> L[Sarvam AI APIs]
    I --> M[Realtime Services]

    L --> N[Saaras Speech-to-Text]
    L --> O[Bulbul Text-to-Speech]
```

## Technology Stack

| Layer           | Technologies                |
| --------------- | --------------------------- |
| Frontend        | React, Vite, JavaScript     |
| Styling         | CSS, Tailwind CSS           |
| 3D Graphics     | Three.js, React Three Fiber |
| Visualization   | Recharts                    |
| Computer Vision | MediaPipe Pose              |
| Backend         | Python, FastAPI             |
| Database        | PostgreSQL, SQLAlchemy      |
| Authentication  | JWT-based authentication    |
| AI Voice        | Sarvam Saaras and Bulbul    |
| Maps            | MapLibre / OpenFreeMap      |
| Deployment      | Vercel, Render              |
| Version Control | Git and GitHub              |

## Sarvam AI Integration

Sarvam AI is an important part of the FitVerse interaction layer.

| Sarvam capability        | FitVerse application                                 |
| ------------------------ | ---------------------------------------------------- |
| Saaras Speech-to-Text    | Converts spoken fitness commands into text           |
| Bulbul Text-to-Speech    | Produces spoken AI Coach responses                   |
| Translation capabilities | Supports multilingual interaction where configured   |
| Additional Sarvam models | Potential extensions for future intelligent features |

The application uses a backend-proxy architecture to protect API credentials and validate user actions.

Official documentation:

- [Sarvam AI Documentation](https://docs.sarvam.ai/)
- [Speech-to-Text](https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/overview)
- [Text-to-Speech](https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/overview)

## Getting Started

### Prerequisites

- Node.js and npm
- Python 3.10+
- PostgreSQL database
- Sarvam API key

### 1. Clone the repository

```bash
git clone https://github.com/Naseer1708/FitVerse.git
cd FitVerse
```

### 2. Configure the backend

```bash
cd backend
pip install -r requirements.txt
```

Create a `.env` file in the backend directory:

```env
DATABASE_URL=your_postgresql_connection_string
SECRET_KEY=your_secure_secret_key
SARVAM_API_KEY=your_sarvam_api_key
CORS_ORIGINS=http://localhost:5173
```

Add other environment variables required by the features enabled in your deployment. Never commit real credentials.

### 3. Start the backend

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend health check:

```text
http://localhost:8000/health
```

### 4. Configure the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Configure the frontend API URL using the environment configuration expected by the project:

```env
API_URL=http://localhost:8000
```

### 5. Start the frontend

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

## Deployment

FitVerse uses a separately deployed frontend and backend.

| Component   | Platform        | URL                                                                                            |
| ----------- | --------------- | ---------------------------------------------------------------------------------------------- |
| Frontend    | Vercel          | [https://fitverse-web.vercel.app](https://fitverse-web.vercel.app)                             |
| Backend API | Render          | [https://fitverse-api-lr1q.onrender.com](https://fitverse-api-lr1q.onrender.com)               |
| API Health  | Render          | [https://fitverse-api-lr1q.onrender.com/health](https://fitverse-api-lr1q.onrender.com/health) |
| Database    | Neon PostgreSQL | Managed database                                                                               |

The deployed frontend communicates with the backend API over HTTPS.

## Privacy, Security and Responsible Fitness

FitVerse is designed around responsible handling of user activity and personal data.

- Authentication and protected backend endpoints.
- Server-side validation of sensitive operations.
- API keys stored in backend environment variables.
- Camera processing designed to run locally in the browser.
- GPS access requires user permission.
- Fitness and calorie values are estimates, not medical measurements.
- Workout tracking should include appropriate pause and stop controls.
- Location and social visibility should respect user privacy.

FitVerse is a fitness engagement platform, not a substitute for medical advice or professional supervision.

## Current Development Status

FitVerse is an actively evolving project. The deployed application and repository contain the working foundation, while additional product experiences continue to be refined.

| Area                             | Status                   |
| -------------------------------- | ------------------------ |
| Frontend deployment              | Deployed                 |
| Backend API deployment           | Deployed                 |
| PostgreSQL integration           | Configured               |
| Authentication foundation        | Implemented              |
| Sarvam integration modules       | Present in backend       |
| AI Voice Coach experience        | Under active development |
| Advanced avatar customization    | Under development        |
| Expanded social competition      | Planned / evolving       |
| Advanced rivalry matchmaking     | Planned / evolving       |
| Expanded analytics and reporting | Future enhancement       |

Only features that have been implemented and verified should be presented as completed in the final hackathon demonstration.

## Future Scope

Our roadmap includes:

- More accurate exercise-specific form analysis.
- Adaptive workout recommendations.
- Advanced 3D avatar customization.
- Intelligent fitness progress reports.
- More multilingual AI Coach capabilities.
- Expanded real-time competitive workouts.
- Shared virtual gym experiences.
- Improved nutrition intelligence.
- Wearable device integration.
- Personalized fitness insights based on activity history.

## Impact

FitVerse aims to make fitness more:

- **Interactive:** Real-world movement becomes part of a digital experience.
- **Accessible:** Voice interaction can reduce dependence on complex navigation.
- **Engaging:** Gamification encourages consistent participation.
- **Social:** Friends and competitions add a community dimension.
- **Intelligent:** AI and computer vision support more meaningful interactions.

## Project Information

**Project:** FitVerse
**Category:** AI / Health & Fitness / Computer Vision / Social Gaming
**AI Integration:** Sarvam AI
**Frontend:** React + Vite
**Backend:** FastAPI
**Database:** PostgreSQL

**Tagline:** Your Body. Your Avatar. Your Arena.

---

\<p align="center">
&#x20; \<strong>FITVERSE\</strong>\<br/>
&#x20; Transform Movement Into Momentum.
\</p>
