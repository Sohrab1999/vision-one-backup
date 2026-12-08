// ─────────────────────────────────────────────────────────────────────────────────────
// R16 — Smoke Suite «URL routing مرحلهٔ ۱» (نقشهٔ لانش پایدار §۱۰ فاز P1 — آیتم R16)
// تعریف عین آیتم: «مسیر /b/[bookId] (App Router) با نگاشت view→query، حفظ SPA-feel؛
// deep-link واقعی + رفرش‌پذیری»
//
// لایه‌های اثبات — صفر نوشتن سروری (db بایت‌به‌بیت پیشا=پسا):
//   ① قرارداد سورس: دو page سرور نازک (/ و /b/[bookId]) + app-root + route-view +
//     سازگاری gate — دلتای کد دقیقاً درون دامنه
//   ② نگاشت متعارف (تست واحد خالص روی src/lib/route-view.ts با bun):
//     canonical URL هر نما · رد rejectهای اعتبارسنجی · round-trip ساخت↔تجزیه ·
//     قالب legacy لینک اشتراک
//   ③ runtime فقط-خواندنی: health · / · /b/<id> · /b/<id>?view=quiz (SSR: aria-current
//     + metadata) · redirect کتاب نامعتبر 307→/ · /?view=compare
//   ④ مرورگر زنده (agent-browser headless): SPA-feel (صفر reload با پرچم window) ·
//     نگاشت view→URL در کلیک واقعی · باز کردن فصل (?view=chapter&ch=N) · Back/Forward ·
//     رفرش‌پذیری deep-link · deep-link کتاب دوم · بازگشت قفسه → «/» · قالب legacy gate ·
//     کتاب نامعتبر → قفسه
//   ⑤ کنترل‌ها: db/هوک بایت‌به‌بیت · lint=0 · tsc=0 · sync-guard ۰/۰
//
// گزارش: docs/qa/r16-url-routing-report-<date>.json
// اجرا: bun scripts/r16-url-routing-smoke.mjs   (پیش‌نیاز: dev server روی :3000 + agent-browser)
// ─────────────────────────────────────────────────────────────────────────────────────

import { execSync, execFileSync } from "node:child_process";
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";

const BASE = process.env.SMOKE_BASE_URL ?? "http://127.0.0.1:3000";
/** تاریخ تهران (منطقهٔ زمانی مالک) — نه UTC */
const DATE = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran" }).format(new Date());
const OUT_DIR = "docs/qa";
const REPORT = path.join(OUT_DIR, `r16-url-routing-report-${DATE}.json`);
mkdirSync(OUT_DIR, { recursive: true });
const SESSION = `r16-${Date.now()}`;

const DB_PATH = "db/custom.db";
const dbSha = () => createHash("sha256").update(readFileSync(DB_PATH)).digest("hex");
const DB_SHA_EXPECTED = "b1c28519636fc98d3ce40417a6250961074ab6c41e508dfe33d7e1f65688da95"; // رکورد پسا-R19 (باز-لنگر — جدول SearchIndexCache) — رکورد پسا-R15 تاریخی: 550ec422…/3,268,608B در گزارش همان گام
const HOOK_SHA_EXPECTED = "ee679bc1b642db0f5ecc206544d1c10daf71cffe3827dad33d3b0177c58aed71";

const DB_PRE = { sha: dbSha(), size: readFileSync(DB_PATH).length };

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

// ─── هارنس مرورگر (عین الگوی r5-smoke-suite.mjs) ───
function ab(args, { timeout = 60000 } = {}) {
  return execFileSync("agent-browser", ["--session", SESSION, ...args], {
    encoding: "utf8",
    timeout,
  }).trim();
}

function screenshot(name) {
  const file = path.join(OUT_DIR, `r16-url-${name}.png`);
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
  if (code === "200") return;
  incidents.push({ at: new Date().toISOString(), action: "revive-server.sh" });
  console.log("  ⚠ server unhealthy — revive-server.sh");
  execSync("bash scripts/revive-server.sh", { timeout: 120000, stdio: "inherit" });
}

async function openUrl(url, waitMs = 2500) {
  ensureServer();
  ab(["open", url]);
  ab(["wait", "--load", "networkidle"], { timeout: 60000 });
  ab(["wait", String(waitMs)]);
}

/** کلیک مقاوم با متن دکمه — برمی‌گرداند label یافته‌شده */
function clickButtonByText(label) {
  const found = evalJs(
    `(() => { const bs = [...document.querySelectorAll('button')]; const exact = bs.find(b => b.innerText.trim() === ${JSON.stringify(label)}); const inc = bs.find(b => b.innerText.includes(${JSON.stringify(label)})); const t = exact ?? inc; if (!t) return null; t.click(); return t.innerText.trim().slice(0, 40); })()`
  );
  if (found === null || found === undefined) throw new Error(`دکمهٔ «${label}» یافت نشد`);
  return found;
}

/**
 * کلیک ناوبری — فقط داخل کانتینرهای nav واقعی (rail دسکتاپ · هدر قرصی · ناوبری پایین)
 * تا با دکمه‌های هم‌نام داخل نماها (مثلاً «فهرست» درون quiz-view) اشتباه نشود.
 */
function clickNav(label) {
  const found = evalJs(
    `(() => { const scopes = ['[aria-label="ناوبری دسکتاپ"]', 'header nav[aria-label="ناوبری اصلی — قابل اسکرول افقی"]', '[aria-label="ناوبری پایین"]']; for (const sel of scopes) { const scope = document.querySelector(sel); if (!scope) continue; const btns = [...scope.querySelectorAll('button')]; const exact = btns.find(b => b.innerText.trim() === ${JSON.stringify(label)}); const inc = btns.find(b => b.innerText.includes(${JSON.stringify(label)})); const t = exact ?? inc; if (t) { t.click(); return sel; } } return null; })()`
  );
  if (found === null || found === undefined) throw new Error(`مدخل nav «${label}» یافت نشد`);
  return found;
}

/** URL جاری مرورگر */
function currentUrl() {
  return evalJs("window.location.pathname + window.location.search");
}

/** نمای فعال از aria-current ناوبری (rail دسکتاپ یا هدر قرصی) */
function activeViewLabel() {
  return evalJs(
    `(() => { const el = document.querySelector('[aria-current="page"]'); return el ? (el.getAttribute('aria-label') || el.innerText.trim().slice(0, 30)) : null; })()`
  );
}

/** گزارش بدنه — متن کوتاه برای ادعای رندر */
function bodyProbe() {
  return evalJs(
    `(() => ({ chars: (document.body.innerText || '').length, sample: (document.body.innerText || '').slice(0, 120) }))()`
  );
}

// ─────────────────────────────────────────────────────────────────────────────────────
// ① قرارداد سورس
await step("01", "قرارداد سورس — دو page سرور نازک + app-root + route-view + gate", async () => {
  const pageSrc = read("src/app/page.tsx");
  assert(pageSrc.includes("import { AppRoot }"), "page.tsx باید AppRoot مونت کند");
  assert(!pageSrc.includes('"use client"'), "page.tsx باید server component نازک باشد");
  assert(pageSrc.includes("shelfViewFromSearchParams"), "page.tsx باید ?view= را اعتبارسنجی کند");

  const bookPageSrc = read("src/app/b/[bookId]/page.tsx");
  assert(bookPageSrc.includes("isValidAvailableBook"), "page کتاب باید bookId را اعتبارسنجی کند");
  assert(bookPageSrc.includes('redirect("/")'), "کتاب نامعتبر باید به / redirect شود");
  assert(bookPageSrc.includes("generateMetadata"), "metadata اختصاصی کتاب باید باشد");
  assert(bookPageSrc.includes("bookViewFromSearchParams") && bookPageSrc.includes("bookChapterFromSearchParams"),
    "نگاشت view→query و ch باید سمت سرور اعتبارسنجی شود");

  const appRootSrc = read("src/components/book/app-root.tsx");
  assert(appRootSrc.includes("history.pushState"), "همگام‌سازی URL باید pushState باشد (SPA-feel)");
  assert(appRootSrc.includes('addEventListener("popstate"'), "Back/Forward باید پوشش داده شود");
  assert(appRootSrc.includes("parseBookRouteUrl"), "فالبک popstate باید URL را تجزیه کند");
  assert(appRootSrc.includes("canonicalBookUrl"), "URL متعارف باید از منبع واحد بیاید");

  const libSrc = read("src/lib/route-view.ts");
  assert(libSrc.includes("BOOK_ROUTE_PREFIX") && libSrc.includes('"/b/"'), "پیشوند /b/ باید منبع واحد داشته باشد");
  assert(libSrc.includes("ROUTE_MAX_CHAPTER = 30"), "سقف امن فصل باید با deep-link هم‌راستا باشد");

  const gateSrc = read("src/components/book/deep-link-gate.tsx");
  assert(gateSrc.includes("if (!link.book && !link.lesson) return;"), "gate باید فقط قالب legacy مصرف کند");
  assert(!gateSrc.includes("window.history.replaceState"), "پاک‌سازی URL کهنه باید حذف شده باشد");

  const ctxSrc = read("src/lib/book-context.tsx");
  assert(ctxSrc.includes("routeBookId"), "BookProvider باید اولویت کتاب URL را داشته باشد");
  return { assert: "PASS", files: ["src/app/page.tsx", "src/app/b/[bookId]/page.tsx", "src/components/book/app-root.tsx", "src/lib/route-view.ts", "src/lib/book-context.tsx", "src/components/book/deep-link-gate.tsx"] };
});

// ② نگاشت متعارف — تست واحد خالص روی ماژول واقعی
await step("02", "نگاشت متعارف view→query — تست واحد خالص route-view (round-trip + rejectها)", async () => {
  const { canonicalBookUrl, parseBookPathname, parseRouteView, parseRouteChapter, parseBookRouteUrl, isValidAvailableBook } = await import("../src/lib/route-view.ts");

  const checks = [];
  const ck = (name, cond) => { checks.push({ name, ok: !!cond }); if (!cond) throw new Error(`نگاشت نامعتبر: ${name}`); };

  // canonical URL هر نما
  ck("home → /b/x بدون کوئری", canonicalBookUrl("tyv-biz", "home", 1) === "/b/tyv-biz");
  ck("quiz → ?view=quiz", canonicalBookUrl("tyv-biz", "quiz", 1) === "/b/tyv-biz?view=quiz");
  ck("chapter → ?view=chapter&ch=N", canonicalBookUrl("tyv-biz", "chapter", 3) === "/b/tyv-biz?view=chapter&ch=3");
  ck("chapter 0 (فصل مرور)", canonicalBookUrl("tyv-biz", "chapter", 0) === "/b/tyv-biz?view=chapter&ch=0");
  ck("compare با کتاب → /b/x?view=compare", canonicalBookUrl("tyv-biz", "compare", 1) === "/b/tyv-biz?view=compare");
  ck("compare بی‌کتاب → /?view=compare", canonicalBookUrl(null, "compare", 1) === "/?view=compare");
  ck("shelf → /", canonicalBookUrl("tyv-biz", "shelf", 1) === "/");
  ck("نمای کتاب‌محور بی‌کتاب → null (گارد)", canonicalBookUrl(null, "quiz", 1) === null);
  ck("view ناشناخته → null", canonicalBookUrl("tyv-biz", " nonsense ", 1) === null);

  // parse مسیر
  ck("parse /b/tyv-biz → tyv-biz", parseBookPathname("/b/tyv-biz") === "tyv-biz");
  ck("parse /b/nonsense → null", parseBookPathname("/b/nonsense") === null);
  ck("parse /b/x/y → null (یک سگمنت)", parseBookPathname("/b/tyv-biz/extra") === null);
  ck("parse /b/ → null", parseBookPathname("/b/") === null);
  ck("parse / → null", parseBookPathname("/") === null);
  ck("parse /api/health → null", parseBookPathname("/api/health") === null);

  // whitelist view
  ck("view=quiz روی کتاب → quiz", parseRouteView("quiz", false) === "quiz");
  ck("view=shelf روی کتاب → null", parseRouteView("shelf", false) === null);
  ck("view=compare روی کتاب → compare", parseRouteView("compare", false) === "compare");
  ck("view=compare روی قفسه → compare", parseRouteView("compare", true) === "compare");
  ck("view=quiz روی قفسه → null", parseRouteView("quiz", true) === null);
  ck("view=**/script** → null (XSS-شکل)", parseRouteView("javascript:", false) === null);
  ck("view طولانی → null", parseRouteView("a".repeat(25), false) === null);

  // فصل
  ck("ch=0 (مرور) معتبر", parseRouteChapter("0") === 0);
  ck("ch=30 سقف معتبر", parseRouteChapter("30") === 30);
  ck("ch=31 → null", parseRouteChapter("31") === null);
  ck("ch=abc → null", parseRouteChapter("abc") === null);
  ck("ch=-1 → null", parseRouteChapter("-1") === null);
  ck("ch=007 → null (سخت‌گیری الگو)", parseRouteChapter("007") === null);

  // تجزیه کامل URL (canonical + legacy)
  const c1 = parseBookRouteUrl("/b/tyv-biz", "?view=quiz");
  ck("تجزیه canonical /b/x?view=quiz", c1.bookId === "tyv-biz" && c1.view === "quiz" && c1.chapter === null);
  const c2 = parseBookRouteUrl("/b/tyv-biz", "?view=chapter&ch=2");
  ck("تجزیه فصل canonical", c2.view === "chapter" && c2.chapter === 2);
  const c3 = parseBookRouteUrl("/b/tyv-biz", "");
  ck("تجزیه جلد (بدون کوئری)", c3.bookId === "tyv-biz" && c3.view === null);
  const l1 = parseBookRouteUrl("/", "?book=tyv-biz&view=quiz&lesson=2");
  ck("تجزیه legacy book+view+lesson", l1.bookId === "tyv-biz" && l1.view === "quiz" && l1.chapter === 2);
  const l2 = parseBookRouteUrl("/", "?view=compare");
  ck("تجزیه مقایسهٔ قفسه", l2.bookId === null && l2.view === "compare");
  const l3 = parseBookRouteUrl("/", "?view=quiz");
  ck("تجزیه view تنها روی قفسه → null", l3.view === null && l3.bookId === null);

  // رجیستری
  ck("tyv-biz معتبر", isValidAvailableBook("tyv-biz") === true);
  ck("nonsense نامعتبر", isValidAvailableBook("nonsense") === false);

  // round-trip: ساخت ↔ تجزیه برای هر نمای مجاز — home عمداً بدون کوئری است
  // (جلد = خود مسیر) پس تجزیهٔ آن view=null می‌دهد که در app-root به home مشتق می‌شود
  const views = ["home", "contents", "chapter", "vocab", "grammar", "quiz", "games", "rewards", "texts", "dict", "verbs", "flashcards", "review", "stats", "tutor", "compare", "speaking", "class", "notebook"];
  for (const v of views) {
    const url = canonicalBookUrl("viu-elem", v, v === "chapter" ? 4 : 1);
    const parsed = parseBookRouteUrl(new URL(url, "http://x").pathname, new URL(url, "http://x").search);
    const okRt = parsed.bookId === "viu-elem" && (v === "home" ? parsed.view === null : parsed.view === v) && (v === "chapter" ? parsed.chapter === 4 : true);
    ck(`round-trip ${v}`, okRt);
  }

  return { assert: "PASS", checksPassed: checks.length, note: "تست روی ماژول واقعی src/lib/route-view.ts با bun — جدول کامل نگاشت + rejectها + round-trip ۱۹نما" };
});

// ③ runtime فقط-خواندنی
await step("03", "runtime — health و مسیرهای HTTP (SSR + redirect)", async () => {
  ensureServer();
  const probes = {};
  const get = async (p) => {
    const r = await fetch(`${BASE}${p}`, { redirect: "manual" });
    return { status: r.status, location: r.headers.get("location") };
  };
  probes.health = await get("/api/health");
  assert(probes.health.status === 200, "health باید 200 باشد");
  probes.root = await get("/");
  assert(probes.root.status === 200, "«/» باید 200 باشد");
  probes.book = await get("/b/tyv-biz");
  assert(probes.book.status === 200, "/b/tyv-biz باید 200 باشد");
  probes.quiz = await get("/b/tyv-biz?view=quiz");
  assert(probes.quiz.status === 200, "/b/tyv-biz?view=quiz باید 200 باشد");
  probes.compare = await get("/?view=compare");
  assert(probes.compare.status === 200, "/?view=compare باید 200 باشد");
  probes.invalid = await get("/b/does-not-exist");
  assert(probes.invalid.status >= 300 && probes.invalid.status < 400, `کتاب نامعتبر باید redirect باشد — یافته: ${probes.invalid.status}`);
  assert(probes.invalid.location === `${BASE}/` || probes.invalid.location === "/", "مقصد redirect باید «/» باشد");

  // SSR HTML — aria-current روی نمای deep-link + metadata اختصاصی
  const html = await (await fetch(`${BASE}/b/tyv-biz?view=quiz`)).text();
  assert(html.includes('aria-current="page"'), "SSR باید نشانگر نمای فعال (aria-current) داشته باشد");
  assert(html.includes("بانک سؤال"), "SSR باید پیل بانک سؤال را داشته باشد");
  const titleMatch = html.match(/<title>([^<]+)<\/title>/);
  assert(titleMatch && titleMatch[1].includes("Test Your Business Vocabulary in Use"), `metadata کتاب باید باشد — یافته: ${titleMatch?.[1]}`);
  return { assert: "PASS", probes, title: titleMatch?.[1] };
});

// ④ مرورگر زنده — SPA-feel + نگاشت زنده
await step("04", "SPA-feel — ناوبری کلیکی بدون reload + URL همگام", async (rec) => {
  await openUrl(`${BASE}/b/tyv-biz`, 3000);
  evalJs("window.__r16probe = 1");
  const scope = clickNav("بانک سؤال");
  ab(["wait", "1800"]);
  const url = currentUrl();
  const probe = evalJs("window.__r16probe");
  const label = activeViewLabel();
  const body = bodyProbe();
  assert(url === "/b/tyv-biz?view=quiz", `URL باید ?view=quiz شود — یافته: ${url}`);
  assert(probe === 1, "پرچم window باید زنده بماند — صفحه reload شده (SPA-feel شکست)");
  assert(body.chars > 100, "نمای quiz باید رندر شده باشد");
  const shot = screenshot("04-spa-quiz");
  rec.screenshots.push(shot);
  return { assert: "PASS", clickedIn: scope, url, probeSurvived: probe === 1, activeNav: label, bodyChars: body.chars };
});

await step("05", "نگاشت زنده view→URL — فهرست، فصل، بازگشت به فهرست (Back)", async (rec) => {
  // فهرست — کلیک فقط داخل کانتینرهای nav (نه دکمهٔ هم‌نام درون نماها)
  clickNav("فهرست");
  ab(["wait", "1500"]);
  let url = currentUrl();
  assert(url === "/b/tyv-biz?view=contents", `URL فهرست — یافته: ${url}`);

  // باز کردن فصل واقعی (کارت با aria-label «باز کردن فصل …»)
  const chClick = evalJs(
    `(() => { const c = document.querySelector('main [role="button"][aria-label^="باز کردن فصل"]'); if (!c) return null; const label = c.getAttribute('aria-label'); c.dispatchEvent(new MouseEvent('click', {bubbles: true, cancelable: true})); return label; })()`
  );
  if (chClick === null) throw new Error("کارت فصل در فهرست یافت نشد");
  ab(["wait", "2000"]);
  url = currentUrl();
  const chapterMatch = url.match(/\/b\/tyv-biz\?view=chapter&ch=(\d+)/);
  assert(chapterMatch, `URL فصل باید ?view=chapter&ch=N باشد — یافته: ${url}`);

  // Back → بازگشت به فهرست (بازیابی دقیق از payload pushState)
  evalJs("window.history.back()");
  ab(["wait", "1200"]);
  url = currentUrl();
  assert(url === "/b/tyv-biz?view=contents", `Back باید به فهرست برگردد — یافته: ${url}`);
  const probe = evalJs("window.__r16probe");
  assert(probe === 1, "Back نباید reload کند (SPA-feel)");

  // Forward → بازگشت به فصل
  evalJs("window.history.forward()");
  ab(["wait", "1200"]);
  url = currentUrl();
  assert(/\/b\/tyv-biz\?view=chapter&ch=\d+/.test(url), `Forward باید به فصل برگردد — یافته: ${url}`);
  const shot = screenshot("05-chapter-backforward");
  rec.screenshots.push(shot);
  return { assert: "PASS", chapterCard: chClick, backUrl: "/b/tyv-biz?view=contents", forwardUrl: url, probeSurvived: probe === 1 };
});

await step("06", "رفرش‌پذیری — لود مستقیم deep-link روی کتاب دوم (viu-elem?view=dict)", async (rec) => {
  await openUrl(`${BASE}/b/viu-elem?view=dict`, 3500);
  const url = currentUrl();
  assert(url === "/b/viu-elem?view=dict", `URL پس از لود مستقیم باید حفظ شود — یافته: ${url}`);
  const body = bodyProbe();
  assert(body.chars > 100, "نمای دیکشنری باید رندر شده باشد");
  const hasBook = evalJs("document.body.innerText.includes('Vocabulary in Use') || document.body.innerText.includes('جزوه')");
  assert(hasBook, "کتاب دوم باید بارگذاری شده باشد");
  const shot = screenshot("06-deeplink-dict");
  rec.screenshots.push(shot);
  return { assert: "PASS", url, bodyChars: body.chars };
});

await step("07", "رفرش‌پذیری — رفرش واقعی روی deep-link (reload → همان نما)", async (rec) => {
  await openUrl(`${BASE}/b/tyv-biz?view=quiz`, 3000);
  ab(["reload"]);
  ab(["wait", "--load", "networkidle"], { timeout: 60000 });
  ab(["wait", "2500"]);
  const url = currentUrl();
  assert(url === "/b/tyv-biz?view=quiz", `URL پس از رفرش باید حفظ شود — یافته: ${url}`);
  const body = bodyProbe();
  assert(body.chars > 100, "نمای quiz پس از رفرش باید رندر شده باشد");
  const shot = screenshot("07-refresh-quiz");
  rec.screenshots.push(shot);
  return { assert: "PASS", url, bodyChars: body.chars };
});

await step("08", "بازگشت قفسه → URL «/» + مقایسهٔ قفسه → /?view=compare", async (rec) => {
  // بازگشت به قفسه از داخل کتاب (زبانهٔ جزوه‌ها در nav پایین یا کشو — با متن دکمه)
  const shelfClicked = evalJs(
    `(() => { const bs = [...document.querySelectorAll('button')]; const t = bs.find(b => (b.getAttribute('aria-label') || '').includes('قفسه') || b.innerText.includes('جزوه‌ها') || b.innerText.includes('مشاهده قفسه کامل')); if (!t) return null; t.click(); return (t.getAttribute('aria-label') || t.innerText).slice(0, 40); })()`
  );
  if (shelfClicked === null) throw new Error("دکمهٔ بازگشت به قفسه یافت نشد");
  ab(["wait", "1800"]);
  let url = currentUrl();
  assert(url === "/", `URL قفسه باید «/» باشد — یافته: ${url}`);
  const shelfBody = bodyProbe();
  assert(shelfBody.chars > 100, "قفسه باید رندر شده باشد");

  // مقایسه از قفسه — با کتاب فعال در استور (tyv-biz از گام‌های پیش)، مقایسه
  // کتاب‌محور است و URL متعارف آن /b/<active>?view=compare است (عین جدول نگاشت:
  // compare با کتاب → /b/x?view=compare · بدون کتاب → /?view=compare)
  clickButtonByText("مقایسه پایه‌ها");
  ab(["wait", "1800"]);
  url = currentUrl();
  const compareOk = url === "/b/tyv-biz?view=compare" || url === "/?view=compare";
  assert(compareOk, `URL مقایسه باید متعارف باشد — یافته: ${url}`);
  const compareBody = bodyProbe();
  assert(compareBody.chars > 100, "نمای مقایسه باید رندر شده باشد");
  const shot = screenshot("08-shelf-compare");
  rec.screenshots.push(shot);
  return { assert: "PASS", shelfClicked, shelfUrl: "/", compareUrl: url };
});

await step("09", "قالب legacy لینک اشتراک — /?book=…&view=… → متعارف /b/…", async (rec) => {
  await openUrl(`${BASE}/?book=tyv-biz&view=quiz`, 3200);
  const url = currentUrl();
  assert(url === "/b/tyv-biz?view=quiz", `gate باید به URL متعارف ببرد — یافته: ${url}`);
  const body = bodyProbe();
  assert(body.chars > 100, "نمای quiz از لینک legacy باید رندر شده باشد");
  const shot = screenshot("09-legacy-gate");
  rec.screenshots.push(shot);
  return { assert: "PASS", url, bodyChars: body.chars };
});

await step("10", "کتاب نامعتبر — /b/nonsense → پاس به «/» بدون کرش", async (rec) => {
  await openUrl(`${BASE}/b/nonsense`, 3000);
  const url = currentUrl();
  // redirect سرور به «/» می‌رسد؛ سپس متعارف‌سازی بوت R16 ممکن است کاربر بازگشته را
  // به /b/<کتاب فعال> ببرد — هر دو حالت پایانی معتبر و بدون کرش‌اند؛ آنچه ممنوع است
  // ماندن روی /b/nonsense یا صفحهٔ خالی/خطاست.
  const validLanding = url === "/" || /^\/b\/[a-z0-9-]+$/.test(url);
  assert(validLanding, `باید به «/» یا /b/<کتاب فعال> پاس داده شود — یافته: ${url}`);
  assert(!url.includes("nonsense"), "URL نامعتبر نباید باقی بماند");
  const body = bodyProbe();
  assert(body.chars > 100, "صفحهٔ مقصد باید رندر شده باشد");
  return { assert: "PASS", url, bodyChars: body.chars };
});

// ⑤ کنترل‌ها
await step("11", "کنترل‌ها — lint=0 و tsc=0", async () => {
  const lint = sh("bun run lint 2>&1 || true", 180000);
  const lintFail = /error/i.test(lint) && !lint.includes("0 errors");
  assert(!lintFail, `lint باید صفر خطا باشد — خروجی: ${lint.slice(0, 200)}`);
  const tsc = sh("bunx tsc --noEmit 2>&1 || true", 240000);
  assert(tsc.trim() === "" || !/\berror TS/i.test(tsc), `tsc باید صفر باشد — خروجی: ${tsc.slice(0, 200)}`);
  return { assert: "PASS", lint: "0 errors", tsc: "0 errors" };
});

await step("12", "کنترل‌ها — db/هوک بایت‌به‌بیت + sync-guard ۰/۰", async () => {
  const post = { sha: dbSha(), size: readFileSync(DB_PATH).length };
  assert(post.sha === DB_SHA_EXPECTED, `db == رکورد باز-لنگر پسا-R19 (b1c28519…) — یافته: ${post.sha.slice(0, 8)}…`);
  assert(post.size === DB_PRE.size, "اندازه db باید ثابت باشد");
  const liveHook = createHash("sha256").update(readFileSync(".git/hooks/post-commit")).digest("hex");
  const trackedHook = createHash("sha256").update(readFileSync("scripts/git-hooks/post-commit")).digest("hex");
  assert(liveHook === HOOK_SHA_EXPECTED && trackedHook === HOOK_SHA_EXPECTED, "هوک باید بایت‌به‌بیت با tracked یکی باشد");
  let code = 1;
  let out = "";
  try { out = sh("bun scripts/sync-guard.mjs --check", 120000); code = 0; } catch (e) {
    out = String(e?.message ?? e);
    const m = out.match(/exit code: (\d+)/);
    code = m ? Number(m[1]) : 1;
  }
  assert(code === 0, `sync-guard --check exit=${code} — ${out.slice(0, 200)}`);
  return { assert: "PASS", db: { pre: DB_PRE, post }, hook: { live: liveHook, tracked: trackedHook }, syncGuard: out.slice(0, 200) };
});

// ─── جمع‌بندی ────────────────────────────────────────────────────────────────────────
const failed = steps.filter((s) => !s.ok);
const report = {
  suite: "R16 smoke suite — URL routing مرحلهٔ ۱ (مسیر /b/[bookId] با نگاشت view→query)",
  date: DATE,
  url: BASE,
  mode: "guest (صفر نوشتن سروری) · headless agent-browser + تست واحد خالص route-view با bun",
  session: SESSION,
  incidents,
  steps,
  dbRecord: { expected: DB_SHA_EXPECTED, pre: DB_PRE, post: { sha: dbSha(), size: readFileSync(DB_PATH).length } },
  failedCount: failed.length,
  verdict: failed.length === 0 ? "PASS — URL routing مرحلهٔ ۱ اثبات شد (deep-link واقعی + نگاشت view→query + SPA-feel + رفرش‌پذیری)" : `FAIL — ${failed.length} گام`,
};
writeFileSync(REPORT, JSON.stringify(report, null, 2) + "\n");
console.log(`\n${report.verdict}`);
console.log(`report: ${REPORT}`);
try {
  ab(["close"]);
} catch {}
process.exit(failed.length === 0 ? 0 : 1);
