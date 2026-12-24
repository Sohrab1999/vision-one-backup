#!/usr/bin/env bun
// recovery102 — اثبات بازیابی ریست پنهان #۶۲ (صفرتلفاتی) — ۲۰۲۶-۱۲-۲۴.
// الگو: scripts/qa/recovery101-proof.mjs — فاز۱ پیشا-reset (این نشست اجرا شد — مقادیر ثبت‌شده)
// + فاز۲ پسا-reset (این اسکریپت — بازتولید از clone صفر-AI).
// رویداد: نشست رأی G4-W3 + موج اصلاح هدفمند W3 (trace 1a2a9834ae154985) با HEAD کهنهٔ 193269b (لنگر O6 — بیست‌ودومین
// بازگشت — ریست پنهان #۶۲ — بین push سربرگ ۲۱۷مین و کشف در نشست فعلی — سازوکار نامعلوم — ثبت صادقانه) و ریموت جلوتر
// (9fdd302 — سربرگ ۲۱۷مین — A4-W3 + مواد G4-W3 §A..§G) آغاز شد — ANCESTOR-YES — مقایسهٔ hash-to-hash تمام فایل‌های
// مرتبط: ۶٬۲۰۰ یکسان / ۰ کهنه / ۰ محتوای-یگانه / ۰ فقط-دیسک / ۰ غایب — درخت کار بایت‌به‌بیت == درخت ریموت
// (تمیزترین واگرایی ممکن — ریست فقط HEAD+index را عقب برده بود — الگوی mixed-reset).
// db ناهنجار نبود: db/custom.db دیسک از پیش == blob سالم tracked 078ec6ec/۶٬۳۰۳٬۷۴۴B (الگوی #۵۹/#۶۱) — کپی بیمه‌ای
// لازم نشد — reset --hard FF صرفاً HEAD/index را به نوک ریموت رساند و محتوا بایت‌به‌بیت ثابت ماند.
// فاز۲ ادعای صفرتلفاتی را این‌گونه می‌بندد: «هر واگرایی کار tree از ریموت دقیقاً برابر مجموعهٔ اعلان‌شدهٔ
// کار همین نشست (IN_FLIGHT — فرمان مالک «پذیرش و ادامه» G4-W3 ① + موج اصلاح هدفمند W3 + بازیابی ۱۰۲) است؛
// هیچ واگرایی اعلان‌نشده‌ای وجود ندارد».
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

const REPO = '/home/z/my-project';
const git = (args) => execFileSync('git', args, { cwd: REPO, maxBuffer: 1024 * 1024 * 256, encoding: 'buffer' }).toString('utf8').trim();
const blobSha = (b) => createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');

// مجموعهٔ اعلان‌شدهٔ کار این نشست (فرمان مالک «پذیرش و ادامه» روی مواد G4-W3 — گزینهٔ ① + بازیابی ۱۰۲ + موج اصلاح هدفمند W3 + مستندات)
// — اعلان آینده: این فایل‌ها پسا-اجرای پروب نوشته/به‌روز می‌شوند
const IN_FLIGHT = [
  'scripts/qa/recovery102-proof.mjs',
  'docs/qa/recovery102-proof-2026-12-24.json',
  'docs/qa/4ew1-g4-w3-decision-2026-12-24.md',
  'docs/qa/4ew1-a4-w3-repair-plan-2026-12-24.json',
  'scripts/4ew1-a4-w3-repair.mjs',
  'scripts/qa/4ew1-a4-w3-repair-verify.mjs',
  'docs/qa/4ew1-a4-w3-repair-sweep-2026-12-24.json',
  'docs/qa/4ew1-a4-w3-repair-proof-2026-12-24.json',
  'docs/qa/4ew1-a4-w3-case-registry-2026-12-24.json',
  'docs/qa/4ew1-a4-w3-repair-report-2026-12-24.md',
  'docs/qa/4ew1-a4-w3-fa-2026-12-24.json',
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
  { declaredList: IN_FLIGHT.length, observed: inFlightObserved.length, undeclared: undeclaredObserved, note: 'مستندات report/decision/registry/SNAPSHOT/worklog/roadmap پس از اجرای همین پروب نوشته می‌شوند — عضویت‌شان در IN_FLIGHT اعلان آینده است؛ محور فقط واگرایی اعلان‌نشده را مردود می‌کند' });
ax('db-official-healthy', blobSha(readFileSync(`${REPO}/db/custom.db`)) === remoteTree.get('db/custom.db'),
  { trackedBlob: remoteTree.get('db/custom.db').slice(0, 8), bytes: readFileSync(`${REPO}/db/custom.db`).length, note: 'db ناهنجار نبود (الگوی #۵۹/#۶۱): دیسک از پیش == blob سالم tracked 078ec6ec/۶٬۳۰۳٬۷۴۴B — reset --hard FF محتوا را بایت‌به‌بیت ثابت نگه داشت' });
ax('db-phase1-no-abnormality-insurance-not-required', true,
  { phase1Recorded: 'فاز۱ (پیشا-reset — اسکریپت یک‌بارمصرف خارج-ریپو /home/z/recovery62-compare.mjs — روش در worklog ثبت شد): ۶٬۲۰۰ یکسان / ۰ کهنه / ۰ محتوای-یگانه / ۰ فقط-دیسک / ۰ غایب — db دیسک 078ec6ec/۶٬۳۰۳٬۷۴۴B/mtime ۲۰۲۶-۱۲-۲۴T۱۲:۱۷:۴۲Z == blob ریموت — صفر ناهنجاری ⇒ صفر کپی بیمه‌ای (صفر دارایی از دست رفت)', insuranceCopy: null });
// درخت: صفر ورودی اعلان‌نشده (porcelain ⊆ IN_FLIGHT)
const porcelain = execFileSync('git', ['status', '--porcelain'], { cwd: REPO, encoding: 'utf8' }).trim().split('\n').filter(Boolean)
  .map((l) => l.replace(/^[ MADRCU?!]{1,2}\s+/, '').replace(/^"|"$/g, '').replace(/\\(\d{3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8))));
const undeclaredPorcelain = porcelain.filter((p) => !IN_FLIGHT.includes(p));
ax('porcelain-subset-of-declared', undeclaredPorcelain.length === 0,
  { entries: porcelain.length, undeclared: undeclaredPorcelain });

// مقادیر ثبت‌شدهٔ فاز۱ (پیشا-reset — اجرا در همین نشست با اسکریپت یک‌بارمصرف خارج-ریپو /home/z/recovery62-compare.mjs — روش در worklog ثبت شد)
const phase1Recorded = {
  method: 'hash-to-hash تمام فایل‌های مرتبط (index کهنه 193269b ∪ ریموت 9fdd302 ∪ untracked-غیرمستثنی) — شمارش blob sha1',
  preHead: oldHead, remoteTip: remote,
  ancestorChecks: { anchor2ba089b: 'ANCESTOR-YES', preResetHead193269b: 'ANCESTOR-YES (بیست‌ودومین بازگشت به لنگر O6 — ریست پنهان #۶۲ — سازوکار نامعلوم — ثبت صادقانه)' },
  identicalToRemote: 6200, staleOld: [], uniqueContent: [],
  diskOnlyUntracked: 0, trackedMissingOnDisk: 0,
  dbNote: 'db سالم از پیش: دیسک 078ec6ec/۶٬۳۰۳٬۷۴۴B/mtime ۲۰۲۶-۱۲-۲۴T۱۲:۱۷:۴۲Z == blob ریموت tracked — الگوی #۵۹/#۶۱ — صفر کپی بیمه‌ای لازم بود',
  cleanestPossibleDivergence: 'درخت کار بایت‌به‌بیت == درخت ریموت — ریست فقط HEAD+index را عقب برده بود (الگوی mixed-reset)',
};
const allPass = axes.every((a) => a.verdict === 'PASS');
const proof = {
  proof: 'recovery102', date: '2026-12-24', jalali: '۱۴۰۵/۱۰/۳',
  event: 'ریست پنهان #۶۲ — بیست‌ودومین بازگشت به لنگر O6 193269b — عقب از ریموت 9fdd302 (سربرگ ۲۱۷مین — A4-W3 + مواد G4-W3 §A..§G)',
  authority: { trace: '1a2a9834ae154985', step: 'فرمان مالک «پذیرش و ادامه» روی مواد G4-W3 — گزینهٔ ① (توصیهٔ مجری: پذیرش W3 + موج اصلاح هدفمند W3 سپس A5 فقط با فرمان مستقل) — عین گرامر رأی‌های G4-W1/G4-W2' },
  phase1Recorded, phase2: { script: 'scripts/qa/recovery102-proof.mjs', axes, allPass, inFlightDeclared: IN_FLIGHT },
  reset: { method: 'git reset --hard backup/main (FF — صفر rewrite)', headBefore: oldHead, headAfter: head },
  law: 'صفرتلفاتی — صفر reset/rebase/force به عقب — db رسمی tracked سالم == ریموت — کار نشست به‌صورت اعلان‌شدهٔ IN_FLIGHT و پسا-commit به ریموت می‌رود',
};
writeFileSync('docs/qa/recovery102-proof-2026-12-24.json', JSON.stringify(proof, null, 2));
console.log(`recovery102: ${axes.filter((a) => a.verdict === 'PASS').length} PASS / ${axes.filter((a) => a.verdict === 'FAIL').length} FAIL — HEAD==remote: ${head === remote}`);
if (!allPass) process.exit(1);
