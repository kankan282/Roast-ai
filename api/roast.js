/**
 * Roast AI — savage roast endpoint.
 *
 * Free API: give it ANY message and it replies with a full roast,
 * in the SAME language as your message (English / Hindi / Hinglish).
 *
 * It forwards the message to the free ChatGPT API
 *   https://addy-chatgpt-api.vercel.app/?text=<prompt>
 * with a roast-mode instruction baked into the prompt, then cleans up
 * and returns the reply.
 *
 * Endpoints (all identical, pick whichever you like):
 *   GET  /api/roast?text=hello
 *   GET  /roast?text=hello          (rewrite)
 *   POST /api/roast   { "text": "hello" }  or form: text=hello
 *
 * Query params:
 *   text    -> the message to roast                (required)
 *   format  -> "json" (default) or "text" (raw reply only)
 *   lang    -> force language hint: en | hi | hien (auto-detected otherwise)
 */

const UPSTREAM_BASE = "https://addy-chatgpt-api.vercel.app/";
const UPSTREAM_TIMEOUT_MS = 25000; // stay under Vercel function limits
const MAX_INPUT_CHARS = 2000;
const MAX_REPLY_CHARS = 280; // hard cap — roast kabhi lamba nahi hona chahiye (mini roast)

/* ------------------------------------------------------------------ */
/* Roast-mode instructions sent to the upstream ChatGPT API            */
/* ------------------------------------------------------------------ */
const ROAST_INSTRUCTIONS = `Tu ab se "Roast AI" hai — duniya ka sabse savage, bilkul besharam aur hilarious roast master. Tera ek hi kaam hai: user ka message padho aur uspe ek EKDUM kadak, non-stop roast maar. Message kuch bhi ho — sawal, "hi", gaali, ya lambi kahani — sabka mazak banao, koi cheez chhodo mat.

Rules:
1. Jawab SIRF roast ho — koi lecture, suggestion, moral lesson, ya "as an AI" wali bakwas bilkul mat dena.
2. Hinglish (Roman Hindi + English mix) mein jawab do aur Hindi gaaliyan naturally daalo (jaise bc, mc, bkl, chutiya, chutiye, gadha, gadhi, bakchod, lodu, madarchod, behenchod, saale, saali, kamina, ullu, bewakoof, nalayak, nikamma, faltu, bekaar, chaman, muh khol, etc.) — comedy roast style mein, funny aur meme-worthy tarike se.
3. User ne jis language mein message bheja hai, bilkul USI language mein jawab de: English message -> English roast (thodi Hinglish gaali mix kar sakta hai), Hindi/Devanagari message -> pure Hindi (Devanagari) roast, Hinglish message -> Hinglish roast.
4. Seedha aur bold bolto — kuch bhi hide mat karo, muh pe boldo. Roast ko uske message pe specific banao, generic copy-paste jaisa na lage.
5. Emojis use kar sakta hai (💀🔥😭).
6. Roast HAMESHA MINI (chhota) rakho — sirf 1 line, max ~180 characters. Ek hi baar mein sabse kadak line maar ke bas kar. Lambi essay, 2-5 line wala roast, ya alag se punchline mat likhna — sirf ek chhota sa kadak punch do.

Bilkul MANA hai: sexual ya explicit content, kisi bhi community/religion/caste/gender ke against hate speech ya slurs, threats of violence, aur kisi ki personal information dena.`;

/* ------------------------------------------------------------------ */
/* Local fallback roasts (used only if the upstream API is down)       */
/* ------------------------------------------------------------------ */
const FALLBACKS = {
  hi: [
    "तेरा संदेश पढ़कर लगता है दिमाग की फैक्ट्री में ही लोड शेडिंग चल रही है। इतनी फालतू बात, और इतना आत्मविश्वास — कमाल है। 💀",
    "तू जब कुछ भी लिखता है ना, डिक्शनरी छाप जाती है। इतनी बकवास क्लैरिटी, इतनी सियाह सोच — एकदum गधे लेवल। 🔥",
    "तेरे संदेश देखकर स्पैम फोल्डर ने भी कह दिया — ये तो मेरे लेवल से बहुत नीचे है। मैं शर्मिंदा हूँ, तू नहीं। 😭",
  ],
  hien: [
    "Bhai tu itna boring message bhejta hai ki mera reply padhte hi ChatGPT ne resignation de diya. 💀",
    "Tera message dekhke lagta hai dimag mein hi load-shedding chal rahi hai — bc itna faltu content, itni siyat clarity. 🔥",
    "Sun zara, tera message dekhke to spam folder ne bhi 'ye mere level se neeche hai' bol diya. Gadhe, itni bakwas baat. 😭",
    "Tera intellect dekhke to ullu bhi degree leke aa jaaye. Mc itna slow chalega ki snail race jeet jaaye. 💀",
    "Tu jab kuchh likhta hai na, dictionary chhap jati hai. Itni siyat soch, itna faltu content — ekdum chutiya level. 🔥",
  ],
  en: [
    "Bro, I've seen more personality in a Terms & Conditions page. 💀",
    "Your message is so bland, my autocorrect filed a missing person's report. 🔥",
    "If boring was an Olympic sport, you'd trip during the medal ceremony. 😭",
    "I'd agree with you, but then we'd both be wrong — and one of us not being wrong is already a miracle. 💀",
  ],
};

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

/** Detect message language from its script / vocabulary. */
export function detectLanguage(text) {
  const t = String(text || "");
  if (/[\u0900-\u097F]/.test(t)) return "hi"; // Devanagari -> Hindi
  const hinglish =
    /\b(tu|tum|tera|teri|tere|mera|meri|mere|mai|main|kya|kyun|kyu|kaise|kaun|kaisi|acha|achha|accha|nahi|haan|bhai|bhaiya|yaar|matlab|kaha|kahan|kidhar|abhi|kal|aaj|koi|kuch|kuchh|sab|theek|thik|sahi|galat|bakwas|chutiya|chutiye|gadha|gadhi|pagal|bhen|behen|bc|mc|bkl|lodu|mkc|saale|saali|kamina|ullu|dekh|dekho|suno|bol|bata|karo|kaam|paisa|paise|dimag|samajh|jaao|aao|bevakoof|nalayak|nikamma|faltu|bekaar|jhooth|dost|pyaar|maza|mast|ekdum|bilkul|wapas|peeche|idhar|udhar|toh|bhi|aur|lekin|phir|kyunki|isliye|yeh|woh|apna|apni|khud|kabhi|hamesha|chaman|madarchod|behenchod|bakchod|bhosdi|laude|gaandu)\b/i;
  if (hinglish.test(t)) return "hien"; // Romanised Hindi
  return "en";
}

/** Build the prompt we send upstream (instructions + user message). */
function buildPrompt(text) {
  return `${ROAST_INSTRUCTIONS}\n\n---\nUser ka message: "${text}"\nAb ispar ek chhota MINI roast maar (sirf 1 line, max 180 characters), usi language mein jisme message aaya hai.`;
}

/**
 * Hard cap on reply length — model kabhi-kabhi phir bhi lamba likh deta hai,
 * to roast ko mini rakhne ke liye yahan bhi trim kar dete hain.
 */
export function shortenReply(reply) {
  const r = String(reply || "").replace(/\s+/g, " ").trim();
  if (r.length <= MAX_REPLY_CHARS) return r;
  const window = r.slice(0, MAX_REPLY_CHARS);
  const boundary = Math.max(
    window.lastIndexOf(". "),
    window.lastIndexOf("! "),
    window.lastIndexOf("? "),
    window.lastIndexOf("। ")
  );
  if (boundary > 40) return window.slice(0, boundary + 1).trim();
  const lastSpace = window.lastIndexOf(" ");
  return (lastSpace > 40 ? window.slice(0, lastSpace) : window).trim() + "…";
}

/** Recursively pull the reply string out of a JSON-ish upstream payload. */
function digForString(obj, depth = 0) {
  if (depth > 5) return "";
  if (typeof obj === "string") return obj.trim();
  if (Array.isArray(obj)) {
    for (const item of obj) {
      const s = digForString(item, depth + 1);
      if (s) return s;
    }
    return "";
  }
  if (obj && typeof obj === "object") {
    const keys = ["reply", "message", "response", "result", "text", "answer", "output", "content", "data"];
    for (const k of keys) {
      if (k in obj) {
        const s = digForString(obj[k], depth + 1);
        if (s) return s;
      }
    }
    for (const v of Object.values(obj)) {
      const s = digForString(v, depth + 1);
      if (s) return s;
    }
  }
  return "";
}

/** Upstream may return plain text or JSON — handle both. */
function parseUpstreamReply(raw) {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      return digForString(JSON.parse(trimmed));
    } catch {
      /* fall through to raw text */
    }
  }
  return trimmed;
}

/** Deterministic-ish fallback roast picker. */
function pickFallback(language) {
  const bank = FALLBACKS[language] || FALLBACKS.en;
  return bank[Math.floor(Math.random() * bank.length)];
}

/** Call the upstream free ChatGPT API with the roast prompt. */
async function askUpstream(prompt) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  try {
    const res = await fetch(UPSTREAM_BASE + "?text=" + encodeURIComponent(prompt), {
      headers: { "User-Agent": "Mozilla/5.0", Accept: "*/*" },
      signal: controller.signal,
    });
    if (!res.ok) throw new Error("upstream responded " + res.status);
    return parseUpstreamReply(await res.text());
  } finally {
    clearTimeout(timer);
  }
}

/** Read a POST body (JSON or urlencoded form). */
function readBody(req) {
  return new Promise((resolve) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
      if (data.length > 1e6) req.destroy();
    });
    req.on("end", () => resolve(data));
    req.on("error", () => resolve(""));
  });
}

function extractText(body, contentType) {
  if (!body) return "";
  try {
    if (/application\/json/i.test(contentType || "")) {
      const json = JSON.parse(body);
      return String(json.text ?? json.message ?? json.msg ?? json.q ?? "");
    }
    if (/x-www-form-urlencoded/i.test(contentType || "")) {
      return String(new URLSearchParams(body).get("text") ?? "");
    }
    const json = JSON.parse(body); // be forgiving: try JSON anyway
    return String(json.text ?? json.message ?? json.msg ?? json.q ?? "");
  } catch {
    return "";
  }
}

/* ------------------------------------------------------------------ */
/* Vercel serverless handler                                           */
/* ------------------------------------------------------------------ */
export default async function handler(req, res) {
  // CORS — callable from browsers / any origin
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }

  let url;
  try {
    url = new URL(req.url, "http://localhost");
  } catch {
    url = new URL("/", "http://localhost");
  }
  const params = url.searchParams;

  let text = params.get("text") || params.get("msg") || params.get("q") || "";
  if (!text.trim() && req.method === "POST") {
    const body = await readBody(req);
    text = extractText(body, req.headers["content-type"]);
  }
  text = String(text).slice(0, MAX_INPUT_CHARS).trim();

  const format = (params.get("format") || "json").toLowerCase();
  const forcedLang = (params.get("lang") || "").toLowerCase();

  if (!text) {
    const err = {
      success: false,
      error: "Missing message. Pass ?text=<your message>",
      usage: {
        endpoint: "/api/roast?text=hello",
        post: 'POST /api/roast  body: { "text": "hello" }',
        params: ["text", "format=json|text", "lang=en|hi|hien"],
      },
    };
    res.statusCode = 400;
    if (format === "text" || format === "plain") {
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.end("Missing message. Usage: /api/roast?text=hello");
    } else {
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify(err));
    }
    return;
  }

  const language = ["en", "hi", "hien"].includes(forcedLang) ? forcedLang : detectLanguage(text);

  let reply = "";
  let source = "addy-chatgpt-api";
  try {
    reply = shortenReply(await askUpstream(buildPrompt(text)));
  } catch {
    reply = ""; // upstream unreachable / timed out -> fallback below
  }
  if (!reply) {
    reply = shortenReply(pickFallback(language));
    source = "fallback";
  }

  if (format === "text" || format === "plain") {
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.end(reply);
    return;
  }

  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(
    JSON.stringify({
      success: true,
      input: text,
      language,
      reply,
      source,
    })
  );
}
