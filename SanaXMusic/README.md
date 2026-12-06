<div align="center">

# 𝐒𝐀𝐍𝐀 ✘ 𝐌𝐔𝐒𝐈𝐂

**High-quality Telegram Group Voice Chat Music Bot**  
Python · Pyrofork · PyTgCalls 3.x · FFmpeg · Docker · Railway-ready

</div>

---

**SANA X MUSIC** plays high-quality 48 kHz stereo audio in Telegram group voice chats with smart song search, queue management, inline player controls and custom generated Now Playing cards.

Music lookup and download happen directly inside the bot via JioSaavn — **no third-party music API key, YouTube cookies or separate API service needed.**

## ✨ Features
- 🎧 Styled **𝐒𝐀𝐍𝐀 ✘ 𝐌𝐔𝐒𝐈𝐂** branding across panels, console and generated thumbnails
- 🔍 Smart `/play` and `/search` (matches title, artist, film & popularity)
- 📂 Queue controls: `/pause`, `/resume`, `/skip`, `/stop`, `/shuffle`, `/repeat`, `/move`, `/remove`, `/clearqueue`
- 🎵 Reply to any Telegram audio/voice message with `/play`
- 👑 Private owner desk (stats, broadcast, DB cleanup, redacted `/logs`)
- 🚂 Railway-ready `Dockerfile` + `railway.json` with `/data` persistent session volume

## 🔧 Configuration (Hardcoded)
`BOT_TOKEN` and `OWNER_ID` (`8954471152`) are already set in **`config.py`**.  
Fill the remaining **4 required values** in `config.py`:
- `API_ID` & `API_HASH` → https://my.telegram.org/apps
- `STRING_SESSION` → run `python genstring.py` (auto-saves to `config.py`)
- `MONGO_URL` → https://cloud.mongodb.com (free M0 cluster)

📖 **Step-by-step Hinglish guide:** see **[SETUP_GUIDE.md](SETUP_GUIDE.md)**.

## 🚀 Quick Start

### Railway
1. Upload to a **PRIVATE** GitHub repo (token is hardcoded — never make it public) or use `railway up`.
2. Deploy on Railway (Dockerfile builder is auto-selected via `railway.json`).
3. Attach a Volume at **`/data`**, keep **1 replica**, disable app sleeping.
4. Full guide: **[RAILWAY.md](RAILWAY.md)**.

### Local / VPS
```bash
# Ubuntu/Debian: sudo apt install -y ffmpeg python3-venv
bash setup.sh
python genstring.py   # or .venv/bin/python genstring.py
./start.sh
```

## 🙏 Credits
Built upon the open self-hosted **Alice 2.x** music bot architecture (originally by Rishabh Anand / Thanos Pro), customized and re-branded as **SANA X MUSIC**.
