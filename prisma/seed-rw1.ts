// Seed script: populates the Question table for the rw1 book only (A5-rw1).
// Run with: bun run prisma/seed-rw1.ts
//
// الگوی افزایشی idempotent (عین seed-viu-r1-additive): هیچ ردیف موجودی حذف/بازنویسی
// نمی‌شود ⇒ شناسه‌های cuid سؤال‌های دیگر کتاب‌ها (و جزوهٔ خطا/ستاره/آزمون کاربران)
// بایت‌به‌بیت پایدار می‌مانند؛ اجرای مجدد = صفر تغییر.
// دامنهٔ نوشتن: فقط book="rw1" — ۱۶۸ آیتم کلید مشتق A3 (A=۹۶ T/F + B=۷۲ MCQ).
// بخش C (۴۸ پرسش باز) هرگز seed نمی‌شود — عین قرارداد A3 (docs/qa/rw1-a3-derived-key-2026-12-10.md).
// مجوز: رأی مالک trace 1a265b0b6d13d02d — سند docs/qa/rw1-a5-decision-2026-12-11.md.

import { PrismaClient } from "@prisma/client";
import { QUIZ_SEED as RW1_QUIZ } from "../src/data/reading-rw1/quiz-seed";

const db = new PrismaClient();

/** کلید یکتای افزایشی — همان سه‌گانهٔ seed-viu-r1-additive */
const rowKey = (r: { lesson: number; text: string; scope: string }) => `${r.lesson}|${r.text}|${r.scope}`;

async function main() {
  const before = await db.question.groupBy({ by: ["book"], _count: true });
  const fmt = (rows: { book: string; _count: number }[]) =>
    Object.fromEntries(rows.map((r) => [r.book, r._count]));
  console.log("before:", JSON.stringify(fmt(before)));

  const existing = await db.question.findMany({
    where: { book: "rw1" },
    select: { lesson: true, text: true, scope: true },
  });
  const existingKeys = new Set(existing.map(rowKey));

  const rows = RW1_QUIZ.filter((q) => !existingKeys.has(rowKey(q))).map((q) => ({
    book: "rw1" as const,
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
  console.log(`✅ Seeded ${rows.length} new questions for "rw1" (existing: ${existingKeys.size}).`);

  const after = await db.question.groupBy({ by: ["book"], _count: true });
  console.log("after:", JSON.stringify(fmt(after)));

  // اثبات دامنه: هیچ کتاب دیگری تغییر نکرده باشد
  const beforeMap = fmt(before);
  const afterMap = fmt(after);
  const drifted = Object.keys(afterMap).filter((b) => b !== "rw1" && beforeMap[b] !== afterMap[b]);
  if (drifted.length > 0) {
    console.error("✗ SCOPE VIOLATION — books drifted:", drifted);
    process.exit(1);
  }
  const rw1After = await db.question.count({ where: { book: "rw1" } });
  if (rw1After !== 168) {
    console.error(`✗ rw1 count = ${rw1After}, expected 168`);
    process.exit(1);
  }
  const dist = await db.question.groupBy({
    by: ["category"],
    _count: true,
    where: { book: "rw1" },
  });
  console.log("rw1 categories:", JSON.stringify(fmt(dist)));
  console.log(`✅ Scope proof: ${Object.keys(afterMap).length - 1} other books unchanged · rw1 = ${rw1After} rows`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
