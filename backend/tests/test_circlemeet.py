import os
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://meet-brand-hub.preview.emergentagent.com').rstrip('/')
API = f"{BASE_URL}/api"


@pytest.fixture
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# Profiles
def test_get_seeded_ajay_profile(client):
    r = client.get(f"{API}/profiles/ajay", timeout=20)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["slug"] == "ajay"
    assert data["name"] == "Ajay Choudhary"
    assert "TEDx" in data["title"]
    assert data["tagline"]
    assert data["bio"]
    assert isinstance(data["milestones"], list) and len(data["milestones"]) >= 1
    assert isinstance(data["gallery"], list) and len(data["gallery"]) >= 1
    assert isinstance(data["socials"], list) and len(data["socials"]) >= 1


def test_get_nonexistent_profile_returns_404(client):
    r = client.get(f"{API}/profiles/this-handle-does-not-exist-xyz", timeout=20)
    assert r.status_code == 404


def test_update_profile_persists(client):
    # Save then restore
    original = client.get(f"{API}/profiles/ajay", timeout=20).json()
    orig_name = original["name"]
    new_name = "TEST_Ajay Updated"
    try:
        u = client.put(f"{API}/profiles/ajay", json={"name": new_name}, timeout=20)
        assert u.status_code == 200, u.text
        assert u.json()["name"] == new_name
        # GET to verify persistence
        g = client.get(f"{API}/profiles/ajay", timeout=20).json()
        assert g["name"] == new_name
    finally:
        client.put(f"{API}/profiles/ajay", json={"name": orig_name}, timeout=20)


# Meetings
def test_create_instant_meeting(client):
    r = client.post(f"{API}/meetings", json={
        "profile_slug": "ajay", "type": "instant"
    }, timeout=20)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["meeting_url"].startswith("https://meet.circlemeet.live/ajay/")
    assert data["type"] == "instant"
    assert data["profile_slug"] == "ajay"


def test_create_scheduled_meeting(client):
    r = client.post(f"{API}/meetings", json={
        "profile_slug": "ajay",
        "type": "scheduled",
        "scheduled_at": "2026-02-15T10:30:00+00:00",
        "guest_name": "TEST_Guest",
        "guest_email": "test_guest@example.com"
    }, timeout=20)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["type"] == "scheduled"
    assert data["scheduled_at"] is not None
    assert data["meeting_url"]
    assert data["guest_name"] == "TEST_Guest"


# Waitlist
def test_waitlist_create(client):
    r = client.post(f"{API}/waitlist", json={
        "name": "TEST_Waitlist User",
        "email": "test_wl@example.com",
        "role": "Founder"
    }, timeout=20)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["email"] == "test_wl@example.com"
    assert data["name"] == "TEST_Waitlist User"
    assert "id" in data
