"""Interactive Pyrogram/Pyrofork STRING_SESSION generator for SANA X MUSIC.

Run locally:
    python genstring.py

It logs in in-memory (nothing is saved to disk), prints your session string and
can write API_ID, API_HASH and STRING_SESSION directly into config.py.
"""
import asyncio
from pathlib import Path
import re
import sys

from pyrogram import Client

ROOT = Path(__file__).resolve().parent
CONFIG_PATH = ROOT / "config.py"


def save_top_level(key, value):
    text = CONFIG_PATH.read_text(encoding="utf-8")
    literal = repr(value) if isinstance(value, str) else str(int(value))
    pattern = rf"(?m)^{re.escape(key)}\s*=\s*.*$"
    if not re.search(pattern, text):
        raise RuntimeError(f"Could not find top-level {key} in config.py")
    updated = re.sub(pattern, f"{key} = {literal}", text, count=1)
    CONFIG_PATH.write_text(updated, encoding="utf-8")


def ask(prompt):
    try:
        return input(prompt).strip()
    except (EOFError, KeyboardInterrupt):
        print("\nCancelled.")
        sys.exit(1)


async def main():
    import config as cfg

    print("\n╔══════════════════════════════════════════════════╗")
    print("║      𝐒𝐀𝐍𝐀 ✘ 𝐌𝐔𝐒𝐈𝐂 — Session Generator          ║")
    print("╚══════════════════════════════════════════════════╝\n")
    print("Tip: Assistant ke liye apna main account ke bajaye ek alt account use karo.\n")

    api_id = cfg.API_ID or int(ask("API_ID nahi mila. Enter API_ID: ") or "0")
    api_hash = cfg.API_HASH or ask("API_HASH nahi mila. Enter API_HASH: ")
    if not api_id or not api_hash:
        print("API_ID aur API_HASH dono zaroori hain (https://my.telegram.org/apps).")
        sys.exit(1)

    if not cfg.API_ID or not cfg.API_HASH:
        if ask("API_ID & API_HASH ko config.py mein save kar doon? [Y/n]: ").lower() not in ("n", "no"):
            save_top_level("API_ID", api_id)
            save_top_level("API_HASH", api_hash)
            print("✔ API_ID & API_HASH config.py mein save ho gaye.\n")

    print("Ab Telegram phone number (+91...) aur OTP enter karo:\n")
    async with Client("sana_session_gen", api_id=api_id, api_hash=api_hash, in_memory=True) as app:
        session = await app.export_session_string()
        me = await app.get_me()

    print("\n" + "═" * 60)
    print(f"✔ Logged in as: {me.first_name} (@{me.username or 'no_username'} · {me.id})")
    print("═" * 60)
    print("\nTumhara STRING_SESSION:\n")
    print(session)
    print("\n⚠️  Ise kisi ke saath share mat karo — isse account ka full access milta hai.\n")

    if ask("Is session ko abhi config.py mein save kar doon? [Y/n]: ").lower() not in ("n", "no"):
        save_top_level("STRING_SESSION", session)
        print("✔ STRING_SESSION config.py mein save ho gaya! Ab bas MONGO_URL bharna baaki hai.")


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\nCancelled.")
