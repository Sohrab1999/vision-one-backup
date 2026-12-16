/**
 * iiu-adv — پروجکشن مسطح Reading (برای جست‌وجو/واژه-در-بافت) + اکسپورت یونیت‌های سیم‌کشی‌شده (A5)
 * عناوین verbatim بدون ترجمه (رأی ⑥ G3-TYV) — کلاس ترجمه FA-NEW (FA-REVIEWED = صفر).
 */
import type { Reading } from "../types";
import { IIU_ADV_WIRED_UNITS } from "./wired-index";

export { IIU_ADV_WIRED_UNITS };

/** ارائهٔ هر یونیت → یک Reading مسطح (خطوط بلوک‌های ارائه — برای جست‌وجو/واژه-در-بافت) */
export const IIU_ADV_READING_LIST: Reading[] = IIU_ADV_WIRED_UNITS.map((u) => ({
  id: `iiu-u${String(u.unit).padStart(2, "0")}`,
  lesson: u.unit,
  title: u.title,
  titleFa: u.title, // عناوین OUT verbatim — بدون ترجمه
  source: `English Idioms in Use Advanced — ص ${u.pages.presentationPrinted} چاپی`,
  paragraphs: u.presentationBlocks.flatMap((b, bi) => {
    const faB = u.fa.pres[bi];
    const faLines = faB?.lines ?? [];
    return b.lines.map((en, i) => ({ en, fa: faLines[i] ?? "" }));
  }),
}));
