"""
Tests for Resend email integration (LOG-ONLY mode) and the reminder scheduler.

Uses direct MongoDB inserts to set up scheduler test conditions quickly
(rather than waiting for natural reservation aging).
"""
import os
import time
import uuid
import asyncio
from datetime import datetime, timezone, timedelta
from pathlib import Path

import pytest
import requests
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient

# Load backend .env so MONGO_URL/DB_NAME are available in this process
BACKEND_ENV = Path(__file__).resolve().parents[1] / ".env"
load_dotenv(BACKEND_ENV)

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://meet-brand-hub.preview.emergentagent.com').rstrip('/')
API = f"{BASE_URL}/api"
MONGO_URL = os.environ['MONGO_URL']
DB_NAME = os.environ['DB_NAME']


@pytest.fixture
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


def _get_db():
    """Create a fresh Motor client bound to the current event loop."""
    return AsyncIOMotorClient(MONGO_URL)[DB_NAME]


@pytest.fixture
def db():
    return _get_db()


def _rand_slug():
    return "tem-" + uuid.uuid4().hex[:8]


def _rand_email():
    return f"emailtest-{uuid.uuid4().hex[:8]}@circlemeet.live"


def _rand_anon():
    return "anon-" + uuid.uuid4().hex


# ---------- POST /api/handles/reserve fires confirmation email ----------
def test_reserve_stamps_confirmation_sent_at(client):
    slug = _rand_slug()
    email = _rand_email()
    anon = _rand_anon()
    r = client.post(f"{API}/handles/reserve",
                    json={"slug": slug, "email": email, "anon_id": anon}, timeout=20)
    assert r.status_code == 200, r.text

    async def _wait():
        d = _get_db()
        for _ in range(20):  # up to ~10s
            doc = await d.handle_reservations.find_one({"slug": slug}, {"_id": 0})
            if doc and doc.get("confirmation_sent_at"):
                return doc
            await asyncio.sleep(0.5)
        return await d.handle_reservations.find_one({"slug": slug}, {"_id": 0})

    doc = asyncio.run(_wait())
    assert doc is not None, "reservation doc missing"
    assert doc.get("confirmation_sent_at"), "confirmation_sent_at was not populated within 10s"

    # Cleanup
    client.delete(f"{API}/handles/reservation", params={"slug": slug, "anon_id": anon}, timeout=20)


# ---------- email_service log-only safe fallback ----------
def test_send_email_log_only_when_key_missing(monkeypatch):
    """Direct unit test of email_service.send_email — returns None and does not crash."""
    import sys
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
    monkeypatch.setenv("RESEND_API_KEY", "")
    import importlib
    import email_service
    importlib.reload(email_service)
    result = asyncio.run(email_service.send_email(
        to="anyone@example.com",
        subject="test subject",
        html="<p>hi</p>",
    ))
    assert result is None  # log-only path returns None and no exception


# ---------- Reminder scheduler stamps reminder_sent_at ----------
def test_scheduler_sends_reminder_within_window(client):
    """Insert a reservation expiring in 30 minutes (inside the 60-min lead window).
    The reminder loop runs every 60s — wait up to 75s for reminder_sent_at to be set."""
    slug = _rand_slug()
    email = _rand_email()
    now = datetime.now(timezone.utc)
    expires = now + timedelta(minutes=30)

    async def _setup():
        d = _get_db()
        await d.handle_reservations.delete_one({"slug": slug})
        await d.handle_reservations.insert_one({
            "slug": slug,
            "email": email,
            "anon_id": _rand_anon(),
            "expires_at": expires,
            "created_at": now,
            "confirmation_sent_at": now.isoformat(),
            "reminder_sent_at": None,
        })

    asyncio.run(_setup())

    async def _wait():
        d = _get_db()
        for _ in range(80):  # up to ~80s
            doc = await d.handle_reservations.find_one({"slug": slug}, {"_id": 0})
            if doc and doc.get("reminder_sent_at"):
                return doc
            await asyncio.sleep(1)
        return await d.handle_reservations.find_one({"slug": slug}, {"_id": 0})

    doc = asyncio.run(_wait())
    assert doc is not None
    assert doc.get("reminder_sent_at"), "Scheduler did not stamp reminder_sent_at within 80s"

    async def _cleanup():
        await _get_db().handle_reservations.delete_one({"slug": slug})
    asyncio.run(_cleanup())


# ---------- Scheduler does NOT re-send when reminder_sent_at already set ----------
def test_scheduler_skips_when_reminder_already_sent(client):
    slug = _rand_slug()
    now = datetime.now(timezone.utc)
    expires = now + timedelta(minutes=20)
    initial_stamp = (now - timedelta(minutes=5)).isoformat()

    async def _setup():
        d = _get_db()
        await d.handle_reservations.delete_one({"slug": slug})
        await d.handle_reservations.insert_one({
            "slug": slug,
            "email": _rand_email(),
            "anon_id": _rand_anon(),
            "expires_at": expires,
            "created_at": now,
            "confirmation_sent_at": now.isoformat(),
            "reminder_sent_at": initial_stamp,
        })

    asyncio.run(_setup())
    # Wait ~70s so scheduler runs at least once
    time.sleep(70)

    async def _read():
        return await _get_db().handle_reservations.find_one({"slug": slug}, {"_id": 0})
    doc = asyncio.run(_read())
    assert doc.get("reminder_sent_at") == initial_stamp, "Scheduler overwrote an already-set reminder_sent_at"

    async def _cleanup():
        await _get_db().handle_reservations.delete_one({"slug": slug})
    asyncio.run(_cleanup())


# ---------- Scheduler does NOT send if expires_at is beyond lead window ----------
def test_scheduler_skips_when_expiry_outside_lead_window(client):
    slug = _rand_slug()
    now = datetime.now(timezone.utc)
    expires = now + timedelta(hours=5)  # well beyond 60-min lead window

    async def _setup():
        d = _get_db()
        await d.handle_reservations.delete_one({"slug": slug})
        await d.handle_reservations.insert_one({
            "slug": slug,
            "email": _rand_email(),
            "anon_id": _rand_anon(),
            "expires_at": expires,
            "created_at": now,
            "confirmation_sent_at": now.isoformat(),
            "reminder_sent_at": None,
        })

    asyncio.run(_setup())
    time.sleep(70)

    async def _read():
        return await _get_db().handle_reservations.find_one({"slug": slug}, {"_id": 0})
    doc = asyncio.run(_read())
    assert doc.get("reminder_sent_at") is None, "Scheduler sent a reminder for reservation outside lead window"

    async def _cleanup():
        await _get_db().handle_reservations.delete_one({"slug": slug})
    asyncio.run(_cleanup())
