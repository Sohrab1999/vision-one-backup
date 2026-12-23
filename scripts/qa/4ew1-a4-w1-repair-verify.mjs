#!/usr/bin/env bun
// 4ew1 — A4-W1 — راستی‌آزمایی مستقل پسا-موج اصلاح هدفمند (گزینهٔ ① رأی G4 — trace 1a2a2b714b102d51).
// عین الگوی scripts/qa/4ew1-a4-w1-verify.mjs (صفر import از اسکریپت‌های مجری — باز-محاسبه از مصنوعات اولیه).
// تفاوت با پروب موج: مرجع شمارسش = sweep پسا-موج اصلاح (ALL-ZERO) + زنجیرهٔ حوالهٔ تعمیرها
// (faJudged داوری == before اثبات تعمیر == حالت پیشا-موج؛ cache فعلی == after اثبات) + رجیستری همیشه‌باز.
// پروب موج (4ew1-a4-w1-verify.mjs) دست‌خوردهٔ صفر می‌ماند — مرجع آن sweep پیشا-موج است و پسا-موج
// به‌صورت موردانتظار ۱۳PASS/۲FAIL انحراف-مرجع می‌دهد (ثبت صادقانه در گزارش پسا-موج).
// خروجی: docs/qa/4ew1-a4-w1-repair-verify-proof-2026-12-23.json — هر FAIL ⇒ exit 1.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const sh8 = (s) => createHash('sha256').update(s).digest('hex').slice(0, 8);
const sha1h8 = (s) => createHash('sha1').update(s).digest('hex').slice(0, 8);
const norm = (s) => String(s).replace(/\s+/g, ' ').trim();
const axes = [];
const ax = (id, ok, detail) => { axes.push({ id, verdict: ok ? 'PASS' : 'FAIL', detail }); return ok; };

// ---------- ۱) جمعیت مستقل از ۳۰ یونیت ----------
const srcDefs = new Map();
const nulls = [];
for (let i = 1; i <= 30; i++) {
  const u = JSON.parse(readFileSync(`src/data/4ew1/units/4ew1-u${String(i).padStart(2, '0')}.json`, 'utf8'));
  if (u.words.length !== 20) throw new Error(`unit ${i} words != 20`);
  for (const w of u.words) {
    const k = `u${String(i).padStart(2, '0')}|w.${w.idx}.definition`;
    if (w.definition == null) { nulls.push({ key: k, word: w.word }); continue; }
    srcDefs.set(k, { en: norm(w.definition), word: w.word });
  }
}
const srcChars = [...srcDefs.values()].reduce((a, v) => a + v.en.length, 0);
ax('census-population', srcDefs.size === 599 && srcChars === 32986, { fieldSegments: srcDefs.size, fieldChars: srcChars });
const uniqSrc = new Map();
for (const [k, v] of srcDefs) { const h = sha1h8(v.en); (uniqSrc.get(h) ?? uniqSrc.set(h, []).get(h)).push(k); }
ax('census-unique', uniqSrc.size === 599, { unique: uniqSrc.size });
ax('census-null-single', nulls.length === 1 && nulls[0].key === 'u03|w.11.definition' && nulls[0].word === 'photograph', nulls[0] ?? null);

// ---------- ۲) کش FA-NEW پسا-موج ----------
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
const rep = cache.meta?.repair ?? {};
ax('cache-repair-authority', rep.authority?.trace === '1a2a2b714b102d51' && rep.mechanicalDefinitive === 13 && rep.apiRetranslateOrFallback === 1,
  { trace: rep.authority?.trace, mechanical: rep.mechanicalDefinitive, api: rep.apiRetranslateOrFallback });

// ---------- ۳) ورباتیم EN سطح-فیلد + fanout ----------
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

// ---------- ۴) آشکارسازها + R10 — مرجع = sweep پسا-موج اصلاح (ALL-ZERO) ----------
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
const repSweep = JSON.parse(readFileSync('docs/qa/4ew1-a4-w1-repair-sweep-2026-12-23.json', 'utf8'));
const swCounts = {
  untranslated: (repSweep.detectors?.untranslated ?? []).length,
  foreignScript: (repSweep.detectors?.foreignScript ?? []).length,
  mixedRatio: (repSweep.detectors?.mixedRatio ?? []).length,
  intraWordLatin: (repSweep.detectors?.intraWordLatin ?? []).length,
};
const mine = { untranslated: untranslated.length, foreignScript: foreign.length, mixedRatio: mixed.length, intraWordLatin: intra.length };
ax('post-repair-detectors-all-zero',
  mine.untranslated === 0 && mine.foreignScript === 0 && mine.mixedRatio === 0 && mine.intraWordLatin === 0 &&
  swCounts.untranslated === 0 && swCounts.foreignScript === 0 && swCounts.mixedRatio === 0 && swCounts.intraWordLatin === 0 &&
  repSweep.allZero === true,
  { mine, repairSweep: swCounts, allZero: repSweep.allZero });
let boldChecked = 0, boldEnTotal = 0, boldFaTotal = 0, boldBad = [];
for (const [h, g] of Object.entries(us)) {
  const pairsEn = (g.en.match(/\*\*/g) || []).length;
  const pairsFa = ((g.fa ?? '').match(/\*\*/g) || []).length;
  if (pairsEn >= 2) {
    boldChecked++;
    boldEnTotal += pairsEn / 2; boldFaTotal += pairsFa / 2;
    if (pairsFa !== pairsEn) boldBad.push(h);
  }
}
const swBold = repSweep.r10 ?? {};
ax('post-repair-bold-parity', boldChecked === 519 && boldBad.length === 0 && boldEnTotal === 520 && boldFaTotal === 520 &&
  swBold.boldPairTotalFa === 520 && (swBold.boldPairMismatch ?? []).length === 0,
  { mine: { checked: boldChecked, enPairs: boldEnTotal, faPairs: boldFaTotal, bad: boldBad.length }, repairSweep: { en: swBold.boldPairTotalEn, fa: swBold.boldPairTotalFa, bad: (swBold.boldPairMismatch ?? []).length } });

// ---------- ۵) زنجیرهٔ حوالهٔ تعمیرها (proof ↔ cache ↔ registry) ----------
const proof = JSON.parse(readFileSync('docs/qa/4ew1-a4-w1-repair-proof-2026-12-23.json', 'utf8'));
const details = proof.repairs?.detail ?? [];
let chainBad = [];
for (const r of details) {
  const cur = us[r.h]?.fa;
  if (cur !== r.after) chainBad.push({ h: r.h, why: 'cache!=after' });
}
ax('repair-chain-cache-equals-after', details.length === 14 && chainBad.length === 0,
  { total: details.length, bad: chainBad });

// ---------- ۶) رجیستری همیشه‌باز ----------
const registry = JSON.parse(readFileSync('docs/qa/4ew1-a4-w1-case-registry-2026-12-23.json', 'utf8'));
const sample = JSON.parse(readFileSync('docs/qa/4ew1-a4-w1-fa-sample-2026-12-23.json', 'utf8'));
const sampleFails = (sample.sample ?? []).filter((x) => x.verdict && x.verdict !== 'pass');
const regCases = registry.cases ?? [];
const allOpen = regCases.every((c) => c.status === 'OPEN');
const gkMatch = regCases.length === sampleFails.length &&
  regCases.every((c, i) => c.gk === sampleFails[i].gk && c.sampleId === sampleFails[i].id && c.judgeReason === sampleFails[i].reason);
let faCurBad = 0, faJudgedBad = 0, judgedBeforeBad = 0;
const beforeByH = new Map(details.map((r) => [r.h, r.before]));
for (const c of regCases) {
  if (us[c.gk]?.fa !== c.faCurrent) faCurBad++;
  const judgedNow = (sample.sample ?? []).find((x) => x.gk === c.gk)?.fa;
  if (judgedNow !== c.faJudged) faJudgedBad++;
  if (c.repairApplied && beforeByH.get(c.gk) !== c.faJudged) judgedBeforeBad++;
}
ax('registry-open-54', registry.totalCases === 54 && regCases.length === 54 && allOpen && registry.protocol?.includes('همیشه‌باز'),
  { total: registry.totalCases, allOpen });
ax('registry-fidelity', gkMatch && faCurBad === 0 && faJudgedBad === 0 && judgedBeforeBad === 0,
  { gkReasonMatch: gkMatch, faCurrentBad: faCurBad, faJudgedBad: faJudgedBad, judgedEqualsRepairBefore: judgedBeforeBad });

// ---------- ۷) داوری تاریخی دست‌خوردهٔ صفر ----------
const res = sample.results ?? {};
const nExpect = Math.min(599, Math.round(384 / (1 + 383 / 599)));
ax('judge-sample-historical-intact', sample.population?.N === 599 && sample.population?.n === nExpect &&
  res.judgedCount === nExpect && res.failCount === 54 && res.passCount === 180,
  { N: sample.population?.N, n: sample.population?.n, judged: res.judgedCount, fail: res.failCount });

// ---------- ۸) sweep پیشا-موج به‌عنوان شواهد تاریخی دست‌خوردهٔ صفر ----------
const preSweep = JSON.parse(readFileSync('docs/qa/4ew1-a4-w1-sweep-2026-12-23.json', 'utf8'));
ax('pre-repair-sweep-historical-intact',
  (preSweep.detectors?.foreignScript ?? []).length === 1 && (preSweep.r10?.boldPairMismatch ?? []).length === 13 &&
  preSweep.r10?.boldPairTotalEn === 520 && preSweep.r10?.boldPairTotalFa === 517,
  { foreign: (preSweep.detectors?.foreignScript ?? []).length, boldBad: (preSweep.r10?.boldPairMismatch ?? []).length, en: preSweep.r10?.boldPairTotalEn, fa: preSweep.r10?.boldPairTotalFa });

// ---------- ۹) مرز دامنه + UNWIRED ----------
const outLeak = segKeys.filter((k) => !keyRe.test(k));
ax('scope-out-zero-leak', outLeak.length === 0 && (cache.scope?.out?.length ?? 0) >= 10,
  { leak: outLeak.length, outList: cache.scope?.out?.length ?? 0 });
const { execSync } = await import('node:child_process');
const rgQuiet = (cmd) => { try { return execSync(cmd, { encoding: 'utf8' }).trim(); } catch (e) { return e.stdout?.trim() ?? ''; } };
const rg = rgQuiet(`rg -l "4ew1" src --glob '!src/data/4ew1/**'`);
const seedScan = rgQuiet(`rg -c '"(answer|answerKey|correctAnswer|answer_key)"\\s*:' src/data/4ew1`);
ax('unwired-static', rg === '' && seedScan === '',
  { outsideRefs: rg || '0', answerFields: seedScan || '0' });

// ---------- ۱۰) شناسنامه‌ها ----------
const fa = readFileSync('docs/qa/4ew1-a4-w1-fa-2026-12-23.json');
const rsF = readFileSync('docs/qa/4ew1-a4-w1-repair-sweep-2026-12-23.json');
const rgF = readFileSync('docs/qa/4ew1-a4-w1-case-registry-2026-12-23.json');
const rpF = readFileSync('docs/qa/4ew1-a4-w1-repair-proof-2026-12-23.json');
const identities = {
  faCache: { sha256_8: sh8(fa), bytes: fa.length },
  repairSweep: { sha256_8: sh8(rsF), bytes: rsF.length },
  caseRegistry: { sha256_8: sh8(rgF), bytes: rgF.length },
  repairProof: { sha256_8: sh8(rpF), bytes: rpF.length },
};

const out = {
  proof: '4ew1-a4-w1-repair-independent-verify',
  date: '2026-12-23',
  jalali: '۱۴۰۵/۱۰/۲',
  authority: { trace: '1a2a2b714b102d51', option: '① پذیرش W1 + موج اصلاح هدفمند', vote: 'مجاز - پذیرش' },
  decisionDoc: 'docs/qa/4ew1-g4-decision-2026-12-23.md',
  script: 'scripts/qa/4ew1-a4-w1-repair-verify.mjs (independent — zero import from executor scripts)',
  law: 'کلاس پابرجا FA-NEW — پوشش ≠ صحت — FA-REVIEWED صفر — رجیستری همیشه‌باز (بستن فقط با داوری انسانی مالک) — صفر نمونه‌گیری مجدد (گزینهٔ ② رأی داده نشد)',
  axes,
  identities,
};
const passed = axes.filter((a) => a.verdict === 'PASS').length;
const failed = axes.filter((a) => a.verdict === 'FAIL');
writeFileSync('docs/qa/4ew1-a4-w1-repair-verify-proof-2026-12-23.json', JSON.stringify(out, null, 2));
console.log(`4ew1-a4-w1 repair verify: ${passed} PASS / ${failed.length} FAIL`);
for (const f of failed) console.log(`  FAIL ${f.id}: ${JSON.stringify(f.detail)}`);
if (failed.length) process.exit(1);
