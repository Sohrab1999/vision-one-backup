/**
 * 4ew1 — پروجکشن مسطح Reading (برای جست‌وجو/واژه-در-بافت) + اکسپورت یونیت‌های سیم‌کشی‌شده (A5)
 * عین الگوی iiu-adv/readings-fa.ts — گام A5-4ew1 (فرمان مستقل مالک trace 1a2ad354841b23f5).
 * عنوان متن خواندنی چاپی (۳۰/۳۰ titleدار — فکت چاپی) EN verbatim؛ titleFa = ترجمهٔ ماشینی W3 (FA-NEW).
 * کلاس ترجمه: FA-NEW (FA-REVIEWED = صفر — گیت ایستادهٔ مالک) — صفر صوت/تصویر (O2).
 */
import type { Reading } from "../types";
import { FOUR_EW_WIRED_UNITS } from "./wired-index";

export { FOUR_EW_WIRED_UNITS };

/** متن خواندنی هر یونیت → یک Reading مسطح (خطوط passage دو-زبانه — برای جست‌وجو/واژه-در-بافت) */
export const FOUR_EW_READING_LIST: Reading[] = FOUR_EW_WIRED_UNITS.map((u) => ({
  id: `4ew1-u${String(u.unit).padStart(2, "0")}`,
  lesson: u.unit,
  title: u.passage.title,
  titleFa: u.fa.passage.titleFa,
  source: `یونیت ${u.unit.toLocaleString("fa-IR")} — 4000 Essential English Words Book 1 (ص ${u.passage.printedPage} چاپی)`,
  paragraphs: u.passage.lines.map((en, i) => ({ en, fa: u.fa.passage.lineFa[i] ?? "" })),
}));
