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


def _rand_anon():
    return "anon-" + uuid.uuid4().hex


# ---------- Profiles: rachel migration ----------
def test_get_seeded_rachel_profile(client):
    r = client.get(f"{API}/profiles/rachel", timeout=20)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["slug"] == "rachel"
    assert data["name"] == "Rachel Lin"
    assert "Founder & CEO, Atelier" in data["title"]
    assert "Singapore" in data["location"]
    assert isinstance(data["milestones"], list) and len(data["milestones"]) >= 1


def test_get_legacy_ajay_returns_404(client):
    r = client.get(f"{API}/profiles/ajay", timeout=20)
    assert r.status_code == 404


def test_get_nonexistent_profile_returns_404(client):
    r = client.get(f"{API}/profiles/this-handle-does-not-exist-xyz", timeout=20)
    assert r.status_code == 404


# ---------- Slug availability ----------
def test_check_slug_taken_rachel(client):
    r = client.get(f"{API}/profiles/check", params={"slug": "rachel"}, timeout=20)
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


# ---------- Auth: Login / Me ----------
def test_login_demo_returns_token_and_slug_rachel(client):
    r = client.post(f"{API}/auth/login", json={"email": DEMO_EMAIL, "password": DEMO_PASSWORD}, timeout=20)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["token"]
    assert data["user"]["email"] == DEMO_EMAIL
    assert data["user"]["slug"] == "rachel"


def test_login_wrong_password_401(client):
    r = client.post(f"{API}/auth/login", json={"email": DEMO_EMAIL, "password": "Wrong-Pass-123"}, timeout=20)
    assert r.status_code == 401


def test_me_without_bearer_401(client):
    r = client.get(f"{API}/auth/me", timeout=20)
    assert r.status_code == 401


def test_me_with_bearer_returns_user(client, demo_token):
    r = client.get(f"{API}/auth/me", headers={"Authorization": f"Bearer {demo_token}"}, timeout=20)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["email"] == DEMO_EMAIL
    assert data["slug"] == "rachel"


# ---------- Auth: Register ----------
def test_register_success_creates_user_and_profile(client):
    slug = _rand_slug()
    email = _rand_email()
    payload = {"email": email, "password": "Passw0rd!", "name": "TEST_New User", "slug": slug}
    r = client.post(f"{API}/auth/register", json=payload, timeout=20)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["user"]["email"] == email
    assert data["user"]["slug"] == slug
    g = client.get(f"{API}/profiles/{slug}", timeout=20)
    assert g.status_code == 200
    assert g.json()["name"] == "TEST_New User"


def test_register_fails_on_taken_slug_rachel(client):
    r = client.post(f"{API}/auth/register", json={
        "email": _rand_email(), "password": "Passw0rd!",
        "name": "TEST_Dup", "slug": "rachel"
    }, timeout=20)
    assert r.status_code == 400


# ---------- Profile updates: ownership ----------
def test_put_profile_without_bearer_401(client):
    r = client.put(f"{API}/profiles/rachel", json={"name": "TEST_ShouldFail"}, timeout=20)
    assert r.status_code == 401


def test_put_profile_other_user_forbidden_403(client):
    slug = _rand_slug()
    email = _rand_email()
    reg = client.post(f"{API}/auth/register", json={
        "email": email, "password": "Passw0rd!", "name": "TEST_Other", "slug": slug
    }, timeout=20)
    assert reg.status_code == 200, reg.text
    other_token = reg.json()["token"]
    r = client.put(
        f"{API}/profiles/rachel",
        json={"name": "TEST_HackAttempt"},
        headers={"Authorization": f"Bearer {other_token}"},
        timeout=20,
    )
    assert r.status_code == 403


# ---------- Meetings (mocked URL) ----------
def test_create_instant_meeting(client):
    r = client.post(f"{API}/meetings", json={"profile_slug": "rachel", "type": "instant"}, timeout=20)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["meeting_url"].startswith("https://meet.circlemeet.live/rachel/")
    assert data["type"] == "instant"


# ---------- Waitlist ----------
def test_waitlist_create(client):
    r = client.post(f"{API}/waitlist", json={
        "name": "TEST_WL", "email": "test_wl@example.com", "role": "Founder"
    }, timeout=20)
    assert r.status_code == 200


# ---------- Handle Reservations (24h soft-hold) ----------
def test_reserve_handle_success(client):
    slug = _rand_slug()
    anon = _rand_anon()
    email = _rand_email()
    r = client.post(f"{API}/handles/reserve", json={"slug": slug, "email": email, "anon_id": anon}, timeout=20)
    assert r.status_code == 200, r.text
    d = r.json()
    assert d["reserved"] is True
    assert d["is_owner"] is True
    assert "expires_at" in d
    assert "email_masked" in d
    # Cleanup
    client.delete(f"{API}/handles/reservation", params={"slug": slug, "anon_id": anon}, timeout=20)


def test_get_reservation_is_owner_true_for_same_anon(client):
    slug = _rand_slug()
    anon = _rand_anon()
    email = _rand_email()
    client.post(f"{API}/handles/reserve", json={"slug": slug, "email": email, "anon_id": anon}, timeout=20)
    r = client.get(f"{API}/handles/reservation", params={"slug": slug, "anon_id": anon}, timeout=20)
    assert r.status_code == 200
    d = r.json()
    assert d["reserved"] is True
    assert d["is_owner"] is True
    # Different anon
    r2 = client.get(f"{API}/handles/reservation", params={"slug": slug, "anon_id": "other-" + uuid.uuid4().hex}, timeout=20)
    d2 = r2.json()
    assert d2["reserved"] is True
    assert d2["is_owner"] is False
    client.delete(f"{API}/handles/reservation", params={"slug": slug, "anon_id": anon}, timeout=20)


def test_reserve_fails_409_when_held_by_other(client):
    slug = _rand_slug()
    anon1 = _rand_anon()
    anon2 = _rand_anon()
    client.post(f"{API}/handles/reserve", json={"slug": slug, "email": _rand_email(), "anon_id": anon1}, timeout=20)
    r = client.post(f"{API}/handles/reserve", json={"slug": slug, "email": _rand_email(), "anon_id": anon2}, timeout=20)
    assert r.status_code == 409, r.text
    client.delete(f"{API}/handles/reservation", params={"slug": slug, "anon_id": anon1}, timeout=20)


def test_reserve_fails_400_when_real_profile_exists(client):
    r = client.post(f"{API}/handles/reserve", json={"slug": "rachel", "email": _rand_email(), "anon_id": _rand_anon()}, timeout=20)
    assert r.status_code == 400


def test_register_with_reserved_slug_same_email_consumes(client):
    slug = _rand_slug()
    anon = _rand_anon()
    email = _rand_email()
    rv = client.post(f"{API}/handles/reserve", json={"slug": slug, "email": email, "anon_id": anon}, timeout=20)
    assert rv.status_code == 200
    # Register with SAME email -> should succeed
    reg = client.post(f"{API}/auth/register", json={
        "email": email, "password": "Passw0rd!", "name": "TEST_Consume", "slug": slug,
    }, timeout=20)
    assert reg.status_code == 200, reg.text
    # Reservation should be gone
    after = client.get(f"{API}/handles/reservation", params={"slug": slug, "anon_id": anon}, timeout=20)
    assert after.json()["reserved"] is False


def test_register_with_reserved_slug_other_email_409(client):
    slug = _rand_slug()
    anon = _rand_anon()
    owner_email = _rand_email()
    rv = client.post(f"{API}/handles/reserve", json={"slug": slug, "email": owner_email, "anon_id": anon}, timeout=20)
    assert rv.status_code == 200
    # Register with DIFFERENT email -> 409
    reg = client.post(f"{API}/auth/register", json={
        "email": _rand_email(), "password": "Passw0rd!", "name": "TEST_OtherEmail", "slug": slug,
    }, timeout=20)
    assert reg.status_code == 409, reg.text
    client.delete(f"{API}/handles/reservation", params={"slug": slug, "anon_id": anon}, timeout=20)


def test_release_reservation_success(client):
    slug = _rand_slug()
    anon = _rand_anon()
    client.post(f"{API}/handles/reserve", json={"slug": slug, "email": _rand_email(), "anon_id": anon}, timeout=20)
    r = client.delete(f"{API}/handles/reservation", params={"slug": slug, "anon_id": anon}, timeout=20)
    assert r.status_code == 200
    assert r.json()["released"] is True
    # GET shows no reservation
    g = client.get(f"{API}/handles/reservation", params={"slug": slug, "anon_id": anon}, timeout=20)
    assert g.json()["reserved"] is False


def test_release_reservation_wrong_anon_403(client):
    slug = _rand_slug()
    anon = _rand_anon()
    client.post(f"{API}/handles/reserve", json={"slug": slug, "email": _rand_email(), "anon_id": anon}, timeout=20)
    r = client.delete(f"{API}/handles/reservation", params={"slug": slug, "anon_id": "wrong-" + uuid.uuid4().hex}, timeout=20)
    assert r.status_code == 403
    client.delete(f"{API}/handles/reservation", params={"slug": slug, "anon_id": anon}, timeout=20)


def test_email_masked_format(client):
    slug = _rand_slug()
    anon = _rand_anon()
    r = client.post(f"{API}/handles/reserve", json={"slug": slug, "email": "founder@atelier.co", "anon_id": anon}, timeout=20)
    assert r.status_code == 200
    masked = r.json()["email_masked"]
    assert "*" in masked and masked.endswith("@atelier.co")
    client.delete(f"{API}/handles/reservation", params={"slug": slug, "anon_id": anon}, timeout=20)
