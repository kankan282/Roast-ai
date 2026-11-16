# 🔥 Roast AI — Free Roast API (Vercel-ready)

Free API: **kuch bhi message bhejo, jawab ek akdam kadak MINI roast milega** — sirf **1 line** (max ~180 chars), bilkul **usi language mein** jisme aapne message bheja (English / Hinglish / Hindi). Lambi essay nahi — hamesha chhota, tight aur kadak.

Ye API aapki di hui free ChatGPT API ko use karta hai:

```
https://addy-chatgpt-api.vercel.app/?text=<prompt>
```

Har request ke saath ek roast-mode instruction prompt mein bake hota hai, aur upstream ka reply same-language rule ke saath clean karke return ho jaata hai.

---

## 📡 Endpoints

| Method | URL | Body |
|---|---|---|
| GET | `/api/roast?text=<message>` | — |
| GET | `/roast?text=<message>` | — (shortcut) |
| GET | `/api?text=<message>` | — (shortcut) |
| POST | `/api/roast` | JSON `{ "text": "hello" }` ya form `text=hello` |

### Parameters

| Param | Values | Description |
|---|---|---|
| `text` | any string | Jo message roast karna hai (**required**) |
| `format` | `json` (default) \| `text` | `text` = sirf roast reply, plain text |
| `lang` | `en` \| `hi` \| `hien` | Language force karo (default: auto-detect) |

### Example

```bash
curl "https://YOUR-DOMAIN.vercel.app/api/roast?text=mera%20weight%20badh%20raha%20hai"
```

```json
{
  "success": true,
  "input": "mera weight badh raha hai",
  "language": "hien",
  "reply": "Bhai tu itna khaata hai ki weighing scale ne bhi 'bhai maaf kar' bol diya... 💀",
  "source": "addy-chatgpt-api"
}
```

`format=text` ke saath sirf roast reply milti hai (plain text) — chatbot / WhatsApp bot integration ke liye best.

## ✂️ Mini roast guarantee

Har reply **sirf 1 line / max ~180 characters** ka hota hai. Prompt mein strict instruction hoti hai, aur code mein bhi ek hard cap (`MAX_REPLY_CHARS = 280`) hai — agar upstream model phir bhi lamba likh de, to reply auto-trim ho jaati hai. API kabhi lambi essay nahi deti.

## 🧠 Language matching

Input ka script/vocabulary detect hota hai (`en` / `hi` Devanagari / `hien` romanised Hindi) aur prompt mein model ko strictly instruction milti hai ki **usi language mein jawab de**. Detection sirf metadata ke liye hai — actual language matching prompt se hoti hai.

## 🛡️ Fallback

Agar upstream API down / slow ho, to local backup roasts se jawab deta hai (`"source": "fallback"`). API kabhi blank ya error nahi deti.

## 🚀 Deploy on Vercel (free)

**Option 1 — Git import (easiest):**
1. Is repo ko apne GitHub pe push karo.
2. [vercel.com/new](https://vercel.com/new) pe import karo.
3. Bas — zero config. Done ✅

**Option 2 — CLI:**
```bash
npm i -g vercel
vercel
```

Deploy ke baad:
- Landing page + docs: `https://YOUR-DOMAIN.vercel.app/`
- API: `https://YOUR-DOMAIN.vercel.app/api/roast?text=hello`

## 💻 Local dev

```bash
npm run dev      # http://localhost:3000
```

## 🧪 Tests

```bash
node test/handler.test.mjs
```

(Upstream API stub hoti hai, so tests bina internet ke bhi chalte hain.)

## 📁 Project structure

```
api/roast.js        # serverless function — main API
public/index.html   # landing page + live tester + docs
server.js           # local dev server (Vercel jaisa routing)
vercel.json         # Vercel config (rewrites, maxDuration)
test/               # local tests
```

## ⚠️ Note

Ye comedy roast API hai — slurs, hate speech, threats aur explicit sexual content intentionally blocked hain. Baaki sab: full savage, gaali wale Hinglish roasts. 😈
