from fastapi import FastAPI, APIRouter, UploadFile, File, HTTPException
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
import io

# External AI SDKs
from google import genai
from google.genai import types
from PIL import Image

ROOT_DIR = Path(__file__).parent

# Set API keys directly in code
GEMINI_API_KEY = "AIzaSyAf_TGlPT1or2t0pkM0qgdE04Hef7J2RzM"

# Set environment variables
os.environ["GEMINI_API_KEY"] = GEMINI_API_KEY
os.environ["MONGO_URL"] = "mongodb://localhost:27017"
os.environ["DB_NAME"] = "test_database"
os.environ["CORS_ORIGINS"] = "*"

print("Starting SeaClean Vision API with embedded API keys...")

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI(title="SeaClean Vision API", version="0.1.0")

# Create a router with the /api prefix per ingress rules
api_router = APIRouter(prefix="/api")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ----------------------------
# Models
# ----------------------------
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")  # Ignore MongoDB's _id field
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

class Detection(BaseModel):
    label: str
    confidence: float
    box_normalized: List[int]  # [ymin, xmin, ymax, xmax] (0-1000)
    box_absolute: Dict[str, int]  # {ymin, xmin, ymax, xmax}

class ImageDetectResponse(BaseModel):
    image_width: int
    image_height: int
    object_count: int
    detections: List[Detection] = []


# ----------------------------
# Helpers: AI Clients
# ----------------------------

def ensure_gemini_client() -> genai.Client:
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(status_code=400, detail={
            "error": "missing_gemini_api_key",
            "message": "GEMINI_API_KEY not set in environment"
        })
    return genai.Client(api_key=api_key)




async def gemini_detect_objects(image_bytes: bytes, mime_type: str = "image/jpeg", max_objects: int = 25) -> Dict[str, Any]:
    client_gemini = ensure_gemini_client()

    # Open to get dimensions
    image = Image.open(io.BytesIO(image_bytes))
    width, height = image.size

    # Build parts
    image_part = types.Part.from_bytes(data=image_bytes, mime_type=mime_type)

    system_instruction = (
        "You are a precise marine waste detector. Detect both common and marine-specific waste (bottles, bags, cans, straws, tires, fishing nets, lines, buoys, traps, ropes, crates, PPE, etc.). "
        "Return ONLY valid JSON array (no extra text) where each item has: label (string), confidence (0-1 float), box_2d (array [ymin, xmin, ymax, xmax] normalized 0-1000). "
        f"Limit to {max_objects} objects."
    )

    config = types.GenerateContentConfig(
        response_mime_type="application/json",
        temperature=0.1,
        thinking_config=types.ThinkingConfig(thinking_budget=0),
        system_instruction=system_instruction,
    )

    try:
        resp = client_gemini.models.generate_content(
            model="gemini-2.5-flash",
            contents=[
                "Detect marine waste with bounding boxes as specified.",
                image_part,
            ],
            config=config,
        )
        # New SDK returns .text for string bodies
        text = getattr(resp, 'text', None)
        if not text and hasattr(resp, 'candidates') and resp.candidates:
            # Fallback: concatenate any text parts
            parts = resp.candidates[0].content.parts
            text = "".join([p.text for p in parts if getattr(p, 'text', None)])
        if not text:
            raise ValueError("Empty response from Gemini")

        import json
        raw = json.loads(text)

        processed = []
        for det in raw:
            box = det.get("box_2d") or []
            if len(box) == 4:
                ymin = int(box[0] / 1000 * height)
                xmin = int(box[1] / 1000 * width)
                ymax = int(box[2] / 1000 * height)
                xmax = int(box[3] / 1000 * width)
                processed.append({
                    "label": det.get("label", "unknown"),
                    "confidence": float(det.get("confidence", 0.0)),
                    "box_normalized": [int(x) for x in box],
                    "box_absolute": {"ymin": ymin, "xmin": xmin, "ymax": ymax, "xmax": xmax},
                })

        return {
            "image_width": width,
            "image_height": height,
            "object_count": len(processed),
            "detections": processed,
        }
    except Exception as e:
        logger.exception("Gemini detection failed")
        return {"error": "gemini_detection_failed", "details": str(e)}




# ----------------------------
# Routes
# ----------------------------
@api_router.get("/")
async def root():
    return {"message": "SeaClean Vision API is up"}


@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_obj = StatusCheck(**input.model_dump())
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.status_checks.insert_one(doc)
    return status_obj


@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for c in checks:
        if isinstance(c.get('timestamp'), str):
            c['timestamp'] = datetime.fromisoformat(c['timestamp'])
    return checks


@api_router.get("/health")
async def health():
    return {
        "ok": True,
        "gemini": bool(os.environ.get("GEMINI_API_KEY")),
        "openai": bool(os.environ.get("OPENAI_API_KEY")),
    }


@api_router.post("/vision/detect-image", response_model=ImageDetectResponse)
async def detect_image(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")
    data = await file.read()
    res = await gemini_detect_objects(data, mime_type=file.content_type or "image/jpeg")
    if 'error' in res:
        raise HTTPException(status_code=500, detail=res)
    return res




# Include the router in the main app
app.include_router(api_router)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()