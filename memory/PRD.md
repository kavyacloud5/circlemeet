# CircleMeet PRD

## Problem statement
Original brief: "https://circlemeetindia.in/ajay/ this is a white labelling product, make a design for this for commercial level, i need a landing page, and these kind of client side profile page and make it look like million dollar"

Subsequent iterations:
- "Replace yellow with Royal Blue, white theme, remove the preview card / make it doodly, remove 'View a profile' add 'Search profile'"
- "Black tint should go", "doodly hand drawn svg", "inline search", "keep profile after logging in"
- "Auth + dashboard polish + handle-reservation funnel — yes to all three"

## Architecture
- FastAPI + Motor (MongoDB async) + bcrypt + PyJWT
- React 19 + react-router-dom 7 + Tailwind + shadcn/ui + lucide-react + sonner + axios
- JWT in localStorage; Authorization: Bearer header on protected routes

## Core requirements
- Landing page (marketing + handle-reservation funnel)
- Public personal profile page (`/p/:slug`) — read-only for visitors
- Owner-only edit via /dashboard
- Mock instant + scheduled meetings with copy-share UX
- Auth (email + password JWT) — register auto-creates a profile linked to the user's slug
- Slug availability check (public)
- Custom accent color per profile (6 swatches)
- Avatar upload (base64 dataURL, ≤2MB)

## Users
- Public visitor → views any profile, schedules/instant meets
- Profile owner → owns one slug; can edit name/title/bio/tagline/contact/avatar/accent
- Demo user: demo@circlemeet.live / Demo@1234 → owns slug `ajay`

## Implemented (Dec 2025)
- Light theme (off-white `#FAFAF7` + royal blue `#1E3A8A`), no dark tint anywhere
- Hero: doodly SVG illustration + handle-reservation funnel (live availability)
- Inline pill search in navbar (with available/visit hints)
- Profile page with cover doodles, avatar with accent-coloured glow, About/Achievements/Milestones timeline/Gallery, Schedule + Instant cards, Socials, Contact
- AuthDialog (signup with slug check, login, demo creds shown)
- /dashboard with form + live preview + accent picker (6 colours) + avatar upload
- Owner-only Edit-in-Dashboard button on profile
- safeCopy clipboard helper (no React error overlay even in sandboxed iframes)
- Password min-length validation server-side (≥6)
- Slug validation rejects requests where normalisation would change the input

## Mocked
- Meeting URLs (`https://meet.circlemeet.live/{slug}/{id}`) — no real video room
- Avatar "upload" is base64 dataURL in MongoDB, not file storage

## Backlog (P1)
- Real meeting integration (Daily / Jitsi / Whereby)
- Email notifications via Resend / SendGrid on schedule
- Custom domain mapping (Heritage tier)
- Multi-profile support per user (organisations)
- Press / Gallery / Milestones editing UI in dashboard (currently form covers Identity/Voice/Reach/Accent only)

## Backlog (P2)
- Public directory + categories
- WhatsApp Business API integration
- Stripe billing for Maison tier
- White-label theming
