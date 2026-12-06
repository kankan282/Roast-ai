"""SANA X MUSIC — hardcoded configuration with optional environment overrides."""
import os
import sys
import dotenv
from helpers.version import BOT_NAME, STYLED_NAME

if os.path.exists("Config.env"):
    dotenv.load_dotenv("Config.env")

# ╔══════════════════════════════════════════════════════════════════════╗
# ║                 𝐒𝐀𝐍𝐀 ✘ 𝐌𝐔𝐒𝐈𝐂  —  HARDCODED SETTINGS                 ║
# ║  BOT_TOKEN aur OWNER_ID pehle se set hain.                           ║
# ║  Neeche wali 4 values (API_ID, API_HASH, STRING_SESSION, MONGO_URL)  ║
# ║  bina bhare bot start nahi hoga — inhe yahin paste kar do.           ║
# ╚══════════════════════════════════════════════════════════════════════╝

BOT_TOKEN = "9215188472:AAFbcCY1L2eUDA-Ha2v8GYhwR3KdOlC0bo4"
OWNER_ID = 8954471152

# ── 🔴 REQUIRED: Ye 4 values abhi khali hain — yahan fill karo ──────────
API_ID = 0                  # https://my.telegram.org/apps se (sirf numbers, e.g. 12345678)
API_HASH = ""               # https://my.telegram.org/apps se
STRING_SESSION = ""         # Assistant account ka session: `python genstring.py` chalao
MONGO_URL = ""              # MongoDB Atlas URL: mongodb+srv://user:pass@cluster.mongodb.net/

# ── 🟢 OPTIONAL: Apne hisaab se badal sakte ho ──────────────────────────
LOG_GROUP_ID = 0            # Private log group ka ID (-100...), warna 0 rehne do
SUPPORT_GROUP = ""          # e.g. "https://t.me/YourSupportGroup" (khali = button hidden)
SUPPORT_CHANNEL = ""        # e.g. "https://t.me/YourChannel" (khali = button hidden)
OWNER_NAME = "Boss"         # Agar Telegram naam na mile toh yeh label dikhega
DB_NAME = "SanaXMusic"      # MongoDB database name


def _int(value, default=0):
    try:
        return int(str(value).strip())
    except (TypeError, ValueError):
        return default


class Config:
    API_ID = _int(os.getenv("API_ID"), 0) or _int(API_ID, 0)
    API_HASH = os.getenv("API_HASH") or API_HASH
    BOT_TOKEN = os.getenv("BOT_TOKEN") or BOT_TOKEN
    STRING_SESSION = os.getenv("STRING_SESSION") or STRING_SESSION
    MONGO_URL = os.getenv("MONGO_URL") or MONGO_URL
    OWNER_ID = _int(os.getenv("OWNER_ID"), 0) or _int(OWNER_ID, 8954471152)
    LOG_GROUP_ID = _int(os.getenv("LOG_GROUP_ID"), 0) or _int(LOG_GROUP_ID, 0)

    SESSION_DIR = os.getenv("SESSION_DIR", ".")
    MUSIC_QUALITY = _int(os.getenv("MUSIC_QUALITY"), 320)
    MAX_DOWNLOAD_MB = max(1, _int(os.getenv("MAX_DOWNLOAD_MB"), 40))
    MAX_TRACK_MINUTES = max(1, _int(os.getenv("MAX_TRACK_MINUTES"), 30))
    MAX_QUEUE_SIZE = max(1, _int(os.getenv("MAX_QUEUE_SIZE"), 50))

    SUPPORT_GROUP = os.getenv("SUPPORT_GROUP", SUPPORT_GROUP).strip()
    SUPPORT_CHANNEL = os.getenv("SUPPORT_CHANNEL", SUPPORT_CHANNEL).strip()
    OWNER_NAME = os.getenv("OWNER_NAME", OWNER_NAME).strip() or "Boss"
    DB_NAME = os.getenv("DB_NAME", DB_NAME).strip() or "SanaXMusic"

    if MUSIC_QUALITY not in (96, 160, 320):
        raise ValueError("MUSIC_QUALITY must be 96, 160, or 320")

    @classmethod
    def missing_required(cls):
        required = ("API_ID", "API_HASH", "BOT_TOKEN", "STRING_SESSION", "MONGO_URL", "OWNER_ID")
        return [name for name in required if not getattr(cls, name)]

    @classmethod
    def validate(cls):
        missing = cls.missing_required()
        if not missing:
            return
        print(f"\n{STYLED_NAME} ({BOT_NAME}) — Configuration Incomplete!\n")
        print("Ye values config.py mein missing hain: " + ", ".join(missing) + "\n")
        hints = {
            "API_ID": "https://my.telegram.org/apps → API_ID (numbers) config.py mein daalo",
            "API_HASH": "https://my.telegram.org/apps → API_HASH config.py mein daalo",
            "BOT_TOKEN": "@BotFather se BOT_TOKEN lo",
            "STRING_SESSION": "Terminal mein `python genstring.py` chalao — yeh khud config.py mein save kar dega",
            "MONGO_URL": "https://cloud.mongodb.com par free M0 cluster banao → Drivers → Python → connection string copy karo",
            "OWNER_ID": "Apna numeric Telegram ID config.py ke OWNER_ID mein daalo",
        }
        for name in missing:
            print(f"  • {name}: {hints.get(name, '')}")
        print("\nDetails ke liye SETUP_GUIDE.md dekho.\n")
        sys.exit(1)
