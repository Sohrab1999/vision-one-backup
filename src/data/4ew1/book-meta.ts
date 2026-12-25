/**
 * متادیتای کتاب «4000 Essential English Words — Book 1» — Paul Nation — Compass Publishing
 * شناسنامه عین §۱ نقشهٔ راه (نقشه راه ها/نقشه-راه-استخراج-باکیفیت-4000-Essential-English-Words-Book-1-2026-12-21.md)
 * — صفر ادعای خارج از اسکن — گام A5-4ew1 (فرمان مستقل مالک trace 1a2ad354841b23f5 — عین الگوی iiu-adv/book-meta.ts).
 * عناوین یونیت مکانیکی «Unit N» — کتاب عنوان چاپی یونیت نمی‌چاپد (§C-۷ مواد G1 — صفر عنوانِ ساخته‌شده).
 * quote.en = عنوان متن خواندنی چاپی یونیت (۳۰/۳۰ titleدار — فکت چاپی)؛
 * quote.fa = ترجمهٔ ماشینی همان عنوان از موج W3 (FA-NEW — passage.title) — از لایهٔ سیم‌کشی‌شده.
 * کلاس ترجمه: FA-NEW — «پوشش ≠ صحت» — FA-REVIEWED = صفر (گیت ایستادهٔ مالک).
 */
import type { BookInfo, ChapterMeta } from "../types";
import { FOUR_EW_WIRED_UNITS } from "./wired-index";

export const BOOK_INFO: BookInfo = {
  title: "4000 Essential English Words — Book 1",
  subtitle: "Second Edition — Paul Nation — Compass Publishing — CEFR A2",
  author: "Paul Nation", // عین §۱ نقشه — شناسنامهٔ چاپی
  edition:
    "Compass Publishing — Second Edition — ۱۹۸ صفحهٔ PDF — ISBN در صفحات رندرشده دیده نشده (ثبت صادقانهٔ ابهام — §۱ نقشه)",
  price: "رایگان",
  telegram: "@PracticalEnglishInKonkour",
};

const CHAPTER_COLORS = ["emerald", "amber", "teal", "violet", "orange", "rose"] as const;

/** ۳۰ فصل = ۳۰ یونیت شش‌صفحه‌ای — عنوان مکانیکی + quote دو-زبانه از متن خواندنی چاپی */
export const CHAPTERS: ChapterMeta[] = FOUR_EW_WIRED_UNITS.map((u) => ({
  id: u.unit,
  number: `یونیت ${u.unit.toLocaleString("fa-IR")}`,
  title: `Unit ${u.unit}`,
  titleFa: `یونیت ${u.unit.toLocaleString("fa-IR")}`,
  quote: {
    en: u.passage.title,
    fa: u.fa.passage.titleFa,
    source: `یونیت ${u.unit} — 4000 Essential English Words Book 1 (ص ${u.passage.printedPage} چاپی)`,
  },
  minutes: 20,
  color: CHAPTER_COLORS[(u.unit - 1) % CHAPTER_COLORS.length],
  grammarTopics: [],
}));
