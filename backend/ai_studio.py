"""Advanced Sarvam AI Studio endpoints: Resolution Architect, Daily Briefing, Meal Estimator, Voice Cues & Telemetry."""
import json
import os
import re
from datetime import timedelta
from typing import Literal
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import func, select
import features as f
import social
from db import Log, Run, Workout, now
from main import current_user, dashboard, get_db, limit

router = APIRouter()

PRODUCTS = [
    {"id": "saaras", "name": "Saaras v4", "model": "saaras:v4", "role": "Speech to Text (codemix)", "endpoint": "/voice/transcribe"},
    {"id": "bulbul", "name": "Bulbul v4 Flash", "model": "bulbul:v4-flash", "role": "Multilingual Text to Speech", "endpoint": "/voice/coach-response, /voice/cue"},
    {"id": "llm", "name": "Sarvam 105B", "model": "sarvam-105b-conversations", "role": "Agentic Coach, Tool Calling, Planner & Meal AI", "endpoint": "/voice/coach-response, /ai/plan, /ai/briefing, /nutrition/estimate"},
    {"id": "mayura", "name": "Mayura v1", "model": "mayura:v1", "role": "Neural Translation (11 Indian languages)", "endpoint": "/chat/{id}/translate, /ai/plan, /ai/briefing"},
    {"id": "translate", "name": "Sarvam Translate v1", "model": "sarvam-translate:v1", "role": "Extended Translation (8 more Indian languages)", "endpoint": "/voice/coach-response, /chat/{id}/translate"},
    {"id": "docai", "name": "Document Intelligence", "model": "document-intelligence", "role": "Nutrition Label OCR & Extraction", "endpoint": "/nutrition/scan"},
    {"id": "prism", "name": "Sarvam Prism", "model": "sarvam-prism", "role": "Real-time Chat Moderation & Safety", "endpoint": "/chat"},
]

def _parse_json(raw: str):
    m = re.search(r"\{.*\}", raw or "", re.S)
    if not m:
        raise ValueError("No JSON object found")
    return json.loads(m.group())

def _translate(text: str, language: str) -> str:
    if not text or language in ("auto", "en-IN"):
        return text
    try:
        model = "sarvam-translate:v1" if language in f.TEXT_ONLY else "mayura:v1"
        out = f.sarvam("translate", json={
            "input": text[:1000],
            "source_language_code": "en-IN",
            "target_language_code": language,
            "model": model,
        })
        return out.get("translated_text") or text
    except (HTTPException, KeyError, TypeError):
        return text

def _tts(text: str, language: str):
    lang = "en-IN" if language == "auto" else language
    if lang in f.TEXT_ONLY:
        return None
    voice = {"text": text[:1000], "target_language_code": lang, "model": "bulbul:v4-flash"}
    if lang in ("en-IN", "hi-IN"):
        voice["speaker"] = "ishita_enhi_companion"
    try:
        payload = f.sarvam("text-to-speech", json=voice)
        audios = payload.get("audios") if isinstance(payload, dict) else None
        return audios[0] if audios else None
    except (HTTPException, KeyError, IndexError, TypeError):
        return None

@router.get("/sarvam/status")
def sarvam_status():
    stats = getattr(f, "TELEMETRY", {"total_calls": 0, "by_product": {}, "last_ms": 0})
    return {
        "configured": bool(os.getenv("SARVAM_API_KEY")),
        "product_count": len(PRODUCTS),
        "voice_languages": 11,
        "total_languages": 19,
        "products": PRODUCTS,
        "telemetry": stats,
    }

class PlanIn(BaseModel):
    goal: Literal["fat_loss", "muscle_gain", "stamina", "consistency"] = "consistency"
    level: Literal["beginner", "intermediate", "advanced"] = "beginner"
    diet: Literal["indian_veg", "eggetarian", "non_veg", "jain"] = "indian_veg"
    days_per_week: int = Field(ge=2, le=7, default=5)
    minutes: int = Field(ge=10, le=90, default=30)
    language: Literal[f.LANGS] = "en-IN"
    with_audio: bool = False

def _fallback_plan(body: PlanIn):
    goal_label = {
        "fat_loss": "Fat Loss & Tone",
        "muscle_gain": "Strength & Lean Muscle",
        "stamina": "Cardio & Endurance",
        "consistency": "Unbreakable New Year Habit",
    }[body.goal]
    meals = {
        "indian_veg": [
            "Poha with peanuts & mint chutney",
            "2 multigrain rotis, dal tadka, paneer bhurji & kachumber",
            "Roasted makhana & masala chai (low sugar)",
            "Moong dal chilla with curd",
        ],
        "eggetarian": [
            "2 boiled eggs + oats upma",
            "Brown rice, rajma & cucumber raita",
            "Sprouts chaat with lemon",
            "Egg bhurji with 2 phulkas & sauteed greens",
        ],
        "non_veg": [
            "2 egg omelette + 1 toast + fruit",
            "Grilled chicken tikka, 2 rotis & dal",
            "Roasted chana & buttermilk",
            "Fish curry / chicken stir-fry with millet rice",
        ],
        "jain": [
            "Sabudana/rajgira upma with coconut chutney",
            "2 jowar rotis, moong dal & paneer tikka (no onion/garlic)",
            "Handful of almonds & roasted makhana",
            "Lauki sabzi with dal khichdi & curd",
        ],
    }[body.diet]
    days = []
    splits = [
        ("Lower Body Ignition", "3x12 Squats, 2x30s Wall Sit, 15m brisk walk"),
        ("Upper Body Push", "3x10 Push-ups, 3x12 Bicep Curls, 2x30s Plank"),
        ("Active Recovery Run", "20m easy outdoor GPS run + 10m mobility"),
        ("Power Circuit", "4x10 Squats, 4x8 Push-ups, 4x10 Curls"),
        ("Core & Endurance", "25m interval jog/walk + 3x15 Squats"),
        ("Squad Challenge Day", "Join a 60s FitVerse Squad Battle + stretch"),
        ("Mindful Reset", "Gentle walk, hydration 3L, plan next week"),
    ]
    for i, (focus, work) in enumerate(splits):
        days.append({
            "day": f"Day {i + 1}",
            "focus": focus,
            "workout": work if i < body.days_per_week else "Active recovery walk & stretching",
            "calories_target": 1800 if body.goal == "fat_loss" else 2250 if body.goal == "muscle_gain" else 2000,
        })
    return {
        "title": f"{goal_label} · 7-Day Blueprint",
        "mantra": "Small clean reps every day beat perfect plans once a month.",
        "daily_water_ml": 3000,
        "protein_g": 85 if body.goal == "muscle_gain" else 70,
        "days": days,
        "meals": [
            {"slot": "Breakfast", "dish": meals[0]},
            {"slot": "Lunch", "dish": meals[1]},
            {"slot": "Snack", "dish": meals[2]},
            {"slot": "Dinner", "dish": meals[3]},
        ],
        "tips": [
            "Log your first set in FitVerse Camera Workout before 9 AM IST.",
            "Hit 250 ml water every 90 minutes to protect energy & streak focus.",
            "Invite 1 friend to a 60-second Squad Battle on Day 6 for accountability.",
        ],
        "source": "offline-template",
    }

@router.post("/ai/plan")
def generate_plan(body: PlanIn, u=Depends(current_user)):
    limit(f"plan:{u.id}", 10, 300)
    plan = None
    if os.getenv("SARVAM_API_KEY"):
        prompt = (
            f"Create a concise 7-day Indian home fitness & meal resolution plan for a {body.level} user. "
            f"Goal: {body.goal}. Diet: {body.diet}. Workout days/week: {body.days_per_week}. Session length: {body.minutes} min. "
            "Focus on FitVerse exercises (squats, push-ups, bicep curls, outdoor GPS runs). "
            'Return STRICT JSON only: {"title": string, "mantra": string, "daily_water_ml": int, "protein_g": int, '
            '"days": [{"day": "Day 1", "focus": string, "workout": string, "calories_target": int}], '
            '"meals": [{"slot": "Breakfast|Lunch|Snack|Dinner", "dish": string}], "tips": [string, string, string]}. '
            "Keep days length 7, meals length 4, tips length 3."
        )
        try:
            out = f.sarvam("v1/chat/completions", json={
                "model": "sarvam-105b-conversations",
                "temperature": 0.4,
                "max_tokens": 900,
                "messages": [
                    {"role": "system", "content": "You are an elite Indian fitness & nutrition coach. Output valid JSON only."},
                    {"role": "user", "content": prompt},
                ],
            })
            parsed = _parse_json(out["choices"][0]["message"]["content"])
            if parsed.get("days") and parsed.get("meals"):
                plan = {**parsed, "source": "sarvam-105b-conversations"}
        except Exception:
            plan = None
    if not plan:
        plan = _fallback_plan(body)
    target_lang = "en-IN" if body.language == "auto" else body.language
    if target_lang != "en-IN":
        plan["mantra"] = _translate(plan.get("mantra", ""), target_lang)
        plan["title"] = _translate(plan.get("title", ""), target_lang)
        plan["tips"] = [_translate(t, target_lang) for t in plan.get("tips", [])[:3]]
    audio = _tts(f"{plan['title']}. {plan['mantra']}", target_lang) if body.with_audio else None
    return {**plan, "language": target_lang, "audio": audio}

class BriefingIn(BaseModel):
    language: Literal[f.LANGS] = "en-IN"
    with_audio: bool = False

@router.post("/ai/briefing")
def daily_briefing(body: BriefingIn, u=Depends(current_user), db=Depends(get_db)):
    limit(f"brief:{u.id}", 15, 300)
    dash = dashboard(u, db)
    today = f.today(u, db)
    st = social.stats(db, u.id)
    board = f.leaderboard(u, db)["me"]
    runs_km = round((db.scalar(select(func.coalesce(func.sum(Run.metres), 0)).where(Run.user_id == u.id)) or 0) / 1000, 1)
    context = {
        "username": u.username,
        "score": board["score"],
        "rank": board["rank"],
        "streak_days": st["streak"],
        "workouts": dash["workouts"],
        "calories_burned": dash["calories_burned"],
        "runs_km": runs_km,
        "today_water_ml": today["water_ml"],
        "today_food_kcal": today["food_kcal"],
        "challenges": today["challenges"],
    }
    text = None
    source = "offline-template"
    if os.getenv("SARVAM_API_KEY"):
        try:
            out = f.sarvam("v1/chat/completions", json={
                "model": "sarvam-105b-conversations",
                "temperature": 0.5,
                "max_tokens": 140,
                "messages": [
                    {"role": "system", "content": "You are FitVerse's energetic personal coach. Give a sharp 2-sentence daily briefing using ONLY the provided stats. No markdown, no hashtags."},
                    {"role": "user", "content": json.dumps(context)},
                ],
            })
            text = out["choices"][0]["message"]["content"].strip()
            source = "sarvam-105b-conversations"
        except Exception:
            text = None
    if not text:
        next_ch = min(today["challenges"], key=lambda c: c["done"] / max(1, c["target"]))
        remain = max(0, next_ch["target"] - next_ch["done"])
        text = (
            f"Welcome back, {u.username}! You are ranked #{board['rank']} with {board['score']} XP and a {st['streak']}-day streak. "
            f"Knock out {remain} more reps toward {next_ch['title']} and drink 250 ml water to lock in today's momentum."
        )
    target_lang = "en-IN" if body.language == "auto" else body.language
    if target_lang != "en-IN":
        text = _translate(text, target_lang)
    audio = _tts(text, target_lang) if body.with_audio else None
    return {"text": text, "language": target_lang, "source": source, "audio": audio, "stats": context}

class MealQuery(BaseModel):
    query: str = Field(min_length=2, max_length=200)

@router.post("/nutrition/estimate")
def estimate_meal(body: MealQuery, u=Depends(current_user)):
    limit(f"meal:{u.id}", 20, 300)
    if not os.getenv("SARVAM_API_KEY"):
        raise HTTPException(503, "Set SARVAM_API_KEY to enable AI Desi Meal Estimator.")
    try:
        out = f.sarvam("v1/chat/completions", json={
            "model": "sarvam-105b-conversations",
            "temperature": 0.1,
            "max_tokens": 220,
            "messages": [
                {"role": "system", "content": 'Estimate nutrition for this Indian or global meal. Return STRICT JSON only: {"name": string (max 50 chars), "calories": int, "protein_g": int, "carbs_g": int, "fat_g": int, "serving": string, "tip": string}.'},
                {"role": "user", "content": body.query},
            ],
        })
        found = _parse_json(out["choices"][0]["message"]["content"])
        return {
            "name": str(found.get("name") or body.query)[:60],
            "calories": max(1, min(5000, int(found.get("calories") or 250))),
            "protein_g": max(0, int(found.get("protein_g") or 0)),
            "carbs_g": max(0, int(found.get("carbs_g") or 0)),
            "fat_g": max(0, int(found.get("fat_g") or 0)),
            "serving": str(found.get("serving") or "1 serving"),
            "tip": str(found.get("tip") or ""),
        }
    except Exception:
        raise HTTPException(502, "Could not estimate that meal right now. Try entering calories manually.")

class CueIn(BaseModel):
    text: str = Field(min_length=1, max_length=160)
    language: Literal[f.LANGS] = "en-IN"

@router.post("/voice/cue")
def voice_cue(body: CueIn, u=Depends(current_user)):
    limit(f"cue:{u.id}", 30, 60)
    lang = "en-IN" if body.language == "auto" else body.language
    spoken = _translate(body.text, lang) if lang != "en-IN" else body.text
    audio = _tts(spoken, lang)
    return {"text": spoken, "language": lang, "audio": audio}
