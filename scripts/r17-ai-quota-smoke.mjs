#!/usr/bin/env bun
// ─────────────────────────────────────────────────────────────────────────────
// r17-ai-quota-smoke.mjs — اجرای واقعی سبز R17 (نقشهٔ لانچ پایدار §۱۰ آیتم R17)
//
// سه لایهٔ اثبات بدون «صفر فراخوانی واقعی AI»:
//   ① گزاره‌های خالص (pure): quotaResetInfo / quotaExceededMessage /
//      classifyUpstreamError / upstreamBackoffDelayMs / withUpstreamRetry
//      (با sleep تزریقی — صفر انتظار واقعی)
//   ② سیم‌کشی ایستا: ۱۰ مسیر AI × (retry فقط-5xx + پیام شفاف + Retry-After +
//      فیلد quota) + مرز ⛔ refund + دست‌نخوردگی game-hint/game-questions
//   ③ پروب زندهٔ بی-هزینه: مسیرهای ۴۰۰ی پیشا-سهمیه (بدون مصرف سقف، بدون LLM)
//      + /api/health
//
// مرز مصوب R17: بند «refund سهمیه در شکست» اجرا نمی‌شود — تصمیم مالک ⛔ ایستاده
// (هماهنگ با تصمیم مصوب U1 مسیرهای AI). 429 زندهٔ با payload سقف و مسیر
// retry واقعیِ upstream عمداً اجرا نمی‌شوند (سوختن سهمیهٔ واقعی AI) — پوشش با
// گزاره‌های خالص + سیم‌کشی ایستا؛ صادقانه در گزارش ثبت می‌شود.
// خروجی: docs/qa/r17-ai-quota-report-2026-12-08.json
// ─────────────────────────────────────────────────────────────────────────────
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dir, "..");
const REPORT_PATH = path.join(ROOT, "docs/qa/r17-ai-quota-report-2026-12-08.json");

const guard = aiGuardMod();
const retry = upstreamRetryMod();

function aiGuardMod() {
  // bun هم TS را مستقیم می‌فهمد؛ type-importها حذف می‌شوند و وابستگی runtime ندارد
  return import(path.join(ROOT, "src/app/api/_lib/ai-guard.ts"));
}
function upstreamRetryMod() {
  return import(path.join(ROOT, "src/app/api/_lib/upstream-retry.ts"));
}

let pass = 0;
let fail = 0;
const failures = [];
const steps = [];

function step(name, group) {
  const rec = { name, group, checks: 0, ok: true };
  steps.push(rec);
  return {
    assert(cond, label) {
      rec.checks++;
      if (cond) {
        pass++;
      } else {
        fail++;
        rec.ok = false;
        failures.push(`${group}/${name}: ${label}`);
        console.error(`  ✗ ${group}/${name}: ${label}`);
      }
    },
  };
}

// ─── ① گزاره‌های خالص ───
const OFFSET = 3.5 * 60 * 60 * 1000; // UTC+3:30

// ۱۸:۴۲:۳۰ تهران (۱۹۷۰-۰۱-۰۱) → ۱۹٬۰۵۰ ثانیه تا نیمه‌شب
const NOW_1842 = 67_350_000 - OFFSET; // epoch-ms که در تهران ۱۸:۴۲:۳۰ است
{
  const t = await guard;
  const s = step("quotaResetInfo@18:42:30", "pure");
  const info = t.quotaResetInfo(NOW_1842);
  s.assert(info.secondsToReset === 19050, `secondsToReset=19050 (گرفته: ${info.secondsToReset})`);
  s.assert(info.resetAtTehranClock === "۰۰:۰۰", `resetAtTehranClock=۰۰:۰۰ (گرفته: ${info.resetAtTehranClock})`);
  s.assert(info.nowTehranClock === "۱۸:۴۲", `nowTehranClock=۱۸:۴۲ (گرفته: ${info.nowTehranClock})`);
  s.assert(info.humanRemaining === "۵ ساعت و ۱۷ دقیقه", `humanRemaining=۵ ساعت و ۱۷ دقیقه (گرفته: ${info.humanRemaining})`);
  s.assert(info.resetAtIso === "1970-01-01T00:00:00+03:30", `resetAtIso=1970-01-01T00:00:00+03:30 (گرفته: ${info.resetAtIso})`);

  const m = step("midnight-instant", "pure");
  const atMidnight = t.quotaResetInfo(86_400_000 - OFFSET); // دقیقاً ۰۰:۰۰:۰۰ تهران
  m.assert(atMidnight.secondsToReset === 86400, `در لحظهٔ دقیق نیمه‌شب = ۸۶۴۰۰ عین فرمول U3 (گرفته: ${atMidnight.secondsToReset})`);
  m.assert(atMidnight.nowTehranClock === "۰۰:۰۰", `ساعت اکنون=۰۰:۰۰`);
  const after = t.quotaResetInfo(86_400_000 - OFFSET + 61_000); // یک دقیقه و یک ثانیه پس از نیمه‌شب
  m.assert(after.secondsToReset === 86339, `یک دقیقه پس از نیمه‌شب = ۸۶۳۳۹ (گرفته: ${after.secondsToReset})`);
  m.assert(after.nowTehranClock === "۰۰:۰۱", `ساعت اکنون=۰۰:۰۱ (گرفته: ${after.nowTehranClock})`);

  const msg = step("quotaExceededMessage", "pure");
  const text = t.quotaExceededMessage("توضیح هوشمند", t.quotaResetInfo(NOW_1842));
  msg.assert(text.includes("سقف روزانهٔ توضیح هوشمند پر شد"), "پیام با نام قابلیت شروع می‌شود");
  msg.assert(text.includes("نیمه‌شب تهران"), "زمان بازنشانی صریح: نیمه‌شب تهران");
  msg.assert(text.includes("۰۰:۰۰"), "ساعت ۰۰:۰۰ در پیام");
  msg.assert(text.includes("۵ ساعت و ۱۷ دقیقه"), "بقیهٔ زمان خوانا در پیام");
  msg.assert(text.includes("۱۸:۴۲"), "ساعت فعلی تهران در پیام");
  msg.assert(!text.includes("undefined") && !text.includes("null"), "بدون undefined/null");
  const pic = t.quotaExceededMessage("تصویرسازی حافظه", t.quotaResetInfo(NOW_1842), "🎨");
  msg.assert(pic.includes("تصویرسازی حافظه") && pic.includes("🎨"), "emoji اختیاری");
}

{
  const t = await retry;
  const c = step("classifyUpstreamError", "pure");
  c.assert(t.classifyUpstreamError({ status: 502 }) === "5xx", "status 502 → 5xx");
  c.assert(t.classifyUpstreamError({ status: 503 }) === "5xx", "status 503 → 5xx");
  c.assert(t.classifyUpstreamError({ status: 500 }) === "5xx", "status 500 → 5xx");
  c.assert(t.classifyUpstreamError({ status: 400 }) === "4xx", "status 400 → 4xx");
  c.assert(t.classifyUpstreamError({ status: 403 }) === "4xx", "status 403 → 4xx");
  c.assert(t.classifyUpstreamError({ status: 429 }) === "4xx", "status 429 → 4xx (بدون retry)");
  c.assert(t.classifyUpstreamError({ status: 600 }) === "unknown", "status 600 → unknown");
  c.assert(t.classifyUpstreamError(new Error("upstream returned 500 Internal Server Error")) === "5xx", "متن 500 → 5xx");
  c.assert(t.classifyUpstreamError(new Error("HTTP 504 Gateway Timeout")) === "5xx", "متن 504 → 5xx");
  c.assert(t.classifyUpstreamError(new Error("HTTP 403 Forbidden")) === "4xx", "متن 403 → 4xx");
  c.assert(t.classifyUpstreamError(new TypeError("fetch failed")) === "network", "fetch failed → network");
  c.assert(t.classifyUpstreamError(new Error("boom")) === "unknown", "خطای ناشناخته → unknown");
  c.assert(t.classifyUpstreamError(null) === "unknown", "null → unknown");
  c.assert(t.classifyUpstreamError("رشتهٔ خالی") === "unknown", "رشتهٔ بی-الگو → unknown");

  const d = step("upstreamBackoffDelayMs", "pure");
  d.assert(t.upstreamBackoffDelayMs(0, 400) === 400, "۰→۴۰۰");
  d.assert(t.upstreamBackoffDelayMs(1, 400) === 1200, "۱→۱۲۰۰ (×۳)");
  d.assert(t.upstreamBackoffDelayMs(2, 400) === 3000, "۲→۳۰۰۰ (سقف، نه ۳۶۰۰)");
  d.assert(t.upstreamBackoffDelayMs(5, 400) === 3000, "۵→۳۰۰۰ (کف سقف)");
  d.assert(t.upstreamBackoffDelayMs(0, 100) === 100, "پایهٔ تزریقی ۱۰۰");

  const r = step("withUpstreamRetry", "pure");
  {
    const sleeps = [];
    const out = await t.withUpstreamRetry(async () => "ok", {
      sleep: (ms) => (sleeps.push(ms), Promise.resolve()),
    });
    r.assert(out.value === "ok" && out.attempts === 1 && out.retriedOn.length === 0 && out.delays.length === 0, "موفقیت نخستین تلاش");
  }
  {
    let calls = 0;
    const sleeps = [];
    const out = await t.withUpstreamRetry(async () => {
      calls++;
      if (calls < 3) throw Object.assign(new Error("upstream 502"), { status: 502 });
      return "done";
    }, { baseDelayMs: 400, sleep: (ms) => (sleeps.push(ms), Promise.resolve()) });
    r.assert(out.value === "done" && calls === 3, `دو 5xx سپس موفقیت — ۳ تلاش (گرفته: ${calls})`);
    r.assert(out.retriedOn.join() === "5xx,5xx", `retriedOn=[5xx,5xx]`);
    r.assert(sleeps.join() === "400,1200", `backoff=[400,1200] (گرفته: ${sleeps.join()})`);
  }
  {
    let calls = 0;
    let threw = null;
    try {
      await t.withUpstreamRetry(async () => {
        calls++;
        throw Object.assign(new Error("bad request"), { status: 400 });
      }, { sleep: () => Promise.resolve() });
    } catch (e) {
      threw = e;
    }
    r.assert(calls === 1 && threw?.status === 400, "4xx → بدون retry، همان خطا بالا");
  }
  {
    let calls = 0;
    let threw = null;
    try {
      await t.withUpstreamRetry(async () => {
        calls++;
        throw new TypeError("fetch failed");
      }, { sleep: () => Promise.resolve() });
    } catch (e) {
      threw = e;
    }
    r.assert(calls === 1 && threw instanceof TypeError, "network → بدون retry (عین متن آیتم: فقط 5xx)");
  }
  {
    let calls = 0;
    let threw = null;
    try {
      await t.withUpstreamRetry(async () => {
        calls++;
        throw Object.assign(new Error("gateway down"), { status: 503 });
      }, { attempts: 3, baseDelayMs: 50, sleep: () => Promise.resolve() });
    } catch (e) {
      threw = e;
    }
    r.assert(calls === 3 && threw?.status === 503, "همهٔ تلاش‌ها 5xx → خطای آخر بالا");
    r.assert(threw === undefined || calls === 3, "شمار تلاش‌ها دقیق ۳");
  }
}

// ─── ② سیم‌کشی ایستا ───
const AI_ROUTES = [
  "explain", "tutor", "asr", "tts", "word-image",
  "ai-teacher", "ai-story", "similar-question", "error-analysis", "persona-chat",
];
{
  const s = step("ai-routes-wiring", "static");
  let retrySites = 0;
  for (const name of AI_ROUTES) {
    const p = path.join(ROOT, `src/app/api/${name}/route.ts`);
    const src = readFileSync(p, "utf8");
    s.assert(src.includes("withUpstreamRetry("), `${name}: withUpstreamRetry سیم‌کشی شده`);
    s.assert(src.includes("quotaExceededMessage("), `${name}: پیام شفاف سهمیه`);
    s.assert(src.includes("quotaResetInfo()"), `${name}: محاسبهٔ بازنشانی`);
    s.assert(src.includes('"Retry-After"'), `${name}: هدر Retry-After`);
    s.assert(src.includes("quota,"), `${name}: فیلد ساختاری quota در بدنهٔ 429`);
    s.assert(src.includes("z-ai-web-dev-sdk"), `${name}: SDK دست‌نخورده`);
    retrySites += (src.match(/withUpstreamRetry\(/g) ?? []).length;
  }
  s.assert(retrySites === 12, `۱۲ محل فراخوانی upstream پوشیده شد (گرفته: ${retrySites})`);

  const g = step("refund-boundary", "static");
  const guardSrc = readFileSync(path.join(ROOT, "src/app/api/_lib/ai-guard.ts"), "utf8");
  const retrySrc = readFileSync(path.join(ROOT, "src/app/api/_lib/upstream-retry.ts"), "utf8");
  g.assert(guardSrc.includes("بند «refund سهمیه در شکست» اجرا نمی‌شود"), "مرز ⛔ refund در ai-guard ثبت شده");
  g.assert(retrySrc.includes("بند «refund سهمیه در شکست» اجرا نمی‌شود"), "مرز ⛔ refund در upstream-retry ثبت شده");
  // صفر منطق بازپرداخت در کل لایهٔ API
  let refundLogic = 0;
  for (const name of [...AI_ROUTES, "_lib/ai-guard", "_lib/upstream-retry"]) {
    const p = name.includes("_lib")
      ? path.join(ROOT, `src/app/api/${name}.ts`)
      : path.join(ROOT, `src/app/api/${name}/route.ts`);
    const src = readFileSync(p, "utf8");
    if (/refundQuota|revertQuota|giveBackQuota|\.count\s*-=\s*1/.test(src)) refundLogic++;
  }
  g.assert(refundLogic === 0, `صفر منطق refund در لایهٔ API (گرفته: ${refundLogic})`);

  const g2 = step("out-of-scope-untouched", "static");
  const hint = readFileSync(path.join(ROOT, "src/app/api/game-hint/route.ts"), "utf8");
  const gq = readFileSync(path.join(ROOT, "src/app/api/game-questions/route.ts"), "utf8");
  g2.assert(!hint.includes("consumeDailyQuota"), "game-hint: سقف روزانه ندارد — دست‌نخورده");
  g2.assert(!gq.includes("consumeDailyQuota"), "game-questions: سقف روزانه ندارد — دست‌نخورده");
  g2.assert(!hint.includes("withUpstreamRetry"), "game-hint خارج از دامنهٔ R17");
  g2.assert(!gq.includes("withUpstreamRetry"), "game-questions خارج از دامنهٔ R17");

  const g3 = step("legacy-local-helpers-gone", "static");
  for (const name of ["explain", "tutor", "asr", "tts"]) {
    const src = readFileSync(path.join(ROOT, `src/app/api/${name}/route.ts`), "utf8");
    g3.assert(!src.includes("function secondsToTehranMidnight"), `${name}: کپی محلی قدیمی حذف شد — منبع واحد shared`);
  }
}

// ─── ③ پروب زندهٔ بی-هزینه (صفر فراخوانی AI) ───
const BASE = "http://localhost:3000";
{
  const s = step("live-probes", "live");
  let healthOk = false;
  try {
    const res = await fetch(`${BASE}/api/health`, { signal: AbortSignal.timeout(15000) });
    healthOk = res.status === 200;
    s.assert(healthOk, `/api/health = 200 (گرفته: ${res.status})`);
  } catch (e) {
    s.assert(false, `/api/health در دسترس نیست: ${String(e).slice(0, 120)}`);
  }

  if (healthOk) {
    const probes = [
      { url: "/api/explain", body: {}, expect: 400, note: "بدنهٔ خالی → ۴۰۰ پیشا-سهمیه" },
      { url: "/api/tutor", body: {}, expect: 400, note: "بد پیام → ۴۰۰ پیشا-سهمیه" },
      { url: "/api/tts", body: { text: "  " }, expect: 400, note: "متن خالی → ۴۰۰ پیشا-سهمیه" },
      { url: "/api/word-image", body: { word: "bad word!@" }, expect: 400, note: "واژهٔ نامعتبر → ۴۰۰ پیشا-سهمیه" },
      { url: "/api/asr", body: {}, expect: 400, note: "بدون صدا → ۴۰۰ پیشا-سهمیه" },
    ];
    for (const p of probes) {
      try {
        const res = await fetch(`${BASE}${p.url}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(p.body),
          signal: AbortSignal.timeout(20000),
        });
        s.assert(res.status === p.expect, `${p.url} → ${p.expect} (گرفته: ${res.status}) — ${p.note}`);
      } catch (e) {
        s.assert(false, `${p.url} شکست شبکه: ${String(e).slice(0, 100)}`);
      }
    }
  } else {
    s.assert(false, "پروب‌های زنده رد شدند — سرور در دسترس نیست (صادقانه ثبت شد)");
  }
}

// ─── گزارش ───
const report = {
  step: "R17",
  title: "تجربهٔ AI در سقف/خطا — پیام شفاف سهمیه (نیمه‌شب تهران) + retry با backoff فقط برای 5xx آپ‌استریم",
  date: "2026-12-08",
  tehranDate: "1405/09/17",
  scopeNote:
    "بند «refund سهمیه در شکست» اجرا نشد — تصمیم مالک ⛔ ایستاده (هماهنگ با U1). مسیرهای game-hint/game-questions سقف روزانه ندارند و خارج از دامنهٔ آیتم‌اند.",
  honestLimits: [
    "429 زندهٔ با payload سقف اجرا نشد — نیازمند ۳۰+ فراخوانی واقعی LLM (سوخت سهمیهٔ واقعی)؛ پوشش: گزاره‌های خالص quotaResetInfo/quotaExceededMessage + سیم‌کشی ایستا در هر ۱۰ مسیر.",
    "retry واقعی روی 5xx آپ‌استریم اجرا نشد — نیازمند تزریق خرابی واقعی upstream؛ پوشش: گزاره‌های خالص withUpstreamRetry با sleep تزریقی.",
    "صفر فراخوانی واقعی AI/VLM در کل اجرا — پause فنی 429 سهمیهٔ AI پابرجا.",
  ],
  totals: { pass, fail, checks: pass + fail },
  failures,
  steps: steps.map((s) => ({ group: s.group, name: s.name, checks: s.checks, ok: s.ok })),
  status: fail === 0 ? "PASS" : "FAIL",
  evidence: "docs/qa/r17-ai-quota-report-2026-12-08.json",
};

if (existsSync(path.dirname(REPORT_PATH))) {
  writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2) + "\n");
}
console.log(`\nR17 SMOKE — PASS=${pass} FAIL=${fail} → ${report.status}`);
console.log(`report: docs/qa/r17-ai-quota-report-2026-12-08.json`);
process.exit(fail === 0 ? 0 : 1);
