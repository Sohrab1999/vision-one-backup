#!/usr/bin/env bun
// 4ew1 — A4-W2 — راستی‌آزمایی مستقل مکانیکی صفر-AI (عین الگوی 4ew1-a4-w1-verify / 4ew1-a3-independent-verify).
// بازپیاده‌سازی مستقل — صفر import از اسکریپت‌های translate/sample — باز-محاسبه از مصنوعات اولیه:
//   ۳۰ JSON یونیت tracked A2 + کش FA-NEW مثال‌ها + sweep + sample داوری + کش W1 (مرز موج — دست‌خوردهٔ صفر).
// خروجی: docs/qa/4ew1-a4-w2-proof-2026-12-23.json — هر محور PASS/FAIL — هر FAIL ⇒ exit 1.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execSync } from 'node:child_process';

const sh8 = (s) => createHash('sha256').update(s).digest('hex').slice(0, 8);
const sha1h8 = (s) => createHash('sha1').update(s).digest('hex').slice(0, 8);
const norm = (s) => String(s).replace(/\s+/g, ' ').trim();
const axes = [];
const ax = (id, ok, detail) => { axes.push({ id, verdict: ok ? 'PASS' : 'FAIL', detail }); return ok; };

// ---------- ۱) جمعیت مستقل از ۳۰ یونیت ----------
const srcExamples = new Map(); // fieldKey -> {en, word, unit, idx}
const nulls = [];
for (let i = 1; i <= 30; i++) {
  const u = JSON.parse(readFileSync(`src/data/4ew1/units/4ew1-u${String(i).padStart(2, '0')}.json`, 'utf8'));
  if (u.words.length !== 20) throw new Error(`unit ${i} words != 20`);
  for (const w of u.words) {
    const k = `u${String(i).padStart(2, '0')}|w.${w.idx}.example`;
    if (w.example == null) { nulls.push({ key: k, word: w.word }); continue; }
    srcExamples.set(k, { en: norm(w.example), word: w.word, unit: i, idx: w.idx });
  }
}
const srcChars = [...srcExamples.values()].reduce((a, v) => a + v.en.length, 0);
ax('census-population', srcExamples.size === 600 && srcChars === 29291, { fieldSegments: srcExamples.size, fieldChars: srcChars });
const uniqSrc = new Map();
for (const [k, v] of srcExamples) { const h = sha1h8(v.en); (uniqSrc.get(h) ?? uniqSrc.set(h, []).get(h)).push(k); }
ax('census-unique', uniqSrc.size === 600, { unique: uniqSrc.size });
ax('census-null-zero', nulls.length === 0, { nulls: nulls.length });
// bold جفت‌های مبدأ: ۵۲۰ قطعهٔ دارای bold / ۵۲۱ جفت
let srcBoldChecked = 0, srcBoldPairs = 0;
for (const v of srcExamples.values()) {
  const pairs = (v.en.match(/\*\*/g) || []).length;
  if (pairs >= 2) { srcBoldChecked++; srcBoldPairs += pairs / 2; }
}
ax('census-bold-source', srcBoldChecked === 520 && srcBoldPairs === 521, { boldExamples: srcBoldChecked, boldPairs: srcBoldPairs });

// ---------- ۲) کش FA-NEW مثال‌ها ----------
const cache = JSON.parse(readFileSync('docs/qa/4ew1-a4-w2-fa-2026-12-23.json', 'utf8'));
const us = cache.uniqueStrings ?? {};
const segs = cache.segments ?? {};
const usKeys = Object.keys(us);
const segKeys = Object.keys(segs);
ax('cache-status-complete', cache.status === 'A4-FA-NEW-w2-complete' && cache.faNew === 600 && cache.faReviewed === 0,
  { status: cache.status, faNew: cache.faNew, faReviewed: cache.faReviewed });
ax('cache-coverage', usKeys.length === 600 && usKeys.every((k) => typeof us[k].fa === 'string' && us[k].fa.trim()),
  { uniqueStrings: usKeys.length, missingFa: usKeys.filter((k) => !us[k]?.fa?.trim()).length });
ax('cache-contract', cache.contract === '4ew1-a4-fa-w2-v1' && cache.cls === 'FA-NEW' && cache.phase === 'A4-W2',
  { contract: cache.contract, cls: cache.cls, phase: cache.phase });
ax('cache-owner-command', cache.ownerCommand?.trace === '1a2a319d93e96899',
  { trace: cache.ownerCommand?.trace, g4Vote: cache.ownerCommand?.g4Vote?.slice(0, 60) });

// ---------- ۳) ورباتیم EN سطح-فیلد (باز-تطبیق با مبدأ) ----------
let verbatimBad = [], keyFormatBad = [], gridMissing = [];
const keyRe = /^u\d{2}\|w\.([1-9]|1\d|20)\.example$/;
for (const k of segKeys) {
  if (!keyRe.test(k)) { keyFormatBad.push(k); continue; }
  const s = srcExamples.get(k);
  if (!s) { verbatimBad.push({ k, why: 'not-in-source' }); continue; }
  if (segs[k].en !== s.en) verbatimBad.push({ k, why: 'en-mismatch' });
}
const segKeySet = new Set(segKeys);
for (const k of srcExamples.keys()) if (!segKeySet.has(k)) gridMissing.push(k);
ax('verbatim-en-field-level', verbatimBad.length === 0 && gridMissing.length === 0 && keyFormatBad.length === 0,
  { bad: verbatimBad.length, missing: gridMissing.length, keyFormatBad: keyFormatBad.length });

// ---------- ۴) یکتا↔فیلد (fanout integrity) ----------
let fanoutBad = 0, fanoutTotal = 0;
for (const [h, g] of Object.entries(us)) {
  const fields = g.fields ?? [];
  fanoutTotal += fields.length;
  const expectFields = uniqSrc.get(h) ?? [];
  if (fields.length !== expectFields.length || fields.some((f) => !expectFields.includes(f))) fanoutBad++;
  if (us[h].en !== norm(srcExamples.get(fields[0] ?? '')?.en ?? us[h].en)) fanoutBad++;
}
ax('unique-fanout-integrity', fanoutBad === 0 && fanoutTotal === 600 && usKeys.length === 600,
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
const sweep = JSON.parse(readFileSync('docs/qa/4ew1-a4-w2-sweep-2026-12-23.json', 'utf8'));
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

// ---------- ۶) R10 bold (باز-محاسبهٔ مستقل — W2 مبدأ: ۵۲۰ قطعه / ۵۲۱ جفت — وضعیت پیشا-رأی G4-W2: ۲۶ مغایرت ثبت‌شده) ----------
let boldChecked = 0, boldEnTotal = 0, boldFaTotal = 0, boldBad = [];
for (const [h, g] of Object.entries(us)) {
  const pairsEn = (g.en.match(/\*\*/g) || []).length;
  const pairsFa = (g.fa.match(/\*\*/g) || []).length;
  if (pairsEn >= 2) {
    boldChecked++;
    boldEnTotal += pairsEn / 2; boldFaTotal += pairsFa / 2;
    if (pairsFa !== pairsEn) boldBad.push(h);
  }
}
const swBold = sweep.r10 ?? {};
ax('r10-bold-pairs', boldChecked === (swBold.boldPairsChecked ?? -1) && boldBad.length === (swBold.boldPairMismatch ?? []).length &&
  boldEnTotal === (swBold.boldPairTotalEn ?? -1) && boldFaTotal === (swBold.boldPairTotalFa ?? -1) && boldEnTotal === 521,
  { mine: { checked: boldChecked, enPairs: boldEnTotal, faPairs: boldFaTotal, bad: boldBad.length }, sweep: { checked: swBold.boldPairsChecked, en: swBold.boldPairTotalEn, fa: swBold.boldPairTotalFa, bad: (swBold.boldPairMismatch ?? []).length }, note: 'FA جفت ۵۰۹ پیشا-رأی — تعمیر فقط با رأی G4-W2 مالک (عین گرامر W1: ۱۳ مغایرت پیشا-موج اصلاح)' });

// ---------- ۷) داوری نمونه ----------
const sample = JSON.parse(readFileSync('docs/qa/4ew1-a4-w2-fa-sample-2026-12-23.json', 'utf8'));
const res = sample.results ?? {};
const nExpect = Math.min(600, Math.round(384 / (1 + 383 / 600)));
ax('judge-sample-complete', sample.population?.N === 600 && sample.population?.n === nExpect &&
  res.judgedCount === nExpect && res.unjudgedCount === 0,
  { N: sample.population?.N, n: sample.population?.n, expected_n: nExpect, judged: res.judgedCount, unjudged: res.unjudgedCount });
ax('judge-arithmetic', res.passCount + res.failCount === res.judgedCount && Math.abs((res.failRate ?? 0) - res.failCount / res.judgedCount) < 5e-4,
  { pass: res.passCount, fail: res.failCount, rate: res.failRate });
ax('judge-stop-line', res.stopRule?.threshold === 0.25 && res.stopRule?.exceeded === ((res.failRate ?? 1) > 0.25),
  { threshold: res.stopRule?.threshold, exceeded: res.stopRule?.exceeded, rate: res.failRate });

// ---------- ۸) مرز دامنه (صفر نشت OUT) ----------
const outLeak = segKeys.filter((k) => !keyRe.test(k));
ax('scope-out-zero-leak', outLeak.length === 0 && cache.scope?.out?.length >= 10,
  { leak: outLeak.length, outList: cache.scope?.out?.length ?? 0 });

// ---------- ۹) UNWIRED ایستا (صفر ارجاع 4ew1 خارج src/data/4ew1 + صفر seed) ----------
const rgQuiet = (cmd) => { try { return execSync(cmd, { encoding: 'utf8' }).trim(); } catch (e) { return e.stdout?.trim() ?? ''; } };
const rg = rgQuiet(`rg -l "4ew1" src --glob '!src/data/4ew1/**'`); // صفر نتیجه = exit 1 = خروجی خالی (مطلوب)
const seedScan = rgQuiet(`rg -c '"(answer|answerKey|correctAnswer|answer_key)"\\s*:' src/data/4ew1`);
ax('unwired-static', rg === '' && seedScan === '',
  { outsideRefs: rg || '0', answerFields: seedScan || '0' });

// ---------- ۱۰) مرز موج W1 (کش W1 دست‌خوردهٔ صفر — blob کامیت‌شده == دیسک) ----------
const w1Blob = execSync('git show HEAD:docs/qa/4ew1-a4-w1-fa-2026-12-23.json', { maxBuffer: 1024 * 1024 * 64, encoding: 'buffer' });
const w1Disk = readFileSync('docs/qa/4ew1-a4-w1-fa-2026-12-23.json');
const w1SweepBlob = execSync('git show HEAD:docs/qa/4ew1-a4-w1-sweep-2026-12-23.json', { maxBuffer: 1024 * 1024 * 16, encoding: 'buffer' });
const w1SweepDisk = readFileSync('docs/qa/4ew1-a4-w1-sweep-2026-12-23.json');
const w1RegBlob = execSync('git show HEAD:docs/qa/4ew1-a4-w1-case-registry-2026-12-23.json', { maxBuffer: 1024 * 1024 * 16, encoding: 'buffer' });
const w1RegDisk = readFileSync('docs/qa/4ew1-a4-w1-case-registry-2026-12-23.json');
ax('w1-wave-boundary-untouched',
  w1Blob.equals(w1Disk) && w1SweepBlob.equals(w1SweepDisk) && w1RegBlob.equals(w1RegDisk),
  { cache: w1Blob.equals(w1Disk), sweep: w1SweepBlob.equals(w1SweepDisk), registry: w1RegBlob.equals(w1RegDisk) });

// ---------- ۱۱) شناسنامه‌ها ----------
const fa = readFileSync('docs/qa/4ew1-a4-w2-fa-2026-12-23.json');
const swF = readFileSync('docs/qa/4ew1-a4-w2-sweep-2026-12-23.json');
const smF = readFileSync('docs/qa/4ew1-a4-w2-fa-sample-2026-12-23.json');
const identities = {
  faCache: { sha256_8: sh8(fa), bytes: fa.length },
  sweep: { sha256_8: sh8(swF), bytes: swF.length },
  sample: { sha256_8: sh8(smF), bytes: smF.length },
};

const proof = {
  proof: '4ew1-a4-w2-independent-verify',
  date: '2026-12-23',
  jalali: '۱۴۰۵/۱۰/۲',
  charter: 'docs/qa/4ew1-a4-translation-plan-2026-12-23.md (§۳ موج W2 — قرارداد 4ew1-a4-fa-w2-v1)',
  ownerCommand: { trace: '1a2a319d93e96899', vote: 'فرمان مستقل مالک W2: ادامه بده / گام بعدی رو شروع کن + نقشه راه + الزام ۱۰بندی — زیر سربرگ تأیید-قفل W2 — عین گرامر رأی ① («سپس W2 مثال‌ها فقط با فرمان مستقل شما»)' },
  preStep: { recovery99: 'docs/qa/recovery99-proof-2026-12-23.json — HEAD 63b8f58 == remote (ریست پنهان #۵۹ — صفرتلفاتی — ۸ PASS/۰ FAIL)' },
  script: 'scripts/qa/4ew1-a4-w2-verify.mjs (independent — zero import from translate/sample)',
  law: 'پوشش ≠ صحت — کلاس FA-NEW — FA-REVIEWED صفر — داوری ماشینی نه انسانی — تعمیر یافته‌ها فقط با رأی G4-W2 مالک — W3 فقط با فرمان مستقل بعدی مالک',
  axes,
  identities,
};
const passed = axes.filter((a) => a.verdict === 'PASS').length;
const failed = axes.filter((a) => a.verdict === 'FAIL');
writeFileSync('docs/qa/4ew1-a4-w2-proof-2026-12-23.json', JSON.stringify(proof, null, 2));
console.log(`4ew1-a4-w2 verify: ${passed} PASS / ${failed.length} FAIL`);
for (const f of failed) console.log(`  FAIL ${f.id}: ${JSON.stringify(f.detail)}`);
if (failed.length) process.exit(1);
