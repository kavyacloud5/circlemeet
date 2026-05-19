from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import re
import logging
import asyncio
import bcrypt
import jwt
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta

from email_service import (
    send_email,
    reservation_confirmation_html,
    reservation_reminder_html,
)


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


class HandleReservation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    slug: str
    email: str
    anon_id: str
    expires_at: datetime
    created_at: datetime


class ReservationCreate(BaseModel):
    slug: str
    email: EmailStr
    anon_id: str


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

    # honour active soft-reservation by a different anon_id / different email
    reservation = await db.handle_reservations.find_one({"slug": slug}, {"_id": 0})
    if reservation:
        exp = reservation.get("expires_at")
        if isinstance(exp, str):
            exp = datetime.fromisoformat(exp)
        if exp and exp.tzinfo is None:
            exp = exp.replace(tzinfo=timezone.utc)
        if exp and exp > datetime.now(timezone.utc):
            if reservation.get("email", "").lower() != email:
                raise HTTPException(status_code=409, detail="That handle is reserved for someone else. Please choose another.")
        # consume the reservation
        await db.handle_reservations.delete_one({"slug": slug})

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


# ---------- HANDLE RESERVATIONS (24h soft-hold) ----------

@api_router.get("/handles/reservation")
async def get_reservation(slug: str, anon_id: Optional[str] = None):
    s = normalize_slug(slug)
    doc = await db.handle_reservations.find_one({"slug": s}, {"_id": 0})
    if not doc:
        return {"slug": s, "reserved": False}
    # ensure not expired (TTL takes time)
    exp = doc.get("expires_at")
    if isinstance(exp, str):
        exp_dt = datetime.fromisoformat(exp)
    else:
        exp_dt = exp
    if exp_dt and exp_dt.tzinfo is None:
        exp_dt = exp_dt.replace(tzinfo=timezone.utc)
    if exp_dt < datetime.now(timezone.utc):
        await db.handle_reservations.delete_one({"slug": s})
        return {"slug": s, "reserved": False}
    return {
        "slug": s,
        "reserved": True,
        "is_owner": anon_id is not None and doc.get("anon_id") == anon_id,
        "expires_at": exp_dt.isoformat(),
        "email_masked": _mask_email(doc.get("email", "")),
    }


@api_router.post("/handles/reserve")
async def reserve_handle(payload: ReservationCreate):
    s = normalize_slug(payload.slug)
    if not SLUG_RE.match(s) or s in RESERVED_SLUGS:
        raise HTTPException(status_code=400, detail="Invalid handle.")
    if await db.profiles.find_one({"slug": s}, {"_id": 0}):
        raise HTTPException(status_code=400, detail="That handle is already claimed.")
    existing = await db.handle_reservations.find_one({"slug": s}, {"_id": 0})
    now = datetime.now(timezone.utc)
    if existing:
        exp = existing.get("expires_at")
        if isinstance(exp, str):
            exp = datetime.fromisoformat(exp)
        if exp and exp.tzinfo is None:
            exp = exp.replace(tzinfo=timezone.utc)
        if exp and exp > now and existing.get("anon_id") != payload.anon_id:
            raise HTTPException(status_code=409, detail="Already held by someone else.")
    expires = now + timedelta(hours=24)
    doc = {
        "slug": s,
        "email": payload.email.lower().strip(),
        "anon_id": payload.anon_id,
        "expires_at": expires,
        "created_at": now,
        "confirmation_sent_at": None,
        "reminder_sent_at": None,
    }
    await db.handle_reservations.update_one({"slug": s}, {"$set": doc}, upsert=True)

    # fire-and-forget confirmation email
    asyncio.create_task(_send_confirmation(doc["email"], s, expires))

    return {
        "slug": s,
        "reserved": True,
        "is_owner": True,
        "expires_at": expires.isoformat(),
        "email_masked": _mask_email(payload.email),
    }


async def _send_confirmation(email: str, slug: str, expires: datetime):
    expires_iso = expires.strftime("%a %d %b · %H:%M")
    sent_id = await send_email(
        to=email,
        subject=f"circlemeet.live/{slug} is held for you for 24 hours",
        html=reservation_confirmation_html(slug, expires_iso),
    )
    await db.handle_reservations.update_one(
        {"slug": slug, "email": email},
        {"$set": {"confirmation_sent_at": datetime.now(timezone.utc).isoformat()}},
    )
    if sent_id:
        logger.info("Confirmation email queued id=%s for slug=%s", sent_id, slug)


@api_router.delete("/handles/reservation")
async def release_reservation(slug: str, anon_id: str):
    s = normalize_slug(slug)
    doc = await db.handle_reservations.find_one({"slug": s}, {"_id": 0})
    if not doc:
        return {"released": False}
    if doc.get("anon_id") != anon_id:
        raise HTTPException(status_code=403, detail="Not yours to release.")
    await db.handle_reservations.delete_one({"slug": s})
    return {"released": True}


def _mask_email(email: str) -> str:
    if "@" not in email:
        return ""
    local, domain = email.split("@", 1)
    if len(local) <= 2:
        return f"{local[0]}***@{domain}"
    return f"{local[0]}{'*' * (len(local) - 2)}{local[-1]}@{domain}"


@api_router.get("/")
async def root():
    return {"message": "CircleMeet API"}


# ---------- SEED ----------

DEFAULT_PROFILE = {
    "slug": "rachel",
    "name": "Rachel Lin",
    "title": "Founder & CEO, Atelier  ·  TEDx Speaker  ·  Author",
    "tagline": "Quiet ambition, deliberate company. Building software for the next billion considered conversations.",
    "bio": "Rachel Lin is a second-time founder, designer-engineer, and TEDx voice whose work sits at the meeting point of software, the arts, and the rituals of attention. Her first company was acquired in 2021; her second, Atelier, is reshaping how senior operators present themselves online. Her writing has appeared in The Atlantic, Fast Company, and Vogue Business. CircleMeet is how she keeps the door open — to founders, to friends, to the curious few.",
    "location": "Singapore  ·  San Francisco",
    "avatar_url": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=85",
    "cover_url": "",
    "accent_color": "#1E3A8A",
    "email": "rachel@circlemeet.live",
    "whatsapp": "+6598000000",
    "socials": [
        {"label": "LinkedIn", "url": "https://linkedin.com", "icon": "Linkedin"},
        {"label": "X / Twitter", "url": "https://x.com", "icon": "Twitter"},
        {"label": "Instagram", "url": "https://instagram.com", "icon": "Instagram"},
        {"label": "Website", "url": "https://rachel.studio", "icon": "Globe"},
    ],
    "achievements": [
        "TEDx — On the Architecture of Attention",
        "Author, 'The Considered Company' (2024)",
        "Forbes 30 Under 30 — Asia, Enterprise Software",
        "Featured in The Atlantic, Vogue Business, Outlook",
        "Acquired exit, 2021 — terms undisclosed",
    ],
    "milestones": [
        {"year": "2025", "title": "Atelier — Series A", "description": "Led by Sequoia. Building the personal identity layer of the internet."},
        {"year": "2024", "title": "TEDx Singapore", "description": "Headlined a sold-out evening on the economics of attention."},
        {"year": "2023", "title": "Author — The Considered Company", "description": "Translated into 9 languages, a #1 release on launch."},
        {"year": "2021", "title": "First exit", "description": "Acquired by a public infrastructure company."},
        {"year": "2018", "title": "Forbes 30 Under 30 · Asia", "description": "Recognised for enterprise software design."},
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
    await db.handle_reservations.create_index("slug", unique=True)
    await db.handle_reservations.create_index("expires_at", expireAfterSeconds=0)

    # Seed demo user
    demo_email = os.environ.get("DEMO_EMAIL", "demo@circlemeet.live").lower()
    demo_password = os.environ.get("DEMO_PASSWORD", "Demo@1234")
    demo_user = await db.users.find_one({"email": demo_email}, {"_id": 0})
    if not demo_user:
        demo_id = str(uuid.uuid4())
        await db.users.insert_one({
            "id": demo_id,
            "email": demo_email,
            "name": DEFAULT_PROFILE["name"],
            "slug": DEFAULT_PROFILE["slug"],
            "password_hash": hash_password(demo_password),
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        logger.info("Seeded demo user: %s", demo_email)
        demo_user_id = demo_id
    else:
        demo_user_id = demo_user["id"]
        # ensure demo user's slug matches current default
        if demo_user.get("slug") != DEFAULT_PROFILE["slug"]:
            await db.users.update_one(
                {"id": demo_user_id},
                {"$set": {"slug": DEFAULT_PROFILE["slug"], "name": DEFAULT_PROFILE["name"]}}
            )

    # One-time rename migration: if the legacy 'ajay' profile exists, migrate to current default slug
    legacy = await db.profiles.find_one({"slug": "ajay"}, {"_id": 0})
    if legacy and DEFAULT_PROFILE["slug"] != "ajay":
        already_new = await db.profiles.find_one({"slug": DEFAULT_PROFILE["slug"]}, {"_id": 0})
        if not already_new:
            await db.profiles.update_one(
                {"slug": "ajay"},
                {"$set": {
                    "slug": DEFAULT_PROFILE["slug"],
                    "name": DEFAULT_PROFILE["name"],
                    "title": DEFAULT_PROFILE["title"],
                    "tagline": DEFAULT_PROFILE["tagline"],
                    "bio": DEFAULT_PROFILE["bio"],
                    "location": DEFAULT_PROFILE["location"],
                    "avatar_url": DEFAULT_PROFILE["avatar_url"],
                    "cover_url": DEFAULT_PROFILE["cover_url"],
                    "email": DEFAULT_PROFILE["email"],
                    "whatsapp": DEFAULT_PROFILE["whatsapp"],
                    "socials": DEFAULT_PROFILE["socials"],
                    "achievements": DEFAULT_PROFILE["achievements"],
                    "milestones": DEFAULT_PROFILE["milestones"],
                    "gallery": DEFAULT_PROFILE["gallery"],
                    "owner_user_id": demo_user_id,
                    "updated_at": datetime.now(timezone.utc).isoformat(),
                }}
            )
            logger.info("Migrated legacy profile slug 'ajay' -> '%s'", DEFAULT_PROFILE["slug"])
        else:
            # both exist — drop the legacy one
            await db.profiles.delete_one({"slug": "ajay"})

    # Seed/link default profile
    existing = await db.profiles.find_one({"slug": DEFAULT_PROFILE["slug"]}, {"_id": 0})
    if not existing:
        profile_data = dict(DEFAULT_PROFILE)
        profile_data["owner_user_id"] = demo_user_id
        profile = Profile(**profile_data)
        await db.profiles.insert_one(_to_db(profile))
        logger.info("Seeded default profile: %s", DEFAULT_PROFILE["slug"])
    elif not existing.get("owner_user_id"):
        await db.profiles.update_one(
            {"slug": DEFAULT_PROFILE["slug"]},
            {"$set": {"owner_user_id": demo_user_id, "accent_color": "#1E3A8A"}}
        )

    # Kick off background reminder scheduler
    asyncio.create_task(_reminder_loop())


async def _reminder_loop():
    """Every 60s, scan for reservations expiring within RESERVATION_REMINDER_LEAD_MINUTES
    that haven't yet had a reminder sent, and send one."""
    lead_minutes = int(os.environ.get("RESERVATION_REMINDER_LEAD_MINUTES", "60"))
    while True:
        try:
            now = datetime.now(timezone.utc)
            window_end = now + timedelta(minutes=lead_minutes)
            cursor = db.handle_reservations.find(
                {"reminder_sent_at": None},
                {"_id": 0},
            )
            async for doc in cursor:
                exp = doc.get("expires_at")
                if isinstance(exp, str):
                    try:
                        exp = datetime.fromisoformat(exp)
                    except Exception:
                        continue
                if not isinstance(exp, datetime):
                    continue
                if exp.tzinfo is None:
                    exp = exp.replace(tzinfo=timezone.utc)
                if exp <= now or exp > window_end:
                    continue
                minutes_left = max(1, int((exp - now).total_seconds() / 60))
                await send_email(
                    to=doc["email"],
                    subject=f"circlemeet.live/{doc['slug']} releases in ~{minutes_left} min",
                    html=reservation_reminder_html(doc["slug"], minutes_left),
                )
                await db.handle_reservations.update_one(
                    {"slug": doc["slug"]},
                    {"$set": {"reminder_sent_at": now.isoformat()}},
                )
                logger.info("Reservation reminder sent for slug=%s", doc["slug"])
        except Exception as exc:  # noqa: BLE001
            logger.exception("Reminder loop error: %s", exc)
        await asyncio.sleep(60)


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
