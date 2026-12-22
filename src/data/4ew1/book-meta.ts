/**
 * متادیتای کتاب «4000 Essential English Words — Book 1» — Paul Nation — Compass Publishing — گام A2-4ew1
 * شناسنامه عین §۱ نقشهٔ راه (نقشه راه ها/نقشه-راه-استخراج-باکیفیت-4000-Essential-English-Words-Book-1-2026-12-21.md)
 * — صفر ادعای خارج از اسکن — UNWIRED (A5 ⛔ — در هیچ رجیستری/db/UI وارد نشده).
 * عناوین یونیت مکانیکی «Unit N» — کتاب عنوان چاپی یونیت نمی‌چاپد (§C-۷ مواد G1 — صفر عنوانِ ساخته‌شده).
 * quote.en = عنوان متن خواندنی چاپی یونیت (۳۰/۳۰ titleدار — فکت چاپی، نه محتوای ساخته‌شده).
 * قانون «پوشش ≠ صحت»: ترجمهٔ فیلدهای مجاز کلاس FA-NEW است (ماشینی — بازخوانی انسانی نشده؛
 * FA-REVIEWED = صفر — گیت ایستادهٔ مالک) — این فایل صفر ترجمه دارد (عناوین EN مکانیکی).
 */
import type { BookInfo, ChapterMeta } from "../types";
import bookIndexJson from "./book-index.json";
import type { FourEWBookIndex } from "./types";

const INDEX = bookIndexJson as unknown as FourEWBookIndex;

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

/** ۳۰ فصل = ۳۰ یونیت شش‌صفحه‌ای — عنوان مکانیکی + quote.en = عنوان متن خواندنی چاپی */
export const CHAPTERS: ChapterMeta[] = INDEX.units.map((u) => ({
  id: u.unit,
  number: `یونیت ${u.unit.toLocaleString("fa-IR")}`,
  title: `Unit ${u.unit}`,
  titleFa: `یونیت ${u.unit.toLocaleString("fa-IR")}`,
  quote: {
    en: u.passageTitle,
    fa: u.passageTitle, // عنوان OUT verbatim — کپی EN (جعبهٔ نقل‌قول پنهان می‌ماند)
    source: `یونیت ${u.unit} — 4000 Essential English Words Book 1 (ص ${u.printedPages[0]} چاپی)`,
  },
  minutes: 20,
  color: CHAPTER_COLORS[(u.unit - 1) % CHAPTER_COLORS.length],
  grammarTopics: [],
}));
