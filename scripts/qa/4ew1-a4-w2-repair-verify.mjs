#!/usr/bin/env bun
// 4ew1 — A4-W2 — راستی‌آزمایی مستقل پسا-موج اصلاح هدفمند (گزینهٔ ① رأی G4-W2 — trace 1a2a7676814395f9).
// عین الگوی scripts/qa/4ew1-a4-w1-repair-verify.mjs (صفر import از اسکریپت‌های مجری — باز-محاسبه از مصنوعات اولیه).
// تفاوت با پروب موج (4ew1-a4-w2-verify.mjs — دست‌خوردهٔ صفر): مرجع شمارسش = sweep پسا-موج اصلاح (ALL-ZERO)
// + زنجیرهٔ حوالهٔ تعمیرها (faJudged/قبل اثبات == حالت پیشا-موج؛ cache فعلی == after اثبات) + رجیستری همیشه‌باز
// (۳۱ مردودی داوری + ۱ مورد مکانیکی قابل-بازداوری مالک) + مرز W1/پیشا-موج W2 بایت‌به‌بیت از طریق git porcelain.
// خروجی: docs/qa/4ew1-a4-w2-repair-verify-proof-2026-12-24.json — هر FAIL ⇒ exit 1.
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const sh8 = (s) => createHash('sha256').update(s).digest('hex').slice(0, 8);
const sha1h8 = (s) => createHash('sha1').update(s).digest('hex').slice(0, 8);
const norm = (s) => String(s).replace(/\s+/g, ' ').trim();
const axes = [];
const ax = (id, ok, detail) => { axes.push({ id, verdict: ok ? 'PASS' : 'FAIL', detail }); return ok; };

// ---------- ۱) جمعیت مستقل از ۳۰ یونیت ----------
const srcEx = new Map();
const nulls = [];
for (let i = 1; i <= 30; i++) {
  const u = JSON.parse(readFileSync(`src/data/4ew1/units/4ew1-u${String(i).padStart(2, '0')}.json`, 'utf8'));
  if (u.words.length !== 20) throw new Error(`unit ${i} words != 20`);
  for (const w of u.words) {
    const k = `u${String(i).padStart(2, '0')}|w.${w.idx}.example`;
    if (w.example == null) { nulls.push({ key: k, word: w.word }); continue; }
    srcEx.set(k, { en: norm(w.example), word: w.word });
  }
}
const srcChars = [...srcEx.values()].reduce((a, v) => a + v.en.length, 0);
ax('census-population', srcEx.size === 600 && srcChars === 29291, { fieldSegments: srcEx.size, fieldChars: srcChars });
const uniqSrc = new Map();
for (const [k, v] of srcEx) { const h = sha1h8(v.en); (uniqSrc.get(h) ?? uniqSrc.set(h, []).get(h)).push(k); }
ax('census-unique', uniqSrc.size === 600, { unique: uniqSrc.size });
ax('census-null-zero', nulls.length === 0, { nulls: nulls.length });

// ---------- ۲) کش FA-NEW پسا-موج ----------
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
const rep = cache.meta?.repair ?? {};
ax('cache-repair-authority', rep.authority?.trace === '1a2a7676814395f9' && rep.mechanicalDefinitive === 31 && rep.apiRetranslateOrFallback === 0,
  { trace: rep.authority?.trace, mechanical: rep.mechanicalDefinitive, api: rep.apiRetranslateOrFallback });
ax('cache-generatedat-preserved', typeof cache.meta?.generatedAt === 'string' && typeof cache.meta?.repairedAt === 'string' && cache.meta.generatedAt !== cache.meta.repairedAt,
  { generatedAt: cache.meta?.generatedAt, repairedAt: cache.meta?.repairedAt, note: 'الزام ۸ — زمان اصلی موج W2 حفظ شد (بهبود نسبت به الگوی W1)' });

// ---------- ۳) ورباتیم EN سطح-فیلد + fanout ----------
let verbatimBad = [], keyFormatBad = [], gridMissing = [];
const keyRe = /^u\d{2}\|w\.([1-9]|1\d|20)\.example$/;
for (const k of segKeys) {
  if (!keyRe.test(k)) { keyFormatBad.push(k); continue; }
  const s = srcEx.get(k);
  if (!s) { verbatimBad.push({ k, why: 'not-in-source' }); continue; }
  if (segs[k].en !== s.en) verbatimBad.push({ k, why: 'en-mismatch' });
}
const segKeySet = new Set(segKeys);
for (const k of srcEx.keys()) if (!segKeySet.has(k)) gridMissing.push(k);
ax('verbatim-en-field-level', verbatimBad.length === 0 && gridMissing.length === 0 && keyFormatBad.length === 0,
  { bad: verbatimBad.length, missing: gridMissing.length, keyFormatBad: keyFormatBad.length });
let fanoutBad = 0, fanoutTotal = 0;
for (const [h, g] of Object.entries(us)) {
  const fields = g.fields ?? [];
  fanoutTotal += fields.length;
  const expectFields = uniqSrc.get(h) ?? [];
  if (fields.length !== expectFields.length || fields.some((f) => !expectFields.includes(f))) fanoutBad++;
  if (g.en !== norm(srcEx.get(fields[0] ?? '')?.en ?? g.en)) fanoutBad++;
}
ax('unique-fanout-integrity', fanoutBad === 0 && fanoutTotal === 600 && usKeys.length === 600,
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
const repSweep = JSON.parse(readFileSync('docs/qa/4ew1-a4-w2-repair-sweep-2026-12-24.json', 'utf8'));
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
ax('post-repair-bold-parity', boldChecked === 520 && boldBad.length === 0 && boldEnTotal === 521 && boldFaTotal === 521 &&
  swBold.boldPairTotalFa === 521 && (swBold.boldPairMismatch ?? []).length === 0 && repSweep.boldParity?.equal === true,
  { mine: { checked: boldChecked, enPairs: boldEnTotal, faPairs: boldFaTotal, bad: boldBad.length }, repairSweep: { en: swBold.boldPairTotalEn, fa: swBold.boldPairTotalFa, bad: (swBold.boldPairMismatch ?? []).length } });

// ---------- ۵) زنجیرهٔ حوالهٔ تعمیرها (proof ↔ cache ↔ registry) ----------
const proof = JSON.parse(readFileSync('docs/qa/4ew1-a4-w2-repair-proof-2026-12-24.json', 'utf8'));
const details = proof.repairs?.detail ?? [];
let chainBad = [];
for (const r of details) {
  const cur = us[r.h]?.fa;
  if (cur !== r.after) chainBad.push({ h: r.h, why: 'cache!=after' });
}
const bd = proof.repairs?.breakdown ?? {};
ax('repair-chain-cache-equals-after', details.length === 31 && chainBad.length === 0 &&
  bd.halfwordTokenReplace === 4 && bd.zwjAcronymSeparate === 1 && bd.boldReadd === 19 && bd.boldFirstRemove === 7 &&
  proof.repairs?.mechanicalDefinitive === 31 && proof.repairs?.apiRetranslateOrFallback === 0,
  { total: details.length, bad: chainBad, breakdown: bd });

// ---------- ۶) رجیستری همیشه‌باز ----------
const registry = JSON.parse(readFileSync('docs/qa/4ew1-a4-w2-case-registry-2026-12-24.json', 'utf8'));
const sample = JSON.parse(readFileSync('docs/qa/4ew1-a4-w2-fa-sample-2026-12-23.json', 'utf8'));
const sampleFails = (sample.sample ?? []).filter((x) => x.verdict && x.verdict !== 'pass');
const regCases = registry.cases ?? [];
const judgmentCases = regCases.filter((c) => c.type === 'judgment-machine');
const specialCases = regCases.filter((c) => c.type === 'mechanical-fixed-owner-reopenable');
const allOpen = regCases.every((c) => c.status === 'OPEN');
const gkMatch = judgmentCases.length === sampleFails.length &&
  judgmentCases.every((c, i) => c.gk === sampleFails[i].gk && c.sampleId === sampleFails[i].id && c.judgeReason === sampleFails[i].reason);
let faCurBad = 0, faJudgedBad = 0, judgedBeforeBad = 0;
const beforeByH = new Map(details.map((r) => [r.h, r.before]));
const afterByH = new Map(details.map((r) => [r.h, r.after]));
for (const c of judgmentCases) {
  if (us[c.gk]?.fa !== c.faCurrent) faCurBad++;
  const judgedNow = (sample.sample ?? []).find((x) => x.gk === c.gk)?.fa;
  if (judgedNow !== c.faJudged) faJudgedBad++;
  if (c.repairApplied && beforeByH.get(c.gk) !== c.faJudged) judgedBeforeBad++;
}
ax('registry-open-32', registry.totalCases === 32 && regCases.length === 32 && allOpen &&
  registry.protocol?.includes('همیشه‌باز') && registry.typeCounts?.['judgment-machine'] === 31 &&
  registry.typeCounts?.['mechanical-fixed-owner-reopenable'] === 1 && registry.statusCounts?.OPEN === 32,
  { total: registry.totalCases, allOpen, typeCounts: registry.typeCounts });
ax('registry-fidelity', gkMatch && faCurBad === 0 && faJudgedBad === 0 && judgedBeforeBad === 0,
  { gkReasonMatch: gkMatch, faCurrentBad: faCurBad, faJudgedBad: faJudgedBad, judgedEqualsRepairBefore: judgedBeforeBad });
// مورد ویژه UFO — 8f516749: خارج از نمونهٔ ۲۳۴ — faJudged == before اثبات == faCurrent پسا-تعمیر + ZWNJ
const ufo = specialCases.find((c) => c.gk === '8f516749');
const ufoOk = !!ufo && ufo.sampleId === null && !((sample.sample ?? []).some((x) => x.gk === '8f516749')) &&
  ufo.faJudged === beforeByH.get('8f516749') && us['8f516749']?.fa === afterByH.get('8f516749') &&
  us['8f516749']?.fa === ufo.faCurrent && us['8f516749']?.fa?.includes('UFO\u200Cها') &&
  !/[\u0600-\u06FF][A-Za-z]|[A-Za-z][\u0600-\u06FF]/u.test(us['8f516749'].fa.replace(/https?:\/\/\S*/g, '')) &&
  typeof ufo.ownerReopenNote === 'string' && ufo.ownerReopenNote.includes('بازداوری مالک باز');
ax('registry-ufo-special-case', ufoOk,
  { present: !!ufo, sampleId: ufo?.sampleId, notInSample: !(sample.sample ?? []).some((x) => x.gk === '8f516749'), faCurrent: us['8f516749']?.fa });

// ---------- ۷) داوری تاریخی دست‌خوردهٔ صفر ----------
const res = sample.results ?? {};
const nExpect = Math.min(600, Math.round(384 / (1 + 383 / 600)));
ax('judge-sample-historical-intact', sample.population?.N === 600 && sample.population?.n === nExpect &&
  res.judgedCount === nExpect && res.failCount === 31 && res.passCount === 203 && res.failRate === 0.1325 &&
  res.stopRule?.exceeded === false,
  { N: sample.population?.N, n: sample.population?.n, judged: res.judgedCount, fail: res.failCount, pass: res.passCount });

// ---------- ۸) sweep پیشا-موج به‌عنوان شواهد تاریخی دست‌خوردهٔ صفر ----------
const preSweep = JSON.parse(readFileSync('docs/qa/4ew1-a4-w2-sweep-2026-12-23.json', 'utf8'));
ax('pre-repair-sweep-historical-intact',
  (preSweep.detectors?.intraWordLatin ?? []).length === 5 && (preSweep.r10?.boldPairMismatch ?? []).length === 26 &&
  preSweep.r10?.boldPairTotalEn === 521 && preSweep.r10?.boldPairTotalFa === 509 && preSweep.phase === 'A4-W2',
  { iwl: (preSweep.detectors?.intraWordLatin ?? []).length, boldBad: (preSweep.r10?.boldPairMismatch ?? []).length, en: preSweep.r10?.boldPairTotalEn, fa: preSweep.r10?.boldPairTotalFa });

// ---------- ۹) مرز دامنه + UNWIRED ----------
const outLeak = segKeys.filter((k) => !keyRe.test(k));
ax('scope-out-zero-leak', outLeak.length === 0 && (cache.scope?.out?.length ?? 0) >= 10,
  { leak: outLeak.length, outList: cache.scope?.out?.length ?? 0 });
const rgQuiet = (cmd) => { try { return execSync(cmd, { encoding: 'utf8' }).trim(); } catch (e) { return e.stdout?.trim() ?? ''; } };
const rg = rgQuiet(`rg -l "4ew1" src --glob '!src/data/4ew1/**'`);
const seedScan = rgQuiet(`rg -c '"(answer|answerKey|correctAnswer|answer_key)"\\s*:' src/data/4ew1`);
ax('unwired-static', rg === '' && seedScan === '',
  { outsideRefs: rg || '0', answerFields: seedScan || '0' });

// ---------- ۱۰) مرز W1 + پیشا-موج W2 — بایت‌به‌بیت از طریق git porcelain ----------
const porcelain = execSync('git status --porcelain', { encoding: 'utf8', maxBuffer: 1024 * 1024 * 16 }).trim().split('\n').filter(Boolean)
  .map((l) => l.replace(/^[ MADRCU?!]{1,2}\s+/, '').replace(/^"|"$/g, '').replace(/\\(\d{3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8))));
const protectedPaths = [
  'docs/qa/4ew1-a4-w1-fa-2026-12-23.json', 'docs/qa/4ew1-a4-w1-sweep-2026-12-23.json',
  'docs/qa/4ew1-a4-w1-case-registry-2026-12-23.json', 'docs/qa/4ew1-a4-w1-repair-sweep-2026-12-23.json',
  'docs/qa/4ew1-a4-w1-repair-proof-2026-12-23.json', 'docs/qa/4ew1-a4-w1-repair-verify-proof-2026-12-23.json',
  'docs/qa/4ew1-g4-decision-2026-12-23.md', 'docs/qa/4ew1-a4-g4-materials-2026-12-23.md',
  'docs/qa/4ew1-a4-w2-sweep-2026-12-23.json', 'docs/qa/4ew1-a4-w2-fa-sample-2026-12-23.json',
  'docs/qa/4ew1-a4-w2-proof-2026-12-23.json', 'docs/qa/4ew1-a4-w2-report-2026-12-23.md',
  'docs/qa/4ew1-a4-g4-w2-materials-2026-12-23.md', 'docs/qa/recovery99-proof-2026-12-23.json',
  'scripts/4ew1-a4-w2-translate.mjs', 'scripts/4ew1-a4-w2-sample.mjs', 'scripts/qa/4ew1-a4-w2-verify.mjs',
  'scripts/4ew1-a4-w1-repair.mjs',
  // توجه: docs/qa/recovery100-proof-2026-12-24.json فایل NEW همین نشست است (untracked → commit) — در فهرست محافظت نیست
];
const protectedDirty = porcelain.filter((p) => protectedPaths.includes(p));
const src4ew1Dirty = porcelain.filter((p) => p.startsWith('src/data/4ew1'));
const a3KeyDirty = porcelain.filter((p) => p.startsWith('docs/qa/4ew1-a3-'));
ax('w1-prewave-w2-boundary-byte-identical', protectedDirty.length === 0 && src4ew1Dirty.length === 0 && a3KeyDirty.length === 0,
  { protectedDirty, src4ew1Dirty, a3KeyDirty, note: 'کش/sweep/رجیستری/اسکریپت‌های موج W1 + آرتیافت‌های پیشا-موج W2 + src/data/4ew1 + لایهٔ کلید A3 — هیچ‌یک در porcelain نیستند (بایت‌به‌بیت == HEAD)' });

// ---------- ۱۱) شناسنامه‌ها ----------
const fa = readFileSync('docs/qa/4ew1-a4-w2-fa-2026-12-23.json');
const rsF = readFileSync('docs/qa/4ew1-a4-w2-repair-sweep-2026-12-24.json');
const rgF = readFileSync('docs/qa/4ew1-a4-w2-case-registry-2026-12-24.json');
const rpF = readFileSync('docs/qa/4ew1-a4-w2-repair-proof-2026-12-24.json');
const identities = {
  faCache: { sha256_8: sh8(fa), bytes: fa.length },
  repairSweep: { sha256_8: sh8(rsF), bytes: rsF.length },
  caseRegistry: { sha256_8: sh8(rgF), bytes: rgF.length },
  repairProof: { sha256_8: sh8(rpF), bytes: rpF.length },
};

const out = {
  proof: '4ew1-a4-w2-repair-independent-verify',
  date: '2026-12-24',
  jalali: '۱۴۰۵/۱۰/۳',
  authority: { trace: '1a2a7676814395f9', option: '① پذیرش W2 + موج اصلاح هدفمند W2', vote: 'ادامه بده / گام بعدی رو شروع کن' },
  decisionDoc: 'docs/qa/4ew1-g4-w2-decision-2026-12-24.md',
  script: 'scripts/qa/4ew1-a4-w2-repair-verify.mjs (independent — zero import from executor scripts)',
  law: 'کلاس پابرجا FA-NEW — پوشش ≠ صحت — FA-REVIEWED صفر — رجیستری همیشه‌باز (بستن فقط با داوری انسانی مالک) — صفر نمونه‌گیری مجدد (گزینهٔ ② رأی داده نشد) — صفر W3 (فقط فرمان مستقل مالک)',
  axes,
  identities,
};
const passed = axes.filter((a) => a.verdict === 'PASS').length;
const failed = axes.filter((a) => a.verdict === 'FAIL');
writeFileSync('docs/qa/4ew1-a4-w2-repair-verify-proof-2026-12-24.json', JSON.stringify(out, null, 2));
console.log(`4ew1-a4-w2 repair verify: ${passed} PASS / ${failed.length} FAIL`);
for (const f of failed) console.log(`  FAIL ${f.id}: ${JSON.stringify(f.detail)}`);
if (failed.length) process.exit(1);
