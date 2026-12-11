// rw1 — فاز A4 موج اصلاح ۲ (W2) — جراحی مکانیکی نتایج آشکارسازها (عین الگوی TYV A4-S54/G4-①).
// مجوز: رأی مالک G4 «موافقم با پیشنهادهای مجری» — گزینهٔ ① مصوب — trace 1a265437bf0198fd
// سند تصمیم: docs/qa/rw1-g4-decision-2026-12-11.md — مواد: docs/qa/rw1-a4-g4-materials-2026-12-11.md §C-①
//
// دامنهٔ جراحی (مکانیکی — صفر حدس):
//   T1: untranslated — fa==en (نرمال‌شده) به‌جز فهرست مجاز رسمی ۴ فرمول (O3/CH4/CO2/SF6 — ASCII/زیرنویس)
//   T2: آلودگی CJK در fa (دامنه‌های Han/Kana/Hangul)
//   T3: ۳۴ مردود نمونه‌ای W1 با دلیل داور (docs/qa/rw1-a4-fa-sample-2026-12-11.json failsDetail)
//   T4 (مکانیکی بدون API): بازگردانی فرم دقیق جای‌خالی `__` (EN) در FA — الگوهای نقطه‌ای جای `__` نشسته‌اند
// prompt W2: «ترجمهٔ فارسی اجباری — برگرداندن انگلیسی ممنوع جز فرمول‌های فهرست مجاز» — بچ کوچک ۱۵تایی.
// قرارداد rw1-a4-fa-v1 پابرجا — R3 fail-closed (صفر نشت OUT) · R4 · R5 (کلاس FA-NEW) · R8 (backend SDK) ·
// R9 (صفر تغییر src/کد محصول/API/Schema/db — خروجی فقط آرتیافت QA) — resume-safe (کش پس از هر بچ).
// راستی‌آزمایی پسا-موج درون-اسکریپت: untranslated→۰ · CJK→۰ · هم‌فرمی جای‌خالی ۱۰۰٪ · پوشش ۶۸۹/۶۸۹ و ۸۲۵/۸۲۵ ·
// en بایت‌به‌بیت دست‌خوردهٔ صفر · صفر نشت OUT (FORBIDDEN guard بازتولید).

import ZAI from "z-ai-web-dev-sdk";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const OUT = "docs/qa/rw1-a4-fa-2026-12-11.json";
const SAMPLE = "docs/qa/rw1-a4-fa-sample-2026-12-11.json";
const PROOF = "docs/qa/rw1-a4-w2-proof-2026-12-11.json";
const BATCH_MAX = 15;
const PACE_MS = 20000;
const WHITELIST = /^(O3|CH4|CO2|SF6|O₃|CH₄|CO₂|SF₆)$/i;
const CJK = /[\u4e00-\u9fff\u3400-\u4dbf\u3040-\u30ff\uac00-\ud7af\u0400-\u04ff]/;
const norm = (s) => String(s).replace(/\s+/g, " ").trim();
// نرمال‌سازی مقایسه‌ای — آپوستروف/گیومه‌های هم‌ارز (’ ← ') تا fa==en انگلیسی-مانند گم نشود
const cmp = (s) => norm(s).replace(/[\u2018\u2019\u02BC\u0060\u00B4]/g, "'");

const SYSTEM = `تو مترجم حرفه‌ای محتوای آموزشی کتاب «Reading for the Real World 1» (Compass) هستی و در موج اصلاح کیفیت (W2) قطعه‌های کوتاه را به فارسی ترجمه می‌کنی.
قواعد الزامی:
۱) **ترجمهٔ فارسی اجباری** — برگرداندنِ همان متن انگلیسی اکیداً ممنوع؛ هر قطعه باید خروجی فارسی داشته باشد.
۲) فقط استثنای مطلق: فرمول‌های شیمیایی O3 و CH4 و CO2 و SF6 (و نمادهای لاتین-عددی خالص مثل سال‌ها) را می‌توانی لاتین نگه داری؛ نام‌های خاص را با آوانویس رایج فارسی بنویس (مثال: Korea → کرهٔ جنوبی، Mosaic → موزائیک، Zandrine → زاندرین).
۳) جای‌خالی‌ها («____» یا نقاط پیوستهٔ «..........») را عیناً و به همان تعداد/الگو نگه دار.
۴) شماره‌ها، درصدها، ارقام، حروف گزینه (a/b/c/…) و علائم را حفظ کن.
۵) فارسی طبیعی و روان بنویس؛ طول ترجمه هم‌ترازِ متن مبدأ — هیچ چیز اضافه یا کم نشود.
۶) فقط JSON معتبر برگردان؛ هیچ توضیح، بک‌تیک یا متن اضافه نباشد.`;

const extractJson = (s) => {
  const t = String(s).replace(/```json|```/g, "").trim();
  const a = t.indexOf("{"), b = t.lastIndexOf("}");
  return JSON.parse(t.slice(a, b + 1));
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const translateBatch = async (zai, batch, attempt = 1) => {
  const payload = batch.map((u) => ({ k: u.gk, text: u.en }));
  const user = `فهرست قطعه‌های زیر را به فارسی ترجمه کن. یادت باشد: خروجی هر قطعه **باید فارسی** باشد — بازگرداندن متن انگلیسی ممنوع.
خروجی: هر خط دقیقاً یک شیء JSON مستقل به شکل {"k":"کلید","fa":"ترجمه"} — بدون شماره، بدون بک‌تیک، بدون هیچ متن دیگر. برای هر کلیدِ ورودی دقیقاً یک خط، به همان ترتیب.
قطعه‌ها:
${JSON.stringify(payload)}`;
  let raw = "";
  for (let apiTry = 1; apiTry <= 6; apiTry++) {
    try {
      const completion = await zai.chat.completions.create({
        messages: [{ role: "assistant", content: SYSTEM }, { role: "user", content: user }],
        thinking: { type: "disabled" },
      });
      raw = completion.choices[0]?.message?.content ?? "";
      break;
    } catch (e) {
      const retryable = /429|5\d\d|timeout|ECONN/i.test(String(e.message));
      if (!retryable || apiTry === 6) throw e;
      await sleep(20000 * apiTry);
    }
  }
  const map = new Map();
  for (const line of raw.split(/\n+/)) {
    const t = line.trim().replace(/^,+|,+$/g, "");
    if (!t.startsWith("{")) continue;
    try {
      const row = JSON.parse(t);
      if (row && typeof row.k === "string" && typeof row.fa === "string" && row.fa.trim()) map.set(row.k, norm(row.fa));
    } catch { /* skip malformed line */ }
  }
  const missing = batch.filter((u) => !map.has(u.gk)).map((u) => u.gk);
  if (missing.length && attempt < 3) {
    const retry = batch.filter((u) => missing.includes(u.gk));
    const more = await translateBatch(zai, retry, attempt + 1);
    for (const [k, v] of more) map.set(k, v);
  }
  return map;
};

// ---------- load state ----------
const cache = JSON.parse(readFileSync(OUT, "utf8"));
const sample = JSON.parse(readFileSync(SAMPLE, "utf8"));
const uniqEntries = Object.entries(cache.uniqueStrings);
const N = uniqEntries.length;
if (N !== 689) throw new Error(`fail-closed: expected 689 unique strings, got ${N}`);
const enBefore = Object.fromEntries(uniqEntries.map(([gk, v]) => [gk, v.en])); // بایت‌به‌بیت — پسا-موج مقایسه می‌شود

// ---------- surgical list (مکانیکی) ----------
const un = uniqEntries.filter(([k, v]) => cmp(v.fa) === cmp(v.en) && !WHITELIST.test(v.en)).map(([k]) => k);
// T1b: mixed-remnant — fa با اکثریت نویسهٔ لاتین = ترجمهٔ نیمه‌کاره با تکهٔ انگلیسی-مانده
// (نقطهٔ کور سوم آشکارساز W1 — کشف در نمونهٔ W2: rw1-r06|passage با ۷۶٪ لاتین)
const latinRatio = (s) => { const l = (s.match(/[A-Za-z]/g) || []).length, p = (s.match(/[\u0600-\u06FF]/g) || []).length; return (l + p) ? l / (l + p) : 0; };
const mixed = uniqEntries.filter(([k, v]) => !WHITELIST.test(v.en) && v.en.length > 10 && latinRatio(v.fa) > 0.5).map(([k]) => k);
const cjk = uniqEntries.filter(([k, v]) => CJK.test(v.fa)).map(([k]) => k);
const fails = (sample.results?.failsDetail ?? []).map((f) => f.gk).filter((g) => cache.uniqueStrings[g]);
const failKinds = {};
(sample.results?.failsDetail ?? []).forEach((f) => { failKinds[f.kind] ??= 0; failKinds[f.kind]++; });
const set = new Set([...un, ...mixed, ...cjk, ...fails]);
// idempotent re-run: فقط مواردی که هنوز شکسته‌اند یا هنوز بازترجمه نشده‌اند —
// ① fa==en خارج فهرست مجاز (مقایسهٔ نرمال‌شدهٔ گیومه) یا آلودگی CJK
// ② مردودهای نمونه‌ای W1 که هنوز w2-mark نشده‌اند (fa قدیمی W1 — داور مردودش اعلام کرده بود ⇒
//    صرف fa≠en کافی نیست — جراحی باید بازترجمهٔ واقعی بشود نه تیک مکانیکی)
const targets = [...set]
  .map((gk) => ({ gk, en: cache.uniqueStrings[gk].en, kind: cache.uniqueStrings[gk].kind, cls: cache.uniqueStrings[gk].cls }))
  .filter((t) => {
    const v = cache.uniqueStrings[t.gk];
    const isMixed = !WHITELIST.test(v.en) && v.en.length > 10 && latinRatio(v.fa) > 0.5;
    if ((cmp(v.fa) === cmp(v.en) && !WHITELIST.test(v.en)) || CJK.test(v.fa) || isMixed) return true;
    if (fails.includes(t.gk) && !v.w2) return true;
    return false;
  });

// گاردهای fail-closed — صفر نشت OUT دامنه
const FORBIDDEN = /vocabularyPreview|vocabularyExtension|glosses|summary\.(choices|text|sentences|firstSentence|headers)|title|readingTime|wordCount|blankLines|track/;
for (const [gk, v] of uniqEntries) {
  if (gk.startsWith("hdr|") || !gk.includes("|")) continue;
  const key = gk.replace(/^rw1-r\d+\|/, "");
  const probe = key.startsWith("passage") || key.startsWith("supp") || key.startsWith("instr.") || key.startsWith("preQ.") || key.startsWith("rcA.") || key.startsWith("rcB.") || key.startsWith("rcC.") || key.startsWith("disc.");
  if (!probe) throw new Error(`fail-closed: unexpected segment key outside IN domain: ${gk}`);
}
for (const t of targets) if (FORBIDDEN.test(t.gk.replace(/^rw1-r\d+\|/, ""))) throw new Error(`fail-closed: forbidden target ${t.gk}`);

const overlap = {
  un: un.length, cjk: cjk.length, fails: fails.length,
  failsInUn: fails.filter((g) => un.includes(g)).length,
  failsInCjk: fails.filter((g) => cjk.includes(g)).length,
  unAndCjk: un.filter((g) => cjk.includes(g)).length,
};
console.log(`[rw1-W2] surgical list: ${targets.length} unique (un ${un.length} + mixed ${mixed.length} + cjk ${cjk.length} + fails ${fails.length}) — field fanout ${targets.reduce((a, t) => a + (cache.uniqueStrings[t.gk].fanout || 1), 0)}`);

// نقشهٔ فن‌اوت مکانیکی: en یکسان ⇒ همان ترجمه به همهٔ کلیدهای فیلد هم-متن (عین ددوپ W1 —
// کلیدهای segments کلیدهای فیلد هستند؛ کلیدهای uniqueStrings هش یکتا — اتصال فقط با en)
const segKeysByEn = new Map();
for (const [k2, v2] of Object.entries(cache.segments)) {
  if (!segKeysByEn.has(v2.en)) segKeysByEn.set(v2.en, []);
  segKeysByEn.get(v2.en).push(k2);
}
const applyFanout = (en, fa) => { for (const k2 of segKeysByEn.get(en) ?? []) cache.segments[k2].fa = fa; };

// ---------- W2 batches (کوچک — ۱۵تایی) ----------
const batches = [];
for (let i = 0; i < targets.length; i += BATCH_MAX) batches.push(targets.slice(i, i + BATCH_MAX));
console.log(`[rw1-W2] batches: ${batches.length} (max ${BATCH_MAX} items)`);

const zai = await ZAI.create();
let done = 0;
const stuck = [];
for (const batch of batches) {
  let ok = false;
  for (let round = 1; round <= 4 && !ok; round++) {
    try {
      const map = await translateBatch(zai, batch, 1);
      for (const t of batch) {
        const fa = map.get(t.gk);
        if (fa) {
          const u0 = cache.uniqueStrings[t.gk];
          u0.fa = fa; u0.cls = "FA-NEW"; u0.w2 = true; u0.w2Reason = un.includes(t.gk) ? "untranslated" : mixed.includes(t.gk) ? "mixed-remnant" : cjk.includes(t.gk) ? "cjk" : "sample-fail";
          applyFanout(u0.en, fa);
        }
      }
      ok = batch.every((t) => {
        const v = cache.uniqueStrings[t.gk];
        const isMixed = !WHITELIST.test(v.en) && v.en.length > 10 && latinRatio(v.fa) > 0.5;
        return Boolean(v.w2) && v.fa && cmp(v.fa) !== cmp(v.en) && !CJK.test(v.fa) && !isMixed;
      });
      writeFileSync(OUT, JSON.stringify(cache, null, 2) + "\n");
    } catch (e) {
      console.error(`[rw1-W2] batch ${done + 1} round ${round} failed: ${e.message}`);
      await sleep(60000 * round);
    }
  }
  if (!ok) stuck.push(...batch.filter((t) => { const v = cache.uniqueStrings[t.gk]; const isMixed2 = !WHITELIST.test(cache.uniqueStrings[t.gk].en) && cache.uniqueStrings[t.gk].en.length > 10 && latinRatio(cache.uniqueStrings[t.gk].fa) > 0.5;
    return !v.w2 || !v.fa || cmp(v.fa) === cmp(v.en) || CJK.test(v.fa) || isMixed2; }).map((t) => t.gk));
  done++;
  writeFileSync(OUT, JSON.stringify(cache, null, 2) + "\n");
  console.log(`[rw1-W2] progress ${done}/${batches.length} — stuck ${stuck.length}`);
  await sleep(ok ? PACE_MS : 60000);
}

// ---------- T4: اصلاح مکانیکی فرم جای‌خالی (بدون API) ----------
const undPat = (s) => (String(s).match(/_{2,}/g) || []);
const dotPat = (s) => (String(s).match(/\.{3,}/g) || []);
let blankFixed = 0;
const blankFixedKeys = [];
for (const [gk, v] of Object.entries(cache.uniqueStrings)) {
  const eu = undPat(v.en), fu = undPat(v.fa), fd = dotPat(v.fa);
  if (eu.length > fu.length && fd.length >= eu.length - fu.length) {
    let fa = v.fa;
    for (const pat of eu) fa = fa.replace(/\.{3,}/, pat);
    if (undPat(fa).length === eu.length) {
      v.fa = norm(fa); v.w2 = true; v.w2Reason = "blank-form"; blankFixed++; blankFixedKeys.push(gk);
      applyFanout(v.en, v.fa);
    }
  }
}
console.log(`[rw1-W2] blank-form mechanical fixes: ${blankFixed} (${blankFixedKeys.join(", ")})`);

// ---------- راستی‌آزمایی پسا-موج (حکم مکانیکی قطعی — مقایسهٔ نرمال‌شدهٔ گیومه) ----------
const post = Object.entries(cache.uniqueStrings);
const postUn = post.filter(([k, v]) => cmp(v.fa) === cmp(v.en) && !WHITELIST.test(v.en)).map(([k]) => k);
const postCjk = post.filter(([k, v]) => CJK.test(v.fa)).map(([k]) => k);
const postMixed = post.filter(([k, v]) => !WHITELIST.test(v.en) && v.en.length > 10 && latinRatio(v.fa) > 0.5).map(([k]) => k);
let blankParityBroken = 0;
for (const [k, v] of post) if (undPat(v.en).length !== undPat(v.fa).length) blankParityBroken++;
const missingCoverage = post.filter(([k, v]) => !v.fa || !v.fa.trim()).map(([k]) => k);
const segCount = Object.keys(cache.segments).length;
const enDrift = post.filter(([k, v]) => v.en !== enBefore[k]).length;

const verdict = {
  untranslated: postUn.length, mixedRemnant: postMixed.length, cjk: postCjk.length, blankParityBroken, missingCoverage: missingCoverage.length,
  coverageUnique: post.length - missingCoverage.length, coverageSegments: segCount, enByteDrift: enDrift,
};
const pass = verdict.untranslated === 0 && verdict.mixedRemnant === 0 && verdict.cjk === 0 && verdict.blankParityBroken === 0 && verdict.missingCoverage === 0 && segCount === 825 && enDrift === 0;
console.log(`[rw1-W2] POST-VERDICT:`, JSON.stringify(verdict), pass ? "— ALL-GREEN" : "— NOT-GREEN");

// ---------- proof ----------
cache.wave2 = {
  script: "scripts/rw1-a4-w2-repair.mjs",
  decision: "docs/qa/rw1-g4-decision-2026-12-11.md",
  materials: "docs/qa/rw1-a4-g4-materials-2026-12-11.md §C-①",
  ownerVote: { trace: "1a265437bf0198fd", vote: "موافقم با پیشنهادهای مجری", mapping: "§E مواد G4 ⇒ گزینهٔ ① (W2 هدفمند + نمونه‌گیری مجدد + گزارش پسا-موج)" },
  surgicalList: { unique: targets.length, breakdown: overlap, failKinds, batchMax: BATCH_MAX, batches: batches.length, whitelist: ["O3", "CH4", "CO2", "SF6"], blankFormMechanical: { fixed: blankFixed, keys: blankFixedKeys } },
  postVerdict: verdict,
  pass,
  stuck: stuck.length,
  generatedAt: new Date().toISOString(),
};
cache.phase = "A4-W2";
cache.meta = {
  ...cache.meta,
  generator: "scripts/rw1-a4-translate.mjs (A4-W1) + scripts/rw1-a4-w2-repair.mjs (A4-W2 جراحی پسا-رأی G4)",
  generatedAt: new Date().toISOString(),
  law: "پوشش ≠ صحت — کلاس FA-NEW (ترجمهٔ ماشینی GLM — موج اصلاح W2)؛ FA-REVIEWED فقط با داوری انسانی مالک — A5 سیم‌کشی/seed فقط با فرمان صریح مالک",
};
cache.status = pass && !stuck.length ? "A4-FA-NEW-w2-verified" : `A4-FA-NEW-w2-partial(stuck-${stuck.length})`;
writeFileSync(OUT, JSON.stringify(cache, null, 2) + "\n");

const proof = {
  materials: "rw1-a4-w2-proof",
  step: "A4-W2",
  date: "2026-12-11",
  jalali: "۱۴۰۵/۹/۲۰",
  ownerVote: { trace: "1a265437bf0198fd", vote: "موافقم با پیشنهادهای مجری", decision: "docs/qa/rw1-g4-decision-2026-12-11.md" },
  preWave: { unique: N, untranslated: un.length, cjk: cjk.length, sampleFails: fails.length, failKinds, unionUnique: targets.length, unionFieldFanout: targets.reduce((a, t) => a + (cache.uniqueStrings[t.gk].fanout || 1), 0) },
  execution: { script: "scripts/rw1-a4-w2-repair.mjs", batches: batches.length, batchMax: BATCH_MAX, promptRule: "ترجمهٔ فارسی اجباری — برگرداندن انگلیسی ممنوع جز فرمول‌های فهرست مجاز", blankFormMechanical: { fixed: blankFixed, keys: blankFixedKeys, method: "بازگردانی الگوی دقیق `__` EN در FA — بدون API" } },
  postWave: verdict,
  pass, stuckCount: stuck.length,
  law: "کلاس FA-NEW — FA-REVIEWED صفر — پذیرش نهایی فقط با داوری انسانی مالک — A5 ⛔ فقط فرمان صریح — دامنهٔ OUT verbatim دست‌خوردهٔ صفر (FORBIDDEN guard بازتولید درون اسکریپت)",
};
writeFileSync(PROOF, JSON.stringify(proof, null, 2) + "\n");
console.log(`[rw1-W2] proof written: ${PROOF}`);
if (!pass || stuck.length) process.exitCode = 2;
