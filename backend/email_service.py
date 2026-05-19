"""
CircleMeet email service via Resend.

Safe-by-default: if RESEND_API_KEY is empty, emails are logged instead of sent,
so the codepath still flows in development without a real key configured.

All sends are non-blocking — they run in a worker thread via asyncio.to_thread,
keeping the FastAPI event loop free.
"""
from __future__ import annotations

import asyncio
import logging
import os
from typing import Optional

import resend

logger = logging.getLogger(__name__)


def _api_key() -> str:
    return (os.environ.get("RESEND_API_KEY") or "").strip()


def _from() -> str:
    sender_email = os.environ.get("SENDER_EMAIL", "onboarding@resend.dev")
    sender_name = os.environ.get("SENDER_NAME", "CircleMeet")
    return f"{sender_name} <{sender_email}>"


def _public_url() -> str:
    return (os.environ.get("PUBLIC_APP_URL") or "").rstrip("/")


async def send_email(to: str, subject: str, html: str) -> Optional[str]:
    """
    Returns the Resend message id on success, None on failure or when key missing.
    """
    key = _api_key()
    if not key:
        logger.info("[email:LOG-ONLY] To=%s Subject=%r (RESEND_API_KEY not set)", to, subject)
        return None

    resend.api_key = key

    def _send():
        return resend.Emails.send({
            "from": _from(),
            "to": [to],
            "subject": subject,
            "html": html,
        })

    try:
        result = await asyncio.to_thread(_send)
        msg_id = result.get("id") if isinstance(result, dict) else None
        logger.info("[email:SENT] To=%s Subject=%r id=%s", to, subject, msg_id)
        return msg_id
    except Exception as exc:  # noqa: BLE001
        logger.exception("[email:FAIL] To=%s Subject=%r err=%s", to, subject, exc)
        return None


# ---------- TEMPLATES ----------

def _wrap(inner_html: str, preheader: str = "") -> str:
    return f"""\
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>CircleMeet</title>
</head>
<body style="margin:0;padding:0;background:#FAFAF7;font-family:Helvetica,Arial,sans-serif;color:#0F1115;">
<span style="display:none;visibility:hidden;opacity:0;color:transparent;height:0;width:0;overflow:hidden;">{preheader}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#FAFAF7;padding:40px 12px;">
  <tr>
    <td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="background:#FFFFFF;border:1px solid rgba(0,0,0,0.06);border-radius:18px;overflow:hidden;max-width:560px;width:100%;">
        <tr>
          <td style="padding:28px 36px 8px 36px;border-bottom:1px solid rgba(0,0,0,0.05);">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="vertical-align:middle;padding-right:10px;">
                  <div style="width:30px;height:30px;border-radius:50%;border:1px solid rgba(30,58,138,0.4);display:inline-block;line-height:30px;text-align:center;">
                    <span style="display:inline-block;width:8px;height:8px;background:#1E3A8A;border-radius:50%;"></span>
                  </div>
                </td>
                <td style="vertical-align:middle;">
                  <span style="font-family:Georgia,'Times New Roman',serif;font-size:20px;color:#0F1115;letter-spacing:0.02em;">CircleMeet</span>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:36px;">
            {inner_html}
          </td>
        </tr>
        <tr>
          <td style="padding:18px 36px 28px 36px;border-top:1px solid rgba(0,0,0,0.05);color:rgba(0,0,0,0.4);font-size:12px;">
            CircleMeet · the personal communication identity platform. Replies aren't monitored — visit your profile to manage your handle.
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>"""


def reservation_confirmation_html(slug: str, expires_iso: str) -> str:
    url = f"{_public_url()}/p/{slug}"
    inner = f"""\
<p style="margin:0 0 8px 0;font-size:11px;letter-spacing:0.25em;text-transform:uppercase;color:#1E3A8A;">Reservation confirmed</p>
<h1 style="margin:0 0 18px 0;font-family:Georgia,'Times New Roman',serif;font-size:28px;line-height:1.2;font-weight:normal;color:#0F1115;">
  <span style="font-family:'Courier New',monospace;font-size:22px;color:#1E3A8A;">circlemeet.live/{slug}</span><br/>
  <em style="color:rgba(0,0,0,0.6);">is held for you for 24 hours.</em>
</h1>
<p style="margin:0 0 18px 0;color:rgba(0,0,0,0.6);line-height:1.55;font-size:15px;">
  Finish setting up your account before the clock runs out. Afterwards, this handle returns to the wild and anyone may claim it.
</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0;">
  <tr>
    <td style="background:#1E3A8A;border-radius:999px;">
      <a href="{url}" style="display:inline-block;padding:14px 28px;color:#FFFFFF;text-decoration:none;font-family:Helvetica,Arial,sans-serif;font-size:14px;font-weight:600;">
        Complete signup →
      </a>
    </td>
  </tr>
</table>
<p style="margin:14px 0 0 0;font-size:12px;color:rgba(0,0,0,0.45);">Expires {expires_iso} UTC.</p>"""
    return _wrap(inner, preheader=f"circlemeet.live/{slug} is held for you for 24 hours")


def reservation_reminder_html(slug: str, minutes_left: int) -> str:
    url = f"{_public_url()}/p/{slug}"
    inner = f"""\
<p style="margin:0 0 8px 0;font-size:11px;letter-spacing:0.25em;text-transform:uppercase;color:#9F1239;">Final reminder</p>
<h1 style="margin:0 0 18px 0;font-family:Georgia,'Times New Roman',serif;font-size:28px;line-height:1.2;font-weight:normal;color:#0F1115;">
  <span style="font-family:'Courier New',monospace;font-size:22px;color:#1E3A8A;">circlemeet.live/{slug}</span><br/>
  <em style="color:rgba(0,0,0,0.6);">releases in about {minutes_left} minutes.</em>
</h1>
<p style="margin:0 0 18px 0;color:rgba(0,0,0,0.6);line-height:1.55;font-size:15px;">
  After that, anyone may claim it. Finish your signup now to keep it for good — it takes under a minute.
</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0;">
  <tr>
    <td style="background:#1E3A8A;border-radius:999px;">
      <a href="{url}" style="display:inline-block;padding:14px 28px;color:#FFFFFF;text-decoration:none;font-family:Helvetica,Arial,sans-serif;font-size:14px;font-weight:600;">
        Claim before it's gone →
      </a>
    </td>
  </tr>
</table>"""
    return _wrap(inner, preheader=f"circlemeet.live/{slug} releases in {minutes_left} minutes")
