# Deploy 𝐒𝐀𝐍𝐀 ✘ 𝐌𝐔𝐒𝐈𝐂 on Railway

SANA X MUSIC runs as a background worker. The root `Dockerfile` installs Python 3.11, FFmpeg/FFprobe and all pinned Python dependencies automatically. Music is resolved in-process from JioSaavn — no separate music API service or YouTube cookies are needed.

> ⚠️ **Keep your repository PRIVATE.** `BOT_TOKEN` is hardcoded in `config.py`. Never push this build to a public GitHub repository.

## 1. Required values in `config.py`
`BOT_TOKEN` and `OWNER_ID=8954471152` are already hardcoded. Before deploying, fill these four in `config.py`:
- `API_ID` and `API_HASH` (from https://my.telegram.org/apps)
- `STRING_SESSION` (run `python genstring.py` locally — it saves into `config.py` for you)
- `MONGO_URL` (MongoDB Atlas connection string; allow `0.0.0.0/0` in Network Access)

Optional: `LOG_GROUP_ID`, `SUPPORT_GROUP`, `SUPPORT_CHANNEL`.

## 2. Deploy from a private GitHub repo
1. Push/extract this project into a **private** GitHub repository.
2. Railway → **New Project** → **Deploy from GitHub repo** → select your repo. Root directory stays `/`; Railway reads `railway.json` and builds `Dockerfile`.
3. Attach a **Volume** to the service at **`/data`**. The image sets `SESSION_DIR=/data`, so the bot session survives redeployments. Do not mount it at `/app`.
4. Keep **one replica in one region**. Disable **Serverless / App Sleeping** if shown.
5. Leave **Start Command** at Docker default and **HTTP healthcheck blank**. **No public domain or exposed web port is needed.**
6. Deploy and check logs for `All systems ready · SANA X MUSIC`. Stop any other instance using the same bot/assistant session before starting this one.

## 3. Alternative: Deploy straight from the ZIP with Railway CLI
```bash
npm install -g @railway/cli
railway login
railway init
railway up
```
Then attach a Volume at **`/data`** in the Railway dashboard (Service → Settings → Volumes) and redeploy once if prompted.

## 4. Verify in Telegram
- Private chat: `/start` and `/ping` should answer with the SANA X MUSIC artwork.
- Group: make the bot an **admin** with **Invite Users** (and **Manage Voice Chats**) permission, start a Voice Chat, then send `/play kesariya`.

## Notes
- Downloads, generated thumbnails and local `sana_logs.txt` are ephemeral; the `/data` volume preserves the bot session file. Use owner-only `/logs` in private chat for sanitized diagnostics (hardcoded credentials are redacted).
- In-bot `/update` is disabled by default so your custom branding and hardcoded `config.py` can never be overwritten. To update, upload a fresh build and redeploy.
- Railway usage/credits depend on your plan; 24/7 hosting is not free once trial credits end.
