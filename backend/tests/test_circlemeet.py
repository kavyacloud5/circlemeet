import os
import uuid
import pytest
import requests

BASE_URL = os.environ['REACT_APP_BACKEND_URL'].rstrip('/') if os.environ.get('REACT_APP_BACKEND_URL') else 'https://meet-brand-hub.preview.emergentagent.com'
API = f"{BASE_URL}/api"

DEMO_EMAIL = "demo@circlemeet.live"
DEMO_PASSWORD = "Demo@1234"


@pytest.fixture
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture
def demo_token(client):
    r = client.post(f"{API}/auth/login", json={"email": DEMO_EMAIL, "password": DEMO_PASSWORD}, timeout=20)
    assert r.status_code == 200, r.text
    return r.json()["token"]


def _rand_slug():
    return "test-" + uuid.uuid4().hex[:8]


def _rand_email():
    return f"e2etest-{uuid.uuid4().hex[:8]}@circlemeet.live"


# ---------- Profiles (regression) ----------
def test_get_seeded_ajay_profile(client):
    r = client.get(f"{API}/profiles/ajay", timeout=20)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["slug"] == "ajay"
    assert data["name"]
    assert isinstance(data["milestones"], list) and len(data["milestones"]) >= 1


def test_get_nonexistent_profile_returns_404(client):
    r = client.get(f"{API}/profiles/this-handle-does-not-exist-xyz", timeout=20)
    assert r.status_code == 404


# ---------- Slug availability ----------
def test_check_slug_taken_ajay(client):
    r = client.get(f"{API}/profiles/check", params={"slug": "ajay"}, timeout=20)
    assert r.status_code == 200
    data = r.json()
    assert data["available"] is False
    assert data["reason"] == "taken"


def test_check_slug_available_random(client):
    slug = _rand_slug() + "999"
    r = client.get(f"{API}/profiles/check", params={"slug": slug}, timeout=20)
    assert r.status_code == 200
    data = r.json()
    assert data["available"] is True
    assert data["reason"] == "available"


def test_check_slug_reserved_admin(client):
    r = client.get(f"{API}/profiles/check", params={"slug": "admin"}, timeout=20)
    assert r.status_code == 200
    data = r.json()
    assert data["available"] is False
    assert data["reason"] == "reserved"


def test_check_slug_invalid_too_short(client):
    r = client.get(f"{API}/profiles/check", params={"slug": "a"}, timeout=20)
    assert r.status_code == 200
    assert r.json()["available"] is False


# ---------- Auth: Register ----------
def test_register_success_creates_user_and_profile(client):
    slug = _rand_slug()
    email = _rand_email()
    payload = {"email": email, "password": "Passw0rd!", "name": "TEST_New User", "slug": slug}
    r = client.post(f"{API}/auth/register", json=payload, timeout=20)
    assert r.status_code == 200, r.text
    data = r.json()
    assert "token" in data and isinstance(data["token"], str) and len(data["token"]) > 20
    assert data["user"]["email"] == email
    assert data["user"]["slug"] == slug

    # Auto-created profile
    g = client.get(f"{API}/profiles/{slug}", timeout=20)
    assert g.status_code == 200, g.text
    assert g.json()["slug"] == slug
    assert g.json()["name"] == "TEST_New User"


def test_register_fails_on_taken_slug_ajay(client):
    r = client.post(f"{API}/auth/register", json={
        "email": _rand_email(), "password": "Passw0rd!",
        "name": "TEST_Dup", "slug": "ajay"
    }, timeout=20)
    assert r.status_code == 400


def test_register_fails_on_reserved_admin(client):
    r = client.post(f"{API}/auth/register", json={
        "email": _rand_email(), "password": "Passw0rd!",
        "name": "TEST_Res", "slug": "admin"
    }, timeout=20)
    assert r.status_code == 400


def test_register_fails_invalid_slug_short(client):
    r = client.post(f"{API}/auth/register", json={
        "email": _rand_email(), "password": "Passw0rd!",
        "name": "TEST_Short", "slug": "a"
    }, timeout=20)
    assert r.status_code == 400


def test_register_fails_invalid_slug_chars(client):
    # 'AB!' normalizes to '' / invalid
    r = client.post(f"{API}/auth/register", json={
        "email": _rand_email(), "password": "Passw0rd!",
        "name": "TEST_Bad", "slug": "AB!"
    }, timeout=20)
    assert r.status_code == 400


# ---------- Auth: Login ----------
def test_login_demo_returns_token_and_slug_ajay(client):
    r = client.post(f"{API}/auth/login", json={"email": DEMO_EMAIL, "password": DEMO_PASSWORD}, timeout=20)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["token"]
    assert data["user"]["email"] == DEMO_EMAIL
    assert data["user"]["slug"] == "ajay"


def test_login_wrong_password_401(client):
    r = client.post(f"{API}/auth/login", json={"email": DEMO_EMAIL, "password": "Wrong-Pass-123"}, timeout=20)
    assert r.status_code == 401


# ---------- Auth: Me ----------
def test_me_without_bearer_401(client):
    r = client.get(f"{API}/auth/me", timeout=20)
    assert r.status_code == 401


def test_me_with_bearer_returns_user(client, demo_token):
    r = client.get(f"{API}/auth/me", headers={"Authorization": f"Bearer {demo_token}"}, timeout=20)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["email"] == DEMO_EMAIL
    assert data["slug"] == "ajay"


# ---------- Profile updates: ownership ----------
def test_put_profile_without_bearer_401(client):
    r = client.put(f"{API}/profiles/ajay", json={"name": "TEST_ShouldFail"}, timeout=20)
    assert r.status_code == 401


def test_put_profile_owner_updates(client, demo_token):
    original = client.get(f"{API}/profiles/ajay", timeout=20).json()
    orig_name = original["name"]
    new_name = "TEST_Ajay Updated"
    try:
        r = client.put(
            f"{API}/profiles/ajay",
            json={"name": new_name, "accent_color": "#7C3AED"},
            headers={"Authorization": f"Bearer {demo_token}"},
            timeout=20,
        )
        assert r.status_code == 200, r.text
        body = r.json()
        assert body["name"] == new_name
        assert body["accent_color"] == "#7C3AED"
        # GET verify persistence
        g = client.get(f"{API}/profiles/ajay", timeout=20).json()
        assert g["name"] == new_name
        assert g["accent_color"] == "#7C3AED"
    finally:
        client.put(
            f"{API}/profiles/ajay",
            json={"name": orig_name, "accent_color": original.get("accent_color", "#1E3A8A")},
            headers={"Authorization": f"Bearer {demo_token}"},
            timeout=20,
        )


def test_put_profile_other_user_forbidden_403(client):
    # Register a new user, then attempt to PUT 'ajay'
    slug = _rand_slug()
    email = _rand_email()
    reg = client.post(f"{API}/auth/register", json={
        "email": email, "password": "Passw0rd!", "name": "TEST_Other", "slug": slug
    }, timeout=20)
    assert reg.status_code == 200, reg.text
    other_token = reg.json()["token"]

    r = client.put(
        f"{API}/profiles/ajay",
        json={"name": "TEST_HackAttempt"},
        headers={"Authorization": f"Bearer {other_token}"},
        timeout=20,
    )
    assert r.status_code == 403, r.text


# ---------- Meetings (mocked URL) ----------
def test_create_instant_meeting(client):
    r = client.post(f"{API}/meetings", json={"profile_slug": "ajay", "type": "instant"}, timeout=20)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["meeting_url"].startswith("https://meet.circlemeet.live/ajay/")
    assert data["type"] == "instant"


# ---------- Waitlist ----------
def test_waitlist_create(client):
    r = client.post(f"{API}/waitlist", json={
        "name": "TEST_WL", "email": "test_wl@example.com", "role": "Founder"
    }, timeout=20)
    assert r.status_code == 200, r.text
    assert r.json()["email"] == "test_wl@example.com"
