// iiu-adv — قرارداد سیم‌کشی A5 (قرارداد iiu-adv-a5-wired-v1) — یونیت A2 verbatim + لایهٔ fa (FA-NEW) + کلید چاپی A3 verbatim
// مولد: scripts/iiu-adv-a5-build.mjs (بازتولیدپذیر — fail-closed) — خروجی: wired/iiu-u01..60.json + wired-index.ts + quiz-seed.ts
// کلاس ترجمه: FA-NEW — FA-REVIEWED = صفر (گیت ایستادهٔ مالک) — کلید/Index/عناوین/نام بخش‌ها verbatim (OUT — رأی ⑥ G3-TYV + قراردادهای نمره‌دهی A3 trace 1a26e8bc0d169dc1)
import type { IiuAdvKeyUnit, IiuAdvUnit } from "./types";

/** لایهٔ fa یک بلوک ارائه/غیرتمرین — موازی با بلوک A2 (خطوط هم‌اندیس) */
export interface IiuAdvFaBlock {
  /** fa سرتیتر بلوک (فقط اگر سگمنت title موجود باشد) */
  title?: string | null;
  /** fa خطوط بلوک — هم‌اندیس با lines بلوک A2 */
  lines: string[];
}

/** لایهٔ fa یک تمرین — موازی با تمرین A2 */
export interface IiuAdvFaExercise {
  /** fa دستور تمرین */
  instruction: string | null;
  /** fa خطوط تمرین — هم‌اندیس با lines تمرین A2 */
  lines: string[];
}

/** لایهٔ fa کامل یک یونیت — ساختار موازی عین قرارداد R2 (کلیدهای سطح-فیلد A4) */
export interface IiuAdvFaLayer {
  /** موازی با presentationBlocks */
  pres: IiuAdvFaBlock[];
  /** موازی با exercises */
  exercises: IiuAdvFaExercise[];
  /** fa سرتیتر Exercises صفحهٔ راست (اگر سگمنت exh.title موجود باشد) */
  exhTitle: string | null;
  /** موازی با exercisesExtraBlocks */
  extra: IiuAdvFaBlock[];
}

/** یونیت سیم‌کشی‌شده — یونیت A2 verbatim + لایهٔ fa + کلید چاپی A3 verbatim (OUT — صفر ترجمه) */
export type IiuAdvWiredUnit = IiuAdvUnit & { fa: IiuAdvFaLayer; key: IiuAdvKeyUnit };
