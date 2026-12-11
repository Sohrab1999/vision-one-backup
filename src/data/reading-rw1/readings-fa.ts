/**
 * لایهٔ ریدینگ‌های مسطح rw1 — پاراگراف passage (EN verbatim + fa FA-NEW) — گام A5-rw1.
 * مصرف‌کننده: SENTENCE_LOADERS واژه-در-بافت (src/lib/word-in-context.ts — الگوی readingsOnlyLoader
 * هیل/کالوکیشن) + ایندکس جست‌وجوی سراسری — D7: پاراگراف بی‌fa حذف (اینجا fa موجود است).
 * تولیدشده توسط scripts/rw1-a5-build.mjs (بازتولیدپذیر) — ویرایش دستی ممنوع.
 * عناوین verbatim بدون ترجمه (رأی ⑥ G3-TYV) — کلید کلاس FA-NEW در فوتر کتاب.
 */
import type { Reading } from "../types";
import WIRED_R01 from "./wired/rw1-r01.json";
import WIRED_R02 from "./wired/rw1-r02.json";
import WIRED_R03 from "./wired/rw1-r03.json";
import WIRED_R04 from "./wired/rw1-r04.json";
import WIRED_R05 from "./wired/rw1-r05.json";
import WIRED_R06 from "./wired/rw1-r06.json";
import WIRED_R07 from "./wired/rw1-r07.json";
import WIRED_R08 from "./wired/rw1-r08.json";
import WIRED_R09 from "./wired/rw1-r09.json";
import WIRED_R10 from "./wired/rw1-r10.json";
import WIRED_R11 from "./wired/rw1-r11.json";
import WIRED_R12 from "./wired/rw1-r12.json";
import WIRED_R13 from "./wired/rw1-r13.json";
import WIRED_R14 from "./wired/rw1-r14.json";
import WIRED_R15 from "./wired/rw1-r15.json";
import WIRED_R16 from "./wired/rw1-r16.json";
import WIRED_R17 from "./wired/rw1-r17.json";
import WIRED_R18 from "./wired/rw1-r18.json";
import WIRED_R19 from "./wired/rw1-r19.json";
import WIRED_R20 from "./wired/rw1-r20.json";
import WIRED_R21 from "./wired/rw1-r21.json";
import WIRED_R22 from "./wired/rw1-r22.json";
import WIRED_R23 from "./wired/rw1-r23.json";
import WIRED_R24 from "./wired/rw1-r24.json";
import type { Rw1WiredUnit } from "./wired-types";

export const RW1_WIRED_UNITS: Rw1WiredUnit[] = [
  WIRED_R01, WIRED_R02, WIRED_R03, WIRED_R04, WIRED_R05, WIRED_R06,
  WIRED_R07, WIRED_R08, WIRED_R09, WIRED_R10, WIRED_R11, WIRED_R12,
  WIRED_R13, WIRED_R14, WIRED_R15, WIRED_R16, WIRED_R17, WIRED_R18,
  WIRED_R19, WIRED_R20, WIRED_R21, WIRED_R22, WIRED_R23, WIRED_R24,
] as unknown as Rw1WiredUnit[]; // JSON import تایپ را پهن می‌کند (pdfPageRange number[]) — پل unknown

/** ریدینگ‌های مسطح — یک پاراگراف به‌ازای هر passage (دو زبانه) — برای جست‌وجو/واژه-در-بافت */
export const RW1_READING_LIST: Reading[] = RW1_WIRED_UNITS.map((u) => ({
  id: u.id,
  lesson: u.unit,
  title: u.title,
  titleFa: u.title, // عناوین OUT verbatim — عین TYV (بدون ترجمه)
  source: `Reading for the Real World 1 — ص ${u.printedPage} چاپی`,
  paragraphs: [{ en: u.passage.text, fa: u.fa.passage }],
}));
