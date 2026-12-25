// Seed script: populates the Question table for the 4ew1 book only (A5-4ew1).
// Run with: bun run prisma/seed-4ew1.ts
//
// الگوی افزایشی idempotent (عین seed-iiu-adv/seed-rw1/seed-viu-r1-additive): هیچ ردیف موجودی
// حذف/بازنویسی نمی‌شود ⇒ شناسه‌های cuid سؤال‌های دیگر کتاب‌ها (و جزوهٔ خطا/ستاره/آزمون کاربران)
// بایت‌به‌بیت پایدار می‌مانند؛ اجرای مجدد = صفر تغییر.
// دامنهٔ نوشتن: فقط book="4ew1" — بانک MC-سازگار ۳۹۸ آیتمی (۱۲۰ reading + ۲۷۸ vocabulary) مشتق کلید مشتق A3؛
// word-key/سطر-جمله‌ای/جفتی/matchPos/writeBestFit/crossword/باز RC عمداً seed نمی‌شوند — عین قراردادهای
// A3 ②③④⑥⑦ + checkBoldSense سطر-جمله‌ای (stem چاپی خالی/□) — نمره‌دهی در ریدر 4ew1-reader.
// مجوز: فرمان مستقل مالک trace 1a2ad354841b23f5 — فعال‌سازی A5-4ew1 (سند رأی: docs/qa/4ew1-a5-decision-2026-12-25.md).
// ترتیب اجرا: فقط پس از db:backup — عین §۴ نقشهٔ 4ew1 (A5 roadmap contract).

import { PrismaClient } from "@prisma/client";
import { QUIZ_SEED as FOUR_EW_QUIZ } from "../src/data/4ew1/quiz-seed";

const db = new PrismaClient();

/** کلید یکتای افزایشی — همان سه‌گانهٔ seed-iiu-adv */
const rowKey = (r: { lesson: number; text: string; scope: string }) => `${r.lesson}|${r.text}|${r.scope}`;

async function main() {
  const before = await db.question.groupBy({ by: ["book"], _count: true });
  const fmt = (rows: { book: string; _count: number }[]) =>
    Object.fromEntries(rows.map((r) => [r.book, r._count]));
  console.log("before:", JSON.stringify(fmt(before)));

  const existing = await db.question.findMany({
    where: { book: "4ew1" },
    select: { lesson: true, text: true, scope: true },
  });
  const existingKeys = new Set(existing.map(rowKey));

  const rows = FOUR_EW_QUIZ.filter((q) => !existingKeys.has(rowKey(q))).map((q) => ({
    book: "4ew1" as const,
    category: q.category,
    lesson: q.lesson,
    scope: q.scope,
    text: q.text,
    options: JSON.stringify(q.options),
    answer: q.answer,
    level: q.level,
    explanation: q.explanation ?? null,
  }));

  for (let i = 0; i < rows.length; i += 200) {
    await db.question.createMany({ data: rows.slice(i, i + 200) });
  }
  console.log(`✅ Seeded ${rows.length} new questions for "4ew1" (existing: ${existingKeys.size}).`);

  const after = await db.question.groupBy({ by: ["book"], _count: true });
  console.log("after:", JSON.stringify(fmt(after)));

  // اثبات دامنه: هیچ کتاب دیگری تغییر نکرده باشد
  const beforeMap = fmt(before);
  const afterMap = fmt(after);
  const drifted = Object.keys(afterMap).filter((b) => b !== "4ew1" && beforeMap[b] !== afterMap[b]);
  if (drifted.length > 0) {
    console.error("✗ SCOPE VIOLATION — books drifted:", drifted);
    process.exit(1);
  }
  const fourEwAfter = await db.question.count({ where: { book: "4ew1" } });
  if (fourEwAfter !== FOUR_EW_QUIZ.length) {
    console.error(`✗ 4ew1 count = ${fourEwAfter}, expected ${FOUR_EW_QUIZ.length}`);
    process.exit(1);
  }
  const dist = await db.question.groupBy({
    by: ["category"],
    _count: true,
    where: { book: "4ew1" },
  });
  console.log("4ew1 categories:", JSON.stringify(Object.fromEntries(dist.map((r) => [r.category, r._count]))));
  console.log(`✅ Scope proof: ${Object.keys(afterMap).length - 1} other books unchanged · 4ew1 = ${fourEwAfter} rows`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
