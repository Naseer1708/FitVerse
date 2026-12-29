"""Ears and mouth for voice mode. Open before login, so tightly rate limited."""
from fastapi import APIRouter, HTTPException, Request, UploadFile
from pydantic import BaseModel, Field
from features import sarvam
from main import limit

router = APIRouter()
ip = lambda r: r.headers.get("x-forwarded-for", r.client.host).split(",")[0]

@router.post("/agent/listen")
def listen(file: UploadFile, request: Request, exact: bool = False):
    limit(f"listen:{ip(request)}", 30, 60)
    data = file.file.read(1_000_001)
    if len(data) > 1_000_000: raise HTTPException(413, "Recording is too long")
    kind = (file.content_type or "audio/webm").split(";")[0]
    extra = {"mode": "transcribe", "language_code": "en-IN"} if exact else {"mode": "translate"}
    out = sarvam("speech-to-text", files={"file": ("a." + kind.split("/")[-1], data, kind)}, data={"model": "saaras:v4", **extra})
    return {"text": out.get("transcript") or ""}

class Say(BaseModel):
    text: str = Field(min_length=1, max_length=600)

@router.post("/agent/say")
def say(body: Say, request: Request):
    limit(f"say:{ip(request)}", 40, 60)
    out = sarvam("text-to-speech", json={"text": body.text, "target_language_code": "en-IN", "model": "bulbul:v4-flash"})
    return {"audio": out["audios"][0]}
