"""Sarvam 105B coach. Tools only read the logged-in user's data; writes are proposed, never executed."""
import json
from fastapi import HTTPException
from sqlalchemy import select
import features as f
import social
from db import Run, Workout
from main import dashboard

SYSTEM = ("You are FitVerse's fitness coach. Reply briefly, in the user's language, without markdown. "
          "Use tools for any user data; never invent numbers. log_water, log_food and start_workout only "
          "prepare an action the user must confirm, so never say it is done.")

def tool(name, /, **props):
    return {"type": "function", "function": {"name": name, "description": name.replace("_", " "),
            "parameters": {"type": "object", "properties": props, "required": list(props)}}}

TOOLS = [tool("get_dashboard_stats"), tool("get_today"), tool("get_fitness_streak"),
         tool("get_leaderboard_position"), tool("get_workout_history"),
         tool("get_runs"), tool("get_week_summary"),
         tool("log_water", amount={"type": "integer", "description": "millilitres"}),
         tool("log_food", name={"type": "string"}, amount={"type": "integer", "description": "kcal"}),
         tool("start_workout", exercise={"type": "string", "enum": list(f.KCAL_PER_REP)})]

def run(name, args, u, db, actions):
    # user identity always comes from the session, never from model arguments
    if name == "get_dashboard_stats": return dashboard(u, db)
    if name == "get_today": return f.today(u, db)
    if name == "get_fitness_streak": return {"streak_days": social.stats(db, u.id)["streak"]}
    if name == "get_leaderboard_position": return f.leaderboard(u, db)["me"]
    if name == "get_runs":
        rows = db.scalars(select(Run).where(Run.user_id == u.id).order_by(Run.date.desc()).limit(10))
        return [{"metres": r.metres, "seconds": r.seconds, "date": r.date.isoformat()} for r in rows]
    if name == "get_week_summary": return f.week(u, db)
    if name == "get_workout_history":
        rows = db.scalars(select(Workout).where(Workout.user_id == u.id).order_by(Workout.created_at.desc()).limit(10))
        return [{"exercise": w.exercise, "reps": w.reps, "seconds": w.seconds, "at": w.created_at.isoformat()} for w in rows]
    if name in ("log_water", "log_food"):
        if name == "log_water":
            kind, name_value = "water", "Water"
        else:
            kind, name_value = "food", args.get("name")
        body = f.LogIn(kind=kind, name=name_value, amount=args.get("amount"))
        actions.append({"type": "log", **body.model_dump()})
    elif name == "start_workout" and args.get("exercise") in f.KCAL_PER_REP:
        actions.append({"type": "workout", "exercise": args["exercise"]})
    else:
        return {"error": "unknown tool or arguments"}
    return {"status": "waiting for user confirmation"}

def think(text, u, db):
    messages, actions = [{"role": "system", "content": SYSTEM}, {"role": "user", "content": text}], []
    for _ in range(3):  # bounded tool loop
        out = f.sarvam("v1/chat/completions", json={"model": "sarvam-105b-conversations",
                       "messages": messages, "tools": TOOLS, "max_tokens": 500})
        msg = out["choices"][0]["message"]
        calls = msg.get("tool_calls")
        if not calls:
            if not msg.get("content"): break
            return msg["content"].strip(), actions[:1]
        messages.append(msg)
        for c in calls[:4]:
            try:
                result = run(c["function"]["name"], json.loads(c["function"]["arguments"] or "{}"), u, db, actions)
            except (ValueError, TypeError, AttributeError):
                result = {"error": "invalid arguments"}
            messages.append({"role": "tool", "tool_call_id": c["id"], "content": json.dumps(result)})
    raise HTTPException(502, "Coach could not answer")
