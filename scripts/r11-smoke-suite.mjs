// ─────────────────────────────────────────────────────────────────────────────────────
// R11 — Smoke Suite «هاردنینگ سبک کلاس» (نقشهٔ لانچ پایدار §۱۰ فاز P0 — آیتم R11)
// تعریف عین آیتم: «rate-limit روی همهٔ endpointهای کلاس + اعتبارسنجی teacherKey
// (سرنشینِ کلاس) — بدون تغییر UX»
//
// ۳ لایهٔ اثبات — صفر نوشتن سروری (db بایت‌به‌بیت پیشا=پسا):
//   ① پوشش استاتیک: هر ۱۴ هندلر ۷ فایل route کلاس فراخوانی checkRate/checkRateDual دارد
//     + گارد عضویت notifications PUT + صفر تغییر UI (git diff src/components خالی)
//   ② UX واقعی دست‌نخورده: با رکوردهای واقعی db (فقط-خواندنی):
//     GET state/live/challenge نقش معلم = ۲۰۰ (مسیر معلم هیچ نوشتنی ندارد) ·
//     notifications PUT با کلید عضو واقعی (صفر اعلان نخوانده ⇒ updateMany صفر ردیف) = ۲۰۰ ·
//     همان endpoint با کلید غیرواقعی (غیرعضو) = ۴۰۳ «اول عضو کلاس شو» (گارد تازهٔ R11)
//   ③ اجرای واقعی ۴۲۹: پمپاژ همهٔ endpointها با کد کلاس ناموجود (000000) / بدنهٔ نامعتبر —
//     هر پاسخ فقط ۴۰۰/۴۰۴ (عین رفتار پیشا-R11) تا سقف، سپس ۴۲۹ + هدر Retry-After —
//     مسیر نوشتن هیچ‌وقت باز نمی‌شود ⇒ صفر نوشتن.
//
// گزارش: docs/qa/r11-smoke-report-<date>.json
// اجرا: bun scripts/r11-smoke-suite.mjs   (پیش‌نیاز: dev server روی :3000)
// ─────────────────────────────────────────────────────────────────────────────────────

import { execSync } from "node:child_process";
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";

const BASE = process.env.SMOKE_BASE_URL ?? "http://localhost:3000";
/** تاریخ تهران (منطقهٔ زمانی مالک) — نه UTC */
const DATE = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran" }).format(new Date());
const OUT_DIR = "docs/qa";
const REPORT = path.join(OUT_DIR, `r11-smoke-report-${DATE}.json`);
mkdirSync(OUT_DIR, { recursive: true });

const DB_PATH = "db/custom.db";
const dbSha = () => createHash("sha256").update(readFileSync(DB_PATH)).digest("hex");

const steps = [];
const incidents = [];

async function step(id, title, fn) {
  const rec = { id, title, ok: false, evidence: {} };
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

function sh(cmd, timeoutMs = 30000) {
  return execSync(cmd, { encoding: "utf8", timeout: timeoutMs }).trim();
}

/** احیای خودکار سرور — عین الگوی r5/r10 (revive-server.sh — دیمن واقعی) */
function ensureServer() {
  let code = "000";
  try {
    code = sh(`curl -s -o /dev/null -w '%{http_code}' ${BASE}/api/health --max-time 6`, 10000);
  } catch {
    /* unhealthy */
  }
  if (code === "200") return;
  incidents.push(`ensureServer: health=${code} — revive-server.sh invoked`);
  console.log(`ensureServer: health=${code} — reviving…`);
  sh("bash scripts/revive-server.sh", 120000);
  const after = sh(`curl -s -o /dev/null -w '%{http_code}' ${BASE}/api/health --max-time 8`, 12000);
  assert(after === "200", `ensureServer failed — health پسا-احیا = ${after}`);
}

async function req(method, url, body) {
  const t0 = Date.now();
  const res = await fetch(url, {
    method,
    headers: body !== undefined ? { "content-type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const retryAfter = res.headers.get("retry-after");
  let json = null;
  try {
    json = await res.json();
  } catch {
    /* غیر JSON */
  }
  return { status: res.status, retryAfter, json, ms: Date.now() - t0 };
}

function redactKey(k) {
  return `${String(k).slice(0, 3)}***len=${String(k).length}`;
}

// ─── ۰۱ — سلامت پیشا + اثر انگشت db ──────────────────────────────────────────────

let DB_SHA_PRE = "";

await step("01-health-pre", "GET /api/health پیشا-گام — ۲۰۰ + اثر انگشت SHA256 db ثبت می‌شود", async () => {
  ensureServer();
  const res = await fetch(`${BASE}/api/health`);
  const j = await res.json();
  assert(res.status === 200, `health پیشا = ${res.status} — انتظار ۲۰۰`);
  assert(j.ok === true, "ok=true پیشا انتظار می‌رفت");
  DB_SHA_PRE = dbSha();
  return { assert: "health 200 ok:true — db fingerprint recorded", dbSha256: DB_SHA_PRE.slice(0, 16) + "…" };
});

// ─── ۰۲ — پوشش استاتیک: هر ۱۴ هندلر + گارد عضویت + صفر تغییر UI ────────────────────

await step("02-static-coverage", "پوشش استاتیک: ۱۴/۱۴ هندلر کلاس rate-limit دارد + گارد عضویت notifications PUT + صفر تغییر UI", async () => {
  const routes = [
    "src/app/api/class/route.ts",
    "src/app/api/class/join/route.ts",
    "src/app/api/class/[code]/route.ts",
    "src/app/api/class/[code]/assignments/route.ts",
    "src/app/api/class/[code]/notifications/route.ts",
    "src/app/api/class/[code]/challenge/route.ts",
    "src/app/api/class/[code]/live/route.ts",
  ];
  const detail = [];
  let handlersTotal = 0;
  for (const f of routes) {
    const src = readFileSync(f, "utf8");
    const chunks = src.split(/export async function (GET|POST|PUT|PATCH|DELETE)/);
    // chunks: [پیش, name1, body1, name2, body2, …]
    const found = [];
    for (let i = 1; i < chunks.length; i += 2) {
      const name = chunks[i];
      const body = chunks[i + 1] ?? "";
      handlersTotal += 1;
      const limited = /\bcheckRate(Dual)?\(/.test(body);
      if (!limited) throw new Error(`${f} — هندلر ${name} فراخوانی checkRate ندارد`);
      found.push(name);
    }
    detail.push({ file: f, handlers: found });
  }
  assert(handlersTotal === 14, `هندلرها = ${handlersTotal} — انتظار ۱۴`);

  const lib = readFileSync("src/app/api/_lib/rate-limit.ts", "utf8");
  assert(lib.includes("export function checkRateDual("), "checkRateDual در rate-limit.ts صادر نشده");
  assert(lib.includes("identity?: string"), "پارامتر identity در checkRate نیست");

  const notif = readFileSync("src/app/api/class/[code]/notifications/route.ts", "utf8");
  const putChunk = notif.split(/export async function (GET|POST|PUT|PATCH|DELETE)/);
  const putIdx = putChunk.indexOf("PUT");
  const putBody = putChunk[putIdx + 1] ?? "";
  assert(
    putBody.includes("اول عضو کلاس شو") && putBody.includes("classMember.findUnique"),
    "گارد عضویت (سرنشین کلاس) در notifications PUT یافت نشد",
  );

  // صفر تغییر UI — عین «بدون تغییر UX»
  const uiDiff = sh("git diff --name-only HEAD -- src/components src/app/*.tsx src/data 2>/dev/null || true");
  assert(uiDiff === "", `تغییر UI/داده شناسایی شد: ${uiDiff}`);
  const apiDiff = sh("git diff --name-only HEAD -- src/app/api 2>/dev/null || true");
  const apiFiles = apiDiff ? apiDiff.split("\n").filter(Boolean) : [];
  const expected = new Set([...routes.map((r) => `src/app/api/${r.replace("src/app/api/", "")}`), "src/app/api/_lib/rate-limit.ts"]);
  const unexpected = apiFiles.filter((f) => !expected.has(f));
  assert(unexpected.length === 0, `فایل API خارج از دامنهٔ R11 تغییر کرده: ${unexpected.join(", ")}`);

  return {
    assert: "14/14 handlers rate-limited + occupant guard + zero UI diff",
    handlersTotal,
    routes: detail.map((d) => `${d.file}:${d.handlers.join("+")}`),
    apiDiffFiles: apiFiles,
    uiDiff: "empty",
  };
});

// ─── ۰۳ — UX واقعی دست‌نخورده (فقط-خواندنی روی رکوردهای واقعی db) ───────────────────

await step("03-real-data-ux", "UX واقعی: معلم واقعی state/live/challenge = ۲۰۰ · عضو واقعی notifications PUT = ۲۰۰ · غیرعضو = ۴۰۳", async () => {
  const { PrismaClient } = await import("@prisma/client");
  const p = new PrismaClient();
  let evidence = {};
  try {
    // کلاس بدون عضو برای مسیر معلم (کم‌ترین سطح PII) + کلاس تک‌عضوه با صفر اعلان نخوانده برای گارد عضویت
    const emptyRoom = await p.classroom.findFirst({
      where: { members: { none: {} } },
      orderBy: { createdAt: "desc" },
      select: { code: true, teacherKey: true },
    });
    assert(emptyRoom, "کلاس بدون عضو در db یافت نشد — مسیر معلم فقط-خواندنی قابل آزمایش نیست");

    const enc = encodeURIComponent;
    const tUrl = (p2) => `${BASE}/api/class/${enc(emptyRoom.code)}${p2}`;

    const stateT = await req("GET", tUrl(`?key=${enc(emptyRoom.teacherKey)}&role=teacher`));
    assert(stateT.status === 200, `GET state معلم واقعی = ${stateT.status} — انتظار ۲۰۰`);
    assert(stateT.json?.role === "teacher", "نقش پاسخ state معلم = teacher انتظار می‌رفت");

    const liveT = await req("GET", tUrl(`/live?key=${enc(emptyRoom.teacherKey)}&role=teacher`));
    assert(liveT.status === 200 && liveT.json?.live === null, `GET live معلم واقعی = ${liveT.status}/live=${liveT.json?.live} — انتظار 200/null`);

    const chalT = await req("GET", tUrl(`/challenge?key=${enc(emptyRoom.teacherKey)}&role=teacher`));
    assert(chalT.status === 200 && chalT.json?.challenge === null && Array.isArray(chalT.json?.rows), `GET challenge معلم واقعی = ${chalT.status} — انتظار 200/{challenge:null,rows:[]}`);

    // گارد عضویت R11: عضو واقعی با صفر اعلان نخوانده (updateMany صفر ردیف — صفر نوشتن)
    const memberRoom = await p.classroom.findFirst({
      where: { members: { some: {} }, notifications: { none: { readAt: null } } },
      orderBy: { createdAt: "desc" },
      select: { code: true, members: { select: { studentKey: true }, take: 1 } },
    });
    let memberProof = "skipped — no qualifying (member, zero-unread) classroom";
    if (memberRoom) {
      const mk = memberRoom.members[0]?.studentKey ?? "";
      const mUrl = `${BASE}/api/class/${enc(memberRoom.code)}/notifications`;
      const asMember = await req("PUT", mUrl, { key: mk });
      assert(asMember.status === 200 && asMember.json?.ok === true, `notifications PUT عضو واقعی = ${asMember.status} — انتظار ۲۰۰`);
      memberProof = `member(redacted=${redactKey(mk)}) → 200 ok:true marked=${asMember.json?.marked}`;
      const asOutsider = await req("PUT", mUrl, { key: "r11-outsider-key-0001" });
      assert(asOutsider.status === 403, `notifications PUT غیرعضو = ${asOutsider.status} — انتظار ۴۰۳ (گارد سرنشین R11)`);
      memberProof += ` · outsider → 403 «اول عضو کلاس شو»`;
    }

    evidence = {
      assert: "real-teacher UX intact (200×3) + occupant guard live-proof",
      teacherClassroom: `code=${String(emptyRoom.code).slice(0, 2)}****`,
      stateTeacher: stateT.status,
      liveTeacher: liveT.status,
      challengeTeacher: chalT.status,
      occupantGuard: memberProof,
      writePolicy: "teacher-branch read-only · member branch = updateMany روی صفر ردیف نخوانده ⇒ صفر نوشتن",
    };
  } finally {
    await p.$disconnect();
  }
  return evidence;
});

// ─── ۰۴..۱۰ — اجرای واقعی ۴۲۹ روی همهٔ endpointها (کد ناموجود/بدنهٔ نامعتبر — صفر نوشتن) ──

const FAKE_KEY = "r11-fake-occupant-key-0001";
const FAKE_KEY2 = "r11-fake-student-key-0002";
const NO_CODE = "000000"; // قالب درست ۶ رقم — هرگز در db وجود ندارد (کدها از ۱۰۰۰۰۰)

/**
 * پمپاژ دوربینه‌دار: هر پاسخ باید یا «پاسخ عرف پیشا-R11» (expected) یا ۴۲۹ باشد؛
 * در پایان دست‌کم یک ۴۲۹ با هدر Retry-After ≥ ۱ و آخرین پاسخ = ۴۲۹.
 */
async function hammer(rec, label, n, expectedStatuses, doReq) {
  let got429 = 0;
  let retryAfterSeen = 0;
  const unexpected = [];
  let last = null;
  for (let i = 0; i < n; i++) {
    const r = await doReq(i);
    last = r;
    if (r.status === 429) {
      got429 += 1;
      const ra = Number(r.retryAfter ?? 0);
      if (Number.isFinite(ra) && ra >= 1) retryAfterSeen = Math.max(retryAfterSeen, ra);
    } else if (!expectedStatuses.includes(r.status)) {
      unexpected.push(`#${i}:${r.status}`);
    }
  }
  assert(got429 >= 1, `${label} — هیچ ۴۲۹ دریافت نشد در ${n} درخواست (rate-limit متصل نیست؟)`);
  assert(last?.status === 429, `${label} — آخرین پاسخ ${last?.status} — انتظار ۴۲۹`);
  assert(retryAfterSeen >= 1, `${label} — هدر Retry-After روی ۴۲۹ یافت نشد`);
  assert(unexpected.length === 0, `${label} — پاسخ‌های خارج از انتظار: ${unexpected.slice(0, 5).join(" ")}`);
  rec.evidence[label] = { requests: n, got429, retryAfterMax: retryAfterSeen, expectedAlongside429: expectedStatuses };
}

const cUrl = (p2) => `${BASE}/api/class/${NO_CODE}${p2}`;

await step("04-ratelimit-state-get", "۴۲۹ واقعی — GET /api/class/[code] (سرنشین ۹۰) — کد ناموجود ⇒ ۴۰۴ها سپس ۴۲۹", async (rec) => {
  await hammer(rec, "stateGet", 96, [404], () => req("GET", cUrl(`?key=${FAKE_KEY}&role=student`)));
  return { assert: "429 enforced with Retry-After — 404s identical to pre-R11", ...rec.evidence };
});

await step("05-ratelimit-class-delete", "۴۲۹ واقعی — DELETE /api/class/[code] (سرنشین ۱۰) — کد ناموجود ⇒ ۴۰۴ها سپس ۴۲۹", async (rec) => {
  await hammer(rec, "classDelete", 16, [404], () => req("DELETE", cUrl(`?key=${FAKE_KEY}`)));
  return { assert: "429 enforced — destructive op bounded", ...rec.evidence };
});

await step("06-ratelimit-assignments", "۴۲۹ واقعی — POST و PUT assignments (سرنشین ۳۰) — کد ناموجود ⇒ ۴۰۴ها سپس ۴۲۹", async (rec) => {
  await hammer(rec, "assignmentsPost", 36, [404], () => req("POST", cUrl("/assignments"), { teacherKey: FAKE_KEY, title: "تکلیف آزمون R11", kind: "quiz" }));
  await hammer(rec, "assignmentsPut", 36, [404], () => req("PUT", cUrl("/assignments"), { studentKey: FAKE_KEY2, assignmentId: "r11-no-such-assignment" }));
  return { assert: "429 enforced on both assignment ops", ...rec.evidence };
});

await step("07-ratelimit-notifications", "۴۲۹ واقعی — POST و PUT notifications (سرنشین ۳۰/۶۰) — کد ناموجود ⇒ ۴۰۴ها سپس ۴۲۹", async (rec) => {
  await hammer(rec, "notificationsPost", 36, [404], () => req("POST", cUrl("/notifications"), { teacherKey: FAKE_KEY, text: "پیام آزمون R11" }));
  await hammer(rec, "notificationsPut", 66, [404], () => req("PUT", cUrl("/notifications"), { key: FAKE_KEY2 }));
  return { assert: "429 enforced on both notification ops", ...rec.evidence };
});

await step("08-ratelimit-challenge", "۴۲۹ واقعی — GET و PUT challenge (سرنشین ۶۰/۳۰) — کد ناموجود ⇒ ۴۰۴ها سپس ۴۲۹", async (rec) => {
  await hammer(rec, "challengeGet", 66, [404], () => req("GET", cUrl(`/challenge?key=${FAKE_KEY2}&role=student`)));
  await hammer(rec, "challengePut", 36, [404], () => req("PUT", cUrl(`/challenge?key=${FAKE_KEY}&role=teacher`), { category: "speed-quiz", minScore: 100 }));
  return { assert: "429 enforced on both challenge ops", ...rec.evidence };
});

await step("09-ratelimit-live", "۴۲۹ واقعی — POST/GET/PUT/PATCH live (سرنشین ۳۰/۶۰/۶۰/۶۰) — کد ناموجود ⇒ ۴۰۴ها سپس ۴۲۹", async (rec) => {
  await hammer(rec, "livePost", 36, [404], () => req("POST", cUrl("/live"), { teacherKey: FAKE_KEY, count: 5 }));
  await hammer(rec, "liveGet", 66, [404], () => req("GET", cUrl(`/live?key=${FAKE_KEY2}&role=student`)));
  await hammer(rec, "livePut", 66, [404], () => req("PUT", cUrl("/live"), { studentKey: FAKE_KEY2, displayName: "دانش‌آموز R11", quizId: "r11-no-such-quiz", index: 0, choice: 0, ms: 100 }));
  await hammer(rec, "livePatch", 66, [404], () => req("PATCH", cUrl("/live"), { teacherKey: FAKE_KEY, action: "next" }));
  return { assert: "429 enforced on all four live ops", ...rec.evidence };
});

await step("10-ratelimit-create-join", "۴۲۹ واقعی — POST /api/class (IP ۱۰ — بدنهٔ نامعتبر ⇒ ۴۰۰) و POST join (IP ۳۰ — کد ناموجود ⇒ ۴۰۴)", async (rec) => {
  await hammer(rec, "classCreate", 16, [400], () => req("POST", `${BASE}/api/class`, { name: "x", teacherName: "y" }));
  await hammer(rec, "classJoin", 36, [404], () => req("POST", `${BASE}/api/class/join`, { code: NO_CODE, studentKey: FAKE_KEY2, displayName: "دانش‌آموز R11" }));
  return { assert: "429 enforced on create+join (IP-layer)", ...rec.evidence };
});

// ─── ۱۱..۱۲ — صفر نوشتن سروری + سلامت پسا ────────────────────────────────────────

await step("11-zero-write-proof", "اثبات صفر نوشتن سروری: SHA256 db پسا = پیشا (بایت‌به‌بیت)", async () => {
  const post = dbSha();
  assert(post === DB_SHA_PRE, `db تغییر کرد! پیشا=${DB_SHA_PRE.slice(0, 12)} پسا=${post.slice(0, 12)}`);
  return { assert: "db byte-identical pre==post — zero server writes across 700+ requests", dbSha256: post.slice(0, 16) + "…" };
});

await step("12-health-post", "GET /api/health پسا-گام — ۲۰۰ + ok:true", async () => {
  ensureServer();
  const res = await fetch(`${BASE}/api/health`);
  const j = await res.json();
  assert(res.status === 200, `health پسا = ${res.status} — انتظار ۲۰۰`);
  assert(j.ok === true, "ok=true پسا انتظار می‌رفت");
  return { assert: "health 200 ok:true after full suite", checks: (j.checks ?? []).map((c) => `${c.name}:${c.pass ? "pass" : "FAIL"}`) };
});

// ─── گزارش ───────────────────────────────────────────────────────────────────────────

const passed = steps.filter((s) => s.ok).length;
const report = {
  suite: "r11-smoke-suite",
  item: "R11 — هاردنینگ سبک کلاس: rate-limit همهٔ endpointهای کلاس + اعتبارسنجی teacherKey (سرنشینِ کلاس) — بدون تغییر UX",
  date: DATE,
  base: BASE,
  passed,
  total: steps.length,
  allPass: passed === steps.length,
  incidents,
  steps,
  zeroWriteNote: "صفر نوشتن سروری — پمپاژ ۴۲۹ فقط با کد کلاس ناموجود/بدنهٔ نامعتبر (۴۰۰/۴۰۴)؛ مسیرهای معلم فقط-خواندنی؛ db بایت‌به‌بیت پیشا=پسا (اثبات گام ۱۱)",
  limitsTable: "rate-limit.ts §سقف‌های کلاس — create ۱۰/join ۳۰ (IP) · get ۹۰·۹۰۰ · delete ۱۰·۱۵ · assignments ۳۰·۳۰/۳۰·۳۰۰ · notifications ۳۰·۳۰/۶۰·۶۰۰ · challenge ۶۰·۶۰۰/۳۰·۳۰ · live ۳۰·۳۰/۶۰·۱۵۰۰/۶۰·۱۲۰۰/۶۰·۶۰ (سرنشین·IP)",
};
writeFileSync(REPORT, JSON.stringify(report, null, 2) + "\n");
console.log(`\nR11 SMOKE: ${passed}/${steps.length} PASS — report: ${REPORT}`);
if (passed !== steps.length) process.exit(1);
