/**
 * متادیتای کتاب «Reading for the Real World 1» — Second Edition — Compass Publishing — گام A5-rw1
 * استخراج مکانیکی pdftotext از PDF آپلودشدهٔ مالک (فازهای A0..A4 مسیر rw1) — مولد بازتولیدپذیر:
 * scripts/rw1-a5-build.mjs (یونیت‌ها) + مونتاژ دست‌نویس book.ts در همین پوشه.
 * عناوین یونیت/ریدینگ verbatim بدون ترجمه (رأی ⑥ G3-TYV — لایهٔ ناوبری) — قانون «پوشش ≠ صحت»:
 * ترجمهٔ فیلدهای مجاز کلاس FA-NEW است (ترجمهٔ ماشینی GLM — بازخوانی انسانی نشده؛ FA-REVIEWED صفر).
 */
import type { BookInfo, ChapterMeta } from "../types";
import { RW1_WIRED_UNITS } from "./readings-fa";

export const BOOK_INFO: BookInfo = {
  title: "Reading for the Real World 1",
  subtitle: "Second Edition — Compass Publishing — ریدینگ آکادمیک (ترجمهٔ ماشینی FA-NEW)",
  author: "Casey Malarcher · Andrea Janzen · Adam Worcester",
  edition: "Compass Publishing © 2009 — ISBN 978-1-59966-420-0",
  price: "رایگان",
  telegram: "@PracticalEnglishInKonkour",
};

const CHAPTER_COLORS = ["emerald", "amber", "teal", "violet", "orange", "rose"] as const;

/** ۱۲ فصل = ۱۲ یونیت چاپی (هر یونیت ۲ ریدینگ) — عناوین verbatim بدون ترجمه */
export const CHAPTERS: ChapterMeta[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((unit) => {
  const first = RW1_WIRED_UNITS.find((u) => u.unit === unit)!;
  return {
    id: unit,
    number: `یونیت ${unit.toLocaleString("fa-IR")}`,
    title: first.unitTitle,
    titleFa: first.unitTitle, // عناوین OUT verbatim — عین TYV (کپی EN → جعبهٔ نقل‌قول پنهان می‌ماند)
    quote: {
      en: first.unitTitle,
      fa: first.unitTitle,
      source: `یونیت ${unit} — Reading for the Real World 1 (کتاب ص ${first.printedPage})`,
    },
    minutes: 20,
    color: CHAPTER_COLORS[(unit - 1) % CHAPTER_COLORS.length],
    grammarTopics: [],
  };
});
