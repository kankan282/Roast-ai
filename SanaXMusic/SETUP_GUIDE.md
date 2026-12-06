# 🎧 𝐒𝐀𝐍𝐀 ✘ 𝐌𝐔𝐒𝐈𝐂 — Complete Setup Guide (Railway Ready)

Yeh **SANA X MUSIC** custom build hai (based on Alice 2.x audio engine: Python + Pyrofork + PyTgCalls 3.x).

## ✅ Jo pehle se set hai (Hardcoded in `config.py`)
- **Bot Name:** `𝐒𝐀𝐍𝐀 ✘ 𝐌𝐔𝐒𝐈𝐂` (styled captions, custom `/start`, `/help`, `/ping` images & Now Playing thumbnails)
- **Bot Token:** `9215188472:AAFbcCY1L2eUDA-Ha2v8GYhwR3KdOlC0bo4`
- **Owner / Admin ID:** `8954471152`
- **Railway Config:** `railway.json` + `Dockerfile` (Python 3.11 + FFmpeg/FFprobe + `/data` session volume)
- **Music Source:** Direct JioSaavn (koi YouTube cookies ya paid Music API key nahi chahiye)
- **Safety:** `/logs` mein hardcoded secrets auto-redact hote hain; `/update` se upstream branding overwrite nahi hogi.

---

## ⚡ Sabse Aasaan: Bina ZIP Download kiye seedha GitHub → Railway
Yeh project ab tumhare **private GitHub repo** `kankan282/Roast-ai` (branch `arena/55d290e8-roast-ai`, folder `SanaXMusic/`) mein hai:
1. Phone browser mein GitHub kholo → `SanaXMusic/config.py` kholo → **✏️ (Edit this file)** pe tap karke `API_ID`, `API_HASH`, `STRING_SESSION`, `MONGO_URL` bharo → **Commit changes** dabao.
2. [Railway](https://railway.com) → **New Project** → **Deploy from GitHub repo** → **`kankan282/Roast-ai`** select karo.
3. Service → **Settings → Source**:
   - **Branch:** `arena/55d290e8-roast-ai`
   - **Root Directory:** `/SanaXMusic`  *(yeh zaroor set karna!)*
4. **Settings → Volumes** → Add Volume at **`/data`** → Redeploy.

---

## 🔴 Bot start karne ke liye ye 4 values `config.py` mein bharni hain

`config.py` ko kisi text editor mein kholo. Upar hi yeh 4 lines milengi:
```python
API_ID = 0
API_HASH = ""
STRING_SESSION = ""
MONGO_URL = ""
```

### Step 1: `API_ID` & `API_HASH` lo (2 minute)
1. https://my.telegram.org/apps kholo aur apne Telegram number se login karo.
2. **API development tools** → App create karo (App title & Short name mein `SanaMusic` likh do, baaki optional).
3. `api_id` (numbers) aur `api_hash` copy karke `config.py` mein paste kar do.

### Step 2: `STRING_SESSION` banao (Auto-save tool included)
VC mein gaana play karne ke liye bot ke saath ek **assistant user account** join hota hai (alt account use karna best hai).

Apne PC / Termux / VPS terminal mein extracted folder ke andar:
```bash
pip install -r requirements.txt
python genstring.py
```
- Agar `API_ID` / `API_HASH` abhi `config.py` mein nahi dale, toh yeh script maangega aur `Y` dabane par **khud save kar degi**.
- Phone number (`+91...`), OTP (aur 2FA password agar on hai) daalo.
- End mein `Y` dabao — `STRING_SESSION` **automatically `config.py` mein save ho jayega**.

> ⚠️ `STRING_SESSION` se account ka full control milta hai. Ise kisi ko mat bhejna aur public repo mein mat daalna.

### Step 3: Free `MONGO_URL` lo (MongoDB Atlas)
1. https://cloud.mongodb.com par free account banao → **M0 FREE** cluster create karo.
2. **Database Access** → Add New Database User → username & password set karo.
3. **Network Access** → Add IP Address → **Allow Access from Anywhere** (`0.0.0.0/0`) (Railway ke dynamic IPs ke liye zaroori).
4. **Database → Connect → Drivers → Python** → connection string copy karo:
   ```
   mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
5. `<password>` ki jagah apna actual password daalo aur poori string `config.py` ke `MONGO_URL = "..."` mein paste kar do.

---

## 🚂 Step 4: Railway par Deploy karo

### ⚠️ Sabse zaroori: Repo PRIVATE rakhna!
Kyunki tumhara **Bot Token hardcoded** hai, code **Public GitHub repo** mein kabhi upload mat karna — warna koi bhi bot hijack kar sakta hai.

### Method A: Private GitHub Repo se (Recommended)
1. GitHub par ek **Private** repository banao (e.g. `sana-x-music`) → is ZIP ke saare files extract karke upload kar do.
2. [Railway](https://railway.com) → **New Project** → **Deploy from GitHub repo** → apni private repo select karo.
3. Service → **Settings → Volumes** → **Add Volume** → Mount Path: **`/data`**.
4. Service → **Settings → Deploy**:
   - **Replicas:** `1`
   - **Serverless / App Sleeping:** **OFF** (agar option dikhe)
   - Domain generate karne ki zaroorat **nahi** hai (yeh worker bot hai).
5. **Deployments** → Logs mein `All systems ready · SANA X MUSIC` dikhna chahiye.

### Method B: Bina GitHub ke — Railway CLI se direct upload
```bash
npm install -g @railway/cli
railway login
railway init          # Naya project name: sana-x-music
railway up            # Folder ka code + Dockerfile seedha deploy ho jayega
```
Uske baad Railway dashboard mein service kholkar **Settings → Volumes → Add Volume** at **`/data`** attach kar do.

---

## 🎵 Step 5: Telegram Group mein use karo
1. Bot ko group mein add karo aur **Admin** banao with:
   - **Invite Users via Link** (assistant ko auto-join karane ke liye — required)
   - **Manage Voice Chats** (agar VC pehle se on na ho toh start karne ke liye)
2. Group ka **Voice Chat start** karo.
3. Bhejo:
   ```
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

### 👑 Owner-only commands (Bot ke Private Chat mein — sirf `8954471152`)
- `/stats` — uptime, groups, listeners & active streams
- `/broadcast users` ya `/broadcast groups` — kisi message ko reply karke sabko bhejo
- `/logs` ya `/logs 200` — sanitized runtime logs (token/session hidden)
- `/dbstats`, `/top`, `/cleanusers`, `/cleanchats`

---

## 🛠 Troubleshooting
- **`Configuration Incomplete!`:** `config.py` mein koi required value khali hai — message mein naam likha hoga.
- **`AuthKeyUnregistered` / `SessionRevoked`:** Naya session `python genstring.py` se banao.
- **Assistant join nahi ho raha:** Bot ko group mein **Invite Users** admin permission do; agar assistant account pehle se group mein ho toh bhi chalega.
- **MongoDB timeout:** Atlas → Network Access mein `0.0.0.0/0` allow hai ya nahi check karo, aur password mein `@ # /` jaisi symbols hon toh URL-encode karo.
- **Token leak ho jaye:** `@BotFather` → `/mybots` → API Token → **Revoke current token**, phir naya token `config.py` mein update karke redeploy karo.
