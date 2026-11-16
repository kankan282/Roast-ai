/**
 * Local tests for api/roast.js — stubs the upstream ChatGPT API so the
 * suite runs without internet access to vercel.app.
 *
 * Run: node test/handler.test.mjs
 */
import assert from "node:assert/strict";

let upstreamCalls = [];
let upstreamBehavior = async () => "Bhai tu itna boring message bhejta hai ki mera reply padhte hi ChatGPT ne resignation de diya. 💀";

globalThis.fetch = async (url) => {
  upstreamCalls.push(String(url));
  const body = await upstreamBehavior(url);
  if (body === null) {
    return { ok: false, status: 500, text: async () => "" };
  }
  return { ok: true, status: 200, text: async () => body };
};

const { default: handler, detectLanguage, shortenReply } = await import("../api/roast.js");

function mockRes() {
  const res = {
    statusCode: 200,
    headers: {},
    body: "",
    setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
    getHeader(k) { return this.headers[k.toLowerCase()]; },
    end(chunk) { if (chunk) this.body += chunk; this.finished = true; },
    finished: false,
  };
  return res;
}

function mockReq(method, url, { body = null, contentType = null } = {}) {
  const handlers = {};
  return {
    method,
    url,
    headers: contentType ? { "content-type": contentType } : {},
    on(event, cb) { handlers[event] = cb; },
    emitBody() {
      if (handlers.data && body) handlers.data(body);
      handlers.end?.();
    },
  };
}

async function call(method, url, opts = {}) {
  const req = mockReq(method, url, opts);
  const res = mockRes();
  const p = handler(req, res);
  setImmediate(() => req.emitBody());
  await p;
  return res;
}

/* ---- language detection ---- */
assert.equal(detectLanguage("hello there"), "en");
assert.equal(detectLanguage("mera weight badh raha hai"), "hien");
assert.equal(detectLanguage("kya kar raha hai bhai"), "hien");
assert.equal(detectLanguage("मेरा जून का एक्जाम है"), "hi");
console.log("✓ language detection (en / hien / hi)");

/* ---- GET, plain-text upstream ---- */
upstreamCalls = [];
let res = await call("GET", "/api/roast?text=mera%20weight%20badh%20raha%20hai");
assert.equal(res.statusCode, 200);
let json = JSON.parse(res.body);
assert.equal(json.success, true);
assert.equal(json.language, "hien");
assert.ok(json.reply.length > 10);
assert.equal(json.source, "addy-chatgpt-api");
assert.ok(upstreamCalls[0].startsWith("https://addy-chatgpt-api.vercel.app/?text="));
assert.match(decodeURIComponent(upstreamCalls[0]), /Roast AI/); // roast instructions baked in
assert.match(decodeURIComponent(upstreamCalls[0]), /MINI|mini|180 characters/); // mini-roast rule baked in
console.log("✓ GET + roast prompt forwarding");

/* ---- GET, JSON-shaped upstream ---- */
upstreamBehavior = async () => JSON.stringify({ reply: "Tera intellect dekhke ullu bhi degree leke aa jaaye 🔥" });
res = await call("GET", "/api/roast?text=hello");
json = JSON.parse(res.body);
assert.match(json.reply, /ullu/);
console.log("✓ JSON upstream parsing");

/* ---- lambi reply ko mini karna (hard cap) ---- */
const longRoast =
  "Bhai tu itna boring message bhejta hai ki mera reply padhte hi ChatGPT ne resignation de diya. " +
  "Tera intellect dekhke to ullu bhi degree leke aa jaaye. " +
  "Dictionary ne teri aukaat dekh ke apna cover badal liya. " +
  "Spam folder bhi tera message dekh ke sharminda ho gaya. " +
  "Weighing scale ne bhi kaha bhai maaf kar, itna weight nahi utha sakta. 💀";
upstreamBehavior = async () => longRoast;
res = await call("GET", "/api/roast?text=hello");
json = JSON.parse(res.body);
assert.ok(json.reply.length <= 280, `reply should be <= 280 chars, got ${json.reply.length}`);
assert.ok(json.reply.length < longRoast.length);
console.log("✓ long reply shortened (mini roast)");

/* ---- shortenReply helper ---- */
assert.equal(shortenReply("  chhota   roast  "), "chhota roast");
assert.equal(shortenReply("x".repeat(500)).length <= 281, true);
assert.ok(shortenReply("x".repeat(500)).endsWith("…"));
console.log("✓ shortenReply helper");

/* ---- GET with format=text ---- */
upstreamBehavior = async () => "Seedha roast, no JSON";
res = await call("GET", "/api/roast?text=hello&format=text");
assert.equal(res.headers["content-type"], "text/plain; charset=utf-8");
assert.equal(res.body, "Seedha roast, no JSON");
console.log("✓ format=text");

/* ---- POST JSON ---- */
upstreamBehavior = async () => "POST se bhi roast mila 💀";
res = await call("POST", "/api/roast", {
  body: JSON.stringify({ text: "kya haal hai" }),
  contentType: "application/json",
});
json = JSON.parse(res.body);
assert.equal(json.language, "hien");
assert.match(json.reply, /POST/);
console.log("✓ POST JSON body");

/* ---- POST form ---- */
res = await call("POST", "/api/roast", {
  body: "text=" + encodeURIComponent("hello bhai"),
  contentType: "application/x-www-form-urlencoded",
});
json = JSON.parse(res.body);
assert.equal(json.input, "hello bhai");
console.log("✓ POST form body");

/* ---- upstream failure -> fallback ---- */
upstreamBehavior = async () => null;
res = await call("GET", "/api/roast?text=hello");
json = JSON.parse(res.body);
assert.equal(json.success, true);
assert.equal(json.source, "fallback");
assert.ok(json.reply.length > 10);
console.log("✓ fallback on upstream failure");

/* ---- missing text -> 400 ---- */
res = await call("GET", "/api/roast");
assert.equal(res.statusCode, 400);
assert.equal(JSON.parse(res.body).success, false);
console.log("✓ 400 on missing text");

/* ---- OPTIONS preflight ---- */
res = await call("OPTIONS", "/api/roast");
assert.equal(res.statusCode, 204);
assert.equal(res.headers["access-control-allow-origin"], "*");
console.log("✓ CORS preflight");

console.log("\nAll tests passed ✅");
