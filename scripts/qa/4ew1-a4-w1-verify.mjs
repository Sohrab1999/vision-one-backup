#!/usr/bin/env bun
// 4ew1 — A4-W1 — راستی‌آزمایی مستقل مکانیکی صفر-AI (عین الگوی 4ew1-a3-independent-verify / 4ew1-g2-independent-verify).
// بازپیاده‌سازی مستقل — صفر import از اسکریپت‌های translate/sample — باز-محاسبه از مصنوعات اولیه:
//   ۳۰ JSON یونیت tracked A2 + کش FA-NEW + sweep + sample داوری.
// خروجی: docs/qa/4ew1-a4-w1-proof-2026-12-23.json — هر محور PASS/FAIL — هر FAIL ⇒ exit 1.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const sh8 = (s) => createHash('sha256').update(s).digest('hex').slice(0, 8);
const sha1h8 = (s) => createHash('sha1').update(s).digest('hex').slice(0, 8);
const norm = (s) => String(s).replace(/\s+/g, ' ').trim();
const axes = [];
const ax = (id, ok, detail) => { axes.push({ id, verdict: ok ? 'PASS' : 'FAIL', detail }); return ok; };
let hardFail = false;

// ---------- ۱) جمعیت مستقل از ۳۰ یونیت ----------
const srcDefs = new Map(); // fieldKey -> {en, word, unit, idx}
const nulls = [];
for (let i = 1; i <= 30; i++) {
  const u = JSON.parse(readFileSync(`src/data/4ew1/units/4ew1-u${String(i).padStart(2, '0')}.json`, 'utf8'));
  if (u.words.length !== 20) throw new Error(`unit ${i} words != 20`);
  for (const w of u.words) {
    const k = `u${String(i).padStart(2, '0')}|w.${w.idx}.definition`;
    if (w.definition == null) { nulls.push({ key: k, word: w.word }); continue; }
    srcDefs.set(k, { en: norm(w.definition), word: w.word, unit: i, idx: w.idx });
  }
}
const srcChars = [...srcDefs.values()].reduce((a, v) => a + v.en.length, 0);
ax('census-population', srcDefs.size === 599 && srcChars === 32986, { fieldSegments: srcDefs.size, fieldChars: srcChars });
const uniqSrc = new Map();
for (const [k, v] of srcDefs) { const h = sha1h8(v.en); (uniqSrc.get(h) ?? uniqSrc.set(h, []).get(h)).push(k); }
ax('census-unique', uniqSrc.size === 599, { unique: uniqSrc.size });
ax('census-null-single', nulls.length === 1 && nulls[0].key === 'u03|w.11.definition' && nulls[0].word === 'photograph', nulls[0] ?? null);

// ---------- ۲) کش FA-NEW ----------
const cache = JSON.parse(readFileSync('docs/qa/4ew1-a4-w1-fa-2026-12-23.json', 'utf8'));
const us = cache.uniqueStrings ?? {};
const segs = cache.segments ?? {};
const usKeys = Object.keys(us);
const segKeys = Object.keys(segs);
ax('cache-status-complete', cache.status === 'A4-FA-NEW-w1-complete' && cache.faNew === 599 && cache.faReviewed === 0,
  { status: cache.status, faNew: cache.faNew, faReviewed: cache.faReviewed });
ax('cache-coverage', usKeys.length === 599 && usKeys.every((k) => typeof us[k].fa === 'string' && us[k].fa.trim()),
  { uniqueStrings: usKeys.length, missingFa: usKeys.filter((k) => !us[k]?.fa?.trim()).length });
ax('cache-contract', cache.contract === '4ew1-a4-fa-w1-v1' && cache.cls === 'FA-NEW' && cache.phase === 'A4-W1',
  { contract: cache.contract, cls: cache.cls, phase: cache.phase });

// ---------- ۳) ورباتیم EN سطح-فیلد (باز-تطبیق با مبدأ) ----------
let verbatimBad = [], keyFormatBad = [], gridMissing = [];
const keyRe = /^u\d{2}\|w\.([1-9]|1\d|20)\.definition$/;
for (const k of segKeys) {
  if (!keyRe.test(k)) { keyFormatBad.push(k); continue; }
  const s = srcDefs.get(k);
  if (!s) { verbatimBad.push({ k, why: 'not-in-source' }); continue; }
  if (segs[k].en !== s.en) verbatimBad.push({ k, why: 'en-mismatch' });
}
const segKeySet = new Set(segKeys);
for (const k of srcDefs.keys()) if (!segKeySet.has(k)) gridMissing.push(k);
ax('verbatim-en-field-level', verbatimBad.length === 0 && gridMissing.length === 0 && keyFormatBad.length === 0,
  { bad: verbatimBad.length, missing: gridMissing.length, keyFormatBad: keyFormatBad.length });

// ---------- ۴) یکتا↔فیلد (fanout integrity) ----------
let fanoutBad = 0, fanoutTotal = 0;
for (const [h, g] of Object.entries(us)) {
  const fields = g.fields ?? [];
  fanoutTotal += fields.length;
  const expectFields = uniqSrc.get(h) ?? [];
  if (fields.length !== expectFields.length || fields.some((f) => !expectFields.includes(f))) fanoutBad++;
  if (us[h].en !== norm(srcDefs.get(fields[0] ?? '')?.en ?? us[h].en)) fanoutBad++;
}
ax('unique-fanout-integrity', fanoutBad === 0 && fanoutTotal === 599 && usKeys.length === 599,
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
const sweep = JSON.parse(readFileSync('docs/qa/4ew1-a4-w1-sweep-2026-12-23.json', 'utf8'));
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

// ---------- ۶) R10 bold (باز-محاسبهٔ مستقل) ----------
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
  boldEnTotal === (swBold.boldPairTotalEn ?? -1) && boldFaTotal === (swBold.boldPairTotalFa ?? -1) && boldEnTotal === 520,
  { mine: { checked: boldChecked, enPairs: boldEnTotal, faPairs: boldFaTotal, bad: boldBad.length }, sweep: { checked: swBold.boldPairsChecked, en: swBold.boldPairTotalEn, fa: swBold.boldPairTotalFa, bad: (swBold.boldPairMismatch ?? []).length } });

// ---------- ۷) داوری نمونه ----------
const sample = JSON.parse(readFileSync('docs/qa/4ew1-a4-w1-fa-sample-2026-12-23.json', 'utf8'));
const res = sample.results ?? {};
const nExpect = Math.min(599, Math.round(384 / (1 + 383 / 599)));
ax('judge-sample-complete', sample.population?.N === 599 && sample.population?.n === nExpect &&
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
const { execSync } = await import('node:child_process');
const rgQuiet = (cmd) => { try { return execSync(cmd, { encoding: 'utf8' }).trim(); } catch (e) { return e.stdout?.trim() ?? ''; } };
const rg = rgQuiet(`rg -l "4ew1" src --glob '!src/data/4ew1/**'`); // صفر نتیجه = exit 1 = خروجی خالی (مطلوب)
const seedScan = rgQuiet(`rg -c '"(answer|answerKey|correctAnswer|answer_key)"\\s*:' src/data/4ew1`);
ax('unwired-static', rg === '' && seedScan === '',
  { outsideRefs: rg || '0', answerFields: seedScan || '0' });

// ---------- ۱۰) شناسنامه‌ها ----------
const fa = readFileSync('docs/qa/4ew1-a4-w1-fa-2026-12-23.json');
const swF = readFileSync('docs/qa/4ew1-a4-w1-sweep-2026-12-23.json');
const smF = readFileSync('docs/qa/4ew1-a4-w1-fa-sample-2026-12-23.json');
const identities = {
  faCache: { sha256_8: sh8(fa), bytes: fa.length },
  sweep: { sha256_8: sh8(swF), bytes: swF.length },
  sample: { sha256_8: sh8(smF), bytes: smF.length },
};

const proof = {
  proof: '4ew1-a4-w1-independent-verify',
  date: '2026-12-23',
  jalali: '۱۴۰۵/۱۰/۲',
  charter: 'docs/qa/4ew1-a4-translation-plan-2026-12-23.md',
  ownerCommand: { trace: '1a2a209a1f4b4c31', vote: 'A4 FA-NEW W1→W2→W3 — گام بعدی رو شروع کن + نقشه راه + الزام ۱۰بندی' },
  preStep: { recovery97: 'docs/qa/recovery97-proof-phase1/2-2026-12-23.json — HEAD 4b5b3db == remote' },
  script: 'scripts/qa/4ew1-a4-w1-verify.mjs (independent — zero import from translate/sample)',
  law: 'پوشش ≠ صحت — کلاس FA-NEW — FA-REVIEWED صفر — داوری ماشینی نه انسانی — تعمیر یافته‌ها فقط با رأی G4 مالک',
  axes,
  identities,
};
const passed = axes.filter((a) => a.verdict === 'PASS').length;
const failed = axes.filter((a) => a.verdict === 'FAIL');
writeFileSync('docs/qa/4ew1-a4-w1-proof-2026-12-23.json', JSON.stringify(proof, null, 2));
console.log(`4ew1-a4-w1 verify: ${passed} PASS / ${failed.length} FAIL`);
for (const f of failed) console.log(`  FAIL ${f.id}: ${JSON.stringify(f.detail)}`);
if (failed.length) process.exit(1);
