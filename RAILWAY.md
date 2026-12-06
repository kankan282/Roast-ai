# Deploy 𝐒𝐀𝐍𝐀 ✘ 𝐌𝐔𝐒𝐈𝐂 on Railway

SANA X MUSIC runs as a background worker from the **repository root**. The root `Dockerfile` installs Python 3.11, FFmpeg/FFprobe and all pinned dependencies; `railway.json` selects the Dockerfile builder with zero-downtime overlap disabled (`overlapSeconds: "0"`) so two instances never share the same Telegram session.

> ⚠️ **Keep this repository PRIVATE.** All credentials are hardcoded in `config.py`.

## Pre-configured (hardcoded in `config.py`)
- `API_ID` / `API_HASH` / `BOT_TOKEN`
- `OWNER_ID = 8954471152`, `OWNER_NAME = "Botastra"`, `OWNER_USERNAME = "@Botastra"`
- `MONGO_URL` (MongoDB Atlas `cluster0.eiuktwp.mongodb.net`)
- `STRING_SESSION` — the supplied Telethon v1 session (DC 5) has been converted losslessly to Pyrofork v2; Telethon strings pasted later are also auto-converted at startup by `helpers/session_convert.py`.

No Railway environment variables are required. Optional overrides (`LOG_GROUP_ID`, `SUPPORT_GROUP`, `SUPPORT_CHANNEL`, `MUSIC_QUALITY`, etc.) can still be set via env if ever needed.

## Deploy steps
1. Railway → **New Project** → **Deploy from GitHub repo** → `kankan282/Roast-ai`.
2. **Settings → Source:** Branch `arena/43788060-roast-ai` (or `main` after merging), **Root Directory `/`**.
3. **Settings → Volumes:** attach a Volume at **`/data`** (the image sets `SESSION_DIR=/data` so the bot session survives redeploys; do not mount at `/app`).
4. **Settings → Deploy:** **1 replica**, disable **Serverless / App Sleeping**, leave Start Command at Docker default and HTTP healthcheck blank. **No public domain needed.**
5. Check logs for **`All systems ready · SANA X MUSIC`**. Stop any other instance using the same bot token / assistant session first.

## Verify
- Private chat: `/start` and `/ping` answer with SANA X MUSIC artwork.
- Group: make the bot an **admin** with **Invite Users** and **Manage Voice Chats**, start a Voice Chat, then send `/play kesariya`.

## Updates & logs
- In-bot `/update` is disabled by default so hardcoded config and custom branding cannot be overwritten; push to GitHub and Railway redeploys automatically.
- Owner-only `/logs` in private chat returns sanitized diagnostics — hardcoded token, session, Mongo URI and embedded Mongo password are redacted.
