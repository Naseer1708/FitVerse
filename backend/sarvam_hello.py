import os, sys
from pathlib import Path
from sarvamai import SarvamAI

env = Path(__file__).with_name(".env")
if env.exists():
    for line in env.read_text().splitlines():
        k, sep, v = line.partition("=")
        if sep and not k.startswith("#"): os.environ.setdefault(k.strip(), v.strip())
key = os.getenv("SARVAM_API_KEY")
if not key: sys.exit("Paste your key after SARVAM_API_KEY= in backend/.env")
r = SarvamAI(api_subscription_key=key).chat.completions(
    model="sarvam-105b-conversations", messages=[{"role": "user", "content": "Say hello to FitVerse."}])
print(r.choices[0].message.content)
