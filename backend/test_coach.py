import json, test_api as t
import features as f

def fake(path, **kw):
    if path == "text-to-speech": return {"audios": ["x"]}
    msgs = kw["json"]["messages"]
    if msgs[-1]["role"] == "tool": return {"choices": [{"message": {"content": "Please confirm."}}]}
    call = lambda i, n, a: {"id": i, "type": "function", "function": {"name": n, "arguments": json.dumps(a)}}
    return {"choices": [{"message": {"role": "assistant", "content": None,
            "tool_calls": [call("1", "log_water", {"amount": 500, "user_id": 2})]}}]}

f.sarvam = fake
before = t.c.get("/today", headers=t.h).json()["water_ml"]
r = t.c.post("/voice/coach-response", json={"text": "log 500 ml water"}, headers=t.h).json()
assert r["actions"] == [{"type": "log", "kind": "water", "name": "Water", "amount": 500}], r
assert t.c.get("/today", headers=t.h).json()["water_ml"] == before  # nothing written without confirmation
print("Coach tests passed")
