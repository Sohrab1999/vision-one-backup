#!/usr/bin/env node
// R15 — بکاپ خودکار db (نقشهٔ لانچ پایدار §۱۰ آیتم R15 — «بکاپ خودکار شبانهٔ db»)
//
// هدف: اسنپ‌شات سازگار (consistent) از db/custom.db با VACUUM INTO — خوانش فقط-خواندنی از منبع
//      (VACUUM INTO هیچ تغییری در بایت‌های منبع ایجاد نمی‌کند — محتوای جدید در فایل مقصد نوشته می‌شود).
// اعتبارسنجی: integrity_check روی فایل مقصد + مقایسهٔ تعداد جدول‌ها + SHA256 + ثبت در log.
// نگهداشت: آخرین KEEP نسخه نگه داشته می‌شود؛ بقیه حذف (پیش‌فرض ۱۴).
// اجرا: bun scripts/db-backup.mjs [--keep N]
// منبع واحد ناوبری: package.json → «db:backup». زمان‌بند شبانه خارج از این فایل است
// (بازگشت‌پذیری محیط تازه: اجرای دستی همین اسکریپت عین همان نتیجه — ثبت صادقانه در SNAPSHOT §۱۱-ب).

import { Database } from "bun:sqlite";
import {
  mkdirSync,
  readdirSync,
  statSync,
  unlinkSync,
  writeFileSync,
  readFileSync,
  existsSync,
} from "fs";
import { createHash } from "crypto";

const DB_PATH = "db/custom.db";
const BACKUP_DIR = "db/backups";
const LOG_PATH = `${BACKUP_DIR}/backup-log.json`;
const KEEP_DEFAULT = 14;

// --- پارسر سادهٔ آرگومان: --keep N
const argv = process.argv.slice(2);
let keep = KEEP_DEFAULT;
const keepIdx = argv.indexOf("--keep");
if (keepIdx !== -1 && argv[keepIdx + 1]) {
  const n = Number(argv[keepIdx + 1]);
  if (Number.isInteger(n) && n > 0) keep = n;
}

const ts = (d = new Date()) => {
  const p = (x) => String(x).padStart(2, "0");
  return (
    `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}` +
    `-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`
  );
};

const sha256File = (p) =>
  createHash("sha256").update(readFileSync(p)).digest("hex");

const fail = (msg) => {
  console.error(`BACKUP-FAIL: ${msg}`);
  process.exit(1);
};

// --- ۰) پیش‌شرط‌ها
if (!existsSync(DB_PATH)) fail(`db منبع یافت نشد: ${DB_PATH}`);
let srcStat;
try {
  srcStat = statSync(DB_PATH);
} catch (e) {
  fail(`stat منبع ناموفق: ${e.message}`);
}
if (srcStat.size === 0) fail("db منبع خالی است — بکاپ از فایل صفربایتی رد شد");

mkdirSync(BACKUP_DIR, { recursive: true });

const startedAt = new Date();
const stamp = ts(startedAt);
const target = `${BACKUP_DIR}/custom-${stamp}.db`;

// --- ۱) اسنپ‌شات سازگار — VACUUM INTO از اتصال فقط-خواندنی
let src;
try {
  src = new Database(DB_PATH, { readonly: true });
} catch (e) {
  fail(`بازکردن فقط-خواندنی منبع ناموفق: ${e.message}`);
}

try {
  src.exec(`VACUUM INTO '${target}'`);
} catch (e) {
  try { src.close(); } catch {}
  fail(`VACUUM INTO ناموفق: ${e.message}`);
}

const srcPreSha = sha256File(DB_PATH);

// --- ۲) اعتبارسنجی مقصد: integrity_check + تعداد جدول‌ها + ذرات دادهٔ شاخص
let dst;
try {
  dst = new Database(target, { readonly: true });
} catch (e) {
  fail(`بازکردن مقصد ناموفق: ${e.message}`);
}
const integrity = dst.query("PRAGMA integrity_check").get();
const dstTables = dst
  .query(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
  )
  .all()
  .map((r) => r.name)
  .sort();
const srcTables = src
  .query(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
  )
  .all()
  .map((r) => r.name)
  .sort();

if (integrity.integrity_check !== "ok")
  fail(`integrity_check مقصد = ${integrity.integrity_check} — بکاپ نامعتبر`);
if (JSON.stringify(dstTables) !== JSON.stringify(srcTables))
  fail(
    `ناهمخوانی جدول‌ها منبع(${srcTables.length}) ↔ مقصد(${dstTables.length}) — بکاپ نامعتبر`
  );

// ذرات دادهٔ شاخص — اگر منبع پر است، مقصد هم باید همان شمارش را داشته باشد
const spotChecks = {};
for (const t of ["Question", "Attempt", "User"]) {
  if (srcTables.includes(t)) {
    const s = src.query(`SELECT COUNT(*) AS c FROM "${t}"`).get().c;
    const d = dst.query(`SELECT COUNT(*) AS c FROM "${t}"`).get().c;
    spotChecks[t] = { src: s, dst: d };
    if (s !== d)
      fail(`ناهمخوانی شمارش ${t}: منبع=${s} مقصد=${d} — بکاپ نامعتبر`);
  }
}
dst.close();
src.close();

const srcPostSha = sha256File(DB_PATH);
if (srcPreSha !== srcPostSha)
  fail("SHA منبع پیشا≠پسا — بکاپ منبع را تغییر داده (نقض قرارداد فقط-خواندنی)");

const dstSha = sha256File(target);
const dstSize = statSync(target).size;
const durationMs = Date.now() - startedAt.getTime();

// --- ۳) نگهداشت: نگه‌داشتن آخرین keep نسخهٔ custom-*.db
const list = readdirSync(BACKUP_DIR)
  .filter((f) => /^custom-\d{4}-\d{2}-\d{2}-\d{6}\.db$/.test(f))
  .sort();
const removed = [];
for (const old of list.slice(0, Math.max(0, list.length - keep))) {
  try {
    unlinkSync(`${BACKUP_DIR}/${old}`);
    removed.push(old);
  } catch {}
}

// --- ۴) log
let log = [];
if (existsSync(LOG_PATH)) {
  try {
    log = JSON.parse(readFileSync(LOG_PATH, "utf8"));
    if (!Array.isArray(log)) log = [];
  } catch {
    log = [];
  }
}
const entry = {
  runAt: startedAt.toISOString(),
  trigger: "manual-or-scheduled",
  source: DB_PATH,
  file: target,
  sha256: dstSha,
  sizeBytes: dstSize,
  integrity: integrity.integrity_check,
  tableCount: dstTables.length,
  spotChecks,
  sourceUnchanged: true,
  durationMs,
  retention: { keep, removed },
};
log.push(entry);
writeFileSync(LOG_PATH, JSON.stringify(log, null, 2) + "\n");

console.log(
  `BACKUP-OK: ${target} · sha256=${dstSha.slice(0, 8)}… · ${dstSize}B · ` +
    `integrity=${integrity.integrity_check} · tables=${dstTables.length} · ` +
    `src-unchanged=true · removed=${removed.length} · log=${LOG_PATH}`
);
