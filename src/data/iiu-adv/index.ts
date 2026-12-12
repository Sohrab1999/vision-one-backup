// iiu-adv — رجیستری داخلی بستهٔ داده (A2+A3 — UNWIRED — در هیچ نقطهٔ اپ import نشده — A5 ⛔)
// بخش A2 (units/book-index): تولید مکانیکی bun scripts/iiu-adv-a2-parse.mjs — بازتولیدپذیر از clone صرف
// بخش A3 (key): فایل‌های key/*.json تولید مکانیکی bun scripts/iiu-adv-a3-key-parse.mjs — رجیستری دستی-افزوده (اعلان صادقانه — عین الگوی دستی types.ts)
// منبع: کپچر VLM A1 (docs/qa/iiu-adv-capture/a1 — promptVersion iiu-adv-a1-v1) — رأی G1 مالک trace 1a26a91c895bf041 · رأی G2 مالک trace 1a26c6dfdcfb37e1
import type { IiuAdvBookIndex, IiuAdvKeyUnit, IiuAdvUnit } from "./types";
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
import k01 from "./key/iiu-u01.json";
import k02 from "./key/iiu-u02.json";
import k03 from "./key/iiu-u03.json";
import k04 from "./key/iiu-u04.json";
import k05 from "./key/iiu-u05.json";
import k06 from "./key/iiu-u06.json";
import k07 from "./key/iiu-u07.json";
import k08 from "./key/iiu-u08.json";
import k09 from "./key/iiu-u09.json";
import k10 from "./key/iiu-u10.json";
import k11 from "./key/iiu-u11.json";
import k12 from "./key/iiu-u12.json";
import k13 from "./key/iiu-u13.json";
import k14 from "./key/iiu-u14.json";
import k15 from "./key/iiu-u15.json";
import k16 from "./key/iiu-u16.json";
import k17 from "./key/iiu-u17.json";
import k18 from "./key/iiu-u18.json";
import k19 from "./key/iiu-u19.json";
import k20 from "./key/iiu-u20.json";
import k21 from "./key/iiu-u21.json";
import k22 from "./key/iiu-u22.json";
import k23 from "./key/iiu-u23.json";
import k24 from "./key/iiu-u24.json";
import k25 from "./key/iiu-u25.json";
import k26 from "./key/iiu-u26.json";
import k27 from "./key/iiu-u27.json";
import k28 from "./key/iiu-u28.json";
import k29 from "./key/iiu-u29.json";
import k30 from "./key/iiu-u30.json";
import k31 from "./key/iiu-u31.json";
import k32 from "./key/iiu-u32.json";
import k33 from "./key/iiu-u33.json";
import k34 from "./key/iiu-u34.json";
import k35 from "./key/iiu-u35.json";
import k36 from "./key/iiu-u36.json";
import k37 from "./key/iiu-u37.json";
import k38 from "./key/iiu-u38.json";
import k39 from "./key/iiu-u39.json";
import k40 from "./key/iiu-u40.json";
import k41 from "./key/iiu-u41.json";
import k42 from "./key/iiu-u42.json";
import k43 from "./key/iiu-u43.json";
import k44 from "./key/iiu-u44.json";
import k45 from "./key/iiu-u45.json";
import k46 from "./key/iiu-u46.json";
import k47 from "./key/iiu-u47.json";
import k48 from "./key/iiu-u48.json";
import k49 from "./key/iiu-u49.json";
import k50 from "./key/iiu-u50.json";
import k51 from "./key/iiu-u51.json";
import k52 from "./key/iiu-u52.json";
import k53 from "./key/iiu-u53.json";
import k54 from "./key/iiu-u54.json";
import k55 from "./key/iiu-u55.json";
import k56 from "./key/iiu-u56.json";
import k57 from "./key/iiu-u57.json";
import k58 from "./key/iiu-u58.json";
import k59 from "./key/iiu-u59.json";
import k60 from "./key/iiu-u60.json";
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

export const IIU_ADV_KEY_UNITS: IiuAdvKeyUnit[] = [
  k01,
  k02,
  k03,
  k04,
  k05,
  k06,
  k07,
  k08,
  k09,
  k10,
  k11,
  k12,
  k13,
  k14,
  k15,
  k16,
  k17,
  k18,
  k19,
  k20,
  k21,
  k22,
  k23,
  k24,
  k25,
  k26,
  k27,
  k28,
  k29,
  k30,
  k31,
  k32,
  k33,
  k34,
  k35,
  k36,
  k37,
  k38,
  k39,
  k40,
  k41,
  k42,
  k43,
  k44,
  k45,
  k46,
  k47,
  k48,
  k49,
  k50,
  k51,
  k52,
  k53,
  k54,
  k55,
  k56,
  k57,
  k58,
  k59,
  k60,
];
