#!/usr/bin/env bun
// ─────────────────────────────────────────────────────────────────────────────
// r19-heavy-data-service-smoke.mjs — اجرای واقعی سبز R19 (نقشهٔ لانچ پایدار §۱۰ فاز P2 — آیتم R19)
//
// آیتم: «دادهٔ سنگین از client به لایهٔ سرویس: API/ISR یا cache برای چانک‌های
//        چند-MB + ایندکس search ماندگار (به‌جای rebuild cold-start)»
//
// پس‌زمینهٔ مصوب: پیشا-R19 client با dynamic import در مرورگر چانک چند-MB JS هر
// جزوه را دانلود می‌کرد (viu-upper ≈ ۲٫۹۷MB) و /api/search ایندکس را در حافظهٔ
// پروسه می‌ساخت که با هر ری‌استارت سرور (الگوی OOM سندباکس) از نو ساخته می‌شد.
//
// لایه‌های اثبات این runner:
//   ① قرارداد سورس: registry سبک (صفر dynamic import) · server-registry سرور-فقط
//      · book-data-store با fetch نسخه‌دار · route سرویس · SW · schema · hydrate
//   ② سیم‌کشی ایستا: صفر مرجع client به loadBookData/server-registry (فقط api/)
//   ③ runtime API: 200 + immutable نسخه‌دار + no-store بی-نسخه + 404 نامعتبر + اندازهٔ واقعی چانک‌ها
//   ④ ایندکس ماندگار: ردیف‌های SearchIndexCache در db (تعداد = جزوه‌ها، نسخهٔ درست)
//      + هدر X-Search-Index-Source + اثبات hydrate پس از ری‌استارت واقعی پروسه
//   ⑤ مرور زندهٔ مرورگر: ورود deep-link به کتاب بزرگ (render از دادهٔ سرویس)
//      + جست‌وجوی سراسری زنده از UI
//   ⑥ رگرسیون: r14 (۱۰ invariant ایستاده) + r16 (۱۲/۱۲)
//   ⑦ کنترل‌ها: lint=0 · tsc=0 · هوک بایت‌به‌بیت · sync-guard ۰/۰ · رکورد db
//
// نکتهٔ db (ثبت صادقانه): برخلاف R18، این گام «عمداً» db را تغییر می‌دهد
// (جدول SearchIndexCache = هستهٔ آیتم «ایندکس search ماندگار») — رکورد پیشا-پاسا
// ثبت می‌شود؛ رکورد تاریخی پسا-R15 (550ec422…) به رکورد پسا-R19 منتقل می‌گردد.
//
// خروجی: docs/qa/r19-heavy-data-service-report-<date>.json
// ─────────────────────────────────────────────────────────────────────────────
import { createHash } from "node:crypto";
import { execFileSync, execSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { Database } from "bun:sqlite";

const BASE = process.env.SMOKE_BASE_URL ?? "http://127.0.0.1:3000";
/** تاریخ تهران (منطقهٔ زمانی مالک) — نه UTC */
const DATE = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran" }).format(new Date());
const OUT_DIR = "docs/qa";
const REPORT = path.join(OUT_DIR, `r19-heavy-data-service-report-${DATE}.json`);
mkdirSync(OUT_DIR, { recursive: true });
const SESSION = `r19-${Date.now()}`;

const DB_PATH = "db/custom.db";
const dbSha = () => createHash("sha256").update(readFileSync(DB_PATH)).digest("hex");
/** رکورد تاریخی پسا-R15 — در R19 با تغییر عمدی (SearchIndexCache) جابه‌جا می‌شود */
const DB_SHA_PRE_R15_RECORD = "550ec42219efbd0fcc6e032bc80fff470c01a124a3c295a1cae33dd3a36ac6d4";
const HOOK_SHA_EXPECTED = "ee679bc1b642db0f5ecc206544d1c10daf71cffe3827dad33d3b0177c58aed71";

const DB_PRE = { sha: dbSha(), size: statSync(DB_PATH).size };

const steps = [];
const incidents = [];

async function step(id, title, fn) {
  const rec = { id, title, ok: false, evidence: {}, screenshots: [], consoleErrors: [] };
  const t0 = Date.now();
  try {
    rec.evidence = (await fn(rec)) ?? {};
    rec.ok = true;
  } catch (e) {
    rec.error = String(e?.message ?? e).slice(0, 500);
    rec.evidence.assert = rec.evidence.assert ?? "FAILED";
  }
  rec.ms = Date.now() - t0;
  steps.push(rec);
  console.log(`${rec.ok ? "PASS" : "FAIL"} · ${id} · ${title} · ${rec.ms}ms`);
  return rec;
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function sh(cmd, timeoutMs = 60000) {
  return execSync(cmd, { encoding: "utf8", timeout: timeoutMs }).trim();
}

function read(p) {
  return readFileSync(path.resolve(p), "utf8");
}

// ─── هارنس مرورگر (عین الگوی r18-games-refactor-smoke.mjs) ───
function ab(args, { timeout = 60000 } = {}) {
  return execFileSync("agent-browser", ["--session", SESSION, ...args], {
    encoding: "utf8",
    timeout,
  }).trim();
}

function screenshot(name) {
  const file = path.join(OUT_DIR, `r19-${name}.png`);
  try {
    ab(["screenshot", file]);
    return file;
  } catch {
    return null;
  }
}

function collectErrors() {
  try {
    const out = ab(["errors", "--json"], { timeout: 15000 });
    const parsed = JSON.parse(out);
    const list = Array.isArray(parsed) ? parsed : (parsed.errors ?? parsed.raw ?? []);
    return list.map((e) => (typeof e === "string" ? e : JSON.stringify(e)));
  } catch {
    return [];
  }
}

function evalJs(expr, { timeout = 20000 } = {}) {
  const out = ab(["eval", expr], { timeout });
  try {
    const parsed = JSON.parse(out);
    return parsed.result !== undefined ? parsed.result : (parsed.value ?? parsed);
  } catch {
    return out;
  }
}

function ensureServer() {
  let code = "000";
  try {
    code = execSync(
      `curl -s -o /dev/null -w '%{http_code}' ${BASE}/api/health --max-time 6`,
      { timeout: 10000 }
    ).toString().trim();
  } catch { /* unhealthy */ }
  if (code !== "200") {
    incidents.push({ at: new Date().toISOString(), action: "revive-server.sh" });
    console.log("  ⚠ server unhealthy — revive-server.sh");
    execSync("bash scripts/revive-server.sh", { timeout: 120000, stdio: "inherit" });
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** بستن مودال «تازه‌ها» اگر حاضر است — با retry */
async function dismissWhatsNew() {
  for (let i = 0; i < 3; i++) {
    const r = evalJs(`(() => { const els=[...document.querySelectorAll("button")]; const el=els.find(e=>(e.textContent||"").includes("متوجه‌شدم")); if(el){el.click(); return "OK";} return "ABSENT"; })()`);
    if (r === "ABSENT") return "ABSENT";
    await sleep(700);
  }
  return "OK";
}

/** نسخهٔ داده از سورس registry.ts — قرارداد runner: تمرین با مقدار واقعی سورس */
function sourceBooksDataVersion() {
  const m = read("src/data/books/registry.ts").match(/BOOKS_DATA_VERSION\s*=\s*(\d+)/);
  assert(m, "BOOKS_DATA_VERSION در registry.ts یافت نشد");
  return Number(m[1]);
}

// ─── ① قرارداد سورس ───
await step("01", "قرارداد سورس — registry سبک · server-registry سرور-فقط · store با fetch نسخه‌دار · route · SW · schema · hydrate", () => {
  const registry = read("src/data/books/registry.ts");
  const serverRegistry = read("src/data/books/server-registry.ts");
  const store = read("src/lib/book-data-store.ts");
  const route = read("src/app/api/book-data/[bookId]/route.ts");
  const sw = read("public/sw.js");
  const schema = read("prisma/schema.prisma");
  const search = read("src/app/api/search/route.ts");

  // registry سبک — صفر dynamic import و صفر export loadBookData
  assert(!/import\(/.test(registry), "registry.ts باید صفر dynamic import داشته باشد (سبک — کلاینت-امن)");
  assert(!/export\s+async\s+function\s+loadBookData/.test(registry), "registry.ts نباید loadBookData را export کند");
  assert(/export const BOOKS_DATA_VERSION = \d+/.test(registry), "registry.ts باید BOOKS_DATA_VERSION را export کند");

  // server-registry — تمام ۱۹ loader + loadBookData
  const ids = ["vision-one", "grade-7", "grade-8", "grade-9", "grade-11", "grade-12", "hill-intro", "hill-elem", "hill-inter", "hill-adv", "viu-elem", "viu-preint", "viu-upper", "viu-advanced", "tyv-biz", "tyv-elem", "tyv-pri", "tyv-upp"];
  for (const id of ids) assert(serverRegistry.includes(`"${id}":`), `server-registry باید loader ${id} داشته باشد`);
  // collocations کلید بدون کوتیشن (شناسهٔ JS) — همان بارگذاری
  assert(/\bcollocations\s*:\s*\(\)/.test(serverRegistry), "server-registry باید loader collocations داشته باشد");
  const dynCount = (serverRegistry.match(/import\("/g) ?? []).length;
  assert(dynCount >= 19, `۱۹ بارگذاری dynamic باید حاضر باشند — یافته: ${dynCount}`);
  assert(/export\s+async\s+function\s+loadBookData/.test(serverRegistry), "server-registry باید loadBookData را export کند");

  // store — حمل‌ونقل fetch نسخه‌دار، بدون loadBookData، معناشناسی محفوظ
  assert(store.includes('`/api/book-data/${id}?v=${BOOKS_DATA_VERSION}`'), "store باید fetch نسخه‌دار /api/book-data داشته باشد");
  assert(!store.includes("loadBookData"), "store نباید loadBookData را import کند");
  assert(store.includes("BOOK_DATA_TIMEOUT_MS = 60_000"), "timeout ۶۰ث باید محفوظ بماند");
  assert(/export function retryBookData/.test(store) && /export function getBookDataSnapshot/.test(store) && /export function getServerBookDataSnapshot/.test(store), "exportهای استور باید محفوظ باشند");
  assert(/Array\.isArray\(raw\.readings\)/.test(store), "گارد شکل داده باید حاضر باشد");
  assert(/function rehydrateBookApi/.test(store) && /ofLesson:\s*\(lesson: number\) =>/.test(store), "بازسازی API توابعی پس از JSON باید حاضر باشد (ofLesson × ۲)");

  // route سرویس
  assert(route.includes("loadBookData") && route.includes("server-registry"), "route باید از server-registry بارگذاری کند");
  assert(route.includes("public, max-age=31536000, immutable") && route.includes("no-store"), "کش نسخه‌دار (immutable/no-store) باید حاضر باشد");
  assert(route.includes("X-Books-Data-Version"), "هدر نسخه باید حاضر باشد");
  assert(route.includes("status: 404"), "پاسخ 404 شناسهٔ نامعتبر باید حاضر باشد");

  // SW — قاعدهٔ network-first + کش برای /api/book-data/
  assert(sw.includes('BOOK_DATA_CACHE = "visionone-api-book-data"'), "SW باید کش مستقل book-data داشته باشد");
  assert(sw.includes('url.pathname.startsWith("/api/book-data/")') && sw.includes("handleBookData"), "SW باید /api/book-data/ را route کند");
  assert(sw.indexOf('/api/book-data/') < sw.indexOf("بقیهٔ APIها"), "قاعدهٔ book-data باید پیش از passthrough عمومی /api/ باشد");
  assert(sw.includes('x-from-cache'), "الگوی علامت‌گذاری x-from-cache باید محفوظ باشد");

  // schema
  assert(schema.includes("model SearchIndexCache") && schema.includes("payload String") && schema.includes("@@index([version])"), "مدل SearchIndexCache باید در schema باشد");

  // hydrate در search
  assert(search.includes("db.searchIndexCache.findMany"), "search باید اول از db هیدریت کند");
  assert(search.includes("db.searchIndexCache.upsert"), "search باید ایندکس را ماندگار کند");
  assert(search.includes("X-Search-Index-Source"), "هدر منبع ایندکس باید حاضر باشد");
  assert(search.includes("server-registry"), "search باید loadBookData را از server-registry بگیرد");

  return {
    assert: "PASS",
    registry: "سبک — صفر dynamic import + BOOKS_DATA_VERSION",
    serverRegistry: `${ids.length} loader + loadBookData`,
    store: "fetch نسخه‌دار + timeout/guard/retry محفوظ",
    route: "immutable/no-store + 404 + هدر نسخه",
    sw: "قاعدهٔ network-first + کش مستقل",
    schema: "SearchIndexCache",
    search: "hydrate→build→persist + هدر منبع",
  };
});

// ─── ② سیم‌کشی ایستا ───
await step("02", "سیم‌کشی ایستا — صفر مرجع client به loadBookData/server-registry (فقط src/app/api/ مجاز)", () => {
  const offenders = [];
  const selfPath = "scripts/r19-heavy-data-service-smoke.mjs";
  const walk = (dir) => {
    for (const name of readdirSync(dir).sort()) {
      const p = path.join(dir, name);
      if (p.replace(/\\/g, "/") === selfPath) continue;
      const st = statSync(p);
      if (st.isDirectory()) { if (name !== "node_modules" && name !== ".next") walk(p); continue; }
      if (!/\.(tsx?|mjs)$/.test(name)) continue;
      const text = readFileSync(p, "utf8");
      const lines = text.split("\n").filter((l) => /import\s|import\(|from\s["']/.test(l) && !/^\s*(\/\/|\*|\/\*)/.test(l));
      for (const l of lines) {
        if (/server-registry/.test(l) || (/loadBookData/.test(l) && !/server-registry|api\/search|book-data/.test(l))) {
          if (!p.replace(/\\/g, "/").startsWith("src/app/api/")) offenders.push(`${p}: ${l.trim().slice(0, 110)}`);
        }
      }
    }
  };
  walk("src");
  assert(offenders.length === 0, `مرجع client به لایهٔ سنگین: ${offenders.join(" | ").slice(0, 400)}`);
  return { assert: "PASS", scanned: "src/ (tsx/ts)", offenders: 0, rule: "loadBookData/server-registry فقط در src/app/api/**" };
});

// ─── ③ runtime API ───
await step("03", "runtime API — 200 نسخه‌دار (immutable) · بی-نسخه (no-store) · 404 · اندازهٔ واقعی چانک چند-MB", async (rec) => {
  ensureServer();
  const VER = sourceBooksDataVersion();
  const get = async (u) => {
    const res = await fetch(`${BASE}${u}`, { signal: AbortSignal.timeout(120000) });
    const buf = await res.arrayBuffer();
    return { status: res.status, bytes: buf.byteLength, headers: Object.fromEntries(res.headers.entries()), json: (() => { try { return JSON.parse(new TextDecoder().decode(buf)); } catch { return null; } })() };
  };

  const ok = await get(`/api/book-data/tyv-biz?v=${VER}`);
  assert(ok.status === 200, `tyv-biz باید 200 باشد — یافته: ${ok.status}`);
  assert((ok.headers["cache-control"] ?? "").includes("immutable"), `با v درست باید immutable باشد — یافته: ${ok.headers["cache-control"]}`);
  assert(ok.headers["x-books-data-version"] === String(VER), `هدر نسخه باید ${VER} باشد — یافته: ${ok.headers["x-books-data-version"]}`);
  assert(ok.json && Array.isArray(ok.json.readings) && ok.json.readings.length > 0 && ok.json.quiz?.seed?.length > 0, "شکل BookData باید معتبر باشد");

  const noV = await get("/api/book-data/tyv-biz");
  assert(noV.status === 200 && (noV.headers["cache-control"] ?? "").includes("no-store"), "بی-v باید no-store باشد");
  const wrongV = await get(`/api/book-data/tyv-biz?v=${VER + 5}`);
  assert(wrongV.status === 200 && (wrongV.headers["cache-control"] ?? "").includes("no-store"), "v نادرست باید no-store باشد");

  const missing = await get("/api/book-data/not-a-book?v=1");
  assert(missing.status === 404 && (missing.headers["cache-control"] ?? "").includes("no-store"), "شناسهٔ نامعتبر باید 404/no-store باشد");

  const big = await get(`/api/book-data/viu-upper?v=${VER}`);
  assert(big.status === 200 && big.bytes > 1_000_000, `viu-upper باید چند-MB باشد — یافته: ${big.bytes}B`);
  assert(big.json && big.json.vocab.all.length > 1000 && big.json.readings.length > 0, "دادهٔ viu-upper باید کامل باشد");

  rec.evidence.http = {
    tyvBizBytes: ok.bytes,
    viuUpperBytes: big.bytes,
    viuUpperMB: Number((big.bytes / 1_048_576).toFixed(2)),
    version: VER,
    cacheContract: "v=درست→immutable · بی-v/v-نادرست→no-store · نامعتبر→404",
  };
  return { assert: "PASS", ...rec.evidence.http };
});

// ─── ④ ایندکس ماندگار + hydrate پس از ری‌استارت واقعی ───
await step("04", "ایندکس search ماندگار — ردیف‌های db · هدر منبع · hydrate در پروسهٔ سرد (ری‌استارت واقعی)", async (rec) => {
  ensureServer();
  const VER = sourceBooksDataVersion();
  const s1 = await fetch(`${BASE}/api/search?q=house`, { signal: AbortSignal.timeout(120000) });
  const j1 = await s1.json();
  const source1 = s1.headers.get("x-search-index-source");
  assert(s1.status === 200 && j1.total > 0 && j1.books.length > 0, `جست‌وجو باید نتیجه بدهد — یافته: ${s1.status}/total=${j1.total}`);
  assert(source1 === "db" || source1 === "built", `هدر منبع باید معتبر باشد — یافته: ${source1}`);

  // ردیف‌های db — مستقیم از فایل (بسته به وضعیت WAL، فایل db را می‌خوانیم)
  const sq = new Database(DB_PATH, { readonly: true });
  const rows = sq.query("SELECT bookId, version, length(payload) AS plen FROM SearchIndexCache").all();
  sq.close();
  assert(rows.length === 19, `باید ۱۹ ردیف ایندکس باشد — یافته: ${rows.length}`);
  assert(rows.every((r) => r.version === VER), `همهٔ ردیف‌ها باید نسخهٔ ${VER} باشند — یافته: ${[...new Set(rows.map((r) => r.version))].join(",")}`);
  assert(rows.every((r) => r.plen > 100), "payload هر ردیف باید معتبر باشد");

  // اثبات hydrate در پروسهٔ سرد — ری‌استارت واقعی سرور (عین الگوی احیای سندباکس)
  const before = { total: j1.total, books: j1.books.length };
  try { sh("pkill -f 'next dev -p 3000' || true", 15000); } catch { /* ignore */ }
  try { sh("pkill -f 'next-server' || true", 15000); } catch { /* ignore */ }
  await sleep(3000);
  sh("bash scripts/revive-server.sh", 180000);
  await sleep(1500);
  ensureServer();

  const s2 = await fetch(`${BASE}/api/search?q=house`, { signal: AbortSignal.timeout(120000) });
  const j2 = await s2.json();
  const source2 = s2.headers.get("x-search-index-source");
  assert(s2.status === 200, `پسا-ری‌استارت باید 200 باشد — یافته: ${s2.status}`);
  assert(source2 === "db", `پروسهٔ سرد باید از db هیدریت کند (بدون rebuild) — یافته: ${source2}`);
  assert(j2.total === before.total && j2.books.length === before.books, `نتایج پسا-هیدریت باید یکسان باشد — ${j2.total}/${j2.books.length} vs ${before.total}/${before.books}`);

  rec.evidence.search = { firstCallSource: source1, coldStartSource: source2, rows: rows.length, version: VER, resultsIdentical: true };
  return { assert: "PASS", ...rec.evidence.search };
});

// ─── ⑤ مرور زندهٔ مرورگر ───
await step("05", "مرور زنده — ورود deep-link به کتاب بزرگ viu-upper: render از دادهٔ سرویس (بدون چانک JS)", async (rec) => {
  ensureServer();
  ab(["open", `${BASE}/b/viu-upper?view=vocab`], { timeout: 60000 });
  await sleep(3500);
  await dismissWhatsNew();
  await sleep(1200);
  // اسکلت بارگذاری باید رفته باشد و محتوای داده‌رانده حاضر
  let o = null, last = "";
  for (let i = 0; i < 6; i++) {
    last = evalJs(`JSON.stringify({skeleton: document.body.innerText.includes("در حال باز کردن جزوه"), textLen: document.body.innerText.length, unit: document.body.innerText.includes("Unit") || document.body.innerText.includes("واحد") || document.body.innerText.length > 1500})`);
    o = JSON.parse(last);
    if (!o.skeleton && o.textLen > 1500) break;
    await sleep(1500);
  }
  assert(!o.skeleton, "اسکلت بارگذاری باید رفته باشد (دادهٔ سرویس رسیده)");
  assert(o.textLen > 1500, `محتوای داده‌رانده باید رندر شده باشد — طول متن: ${o.textLen}`);
  const net = evalJs(`JSON.stringify((performance.getEntriesByType("resource")||[]).filter(r=>r.name.includes("/api/book-data/")).map(r=>({u:r.name.split("/api")[1], s:r.transferSize})))`);
  const shots = screenshot("browser-01-viu-upper-vocab.png");
  if (shots) rec.screenshots.push(shots);
  rec.consoleErrors = collectErrors();
  assert(rec.consoleErrors.length === 0, `صفر خطای کنسول — یافته: ${rec.consoleErrors.slice(0, 3).join(" | ").slice(0, 300)}`);
  return { assert: "PASS", textLen: o.textLen, bookDataRequests: net, screenshot: shots };
});

await step("06", "مرور زنده — جست‌وجوی سراسری از UI (پالت ⌘K): نتایج از ایندکس ماندگار", async (rec) => {
  ab(["open", `${BASE}/b/tyv-biz?view=home`], { timeout: 60000 });
  await sleep(2500);
  await dismissWhatsNew();
  const clicked = evalJs(`(() => { const el=document.querySelector('button[aria-label="جست‌وجوی سراسری در همه جزوه‌ها"]'); if(!el) return "NOT-FOUND"; el.click(); return "CLICKED"; })()`);
  assert(clicked === "CLICKED", `دکمهٔ جست‌وجو باید کلیک‌پذیر باشد — یافته: ${clicked}`);
  await sleep(900);
  const typed = evalJs(`(() => { const inp=document.querySelector('input[placeholder*="جست‌وجو"]'); if(!inp) return "NO-INPUT"; const setter=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,"value").set; setter.call(inp,"house"); inp.dispatchEvent(new Event("input",{bubbles:true})); return "TYPED"; })()`);
  assert(typed === "TYPED", "ورودی پالت باید حاضر باشد");
  await sleep(2200);
  let o = null, last = "";
  for (let i = 0; i < 4; i++) {
    last = evalJs(`JSON.stringify({results: document.body.innerText.includes("نتایج") || document.querySelectorAll('[cmdk-item]').length > 0, empty: document.body.innerText.includes("نتیجه‌ای")})`);
    o = JSON.parse(last);
    if (o.results) break;
    await sleep(1200);
  }
  assert(o.results, `پالت باید نتایج نشان دهد — یافتهٔ نهایی: ${last}`);
  const shot = screenshot("browser-02-global-search.png");
  if (shot) rec.screenshots.push(shot);
  rec.consoleErrors = collectErrors();
  assert(rec.consoleErrors.length === 0, `صفر خطای کنسول — یافته: ${rec.consoleErrors.slice(0, 3).join(" | ").slice(0, 300)}`);
  return { assert: "PASS", state: o, screenshot: shot };
});

// ─── ⑥ رگرسیون ───
await step("07", "رگرسیون — r14-nav-smoke (۱۰ invariant ایستاده) + r16-url-routing (۱۲/۱۲)", async () => {
  ensureServer();
  let r14Out = "";
  try { r14Out = sh("bun scripts/r14-nav-smoke.mjs 2>&1", 300000); } catch (e) { r14Out = String(e.stdout ?? e); }
  const r14ReportPath = path.resolve(`docs/qa/r14-nav-smoke-report-${DATE}.json`);
  let r14 = null;
  if (existsSync(r14ReportPath)) r14 = JSON.parse(readFileSync(r14ReportPath, "utf8"));
  assert(r14, `گزارش r14 باید ساخته شده باشد: ${r14ReportPath}`);
  const r14Steps = r14.steps ?? [];
  const r14Failed = r14Steps.filter((s) => !s.ok);
  const r14PointInTimeOnly = r14Failed.length <= 1 && r14Failed.every((s) => s.id === "06");
  assert(r14PointInTimeOnly, `r14: فقط گام ۰۶ (نقطه‌زمانی) مجاز به شکست است — یافته: ${r14Failed.map((s) => s.id).join(",") || "هیچ"}`);
  const r14OkCount = r14Steps.filter((s) => s.ok).length;
  assert(r14OkCount >= 10, `r14 باید حداقل ۱۰ گام سبز داشته باشد — یافته: ${r14OkCount}`);

  ensureServer();
  let r16Out = "";
  try { r16Out = sh("bun scripts/r16-url-routing-smoke.mjs 2>&1", 300000); } catch (e) { r16Out = String(e.stdout ?? e); }
  const r16ReportPath = path.resolve(`docs/qa/r16-url-routing-report-${DATE}.json`);
  let r16 = null;
  if (existsSync(r16ReportPath)) r16 = JSON.parse(readFileSync(r16ReportPath, "utf8"));
  assert(r16, `گزارش r16 باید ساخته شده باشد: ${r16ReportPath}`);
  const r16Steps = r16.steps ?? [];
  const r16Failed = r16Steps.filter((s) => !s.ok);
  assert(r16Failed.length === 0, `r16 باید ۱۲/۱۲ باشد — یافته: ${r16Failed.map((s) => s.id).join(",") || "هیچ"}`);
  return {
    assert: "PASS",
    r14: `${r14OkCount}/${r14Steps.length} — گام ۰۶ نقطه‌زمانی (عین الگوی R16/R17/R18)`,
    r16: `${r16Steps.filter((s) => s.ok).length}/${r16Steps.length}`,
  };
});

// ─── ⑦ کنترل‌ها ───
await step("08", "کنترل‌ها — lint=0 و tsc=0", async () => {
  const lint = sh("bun run lint 2>&1 || true", 180000);
  const lintFail = /error/i.test(lint) && !lint.includes("0 errors");
  assert(!lintFail, `lint باید صفر خطا باشد — خروجی: ${lint.slice(0, 200)}`);
  const tsc = sh("bunx tsc --noEmit 2>&1 || true", 240000);
  assert(tsc.trim() === "" || !/\berror TS/i.test(tsc), `tsc باید صفر باشد — خروجی: ${tsc.slice(0, 200)}`);
  return { assert: "PASS", lint: "0 errors", tsc: "0 errors" };
});

await step("09", "کنترل‌ها — هوک بایت‌به‌بیت + sync-guard ۰/۰ + رکورد db (تغییر عمدی ثبت‌شده)", () => {
  const liveHook = createHash("sha256").update(readFileSync(".git/hooks/post-commit")).digest("hex");
  const trackedHook = createHash("sha256").update(readFileSync("scripts/git-hooks/post-commit")).digest("hex");
  assert(liveHook === HOOK_SHA_EXPECTED && trackedHook === HOOK_SHA_EXPECTED, "هوک باید بایت‌به‌بیت با tracked یکی باشد");
  let out = "", code = 1;
  try { out = sh("bun scripts/sync-guard.mjs --check", 120000); code = 0; } catch (e) {
    out = String(e.stdout ?? e); code = e.status ?? 1;
  }
  assert(code === 0, `sync-guard --check exit=${code} — ${out.slice(0, 200)}`);
  const post = { sha: dbSha(), size: statSync(DB_PATH).size };
  const sq = new Database(DB_PATH, { readonly: true });
  const cnt = sq.query("SELECT COUNT(*) AS c, COUNT(DISTINCT version) AS v FROM SearchIndexCache").get();
  sq.close();
  return {
    assert: "PASS",
    hook: "ee679bc1… == tracked",
    syncGuard: "0/0",
    dbPre: `${DB_PRE.sha.slice(0, 8)}…/${DB_PRE.size}B`,
    dbPost: `${post.sha.slice(0, 8)}…/${post.size}B`,
    dbChanged: post.sha !== DB_PRE.sha,
    searchIndexRows: cnt.c,
    distinctVersions: cnt.v,
    note: "تغییر db عمداً هستهٔ آیتم است (جدول SearchIndexCache) — رکورد تاریخی پسا-R15 به رکورد پسا-R19 منتقل می‌شود",
  };
});

// ─── گزارش ───
const failed = steps.filter((s) => !s.ok);
const report = {
  step: "R19",
  title: "دادهٔ سنگین از client به لایهٔ سرویس — API نسخه‌دار برای چانک‌های چند-MB + ایندکس search ماندگار",
  date: DATE,
  tehranDate: "1405/09/17",
  scopeNote:
    "حمل‌ونقل دادهٔ کامل کتاب از dynamic import چانک چند-MB JS در مرورگر به GET JSON از /api/book-data/[bookId] با کش نسخه‌دار (immutable) + قاعدهٔ SW network-first (وعدهٔ آفلاین پابرجا) + انتقال LOADERS به server-registry (خروج کامل چانک‌های سنگین از گراف باندل client) + ایندکس جست‌وجوی سراسری ماندگار در SearchIndexCache با هیدریت cold-start از db. معناشناسی استور (کش/timeout/خطای مرئی/retry) عیناً محفوظ — صفر تغییر UI.",
  honestLimits: [
    "feature word-in-context و cross-book-lookup ماژول‌های تنبل خود را نگه داشتند — تصمیم محصولی مستند خودشان (آفلاین کلاینت‌محور / موج‌بندی) و خارج از دامنهٔ متن این آیتم؛ چانک اصلی چند-MBِ هر کتاب (BookData در ورود کتاب) مسیر سرویس شد.",
    "ISR CDN-محور اجرا نشد — کش نسخه‌دار immutable + کش SW معادل قرارداد آیتم («API/ISR یا cache») در همین سندباکس است؛ bump BOOKS_DATA_VERSION ابطال می‌کند.",
    "تست آفلاین واقعی مرورگر (قطع شبکه پس از اولین بازدید) در این runner اجرا نشد — پوشش: قاعدهٔ SW network-first + الگوی اثبات‌شدهٔ handleQuestions؛ آفلاین‌سنجی کامل در گام PWA بعدی طبق نقشه.",
  ],
  totals: { steps: steps.length, failed: failed.length },
  failures: failed.map((s) => ({ id: s.id, error: s.error })),
  steps: steps.map((s) => ({ id: s.id, title: s.title, ok: s.ok, ms: s.ms, screenshots: s.screenshots, consoleErrors: s.consoleErrors, evidence: s.evidence })),
  incidents,
  dbRecord: {
    preR15Record: DB_SHA_PRE_R15_RECORD,
    pre: DB_PRE,
    post: { sha: dbSha(), size: statSync(DB_PATH).size },
    changedIntentionally: true,
  },
  hookSha: HOOK_SHA_EXPECTED,
  status: failed.length === 0 ? "PASS" : "FAIL",
  evidence: REPORT,
};

writeFileSync(REPORT, JSON.stringify(report, null, 2) + "\n");
console.log(`\nR19 SMOKE — steps=${steps.length} failed=${failed.length} → ${report.status}`);
console.log(`report: ${REPORT}`);
process.exit(failed.length === 0 ? 0 : 1);
