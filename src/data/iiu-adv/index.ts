// iiu-adv — رجیستری داخلی بستهٔ داده (A2 — UNWIRED — در هیچ نقطهٔ اپ import نشده — A5 ⛔)
// تولید مکانیکی: bun scripts/iiu-adv-a2-parse.mjs — بازتولیدپذیر از clone صرف
// منبع: کپچر VLM A1 (docs/qa/iiu-adv-capture/a1 — promptVersion iiu-adv-a1-v1) — رأی G1 مالک trace 1a26a91c895bf041
import type { IiuAdvBookIndex, IiuAdvUnit } from "./types";
import u01 from "./units/iiu-u01.json";
import u02 from "./units/iiu-u02.json";
import u03 from "./units/iiu-u03.json";
import u04 from "./units/iiu-u04.json";
import u05 from "./units/iiu-u05.json";
import u06 from "./units/iiu-u06.json";
import u07 from "./units/iiu-u07.json";
import u08 from "./units/iiu-u08.json";
import u09 from "./units/iiu-u09.json";
import u10 from "./units/iiu-u10.json";
import u11 from "./units/iiu-u11.json";
import u12 from "./units/iiu-u12.json";
import u13 from "./units/iiu-u13.json";
import u14 from "./units/iiu-u14.json";
import u15 from "./units/iiu-u15.json";
import u16 from "./units/iiu-u16.json";
import u17 from "./units/iiu-u17.json";
import u18 from "./units/iiu-u18.json";
import u19 from "./units/iiu-u19.json";
import u20 from "./units/iiu-u20.json";
import u21 from "./units/iiu-u21.json";
import u22 from "./units/iiu-u22.json";
import u23 from "./units/iiu-u23.json";
import u24 from "./units/iiu-u24.json";
import u25 from "./units/iiu-u25.json";
import u26 from "./units/iiu-u26.json";
import u27 from "./units/iiu-u27.json";
import u28 from "./units/iiu-u28.json";
import u29 from "./units/iiu-u29.json";
import u30 from "./units/iiu-u30.json";
import u31 from "./units/iiu-u31.json";
import u32 from "./units/iiu-u32.json";
import u33 from "./units/iiu-u33.json";
import u34 from "./units/iiu-u34.json";
import u35 from "./units/iiu-u35.json";
import u36 from "./units/iiu-u36.json";
import u37 from "./units/iiu-u37.json";
import u38 from "./units/iiu-u38.json";
import u39 from "./units/iiu-u39.json";
import u40 from "./units/iiu-u40.json";
import u41 from "./units/iiu-u41.json";
import u42 from "./units/iiu-u42.json";
import u43 from "./units/iiu-u43.json";
import u44 from "./units/iiu-u44.json";
import u45 from "./units/iiu-u45.json";
import u46 from "./units/iiu-u46.json";
import u47 from "./units/iiu-u47.json";
import u48 from "./units/iiu-u48.json";
import u49 from "./units/iiu-u49.json";
import u50 from "./units/iiu-u50.json";
import u51 from "./units/iiu-u51.json";
import u52 from "./units/iiu-u52.json";
import u53 from "./units/iiu-u53.json";
import u54 from "./units/iiu-u54.json";
import u55 from "./units/iiu-u55.json";
import u56 from "./units/iiu-u56.json";
import u57 from "./units/iiu-u57.json";
import u58 from "./units/iiu-u58.json";
import u59 from "./units/iiu-u59.json";
import u60 from "./units/iiu-u60.json";
import bookIndexJson from "./book-index.json";

export const IIU_ADV_ID = "iiu-adv" as const;

export const IIU_ADV_UNIT_COUNT = 60;

export const IIU_ADV_UNITS: IiuAdvUnit[] = [
  u01,
  u02,
  u03,
  u04,
  u05,
  u06,
  u07,
  u08,
  u09,
  u10,
  u11,
  u12,
  u13,
  u14,
  u15,
  u16,
  u17,
  u18,
  u19,
  u20,
  u21,
  u22,
  u23,
  u24,
  u25,
  u26,
  u27,
  u28,
  u29,
  u30,
  u31,
  u32,
  u33,
  u34,
  u35,
  u36,
  u37,
  u38,
  u39,
  u40,
  u41,
  u42,
  u43,
  u44,
  u45,
  u46,
  u47,
  u48,
  u49,
  u50,
  u51,
  u52,
  u53,
  u54,
  u55,
  u56,
  u57,
  u58,
  u59,
  u60,
];

export const IIU_ADV_BOOK_INDEX: IiuAdvBookIndex = bookIndexJson as IiuAdvBookIndex;
