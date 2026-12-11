/**
 * انواع لایهٔ سیم‌کشی‌شدهٔ rw1 (قرارداد rw1-a5-wired-v1) — گام A5-rw1.
 * مولد: scripts/rw1-a5-build.mjs (بازتولیدپذیر — fail-closed) — خروجی: wired/rw1-r01..24.json.
 * لایهٔ fa فقط فیلدهای IN دامنهٔ A4 را پوشش می‌دهد (passage/supp/دستورهای مجاز/سرتیترها/
 * preQ/rcA/rcB/rcC/disc) — VP/VE/glosses/عناوین/محتوای Summary verbatim بدون fa پابرجا (assert در مولد).
 * کلاس ترجمه: FA-NEW (ترجمهٔ ماشینی GLM — FA-REVIEWED = صفر — فقط داوری انسانی مالک).
 */
import type { Rw1ReadingUnit } from "./types";

/** fa سرتیترهای بلوک (۱۰ سرتیتر یکتای چاپی — یک‌بار ترجمه در A4) */
export interface Rw1FaHeaders {
  preQ: string;
  vp: string;
  rc: string;
  partA: string;
  partB: string;
  partC: string;
  summary: string;
  ve: string;
  supp: string;
  disc: string;
}

/** لایهٔ ترجمهٔ FA-NEW یک یونیت — کلیدها عین سگمنت‌های کش A4 (rXX|...) */
export interface Rw1FaLayer {
  headers: Rw1FaHeaders;
  instr: Partial<Record<"pre" | "rcA" | "rcB" | "rcC" | "summ" | "disc", string>>;
  preQ: Record<number, string>;
  rcA: Record<number, string>;
  rcB: Record<number, { stem: string; opts: Record<string, string> }>;
  rcC: Record<number, string>;
  disc: Record<number, string>;
  passage: string;
  supp: string;
}

/** یونیت کامل سیم‌کشی‌شده — EN verbatim عین A2 (بایت‌به‌بایت — assert مولد) + لایهٔ fa */
export type Rw1WiredUnit = Rw1ReadingUnit & { fa: Rw1FaLayer };
