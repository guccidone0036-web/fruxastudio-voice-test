import os, sys, io, json, base64, threading
sys.path.insert(0, "/kaggle/working/chatterbox-hi/chatterbox/src")
import numpy as np, soundfile as sf, torch
from scipy.ndimage import uniform_filter1d
from PIL import Image, ImageFilter, ImageEnhance
from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel
from chatterbox.tts import ChatterboxTTS

API_SECRET = os.environ.get("FRUXA_API_SECRET") or "FRUXA_SHIELD_9921_SEC"

app = FastAPI(title="Fruxa Fast Single-GPU Plug Server", docs_url=None, redoc_url=None)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

def check_auth(x_api_key: str):
    if not API_SECRET or x_api_key != API_SECRET:
        raise HTTPException(status_code=403, detail="Unauthorized Access Blocked")

dev = torch.device("cuda:0") if torch.cuda.is_available() else torch.device("cpu")
model = ChatterboxTTS.from_pretrained(dev)
model.t3.tfmr.config._attn_implementation = "eager"
gpu_lock = threading.Lock()

CFG_PATH = "/kaggle/working/voices_db/fruxa_voice_settings.json"
VOICE_CFG = json.load(open(CFG_PATH)) if os.path.exists(CFG_PATH) else {}
COND_CACHE = {}

EMOTION_MAP = {
    "neutral":  {"exag": 0.00, "cfg": 0.00,  "temp": 0.00},
    "friendly": {"exag": 0.06, "cfg": 0.02,  "temp": 0.02},
    "happy":    {"exag": 0.22, "cfg": 0.03,  "temp": 0.04},
    "excited":  {"exag": 0.35, "cfg": 0.05,  "temp": 0.05},
    "sad":      {"exag": 0.08, "cfg": -0.15, "temp": -0.08},
    "serious":  {"exag": 0.04, "cfg": -0.08, "temp": -0.05},
    "angry":    {"exag": 0.42, "cfg": 0.08,  "temp": -0.04},
    "whisper":  {"exag": 0.02, "cfg": -0.18, "temp": -0.08},
}

class TTSReq(BaseModel):
    text: str
    voice_file: str = ""
    emotion: str = "neutral"
    ref_b64: str = ""

class UpscaleReq(BaseModel):
    image_b64: str
    target_width: int = 7680
    sharpness: float = 2.0

def polish_audio(wav_np, sr):
    window = max(1, int(sr * 0.02))
    rms = np.sqrt(uniform_filter1d(wav_np**2, size=window) + 1e-10)
    target_rms = np.minimum(rms, 0.12) + np.maximum(rms - 0.12, 0) / 2.0
    gain = uniform_filter1d(target_rms / np.maximum(rms, 1e-8), size=max(1, int(sr * 0.05)))
    out = wav_np * gain
    peak = np.max(np.abs(out))
    if peak > 0.98: out *= (0.98 / peak)
    return out.astype(np.float32)

@app.get("/health")
def health():
    return {"status": "online", "device": str(dev)}

@app.post("/v1/tts")
def generate_tts(req: TTSReq, x_api_key: str = Header(default="")):
    check_auth(x_api_key)
    vname = os.path.basename(req.voice_file)
    local_ref = f"/kaggle/working/voices_db/{vname}"
    if vname and os.path.exists(local_ref):
        ref_path = local_ref
    elif req.ref_b64:
        raw = base64.b64decode(req.ref_b64.split(",", 1)[-1])
        ref_path = f"/kaggle/working/voices_db/custom_{abs(hash(req.ref_b64[:60]))}.wav"
        if not os.path.exists(ref_path):
            with open(ref_path, "wb") as f: f.write(raw)
    else:
        ref_path = "/kaggle/working/voices_db/01_shima_child_girl.wav"

    vkey = vname.replace(".wav", "").replace(".mp3", "")
    base = VOICE_CFG.get(vkey, {"exaggeration": 0.0001, "cfg_weight": 0.65, "temperature": 1.0})
    emo = EMOTION_MAP.get(req.emotion.lower().strip(), EMOTION_MAP["neutral"])

    exag = max(0.0001, min(1.0, base.get("exaggeration", 0.0001) + emo["exag"]))
    cfg  = max(0.10,   min(1.0, base.get("cfg_weight", 0.65) + emo["cfg"]))
    temp = max(0.01,   min(1.0, base.get("temperature", 1.0) + emo["temp"]))

    with gpu_lock:
        torch.manual_seed(4)
        ckey = (ref_path, round(exag, 4))
        with torch.inference_mode():
            if ckey not in COND_CACHE:
                model.prepare_conditionals(ref_path, exaggeration=exag)
                COND_CACHE[ckey] = model.conds
            else:
                model.conds = COND_CACHE[ckey]
            wav = model.generate(
                req.text.strip(),
                audio_prompt_path=None,
                exaggeration=exag,
                cfg_weight=cfg,
                temperature=temp,
                language_id="hi"
            )
    wav_np = wav.detach().cpu().float().squeeze().numpy()
    final_wav = polish_audio(wav_np, model.sr)
    buf = io.BytesIO()
    sf.write(buf, final_wav, model.sr, format="WAV")
    return Response(content=buf.getvalue(), media_type="audio/wav")

@app.post("/v1/upscale")
def upscale_img(req: UpscaleReq, x_api_key: str = Header(default="")):
    check_auth(x_api_key)
    raw = base64.b64decode(req.image_b64.split(",", 1)[-1])
    im = Image.open(io.BytesIO(raw)).convert("RGB")
    scale = req.target_width / max(im.width, 1)
    up = im.resize((req.target_width, max(1, int(im.height * scale))), Image.Resampling.LANCZOS)
    up = up.filter(ImageFilter.UnsharpMask(radius=1.5, percent=int(req.sharpness * 90), threshold=2))
    up = ImageEnhance.Contrast(up).enhance(1.08)
    up = ImageEnhance.Color(up).enhance(1.06)
    buf = io.BytesIO()
    up.save(buf, format="PNG", optimize=True)
    return {"image_b64": "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii")}
                
