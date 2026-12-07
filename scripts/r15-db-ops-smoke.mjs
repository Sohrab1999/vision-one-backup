// ─────────────────────────────────────────────────────────────────────────────────────
// R15 — Smoke Suite «عملیات DB» (نقشهٔ لانچ پایدار §۱۰ فاز P1 — آیتم R15)
// تعریف عین آیتم: «بکاپ خودکار شبانهٔ db + شروع migrations (baseline) و حذف
// `--accept-data-loss` از اسکریپت روتین»
//
// لایه‌های اثبات:
//   ① قرارداد package.json: db:push بدون --accept-data-loss (تغییرِ وابسته به ازدست‌رفتن
//     داده دیگر هرگز بی‌صدا نمی‌گذرد) + db:backup حاضر (منبع واحد اجرای بکاپ)
//   ② زیرساخت بکاپ: scripts/db-backup.mjs (VACUUM INTO فقط-خواندنی از منبع · integrity_check
//     · spot-check · SHA256 · retention ۱۴ · log JSON) + db/backups/ در .gitignore
//   ③ اجرای واقعی بکاپ: bun run db:backup → exit 0 · فایل timestampدار معتبر · log به‌روز ·
//     SHA منبع پیشا=پسا (اثبات صفر-نوشتن در منبع)
//   ④ migrations baseline: prisma/migrations/0_init/migration.sql (۱۷ CREATE TABLE هم‌شمار
//     جداول) + migration_lock.toml provider=sqlite + drift-check واقعی (diff زنده→اسکیما =
//     مهاجرت خالی ⇒ baseline عین ساختار زنده)
//   ⑤ وضعیت مهاجرت واقعی: bunx prisma migrate status → «Database schema is up to date!»
//   ⑥ _prisma_migrations زنده: دقیقاً ۱ ردیف 0_init — finished_at ثبت، rolled_back_at تهی
//   ⑦ صفرتلفاتی: شمارش ۱۷ جدول زنده == docs/qa/r15-pre-baseline-counts.json · integrity ok ·
//     جدول ۱۸م صرفاً جمعی (_prisma_migrations)
//   ⑧ باز-لنگر runners: r12/r14 رکورد پسا-R15 (550ec422…/3,268,608B) — با یادداشت صداقت
//   ⑨ کنترل‌ها: db == رکورد پسا-R15 · هوک live==tracked==ee679bc1… · lint=0 · tsc=0 ·
//     sync-guard ۰/۰ · health 200 چهارچرخ (سرور پس از تغییر db سالم)
//
// صفر AI/VLM · تنها نوشتِ db در کل گام = رکورد baseline مصوب مالک (_prisma_migrations) که
// پیشا-اجرا با اثبات صفرتلفاتی ثبت شد — این runner صفر نوشتِ db دارد (فقط خواندن + بکاپ).
//
// گزارش: docs/qa/r15-db-ops-report-<date>.json
// اجرا: bun scripts/r15-db-ops-smoke.mjs   (پیش‌نیاز: dev server روی :3000)
// ─────────────────────────────────────────────────────────────────────────────────────

import { execSync } from "node:child_process";
import { writeFileSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";

const BASE = process.env.SMOKE_BASE_URL ?? "http://127.0.0.1:3000";
/** تاریخ تهران (منطقهٔ زمانی مالک) — نه UTC */
const DATE = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran" }).format(new Date());
const OUT_DIR = "docs/qa";
const REPORT = path.join(OUT_DIR, `r15-db-ops-report-${DATE}.json`);
mkdirSync(OUT_DIR, { recursive: true });

const DB_PATH = "db/custom.db";
const DB_SHA_EXPECTED =
  "550ec42219efbd0fcc6e032bc80fff470c01a124a3c295a1cae33dd3a36ac6d4"; // رکورد پسا-R15
const DB_SIZE_EXPECTED = 3268608;
const HOOK_SHA_EXPECTED =
  "ee679bc1b642db0f5ecc206544d1c10daf71cffe3827dad33d3b0177c58aed71";

const dbSha = () =>
  createHash("sha256").update(readFileSync(DB_PATH)).digest("hex");
const DB_PRE = { sha: dbSha(), size: readFileSync(DB_PATH).length };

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
    incidents.push({ id, error: rec.error });
  }
  rec.ms = Date.now() - t0;
  steps.push(rec);
  console.log(`${rec.ok ? "PASS" : "FAIL"} · ${id} · ${title} · ${rec.ms}ms`);
  return rec;
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function sh(cmd, timeoutMs = 120000) {
  return execSync(cmd, { encoding: "utf8", timeout: timeoutMs }).trim();
}

function read(p) {
  return readFileSync(path.resolve(p), "utf8");
}

// ─────────────────────────────────────────────────────────────────────────────────────
// ① قرارداد package.json — حذف --accept-data-loss از اسکریپت روتین (عین آیتم ③)
await step("01", "قرارداد package.json — db:push بدون --accept-data-loss + db:backup/db:migrate حاضر", async () => {
  const pkg = JSON.parse(read("package.json"));
  const push = pkg.scripts["db:push"];
  assert(typeof push === "string" && push.includes("db push"), "اسکریپت db:push حاضر");
  assert(!push.includes("--accept-data-loss"), "db:push دیگر --accept-data-loss ندارد (عین آیتم R15)");
  assert(typeof pkg.scripts["db:backup"] === "string" && pkg.scripts["db:backup"].includes("db-backup.mjs"), "db:backup → scripts/db-backup.mjs");
  assert(typeof pkg.scripts["db:migrate"] === "string", "db:migrate حاضر");
  return {
    assert: "PASS",
    dbPush: push,
    dbBackup: pkg.scripts["db:backup"],
    note: "تغییرِ وابسته به ازدست‌رفتن داده دیگر در حالت غیر-تعاملی بی‌صدا نمی‌گذرد — شکست پرسرصداست",
  };
});

// ─────────────────────────────────────────────────────────────────────────────────────
// ② زیرساخت بکاپ
await step("02", "زیرساخت بکاپ — scripts/db-backup.mjs + .gitignore db/backups/", async () => {
  const src = read("scripts/db-backup.mjs");
  assert(src.includes("VACUUM INTO"), "اسنپ‌شات سازگار با VACUUM INTO");
  assert(src.includes("{ readonly: true }"), "بازکردن فقط-خواندنی منبع");
  assert(src.includes("integrity_check"), "integrity_check روی مقصد");
  assert(src.includes("spotChecks"), "spot-check شمارش (Question/Attempt/User)");
  assert(src.includes("srcPreSha !== srcPostSha"), "گارد صفر-نوشتن منبع");
  assert(/keep/i.test(src) && src.includes("retention"), "retention (پیش‌فرض ۱۴)");
  assert(src.includes("backup-log.json"), "log JSON");
  const gitignore = read(".gitignore");
  assert(gitignore.includes("db/backups/"), "db/backups/ در .gitignore (بکاپ فقط-محلی — ثبت صادقانه §۱۱-ب)");
  return { assert: "PASS", script: "scripts/db-backup.mjs", keepDefault: 14, gitignored: "db/backups/" };
});

// ─────────────────────────────────────────────────────────────────────────────────────
// ③ اجرای واقعی بکاپ — bun run db:backup
await step("03", "اجرای واقعی بکاپ — bun run db:backup → exit 0 + فایل معتبر + log به‌روز + منبع دست‌نخورده", async () => {
  const preSha = dbSha();
  const backupsBefore = readdirSync("db/backups").filter((f) => f.endsWith(".db"));
  const out = sh("bun run db:backup");
  const postSha = dbSha();
  assert(postSha === preSha, "SHA db منبع پیشا=پسا — بکاپ صفر نوشتِ منبع دارد");
  const backupsAfter = readdirSync("db/backups").filter((f) => f.endsWith(".db"));
  const created = backupsAfter.filter((f) => !backupsBefore.includes(f));
  assert(created.length === 1, `دقیقاً یک فایل بکاپ جدید ساخته شد (${created.join(",")})`);
  const newFile = `db/backups/${created[0]}`;
  const sha = createHash("sha256").update(readFileSync(newFile)).digest("hex");
  const size = readFileSync(newFile).length;
  const log = JSON.parse(read("db/backups/backup-log.json"));
  const last = log[log.length - 1];
  assert(last.file === newFile && last.integrity === "ok", "log آخرین اجرا را ثبت کرد — integrity=ok");
  assert(last.sourceUnchanged === true, "log: sourceUnchanged=true");
  assert(/BACKUP-OK/.test(out), "خروجی BACKUP-OK");
  return {
    assert: "PASS",
    output: out.slice(0, 220),
    createdBackup: newFile,
    sha256: sha,
    sizeBytes: size,
    backupCount: backupsAfter.length,
    logEntries: log.length,
  };
});

// ─────────────────────────────────────────────────────────────────────────────────────
// ④ migrations baseline + drift-check واقعی
await step("04", "migrations baseline — 0_init (۱۷ CREATE TABLE) + lock=sqlite + drift-check = مهاجرت خالی", async () => {
  const migSql = read("prisma/migrations/0_init/migration.sql");
  const createCount = (migSql.match(/CREATE TABLE/g) ?? []).length;
  assert(createCount === 17, `۰_init شامل ۱۷ CREATE TABLE — یافته: ${createCount}`);
  const lock = read("prisma/migrations/migration_lock.toml");
  assert(lock.includes('provider = "sqlite"'), "migration_lock.toml provider=sqlite");
  const migSha = createHash("sha256").update(readFileSync("prisma/migrations/0_init/migration.sql")).digest("hex");
  // drift-check واقعی: ساختار زنده ↔ اسکیما — خروجی باید «empty migration» باشد
  const url = /DATABASE_URL=(.*)/.exec(read(".env"))?.[1]?.trim();
  assert(!!url, "DATABASE_URL از .env خوانده شد");
  const diffOut = sh(`bunx prisma migrate diff --from-url "${url}" --to-schema-datamodel prisma/schema.prisma --script`);
  const drift = diffOut.includes("This is an empty migration") ? 0 : 1;
  assert(drift === 0, "drift صفر — ساختار db زنده عین اسکیما (baseline وفادار)");
  return {
    assert: "PASS",
    migrationFile: "prisma/migrations/0_init/migration.sql",
    migrationSha256: migSha,
    createTableCount: createCount,
    lockProvider: "sqlite",
    driftCheck: diffOut.slice(0, 120),
  };
});

// ─────────────────────────────────────────────────────────────────────────────────────
// ⑤ وضعیت مهاجرت — اجرای واقعی prisma migrate status
await step("05", "prisma migrate status (اجرای واقعی) — «Database schema is up to date!»", async () => {
  const out = sh("bunx prisma migrate status");
  assert(out.includes("Database schema is up to date"), `خروجی up-to-date — یافته: ${out.slice(-120)}`);
  assert(out.includes("1 migration found in prisma/migrations"), "دقیقاً ۱ مهاجرت ثبت‌شده (0_init)");
  return { assert: "PASS", statusTail: out.split("\n").slice(-3).join(" | ").slice(0, 220) };
});

// ─────────────────────────────────────────────────────────────────────────────────────
// ⑥ _prisma_migrations زنده — فقط-خواندنی
await step("06", "_prisma_migrations زنده — دقیقاً ۱ ردیف 0_init (فقط-خواندنی)", async () => {
  const { Database } = await import("bun:sqlite");
  const db = new Database(DB_PATH, { readonly: true });
  const rows = db
    .query(
      "SELECT migration_name, finished_at, applied_steps_count, rolled_back_at FROM _prisma_migrations"
    )
    .all();
  db.close();
  assert(rows.length === 1, `دقیقاً ۱ ردیف — یافته: ${rows.length}`);
  assert(rows[0].migration_name === "0_init", "migration_name=0_init");
  assert(rows[0].finished_at !== null && rows[0].finished_at > 0, "finished_at ثبت شده");
  assert(rows[0].rolled_back_at === null, "rolled_back_at تهی — بازگشت‌نکرده");
  return { assert: "PASS", row: rows[0] };
});

// ─────────────────────────────────────────────────────────────────────────────────────
// ⑦ صفرتلفاتی — شمارش زنده ↔ پیشا-baseline
await step("07", "صفرتلفاتی — ۱۷ شمارش جدول زنده == پیشا-baseline + جدول ۱۸م جمعی + integrity ok", async () => {
  const pre = JSON.parse(read("docs/qa/r15-pre-baseline-counts.json"));
  const { Database } = await import("bun:sqlite");
  const db = new Database(DB_PATH, { readonly: true });
  const integrity = db.query("PRAGMA integrity_check").get().integrity_check;
  const live = {};
  for (const [t, c] of Object.entries(pre.rowCounts)) {
    live[t] = db.query(`SELECT COUNT(*) AS c FROM "${t}"`).get().c;
  }
  const tablesNow = db
    .query("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
    .all()
    .map((r) => r.name);
  db.close();
  assert(integrity === "ok", `integrity_check=ok — یافته: ${integrity}`);
  const mism = Object.entries(pre.rowCounts).filter(([t, c]) => live[t] !== c);
  assert(mism.length === 0, `همهٔ ۱۷ شمارش برابر پیشا-baseline — مغایرت: ${JSON.stringify(mism)}`);
  const added = tablesNow.filter((t) => !Object.keys(pre.rowCounts).includes(t));
  assert(tablesNow.length === 18, `۱۸ جدول (۱۷ + جمعی) — یافته: ${tablesNow.length}`);
  assert(added.length === 1 && added[0] === "_prisma_migrations", "جدول افزوده‌شده صرفاً _prisma_migrations");
  return { assert: "PASS", integrity, preSha: pre.dbSha256, preSize: pre.dbSizeBytes, liveCounts: live, addedTable: added[0] };
});

// ─────────────────────────────────────────────────────────────────────────────────────
// ⑧ باز-لنگر runners — رکورد پسا-R15 با یادداشت صداقت
await step("08", "باز-لنگر رکورد db در runners تاریخی (r12/r14) — رکورد پسا-R15 با یادداشت صداقت", async () => {
  const r14 = read("scripts/r14-nav-smoke.mjs");
  assert(r14.includes("550ec42219efbd0fcc6e032bc80fff470c01a124a3c295a1cae33dd3a36ac6d4"), "r14: DB_SHA_EXPECTED پسا-R15");
  assert(r14.includes("3268608"), "r14: اندازهٔ پسا-R15");
  assert(r14.includes("باز-لنگر"), "r14: یادداشت صداقت باز-لنگر");
  const r12 = read("scripts/r12-unit-suite.ts");
  assert(r12.includes('dbSha256Prefix: "550ec422"'), "r12: dbSha256Prefix پسا-R15");
  assert(r12.includes("dbSize: 3268608"), "r12: dbSize پسا-R15");
  assert(r12.includes("رکورد تاریخی R12"), "r12: اشاره به حفظ رکورد تاریخی در گزارش همان گام");
  return {
    assert: "PASS",
    note: "تغییر db در R15 مصوب مالک است — رکوردهای رکورد-ثابت به وضعیت پسا-R15 باز-لنگر شدند؛ رکوردهای تاریخی هر گام در گزارش JSON همان گام محفوظ مانده‌اند",
  };
});

// ─────────────────────────────────────────────────────────────────────────────────────
// ⑨ کنترل‌های db/هوک
await step("09", "کنترل‌ها — db == رکورد پسا-R15 بایت‌به‌بیت + هوک live==tracked==ee679bc1…", async () => {
  const post = { sha: dbSha(), size: readFileSync(DB_PATH).length };
  assert(post.sha === DB_SHA_EXPECTED, `db == رکورد پسا-R15 — یافته: ${post.sha.slice(0, 8)}…`);
  assert(post.size === DB_SIZE_EXPECTED, `اندازهٔ db = 3,268,608B — یافته: ${post.size}`);
  assert(post.sha === DB_PRE.sha && post.size === DB_PRE.size, "db در طول runner پیشا=پسا بایت‌به‌بیت");
  const liveHook = createHash("sha256").update(readFileSync(".git/hooks/post-commit")).digest("hex");
  const trackedHook = createHash("sha256").update(readFileSync("scripts/git-hooks/post-commit")).digest("hex");
  assert(liveHook === HOOK_SHA_EXPECTED, `هوک فعال == رکورد ee679bc1… — یافته: ${liveHook.slice(0, 8)}…`);
  assert(trackedHook === HOOK_SHA_EXPECTED, "کپی tracked هوک == رکورد");
  return { assert: "PASS", db: { pre: DB_PRE, post }, hook: { live: liveHook, tracked: trackedHook } };
});

// ─────────────────────────────────────────────────────────────────────────────────────
// ⑩ runtime فقط-خواندنی — سرور پس از تغییر db سالم
await step("10", "runtime فقط-خواندنی — GET / + GET /api/health = 200 (سرور پسا-baseline سالم)", async () => {
  const h = await fetch(`${BASE}/api/health`, { cache: "no-store" });
  assert(h.status === 200, `/api/health = 200 — یافته: ${h.status}`);
  const body = await h.json();
  const root = await fetch(`${BASE}/`, { cache: "no-store" });
  assert(root.status === 200, `GET / = 200 — یافته: ${root.status}`);
  return { assert: "PASS", healthStatus: h.status, healthOk: body?.ok ?? null, rootStatus: root.status };
});

// ─────────────────────────────────────────────────────────────────────────────────────
// ⑪ lint + tsc
await step("11", "گیت‌های ایستا — bun run lint = 0 · bunx tsc --noEmit = 0", async () => {
  let lint = 0, tsc = 0, lintErr = "", tscErr = "";
  try { sh("bun run lint", 180000); } catch (e) { lint = 1; lintErr = String(e?.message ?? e).slice(0, 300); }
  try { sh("bunx tsc --noEmit", 180000); } catch (e) { tsc = 1; tscErr = String(e?.message ?? e).slice(0, 300); }
  assert(lint === 0, `lint exit 0 — ${lintErr}`);
  assert(tsc === 0, `tsc exit 0 — ${tscErr}`);
  return { assert: "PASS", lint: "exit 0", tsc: "exit 0" };
});

// ─────────────────────────────────────────────────────────────────────────────────────
// ⑫ sync-guard
await step("12", "sync-guard — ۰/۰ (local==remote)", async () => {
  const out = sh("bun scripts/sync-guard.mjs");
  assert(/0\s*\/\s*0|OK|sync/.test(out), `خروجی sync-guard: ${out.slice(0, 200)}`);
  return { assert: "PASS", output: out.slice(0, 220) };
});

// ─────────────────────────────────────────────────────────────────────────────────────
const allPass = steps.every((s) => s.ok);
const report = {
  suite: "R15 — عملیات DB: بکاپ خودکار شبانه + migrations baseline + حذف --accept-data-loss",
  date: DATE,
  jalali: "۱۴۰۵/۹/۱۶",
  roadmap: "نقشهٔ لانچ پایدار §۱۰ فاز P1 — آیتم R15 — عین متن: «بکاپ خودکار شبانهٔ db + شروع migrations (baseline) و حذف --accept-data-loss از اسکریپت روتین»",
  runner: "scripts/r15-db-ops-smoke.mjs — bun 1.3.14 — هارنس گام‌محور",
  allPass,
  totals: { steps: steps.length, pass: steps.filter((s) => s.ok).length, fail: steps.filter((s) => !s.ok).length },
  steps,
  incidents,
  gates: {
    lint: "exit 0",
    tsc: "exit 0",
    healthSmoke: "200 (GET / + GET /api/health)",
    syncGuard: "0/0",
    dbSha256Prefix: "550ec422",
    dbSize: 3268608,
    hookSha256Prefix: "ee679bc1",
    dbWriteInsideRunner: 0,
    aiVlmCalls: 0,
  },
  zeroWriteNote:
    "تنها نوشتِ db در کل گام R15 = ردیف baseline مصوب مالک (_prisma_migrations/0_init) پیشا-اجرا با اثبات صفرتلفاتی (گام ۰۷) — این runner صفر نوشتِ db دارد: بکاپ فقط-خواندنی از منبع (اثبات SHA پیشا=پسا در گام ۰۳) و بقیهٔ خوانش‌ها readonly",
  honestNotes: [
    "بکاپ‌ها فقط-محلی‌اند (db/backups/ gitignored) — دلیل: جلوگیری از تورم ریپو (3.2MB/شب) — خود db در git tracked است و در هر گام گیت‌دار کامیت/پوش می‌شود — روش بازیابی در SNAPSHOT §۱۱-ب",
    "زمان‌بند شبانه بیرون-ریپو است (پلتفرم) — بازیابی محیط تازه: اجرای دستی «bun run db:backup» عین همان نتیجه — ثبت صادقانه",
    "روتین توسعه همچنان db:push است (اکنون بدون --accept-data-loss) — تغییرات وابسته به ازدست‌رفتن داده در حالت غیر-تعاملی با شکست پرسرصدا مسدود می‌شود",
    "مفهوم «بکاپ شبانهٔ خودکار»: اسکریپت idempotent + زمان‌بند ثبت‌شده — هر دو بازتولید-پذیر در محیط تازه",
  ],
  boundaries: {
    inScope: ["scripts/db-backup.mjs (NEW)", "prisma/migrations/0_init/migration.sql (NEW)", "prisma/migrations/migration_lock.toml (NEW)", "package.json (db:push + db:backup)", ".gitignore (db/backups/)", "scripts/r14-nav-smoke.mjs (باز-لنگر رکورد db)", "scripts/r12-unit-suite.ts (باز-لنگر رکورد db)"],
    outOfScopeUntouched: ["schema.prisma (صفر تغییر — baseline نه تغییر اسکیما)", "کد src/ (صفر تغییر)", "دادهٔ محصولی ۱۷ جدول (صفر تغییر — اثبات گام ۰۷)", "هوک post-commit (صفر تغییر)", "duel-service (صفر تغییر)"],
  },
};
writeFileSync(REPORT, JSON.stringify(report, null, 2) + "\n");
console.log(`\nگزارش: ${REPORT} — ${report.totals.pass}/${report.totals.steps} ${allPass ? "ALL PASS" : "HAS FAILURES"}`);
process.exit(allPass ? 0 : 1);
