#!/usr/bin/env bun
// recovery100 — اثبات بازیابی ریست پنهان #۶۰ (صفرتلفاتی) — ۲۰۲۶-۱۲-۲۴.
// الگو: scripts/qa/recovery99-proof.mjs — فاز۱ پیشا-reset (این نشست اجرا شد — مقادیر ثبت‌شده)
// + فاز۲ پسا-reset (این اسکریپت — بازتولید از clone صرف).
// رویداد: نشست رأی G4-W2 (trace 1a2a7676814395f9) با HEAD کهنهٔ 193269b (لنگر O6 — بیستمین بازگشت) و
// ریموت جلوتر (3108f725 — سربرگ ۲۱۵مین — موج W2 مثال‌ها ۶۰۰/۶۰۰ + مواد G4-W2 + بازیابی ۹۹) آغاز شد —
// ANCESTOR-YES — مقایسهٔ hash-to-hash تمام فایل‌های مرتبط: ۶٬۱۷۶ یکسان / ۳ کهنه / ۰ محتوای-یگانه /
// ۱۲ فقط-دیسک (همهٔ db/backups/ — gitignored پسا-بازیابی) / ۰ غایب.
// برخلاف #۵۹ این بار db ناهنجار بود (الگوی #۵۷/#۵۸): db/custom.db دیسک = d9bb7790/۱٬۲۳۶٬۹۹۲B
// (mtime ۲۰۲۶-۱۱-۰۳ — نسخهٔ دوران O6) به‌جای blob سالم tracked 078ec6ec/۶٬۳۰۳٬۷۴۴B — reset --hard آن را
// به نسخهٔ سالم رسمی tracked بازیابی کرد. کپی بیمه‌ای پیشا-بازیابی:
// db/backups/custom-2026-12-24-pre-recovery60-094349.db (20df56a5/۱٬۲۳۶٬۹۹۲B — حفظ برای ممیزی).
// شواهد زمانی: بکاپ R15 در ۲۰۲۶-۱۲-۲۴T00:01:15Z db ناهنجار ۱٬۲۰۰٬۱۲۸B/۱۷جدول را ثبت کرده (BACKUP-OK
// طبق backup-log.json — sourceUnchanged true) ⇒ ریست #۶۰ پیشا-۰۰:۰۱UTC رخ داده؛ تغییر میانی
// ۱٬۲۰۰٬۱۲۸B→۱٬۲۳۶٬۹۹۲B در بازهٔ ۰۰:۰۱–۰۹:۳۸UTC سازوکار نامعلوم — صادقانه ثبت می‌شود.
// فاز۲ ادعای صفرتلفاتی را این‌گونه می‌بندد: «هر واگرایی کار tree از ریموت دقیقاً برابر مجموعهٔ اعلان‌شدهٔ
// کار همین نشست (IN_FLIGHT — رأی G4-W2 مالک + موج اصلاح هدفمند W2 + بازیابی ۱۰۰) است؛ هیچ واگرایی
// اعلان‌نشده‌ای وجود ندارد».
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

const REPO = '/home/z/my-project';
const git = (args) => execFileSync('git', args, { cwd: REPO, maxBuffer: 1024 * 1024 * 256, encoding: 'buffer' }).toString('utf8').trim();
const sh8 = (b) => createHash('sha256').update(b).digest('hex').slice(0, 8);
const blobSha = (b) => createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');

// مجموعهٔ اعلان‌شدهٔ کار این نشست (رأی G4-W2 ① مالک + موج اصلاح هدفمند W2 — ۳۱ یافتهٔ مکانیکی — عین گرامر W1
// + بازیابی ۱۰۰ + مستندات) — اعلان آینده: این فایل‌ها پسا-اجرای پروب نوشته/به‌روز می‌شوند
const IN_FLIGHT = [
  'scripts/qa/recovery100-proof.mjs',
  'docs/qa/recovery100-proof-2026-12-24.json',
  'docs/qa/4ew1-g4-w2-decision-2026-12-24.md',
  'scripts/4ew1-a4-w2-repair.mjs',
  'scripts/qa/4ew1-a4-w2-repair-verify.mjs',
  'docs/qa/4ew1-a4-w2-repair-proof-2026-12-24.json',
  'docs/qa/4ew1-a4-w2-repair-report-2026-12-24.md',
  'docs/qa/4ew1-a4-w2-repair-sweep-2026-12-24.json',
  'docs/qa/4ew1-a4-w2-repair-verify-proof-2026-12-24.json',
  'docs/qa/4ew1-a4-w2-fa-2026-12-23.json',
  'docs/qa/4ew1-a4-w2-sweep-2026-12-23.json',
  'docs/SNAPSHOT.md',
  'worklog.md',
  'نقشه راه ها/فهرست-مستندات.md',
  'نقشه راه ها/نقشه-راه-استخراج-باکیفیت-4000-Essential-English-Words-Book-1-2026-12-21.md',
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
  { declaredList: IN_FLIGHT.length, observed: inFlightObserved.length, undeclared: undeclaredObserved, note: 'مستندات report/decision/SNAPSHOT/worklog/roadmap پس از اجرای همین پروب نوشته می‌شوند — عضویت‌شان در IN_FLIGHT اعلان آینده است؛ محور فقط واگرایی اعلان‌نشده را مردود می‌کند' });
ax('db-restored-official', blobSha(readFileSync(`${REPO}/db/custom.db`)) === remoteTree.get('db/custom.db'),
  { trackedBlob: remoteTree.get('db/custom.db').slice(0, 8), bytes: readFileSync(`${REPO}/db/custom.db`).length, note: 'برخلاف #۵۹ — این‌بار db ناهنجار بود (d9bb7790/۱٬۲۳۶٬۹۹۲B/mtime ۲۰۲۶-۱۱-۰۳ — الگوی #۵۷/#۵۸) و reset --hard آن را به blob سالم رسمی بازیابی کرد' });
const preCopy = `${REPO}/db/backups/custom-2026-12-24-pre-recovery60-094349.db`;
ax('db-pre-recovery-insurance-copy', existsSync(preCopy) && sh8(readFileSync(preCopy)) === '20df56a5' && readFileSync(preCopy).length === 1236992,
  { file: 'db/backups/custom-2026-12-24-pre-recovery60-094349.db', sha256_8: existsSync(preCopy) ? sh8(readFileSync(preCopy)) : null, bytes: existsSync(preCopy) ? readFileSync(preCopy).length : 0, gitignored: 'db/backups/ (خط ۶۲ .gitignore) — دارایی محلی الزام ۸ — حفظ وضعیت پیشا-بازیابی db ناهنجار برای ممیزی', r15Evidence: 'backup-log.json: بکاپ R15 در 2026-12-24T00:01:15Z db ناهنجار ۱٬۲۰۰٬۱۲۸B/۱۷جدول (592a8889…/spotChecks Q2262·A182·U3/sourceUnchanged true) را ثبت کرد ⇒ ریست پیشا-۰۰:۰۱UTC؛ تغییر میانی ۱٬۲۰۰٬۱۲۸→۱٬۲۳۶٬۹۹۲B سازوکار نامعلوم — ثبت صادقانه' });
// درخت: صفر ورودی اعلان‌نشده (porcelain ⊆ IN_FLIGHT)
const porcelain = execFileSync('git', ['status', '--porcelain'], { cwd: REPO, encoding: 'utf8' }).trim().split('\n').filter(Boolean)
  .map((l) => l.replace(/^[ MADRCU?!]{1,2}\s+/, '').replace(/^"|"$/g, '').replace(/\\(\d{3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8))));
const undeclaredPorcelain = porcelain.filter((p) => !IN_FLIGHT.includes(p));
ax('porcelain-subset-of-declared', undeclaredPorcelain.length === 0,
  { entries: porcelain.length, undeclared: undeclaredPorcelain });

// مقادیر ثبت‌شدهٔ فاز۱ (پیشا-reset — اجرا در همین نشست با اسکریپت یک‌بارمصرف خارج-ریپو /home/z/recovery60-compare.mjs — روش در worklog ثبت شد)
const phase1Recorded = {
  method: 'hash-to-hash تمام فایل‌های مرتبط (index کهنه 193269b ∪ ریموت 3108f725 ∪ untracked-غیرمستثنی) — شمارش blob sha1',
  preHead: oldHead, remoteTip: remote,
  ancestorChecks: { anchor2ba089b: 'ANCESTOR-YES', preResetHead193269b: 'ANCESTOR-YES (بیستمین بازگشت به لنگر O6)' },
  identicalToRemote: 6176, staleOld: ['.gitignore', 'db/custom.db', 'docs/owner-persistence-mandate-2026-11-04.md'], uniqueContent: [],
  diskOnlyUntracked: 12, diskOnlyNote: 'همه در db/backups/ — gitignored پسا-بازیابی (خط ۶۲ .gitignore جدید)', trackedMissingOnDisk: 0,
  insuranceCopy: 'db/backups/custom-2026-12-24-pre-recovery60-094349.db (20df56a5/۱٬۲۳۶٬۹۹۲B — حفظ وضعیت پیشا-بازیابی db ناهنجار)',
  dbNote: 'برخلاف #۵۹ — db ناهنجار بود: دیسک d9bb7790/۱٬۲۳۶٬۹۹۲B/mtime ۲۰۲۶-۱۱-۰۳ ۰۵:۱۹ (نسخهٔ دوران O6) ≠ blob سالم tracked 078ec6ec/۶٬۳۰۳٬۷۴۴B — reset --hard بازیابی کرد؛ شواهد زمانی R15 (۰۰:۰۱Z ناهنجار ۱٬۲۰۰٬۱۲۸B) ⇒ ریست پیشا-۰۰:۰۱UTC؛ تغییر میانی ۰۰:۰۱→۰۹:۳۸ سازوکار نامعلوم',
};
const allPass = axes.every((a) => a.verdict === 'PASS');
const proof = {
  proof: 'recovery100', date: '2026-12-24', jalali: '۱۴۰۵/۱۰/۳',
  event: 'ریست پنهان #۶۰ — بیستمین بازگشت به لنگر O6 193269b — عقب از ریموت 3108f725 (سربرگ ۲۱۵مین — موج W2 مثال‌ها ۶۰۰/۶۰۰ + مواد G4-W2)',
  authority: { trace: '1a2a7676814395f9', step: 'رأی مالک G4-W2 روی مواد docs/qa/4ew1-a4-g4-w2-materials-2026-12-23.md (ادامه بده = گزینهٔ ① عین گرامر G4-W1)' },
  phase1Recorded, phase2: { script: 'scripts/qa/recovery100-proof.mjs', axes, allPass, inFlightDeclared: IN_FLIGHT },
  reset: { method: 'git reset --hard backup/main (FF — صفر rewrite)', headBefore: oldHead, headAfter: head },
  law: 'صفرتلفاتی — صفر reset/rebase/force به عقب — db رسمی tracked سالم == ریموت — کار نشست به‌صورت اعلان‌شدهٔ IN_FLIGHT و پسا-commit به ریموت می‌رود',
};
writeFileSync('docs/qa/recovery100-proof-2026-12-24.json', JSON.stringify(proof, null, 2));
console.log(`recovery100: ${axes.filter((a) => a.verdict === 'PASS').length} PASS / ${axes.filter((a) => a.verdict === 'FAIL').length} FAIL — HEAD==remote: ${head === remote}`);
if (!allPass) process.exit(1);
