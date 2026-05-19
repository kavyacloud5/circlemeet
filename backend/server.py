from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import re
import logging
import bcrypt
import jwt
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

JWT_ALGORITHM = "HS256"
JWT_ACCESS_MINUTES = int(os.environ.get("JWT_ACCESS_MINUTES", "10080"))
SLUG_RE = re.compile(r"^[a-z0-9][a-z0-9-]{2,30}$")
RESERVED_SLUGS = {"www", "api", "app", "admin", "dashboard", "p", "login", "signup", "auth", "circlemeet", "claim"}


# ---------- MODELS ----------

class SocialLink(BaseModel):
    label: str
    url: str
    icon: Optional[str] = None


class Milestone(BaseModel):
    year: str
    title: str
    description: Optional[str] = ""


class Profile(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    slug: str
    name: str
    title: str = ""
    tagline: str = ""
    bio: str = ""
    location: Optional[str] = ""
    avatar_url: Optional[str] = ""
    cover_url: Optional[str] = ""
    accent_color: Optional[str] = "#1E3A8A"
    email: Optional[str] = ""
    whatsapp: Optional[str] = ""
    socials: List[SocialLink] = Field(default_factory=list)
    achievements: List[str] = Field(default_factory=list)
    milestones: List[Milestone] = Field(default_factory=list)
    gallery: List[str] = Field(default_factory=list)
    owner_user_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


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
    type: str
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
    desired_slug: Optional[str] = ""
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class WaitlistCreate(BaseModel):
    name: str
    email: str
    role: Optional[str] = ""
    desired_slug: Optional[str] = ""


class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    name: str
    slug: Optional[str] = None
    created_at: Optional[datetime] = None


class RegisterPayload(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)
    name: str = Field(min_length=1, max_length=80)
    slug: str


class LoginPayload(BaseModel):
    email: EmailStr
    password: str


class AuthResponse(BaseModel):
    token: str
    user: User


# ---------- HELPERS ----------

def _to_db(model: BaseModel) -> dict:
    d = model.model_dump()
    for k in ("created_at", "updated_at"):
        if isinstance(d.get(k), datetime):
            d[k] = d[k].isoformat()
    return d


def _parse_dt(doc: dict) -> dict:
    for k in ("created_at", "updated_at"):
        if isinstance(doc.get(k), str):
            try:
                doc[k] = datetime.fromisoformat(doc[k])
            except Exception:
                pass
    return doc


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except Exception:
        return False


def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(minutes=JWT_ACCESS_MINUTES),
        "type": "access",
    }
    return jwt.encode(payload, os.environ["JWT_SECRET"], algorithm=JWT_ALGORITHM)


async def get_current_user(request: Request) -> dict:
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    token = auth_header[7:]
    try:
        payload = jwt.decode(token, os.environ["JWT_SECRET"], algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token")
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        _parse_dt(user)
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


def normalize_slug(s: str) -> str:
    return re.sub(r"[^a-z0-9-]", "", (s or "").strip().lower())


# ---------- AUTH ROUTES ----------

@api_router.post("/auth/register", response_model=AuthResponse)
async def register(payload: RegisterPayload):
    email = payload.email.lower().strip()
    raw_slug = (payload.slug or "").strip()
    slug = normalize_slug(raw_slug)
    if raw_slug.lower() != slug or not SLUG_RE.match(slug) or slug in RESERVED_SLUGS:
        raise HTTPException(status_code=400, detail="Invalid handle. Use 3-31 chars: lowercase letters, numbers, hyphens.")

    if await db.users.find_one({"email": email}, {"_id": 0}):
        raise HTTPException(status_code=400, detail="An account with that email already exists.")
    if await db.profiles.find_one({"slug": slug}, {"_id": 0}):
        raise HTTPException(status_code=400, detail="That handle is already taken.")

    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "email": email,
        "name": payload.name.strip(),
        "slug": slug,
        "password_hash": hash_password(payload.password),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.users.insert_one(user_doc)

    # auto-create starter profile
    profile = Profile(
        slug=slug,
        name=payload.name.strip(),
        title="",
        tagline="A new chapter, just begun.",
        bio="",
        owner_user_id=user_id,
        accent_color="#1E3A8A",
    )
    await db.profiles.insert_one(_to_db(profile))

    token = create_access_token(user_id, email)
    return AuthResponse(
        token=token,
        user=User(id=user_id, email=email, name=payload.name.strip(), slug=slug),
    )


@api_router.post("/auth/login", response_model=AuthResponse)
async def login(payload: LoginPayload):
    email = payload.email.lower().strip()
    user = await db.users.find_one({"email": email}, {"_id": 0})
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    token = create_access_token(user["id"], email)
    return AuthResponse(
        token=token,
        user=User(id=user["id"], email=email, name=user.get("name", ""), slug=user.get("slug")),
    )


@api_router.get("/auth/me", response_model=User)
async def me(current=Depends(get_current_user)):
    return User(
        id=current["id"],
        email=current["email"],
        name=current.get("name", ""),
        slug=current.get("slug"),
    )


# ---------- PROFILE ROUTES ----------

@api_router.get("/profiles/check")
async def check_slug(slug: str):
    s = normalize_slug(slug)
    if not s:
        return {"slug": "", "available": False, "reason": "empty"}
    if not SLUG_RE.match(s):
        return {"slug": s, "available": False, "reason": "invalid"}
    if s in RESERVED_SLUGS:
        return {"slug": s, "available": False, "reason": "reserved"}
    existing = await db.profiles.find_one({"slug": s}, {"_id": 0, "slug": 1})
    return {"slug": s, "available": existing is None, "reason": "taken" if existing else "available"}


@api_router.get("/profiles", response_model=List[Profile])
async def list_profiles():
    docs = await db.profiles.find({}, {"_id": 0}).to_list(100)
    return [_parse_dt(d) for d in docs]


@api_router.get("/profiles/{slug}", response_model=Profile)
async def get_profile(slug: str):
    doc = await db.profiles.find_one({"slug": slug}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Profile not found")
    return _parse_dt(doc)


@api_router.put("/profiles/{slug}", response_model=Profile)
async def update_profile(slug: str, payload: ProfileUpdate, current=Depends(get_current_user)):
    doc = await db.profiles.find_one({"slug": slug}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Profile not found")
    if doc.get("owner_user_id") and doc["owner_user_id"] != current["id"]:
        raise HTTPException(status_code=403, detail="You can only edit your own profile.")
    update = {k: v for k, v in payload.model_dump(exclude_unset=True).items() if v is not None}
    update["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db.profiles.update_one({"slug": slug}, {"$set": update})
    new_doc = await db.profiles.find_one({"slug": slug}, {"_id": 0})
    return _parse_dt(new_doc)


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


@api_router.get("/")
async def root():
    return {"message": "CircleMeet API"}


# ---------- SEED ----------

DEFAULT_PROFILE = {
    "slug": "ajay",
    "name": "Ajay Choudhary",
    "title": "ADGP Gujarat Police  ·  TEDx Speaker  ·  Author",
    "tagline": "Global Maximum Life. Time Traveller Mindset. The world's most celebrated painter & AI thinker — building a future worth meeting for.",
    "bio": "A decorated IPS officer, AI strategist, and TEDx voice, Ajay Choudhary has spent two decades at the intersection of public service, technology and the arts. His paintings have crossed the ten-billion-dollar mark in cultural valuation, his books have been translated across continents, and his keynotes have moved audiences in over forty cities. CircleMeet is how he keeps the door open — to ideas, to founders, to the curious few.",
    "location": "Gandhinagar, India",
    "avatar_url": "https://images.unsplash.com/photo-1764545973653-94c40d993495?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzd8MHwxfHNlYXJjaHwzfHxleGVjdXRpdmUlMjBwb3J0cmFpdCUyMHByb2Zlc3Npb25hbCUyMGRhcmslMjBiYWNrZ3JvdW5kfGVufDB8fHx8MTc3OTE5NTU4OHww&ixlib=rb-4.1.0&q=85",
    "cover_url": "",
    "accent_color": "#1E3A8A",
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
    await db.users.create_index("email", unique=True)
    await db.users.create_index("id", unique=True)
    await db.profiles.create_index("slug", unique=True)

    # Seed demo user
    demo_email = os.environ.get("DEMO_EMAIL", "demo@circlemeet.live").lower()
    demo_password = os.environ.get("DEMO_PASSWORD", "Demo@1234")
    demo_user = await db.users.find_one({"email": demo_email}, {"_id": 0})
    if not demo_user:
        demo_id = str(uuid.uuid4())
        await db.users.insert_one({
            "id": demo_id,
            "email": demo_email,
            "name": "Ajay Choudhary",
            "slug": "ajay",
            "password_hash": hash_password(demo_password),
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        logger.info("Seeded demo user: %s", demo_email)
        demo_user_id = demo_id
    else:
        demo_user_id = demo_user["id"]

    # Seed Ajay profile linked to demo user
    existing = await db.profiles.find_one({"slug": "ajay"}, {"_id": 0})
    if not existing:
        profile_data = dict(DEFAULT_PROFILE)
        profile_data["owner_user_id"] = demo_user_id
        profile = Profile(**profile_data)
        await db.profiles.insert_one(_to_db(profile))
        logger.info("Seeded default profile: ajay")
    elif not existing.get("owner_user_id"):
        await db.profiles.update_one({"slug": "ajay"}, {"$set": {"owner_user_id": demo_user_id, "accent_color": "#1E3A8A", "cover_url": ""}})


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
