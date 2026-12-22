// 4ew1 — رجیستری داخلی بستهٔ داده (A2 — UNWIRED — در هیچ نقطهٔ اپ import نشده — A5 ⛔)
// کتاب ۲۲م قفسه: 4000 Essential English Words — Book 1 — Second Edition (Paul Nation — Compass Publishing — CEFR A2)
// تولید مکانیکی: bun scripts/4ew1-a2-parse.mjs — بازتولیدپذیر از clone صرف
// منبع: کپچر VLM A1 (docs/qa/4ew1-capture/a1 — promptVersion 4ew1-a1-v1) — رأی G1 مالک trace 1a29a8da4f6e1579
// نکتهٔ نوع: JSON import انواع لفظی (literal union) حمل نمی‌کند؛ cast با «as unknown as» —
// ضمانت‌های Runtime (pos ∈ مجموعهٔ بستهٔ هفت‌گانه · pagePart ∈ {1,2} · ۲۰ واژه · ۵ پرسش RC · …)
// از assertهای fail-closed اسکریپت پارس می‌آیند (سخت‌گیرتر از check زمان-کامپایل).
import type { FourEWBookIndex, FourEWUnit } from "./types";
import u01 from "./units/4ew1-u01.json";
import u02 from "./units/4ew1-u02.json";
import u03 from "./units/4ew1-u03.json";
import u04 from "./units/4ew1-u04.json";
import u05 from "./units/4ew1-u05.json";
import u06 from "./units/4ew1-u06.json";
import u07 from "./units/4ew1-u07.json";
import u08 from "./units/4ew1-u08.json";
import u09 from "./units/4ew1-u09.json";
import u10 from "./units/4ew1-u10.json";
import u11 from "./units/4ew1-u11.json";
import u12 from "./units/4ew1-u12.json";
import u13 from "./units/4ew1-u13.json";
import u14 from "./units/4ew1-u14.json";
import u15 from "./units/4ew1-u15.json";
import u16 from "./units/4ew1-u16.json";
import u17 from "./units/4ew1-u17.json";
import u18 from "./units/4ew1-u18.json";
import u19 from "./units/4ew1-u19.json";
import u20 from "./units/4ew1-u20.json";
import u21 from "./units/4ew1-u21.json";
import u22 from "./units/4ew1-u22.json";
import u23 from "./units/4ew1-u23.json";
import u24 from "./units/4ew1-u24.json";
import u25 from "./units/4ew1-u25.json";
import u26 from "./units/4ew1-u26.json";
import u27 from "./units/4ew1-u27.json";
import u28 from "./units/4ew1-u28.json";
import u29 from "./units/4ew1-u29.json";
import u30 from "./units/4ew1-u30.json";
import bookIndexJson from "./book-index.json";

export const FOUR_EW_ID = "4ew1" as const;

export const FOUR_EW_UNIT_COUNT = 30;

export const FOUR_EW_UNITS: FourEWUnit[] = [
  u01 as unknown as FourEWUnit,
  u02 as unknown as FourEWUnit,
  u03 as unknown as FourEWUnit,
  u04 as unknown as FourEWUnit,
  u05 as unknown as FourEWUnit,
  u06 as unknown as FourEWUnit,
  u07 as unknown as FourEWUnit,
  u08 as unknown as FourEWUnit,
  u09 as unknown as FourEWUnit,
  u10 as unknown as FourEWUnit,
  u11 as unknown as FourEWUnit,
  u12 as unknown as FourEWUnit,
  u13 as unknown as FourEWUnit,
  u14 as unknown as FourEWUnit,
  u15 as unknown as FourEWUnit,
  u16 as unknown as FourEWUnit,
  u17 as unknown as FourEWUnit,
  u18 as unknown as FourEWUnit,
  u19 as unknown as FourEWUnit,
  u20 as unknown as FourEWUnit,
  u21 as unknown as FourEWUnit,
  u22 as unknown as FourEWUnit,
  u23 as unknown as FourEWUnit,
  u24 as unknown as FourEWUnit,
  u25 as unknown as FourEWUnit,
  u26 as unknown as FourEWUnit,
  u27 as unknown as FourEWUnit,
  u28 as unknown as FourEWUnit,
  u29 as unknown as FourEWUnit,
  u30 as unknown as FourEWUnit,
];

export const FOUR_EW_BOOK_INDEX: FourEWBookIndex = bookIndexJson as unknown as FourEWBookIndex;
