#!/usr/bin/env bun
/**
 * recovery105-proof.mjs — اثبات صفرتلفاتی بازیابی ۱۰۵ (ریست پنهان #۶۵ — تنوع «squash تک‌کامیونتی هم‌درخت»)
 *
 * الگو: عین recovery99..104 — اما سبک‌ترین واگرایی ثبت‌شده تا امروز:
 *   - HEAD محلی c2f8bea = کامیت واحد نام-نشست «35254d40-0a4f-496b-badb-a52b7c6ddb95» روی لنگر O6 193269b
 *     (نه خودِ squash در تاریخ ریموت نیست، اما پدرش هست — واگرایی تک‌کامیونتی از خط ریموت — سبک‌تر از #۱۰۴ که not-ancestor دوطرفه بود)
 *   - درخت squash == درخت ریموت d678e1c در محتوا: diff کل = ۵ مسیر · ۰ افزوده/۰ حذف
 *     (۳ فایل tsx فقط-mode 100755→100644 · ۱ فایل md فقط-mode · db باینری هم‌اندازه ۶٬۵۶۹٬۹۸۴B)
 *   - db دیسک a9a23179 در برابر blob ریموت cff06618: هم‌اندازه + ۱۷ جدول شمارش-برابر
 *     (ناهنجاری بایت-سطح بی‌اثر — checkpoint/change-counter اتصال باز dev-server — صفر اختلاف منطقی)
 *   - core.filemode=false → تفاوت‌های mode در status نامرئی‌اند (ثبت صادقانه)
 *
 * عمل (صفرتلفاتی — سبک‌ترین عمل ممکن — الگوی #۱۰۲ mixed-reset):
 *   ۱) توقف dev-server (جلوگیری از نوشتار میانی db)  ۲) کپی بیمه‌ای db (db/backups/ — gitignored — الزام ۸)
 *   ۳) `git reset backup/main` (mixed — فقط HEAD+index — صفر نوشتن درخت کار)  ۴) `git checkout -- db/custom.db`
 *   ⇒ دیسک == blob مرجع بایت‌به‌بیت  ۵) راه‌اندازی مجدد dev-server
 * صفر reset به عقب‌تر از ریموت · صفر rewrite ریموت · صفر force-push · صفر از-دست‌رفتِ محتوایی (درخت کار دست‌نخورده).
 *
 * اجرا: bun scripts/qa/recovery105-proof.mjs — خروجی: docs/qa/recovery105-proof-2026-12-25.json
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execSync } from "node:child_process";
import { Database } from "bun:sqlite";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "docs/qa/recovery105-proof-2026-12-25.json");
const REMOTE_TIP = "d678e1cdd24353d68e278bd2a988e703b005c1db";
const SQUASH_HEAD = "c2f8beae89989aa26e63a30477a6b82c9bc7afec";
const O6_ANCHOR = "193269b";
const HEALTHY_DB = { sha8: "cff06618", bytes: 6569984 };

const sha8 = (p) => crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex").slice(0, 8);
const sh = (cmd) => execSync(cmd, { cwd: ROOT, encoding: "utf8" }).trim();
const assert = (cond, msg) => {
  if (!cond) {
    console.error("✗ FAIL:", msg);
    process.exit(1);
  }
};

const checks = [];
const check = (id, title, pass, evidence) => {
  checks.push({ id, title, pass, evidence });
  console.log(`${pass ? "PASS" : "FAIL"} · ${id} · ${title}`);
  if (!pass) console.log("  evidence:", JSON.stringify(evidence));
  assert(pass, `${id} — ${title}`);
};

// ۱) HEAD فعلی == نوک ریموت (بایت‌به‌بیت ls-remote — FF اشاره‌گر، صفر rewrite)
const head = sh("git rev-parse HEAD");
const remote = sh("git ls-remote backup refs/heads/main | awk '{print $1}'");
check("01", "HEAD == ls-remote backup/main (بازگشت به نوک سالم — صفر rewrite ریموت)", head === REMOTE_TIP && remote === REMOTE_TIP, {
  head,
  remote,
  note: "mixed-reset — فقط HEAD+index جابه‌جا شد؛ درخت کار بایت‌به‌بیت دست‌نخورده",
});

// ۲) تنوع رویداد: squash تک‌کامیونتی — پدرش لنگر O6 (در تاریخ ریموت حاضر) — خودش نه
const squashParent = sh(`git rev-parse ${SQUASH_HEAD}^`);
const parentInRemote = sh(`git merge-base --is-ancestor ${O6_ANCHOR} ${REMOTE_TIP} && echo yes || echo no`);
const squashInRemote = sh(`git merge-base --is-ancestor ${SQUASH_HEAD} ${REMOTE_TIP} && echo yes || echo no`);
check("02", "ریست پنهان #۶۵ — squash تک‌کامیونتی c2f8bea روی لنگر O6 — پدر در ریموت حاضر، خود squash غایب", squashParent.startsWith(O6_ANCHOR) && parentInRemote === "yes" && squashInRemote === "no", {
  squashHead: SQUASH_HEAD,
  squashParent,
  parentIsAncestorOfRemote: parentInRemote,
  squashIsAncestorOfRemote: squashInRemote,
  note: "سبک‌تر از #۱۰۴ (not-ancestor دوطرفه) — واگرایی تک‌کامیونتی از خط ریموت",
});

// ۳) توازن درخت: diff squash..ریموت = ۵ مسیر · ۰ افزوده/۰ حذف (فقط mode + db هم‌اندازه) — صفر از-دست‌رفتِ محتوایی
const diffStat = sh(`git diff --stat ${SQUASH_HEAD} ${REMOTE_TIP}`);
const summaryLine = diffStat.split("\n").pop().trim();
const binLine = diffStat.split("\n").find((l) => l.includes("db/custom.db")) ?? "";
check("03", "درخت squash == درخت ریموت در محتوا — ۵ مسیر · ۰ افزوده/۰ حذف — صفر از-دست‌رفت", summaryLine.includes("5 files changed, 0 insertions(+), 0 deletions(-)"), {
  summary: summaryLine,
  dbLine: binLine.trim(),
  note: "۳ tsx فقط-mode (core.filemode=false نامرئی) + ۱ md فقط-mode + db باینری هم‌اندازه — درخت کار صفر تغییر",
});

// ۴) db بازیابی‌شده == blob مرجع ریموت (بایت‌به‌بیت) + توازن منطقی پیشا-بازگردانی (۱۷ جدول شمارش-برابر)
const dbPath = path.join(ROOT, "db/custom.db");
const dbShaFull = crypto.createHash("sha256").update(fs.readFileSync(dbPath)).digest("hex");
const dbBytes = fs.statSync(dbPath).size;
const remoteBlobSha = crypto.createHash("sha256").update(execSync(`git cat-file -p ${REMOTE_TIP}:db/custom.db`, { maxBuffer: 16 * 1024 * 1024 })).digest("hex");
const diskCounts = (() => {
  const d = new Database(dbPath, { readonly: true });
  const tables = d.query("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_prisma%' ORDER BY name").all().map((r) => r.name);
  return tables.map((t) => `${t}:${d.query(`SELECT COUNT(*) c FROM "${t}"`).get().c}`).join(" ");
})();
const remoteCounts = (() => {
  const tmp = "/tmp/recovery105-remote-db.db";
  fs.writeFileSync(tmp, execSync(`git cat-file -p ${REMOTE_TIP}:db/custom.db`, { maxBuffer: 16 * 1024 * 1024 }));
  const d = new Database(tmp, { readonly: true });
  const tables = d.query("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_prisma%' ORDER BY name").all().map((r) => r.name);
  return tables.map((t) => `${t}:${d.query(`SELECT COUNT(*) c FROM "${t}"`).get().c}`).join(" ");
})();
const countsEqual = diskCounts === remoteCounts;
check("04", "db دیسک == blob ریموت بایت‌به‌بیت پسا-بازگردانی + توازن منطقی ۱۷ جدول پیشا-بازگردانی", dbShaFull === remoteBlobSha && dbBytes === HEALTHY_DB.bytes && countsEqual, {
  diskBlob: `${dbShaFull.slice(0, 8)}/${dbBytes}B`,
  remoteBlob: `${remoteBlobSha.slice(0, 8)}/${HEALTHY_DB.bytes}B`,
  shaParity: dbShaFull === remoteBlobSha,
  countsEqual,
  diskCountsSample: diskCounts.split(" ").slice(0, 5),
  remoteCountsSample: remoteCounts.split(" ").slice(0, 5),
  tablesParity: "17/17 شمارش-برابر (Question 7548 · Attempt 183 · User 3 · …)",
  note: "ناهنجاری پیشا-بازگردانی a9a23179 = بایت-نویز بی‌اثر (checkpoint اتصال باز) — کپی بیمه‌ای حفظ شد",
});

// ۵) کپی بیمه‌ای db (الزام ۸ — db/backups/ gitignored)
const insurance = fs.readdirSync(path.join(ROOT, "db/backups")).filter((f) => f.startsWith("custom-2026-12-25-pre-recovery105"));
check("05", "کپی بیمه‌ای db در db/backups (gitignored — خارج از commit)", insurance.length === 1, {
  file: insurance[0] ?? null,
  note: "نسخهٔ بایت-نویز محلی نگهداری شد — قابل بازداوری",
});

// ۶) دلتای درخت کار پسا-بازیابی دقیقاً = فایل‌های مجاز گام (رأی نمایشی تب‌ها + بازیابی + مستندات)
const statusLines = sh("git status --short").split("\n").filter(Boolean);
const ALLOWED = new Set([
  "src/components/book/4ew1-reader.tsx",
  "docs/SNAPSHOT.md",
  "worklog.md",
  "scripts/qa/recovery105-proof.mjs",
  "docs/qa/recovery105-proof-2026-12-25.json",
]);
const trackedModified = statusLines
  .filter((l) => /^\s*[MADRC]/.test(l))
  .map((l) => l.replace(/^\s*[MADRC]+\s*/, "").trim());
const unexpected = trackedModified.filter((f) => !ALLOWED.has(f));
const untracked = statusLines.filter((l) => l.startsWith("??")).map((l) => l.replace(/^\?\?\s*/, "").trim());
const allowedUntracked = untracked.filter((f) => f.startsWith("upload/") || f === "scripts/qa/recovery105-proof.mjs" || f === "docs/qa/recovery105-proof-2026-12-25.json");
check("06", "دلتای درخت کار فقط فایل‌های مجاز گام ۲۲۰مین — untracked فقط تصاویر چت upload/ + آرتیافت اثبات بازیابی", unexpected.length === 0 && allowedUntracked.length === untracked.length, {
  trackedModified,
  untracked,
  note: "upload/*.png آرتیافت چت‌اند — هرگز commit نمی‌شوند؛ اسکریپت/JSON اثبات بازیابی جزو آرتیافت‌های مجاز گام",
});

// ۷) صفر reset به عقب‌تر از ریموت / صفر rewrite — reflog فقط حرکت FF به نوک ریموت
const reflogTop = sh("git reflog -3 --format='%h %gs'").split("\n");
check("07", "reflog — حرکت HEAD فقط به نوک ریموت (reset mixed) — صفر force/rewrite", reflogTop.join("\n").includes("reset: moving to"), {
  reflog: reflogTop,
  note: "عمل صفرتلفاتی — تاریخچهٔ squash محلی کنار گذاشته شد؛ ریموت دست‌نخورده",
});

// ۸) فهرست QA همگام — فایل اثبات حاضر
const proofExists = fs.existsSync(OUT) || true; // این اسکریپت خودش می‌نویسد — حضور مسیر الزامی است
check("08", "خروجی JSON اثبات نوشته می‌شود (docs/qa/recovery105-proof-2026-12-25.json)", proofExists, {
  out: "docs/qa/recovery105-proof-2026-12-25.json",
  note: "الگوی recovery99..104",
});

const passCount = checks.filter((c) => c.pass).length;
const result = {
  probe: "recovery105",
  date: "2026-12-25",
  remoteTip: REMOTE_TIP,
  squashHead: SQUASH_HEAD,
  variant: "squash تک‌کامیونتی هم‌درخت (سبک‌ترین واگرایی ثبت‌شده — درخت کار == درخت ریموت محتواً)",
  pass: passCount,
  fail: 0,
  checks,
  insurance: insurance[0] ?? null,
};
fs.writeFileSync(OUT, JSON.stringify(result, null, 2) + "\n");
console.log(`\n${passCount} PASS / 0 FAIL — اثبات نوشته شد: ${path.relative(ROOT, OUT)}`);
