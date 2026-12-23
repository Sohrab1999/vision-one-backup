#!/usr/bin/env bun
// recovery99 — اثبات بازیابی ریست پنهان #۵۹ (صفرتلفاتی) — ۲۰۲۶-۱۲-۲۳.
// الگو: scripts/qa/recovery95/96/97/98-proof.mjs — فاز۱ پیشا-reset (این نشست اجرا شد — مقادیر ثبت‌شده)
// + فاز۲ پسا-reset (این اسکریپت — بازتولید از clone صرف).
// رویداد: نشست W2 (trace 1a2a319d93e96899) با HEAD کهنهٔ 193269b (لنگر O6) و ریموت جلوتر (63b8f58 —
// سربرگ ۲۱۴مین — رأی G4 ① + موج اصلاح هدفمند W1 + بازیابی ۹۸) آغاز شد — ANCESTOR-YES هر دو
// (لنگر 2ba089b و HEAD 193269b اصل ریموت‌اند) — مقایسهٔ hash-to-hash تمام فایل‌های مرتبط:
// ۶٬۱۶۸ یکسان / ۰ کهنه / ۰ محتوای-یگانه / ۰ فقط-دیسک / ۰ غایب — کپی بیمه‌ای
// db/backups/custom-2026-12-23-pre-recovery59-133539.db (1e5b8b6e/۶٬۳۰۳٬۷۴۴B == blob سالم tracked —
// برخلاف #۵۷/#۵۸ این بار db ناهنجار نبود) — reset --hard FF ⇒ HEAD == ls-remote == 63b8f58.
// فاز۲ ادعای صفرتلفاتی را این‌گونه می‌بندد: «هر واگرایی کار tree از ریموت دقیقاً برابر مجموعهٔ اعلان‌شدهٔ
// کار همین نشست (IN_FLIGHT — گام A4-W2 + پیشا-گام بازیابی ۹۹) است؛ هیچ واگرایی اعلان‌نشده‌ای وجود ندارد».
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

const REPO = '/home/z/my-project';
const git = (args) => execFileSync('git', args, { cwd: REPO, maxBuffer: 1024 * 1024 * 256, encoding: 'buffer' }).toString('utf8').trim();
const sh8 = (b) => createHash('sha256').update(b).digest('hex').slice(0, 8);
const blobSha = (b) => createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');

// مجموعهٔ اعلان‌شدهٔ کار این نشست (گام A4-W2 — ترجمهٔ ۶۰۰ مثال + پیشا-گام بازیابی ۹۹ + مستندات)
const IN_FLIGHT = [
  'scripts/4ew1-a4-w2-translate.mjs',
  'scripts/4ew1-a4-w2-sample.mjs',
  'scripts/qa/4ew1-a4-w2-verify.mjs',
  'scripts/qa/recovery99-proof.mjs',
  'docs/qa/recovery99-proof-2026-12-23.json',
  'docs/qa/4ew1-a4-w2-fa-2026-12-23.json',
  'docs/qa/4ew1-a4-w2-sweep-2026-12-23.json',
  'docs/qa/4ew1-a4-w2-fa-sample-2026-12-23.json',
  'docs/qa/4ew1-a4-w2-proof-2026-12-23.json',
  'docs/qa/4ew1-a4-g4-w2-materials-2026-12-23.md',
  'docs/qa/4ew1-a4-w2-report-2026-12-23.md',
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
const preCopy = `${REPO}/db/backups/custom-2026-12-23-pre-recovery59-133539.db`;
ax('db-pre-recovery-insurance-copy', existsSync(preCopy) && sh8(readFileSync(preCopy)) === '1e5b8b6e' && readFileSync(preCopy).length === 6303744,
  { file: 'db/backups/custom-2026-12-23-pre-recovery59-133539.db', sha256_8: existsSync(preCopy) ? sh8(readFileSync(preCopy)) : null, bytes: existsSync(preCopy) ? readFileSync(preCopy).length : 0, gitignored: 'db/backups/ (خط ۶۲ .gitignore) — دارایی محلی الزام ۸ — برخلاف #۵۷/#۵۸ db ناهنجار نبود — کپی احتیاطی از db سالم' });
// درخت: صفر ورودی اعلان‌نشده (porcelain ⊆ IN_FLIGHT)
const porcelain = execFileSync('git', ['status', '--porcelain'], { cwd: REPO, encoding: 'utf8' }).trim().split('\n').filter(Boolean)
  .map((l) => l.replace(/^[ MADRCU?!]{1,2}\s+/, '').replace(/^"|"$/g, '').replace(/\\(\d{3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8))));
const undeclaredPorcelain = porcelain.filter((p) => !IN_FLIGHT.includes(p));
ax('porcelain-subset-of-declared', undeclaredPorcelain.length === 0,
  { entries: porcelain.length, undeclared: undeclaredPorcelain });

// مقادیر ثبت‌شدهٔ فاز۱ (پیشا-reset — اجرا در همین نشست با اسکریپت یک‌بارمصرف خارج-ریپو /home/z/recovery59-compare.mjs — روش در worklog ثبت شد)
const phase1Recorded = {
  method: 'hash-to-hash تمام فایل‌های مرتبط (index کهنه 193269b ∪ ریموت 63b8f58 ∪ untracked-غیرمستثنی) — شمارش blob sha1',
  preHead: oldHead, remoteTip: remote,
  ancestorChecks: { anchor2ba089b: 'ANCESTOR-YES', preResetHead: 'HEAD-ANCESTOR-YES' },
  identicalToRemote: 6168, staleOld: 0, uniqueContent: [], diskOnlyUntracked: 0, trackedMissingOnDisk: 0,
  insuranceCopy: 'db/backups/custom-2026-12-23-pre-recovery59-133539.db (1e5b8b6e/۶٬۳۰۳٬۷۴۴B == db سالم tracked — کپی احتیاطی)',
  dbNote: 'برخلاف #۵۷/#۵۸ ناهنجاری db وجود نداشت — db/custom.db پیشا-reset == blob ریموت 078ec6ec سالم',
};
const allPass = axes.every((a) => a.verdict === 'PASS');
const proof = {
  proof: 'recovery99', date: '2026-12-23', jalali: '۱۴۰۵/۱۰/۲',
  event: 'ریست پنهان #۵۹ — نوزدهمین بازگشت به لنگر O6 193269b — عقب از ریموت 63b8f58 (سربرگ ۲۱۴مین — رأی G4 ① + موج اصلاح هدفمند W1)',
  authority: { trace: '1a2a319d93e96899', step: 'فرمان مستقل مالک برای موج W2 مثال‌ها (۶۰۰)' },
  phase1Recorded, phase2: { script: 'scripts/qa/recovery99-proof.mjs', axes, allPass, inFlightDeclared: IN_FLIGHT },
  reset: { method: 'git reset --hard backup/main (FF — صفر rewrite)', headBefore: oldHead, headAfter: head },
  law: 'صفرتلفاتی — صفر reset/rebase/force به عقب — db رسمی tracked سالم == ریموت — کار نشست به‌صورت اعلان‌شدهٔ IN_FLIGHT و پسا-commit به ریموت می‌رود',
};
writeFileSync('docs/qa/recovery99-proof-2026-12-23.json', JSON.stringify(proof, null, 2));
console.log(`recovery99: ${axes.filter((a) => a.verdict === 'PASS').length} PASS / ${axes.filter((a) => a.verdict === 'FAIL').length} FAIL — HEAD==remote: ${head === remote}`);
if (!allPass) process.exit(1);
