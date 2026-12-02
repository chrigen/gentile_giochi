// Gentile Giochi - server Bun (PWA + notifiche push)
import { deflateSync } from "node:zlib";
import { readdirSync, readFileSync } from "node:fs";
import { SQL } from "bun";
import * as WP from "web-push";
const webpush: any = (WP as any).default || WP;

// Le pagine stanno in ./public; nella versione "funzione" vengono incorporate qui sotto da build.py
const TEXT_EXT = /\.(html|js|css|txt|json|svg)$/;
const BIN: Record<string, Uint8Array> = {};
function loadFiles(): Record<string, string> {
  const root = new URL("./public/", import.meta.url).pathname, out: Record<string, string> = {};
  (function walk(rel: string) {
    for (const e of readdirSync(root + rel, { withFileTypes: true })) {
      const p = rel + e.name;
      if (e.isDirectory()) walk(p + "/");
      else if (TEXT_EXT.test(p)) out[p] = readFileSync(root + p, "utf8");
      else BIN[p] = new Uint8Array(readFileSync(root + p));
    }
  })("");
  return out;
}
const FILES = loadFiles();

// --- icona PNG generata al volo (sfondo arancio, cerchio giallo, stella rossa) ---
const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function crc32(b: Uint8Array) { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function chunk(type: string, data: Uint8Array) {
  const out = new Uint8Array(12 + data.length), dv = new DataView(out.buffer);
  dv.setUint32(0, data.length); out.set(new TextEncoder().encode(type), 4); out.set(data, 8);
  dv.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length))); return out;
}
const STAR: [number, number][] = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.14 : 0.33; return [0.5 + r * Math.cos(a), 0.53 + r * Math.sin(a)]; });
function inStar(x: number, y: number) { let ins = false; for (let i = 0, j = 9; i < 10; j = i++) { const [xi, yi] = STAR[i], [xj, yj] = STAR[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins; } return ins; }
function color(x: number, y: number): [number, number, number] {
  if (inStar(x, y)) return [229, 57, 53];
  if ((x - 0.5) ** 2 + (y - 0.5) ** 2 < 0.42 * 0.42) return [255, 202, 40];
  return [255, 152, 0];
}
function makePng(s: number) {
  const raw = new Uint8Array(s * (s * 3 + 1));
  for (let y = 0; y < s; y++) {
    raw[y * (s * 3 + 1)] = 0;
    for (let x = 0; x < s; x++) {
      let r = 0, g = 0, b = 0;
      for (const [dx, dy] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) { const c = color((x + dx) / s, (y + dy) / s); r += c[0]; g += c[1]; b += c[2]; }
      const o = y * (s * 3 + 1) + 1 + x * 3; raw[o] = r / 4; raw[o + 1] = g / 4; raw[o + 2] = b / 4;
    }
  }
  const ihdr = new Uint8Array(13), dv = new DataView(ihdr.buffer);
  dv.setUint32(0, s); dv.setUint32(4, s); ihdr[8] = 8; ihdr[9] = 2;
  const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", new Uint8Array(deflateSync(raw))), chunk("IEND", new Uint8Array(0))];
  const out = new Uint8Array(parts.reduce((a, p) => a + p.length, 0)); let off = 0; for (const p of parts) { out.set(p, off); off += p.length; } return out;
}
const ICONS: Record<string, Uint8Array> = { "/icon-192.png": makePng(192), "/icon-512.png": makePng(512) };

const MANIFEST = JSON.stringify({
  name: "Gentile Giochi", short_name: "Gentile Giochi", lang: "it", start_url: "/", scope: "/", display: "standalone",
  background_color: "#ffd54f", theme_color: "#ff9800",
  icons: [
    { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
});

// --- versione: cambia da sola ad ogni modifica, cosi le app installate si aggiornano ---
let src = ""; try { src = await Bun.file(import.meta.path).text(); } catch {}
const VERSION = Bun.hash(src + Object.keys(FILES).sort().map(k => k + FILES[k]).join("") + Object.keys(BIN).sort().map(k => k + BIN[k].length).join("")).toString(36);

// pagine: /nome -> public/nome.html ; / -> index.html
const ROUTES: Record<string, string> = {};
for (const f of Object.keys(FILES)) if (f.endsWith(".html") && !f.includes("/")) ROUTES[f === "index.html" ? "/" : "/" + f.slice(0, -5)] = f;
const CACHE_URLS = Object.keys(ROUTES).filter(r => r !== "/admin").concat(["/kit.js", "/kit.css", "/manifest.webmanifest", "/icon-192.png", "/icon-512.png"]);

const SW = `// versione ${VERSION}
const C = "giochi-${VERSION}";
const URLS = ${JSON.stringify(CACHE_URLS)};
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => Promise.allSettled(URLS.map(u => c.add(new Request(u, { cache: "reload" })))))); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).pathname.startsWith("/api/")) return;
  e.respondWith(fetch(e.request, { cache: "no-store" }).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "Gentile Giochi", { body: d.body || "", icon: "/icon-192.png", badge: "/icon-192.png", data: { url: d.url || "/" } }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "/";
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(ws => {
    for (const w of ws) { if ("focus" in w) { if ("navigate" in w) w.navigate(url); return w.focus(); } }
    return clients.openWindow(url);
  }));
});`;

// in testa a ogni pagina: giocatore corrente, kit comune, manifest e service worker (che ricarica la pagina quando c'e una versione nuova)
const PWA_HEAD = '<script>window.NM=function(){try{return localStorage.getItem("giocatore")||""}catch(e){return ""}};window.PK=function(k){var n=NM();return n?k+"@"+n.toLowerCase():k};window.BR=function(){var n=NM();return n?"Bravo "+n+"! ":"Bravo! "};</script>' +
  '<script src="/kit.js"></script>' +
  '<link rel="manifest" href="/manifest.webmanifest"><link rel="icon" href="/icon-192.png"><link rel="apple-touch-icon" href="/icon-192.png">' +
  '<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Gentile Giochi">' +
  '<script>(function(){if(!("serviceWorker" in navigator))return;var had=!!navigator.serviceWorker.controller,rl=false;' +
  'navigator.serviceWorker.addEventListener("controllerchange",function(){if(had&&!rl){rl=true;location.reload();}had=true;});' +
  'navigator.serviceWorker.register("/sw.js",{updateViaCache:"none"}).then(function(r){var u=function(){r.update().catch(function(){});};u();' +
  'document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible")u();});setInterval(u,600000);});})();</script>' +
  // controllo di versione indipendente dal service worker: se sul server c'e una versione nuova, ricarica subito
  '<script>window.APPV="' + VERSION + '";(function(){var busy=false;function ck(){if(busy||!navigator.onLine)return;busy=true;fetch("/api/version",{cache:"no-store"}).then(function(r){return r.text();}).then(function(v){busy=false;v=(v||"").trim();if(!v||v===window.APPV)return;var k="rl-"+v;try{if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,"1");}catch(e){}' +
  'if(navigator.serviceWorker&&navigator.serviceWorker.getRegistration)navigator.serviceWorker.getRegistration().then(function(r){if(r)r.update().catch(function(){});});setTimeout(function(){location.reload();},300);}).catch(function(){busy=false;});}' +
  'window.addEventListener("load",function(){setTimeout(ck,1500);});document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible")ck();});setInterval(ck,60000);})();</script></head>';

// --- notifiche push ---
const VAPID_PUBLIC = Bun.env.VAPID_PUBLIC_KEY || "", VAPID_PRIVATE = Bun.env.VAPID_PRIVATE_KEY || "", ADMIN_KEY = Bun.env.ADMIN_KEY || "";
const sql = Bun.env.DATABASE_URL ? new SQL(Bun.env.DATABASE_URL) : null;
let PUSH_ON = false;
if (sql && VAPID_PUBLIC && VAPID_PRIVATE) {
  try {
    await sql`CREATE TABLE IF NOT EXISTS push_subs (endpoint text PRIMARY KEY, sub jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now())`;
    webpush.setVapidDetails(Bun.env.VAPID_SUBJECT || "mailto:giochi@example.com", VAPID_PUBLIC, VAPID_PRIVATE);
    PUSH_ON = true;
  } catch (e) { console.error("Push non attivo:", e); }
}
// --- famiglia: dati condivisi tra i telefoni con un codice ---
let SYNC_ON = false;
if (sql) {
  try {
    await sql`CREATE TABLE IF NOT EXISTS fam (code text PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now())`;
    await sql`CREATE TABLE IF NOT EXISTS fam_kv (code text NOT NULL, k text NOT NULL, v text, t bigint NOT NULL, s bigint NOT NULL, PRIMARY KEY (code, k))`;
    await sql`CREATE INDEX IF NOT EXISTS fam_kv_s ON fam_kv (code, s)`;
    await sql`CREATE TABLE IF NOT EXISTS fam_diario (code text NOT NULL, id text NOT NULL, name text, ts bigint, dur real, q text, mime text, data bytea, PRIMARY KEY (code, id))`;
    SYNC_ON = true;
  } catch (e) { console.error("Sincronizzazione non attiva:", e); }
}
const ALPH = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const okCode = (c: unknown) => typeof c === "string" && /^[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(c);
async function famExists(code: string) { const r = await sql!`SELECT 1 FROM fam WHERE code = ${code}`; return r.length > 0; }
let seq = 0;
function nextS() { seq = Math.max(seq + 1, Date.now() * 1000); return seq; }
async function famApi(req: Request, path: string) {
  if (!SYNC_ON || !sql) return json({ error: "sincronizzazione non attiva" }, 503);
  const url = new URL(req.url);
  if (path === "/api/fam/new" && req.method === "POST") {
    for (let t = 0; t < 10; t++) {
      const b = crypto.getRandomValues(new Uint8Array(8)); let c = ""; b.forEach((x, i) => { c += ALPH[x % 32]; if (i === 3) c += "-"; });
      const r = await sql`INSERT INTO fam (code) VALUES (${c}) ON CONFLICT DO NOTHING RETURNING code`; if (r.length) return json({ code: c });
    }
    return json({ error: "riprova" }, 500);
  }
  if (path === "/api/fam/check" && req.method === "POST") { const b = await req.json().catch(() => ({})); const c = String(b.code || "").toUpperCase(); return json({ ok: okCode(c) && await famExists(c) }); }
  if (path === "/api/sync" && req.method === "POST") {
    const b = await req.json().catch(() => null); if (!b || !okCode(b.code)) return json({ error: "codice non valido" }, 400);
    if (!await famExists(b.code)) return json({ error: "codice inesistente" }, 404);
    const ch = Array.isArray(b.ch) ? b.ch.slice(0, 800) : [];
    for (const c of ch) {
      if (typeof c?.k !== "string" || c.k.length > 120 || typeof c.t !== "number") continue;
      const v = c.v === null || c.v === undefined ? null : String(c.v); if (v && v.length > 300000) continue;
      await sql`INSERT INTO fam_kv (code, k, v, t, s) VALUES (${b.code}, ${c.k}, ${v}, ${Math.floor(c.t)}, ${nextS()})
                ON CONFLICT (code, k) DO UPDATE SET v = EXCLUDED.v, t = EXCLUDED.t, s = EXCLUDED.s WHERE fam_kv.t < EXCLUDED.t`;
    }
    const since = Number(b.since) || 0;
    const rows = await sql`SELECT k, v, t, s FROM fam_kv WHERE code = ${b.code} AND s > ${since} ORDER BY s LIMIT 2000`;
    return json({ rows: rows.map((r: any) => ({ k: r.k, v: r.v, t: Number(r.t), s: Number(r.s) })) });
  }
  if (path === "/api/diario" && req.method === "POST") {
    const b = await req.json().catch(() => null); if (!b || !okCode(b.code) || typeof b.id !== "string" || b.id.length > 60 || typeof b.data !== "string" || b.data.length > 6000000) return json({ error: "dati non validi" }, 400);
    if (!await famExists(b.code)) return json({ error: "codice inesistente" }, 404);
    const bytes = Buffer.from(b.data, "base64");
    await sql`INSERT INTO fam_diario (code, id, name, ts, dur, q, mime, data) VALUES (${b.code}, ${b.id}, ${String(b.name || "").slice(0, 40)}, ${Number(b.ts) || Date.now()}, ${Number(b.dur) || 0}, ${String(b.q || "").slice(0, 200)}, ${String(b.mime || "audio/webm").slice(0, 60)}, ${bytes})
              ON CONFLICT (code, id) DO NOTHING`;
    return json({ ok: true });
  }
  if (path === "/api/diario" && req.method === "GET") {
    const code = String(url.searchParams.get("code") || ""); if (!okCode(code)) return json({ error: "codice non valido" }, 400);
    const rows = await sql`SELECT id, name, ts, dur, q FROM fam_diario WHERE code = ${code} ORDER BY ts DESC LIMIT 300`;
    return json({ rows: rows.map((r: any) => ({ id: r.id, name: r.name, ts: Number(r.ts), dur: Number(r.dur), q: r.q })) });
  }
  if (path === "/api/diario/audio" && req.method === "GET") {
    const code = String(url.searchParams.get("code") || ""), id = String(url.searchParams.get("id") || ""); if (!okCode(code)) return new Response("no", { status: 400 });
    const r = await sql`SELECT mime, data FROM fam_diario WHERE code = ${code} AND id = ${id}`; if (!r.length) return new Response("non trovato", { status: 404 });
    return new Response(r[0].data, { headers: { "content-type": r[0].mime || "audio/webm", "cache-control": "private, max-age=86400" } });
  }
  if (path === "/api/diario/del" && req.method === "POST") {
    const b = await req.json().catch(() => null); if (!b || !okCode(b.code)) return json({ error: "codice non valido" }, 400);
    await sql`DELETE FROM fam_diario WHERE code = ${b.code} AND id = ${String(b.id || "")}`; return json({ ok: true });
  }
  return json({ error: "non trovato" }, 404);
}
console.log("Versione", VERSION, "- pagine", Object.keys(ROUTES).length, "- push", PUSH_ON ? "attivo" : "non attivo", "- famiglia", SYNC_ON ? "attiva" : "non attiva");

const PAGES: Record<string, string> = {};
for (const [route, f] of Object.entries(ROUTES)) {
  let h = FILES[f];
  if (route === "/") h = h.replace("__VAPID__", PUSH_ON ? VAPID_PUBLIC : "");
  PAGES[route] = route === "/admin" ? h : h.replace("</head>", PWA_HEAD);
}
const json = (o: unknown, status = 200) => Response.json(o, { status });

async function subscribe(req: Request) {
  if (!PUSH_ON || !sql) return json({ error: "notifiche non attive" }, 503);
  const s = await req.json().catch(() => null);
  if (!s || typeof s.endpoint !== "string" || !s.endpoint.startsWith("https://") || !s.keys?.p256dh || !s.keys?.auth || s.endpoint.length > 1000)
    return json({ error: "iscrizione non valida" }, 400);
  const sub = { endpoint: s.endpoint, keys: { p256dh: String(s.keys.p256dh), auth: String(s.keys.auth) } };
  await sql`INSERT INTO push_subs (endpoint, sub) VALUES (${sub.endpoint}, ${JSON.stringify(sub)}::jsonb)
            ON CONFLICT (endpoint) DO UPDATE SET sub = EXCLUDED.sub`;
  return json({ ok: true });
}

async function sendAll(req: Request) {
  if (!ADMIN_KEY || req.headers.get("x-admin-key") !== ADMIN_KEY) return json({ error: "password sbagliata" }, 401);
  if (!PUSH_ON || !sql) return json({ error: "notifiche non attive" }, 503);
  const b = await req.json().catch(() => ({}));
  const payload = JSON.stringify({ title: String(b.title || "Gentile Giochi").slice(0, 100), body: String(b.body || "").slice(0, 300), url: String(b.url || "/") });
  const rows: { endpoint: string; sub: any }[] = await sql`SELECT endpoint, sub FROM push_subs`;
  let sent = 0, removed = 0;
  await Promise.all(rows.map(async r => {
    const sub = typeof r.sub === "string" ? JSON.parse(r.sub) : r.sub;
    try { await webpush.sendNotification(sub, payload, { TTL: 86400 }); sent++; }
    catch (e: any) {
      if (e?.statusCode === 404 || e?.statusCode === 410) { await sql`DELETE FROM push_subs WHERE endpoint = ${r.endpoint}`; removed++; }
      else console.error("Invio fallito:", e?.statusCode, e?.body || e?.message);
    }
  }));
  return json({ ok: true, total: rows.length, sent, removed });
}

const TYPES: Record<string, string> = { js: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8", txt: "text/plain; charset=utf-8", mp3: "audio/mpeg", ogg: "audio/ogg", wav: "audio/wav", png: "image/png" };
Bun.serve({
  port: Number(Bun.env.PORT) || 3000,
  async fetch(req) {
    const path = new URL(req.url).pathname.replace(/\/+$/, "") || "/";
    try {
      if (req.method === "POST" && path === "/api/subscribe") return await subscribe(req);
      if (path === "/api/version") return new Response(VERSION, { headers: { "content-type": "text/plain", "cache-control": "no-store" } });
      if (req.method === "POST" && path === "/api/send") return await sendAll(req);
      if (path.startsWith("/api/fam") || path === "/api/sync" || path.startsWith("/api/diario")) return await famApi(req, path);
      if (PAGES[path]) return new Response(PAGES[path], { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" } });
      if (ICONS[path]) return new Response(ICONS[path], { headers: { "content-type": "image/png", "cache-control": "public, max-age=86400" } });
      if (path === "/manifest.webmanifest") return new Response(MANIFEST, { headers: { "content-type": "application/manifest+json", "cache-control": "no-cache" } });
      if (path === "/sw.js") return new Response(SW, { headers: { "content-type": "text/javascript", "cache-control": "no-cache, no-store" } });
      const f = path.slice(1), ext = f.split(".").pop() || "";
      if (TYPES[ext] && FILES[f] !== undefined) return new Response(FILES[f], { headers: { "content-type": TYPES[ext], "cache-control": "no-cache" } });
      if (TYPES[ext] && BIN[f] !== undefined) return new Response(BIN[f], { headers: { "content-type": TYPES[ext], "cache-control": "public, max-age=604800" } });
      return new Response("Non trovato", { status: 404 });
    } catch (e) {
      console.error(e);
      return json({ error: "errore del server" }, 500);
    }
  },
});
