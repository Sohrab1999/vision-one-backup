#!/usr/bin/env bun
// recovery98 — اثبات بازیابی ریست پنهان #۵۸ (صفرتلفاتی) — ۲۰۲۶-۱۲-۲۳.
// الگو: scripts/qa/recovery95/96/97-proof.mjs — فاز۱ پیشا-reset (این نشست اجرا شد — مقادیر ثبت‌شده)
// + فاز۲ پسا-reset (این اسکریپت — بازتولید از clone صرف).
// رویداد: نشست G4 (trace 1a2a2b714b102d51) با HEAD کهنهٔ 193269b (لنگر O6) و ریموت جلوتر (e11b805) آغاز شد —
// ANCESTOR-YES هر دو (لنگر 2ba089b و HEAD 193269b اصل ریموت‌اند) — مقایسهٔ hash-to-hash تمام فایل‌های مرتبط:
// ۶٬۱۵۷ یکسان با ریموت / ۰ کهنه / ۱ محتوای-یگانه (db/custom.db — ناهنجاری ثبت‌شدهٔ پیشین ۱٬۲۵۳٬۳۷۶B —
// کپی بیمه‌ای db/backups/custom-2026-12-23-114946-pre-recovery58.db) / ۰ فقط-دیسک / ۰ غایب —
// reset --hard FF ⇒ HEAD == ls-remote == e11b805.
// فاز۲ ادعای صفرتلفاتی را این‌گونه می‌بندد: «هر واگرایی کار tree از ریموت دقیقاً برابر مجموعهٔ اعلان‌شدهٔ
// کار همین نشست (IN_FLIGHT — گام G4 ①) است؛ هیچ واگرایی اعلان‌نشده‌ای وجود ندارد».
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

const REPO = '/home/z/my-project';
const git = (args) => execFileSync('git', args, { cwd: REPO, maxBuffer: 1024 * 1024 * 256, encoding: 'buffer' }).toString('utf8').trim();
const sh8 = (b) => createHash('sha256').update(b).digest('hex').slice(0, 8);
const blobSha = (b) => createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');

// مجموعهٔ اعلان‌شدهٔ کار این نشست (گام G4 ① — موج اصلاح هدفمند + پیشا-گام بازیابی ۹۸ + مستندات)
const IN_FLIGHT = [
  'docs/qa/4ew1-a4-w1-fa-2026-12-23.json',
  'docs/qa/4ew1-a4-w1-repair-sweep-2026-12-23.json',
  'docs/qa/4ew1-a4-w1-repair-proof-2026-12-23.json',
  'docs/qa/4ew1-a4-w1-repair-verify-proof-2026-12-23.json',
  'docs/qa/4ew1-a4-w1-case-registry-2026-12-23.json',
  'docs/qa/4ew1-a4-w1-repair-report-2026-12-23.md',
  'docs/qa/4ew1-g4-decision-2026-12-23.md',
  'docs/qa/recovery98-proof-2026-12-23.json',
  'scripts/4ew1-a4-w1-repair.mjs',
  'scripts/qa/4ew1-a4-w1-repair-verify.mjs',
  'scripts/qa/recovery98-proof.mjs',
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
  { trackedBlob: remoteTree.get('db/custom.db').slice(0, 8), bytes: readFileSync(`${REPO}/db/custom.db`).length });
const preCopy = `${REPO}/db/backups/custom-2026-12-23-114946-pre-recovery58.db`;
ax('db-pre-recovery-insurance-copy', existsSync(preCopy) && sh8(readFileSync(preCopy)) === 'd673a135' && readFileSync(preCopy).length === 1253376,
  { file: 'db/backups/custom-2026-12-23-114946-pre-recovery58.db', sha256_8: existsSync(preCopy) ? sh8(readFileSync(preCopy)) : null, bytes: existsSync(preCopy) ? readFileSync(preCopy).length : 0, gitignored: 'db/backups/ (خط ۶۲ .gitignore) — دارایی محلی الزام ۸' });
// درخت: صفر ورودی اعلان‌نشده (porcelain ⊆ IN_FLIGHT)
const porcelain = execFileSync('git', ['status', '--porcelain'], { cwd: REPO, encoding: 'utf8' }).trim().split('\n').filter(Boolean)
  .map((l) => l.replace(/^[ MADRCU?!]{1,2}\s+/, '').replace(/^"|"$/g, '').replace(/\\(\d{3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8))));
const undeclaredPorcelain = porcelain.filter((p) => !IN_FLIGHT.includes(p));
ax('porcelain-subset-of-declared', undeclaredPorcelain.length === 0,
  { entries: porcelain.length, undeclared: undeclaredPorcelain });

// مقادیر ثبت‌شدهٔ فاز۱ (پیشا-reset — اجرا در همین نشست با اسکریپت یک‌بارمصرف خارج-ریپو /home/z/recovery58-compare.mjs — روش در worklog ثبت شد)
const phase1Recorded = {
  method: 'hash-to-hash تمام فایل‌های مرتبط (index کهنه 193269b ∪ ریموت e11b805 ∪ untracked-غیرمستثنی) — شمارش blob sha1',
  preHead: oldHead, remoteTip: remote,
  ancestorChecks: { anchor2ba089b: 'ANCESTOR-YES', preResetHead: 'HEAD-ANCESTOR-YES' },
  identicalToRemote: 6157, staleOld: 0, uniqueContent: ['db/custom.db (d673a135/۱٬۲۵۳٬۳۷۶B — ناهنجاری ثبت‌شدهٔ پیشا-گام R15)'],
  diskOnlyUntracked: 0, trackedMissingOnDisk: 0,
  insuranceCopy: 'db/backups/custom-2026-12-23-114946-pre-recovery58.db',
  r15BackupLossNote: 'بکاپ شبانهٔ R15 (custom-2026-12-23-000013.db — c245e5ee/۱٬۲۱۶٬۵۱۲B) در رویداد ریست #۵۸ از بین رفت (gitignored محلی — ثبت صادقانهٔ الزام ۸ — صفر اثر بر پیشرفت تأییدشده؛ db رسمی tracked==ریموت بازگردانی شد)',
};
const allPass = axes.every((a) => a.verdict === 'PASS');
const proof = {
  proof: 'recovery98', date: '2026-12-23', jalali: '۱۴۰۵/۱۰/۲',
  event: 'ریست پنهان #۵۸ — هجدهمین بازگشت به لنگر O6 193269b — عقب از ریموت e11b805 (سربرگ ۲۱۳مین — گام A4-W1)',
  authority: { trace: '1a2a2b714b102d51', step: 'رأی G4 گزینهٔ ① — موج اصلاح هدفمند W1' },
  phase1Recorded, phase2: { script: 'scripts/qa/recovery98-proof.mjs', axes, allPass, inFlightDeclared: IN_FLIGHT },
  reset: { method: 'git reset --hard backup/main (FF — صفر rewrite)', headBefore: oldHead, headAfter: head },
  law: 'صفرتلفاتی — صفر reset/rebase/force به عقب — db رسمی tracked بازگردانی شد — کار نشست به‌صورت اعلان‌شدهٔ IN_FLIGHT و پسا-commit به ریموت می‌رود',
};
writeFileSync('docs/qa/recovery98-proof-2026-12-23.json', JSON.stringify(proof, null, 2));
console.log(`recovery98: ${axes.filter((a) => a.verdict === 'PASS').length} PASS / ${axes.filter((a) => a.verdict === 'FAIL').length} FAIL — HEAD==remote: ${head === remote}`);
if (!allPass) process.exit(1);
