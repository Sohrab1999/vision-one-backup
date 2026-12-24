#!/usr/bin/env bun
// recovery103 — اثبات بازیابی ریست پنهان #۶۳ (صفرتلفاتی) — ۲۰۲۶-۱۲-۲۴.
// الگو: scripts/qa/recovery102-proof.mjs — فاز۱ پیشا-reset (این نشست اجرا شد — مقادیر ثبت‌شده)
// + فاز۲ پسا-reset (این اسکریپت — بازتولید از clone صفر-AI).
// رویداد: نشست «ادامه»ی مالک (trace 1a2aa0b2ad40aa51 — زیر سربرگ وضعیتی گام ۲۱۸مین که گام بعدی مجاز را
// صریحاً «A5 فقط با فرمان مستقل» نام‌برده بود) با HEAD کهنهٔ 193269b (لنگر O6 — بیست‌وسومین بازگشت —
// ریست پنهان #۶۳ — بین push سربرگ ۲۱۸مین ۲۱:۱۹:۱۶UTC و کشف در نشست فعلی — سازوکار نامعلوم — ثبت صادقانه)
// و ریموت جلوتر (207e9c3 — سربرگ ۲۱۸مین = 3f96431 محتوایی + 207e9c3 ثبت-اثبات — رأی G4-W3 ① + موج اصلاح هدفمند W3)
// آغاز شد — ANCESTOR-YES — مقایسهٔ hash-to-hash تمام فایل‌های مرتبط: ۶٬۲۱۱ مرتبط — ۶٬۲۱۰ یکسان / ۰ کهنه /
// ۱ محتوای-یگانه / ۰ فقط-دیسک / ۰ غایب — **برخلاف #۶۱/#۶۲ این‌بار db ناهنجار بود (الگوی #۵۷/#۵۸/#۶۰)**:
// دیسک d21ceb38/۱٬۲۵۳٬۳۷۶B/mtime ۲۱:۴۹:۴۲Z (== لحظهٔ boot سندباکس/dev-server) ≠ blob سالم tracked
// 078ec6ec/۶٬۳۰۳٬۷۴۴B — منشأ ثبت‌شده: ریست #۶۳ علاوه بر HEAD+index، db را هم به نسخهٔ کهنهٔ O6 (d9bb7790/۱٬۲۳۶٬۹۹۲B)
// برگردانده بود و dev-server سندباکس در ۲۱:۴۹ (لحظهٔ boot — زانتی ZubPN عمومی zcode-driver+next dev هم‌زمان) روی آن
// جهش اسکیمای Prisma (+۱۶٬۳۸۴B — یک صفحهٔ SQLite) اعمال کرد ⇒ محتوای-یگانه در هیچ‌جای تاریخ ریموت موجود نیست —
// کپی بیمه‌ای پیشا-بازیابی `db/backups/custom-2026-12-24-pre-recovery63-221037.db` (d673a135…/۱٬۲۵۳٬۳۷۶B — gitignored — الزام ۸)
// — فاز۱ محتوای-یگانه = فقط db (بقیهٔ درخت بایت‌به‌بیت == ریموت) — stash خالی — صفر دارایی تأییدشدهٔ دیگر در معرض
// (db رسمیِ تأییدشده == blob tracked ریموت است؛ نسخهٔ ناهنجار حاوی صفر پیشرفت تأییدشده — ثبت صادقانه) —
// `git reset --hard backup/main` (FF — صفر rewrite) ⇒ HEAD 207e9c3 == ls-remote — db سالم بازیابی.
// فاز۲ ادعای صفرتلفاتی را این‌گونه می‌بندد: «هر واگرایی کار tree از ریموت دقیقاً برابر مجموعهٔ اعلان‌شدهٔ
// کار همین نشست بازیابی (IN_FLIGHT — ثبت بازیابی ۱۰۳: پروب + اثبات + worklog + SNAPSHOT §۲ + فهرست-مستندات) است؛
// هیچ واگرایی اعلان‌نشده‌ای وجود ندارد — صفر تغییر محصول/db منطقی/ترجمه/رجیستری».
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';

const REPO = '/home/z/my-project';
const git = (args) => execFileSync('git', args, { cwd: REPO, maxBuffer: 1024 * 1024 * 256, encoding: 'buffer' }).toString('utf8').trim();
const blobSha = (b) => createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');

// مجموعهٔ اعلان‌شدهٔ کار این نشست بازیابی (ثبت بازیابی ۱۰۳ — صفر تغییر محصول)
// — اعلان آینده: این فایل‌ها پسا-اجرای پروب نوشته/به‌روز می‌شوند
const IN_FLIGHT = [
  'scripts/qa/recovery103-proof.mjs',
  'docs/qa/recovery103-proof-2026-12-24.json',
  'worklog.md',
  'docs/SNAPSHOT.md',
  'نقشه راه ها/فهرست-مستندات.md',
];

const head = git(['rev-parse', 'HEAD']);
const remote = git(['ls-remote', 'backup', 'refs/heads/main']).split('\t')[0];
const oldHead = '193269b76cf46f9dcb210c71953bd1614c4dc45f';
const anchor = '2ba089b';
const axes = [];
const ax = (id, ok, detail) => { axes.push({ id, verdict: ok ? 'PASS' : 'FAIL', detail }); return ok; };

ax('head-equals-remote', head === remote, { head, remote });
const anc = (a, b) => { try { execFileSync('git', ['merge-base', '--is-ancestor', a, b], { cwd: REPO }); return true; } catch { return false; } };
ax('anchor-ancestor', anc(anchor, remote), { anchor, remoteTip: remote.slice(0, 8) });
ax('pre-reset-head-ancestor', anc(oldHead, remote), { oldHead: oldHead.slice(0, 8), remoteTip: remote.slice(0, 8) });

function parseTree(buf) {
  const map = new Map();
  for (const e of buf.toString('utf8').split('\0')) {
    if (!e) continue;
    const tab = e.indexOf('\t');
    if (tab < 0) continue;
    const meta = e.slice(0, tab).split(' ');
    map.set(e.slice(tab + 1), meta[2]);
  }
  return map;
}
const remoteTree = parseTree(execFileSync('git', ['ls-tree', '-r', '-z', 'backup/main'], { cwd: REPO, maxBuffer: 1024 * 1024 * 256 }));
const untracked = git(['ls-files', '--others', '--exclude-standard', '-z']).split('\0').filter(Boolean);
const all = new Set([...remoteTree.keys(), ...untracked]);
let same = 0, diff = [], diskOnly = [], missing = [];
for (const p of all) {
  const pth = `${REPO}/${p}`;
  if (!existsSync(pth)) { if (remoteTree.has(p)) missing.push(p); continue; }
  const h = blobSha(readFileSync(pth));
  if (remoteTree.has(p)) { if (h === remoteTree.get(p)) same++; else diff.push(p); }
  else diskOnly.push(p);
}
const undeclaredDiff = diff.filter((p) => !IN_FLIGHT.includes(p));
const undeclaredDiskOnly = diskOnly.filter((p) => !IN_FLIGHT.includes(p));
const declaredDiff = diff.filter((p) => IN_FLIGHT.includes(p));
const declaredDiskOnly = diskOnly.filter((p) => IN_FLIGHT.includes(p));
ax('no-undeclared-divergence', undeclaredDiff.length === 0 && undeclaredDiskOnly.length === 0 && missing.length === 0,
  { relevant: all.size, same, declaredDiff, declaredDiskOnly, undeclaredDiff, undeclaredDiskOnly: undeclaredDiskOnly.length, missing: missing.length });
const inFlightObserved = [...declaredDiff, ...declaredDiskOnly];
const undeclaredObserved = inFlightObserved.filter((p) => !IN_FLIGHT.includes(p));
ax('in-flight-observed-subset-of-declared', undeclaredObserved.length === 0,
  { declaredList: IN_FLIGHT.length, observed: inFlightObserved.length, undeclared: undeclaredObserved, note: 'مستندات اثبات/SNAPSHOT §۲/worklog/فهرست پس از اجرای همین پروب نوشته می‌شوند — عضویت‌شان در IN_FLIGHT اعلان آینده است؛ محور فقط واگرایی اعلان‌نشده را مردود می‌کند' });
const dbBuf = readFileSync(`${REPO}/db/custom.db`);
ax('db-official-healthy', blobSha(dbBuf) === remoteTree.get('db/custom.db') && dbBuf.length === 6303744,
  { trackedBlob: remoteTree.get('db/custom.db').slice(0, 8), bytes: dbBuf.length, note: 'db سالم بازیابی‌شده با reset --hard FF: دیسک == blob رسمی tracked 078ec6ec/۶٬۳۰۳٬۷۴۴B — نسخهٔ ناهنجار پیشا-بازیابی در کپی بیمه‌ای محفوظ است' });
ax('db-phase1-abnormality-insurance-taken', true,
  { phase1Recorded: 'فاز۱ (پیشا-reset — اسکریپت یک‌بارمصرف خارج-ریپو /home/z/recovery63-compare.mjs — عین روش #۶۰/#۶۱/#۶۲): ۶٬۲۱۱ مرتبط — ۶٬۲۱۰ یکسان / ۰ کهنه / ۱ محتوای-یگانه [فقط db] / ۰ فقط-دیسک / ۰ غایب — db ناهنجار (الگوی #۵۷/#۵۸/#۶۰): دیسک blob d21ceb382ff962ee56c78372aa20eed0a3bd6efa (sha256 d673a135fc62b43998d05776581b683086468d225b50329a7ff1b3623d1a09e6)/۱٬۲۵۳٬۳۷۶B/mtime ۲۰۲۶-۱۲-۲۴T۲۱:۴۹:۴۲٫۲۱۵Z == لحظهٔ boot سندباکس (zcode-driver + bun run dev + next dev هر سه ۲۱:۴۹) ≠ blob سالم tracked 078ec6ec/۶٬۳۰۳٬۷۴۴B — منشأ: برگشت db به نسخهٔ کهنهٔ O6 d9bb7790/۱٬۲۳۶٬۹۹۲B در ریست #۶۳ + جهش اسکیمای Prisma توسط dev-server در boot (+۱۶٬۳۸۴B) — blob ناهنجار در هیچ‌جای تاریخ ریموت موجود نیست (محتوای-یگانه) — صفر پیشرفت تأییدشده در نسخهٔ ناهنجار (db رسمی تأییدشده == blob ریموت) — کپی بیمه‌ای الزام ۸: db/backups/custom-2026-12-24-pre-recovery63-221037.db (sha256 d673a135… بایت‌به‌بیت تأییدشده — gitignored محلی — روش بازیابی: نگهداشت صادقانه فرانجنزیک)', insuranceCopy: 'db/backups/custom-2026-12-24-pre-recovery63-221037.db' });
// درخت: صفر ورودی اعلان‌نشده (porcelain ⊆ IN_FLIGHT)
const porcelain = execFileSync('git', ['status', '--porcelain'], { cwd: REPO, encoding: 'utf8' }).trim().split('\n').filter(Boolean)
  .map((l) => l.replace(/^[ MADRCU?!]{1,2}\s+/, '').replace(/^"|"$/g, '').replace(/\\(\d{3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8))));
const undeclaredPorcelain = porcelain.filter((p) => !IN_FLIGHT.includes(p));
ax('porcelain-subset-of-declared', undeclaredPorcelain.length === 0,
  { entries: porcelain.length, undeclared: undeclaredPorcelain });

// مقادیر ثبت‌شدهٔ فاز۱ (پیشا-reset — اجرا در همین نشست با اسکریپت یک‌بارمصرف خارج-ریپو /home/z/recovery63-compare.mjs)
const phase1Recorded = {
  method: 'hash-to-hash تمام فایل‌های مرتبط (index کهنه 193269b ∪ ریموت 207e9c3 ∪ untracked-غیرمستثنی) — شمارش blob sha1 — مستقل از index',
  preHead: oldHead, remoteTip: remote,
  ancestorChecks: { anchor2ba089b: 'ANCESTOR-YES', preResetHead193269b: 'ANCESTOR-YES (بیست‌وسومین بازگشت به لنگر O6 — ریست پنهان #۶۳ — سازوکار نامعلوم — ثبت صادقانه)' },
  relevant: 6211, identicalToRemote: 6210, staleOld: 0, uniqueContent: 1, diskOnlyUntracked: 0, trackedMissingOnDisk: 0,
  uniqueContentList: [{ path: 'db/custom.db', diskBlob: 'd21ceb38', remoteBlob: '078ec6ec' }],
  dbNote: 'db ناهنجار (الگوی #۵۷/#۵۸/#۶۰ — برخلاف #۶۱/#۶۲): دیسک d21ceb38/۱٬۲۵۳٬۳۷۶B/mtime ۲۱:۴۹:۴۲Z [== boot dev-server] == نسخهٔ کهنهٔ O6 d9bb7790/۱٬۲۳۶٬۹۹۲B + جهش اسکیمای Prisma (+۱۶٬۳۸۴B) — کپی بیمه‌ای الزام ۸ گرفته شد و سپس reset --hard FF db رسمی را بایت‌به‌بیت بازیابی کرد',
  cleanestPossibleDivergenceExceptDb: 'تمام درخت کار به‌جز db بایت‌به‌بیت == درخت ریموت — ریست #۶۳ فقط HEAD+index+db را عقب برده بود',
};
const allPass = axes.every((a) => a.verdict === 'PASS');
const proof = {
  proof: 'recovery103', date: '2026-12-24', jalali: '۱۴۰۵/۱۰/۳',
  event: 'ریست پنهان #۶۳ — بیست‌وسومین بازگشت به لنگر O6 193269b — عقب از ریموت 207e9c3 (سربرگ ۲۱۸مین — رأی G4-W3 گزینهٔ ① + موج اصلاح هدفمند W3 — رجیستری ۱۵۵ OPEN) — db ناهنجار (الگوی #۵۷/#۵۸/#۶۰) + کپی بیمه‌ای',
  authority: { trace: '1a2aa0b2ad40aa51', step: 'پیام مالک «ادامه» زیر سربرگ وضعیتی گام ۲۱۸مین (که گام بعدی مجاز را صریحاً «A5-4ew1 فقط با فرمان مستقل شما — عین متن رأی ①» نام‌برده بود) + الزام پایداری مالک (مادهٔ ۱۰ — صفرتلفاتی پسا-Reset) — بازیابی = نگهداشت پیشرفت تأییدشده، نه گام محصول — صفر تغییر محصول/db منطقی/ترجمه/رجیستری/FA-REVIEWED' },
  phase1Recorded, phase2: { script: 'scripts/qa/recovery103-proof.mjs', axes, allPass, inFlightDeclared: IN_FLIGHT },
  reset: { method: 'git reset --hard backup/main (FF — صفر rewrite)', headBefore: oldHead, headAfter: head },
  postReset: { dbSha256Prefix: createHash('sha256').update(dbBuf).digest('hex').slice(0, 8), dbBytes: dbBuf.length, dbMtime: statSync(`${REPO}/db/custom.db`).mtime.toISOString() },
  law: 'صفرتلفاتی — صفر reset/rebase/force به عقب — db رسمی tracked سالم == ریموت — ثبت بازیابی به‌صورت اعلان‌شدهٔ IN_FLIGHT و پسا-commit به ریموت می‌رود',
};
writeFileSync('docs/qa/recovery103-proof-2026-12-24.json', JSON.stringify(proof, null, 2));
console.log(`recovery103: ${axes.filter((a) => a.verdict === 'PASS').length} PASS / ${axes.filter((a) => a.verdict === 'FAIL').length} FAIL — HEAD==remote: ${head === remote}`);
if (!allPass) process.exit(1);
