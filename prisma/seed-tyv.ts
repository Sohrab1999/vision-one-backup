// Seed script: populates the Question table for the TYV series (فاز A5 — ورود به قفسه — ۴ کتاب تست) only.
// Run with: bun run prisma/seed-tyv.ts
//
// فقط سؤال‌های کتاب‌های «tyv-biz / tyv-elem / tyv-pri / tyv-upp» جایگزین می‌شوند تا
// سؤال‌ها/شناسه‌های سایر جزوه‌ها (و ستاره‌ها و خطاهای کاربران) دست‌نخورده بمانند.
// الگوی امن prisma/seed-viu-advanced.ts (A5-3 کتاب چهارم VIU).
//
// سؤال‌ها فقط از تمرین‌های کلیددار چاپی تبدیل‌پذیر مکانیکی می‌آیند (رأی‌نامهٔ گیت G3 سری TYV — بندهای ①..⑥؛
// پاسخ هر سؤال = عین Answer key چاپی کتاب؛ صفر پاسخ ساخته‌شده؛ گزینه‌های انحرافی فقط از کلید همان تمرین/تست؛
// level = «استاندارد» عین الگوی فاز ۵ سه‌کتابی و کتاب چهارم).

import { PrismaClient } from "@prisma/client";
import { QUIZ_SEED as TYV_BIZ_QUIZ } from "../src/data/tyv-biz/quiz-seed";
import { QUIZ_SEED as TYV_ELEM_QUIZ } from "../src/data/tyv-elem/quiz-seed";
import { QUIZ_SEED as TYV_PRI_QUIZ } from "../src/data/tyv-pri/quiz-seed";
import { QUIZ_SEED as TYV_UPP_QUIZ } from "../src/data/tyv-upp/quiz-seed";

const db = new PrismaClient();

const BOOKS = [
  { id: "tyv-biz", quiz: TYV_BIZ_QUIZ },
  { id: "tyv-elem", quiz: TYV_ELEM_QUIZ },
  { id: "tyv-pri", quiz: TYV_PRI_QUIZ },
  { id: "tyv-upp", quiz: TYV_UPP_QUIZ },
];

async function main() {
  const before = await db.question.groupBy({ by: ["book"], _count: true });
  console.log("before:", JSON.stringify(before));

  for (const { id, quiz } of BOOKS) {
    const existing = await db.question.count({ where: { book: id } });
    if (existing > 0) {
      await db.question.deleteMany({ where: { book: id } });
      console.log(`Cleared ${existing} existing questions of "${id}".`);
    }
    const rows = quiz.map((q) => ({
      book: id,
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
    console.log(`✅ Seeded ${rows.length} questions for "${id}".`);
  }

  const after = await db.question.groupBy({ by: ["book"], _count: true });
  console.log("after:", JSON.stringify(after));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
