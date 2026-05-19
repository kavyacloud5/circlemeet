from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# ---------- MODELS ----------

class SocialLink(BaseModel):
    label: str
    url: str
    icon: Optional[str] = None  # lucide icon name


class Milestone(BaseModel):
    year: str
    title: str
    description: Optional[str] = ""


class Profile(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    slug: str
    name: str
    title: str  # e.g. "ADGP Gujarat Police | TEDx Speaker"
    tagline: str
    bio: str
    location: Optional[str] = ""
    avatar_url: Optional[str] = ""
    cover_url: Optional[str] = ""
    accent_color: Optional[str] = "#C5A059"
    email: Optional[str] = ""
    whatsapp: Optional[str] = ""
    socials: List[SocialLink] = Field(default_factory=list)
    achievements: List[str] = Field(default_factory=list)
    milestones: List[Milestone] = Field(default_factory=list)
    gallery: List[str] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ProfileCreate(BaseModel):
    slug: str
    name: str
    title: str
    tagline: str
    bio: str
    location: Optional[str] = ""
    avatar_url: Optional[str] = ""
    cover_url: Optional[str] = ""
    accent_color: Optional[str] = "#C5A059"
    email: Optional[str] = ""
    whatsapp: Optional[str] = ""
    socials: List[SocialLink] = []
    achievements: List[str] = []
    milestones: List[Milestone] = []
    gallery: List[str] = []


class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    title: Optional[str] = None
    tagline: Optional[str] = None
    bio: Optional[str] = None
    location: Optional[str] = None
    avatar_url: Optional[str] = None
    cover_url: Optional[str] = None
    accent_color: Optional[str] = None
    email: Optional[str] = None
    whatsapp: Optional[str] = None
    socials: Optional[List[SocialLink]] = None
    achievements: Optional[List[str]] = None
    milestones: Optional[List[Milestone]] = None
    gallery: Optional[List[str]] = None


class MeetingCreate(BaseModel):
    profile_slug: str
    type: str  # instant | scheduled
    scheduled_at: Optional[datetime] = None
    guest_name: Optional[str] = ""
    guest_email: Optional[str] = ""
    note: Optional[str] = ""


class Meeting(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    profile_slug: str
    type: str
    meeting_url: str
    scheduled_at: Optional[datetime] = None
    guest_name: Optional[str] = ""
    guest_email: Optional[str] = ""
    note: Optional[str] = ""
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class WaitlistEntry(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    role: Optional[str] = ""
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class WaitlistCreate(BaseModel):
    name: str
    email: str
    role: Optional[str] = ""


# ---------- HELPERS ----------

def _serialize_profile(doc: dict) -> dict:
    if not doc:
        return doc
    doc.pop("_id", None)
    for k in ("created_at", "updated_at"):
        if isinstance(doc.get(k), str):
            try:
                doc[k] = datetime.fromisoformat(doc[k])
            except Exception:
                pass
    return doc


def _to_db(profile: Profile) -> dict:
    d = profile.model_dump()
    d["created_at"] = d["created_at"].isoformat()
    d["updated_at"] = d["updated_at"].isoformat()
    return d


# ---------- ROUTES ----------

@api_router.get("/")
async def root():
    return {"message": "CircleMeet API"}


@api_router.get("/profiles", response_model=List[Profile])
async def list_profiles():
    docs = await db.profiles.find({}, {"_id": 0}).to_list(100)
    for d in docs:
        for k in ("created_at", "updated_at"):
            if isinstance(d.get(k), str):
                d[k] = datetime.fromisoformat(d[k])
    return docs


@api_router.get("/profiles/{slug}", response_model=Profile)
async def get_profile(slug: str):
    doc = await db.profiles.find_one({"slug": slug}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Profile not found")
    for k in ("created_at", "updated_at"):
        if isinstance(doc.get(k), str):
            doc[k] = datetime.fromisoformat(doc[k])
    return doc


@api_router.post("/profiles", response_model=Profile)
async def create_profile(payload: ProfileCreate):
    existing = await db.profiles.find_one({"slug": payload.slug}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Slug already taken")
    profile = Profile(**payload.model_dump())
    await db.profiles.insert_one(_to_db(profile))
    return profile


@api_router.put("/profiles/{slug}", response_model=Profile)
async def update_profile(slug: str, payload: ProfileUpdate):
    doc = await db.profiles.find_one({"slug": slug}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Profile not found")
    update = {k: v for k, v in payload.model_dump(exclude_unset=True).items() if v is not None}
    update["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db.profiles.update_one({"slug": slug}, {"$set": update})
    new_doc = await db.profiles.find_one({"slug": slug}, {"_id": 0})
    for k in ("created_at", "updated_at"):
        if isinstance(new_doc.get(k), str):
            new_doc[k] = datetime.fromisoformat(new_doc[k])
    return new_doc


@api_router.post("/meetings", response_model=Meeting)
async def create_meeting(payload: MeetingCreate):
    meeting_id = uuid.uuid4().hex[:10]
    meeting_url = f"https://meet.circlemeet.live/{payload.profile_slug}/{meeting_id}"
    meeting = Meeting(
        profile_slug=payload.profile_slug,
        type=payload.type,
        meeting_url=meeting_url,
        scheduled_at=payload.scheduled_at,
        guest_name=payload.guest_name or "",
        guest_email=payload.guest_email or "",
        note=payload.note or "",
    )
    doc = meeting.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    if doc.get("scheduled_at"):
        doc["scheduled_at"] = doc["scheduled_at"].isoformat()
    await db.meetings.insert_one(doc)
    return meeting


@api_router.post("/waitlist", response_model=WaitlistEntry)
async def join_waitlist(payload: WaitlistCreate):
    entry = WaitlistEntry(**payload.model_dump())
    doc = entry.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.waitlist.insert_one(doc)
    return entry


# ---------- SEED ----------

DEFAULT_PROFILE = {
    "slug": "ajay",
    "name": "Ajay Choudhary",
    "title": "ADGP Gujarat Police  ·  TEDx Speaker  ·  Author",
    "tagline": "Global Maximum Life. Time Traveller Mindset. The world's most celebrated painter & AI thinker — building a future worth meeting for.",
    "bio": "A decorated IPS officer, AI strategist, and TEDx voice, Ajay Choudhary has spent two decades at the intersection of public service, technology and the arts. His paintings have crossed the ten-billion-dollar mark in cultural valuation, his books have been translated across continents, and his keynotes have moved audiences in over forty cities. CircleMeet is how he keeps the door open — to ideas, to founders, to the curious few.",
    "location": "Gandhinagar, India",
    "avatar_url": "https://images.unsplash.com/photo-1764545973653-94c40d993495?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzd8MHwxfHNlYXJjaHwzfHxleGVjdXRpdmUlMjBwb3J0cmFpdCUyMHByb2Zlc3Npb25hbCUyMGRhcmslMjBiYWNrZ3JvdW5kfGVufDB8fHx8MTc3OTE5NTU4OHww&ixlib=rb-4.1.0&q=85",
    "cover_url": "https://static.prod-images.emergentagent.com/jobs/476b71e7-693e-487e-938a-909e11eca220/images/79d3c7471ffe52d48c46b4aa85edd078284edf149e5cf5849f02af5c3a38b73b.png",
    "accent_color": "#C5A059",
    "email": "ajay@circlemeet.live",
    "whatsapp": "+919999000000",
    "socials": [
        {"label": "LinkedIn", "url": "https://linkedin.com", "icon": "Linkedin"},
        {"label": "X / Twitter", "url": "https://x.com", "icon": "Twitter"},
        {"label": "Instagram", "url": "https://instagram.com", "icon": "Instagram"},
        {"label": "YouTube", "url": "https://youtube.com", "icon": "Youtube"},
    ],
    "achievements": [
        "TEDx — The Architecture of Stillness",
        "Author, 'Time Traveller Mindset' (2024)",
        "President's Police Medal for Distinguished Service",
        "Featured in Forbes India, Vogue, Outlook",
        "Solo exhibition — Saatchi Gallery, London",
    ],
    "milestones": [
        {"year": "2024", "title": "TEDx Gandhinagar", "description": "Headlined a sold-out evening on consciousness & policing."},
        {"year": "2023", "title": "Author — Time Traveller Mindset", "description": "Best-selling debut, translated into 7 languages."},
        {"year": "2021", "title": "AI Policing Framework", "description": "Co-authored India's first state-level AI for policing whitepaper."},
        {"year": "2019", "title": "Saatchi Gallery, London", "description": "First Indian IPS officer with a solo show at Saatchi."},
        {"year": "2014", "title": "President's Police Medal", "description": "Awarded for distinguished service to the Republic."},
    ],
    "gallery": [
        "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1551818255-e6e10975bc17?auto=format&fit=crop&w=1200&q=80",
    ],
}


@app.on_event("startup")
async def seed_default():
    existing = await db.profiles.find_one({"slug": "ajay"}, {"_id": 0})
    if not existing:
        profile = Profile(**DEFAULT_PROFILE)
        await db.profiles.insert_one(_to_db(profile))
        logger.info("Seeded default profile: ajay")


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
