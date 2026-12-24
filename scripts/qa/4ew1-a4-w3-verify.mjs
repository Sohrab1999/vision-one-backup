#!/usr/bin/env bun
// 4ew1 — A4-W3 — راستی‌آزمایی مستقل مکانیکی صفر-AI (عین الگوی 4ew1-a4-w2-verify).
// بازپیاده‌سازی مستقل — صفر import از اسکریپت‌های translate/sample — باز-محاسبه از مصنوعات اولیه:
//   ۳۰ JSON یونیت tracked A2 + کش FA-NEW متن‌ها+تمرین‌ها + sweep + sample داوری + کش‌های W1/W2 (مرز موج — دست‌خوردهٔ صفر).
// خروجی: docs/qa/4ew1-a4-w3-proof-2026-12-24.json — هر محور PASS/FAIL — هر FAIL ⇒ exit 1.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execSync } from 'node:child_process';

const sh8 = (s) => createHash('sha256').update(s).digest('hex').slice(0, 8);
const sha1h8 = (s) => createHash('sha1').update(s).digest('hex').slice(0, 8);
const norm = (s) => String(s).replace(/\s+/g, ' ').trim();
const fa2enDigits = (s) => String(s).replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0));
const axes = [];
const ax = (id, ok, detail) => { axes.push({ id, verdict: ok ? 'PASS' : 'FAIL', detail }); return ok; };

// ---------- ۱) جمعیت مستقل از ۳۰ یونیت (سطح-فیلد) ----------
const KEY_RE = /^u\d{2}\|(passage\.title|passage\.line\.\d{1,2}|ex\.[A-Z]+\.instruction|ex\.[A-Z]+\.item\.\d{1,3}|rc\.\d{1,2}\.question|rc\.\d{1,2}\.opt\.\d{1,2})$/;
const srcFields = new Map(); // fieldKey -> en (نرمال‌شده)
const srcByKind = {};
let srcNulls = 0;
for (let i = 1; i <= 30; i++) {
  const nn = String(i).padStart(2, '0');
  const u = JSON.parse(readFileSync(`src/data/4ew1/units/4ew1-u${nn}.json`, 'utf8'));
  const put = (k, en, kind) => { if (en == null) { srcNulls++; return; } const d = norm(en); if (!d) { srcNulls++; return; } srcFields.set(k, d); (srcByKind[kind] ??= []).push(k); };
  if (u.passage) {
    if (u.passage.title != null) put(`u${nn}|passage.title`, u.passage.title, 'passage.title');
    u.passage.lines.forEach((l, ii) => put(`u${nn}|passage.line.${ii + 1}`, l, 'passage.line'));
  }
  for (const ex of u.exercises || []) {
    put(`u${nn}|ex.${ex.label}.instruction`, ex.instruction, 'ex.instruction');
    (ex.items || []).forEach((it, ii) => put(`u${nn}|ex.${ex.label}.item.${ii + 1}`, it, 'ex.item'));
  }
  for (const rc of u.readingComprehension || []) {
    put(`u${nn}|rc.${rc.n}.question`, rc.question, 'rc.question');
    (rc.options || []).forEach((o, ii) => put(`u${nn}|rc.${rc.n}.opt.${ii + 1}`, o, 'rc.opt'));
  }
}
const srcChars = [...srcFields.values()].reduce((a, v) => a + v.length, 0);
ax('census-population', srcFields.size === 2405 && srcChars === 128320 && srcNulls === 0,
  { fieldSegments: srcFields.size, fieldChars: srcChars, nulls: srcNulls });
const kindDist = Object.fromEntries(Object.entries(srcByKind).map(([k, v]) => [k, v.length]));
ax('census-kind-dist', kindDist['passage.title'] === 30 && kindDist['passage.line'] === 222 && kindDist['ex.instruction'] === 91 && kindDist['ex.item'] === 1432 && kindDist['rc.question'] === 150 && kindDist['rc.opt'] === 480,
  kindDist);
const uniqSrc = new Map();
for (const [k, v] of srcFields) { const h = sha1h8(v); (uniqSrc.get(h) ?? uniqSrc.set(h, []).get(h)).push(k); }
ax('census-unique', uniqSrc.size === 2304, { unique: uniqSrc.size });
const uniqChars = [...uniqSrc.entries()].reduce((a, [h, ks]) => a + srcFields.get(ks[0]).length, 0);
ax('census-unique-chars', uniqChars === 123982, { uniqueChars: uniqChars });

// ---------- ۲) کش FA-NEW متن‌ها+تمرین‌ها ----------
const cache = JSON.parse(readFileSync('docs/qa/4ew1-a4-w3-fa-2026-12-24.json', 'utf8'));
const us = cache.uniqueStrings ?? {};
const segs = cache.segments ?? {};
const usKeys = Object.keys(us);
const segKeys = Object.keys(segs);
ax('cache-status-complete', cache.status === 'A4-FA-NEW-w3-complete' && cache.faNew === 2405 && cache.faReviewed === 0,
  { status: cache.status, faNew: cache.faNew, faReviewed: cache.faReviewed });
ax('cache-coverage', usKeys.length === 2304 && usKeys.every((k) => typeof us[k].fa === 'string' && us[k].fa.trim()),
  { uniqueStrings: usKeys.length, missingFa: usKeys.filter((k) => !us[k]?.fa?.trim()).length });
ax('cache-contract', cache.contract === '4ew1-a4-fa-w3-v1' && cache.cls === 'FA-NEW' && cache.phase === 'A4-W3',
  { contract: cache.contract, cls: cache.cls, phase: cache.phase });
ax('cache-owner-command', cache.ownerCommand?.trace === '1a2a7f811b1ab951',
  { trace: cache.ownerCommand?.trace, vote: (cache.ownerCommand?.vote ?? '').slice(0, 60) });

// ---------- ۳) ورباتیم EN سطح-فیلد (باز-تطبیق با مبدأ) ----------
let verbatimBad = [], keyFormatBad = [], gridMissing = [];
for (const k of segKeys) {
  if (!KEY_RE.test(k)) { keyFormatBad.push(k); continue; }
  const s = srcFields.get(k);
  if (!s) { verbatimBad.push({ k, why: 'not-in-source' }); continue; }
  if (segs[k].en !== s) verbatimBad.push({ k, why: 'en-mismatch' });
}
const segKeySet = new Set(segKeys);
for (const k of srcFields.keys()) if (!segKeySet.has(k)) gridMissing.push(k);
ax('verbatim-en-field-level', verbatimBad.length === 0 && gridMissing.length === 0 && keyFormatBad.length === 0,
  { bad: verbatimBad.length, missing: gridMissing.length, keyFormatBad: keyFormatBad.length });

// ---------- ۴) یکتا↔فیلد (fanout integrity) ----------
let fanoutBad = 0, fanoutTotal = 0;
for (const [h, g] of Object.entries(us)) {
  const fields = g.fields ?? [];
  fanoutTotal += fields.length;
  const expectFields = uniqSrc.get(h) ?? [];
  if (fields.length !== expectFields.length || fields.some((f) => !expectFields.includes(f))) fanoutBad++;
  if (us[h].en !== (srcFields.get(fields[0] ?? '') ?? us[h].en)) fanoutBad++;
}
ax('unique-fanout-integrity', fanoutBad === 0 && fanoutTotal === 2405 && usKeys.length === 2304,
  { bad: fanoutBad, fanoutTotal, uniqueKeys: usKeys.length });

// ---------- ۵) آشکارسازهای سه‌کلاسه (باز-محاسبهٔ مستقل) ----------
const quoteNorm = (s) => String(s).replace(/[\u2018\u2019\u02BC\u201C\u201D"'«»]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
const scripts = { cyrillic: /[\u0400-\u04FF]/, cjk: /[\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]/, greek: /[\u0370-\u03FF]/, thai: /[\u0E00-\u0E7F]/, devanagari: /[\u0900-\u097F]/, hebrew: /[\u0590-\u05FF]/, armenian: /[\u0530-\u058F]/, georgian: /[\u10A0-\u10FF]/, fullwidth: /[\uFF01-\uFF60]/ };
const PURE_NUM = /^[\d\s.,:;()\-–—+%°'"«»]+$/u;
let untranslated = [], foreign = [], mixed = [], intra = [];
for (const [h, g] of Object.entries(us)) {
  const fa = g.fa ?? '';
  if (!fa) continue;
  if (!PURE_NUM.test(g.en) && quoteNorm(fa) === quoteNorm(g.en)) untranslated.push(h);
  for (const [nm, re] of Object.entries(scripts)) if (re.test(fa)) foreign.push(`${h}:${nm}`);
  const lat = (fa.match(/[A-Za-z]/g) || []).length;
  const letters = (fa.match(/\p{L}/gu) || []).length;
  if (letters > 0 && lat / letters > 0.5 && lat > 12) mixed.push(h);
  if (/[\u0600-\u06FF][A-Za-z]|[A-Za-z][\u0600-\u06FF]/u.test(fa.replace(/https?:\/\/\S*/g, ''))) intra.push(h);
}
const sweep = JSON.parse(readFileSync('docs/qa/4ew1-a4-w3-sweep-2026-12-24.json', 'utf8'));
const swCounts = {
  untranslated: (sweep.detectors?.untranslated ?? []).length,
  foreignScript: (sweep.detectors?.foreignScript ?? []).length,
  mixedRatio: (sweep.detectors?.mixedRatio ?? []).length,
  intraWordLatin: (sweep.detectors?.intraWordLatin ?? []).length,
};
const mine = { untranslated: untranslated.length, foreignScript: foreign.length, mixedRatio: mixed.length, intraWordLatin: intra.length };
ax('detectors-independent-recompute',
  mine.untranslated === swCounts.untranslated && mine.foreignScript === swCounts.foreignScript &&
  mine.mixedRatio === swCounts.mixedRatio && mine.intraWordLatin === swCounts.intraWordLatin,
  { mine, sweep: swCounts });

// ---------- ۶) سنجه‌های R10 (باز-محاسبهٔ مستقل روی مصداق‌های سطح-فیلد — فن‌اوت) ----------
let boldChecked = 0, boldEnTotal = 0, boldFaTotal = 0, boldBad = 0;
let blanksChecked = 0, blanksBad = 0;
let numChecked = 0, numBad = 0;
let ldChecked = 0, ldBad = 0;
let cbChecked = 0, cbBad = 0;
let qmarkChecked = 0, qmarkLost = 0;
for (const [h, g] of Object.entries(us)) {
  for (const _fk of (g.fields ?? [])) {
    const en = g.en, fa = g.fa;
    const pairsEn = (en.match(/\*\*/g) || []).length;
    if (pairsEn >= 2) { boldChecked++; boldEnTotal += pairsEn / 2; boldFaTotal += (fa.match(/\*\*/g) || []).length / 2; if ((fa.match(/\*\*/g) || []).length !== pairsEn) boldBad++; }
    const bEn = (en.match(/_{3,}/g) || []).length;
    if (bEn > 0) { blanksChecked++; if ((fa.match(/_{3,}/g) || []).length !== bEn) blanksBad++; }
    const mEn = en.match(/^(\d+)\s*([.)])/);
    if (mEn) { numChecked++; const mFa = fa2enDigits(fa).match(/^(\d+)\s*([.)])/); if (!mFa || mFa[1] !== mEn[1] || mFa[2] !== mEn[2]) numBad++; }
    const ldEn = (en.match(/\b[abcd]\./g) || []).length;
    if (ldEn >= 2) { ldChecked++; const ldFa = (fa2enDigits(fa).match(/\b[abcd]\./g) || []).length; if (ldFa !== ldEn) ldBad++; }
    const cbEn = (en.match(/☐/g) || []).length;
    if (cbEn > 0) { cbChecked++; if ((fa.match(/☐/g) || []).length !== cbEn) cbBad++; }
    if (/\[؟\]/.test(en)) { qmarkChecked++; if (!/\[؟\]/.test(fa)) qmarkLost++; }
  }
}
const swR10 = sweep.r10 ?? {};
ax('r10-bold-pairs', boldChecked === (swR10.boldPairsChecked ?? -1) && boldBad === (swR10.boldPairMismatch ?? []).length && boldEnTotal === (swR10.boldPairTotalEn ?? -1) && boldFaTotal === (swR10.boldPairTotalFa ?? -1),
  { mine: { checked: boldChecked, enPairs: boldEnTotal, faPairs: boldFaTotal, bad: boldBad }, sweep: { checked: swR10.boldPairsChecked, en: swR10.boldPairTotalEn, fa: swR10.boldPairTotalFa, bad: (swR10.boldPairMismatch ?? []).length } });
ax('r10-blanks', blanksChecked === (swR10.blanksChecked ?? -1) && blanksBad === (swR10.blankMismatch ?? []).length,
  { mine: { checked: blanksChecked, bad: blanksBad }, sweep: { checked: swR10.blanksChecked, bad: (swR10.blankMismatch ?? []).length } });
ax('r10-number-prefix', numChecked === (swR10.numberPrefixChecked ?? -1) && numBad === (swR10.numberPrefixMismatch ?? []).length,
  { mine: { checked: numChecked, bad: numBad }, sweep: { checked: swR10.numberPrefixChecked, bad: (swR10.numberPrefixMismatch ?? []).length } });
ax('r10-letter-dot', ldChecked === (swR10.letterDotChecked ?? -1) && ldBad === (swR10.letterDotMismatch ?? []).length,
  { mine: { checked: ldChecked, bad: ldBad }, sweep: { checked: swR10.letterDotChecked, bad: (swR10.letterDotMismatch ?? []).length } });
ax('r10-checkbox', cbChecked === (swR10.checkboxChecked ?? -1) && cbBad === (swR10.checkboxMismatch ?? []).length,
  { mine: { checked: cbChecked, bad: cbBad }, sweep: { checked: swR10.checkboxChecked, bad: (swR10.checkboxMismatch ?? []).length } });
ax('r10-qmark', qmarkChecked === (swR10.qmarkChecked ?? -1) && qmarkLost === (swR10.qmarkLost ?? -1),
  { mine: { checked: qmarkChecked, lost: qmarkLost }, sweep: { checked: swR10.qmarkChecked, lost: swR10.qmarkLost } });

// ---------- ۷) داوری نمونه ----------
const sample = JSON.parse(readFileSync('docs/qa/4ew1-a4-w3-fa-sample-2026-12-24.json', 'utf8'));
const res = sample.results ?? {};
const nExpect = Math.min(2304, Math.round(384 / (1 + 383 / 2304)));
ax('judge-sample-complete', sample.population?.N === 2304 && sample.population?.n === nExpect &&
  res.judgedCount === nExpect && res.unjudgedCount === 0,
  { N: sample.population?.N, n: sample.population?.n, expected_n: nExpect, judged: res.judgedCount, unjudged: res.unjudgedCount });
ax('judge-arithmetic', res.passCount + res.failCount === res.judgedCount && Math.abs((res.failRate ?? 0) - res.failCount / res.judgedCount) < 5e-4,
  { pass: res.passCount, fail: res.failCount, rate: res.failRate });
ax('judge-stop-line', res.stopRule?.threshold === 0.25 && res.stopRule?.exceeded === ((res.failRate ?? 1) > 0.25),
  { threshold: res.stopRule?.threshold, exceeded: res.stopRule?.exceeded, rate: res.failRate });

// ---------- ۸) مرز دامنه (صفر نشت OUT) ----------
const outLeak = segKeys.filter((k) => !KEY_RE.test(k));
ax('scope-out-zero-leak', outLeak.length === 0 && cache.scope?.out?.length >= 10,
  { leak: outLeak.length, outList: cache.scope?.out?.length ?? 0 });

// ---------- ۹) UNWIRED ایستا (صفر ارجاع 4ew1 خارج src/data/4ew1 + صفر seed) ----------
const rgQuiet = (cmd) => { try { return execSync(cmd, { encoding: 'utf8' }).trim(); } catch (e) { return e.stdout?.trim() ?? ''; } };
const rg = rgQuiet(`rg -l "4ew1" src --glob '!src/data/4ew1/**'`); // صفر نتیجه = exit 1 = خروجی خالی (مطلوب)
const seedScan = rgQuiet(`rg -c '"(answer|answerKey|correctAnswer|answer_key)"\\s*:' src/data/4ew1`);
ax('unwired-static', rg === '' && seedScan === '',
  { outsideRefs: rg || '0', answerFields: seedScan || '0' });

// ---------- ۱۰) مرز موج W1/W2 (کش‌ها دست‌خوردهٔ صفر — blob کامیت‌شده == دیسک) ----------
const byteEq = (p) => { try { return execSync(`git show HEAD:${p}`, { maxBuffer: 1024 * 1024 * 64, encoding: 'buffer' }).equals(readFileSync(p)); } catch { return false; } };
ax('w1-wave-boundary-untouched',
  byteEq('docs/qa/4ew1-a4-w1-fa-2026-12-23.json') && byteEq('docs/qa/4ew1-a4-w1-sweep-2026-12-23.json') && byteEq('docs/qa/4ew1-a4-w1-case-registry-2026-12-23.json'),
  { cache: byteEq('docs/qa/4ew1-a4-w1-fa-2026-12-23.json'), sweep: byteEq('docs/qa/4ew1-a4-w1-sweep-2026-12-23.json'), registry: byteEq('docs/qa/4ew1-a4-w1-case-registry-2026-12-23.json') });
ax('w2-wave-boundary-untouched',
  byteEq('docs/qa/4ew1-a4-w2-fa-2026-12-23.json') && byteEq('docs/qa/4ew1-a4-w2-sweep-2026-12-23.json') && byteEq('docs/qa/4ew1-a4-w2-case-registry-2026-12-24.json') && byteEq('docs/qa/4ew1-a4-w2-repair-sweep-2026-12-24.json'),
  { cache: byteEq('docs/qa/4ew1-a4-w2-fa-2026-12-23.json'), sweep: byteEq('docs/qa/4ew1-a4-w2-sweep-2026-12-23.json'), registry: byteEq('docs/qa/4ew1-a4-w2-case-registry-2026-12-24.json'), repairSweep: byteEq('docs/qa/4ew1-a4-w2-repair-sweep-2026-12-24.json') });

// ---------- ۱۱) شناسنامه‌ها ----------
const fa = readFileSync('docs/qa/4ew1-a4-w3-fa-2026-12-24.json');
const swF = readFileSync('docs/qa/4ew1-a4-w3-sweep-2026-12-24.json');
const smF = readFileSync('docs/qa/4ew1-a4-w3-fa-sample-2026-12-24.json');
const identities = {
  faCache: { sha256_8: sh8(fa), bytes: fa.length },
  sweep: { sha256_8: sh8(swF), bytes: swF.length },
  sample: { sha256_8: sh8(smF), bytes: smF.length },
};

const proof = {
  proof: '4ew1-a4-w3-independent-verify',
  date: '2026-12-24',
  jalali: '۱۴۰۵/۱۰/۳',
  charter: 'docs/qa/4ew1-a4-translation-plan-2026-12-23.md (§۱-۴ موج W3 — قرارداد 4ew1-a4-fa-w3-v1)',
  ownerCommand: { trace: '1a2a7f811b1ab951', vote: 'فرمان مستقل مالک W3: موافقم ومیپذیرم / گام بعدی رو شروع کن + نقشه راه + الزام ۱۰بندی — زیر سربرگ تأیید-قفل W3 — عین گرامر فرمان W2 (1a2a319d93e96899) و رأی G4-W2 ① («سپس موج W3 فقط با فرمان مستقل مالک» — 1a2a7676814395f9)' },
  preStep: { recovery101: 'docs/qa/recovery101-proof-2026-12-24.json — HEAD 2a64aef == remote (ریست پنهان #۶۱ — صفرتلفاتی — ۸ PASS/۰ FAIL)' },
  script: 'scripts/qa/4ew1-a4-w3-verify.mjs (independent — zero import from translate/sample)',
  law: 'پوشش ≠ صحت — کلاس FA-NEW — FA-REVIEWED صفر — داوری ماشینی نه انسانی — تعمیر یافته‌ها فقط با رأی G4-W3 مالک — A5 (سیم‌کشی/seed/رجیستری) فقط با فرمان صریح بعدی مالک',
  axes,
  identities,
};
const passed = axes.filter((a) => a.verdict === 'PASS').length;
const failed = axes.filter((a) => a.verdict === 'FAIL');
writeFileSync('docs/qa/4ew1-a4-w3-proof-2026-12-24.json', JSON.stringify(proof, null, 2));
console.log(`4ew1-a4-w3 verify: ${passed} PASS / ${failed.length} FAIL`);
for (const f of failed) console.log(`  FAIL ${f.id}: ${JSON.stringify(f.detail)}`);
if (failed.length) process.exit(1);
