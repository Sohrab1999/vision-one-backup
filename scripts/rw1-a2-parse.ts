/**
 * rw1-a2-parse — گام A2 نقشهٔ راه rw1: پارس ساختاری کپچر A1 به قرارداد دادهٔ پیشنهادی
 * src/data/reading-rw1/ (per-reading JSON + registry — خارج از سیم اپ؛ ورود به قفسه = A5 ⛔ فقط با فرمان مالک)
 *
 * ورودی: docs/qa/rw1-capture/pages/page-001..148.json (فقط-خواندنی — اثبات تغییرنکردگی با هش پیشا/پسا)
 * خروجی: src/data/reading-rw1/{types.ts, readings/reading-01..24.json, index.ts}
 *        docs/qa/rw1-a2-parse-proof-2026-12-10.json
 *        docs/qa/rw1-a2-render-sample/reading-01.html + reading-24.html
 *
 * مکانیکی محض — صفر فراخوان AI — نرمال‌سازی‌ها فقط ۹ انحراف اعلان‌شدهٔ §۴ سند A1:
 *  N1 سرتیترها با تطبیق فضازدایی‌شده (بدون دست‌زدن به متن بدنه)
 *  N2 بنر یونیت با فهرست عنوان‌های TOC (نه دکسر عمومی)
 *  N3 ادغام اولین حرف/رقم جداشدهٔ passage و Supplemental
 *  N4 حذف شماره‌های حاشیه با دروازهٔ توالی مضرب‌۵ + ارجاع‌های gloss با دروازهٔ همسایگی
 *  N5 فوتر شماره‌صفحه فقط در لبهٔ استریم صفحه
 *  N6 چسبیدن عدد حاشیه به انتهای خط (مثل twenty30) فقط وقتی == عدد حاشیهٔ انتظار بعدی
 * هر مورد حذف/اصلاح در proof شمارش و نمونه ثبت می‌شود؛ موارد مشکوک = توقف fail-closed.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";

const ROOT = "/home/z/my-project";
const PAGES_DIR = `${ROOT}/docs/qa/rw1-capture/pages`;
const OUT_DIR = `${ROOT}/src/data/reading-rw1`;
const QA_DIR = `${ROOT}/docs/qa`;
const RENDER_DIR = `${QA_DIR}/rw1-a2-render-sample`;
const PROOF_PATH = `${QA_DIR}/rw1-a2-parse-proof-2026-12-10.json`;

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
const deSp = (s: string) => s.replace(/ /g, "");
const deSpL = (s: string) => deSp(s).toLowerCase();

interface PageJson {
  page: number;
  charCount: number;
  lineCount: number;
  nonEmptyLines: number;
  tracks: number[];
  lineNumbers: number[];
  hasFooterNumber: number | null;
  lines: string[];
}

function loadPage(n: number): PageJson {
  const p = `${PAGES_DIR}/page-${String(n).padStart(3, "0")}.json`;
  return JSON.parse(readFileSync(p, "utf8")) as PageJson;
}

const log: string[] = [];
const note = (m: string) => { log.push(m); };
function fail(msg: string): never {
  console.error("FAIL: " + msg);
  if (log.length) console.error("log-tail:\n" + log.slice(-30).join("\n"));
  process.exit(1);
}

// ─── ۰) اثبات تغییرنکردگی کپچر (پیشا) ───
const captureFiles: string[] = [];
for (let i = 1; i <= 148; i++) captureFiles.push(`page-${String(i).padStart(3, "0")}.json`);
const captureHashBefore: Record<string, string> = {};
for (const f of captureFiles) captureHashBefore[f] = sha256(readFileSync(`${PAGES_DIR}/${f}`, "utf8"));
const manifestHash = sha256(readFileSync(`${ROOT}/docs/qa/rw1-capture/capture-manifest.json`, "utf8"));
note(`capture-hash-before computed for ${captureFiles.length} pages + manifest`);

// ─── ۱) TOC (صفحات ۳ و ۴) ───
interface TocReading { unit: number; unitTitle: string; indexInUnit: 1 | 2; title: string; printedPage: number; }
const toc: TocReading[] = [];
const unitTitles = new Map<number, string>();
{
  const tocLines: string[] = [];
  for (const n of [3, 4]) for (const l of loadPage(n).lines) if (l.trim() !== "") tocLines.push(l.trim());
  let curUnit = 0;
  let unitTitleAcc: string[] = [];
  let unitTitleSet = false;
  let entryAcc: string[] = [];
  let perUnitCount = 0;
  for (const line of tocLines) {
    const mUnit = /^Unit\s+(\d+)$/.exec(line);
    if (mUnit) {
      curUnit = parseInt(mUnit[1], 10);
      unitTitleAcc = [];
      unitTitleSet = false;
      entryAcc = [];
      perUnitCount = 0;
      continue;
    }
    const mIdx = /^Reading\s+[12]\s*:$/.exec(line);
    if (mIdx) {
      if (!unitTitleSet) {
        const t = unitTitleAcc.join(" ").replace(/\s+/g, " ").trim();
        if (!t) fail(`unit ${curUnit}: title empty`);
        unitTitles.set(curUnit, t);
        unitTitleSet = true;
      }
      entryAcc = [];
      continue;
    }
    const mEntry = /^(.*)\s*\/\s*(\d+)$/.exec(line);
    if (mEntry && curUnit > 0 && unitTitleSet) {
      const title = [...entryAcc, mEntry[1].trim()].join(" ").replace(/\s+/g, " ").trim();
      perUnitCount++;
      toc.push({
        unit: curUnit,
        unitTitle: unitTitles.get(curUnit)!,
        indexInUnit: (perUnitCount === 1 ? 1 : 2) as 1 | 2,
        title,
        printedPage: parseInt(mEntry[2], 10),
      });
      entryAcc = [];
      continue;
    }
    if (!unitTitleSet) unitTitleAcc.push(line);
    else entryAcc.push(line);
  }
  if (toc.length !== 24) fail(`TOC entries = ${toc.length}, expected 24`);
  if (unitTitles.size !== 12) fail(`unit titles = ${unitTitles.size}, expected 12`);
  for (let i = 0; i < 24; i++) {
    const expectPage = 5 + 6 * i;
    if (toc[i].printedPage !== expectPage) fail(`TOC[${i}] page ${toc[i].printedPage} != expected ${expectPage}`);
    if (toc[i].unit !== Math.floor(i / 2) + 1) fail(`TOC[${i}] unit mismatch`);
    if (toc[i].indexInUnit !== ((i % 2) + 1)) fail(`TOC[${i}] indexInUnit mismatch`);
  }
  note(`TOC parsed: 24 readings / 12 units · pages 5..143 step6 · offset-0 candidate consistent`);
}

// ─── ۲) ابزارهای مشترک ───
const HEADER_NAMES = [
  "Pre-Reading Questions",
  "Vocabulary Preview",
  "Reading Comprehension",
  "Summary",
  "Vocabulary Extension",
  "Supplemental Reading",
  "Discussion",
] as const;
type HeaderName = (typeof HEADER_NAMES)[number];
const isHeaderLine = (line: string, name: HeaderName) => deSp(line) === deSp(name);
const isGlossLine = (t: string) => /^\S[^-]*---/.test(t);

interface Stat {
  footersDropped: number;
  marginsDropped: number;
  glossRefsDropped: number;
  glueFixes: number;
  firstCharMerges: number;
  bannersDropped: number;
  suspicious: string[];
}
const newStat = (): Stat => ({ footersDropped: 0, marginsDropped: 0, glossRefsDropped: 0, glueFixes: 0, firstCharMerges: 0, bannersDropped: 0, suspicious: [] });

/** استریم صفحات S..E با حذف فوتر لبه‌ای (N5) */
function pageStream(S: number, E: number, st: Stat): { text: string; page: number }[] {
  const out: { text: string; page: number }[] = [];
  for (let p = S; p <= E; p++) {
    const pj = loadPage(p);
    const lines = [...pj.lines];
    const firstNonEmpty = lines.findIndex((l) => l.trim() !== "");
    const lastNonEmpty = lines.map((l) => l.trim() !== "").lastIndexOf(true);
    if (firstNonEmpty >= 0 && lines[firstNonEmpty].trim() === String(p)) {
      lines[firstNonEmpty] = ""; st.footersDropped++; note(`p.${p}: footer(first) dropped`);
    } else if (lastNonEmpty >= 0 && lines[lastNonEmpty].trim() === String(p)) {
      lines[lastNonEmpty] = ""; st.footersDropped++; note(`p.${p}: footer(last) dropped`);
    }
    for (const l of lines) out.push({ text: l, page: p });
  }
  return out;
}

interface ParseCtx {
  tocEntry: TocReading;
  st: Stat;
}

/** حذف بنر یونیت + عنوان ریدینگ از پیشانی استریم (N1/N2 — تطبیق فضازدایی‌شده) */
function stripPreamble(stream: { text: string; page: number }[], ctx: ParseCtx): { text: string; page: number }[] {
  const { tocEntry, st } = ctx;
  const out = [...stream];
  let i = 0;
  // بنر: U N I T + رقم + عنوان-یونیت-فضادار[+رقم ریدینگ]
  while (i < out.length) {
    const t = out[i].text.trim();
    if (t === "") { i++; continue; }
    if (deSp(t) === "UNIT") { out.splice(i, 1); st.bannersDropped++; continue; }
    if (/^\d{1,2}$/.test(t)) {
      // lookahead با پرش از خطوط خالی (بنر چاپی بین رقم و عنوان فاصله دارد)
      let j = i + 1;
      while (j < out.length && out[j].text.trim() === "") j++;
      if (deSp(out[j]?.text ?? "").startsWith(deSp(tocEntry.unitTitle))) {
        out.splice(i, 1); st.bannersDropped++; continue;
      }
    }
    const dsp = deSp(t);
    if (dsp.startsWith(deSp(tocEntry.unitTitle))) {
      const trailing = dsp.slice(deSp(tocEntry.unitTitle).length);
      if (trailing !== "" && trailing !== String(tocEntry.indexInUnit)) {
        st.suspicious.push(`p.${out[i].page}: banner trailing "${trailing}" != reading index ${tocEntry.indexInUnit}`);
      }
      out.splice(i, 1); st.bannersDropped++; continue;
    }
    break;
  }
  // عنوان ریدینگ (۱..۴ خط) — تجمیع فضازدایی تا برابر عنوان TOC
  let acc: string[] = [];
  while (i < out.length) {
    const t = out[i].text.trim();
    if (t === "") { i++; continue; }
    acc.push(t);
    if (deSpL(acc.join(" ")) === deSpL(tocEntry.title)) {
      out.splice(i - acc.length + 1, acc.length);
      i = i - acc.length + 1;
      return out;
    }
    if (acc.length > 4) break;
    i++;
  }
  st.suspicious.push(`p.${out[i]?.page}: reading title not matched in preamble (acc="${acc.join(" | ")}")`);
  return out;
}

/** تقسیم استریم به نواحی ۷ بلوکی با سرشمارهای اعلان‌شده */
function segment(stream: { text: string; page: number }[], st: Stat, startPage: number) {
  const positions: Record<HeaderName, number> = {} as Record<HeaderName, number>;
  for (const name of HEADER_NAMES) {
    const idx = stream.findIndex((s) => isHeaderLine(s.text, name));
    if (idx < 0) fail(`header "${name}" not found for reading at p.${startPage}`);
    positions[name] = idx;
  }
  const order: HeaderName[] = ["Pre-Reading Questions", "Vocabulary Preview", "Reading Comprehension", "Summary", "Vocabulary Extension", "Supplemental Reading", "Discussion"];
  for (let k = 1; k < order.length; k++) {
    if (positions[order[k]] <= positions[order[k - 1]]) fail(`header order broken at p.${startPage}: ${order[k]}`);
  }
  const leftovers = stream.slice(0, positions["Pre-Reading Questions"]).filter((s) => s.text.trim() !== "");
  if (leftovers.length) {
    st.suspicious.push(`p.${startPage}: preamble leftovers after banner/title strip: ${JSON.stringify(leftovers.slice(0, 4).map((s) => s.text))}`);
  }
  const slice = (a: HeaderName, b: HeaderName) => stream.slice(positions[a] + 1, positions[b]);
  return {
    preReading: slice("Pre-Reading Questions", "Vocabulary Preview"),
    vocabPreview: slice("Vocabulary Preview", "Reading Comprehension"),
    passage: slice("Vocabulary Preview", "Reading Comprehension"),
    rc: slice("Reading Comprehension", "Summary"),
    summary: slice("Summary", "Vocabulary Extension"),
    vocabExt: slice("Vocabulary Extension", "Supplemental Reading"),
    supplemental: slice("Supplemental Reading", "Discussion"),
    discussion: stream.slice(positions["Discussion"] + 1),
  };
}

interface QItem { n: number; text: string; }
/** آیتم‌های شماره‌دار با ادغام ادامهٔ خط (verbatim) — شمارهٔ بدون نقطه فقط با دروازهٔ توالی n+1 پذیرفته می‌شود (واریانت چاپی کتاب، مثل «2 How has…») */
function parseNumbered(items: { text: string; page: number }[]): { instruction: string; items: QItem[] } {
  const instructionLines: string[] = [];
  const out: QItem[] = [];
  let cur: QItem | null = null;
  for (const { text } of items) {
    const t = text.trim();
    if (t === "") continue;
    const m = /^(\d{1,2})\.\s*(.*)$/.exec(t);
    if (m) {
      if (cur) out.push(cur);
      cur = { n: parseInt(m[1], 10), text: m[2] };
    } else {
      const mNoDot = /^(\d{1,2})\s+(\S.*)$/.exec(t);
      if (mNoDot && (cur ? parseInt(mNoDot[1], 10) === cur.n + 1 : parseInt(mNoDot[1], 10) === 1)) {
        if (cur) out.push(cur);
        cur = { n: parseInt(mNoDot[1], 10), text: mNoDot[2] };
      } else if (cur) {
        cur.text = cur.text + " " + t;
      } else {
        instructionLines.push(t);
      }
    }
  }
  if (cur) out.push(cur);
  return { instruction: instructionLines.join(" "), items: out };
}

/** آیتم‌های حرف‌دار a..f */
function parseLettered(lines: { text: string; page: number }[]): { letter: string; text: string }[] {
  const out: { letter: string; text: string }[] = [];
  for (const { text } of lines) {
    const t = text.trim();
    if (t === "") continue;
    const m = /^([a-f])\.\s*(.+)$/.exec(t);
    if (m) out.push({ letter: m[1], text: m[2].trim() });
  }
  return out;
}

// ─── ۳) پارسر passage/supplemental (N3/N4/N6 + gloss) ───
interface PassageOut {
  track: number | null;
  lines: string[];
  text: string;
  glosses: { term: string; definition: string }[];
  readingTime: string | null;
  wordCount: number | null;
  /** فقط ساپلمنتال: عنوان بازسازی‌شده از خطوط پیش از firstChar/Track */
  title?: string;
}
function parseTextBlock(
  lines: { text: string; page: number }[],
  opts: { mainTitle?: string; expectTrack: boolean; ctx: ParseCtx; region: string }
): PassageOut {
  const { ctx, region } = opts;
  const st = ctx.st;
  const out: PassageOut = { track: null, lines: [], text: "", glosses: [], readingTime: null, wordCount: null };
  let expectedMargin = 5;
  let firstChar: string | null = null;
  let textStarted = false;
  let titleBuf: { text: string; page: number }[] = [];
  const mainTitleDsp = opts.mainTitle ? deSpL(opts.mainTitle) : null;
  const body: { text: string; page: number }[] = [];
  const isGloss = isGlossLine;

  const spillTitleBuf = (why: string, page: number) => {
    st.suspicious.push(`p.${page} [${region}]: ${why}: ${JSON.stringify(titleBuf.map((b) => b.text))}`);
    for (const b of titleBuf) body.push(b);
    titleBuf = [];
  };

  const arr = [...lines];
  for (let i = 0; i < arr.length; i++) {
    const t = arr[i].text.trim();
    const page = arr[i].page;
    if (t === "") continue;
    // ۱) Track
    const mTrack = /^Track\s+(\d+)$/.exec(t);
    if (mTrack) { out.track = parseInt(mTrack[1], 10); continue; }
    // ۲) firstChar — کاراکتر/رقم اولِ جداشده (N3) — فقط پیش از شروع متن و فقط یک‌بار
    if (!textStarted && firstChar === null && /^[A-Za-z0-9]$/.test(t)) {
      if (titleBuf.length) {
        const joined = deSpL(titleBuf.map((b) => b.text).join(" "));
        if (mainTitleDsp && joined === mainTitleDsp) {
          note(`p.${page} [${region}]: title verified & dropped (${titleBuf.length} lines)`);
        } else if (mainTitleDsp) {
          spillTitleBuf("main title unresolved before firstChar", page);
        } else {
          out.title = titleBuf.map((b) => b.text).join(" ");
          note(`p.${page} [${region}]: supplemental title = "${out.title}"`);
        }
        titleBuf = [];
      }
      firstChar = t;
      st.firstCharMerges++;
      note(`p.${page} [${region}]: first-char "${t}" captured for merge`);
      continue;
    }
    // ۳) عدد مستندالون — حاشیه (توالی مضرب ۵) یا ارجاع gloss (دروازهٔ همسایگی)
    if (/^\d{1,2}$/.test(t)) {
      const v = parseInt(t, 10);
      if (v === expectedMargin) {
        expectedMargin += 5; st.marginsDropped++;
        note(`p.${page} [${region}]: margin ${v} dropped`);
        continue;
      }
      if (v === expectedMargin - 5 && expectedMargin > 5) {
        // جفت لغزیده/در-جایِ یک حاشیه — حذف بدون پیش‌روی توالی
        st.marginsDropped++;
        note(`p.${page} [${region}]: margin ${v} duplicate (slipped/in-position pair) dropped`);
        continue;
      }
      let glossAhead = false;
      let nonNumberSeen = 0;
      for (let j = i + 1; j < arr.length && nonNumberSeen < 2; j++) {
        const t2 = arr[j].text.trim();
        if (t2 === "") continue;
        if (/^\d{1,2}$/.test(t2)) continue;
        nonNumberSeen++;
        if (isGloss(t2)) { glossAhead = true; break; }
      }
      if (glossAhead) { st.glossRefsDropped++; note(`p.${page} [${region}]: gloss-ref ${v} dropped`); continue; }
      st.suspicious.push(`p.${page} [${region}]: standalone number ${v} (expected margin ${expectedMargin}) kept + flagged`);
      body.push({ text: t, page });
      textStarted = true;
      continue;
    }
    // ۴) عنوان passage اصلی — تجمیع پیشوندی فضازدایی‌شده تا تطبیق کامل TOC
    if (!textStarted && mainTitleDsp !== null) {
      const joined = deSpL([...titleBuf.map((b) => b.text), t].join(" "));
      if (mainTitleDsp.startsWith(joined)) {
        titleBuf.push({ text: t, page });
        if (joined === mainTitleDsp) {
          note(`p.${page} [${region}]: title verified & dropped (${titleBuf.length} lines)`);
          titleBuf = [];
        }
        continue;
      }
      if (titleBuf.length) spillTitleBuf("title prefix broken", page);
      body.push({ text: t, page });
      textStarted = true;
      continue;
    }
    // ۵) عنوان ساپلمنتال — تجمیع تا firstChar (که بالا resolve‌اش می‌کند)؛ اگر firstChar نبود، تا اولین خط متن
    if (!textStarted && mainTitleDsp === null && firstChar === null) {
      titleBuf.push({ text: t, page });
      if (titleBuf.length > 3) {
        // بدون firstChar — عنوان = بافر؛ متن از خط بعد
        out.title = titleBuf.map((b) => b.text).join(" ");
        note(`p.${page} [${region}]: supplemental title (no firstChar) = "${out.title}"`);
        titleBuf = [];
        textStarted = true;
      }
      continue;
    }
    // ۶) متادیتای انتهای passage
    const mTime = /^Reading Time\s+_+\s+minutes\s+_+\s+seconds$/.exec(t);
    if (mTime) { out.readingTime = t; continue; }
    const mWords = /^(\d{1,4})\s+words$/.exec(t);
    if (mWords) { out.wordCount = parseInt(mWords[1], 10); continue; }
    // ۷) gloss حاشیه‌ای
    if (isGloss(t)) {
      const g = /^(\S[^-]*?)\s*---\s*(.+)$/.exec(t);
      if (g) out.glosses.push({ term: g[1].trim(), definition: g[2].trim() });
      continue;
    }
    // ۸) چسبیدن عدد حاشیه به انتهای خط (N6)
    const mGlue = /([A-Za-z])(\d{1,2})$/.exec(t);
    if (mGlue && parseInt(mGlue[2], 10) === expectedMargin) {
      const fixed = t.slice(0, t.length - mGlue[2].length);
      st.glueFixes++;
      note(`p.${page} [${region}]: glue-fix "...${t.slice(-10)}" → "...${fixed.slice(-8)}" (margin ${mGlue[2]})`);
      body.push({ text: fixed, page });
      expectedMargin += 5;
      textStarted = true;
      continue;
    }
    // ۹) خط متن
    body.push({ text: t, page });
    textStarted = true;
  }
  if (out.track === null && opts.expectTrack) {
    st.suspicious.push(`[${region}] track missing`);
  }
  if (titleBuf.length) {
    if (mainTitleDsp) {
      spillTitleBuf("unresolved main-title buffer at region end", arr[arr.length - 1]?.page ?? 0);
    } else {
      out.title = titleBuf.map((b) => b.text).join(" ");
      note(`p.${titleBuf[0]?.page} [${region}]: supplemental title (region end) = "${out.title}"`);
      titleBuf = [];
    }
  }
  // ادغام اولین کاراکتر (N3)
  const lines2 = body.map((b) => b.text);
  if (firstChar !== null) {
    if (lines2.length === 0) st.suspicious.push(`[${region}]: firstChar captured but no body text`);
    else lines2[0] = firstChar + lines2[0];
  } else if (opts.mainTitle) {
    st.suspicious.push(`[${region}]: main passage firstChar missing (A1 §۴-۳ انتظار ۲۴×)`);
  }
  // متنی پیوسته: اتصال خطوط با فاصله؛ اگر خط پیشین با "-" تمام شود اتصال بی‌فاصله
  let text = "";
  for (let k = 0; k < lines2.length; k++) {
    if (k === 0) { text = lines2[k]; continue; }
    text += lines2[k - 1].endsWith("-") ? lines2[k] : " " + lines2[k];
  }
  out.lines = lines2;
  out.text = text;
  return out;
}

// ─── ۴) پارسرهای نواحی ───
function parsePreReading(lines: { text: string; page: number }[]) {
  const { instruction, items } = parseNumbered(lines);
  return { instruction, questions: items };
}
/**
 * پارسر اختصاصی Vocabulary Preview + نقطهٔ تفکیک passage:
 * واژه‌ها (N.) و تعریف‌ها (a.) فقط در ناحیه‌اند؛ خطوط Track/عنوان-reading/تک‌کاراکتر = آغاز passage.
 * بدون این تفکیک، ادامه‌های متنی به واژه‌ها می‌چسبند و اعداد داخل متن passage (مثل «26.» در جملهٔ BMI) آیتم کاذب می‌سازند.
 */
function parseVocabPreviewSplit(lines: { text: string; page: number }[], tocTitle: string) {
  const words: { n: number; word: string }[] = [];
  const defs: { letter: string; text: string }[] = [];
  let instruction = "";
  let i = 0;
  const isStopper = (t: string) =>
    /^Track\s+\d+$/.test(t) || deSpL(t) === deSpL(tocTitle) || /^[A-Za-z0-9]$/.test(t);
  for (; i < lines.length; i++) {
    const t = lines[i].text.trim();
    if (t === "") continue;
    // بررسی تکمیل ۶/۶ پیش از مصرف خط بعدی — تا خط مصرف‌شدهٔ آخر در rest باقی نماند
    if (words.length === 6 && defs.length === 6) break;
    if (isStopper(t)) break;
    const mW = /^(\d{1,2})\.\s*(.+)$/.exec(t);
    const mD = /^([a-f])\.\s*(.+)$/.exec(t);
    if (mW) words.push({ n: parseInt(mW[1], 10), word: mW[2] });
    else if (mD) defs.push({ letter: mD[1], text: mD[2] });
    else if (words.length === 0 && defs.length === 0) instruction += (instruction ? " " : "") + t;
    else if (defs.length > words.length) defs[defs.length - 1].text += " " + t;
    else if (words.length > 0) words[words.length - 1].word += " " + t;
    else instruction += (instruction ? " " : "") + t;
  }
  return { vp: { instruction, words, definitions: defs }, rest: lines.slice(i) };
}
function parseRC(lines: { text: string; page: number }[], st: Stat, startPage: number) {
  type Part = { letter: string; instruction: string; items: any[] };
  const parts: Part[] = [];
  let cur: Part | null = null;
  let curItem: any = null;
  for (const { text, page } of lines) {
    const t = text.trim();
    if (t === "") continue;
    const mPart = /^([A-C])\s+(\S.*)$/.exec(t);
    if (mPart && (!cur || cur.items.length > 0 || curItem !== null)) {
      if (cur) {
        if (curItem) { cur.items.push(curItem); curItem = null; }
        parts.push(cur);
      }
      cur = { letter: mPart[1], instruction: mPart[2], items: [] };
      curItem = null;
      continue;
    }
    if (mPart && cur && cur.items.length === 0 && curItem === null) {
      // ادامهٔ دستورالعمل جزء قبلی که با حرف تنهایی شروع شده؟ — عملاً رخ نمی‌دهد؛ fail-closed
      st.suspicious.push(`p.${page} [rc]: part-letter like line inside instruction: "${t.slice(0, 40)}"`);
      cur.instruction += " " + t;
      continue;
    }
    if (!cur) { st.suspicious.push(`p.${page} [rc]: content before first part: "${t.slice(0, 40)}"`); continue; }
    const mBlank = /^_+$/.exec(t);
    if (mBlank) {
      if (curItem) { curItem.blankLines = (curItem.blankLines ?? 0) + 1; }
      else st.suspicious.push(`p.${page} [rc]: blank-run without item`);
      continue;
    }
    const mNumBlank = /^(\d{1,2})\.\s*(_+)\s*(.+)$/.exec(t);
    const mNum = /^(\d{1,2})\.\s*(.*)$/.exec(t);
    const mOpt = /^([a-d])\.\s+(.+)$/.exec(t);
    if (mNumBlank && cur.letter === "A") {
      if (curItem) cur.items.push(curItem);
      curItem = { n: parseInt(mNumBlank[1], 10), blank: mNumBlank[2], text: mNumBlank[3] };
      continue;
    }
    if (mNum && cur.letter === "A") {
      // آیتم A بدون پیشوند ____ — ثبت صادقانه با blank خالی
      if (curItem) cur.items.push(curItem);
      st.suspicious.push(`p.${page} [rc]: part A item without blank prefix: "${t.slice(0, 40)}"`);
      curItem = { n: parseInt(mNum[1], 10), blank: "", text: mNum[2] };
      continue;
    }
    if (mNum && cur.letter === "C") {
      if (curItem) cur.items.push(curItem);
      curItem = { n: parseInt(mNum[1], 10), text: mNum[2] };
      continue;
    }
    if (mNum && cur.letter === "B") {
      if (curItem) cur.items.push(curItem);
      curItem = { n: parseInt(mNum[1], 10), text: mNum[2], options: [] };
      continue;
    }
    if (mOpt && cur.letter === "B") {
      if (!curItem) { st.suspicious.push(`p.${page} [rc]: option without question`); continue; }
      curItem.options.push({ letter: mOpt[1], text: mOpt[2] });
      continue;
    }
    // ادامهٔ متن
    if (curItem && cur.letter === "B") {
      curItem.text += " " + t;
    } else if (curItem) {
      curItem.text += " " + t;
    } else {
      cur.instruction += " " + t;
    }
  }
  if (cur) {
    if (curItem) cur.items.push(curItem);
    curItem = null;
    parts.push(cur);
  }
  const get = (L: string) => parts.find((p) => p.letter === L);
  const a = get("A"), b = get("B"), c = get("C");
  return {
    parts: {
      a: a ? { instruction: a.instruction, items: a.items } : undefined,
      b: b ? { instruction: b.instruction, items: b.items } : undefined,
      c: c ? { instruction: c.instruction, items: c.items } : undefined,
    },
    partCount: parts.length,
  };
}
function parseSummary(lines: { text: string; page: number }[], st: Stat, startPage: number) {
  const all = lines.map((x) => x.text.trim()).filter((t) => t !== "");
  const dspAll = deSp(all.join("\n"));
  // واریانت جدولی — «Fill in the blanks in the table…» + سرستون‌ها + جمله‌های شماره‌دار
  // (کشف A2: علاوه بر rw1-r24، در rw1-r07 هم هست — خارج از برآورد §۲ نقشه — ثبت صادقانه)
  const isTable = dspAll.includes("Fillintheblanksinthetable");
  if (isTable) {
    let numIdx = -1;
    const preLines: string[] = [];
    for (let i = 0; i < lines.length; i++) {
      const t = lines[i].text.trim();
      if (!t) continue;
      if (/^\d{1,2}[.\s]\s*\S/.test(t)) { numIdx = i; break; }
      preLines.push(t);
    }
    if (numIdx < 0) fail(`summary table sentences not found at p.${startPage}`);
    // سرستون‌ها = خطوط انتهایی بدون نقطهٔ پایانی (instruction ممکن است چندخطی با خط اول بی‌نقطه باشد)
    let headStart = preLines.length;
    while (headStart > 0 && !/[.:?!]$/.test(preLines[headStart - 1])) headStart--;
    const instruction = preLines.slice(0, headStart).join(" ");
    const headers = preLines.slice(headStart);
    const { items } = parseNumbered(lines.slice(numIdx));
    if (headers.length < 2 || headers.length > 4) {
      st.suspicious.push(`p.${startPage} [summary-table]: headers=${headers.length}: ${JSON.stringify(headers)}`);
    }
    return { kind: "table" as const, instruction, headers, sentences: items };
  }
  // واریانت select-three (سبک TOEFL — «First Sentence» + انتخاب ۳ از ۵) — کشف NEW در A2، ثبت صادقانه
  const firstIdx = lines.findIndex((x) => deSp(x.text.trim()).startsWith("FirstSentence"));
  if (firstIdx >= 0) {
    const instruction = lines.slice(0, firstIdx).map((x) => x.text.trim()).filter(Boolean).join(" ");
    const mFirst = /^First\s+Sentence:\s*(.*)$/.exec(lines[firstIdx].text.trim());
    const firstLines = [mFirst ? mFirst[1] : lines[firstIdx].text.trim()];
    let sentStart = -1;
    for (let i = firstIdx + 1; i < lines.length; i++) {
      const t = lines[i].text.trim();
      if (!t) continue;
      if (/^\d{1,2}[.\s]\s*\S/.test(t)) { sentStart = i; break; }
      firstLines.push(t);
    }
    if (sentStart < 0) fail(`summary select-three sentences not found at p.${startPage}`);
    const { items } = parseNumbered(lines.slice(sentStart));
    return { kind: "select-three" as const, instruction, firstSentence: firstLines.join(" "), sentences: items };
  }
  // fill-in: گروه‌های جداشده با خط خالی — باکس عبارت‌ها دوستونه است (جفت‌های ۲خطی طبیعی‌اند)
  const groups: string[][] = [];
  let cur: string[] = [];
  for (const { text } of lines) {
    const t = text.trim();
    if (t === "") { if (cur.length) { groups.push(cur); cur = []; } continue; }
    cur.push(t);
  }
  if (cur.length) groups.push(cur);
  if (groups.length < 2) fail(`summary fill-in groups=${groups.length} at p.${startPage}`);
  // عبارت‌های باکس ممکن است بدون خط خالی به انتهای دستورالعمل بچسبند — جداسازی خطوط بدون نقطهٔ پایانی از انتهای گروه اول
  const choicesFront: string[] = [];
  const g0 = groups[0];
  while (g0.length > 1 && !/[.:?!]$/.test(g0[g0.length - 1])) {
    choicesFront.unshift(g0.pop()!);
  }
  const instruction = g0.join(" ");
  const paraIdx = groups.findIndex((g) => g.some((l) => /\d\s*_{3,}/.test(l)));
  if (paraIdx < 0) fail(`summary paragraph not found at p.${startPage}`);
  const choices = [...choicesFront, ...groups.slice(1, paraIdx).flat()];
  const paragraph = groups[paraIdx].join(" ");
  return { kind: "fill-in" as const, instruction, choices, text: paragraph };
}
function parseVocabExt(lines: { text: string; page: number }[], st: Stat, startPage: number) {
  const groups: string[][] = [];
  let cur: string[] = [];
  for (const { text } of lines) {
    const t = text.trim();
    if (t === "") { if (cur.length) { groups.push(cur); cur = []; } continue; }
    cur.push(t);
  }
  if (cur.length) groups.push(cur);
  // واژهٔ اول بانک ممکن است بدون خط خالی به انتهای دستورالعمل بچسبد — جداسازی خطوط بدون نقطهٔ پایانی از انتهای گروه اول (بانک می‌تواند عبارت چندتوکنی باشد مثل «prone to»)
  const bankFront: string[] = [];
  const g0 = groups[0];
  while (g0.length > 1 && !/[.:?!]$/.test(g0[g0.length - 1])) {
    bankFront.unshift(g0.pop()!);
  }
  const instruction = g0.join(" ");
  const bank: string[] = [];
  let sentencesStart = -1;
  for (let i = 1; i < groups.length; i++) {
    if (groups[i].some((l) => /^\d{1,2}\.\s/.test(l))) { sentencesStart = i; break; }
    for (const l of groups[i]) bank.push(l);
  }
  if (sentencesStart < 0) fail(`vocabExt sentences not found at p.${startPage}`);
  const { items } = parseNumbered(groups[sentencesStart].map((l) => ({ text: l, page: startPage })));
  return { instruction, wordBank: [...bankFront, ...bank], sentences: items };
}

// ─── ۵) حلقهٔ ۲۴ ریدینگ ───
interface ReadingOut {
  id: string; bookId: "rw1";
  unit: number; unitTitle: string; indexInUnit: 1 | 2;
  title: string; printedPage: number; pdfPageRange: [number, number];
  trackMain: number; trackSupplemental: number;
  preReadingQuestions: { instruction: string; questions: QItem[] };
  vocabularyPreview: { instruction: string; words: { n: number; word: string }[]; definitions: { letter: string; text: string }[] };
  passage: PassageOut;
  readingComprehension: ReturnType<typeof parseRC>["parts"];
  summary: ({ kind: "fill-in"; instruction: string; choices: string[]; text: string } | { kind: "table"; instruction: string; headers: string[]; sentences: QItem[] } | { kind: "select-three"; instruction: string; firstSentence: string; sentences: QItem[] });
  vocabularyExtension: { instruction: string; wordBank: string[]; sentences: QItem[] };
  supplementalReading: { title: string; track: number | null; lines: string[]; text: string };
  discussion: { instruction: string; questions: QItem[] };
}
const readings: ReadingOut[] = [];
const perReadingStats: Record<string, Stat & { glosses: number; passageLines: number; suppLines: number }> = {};

for (let r = 0; r < 24; r++) {
  const tocEntry = toc[r];
  const S = tocEntry.printedPage;
  const E = S + 5;
  const st = newStat();
  const ctx: ParseCtx = { tocEntry, st };
  const stream = pageStream(S, E, st);
  const stripped = stripPreamble(stream, ctx);
  const seg = segment(stripped, st, S);

  const preReading = parsePreReading(seg.preReading);
  const vpSplit = parseVocabPreviewSplit(seg.vocabPreview, tocEntry.title);
  const vocabPreview = vpSplit.vp;
  const passage = parseTextBlock(vpSplit.rest, { mainTitle: tocEntry.title, expectTrack: true, ctx, region: "passage" });
  const rc = parseRC(seg.rc, st, S);
  const summary = parseSummary(seg.summary, st, S);
  const vocabExt = parseVocabExt(seg.vocabExt, st, S);
  // ساپلمنتال: عنوان داخل parseTextBlock بازسازی می‌شود (خطوط پیش از firstChar/Track)
  const supp = parseTextBlock(seg.supplemental, { expectTrack: true, ctx, region: "supplemental" });
  const discussion = parseNumbered(seg.discussion);

  // راستی‌آزمایی‌های هر ریدینگ (fail-closed)
  if (preReading.questions.length !== 3) fail(`r${r + 1}: preReading questions=${preReading.questions.length}`);
  if (vocabPreview.words.length !== 6) fail(`r${r + 1}: vocabPreview words=${vocabPreview.words.length}`);
  if (vocabPreview.definitions.length !== 6) fail(`r${r + 1}: vocabPreview defs=${vocabPreview.definitions.length}`);
  if (vocabExt.wordBank.length !== 6) fail(`r${r + 1}: vocabExt bank=${vocabExt.wordBank.length}`);
  if (vocabExt.sentences.length !== 6) fail(`r${r + 1}: vocabExt sentences=${vocabExt.sentences.length}`);
  if (discussion.items.length !== 2) fail(`r${r + 1}: discussion questions=${discussion.items.length}`);
  if (!passage.readingTime) fail(`r${r + 1}: readingTime missing`);
  if (!passage.wordCount) fail(`r${r + 1}: wordCount missing`);
  if (passage.track === null) fail(`r${r + 1}: trackMain missing`);
  if (!supp.title) fail(`r${r + 1}: supplemental title empty`);
  if (supp.track === null) fail(`r${r + 1}: trackSupplemental missing`);
  if (supp.track !== passage.track + 1) fail(`r${r + 1}: track pair ${passage.track}/${supp.track} not consecutive`);
  if (passage.lines.length < 8) fail(`r${r + 1}: passage too short (${passage.lines.length})`);
  if (supp.lines.length < 4) fail(`r${r + 1}: supplemental too short (${supp.lines.length})`);
  if (!rc.parts.a || rc.parts.a.items.length < 4) fail(`r${r + 1}: rc part A items=${rc.parts.a?.items.length}`);
  if (!rc.parts.b || rc.parts.b.items.length < 3) fail(`r${r + 1}: rc part B items=${rc.parts.b?.items.length}`);
  if (!rc.parts.c || rc.parts.c.items.length < 2) fail(`r${r + 1}: rc part C items=${rc.parts.c?.items.length}`);
  for (const q of rc.parts.b!.items) if (q.options?.length !== 4) fail(`r${r + 1}: rc B q${q.n} options=${q.options?.length}`);
  if (summary.kind === "fill-in" && summary.choices.length !== 6) fail(`r${r + 1}: summary choices=${summary.choices.length}`);
  if (summary.kind === "table" && summary.sentences.length !== 6) fail(`r${r + 1}: summary table sentences=${summary.sentences.length}`);
  if (summary.kind === "select-three" && summary.sentences.length !== 5) fail(`r${r + 1}: summary select-three sentences=${summary.sentences.length}`);

  const out: ReadingOut = {
    id: `rw1-r${String(r + 1).padStart(2, "0")}`,
    bookId: "rw1",
    unit: tocEntry.unit,
    unitTitle: tocEntry.unitTitle,
    indexInUnit: tocEntry.indexInUnit,
    title: tocEntry.title,
    printedPage: tocEntry.printedPage,
    pdfPageRange: [S, E],
    trackMain: passage.track!,
    trackSupplemental: supp.track!,
    preReadingQuestions: preReading,
    vocabularyPreview: vocabPreview,
    passage: passage,
    readingComprehension: rc.parts,
    summary: summary as ReadingOut["summary"],
    vocabularyExtension: vocabExt,
    supplementalReading: { title: supp.title ?? "", track: supp.track, lines: supp.lines, text: supp.text },
    discussion: { instruction: discussion.instruction, questions: discussion.items },
  };
  readings.push(out);
  perReadingStats[out.id] = { ...st, glosses: passage.glosses.length, passageLines: passage.lines.length, suppLines: supp.lines.length };
}

// ─── ۶) راستی‌آزمایی سراسری ───
const summaryKindIds: Record<string, string[]> = { "fill-in": [], "select-three": [], "table": [] };
{
  const tracks: number[] = [];
  for (const r of readings) { tracks.push(r.trackMain, r.trackSupplemental); }
  const sorted = [...tracks].sort((a, b) => a - b);
  if (sorted.length !== 48) fail(`tracks=${sorted.length}`);
  for (let i = 0; i < 48; i++) if (sorted[i] !== i + 1) fail(`track sequence broken at ${i + 1}: got ${sorted[i]}`);
  note("tracks == 1..48 exactly-once ✓ (تصحیح برآورد A0 عین سند A1 §۳)");

  // عنوان ساپلمنتال‌ها — نباید خالی باشد
  for (const r of readings) if (!r.supplementalReading.title) fail(`${r.id}: supplemental title empty`);

  // جدول Summary — فهرست کامل ثبت می‌شود (R24 + هر مورد دیگر)
  const tableReadings = readings.filter((r) => r.summary.kind === "table");
  note(`summary table variants: ${tableReadings.map((r) => r.id).join(",") || "none"} — عین انحراف §۴-۷ سند A1 + کشف NEW A2 (R07)`);
  const selectThreeReadings = readings.filter((r) => r.summary.kind === "select-three");
  note(`summary select-three variants: ${selectThreeReadings.map((r) => r.id).join(",") || "none"} — واریانت NEW کشف‌شده در A2 (ثبت صادقانه — خارج از برآورد نقشه §۲)`);
  for (const r of readings) summaryKindIds[r.summary.kind].push(r.id);
  note(`summary kinds: fill-in=${summaryKindIds["fill-in"].length} · select-three=${summaryKindIds["select-three"].length} · table=${summaryKindIds["table"].length}`);

  // کل مجموع واژه‌های passage
  const wordSum = readings.reduce((a, r) => a + (r.passage.wordCount ?? 0), 0);
  note(`sum of 24 passage wordCounts = ${wordSum}`);
}

// اثبات تغییرنکردگی کپچر (پسا)
for (const f of captureFiles) {
  const h = sha256(readFileSync(`${PAGES_DIR}/${f}`, "utf8"));
  if (h !== captureHashBefore[f]) fail(`capture file changed: ${f}`);
}
if (sha256(readFileSync(`${ROOT}/docs/qa/rw1-capture/capture-manifest.json`, "utf8")) !== manifestHash) fail("capture-manifest changed");
note("capture immutability: 148 pages + manifest byte-identical پیشا==پسا ✓");

// ─── ۷) خروجی‌ها ───
mkdirSync(`${OUT_DIR}/readings`, { recursive: true });
mkdirSync(RENDER_DIR, { recursive: true });

const renderShas: Record<string, string> = {};
for (const r of readings) {
  writeFileSync(`${OUT_DIR}/readings/${r.id}.json`, JSON.stringify(r, null, 2) + "\n");
}
note(`wrote 24 reading JSONs → src/data/reading-rw1/readings/`);

// types.ts (ثابت — دست‌نویس داخل اسکریپت تا بازتولیدپذیر باشد)
const TYPES_TS = `/**
 * قرارداد دادهٔ rw1 — Reading for the Real World 1 (Second Edition — Compass)
 * تولیدشده توسط scripts/rw1-a2-parse.ts (گام A2 — پارس ساختاری) — برای ویرایش دستی ممنوع.
 * این قرارداد «پیشنهادی» است و تا گیت G2 (تصویب رندر و قرارداد نمایش) و سپس A5 (ورود به قفسه ⛔ —
 * فقط با فرمان صریح مالک) به هیچ نقطه‌ای از اپ سیم‌خورده نیست.
 * منبع: docs/qa/rw1-capture/ (کپچر مکانیکی A1 — pdftotext صفر AI) + ۹ انحراف اعلان‌شدهٔ سند A1 §۴.
 * کلید پاسخ: صفر (کلید چاپی در کتاب وجود ندارد — گرهٔ A3 ⛔ سه گزینهٔ رأی مالک).
 */

export interface Rw1QItem {
  /** شمارهٔ آیتم چاپی */
  n: number;
  /** متن verbatim پس از نرمال‌سازی مکانیکی ۹ انحراف (بدون کلید — A3 ⛔) */
  text: string;
}

export interface Rw1WordPair { n: number; word: string; }
export interface Rw1LetterDef { letter: string; text: string; }
export interface Rw1Option { letter: string; text: string; }
export interface Rw1Gloss { term: string; definition: string; }

export interface Rw1Passage {
  /** Track صوتی چاپی (نarration با TTS اپ جایگزین می‌شود — O2: صفر دانلود صوت) */
  track: number;
  /** خطوط verbatim پسا-حذف آرتیفکت‌های حاشیه (شمارهٔ خط چاپی هر ۵ خط حذف شد — رأی نمایش در G2) */
  lines: string[];
  /** متن پیوسته (اتصال خطوط با قرارداد خط-تیره) */
  text: string;
  /** واژه‌نامهٔ حاشیه‌ای passage (term --- definition) */
  glosses: Rw1Gloss[];
  /** سطر چاپی «Reading Time ___ minutes ___ seconds» verbatim */
  readingTime: string;
  /** شمار واژهٔ چاپی passage */
  wordCount: number;
}

export interface Rw1RcPartTF { instruction: string; items: { n: number; blank: string; text: string }[]; }
export interface Rw1RcPartMCQ { instruction: string; items: { n: number; text: string; options: Rw1Option[] }[]; }
export interface Rw1RcPartOpen { instruction: string; items: { n: number; text: string; blankLines: number }[]; }

export interface Rw1SummaryFill {
  kind: "fill-in";
  instruction: string;
  /** فهرست عبارت‌های باکس (۶ قلم) */
  choices: string[];
  /** پاراگراف verbatim با جاهای خالی «N ____» */
  text: string;
}
export interface Rw1SummarySelectThree {
  kind: "select-three";
  instruction: string;
  /** جملهٔ آغازین verbatim (متن پس از «First Sentence:») */
  firstSentence: string;
  /** ۵ جملهٔ شماره‌دار برای انتخاب ۳ قلم (واریانت کشف‌شده در A2 — ثبت صادقانه) */
  sentences: Rw1QItem[];
}

export interface Rw1SummaryTable {
  kind: "table";
  instruction: string;
  /** سرستون‌های جدول (واریانت U12-R2 — سه‌ستونه) */
  headers: string[];
  /** جمله‌های شماره‌دار برای جای‌گذاری در ستون‌ها */
  sentences: Rw1QItem[];
}

export interface Rw1Supplemental {
  title: string;
  track: number;
  lines: string[];
  text: string;
}

export interface Rw1ReadingUnit {
  id: string;
  bookId: "rw1";
  unit: number;
  unitTitle: string;
  indexInUnit: 1 | 2;
  /** عنوان از TOC چاپی (تطبیق فضازدایی‌شده با صفحهٔ آغاز) */
  title: string;
  /** صفحهٔ چاپی آغاز (آفست PDF==چاپی تثبیت‌شدهٔ A1 = ۰) */
  printedPage: number;
  pdfPageRange: [number, number];
  trackMain: number;
  trackSupplemental: number;
  preReadingQuestions: { instruction: string; questions: Rw1QItem[] };
  vocabularyPreview: { instruction: string; words: Rw1WordPair[]; definitions: Rw1LetterDef[] };
  passage: Rw1Passage;
  readingComprehension: {
    a?: Rw1RcPartTF;
    b?: Rw1RcPartMCQ;
    c?: Rw1RcPartOpen;
  };
  summary: Rw1SummaryFill | Rw1SummarySelectThree | Rw1SummaryTable;
  vocabularyExtension: { instruction: string; wordBank: string[]; sentences: Rw1QItem[] };
  supplementalReading: Rw1Supplemental;
  discussion: { instruction: string; questions: Rw1QItem[] };
}
`;
writeFileSync(`${OUT_DIR}/types.ts`, TYPES_TS);
note("wrote types.ts");

// index.ts (رجیستری سبک + لودر تنبل per-reading — عین الگوی LOADERS کتاب‌ها؛ صفر سیم به اپ)
const metaLines = readings.map((r) => `  {
    id: "${r.id}",
    unit: ${r.unit},
    unitTitle: ${JSON.stringify(r.unitTitle)},
    indexInUnit: ${r.indexInUnit},
    title: ${JSON.stringify(r.title)},
    printedPage: ${r.printedPage},
    pdfPageRange: [${r.pdfPageRange[0]}, ${r.pdfPageRange[1]}],
    trackMain: ${r.trackMain},
    trackSupplemental: ${r.trackSupplemental},
    wordCount: ${r.passage.wordCount},
  },`).join("\n");
const INDEX_TS = `/**
 * رجیستری rw1 — تولیدشده توسط scripts/rw1-a2-parse.ts (گام A2) — ویرایش دستی ممنون است ممنوع.
 * ⛔ UNWIRED: این ماژول به هیچ نقطه‌ای از اپ import نشده است (ورود به قفسه = A5 فقط با فرمان صریح مالک).
 * معماری: per-reading JSON chunk + لودر تنبل — هم‌الگوی LOADERS کتاب‌ها (پسا-R19).
 */
import type { Rw1ReadingUnit } from "./types";

export const RW1_DATA_VERSION = "rw1-a2-v1";

export interface Rw1ReadingMeta {
  id: string;
  unit: number;
  unitTitle: string;
  indexInUnit: 1 | 2;
  title: string;
  printedPage: number;
  pdfPageRange: [number, number];
  trackMain: number;
  trackSupplemental: number;
  wordCount: number;
}

export const RW1_BOOK = {
  id: "rw1",
  title: "Reading for the Real World 1",
  edition: "Second Edition",
  authors: "Casey Malarcher · Andrea Janzen · Adam Worcester",
  publisher: "Compass Publishing © 2009",
  isbn: "978-1-59966-420-0",
  units: 12,
  readings: 24,
  sourceSha256: "44c5a3fbe255a0351fc5d8873d7ceae1374d012e8d4974d71c197bd91e05a2fe",
  note: "کلید چاپی موجود نیست — لایهٔ نمره‌دهی مشروط به رأی A3 مالک",
} as const;

export const RW1_READINGS: Rw1ReadingMeta[] = [
${metaLines}
];

type ReadingModule = { default: Rw1ReadingUnit };
// تایپ loader عمداً unknown است: تایپ JSON import widened می‌آید (bookId: string، pdfPageRange: number[])؛
// سازگاری ساختاری با قرارداد Rw1ReadingUnit در زمان تولید توسط اسکریپت تضمین شده و در loadRw1Reading cast می‌شود.
const LOADERS: Record<string, () => Promise<unknown>> = {
${readings.map((r) => `  "${r.id}": () => import("./readings/${r.id}.json"),`).join("\n")}
};

export async function loadRw1Reading(id: string): Promise<Rw1ReadingUnit> {
  const loader = LOADERS[id];
  if (!loader) throw new Error("unknown rw1 reading: " + id);
  // cast: تایپ‌های JSON import به‌صورت widened می‌آیند (bookId: string و pdfPageRange: number[]) —
  // سازگاری ساختاری با قرارداد در زمان اجرا توسط اسکریپت تولید تضمین شده است.
  return ((await loader()) as ReadingModule).default;
}
`;
writeFileSync(`${OUT_DIR}/index.ts`, INDEX_TS);
note("wrote index.ts (registry + lazy loaders — unwired)");

// ─── ۸) رندر نمونهٔ ۲ ریدینگ برای G2 (reading-01 + reading-24) ───
function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function renderReadingHtml(r: ReadingOut): string {
  const rc = r.readingComprehension;
  const parts: string[] = [];
  const card = (title: string, body: string) =>
    `<section class="card"><h2>${esc(title)}</h2>${body}</section>`;
  parts.push(card(
    "Pre-Reading Questions",
    `<p class="instruction">${esc(r.preReadingQuestions.instruction)}</p><ol>` +
    r.preReadingQuestions.questions.map((q) => `<li dir="auto">${esc(q.text)}</li>`).join("") + `</ol>`
  ));
  parts.push(card(
    "Vocabulary Preview",
    `<p class="instruction">${esc(r.vocabularyPreview.instruction)}</p><div class="vp"><ul>` +
    r.vocabularyPreview.words.map((w) => `<li dir="auto"><b>${w.n}.</b> ${esc(w.word)}</li>`).join("") +
    `</ul><ul>` +
    r.vocabularyPreview.definitions.map((d) => `<li dir="auto"><b>${d.left}.</b> ${esc(d.text)}</li>`).join("") +
    `</ul></div>`
  ));
  parts.push(card(
    `Passage — Track ${r.passage.track}`,
    `<p class="meta" dir="auto">${esc(r.passage.readingTime)} · ${r.passage.wordCount} words</p>` +
    `<div class="passage" dir="auto">${esc(r.passage.text)}</div>` +
    (r.passage.glosses.length
      ? `<details class="gloss"><summary>Glosses (${r.passage.glosses.length})</summary><ul>` +
        r.passage.glosses.map((g) => `<li dir="auto"><b>${esc(g.term)}</b> --- ${esc(g.definition)}</li>`).join("") +
        `</ul></details>`
      : "") +
    `<details class="ln"><summary>Lines view (${r.passage.lines.length})</summary><ol>` +
    r.passage.lines.map((l) => `<li dir="auto">${esc(l)}</li>`).join("") + `</ol></details>`
  ));
  if (rc.a) parts.push(card("Reading Comprehension — A (True/False)",
    `<p class="instruction" dir="auto">${esc(rc.a.instruction)}</p><ol>` +
    rc.a.items.map((q) => `<li dir="auto"><span class="blank">${esc(q.blank)}</span> ${esc(q.text)}</li>`).join("") + `</ol>`));
  if (rc.b) parts.push(card("Reading Comprehension — B (Multiple Choice)",
    `<p class="instruction" dir="auto">${esc(rc.b.instruction)}</p><ol>` +
    rc.b.items.map((q) => `<li dir="auto">${esc(q.text)}<ul class="opts">` +
      q.options.map((o) => `<li dir="auto"><b>${o.left}.</b> ${esc(o.text)}</li>`).join("") + `</ul></li>`).join("") + `</ol>`));
  if (rc.c) parts.push(card("Reading Comprehension — C (Open)",
    `<p class="instruction" dir="auto">${esc(rc.c.instruction)}</p><ol>` +
    rc.c.items.map((q) => `<li dir="auto">${esc(q.text)}${"<div class=\"wline\"></div>".repeat(q.blankLines ?? 0)}</li>`).join("") + `</ol>`));
  if (r.summary.kind === "fill-in") {
    parts.push(card("Summary",
      `<p class="instruction" dir="auto">${esc(r.summary.instruction)}</p><ul class="chips">` +
      r.summary.choices.map((c) => `<li dir="auto">${esc(c)}</li>`).join("") +
      `</ul><div class="passage" dir="auto">${esc(r.summary.text)}</div>`));
  } else if (r.summary.kind === "select-three") {
    parts.push(card("Summary (select-three variant)",
      `<p class="instruction" dir="auto">${esc(r.summary.instruction)}</p>` +
      `<div class="passage" dir="auto"><b>First Sentence:</b> ${esc(r.summary.firstSentence)}</div>` +
      `<ol>` + r.summary.sentences.map((s) => `<li dir="auto">${esc(s.text)}</li>`).join("") + `</ol>`));
  } else {
    parts.push(card("Summary (table variant — U12-R2)",
      `<p class="instruction" dir="auto">${esc(r.summary.instruction)}</p>` +
      `<div class="tbl"><div class="th">${r.summary.headers.map((h) => `<span dir="auto">${esc(h)}</span>`).join("")}</div>` +
      `<ol>` + r.summary.sentences.map((s) => `<li dir="auto">${esc(s.text)}</li>`).join("") + `</ol></div>`));
  }
  parts.push(card("Vocabulary Extension",
    `<p class="instruction" dir="auto">${esc(r.vocabularyExtension.instruction)}</p><ul class="chips">` +
    r.vocabularyExtension.wordBank.map((w) => `<li dir="auto">${esc(w)}</li>`).join("") +
    `</ul><ol>` + r.vocabularyExtension.sentences.map((s) => `<li dir="auto">${esc(s.text)}</li>`).join("") + `</ol>`));
  parts.push(card(`Supplemental Reading — Track ${r.supplementalReading.track ?? "?"}`,
    `<h3 dir="auto">${esc(r.supplementalReading.title)}</h3><div class="passage" dir="auto">${esc(r.supplementalReading.text)}</div>`));
  parts.push(card("Discussion",
    `<p class="instruction">${esc(r.discussion.instruction)}</p><ol>` +
    r.discussion.questions.map((q) => `<li dir="auto">${esc(q.text)}</li>`).join("") + `</ol>`));
  return `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>rw1 ${r.id} — ${esc(r.title)}</title>
<style>
  :root { color-scheme: light; }
  body { margin: 0; background: #faf9f7; color: #1f2937; font-family: Vazirmatn, "Segoe UI", Tahoma, sans-serif; }
  .wrap { max-width: 880px; margin: 0 auto; padding: 24px 16px 64px; }
  .hero { border: 1px solid #e5e1da; border-radius: 14px; padding: 18px 20px; background: #fff; margin-bottom: 16px; }
  .hero h1 { margin: 0 0 6px; font-size: 1.35rem; }
  .hero .sub { color: #6b7280; font-size: .85rem; line-height: 1.9; }
  .card { border: 1px solid #e5e1da; border-radius: 14px; padding: 16px 18px; background: #fff; margin-bottom: 14px; }
  .card h2 { margin: 0 0 10px; font-size: 1.05rem; color: #92400e; }
  .card h3 { margin: 8px 0; font-size: .98rem; }
  .instruction { color: #6b7280; font-size: .88rem; margin: 0 0 10px; }
  .meta { color: #9ca3af; font-size: .8rem; }
  .passage { line-height: 2; font-size: .95rem; white-space: pre-wrap; }
  .vp { display: flex; gap: 24px; flex-wrap: wrap; }
  .vp ul { margin: 0; padding-inline-start: 20px; }
  .opts { list-style: none; padding-inline-start: 12px; margin: 6px 0; }
  .chips { list-style: none; display: flex; flex-wrap: wrap; gap: 8px; padding: 0; margin: 0 0 12px; }
  .chips li { border: 1px solid #e5e1da; border-radius: 999px; padding: 4px 12px; background: #fdfcfb; font-size: .85rem; }
  .blank { font-family: monospace; color: #9ca3af; }
  .wline { border-bottom: 1px solid #d1d5db; height: 22px; margin: 8px 0; }
  details { margin-top: 10px; font-size: .85rem; }
  summary { cursor: pointer; color: #6b7280; }
  .tbl { border: 1px solid #e5e1da; border-radius: 10px; overflow: hidden; }
  .tbl .th { display: flex; background: #fdf3e7; font-weight: 700; }
  .tbl .th span { flex: 1; padding: 8px 10px; border-inline-end: 1px solid #e5e1da; font-size: .85rem; }
  .tbl ol { margin: 10px; padding-inline-start: 24px; }
  .foot { margin-top: 18px; color: #9ca3af; font-size: .78rem; line-height: 1.9; }
</style>
</head>
<body>
<div class="wrap">
  <div class="hero">
    <h1 dir="auto">${esc(r.title)}</h1>
    <div class="sub">
      Unit ${r.unit} — ${esc(r.unitTitle)} · Reading ${r.indexInUnit} · صفحهٔ چاپی ${r.printedPage} (PDF ${r.pdfPageRange[0]}–${r.pdfPageRange[1]}) · Tracks ${r.trackMain}/${r.trackSupplemental} · ${r.passage.wordCount} واژه<br>
      ${esc(r.unitTitle)} — ${esc(r.title)} · contract rw1-a2-v1
    </div>
  </div>
  ${parts.join("\n")}
  <div class="foot">
    نمونهٔ رندر گیت G2 — تولید مکانیکی از پارس A2 (scripts/rw1-a2-parse.ts) — صفر AI در پارس · کلید چاپی در کتاب موجود نیست ⇒ هیچ پاسخی رندر نمی‌شود (A3 ⛔ سه گزینهٔ رأی مالک) · شماره‌های خط چاپی حذف شده‌اند و در «Lines view» قابل‌مشاهده‌اند (رأی نمایش در G2) · ساپلمنتال زیر-کارت همان ریدینگ است (قرارداد پیشنهادی §۲ نقشه) · این فایل به اپ سیم‌خورده نیست (A5 ⛔).
  </div>
</div>
</body>
</html>
`;
}
for (const rid of ["rw1-r01", "rw1-r24"]) {
  const r = readings.find((x) => x.id === rid)!;
  const html = renderReadingHtml(r);
  const fname = `${rid}-render.html`;
  writeFileSync(`${RENDER_DIR}/${fname}`, html);
  renderShas[fname] = sha256(html);
}
note("wrote render samples: rw1-r01 + rw1-r24");

// ─── ۹) proof ───
const sumStat = (k: keyof Stat) => Object.values(perReadingStats).reduce((a, s) => a + (s[k] as number), 0);
const suspiciousAll = Object.entries(perReadingStats).flatMap(([id, s]) => s.suspicious.map((x) => `${id}: ${x}`));
const proof = {
  step: "rw1-A2",
  generatedAt: new Date().toISOString(),
  contract: "rw1-a2-v1",
  inputs: {
    capture: "docs/qa/rw1-capture/ (148 page JSONs — A1، pdftotext صفر AI)",
    captureImmutability: "148 pages + manifest: sha256 پیشا==پسا ✓ (فقط-خواندنی)",
  },
  method: "پارس ساختاری مکانیکی — صفر فراخوان AI — نرمال‌سازی فقط ۹ انحراف اعلان‌شدهٔ §۴ سند A1 با دروازه‌های context (بدون دست‌زدن به متن بدنه جز حذف آرتیفکت‌های حاشیه)",
  outputs: {
    dataContract: "src/data/reading-rw1/ (types.ts + readings/reading-01..24.json + index.ts — UNWIRED، ورود به قفسه A5 ⛔)",
    renderSamples: "docs/qa/rw1-a2-render-sample/rw1-r01-render.html + rw1-r24-render.html",
    proof: "docs/qa/rw1-a2-parse-proof-2026-12-10.json",
  },
  tocParity: { readings: 24, units: 12, pagesStep6: true, offsetZeroConsistent: true },
  tracks: { total: 48, set: "1..48 exactly-once", pairsConsecutive: true },
  blocksPerReading: {
    preReadingQuestions: 3, vocabularyPreviewWords: 6, vocabularyPreviewDefs: 6,
    rcPartA_min4: true, rcPartB_4optionsEach: true, rcPartC_min2: true,
    summaryKinds: {
      "fill-in": summaryKindIds["fill-in"].length,
      "select-three": { count: summaryKindIds["select-three"].length, readings: summaryKindIds["select-three"], note: "واریانت NEW کشف‌شده در A2 (سبک TOEFL — First Sentence + انتخاب ۳ از ۵) — خارج از برآورد §۲ نقشه — ثبت صادقانه" },
      "table": { count: summaryKindIds["table"].length, readings: summaryKindIds["table"] },
    }, vocabExtBank: 6, vocabExtSentences: 6,
    discussion: 2, supplemental: 24, readingTime: 24, wordCountLines: 24,
  },
  artifacts: {
    footersDropped: sumStat("footersDropped"),
    marginsDropped: sumStat("marginsDropped"),
    glossRefsDropped: sumStat("glossRefsDropped"),
    glueFixes: sumStat("glueFixes"),
    firstCharMerges: sumStat("firstCharMerges"),
    bannersDropped: sumStat("bannersDropped"),
    glossesCaptured: Object.values(perReadingStats).reduce((a, s) => a + s.glosses, 0),
  },
  suspicious: suspiciousAll,
  renderShas,
  wordCountSum: readings.reduce((a, r) => a + (r.passage.wordCount ?? 0), 0),
  gates: {
    g1: "CLOSED — رأی مالک ۲۰۲۶-۱۲-۱۰ (فرمان «گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها» trace 1a25efd0c66858b9 پس از بازبینی آفست ۰ + ۹ انحراف)",
    g2: "OPEN — بستهٔ ارائه: render samples + همین proof + docs/qa/rw1-a2-g2-materials-2026-12-10.md",
    a3: "⛔ بدون رأی مالک فقط مسیر verbatim — صفر کلید در داده",
    a5: "⛔ UNWIRED — صفر import از src/app و src/components",
  },
  unwiredProof: "رجیستری جدید فقط types/self-references دارد؛ صفر تغییر در src/app، src/components، src/lib، API، schema، db",
  executionLog: log,
};
writeFileSync(PROOF_PATH, JSON.stringify(proof, null, 2));

console.log("=== rw1-a2-parse DONE ===");
console.log(JSON.stringify({
  readings: readings.length,
  tracks: "1..48 ✓",
  artifacts: proof.artifacts,
  suspiciousCount: suspiciousAll.length,
  wordCountSum: proof.wordCountSum,
  renderShas,
}, null, 2));
if (suspiciousAll.length) {
  console.log("SUSPICIOUS:\n" + suspiciousAll.join("\n"));
  process.exit(3);
}
