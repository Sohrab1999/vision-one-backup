/**
 * متادیتای کتاب «English Idioms in Use Advanced» — Cambridge University Press — گام A5-iiu-adv
 * شناسنامه عین §۱ نقشهٔ راه (نقشه راه ها/نقشه-راه-استخراج-باکیفیت-...-2026-12-11.md) — صفر ادعای خارج از اسکن.
 * عناوین یونیت/بخش verbatim بدون ترجمه (رأی ⑥ G3-TYV — لایهٔ ناوبری) — قانون «پوشش ≠ صحت»:
 * ترجمهٔ فیلدهای مجاز کلاس FA-NEW است (ماشینی GLM — بازخوانی انسانی نشده؛ FA-REVIEWED صفر).
 */
import type { BookInfo, ChapterMeta } from "../types";
import { IIU_ADV_WIRED_UNITS } from "./readings-fa";

export const BOOK_INFO: BookInfo = {
  title: "English Idioms in Use Advanced",
  subtitle: "Advanced — Cambridge University Press — اصطلاحات (ترجمهٔ ماشینی FA-NEW)",
  author: "Felicity O'Dell · Michael McCarthy", // از §۱ نقشه — ترتیب چاپی عین شناسنامه
  edition: "Cambridge University Press © 2010 (First published 2010) — ISBN 978-0-521-74429-4 Paperback",
  price: "رایگان",
  telegram: "@PracticalEnglishInKonkour",
};

const CHAPTER_COLORS = ["emerald", "amber", "teal", "violet", "orange", "rose"] as const;

/** ۶۰ فصل = ۶۰ یونیت دولصفه‌ای — عناوین verbatim بدون ترجمه */
export const CHAPTERS: ChapterMeta[] = IIU_ADV_WIRED_UNITS.map((u) => ({
  id: u.unit,
  number: `یونیت ${u.unit.toLocaleString("fa-IR")}`,
  title: u.title,
  titleFa: u.title, // عناوین OUT verbatim — کپی EN (جعبهٔ نقل‌قول پنهان می‌ماند)
  quote: {
    en: u.title,
    fa: u.title,
    source: `یونیت ${u.unit} — English Idioms in Use Advanced (ص ${u.pages.presentationPrinted} چاپی)`,
  },
  minutes: 20,
  color: CHAPTER_COLORS[(u.unit - 1) % CHAPTER_COLORS.length],
  grammarTopics: [],
}));
