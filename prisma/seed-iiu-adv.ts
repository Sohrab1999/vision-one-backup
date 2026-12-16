// Seed script: populates the Question table for the iiu-adv book only (A5-iiu-adv).
// Run with: bun run prisma/seed-iiu-adv.ts
//
// الگوی افزایشی idempotent (عین seed-viu-r1-additive): هیچ ردیف موجودی حذف/بازنویسی
// نمی‌شود ⇒ شناسه‌های cuid سؤال‌های دیگر کتاب‌ها (و جزوهٔ خطا/ستاره/آزمون کاربران)
// بایت‌به‌بیت پایدار می‌مانند؛ اجرای مجدد = صفر تغییر.
// دامنهٔ نوشتن: فقط book="iiu-adv" — بانک MC-سازگار ۴۳ آیتمی مشتق کلید چاپی؛
// shortAnswer/markedAnswer/crossword عمداً seed نمی‌شوند — عین قراردادهای A3 ③④⑥⑦ — نمره‌دهی در ریدر.
// مجوز: فرمان مالک trace 1a28055f8107ae05 — رأی مجری-تفویضی فعال‌سازی A5.
// ترتیب اجرا: فقط پس از db:backup — عین §۴ نقشه (A5 roadmap contract).

import { PrismaClient } from "@prisma/client";
import { QUIZ_SEED as IIU_QUIZ } from "../src/data/iiu-adv/quiz-seed";

const db = new PrismaClient();

/** کلید یکتای افزایشی — همان سه‌گانهٔ seed-viu-r1-additive */
const rowKey = (r: { lesson: number; text: string; scope: string }) => `${r.lesson}|${r.text}|${r.scope}`;

async function main() {
  const before = await db.question.groupBy({ by: ["book"], _count: true });
  const fmt = (rows: { book: string; _count: number }[]) =>
    Object.fromEntries(rows.map((r) => [r.book, r._count]));
  console.log("before:", JSON.stringify(fmt(before)));

  const existing = await db.question.findMany({
    where: { book: "iiu-adv" },
    select: { lesson: true, text: true, scope: true },
  });
  const existingKeys = new Set(existing.map(rowKey));

  const rows = IIU_QUIZ.filter((q) => !existingKeys.has(rowKey(q))).map((q) => ({
    book: "iiu-adv" as const,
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
  console.log(`✅ Seeded ${rows.length} new questions for "iiu-adv" (existing: ${existingKeys.size}).`);

  const after = await db.question.groupBy({ by: ["book"], _count: true });
  console.log("after:", JSON.stringify(fmt(after)));

  // اثبات دامنه: هیچ کتاب دیگری تغییر نکرده باشد
  const beforeMap = fmt(before);
  const afterMap = fmt(after);
  const drifted = Object.keys(afterMap).filter((b) => b !== "iiu-adv" && beforeMap[b] !== afterMap[b]);
  if (drifted.length > 0) {
    console.error("✗ SCOPE VIOLATION — books drifted:", drifted);
    process.exit(1);
  }
  const iiuAfter = await db.question.count({ where: { book: "iiu-adv" } });
  if (iiuAfter !== IIU_QUIZ.length) {
    console.error(`✗ iiu-adv count = ${iiuAfter}, expected ${IIU_QUIZ.length}`);
    process.exit(1);
  }
  const dist = await db.question.groupBy({
    by: ["category"],
    _count: true,
    where: { book: "iiu-adv" },
  });
  console.log("iiu-adv categories:", JSON.stringify(fmt(dist)));
  console.log(`✅ Scope proof: ${Object.keys(afterMap).length - 1} other books unchanged · iiu-adv = ${iiuAfter} rows`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
