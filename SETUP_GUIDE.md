# 🎧 𝐒𝐀𝐍𝐀 ✘ 𝐌𝐔𝐒𝐈𝐂 — Direct Railway Deploy Guide

Yeh repo ab **100% SANA X MUSIC** hai — saare bot files repo ke **root (`/`)** mein hain aur **saari credentials `config.py` mein hardcoded** hain. Koi alag folder ya `.env` setup nahi chahiye.

## ✅ Jo pehle se hardcoded hai (`config.py`)
- **Bot Name:** `𝐒𝐀𝐍𝐀 ✘ 𝐌𝐔𝐒𝐈𝐂` (custom styled `/start`, `/help`, `/ping` images & Now Playing thumbnails)
- **API_ID:** `27927621`
- **API_HASH:** set ✅
- **BOT_TOKEN:** set ✅
- **Owner / Admin ID:** `8954471152` (`Botastra` · `@Botastra`)
- **MONGO_URL:** `cluster0.eiuktwp.mongodb.net` (Atlas placeholder `< >` password se hata diye gaye hain)
- **STRING_SESSION:** Tumhara diya hua **Telethon (DC 5)** session ko **Pyrogram/Pyrofork v2** format mein convert karke dala gaya hai (auth_key bilkul same). Agar future mein Telethon string hi paste karoge toh `helpers/session_convert.py` use auto-convert kar lega.
- **Music Source:** Direct JioSaavn — na YouTube cookies, na koi paid Music API key.

---

## 🚂 Railway par Direct Deploy (3 steps)

1. **[Railway](https://railway.com)** → **New Project** → **Deploy from GitHub repo** → **`kankan282/Roast-ai`** select karo.
2. Service → **Settings → Source**:
   - **Branch:** `arena/43788060-roast-ai` *(ya PR merge karne ke baad `main`)*
   - **Root Directory:** `/` *(default hi rehne do — sab files root mein hain)*
   - **Replicas:** `1` · **Serverless / App Sleeping:** `OFF`
3. Service → **Settings → Volumes** → **Add Volume** → Mount Path: **`/data`** → Redeploy.
   - Domain generate karne ki zaroorat **nahi** hai (worker bot hai, koi web port nahi chahiye).
   - `railway.json` aur `Dockerfile` khud Python 3.11 + FFmpeg/FFprobe install karke `python main.py` start kar denge.

**Logs check karo:** Deployments → Logs mein yeh dikhna chahiye:
```text
Bot connected · SANA X MUSIC
Assistant connected
All systems ready · SANA X MUSIC
```

---

## 🎵 Telegram Group mein use karo
1. Bot ko group mein add karo aur **Admin** banao with:
   - **Invite Users via Link** (assistant auto-join ke liye — required)
   - **Manage Voice Chats** (VC auto-start ke liye)
2. Group ka **Voice Chat start** karo aur bhejo:
   ```text
   /play kesariya
   ```

### `@BotFather` → `/setcommands` ke liye paste karo:
```text
play - Play a song in VC
search - Search and choose a song
pause - Pause current song
resume - Resume playback
skip - Skip to next song
stop - Stop and leave VC
queue - Show song queue
now - Show current song
shuffle - Shuffle the queue
repeat - Repeat off / one / all
ping - Check bot speed & uptime
help - Open commands guide
```

### 👑 Owner-only commands (Private chat — sirf `8954471152` / `@Botastra`)
- `/stats` — uptime, groups, listeners & active streams
- `/broadcast users` ya `/broadcast groups` — kisi message ko reply karke sabko bhejo
- `/logs` ya `/logs 200` — sanitized logs (token, session, Mongo URI & password auto-hidden)
- `/dbstats`, `/top`, `/cleanusers`, `/cleanchats`

---

## 🛠 Troubleshooting (Railway logs)
- **`AuthKeyUnregistered` / `SessionRevoked`:** Session expire/revoke ho chuka hai — PC/Termux mein `python genstring.py` chala kar naya session `config.py` mein daalo.
- **Assistant join nahi ho raha:** Group mein bot ko **Invite Users** admin permission do.
- **`AuthenticationFailed` (MongoDB):** MongoDB Atlas password `kankan28` hi hai na check karo (agar password mein sach mein `< >` ya `@ # /` hain toh URL-encode karna hoga). Atlas → Network Access mein `0.0.0.0/0` allow hona chahiye.
- **`ConfigurationError` (Pyrogram API_ID):** Session jis account ka hai woh valid hona chahiye; agar Telegram ne session reset kiya ho toh naya banao.

⚠️ **Security:** Is repo ko **Private** hi rakhna — `config.py` mein BOT_TOKEN, STRING_SESSION aur MongoDB credentials hardcoded hain. Kabhi public banana ho toh pehle `@BotFather` se token revoke karna aur Mongo password badalna.
