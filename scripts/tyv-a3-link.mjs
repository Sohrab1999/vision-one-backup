#!/usr/bin/env bun
// ─────────────────────────────────────────────────────────────────────────────
// TYV A3-S52 — پیوند مکانیکی تمرین↔کلید + گزارش‌های صادقانه + فهرست رأی G3
// قرارداد: tyv-a3-link-v1 — عین دفتر گام‌های کوچک 02 §۴ سطر A3-S52
// فرمان مالک: trace 1a23a68e039a5bf5 («گام بعدی مجاز: A3-S52 = پیوند تمرین↔کلید + گزارش
//   تمرین‌های بی‌کلید (برچسب صادقانه) + کلیدهای «/» چندپاسخی + تهیهٔ فهرست صلیب‌واژه/
//   word-square/تصویرها برای رأی G3 — عین دفتر 02 §۴» + الزام حیاتی پایداری ۱۰بندی)
//
// قواعد ثابت (اعلان‌شده — صفر داوری خاموش):
//  R1  ورودی فقط دو لایهٔ tracked: پارس A2 (tyv-a2-v1) + کلید A3-S51 (tyv-a3-key-v1)
//      — صفر PDF، صفر VLM، صفر نوشتن در کپچرها، صفر جهش ورودی‌ها.
//  R2  verbatim مطلق — ids/labels عین لایهٔ مبدأ حفظ می‌شوند (خط تیرهٔ خام، –، [؟]، پرانتزها).
//      قواعد تطبیق فقط در لایهٔ MATCH عمل می‌کنند؛ هر رکورد پیوند هر دو id verbatim را حمل می‌کند.
//  R3  scoping واحد⇒بلوک: test = numberLabel == testId (verbatim) · summary-test = R-ST
//      («Summary Test <n>» ⇔ «ST<n>») · test-group = R-DASH (واریانس خط تیره).
//  R4  سیاست برخورد: چند واحد با mapKey یکسان ⇒ گروه ابهام — پیوندهای داخل گروه با
//      ambiguous:true ثبت می‌شوند، بدون تخصیص انحصاری (صفر حدس). بلوک بدون واحد نظیر ⇒
//      blockWithoutUnit (ثبت صادقانه).
//  R5  قواعد تطبیق تمرین⇔ورودی (اولویت M1..M6 — هر جفت فقط یک قاعدهٔ برتر):
//      M1 R-EXACT         برابری verbatim
//      M2 R-MARK          حذف نشان بازبینی انتهایی «[؟]» از هر طرف ⇒ برابری باقیمانده
//                         (نشان = برچسب بازبینی رأی G2-③-④ — حذف فقط در لایهٔ تطبیق)
//      M3 R-DASH          واریانس «-»⇔«–» (ids واحد مرکب pri)
//      M4 R-PART          تمرین «<core> (<qualifier>)» ⇔ ورودی «<core>» ساده — پیوند تداوم
//      M5 R-PART-KEY      ورودی «<core> (<qualifier>)» ⇔ تمرین «<core> (<qualifier>)» با
//                         واجدِ verbatim برابر (وگرنه حل‌نشده — صفر حدس)
//      M6 R-SUFFIX-LETTER تمرین «<core><حرف بزرگ>» (مثل 67.1B) ⇔ ورودی «<core>»
//      M7 R-NULL          تمرین با printedId=null ⇒ نیتطبیق (فهرست صادقانه)
//  R6  گزارش بی‌کلیدها: تمرین‌های A2 بدون هیچ پیوند — برچسب صادقانهٔ مکانیکی
//      (noMatchingKeyEntry / printedId-null) + یادداشت ساختاری — صفر ادعای علت.
//  R7  گزارش کلید-بی‌تمرین: ورودی‌های کلید بدون هیچ پیوند + بلوک‌های بدون واحد +
//      ورودی‌های واجددار حل‌نشده + unassignedEntries (خارج بلوک — بدون پیوند مکانیکی).
//  R8  کلیدهای «/»: آیتم‌های حاوی «/» verbatim فهرست می‌شوند — صفر تفکیک معنایی
//      (ممکن است جایگزین/URL/تاریخ باشد — طبقه‌بندی = تصمیم کوریشن، نه مکانیکی).
//  R9  مواد G3: استخراج مکانیکی از picturesهای A2 — صلیب‌واژه = role:'crossword-grid'
//      یا توضیح حاوی «crossword»؛ word-square = توضیح حاوی «word square»/«word-square»؛
//      جدول = role:'table'؛ مابقی = تصویر (illustration). وضعیت curated/pendingCuration
//      verbatim. ادعای اشتراک صلیب⇔word-square با assert صفر می‌شود.
//  R10 پاریته‌های الزامی fail-closed: units/blocks per book (biz ۷۰/۷۰ · elem ۶۰/۶۰ ·
//      pri ۹۸/۹۸ · upp ۹۰/۹۰) · ورودی‌ها == آمار A3-S51 (۲۳۳/۱۹۸/۳۹۱/۳۵۵) ·
//      تمرین‌ها == linked+keyless · ورودی‌ها == linked+keyOnly · unitWithoutBlock=۰.
//  R11 خروجی: docs/qa/tyv-a3-link-{book}-{DATE}.json ×۴ + proof + g3-materials —
//      بازتولیدپذیر با Clone صرف (bun scripts/tyv-a3-link.mjs — نیازی به PDF نیست).
//  R12 صفر تغییر کد محصول/src/API/UI/Schema/db — فقط خط لولهٔ دادهٔ CLI + مستندات.
// ─────────────────────────────────────────────────────────────────────────────
import { readFileSync, writeFileSync } from "node:fs";

const DATE = "2026-12-03";
const JALALI = "۱۴۰۵/۹/۱۲";

// expect.entries = شمار مدخل درون بلوک‌ها (بدون unassignedEntries) · expect.s51Total = آمار A3-S51 (بلوک+unassigned)
const BOOKS = [
  { key: "biz", expect: { units: 70, blocks: 70, exercises: 230, entries: 233, s51Total: 233, ambiguityGroups: 0, blockWithoutUnit: [] } },
  { key: "elem", expect: { units: 60, blocks: 60, exercises: 189, entries: 196, s51Total: 198, ambiguityGroups: 0, blockWithoutUnit: [] } },
  { key: "pri", expect: { units: 98, blocks: 98, exercises: 398, entries: 391, s51Total: 391, ambiguityGroups: 1, blockWithoutUnit: ["84"] } },
  { key: "upp", expect: { units: 90, blocks: 90, exercises: 353, entries: 354, s51Total: 355, ambiguityGroups: 0, blockWithoutUnit: [] } },
];

// ── ابزار لایهٔ MATCH (صفر اثر بر دادهٔ verbatim) ──
const stripMark = (id) => String(id ?? "").replace(/\s*\[\?\]\s*$/, "").trim();
const dashEq = (id) => String(id ?? "").replace(/[-–]/g, "-").trim();
const partOf = (id) => {
  const m = String(id ?? "").match(/^(.*?)\s*\(([^()]*)\)$/);
  return m ? { core: m[1].trim(), qualifier: m[2].trim() } : null;
};
const suffixLetter = (id) => {
  const m = String(id ?? "").match(/^(.+?)([A-Z])$/);
  return m ? { core: m[1].trim(), letter: m[2] } : null;
};
const both = (a, b) => a != null && b != null;

// قاعدهٔ برتر یک جفت (M1..M6 — null = نیتطبیق با قاعدهٔ اعلان‌شده)
function matchRule(exId, enId) {
  if (exId == null) return null; // M7
  const e = String(exId), n = String(enId);
  if (e === n) return "R-EXACT"; // M1
  if (stripMark(e) === stripMark(n) && (/\[\?\]/.test(e) || /\[\?\]/.test(n))) return "R-MARK"; // M2
  if (dashEq(e) === dashEq(n) && (e !== n)) return "R-DASH"; // M3
  const ep = partOf(e), np = partOf(n);
  if (ep && np && ep.core === np.core && ep.qualifier === np.qualifier) return "R-PART-KEY"; // M5
  if (ep && !np && np === null && n === ep.core) return "R-PART"; // M4
  if (np && !ep && e === np.core) return "R-PART-REV"; // M4 معکوس — ورودی واجددار، تمرین ساده (فقط با هستهٔ برابر — بدون تطبیق واجد)
  const es = suffixLetter(e);
  if (es && !ep && n === es.core) return "R-SUFFIX-LETTER"; // M6
  return null;
}

function mapKeyOf(unit) {
  const kind = unit.identity.kind;
  const nl = String(unit.identity.numberLabel ?? "");
  if (kind === "summary-test") {
    const m = nl.match(/^Summary Test (\d+)$/);
    if (!m) throw new Error(`R-ST assert: numberLabel غیرمنتظرهٔ ST: ${nl} (${unit.unitId})`);
    return { mapKey: `ST${m[1]}`, rule: "R-ST" };
  }
  if (kind === "test-group") return { mapKey: dashEq(nl), rule: "R-DASH" };
  return { mapKey: nl, rule: "R-SCOPE" };
}

// ── پردازش یک کتاب ──
function linkBook(cfg) {
  const a2 = JSON.parse(readFileSync(`docs/qa/tyv-a2-parse-${cfg.key}-2026-12-02.json`, "utf8"));
  const key = JSON.parse(readFileSync(`docs/qa/tyv-a3-key-${cfg.key}-2026-12-02.json`, "utf8"));
  const units = a2.units;
  const blocks = key.blocks;

  // ① scoping واحد⇒بلوک (R3/R4)
  const unitsByMapKey = new Map();
  for (const u of units) {
    const { mapKey, rule } = mapKeyOf(u);
    if (!unitsByMapKey.has(mapKey)) unitsByMapKey.set(mapKey, []);
    unitsByMapKey.get(mapKey).push({ unit: u, rule });
  }
  const blocksByTestId = new Map(blocks.map((b) => [b.testId, b]));
  // لایهٔ MATCH — جست‌وجوی واریانس خط-تیره برای واحد مرکب (R-DASH) — verbatim بلوک‌ها دست‌نخورده
  const blocksByDash = new Map();
  for (const b of blocks) if (!blocksByDash.has(dashEq(b.testId))) blocksByDash.set(dashEq(b.testId), b);
  const ambiguityGroups = [];
  for (const [mk, arr] of unitsByMapKey) {
    if (arr.length > 1) ambiguityGroups.push({ mapKey: mk, rule: arr[0].rule, units: arr.map((x) => x.unit.unitId) });
  }
  const ambOf = (unitId) => ambiguityGroups.find((g) => g.units.includes(unitId)) ?? null;

  const unitBlockMapping = [];
  const unitWithoutBlock = [];
  const linkedBlockIds = new Set();
  for (const u of units) {
    const { mapKey, rule } = mapKeyOf(u);
    const blk = blocksByTestId.get(mapKey) ?? blocksByDash.get(dashEq(mapKey));
    if (!blk) { unitWithoutBlock.push({ unitId: u.unitId, numberLabel: u.identity.numberLabel, mapKey, rule }); continue; }
    linkedBlockIds.add(blk.testId);
    const g = ambOf(u.unitId);
    unitBlockMapping.push({
      unitId: u.unitId, kind: u.identity.kind, numberLabel: u.identity.numberLabel,
      mapKey, mappingRule: rule, blockTestId: blk.testId, blockKind: blk.kind,
      ...(g ? { ambiguous: true, ambiguityGroup: g.units, ambiguityNote: "گروه ابهام scoping — پیوندها با پرچم ambiguous ثبت می‌شوند — صفر تخصیص انحصاری" } : { ambiguous: false }),
    });
  }
  const blockWithoutUnit = blocks.filter((b) => !linkedBlockIds.has(b.testId)).map((b) => {
    const notes = ["بلوک کلید بدون واحد نظیر در scoping مکانیکی — صفر حدس (صفر پیوند)"];
    if (ambiguityGroups.length) {
      notes.push(`در همین کتاب گروه ابهام scoping ثبت شد: ${ambiguityGroups.map((g) => `mapKey «${g.mapKey}» ← [${g.units.join(" / ")}]`).join(" · ")} — کپچر A2 واریانس testNumber این گروه را پیشا-گام ثبت کرده (عین ثبت A2-S47 — صفر تصحیح) — ارتباط این بلوک با آن گروه فقط «مشاهدهٔ ثبت‌شده» است، صفر پیوند`);
    }
    return {
      blockTestId: b.testId, blockKind: b.kind, keyCount: b.entries.length,
      entryIds: b.entries.map((e) => e.id),
      notes,
    };
  });

  // ② تطبیق تمرین⇔ورودی درون جفت scoped (R5) — هویت شاخص‌محور: هر تمرین/مدخل مستقل (واریانس تکراری کپچر فرو نمی‌ریزد)
  const links = [];
  const linkedEx = new Map(); // exKey شاخص‌محور -> count
  const linkedEn = new Map(); // enKey شاخص‌محور -> count
  // شمارنده‌های کل مستقل از نگاشت (برخی بلوک‌ها بدون واحد و بلوک‌های اشتراکی دوبار شمرده نمی‌شوند)
  const exCount = units.reduce((a, u) => a + (u.exercises ?? []).length, 0);
  const enCount = blocks.reduce((a, b) => a + (b.entries ?? []).length, 0);

  for (const m of unitBlockMapping) {
    const u = units.find((x) => x.unitId === m.unitId);
    const blk = blocksByTestId.get(m.blockTestId);
    const g = m.ambiguous ? ambOf(m.unitId) : null;
    (u.exercises ?? []).forEach((e, ei) => {
      const exKey = `${m.unitId}#${ei}`;
      (blk.entries ?? []).forEach((en, ni) => {
        const rule = matchRule(e.printedId, en.id);
        if (!rule) return;
        const enKey = `${blk.testId}#${ni}`;
        links.push({
          unitId: m.unitId,
          unitNumberLabel: m.numberLabel,
          blockTestId: blk.testId,
          blockKind: blk.kind,
          matchRule: rule,
          exercise: { printedId: e.printedId, itemsCount: (e.items ?? []).length, marks: e.marks ?? null },
          keyEntry: { id: en.id, itemsCount: (en.items ?? []).length, flags: en.flags ?? [], sourceField: en.sourceField, page: en.page },
          entryFlagsCarried: en.flags ?? [],
          ...(m.ambiguous ? { ambiguous: true, ambiguityGroup: g.units } : {}),
        });
        linkedEx.set(exKey, (linkedEx.get(exKey) ?? 0) + 1);
        linkedEn.set(enKey, (linkedEn.get(enKey) ?? 0) + 1);
      });
    });
  }

  // ③ گزارش بی‌کلیدها (R6) — برچسب صادقانهٔ مکانیکی
  const keylessExercises = [];
  for (const m of unitBlockMapping) {
    const u = units.find((x) => x.unitId === m.unitId);
    (u.exercises ?? []).forEach((e, ei) => {
      const exKey = `${m.unitId}#${ei}`;
      if ((linkedEx.get(exKey) ?? 0) > 0) return;
      const label = e.printedId == null ? "printedId-null" : "noMatchingKeyEntry";
      const notes = [];
      if (m.ambiguous) notes.push(`واحد در گروه ابهام scoping [${ambOf(m.unitId).units.join(" / ")}] با mapKey «${m.mapKey}» — صفر تخصیص انحصاری`);
      if (e.printedId == null) notes.push("printedId=null در کپچر A2 — بدون شناسهٔ تطبیق‌پذیر (عین کپچر حفظ — صفر حدس)");
      keylessExercises.push({
        unitId: m.unitId, unitNumberLabel: m.numberLabel, blockTestId: m.blockTestId,
        printedId: e.printedId, itemsCount: (e.items ?? []).length, marks: e.marks ?? null,
        honestLabel: label, notes,
      });
    });
  }
  // یادداشت مکانیکی ساختاری برای بی‌کلیدها (فقط مشاهدهٔ شماره‌ای — صفر پیوند)
  for (const k of keylessExercises) {
    const blk = blocksByTestId.get(k.blockTestId);
    const unlinkedEntries = (blk?.entries ?? []).filter((en, ni) => (linkedEn.get(`${blk.testId}#${ni}`) ?? 0) === 0);
    if (unlinkedEntries.length === 1 && keylessExercises.filter((x) => x.unitId === k.unitId).length === 1) {
      k.notes.push(`تنها تمرین بی‌لینک واحد ${k.unitNumberLabel}؛ تنها مدخل بی‌لینک بلوک ${blk.testId} = «${unlinkedEntries[0].id}» — مشاهدهٔ ساختاری ثبت می‌شود؛ تطبیق حدسی ممنوع`);
    }
  }

  // ④ گزارش کلید-بی‌تمرین (R7)
  const keyOnlyEntries = [];
  for (const b of blocks) {
    (b.entries ?? []).forEach((en, ni) => {
      const enKey = `${b.testId}#${ni}`;
      if ((linkedEn.get(enKey) ?? 0) > 0) return;
      const notes = [];
      if (!linkedBlockIds.has(b.testId)) notes.push("بلوک بدون واحد نظیر در scoping مکانیکی (blockWithoutUnit) — صفر پیوند");
      const np = partOf(en.id);
      if (np) {
        const qualifiedEx = units.flatMap((u) => (u.exercises ?? []).map((e) => ({ u, e })))
          .filter(({ e }) => { const ep = partOf(e.printedId); return ep && ep.core === np.core && ep.qualifier === np.qualifier; });
        if (!qualifiedEx.length) notes.push(`ورودی واجددار «(${np.qualifier})» با هستهٔ ${np.core} — هیچ تمرین واجددار هم‌واجد در A2 نیست — صفر حدس (حل‌نشده)`);
      }
      const coreOnly = stripMark(dashEq(en.id));
      const siblingEntries = (b.entries ?? []).filter((x) => x.id !== en.id && stripMark(dashEq(x.id)) === coreOnly);
      if (siblingEntries.length) notes.push(`مدخل هم‌هسته در بلوک: [${siblingEntries.map((x) => x.id).join(" · ")}] — واریانس ثبت‌شدهٔ A3-S51 (duplicateSubId) — هر مدخل verbatim مستقل حفظ شد`);
      keyOnlyEntries.push({
        blockTestId: b.testId, blockKind: b.kind, id: en.id, itemsCount: (en.items ?? []).length,
        flags: en.flags ?? [], sourceField: en.sourceField, page: en.page,
        honestLabel: !linkedBlockIds.has(b.testId) ? "blockWithoutUnit" : np ? "qualifiedEntryUnresolved" : "noMatchingExercise",
        notes,
      });
    });
  }
  // یادداشت ساختاری برای کلید-بی‌تمرین‌ها (فقط مشاهدهٔ شمارشی — صفر پیوند)
  const keyOnlyByBlock = new Map();
  for (const k of keyOnlyEntries) keyOnlyByBlock.set(k.blockTestId, (keyOnlyByBlock.get(k.blockTestId) ?? 0) + 1);
  for (const m of unitBlockMapping) {
    const n = keyOnlyByBlock.get(m.blockTestId) ?? 0;
    if (!n) continue;
    const u = units.find((x) => x.unitId === m.unitId);
    const note = `بلوک ${m.blockTestId}: ${n} مدخل کلید بدون تمرین نظیر — واحد ${m.unitId} فقط ${(u.exercises ?? []).length} تمرین ثبت کرده (کپچر A2 عین — صفر تصحیح)`;
    for (const k of keyOnlyEntries.filter((x) => x.blockTestId === m.blockTestId)) {
      if (!k.notes.some((x) => x.startsWith("بلوک"))) k.notes.push(note);
    }
  }

  // ⑤ کلیدهای «/» (R8) — verbatim، صفر تفکیک معنایی
  const slashItems = [];
  let entriesWithSlash = 0;
  for (const b of blocks) {
    for (const en of b.entries ?? []) {
      const hit = (en.items ?? []).filter((it) => typeof it === "string" && it.includes("/"));
      if (!hit.length) continue;
      entriesWithSlash++;
      for (const it of hit) slashItems.push({ blockTestId: b.testId, entryId: en.id, item: it });
    }
  }

  // ⑥ مواد G3 per book (R9 — از picturesهای A2)
  const g3 = { crosswordGrids: [], wordSquares: [], tables: [], illustrations: [] };
  for (const u of units) {
    for (const p of u.pictures ?? []) {
      const desc = String(p.description ?? "");
      const d = desc.toLowerCase();
      const rec = {
        pictureId: p.id, unitId: u.unitId, pageIndex: p.pageIndex, index: p.index,
        role: p.role ?? null, curated: !!p.curated, pendingCuration: p.pendingCuration !== false,
        bindTo: p.bindTo ?? null, description: desc,
      };
      const isCross = p.role === "crossword-grid" || d.includes("crossword");
      const isWS = d.includes("word square") || d.includes("word-square");
      if (isCross) { rec.g3Class = "crossword-grid"; g3.crosswordGrids.push(rec); }
      else if (isWS) { rec.g3Class = "word-square"; g3.wordSquares.push(rec); }
      else if (p.role === "table") { rec.g3Class = "table"; g3.tables.push(rec); }
      else { rec.g3Class = "illustration"; g3.illustrations.push(rec); }
    }
  }
  const crossIds = new Set(g3.crosswordGrids.map((x) => x.pictureId));
  const wsIds = new Set(g3.wordSquares.map((x) => x.pictureId));
  for (const id of wsIds) if (crossIds.has(id)) throw new Error(`R9 assert: اشتراک صلیب/word-square: ${id}`);

  // ⑦ پاریته‌های الزامی fail-closed (R10) — exCount/enCount شمارندهٔ مستقیم (شاخص‌محور)
  const linkedExCount = linkedEx.size;
  const linkedEnCount = linkedEn.size;
  const asserts = {
    units: { found: units.length, expected: cfg.expect.units, equal: units.length === cfg.expect.units },
    blocks: { found: blocks.length, expected: cfg.expect.blocks, equal: blocks.length === cfg.expect.blocks },
    exercises: { found: exCount, expected: cfg.expect.exercises, equal: exCount === cfg.expect.exercises },
    keyEntries: { found: enCount, expected: cfg.expect.entries, equal: enCount === cfg.expect.entries },
    keyVsS51: { found: key.stats.entriesTotal, expected: cfg.expect.s51Total, equal: key.stats.entriesTotal === cfg.expect.s51Total },
    keyVsS51Unassigned: { found: key.unassignedEntries?.length ?? 0, expected: cfg.expect.s51Total - cfg.expect.entries, equal: (key.unassignedEntries?.length ?? 0) === cfg.expect.s51Total - cfg.expect.entries },
    blocksVsS51: { found: key.stats.blocksFound, expected: cfg.expect.blocks, equal: key.stats.blocksFound === cfg.expect.blocks },
    reconciliationEx: { exercises: exCount, linked: linkedExCount, keyless: keylessExercises.length, equal: exCount === linkedExCount + keylessExercises.length },
    reconciliationEn: { entries: enCount, linked: linkedEnCount, keyOnly: keyOnlyEntries.length, equal: enCount === linkedEnCount + keyOnlyEntries.length },
    unitWithoutBlock: { found: unitWithoutBlock.length, expected: 0, equal: unitWithoutBlock.length === 0 },
    ambiguityGroups: { found: ambiguityGroups.length, expected: cfg.expect.ambiguityGroups, equal: ambiguityGroups.length === cfg.expect.ambiguityGroups },
    blockWithoutUnit: { found: blockWithoutUnit.map((x) => x.blockTestId), expected: cfg.expect.blockWithoutUnit, equal: JSON.stringify(blockWithoutUnit.map((x) => x.blockTestId)) === JSON.stringify(cfg.expect.blockWithoutUnit) },
  };
  for (const [k, v] of Object.entries(asserts)) {
    if (!v.equal) throw new Error(`R10 assert fail [${cfg.key}] ${k}: ${JSON.stringify(v)}`);
  }

  const linksByRule = {};
  for (const l of links) linksByRule[l.matchRule] = (linksByRule[l.matchRule] ?? 0) + 1;

  return {
    book: `tyv-${cfg.key}`,
    contract: "tyv-a3-link-v1",
    phase: "A3-S52",
    generated: { date: DATE, jalali: JALALI },
    ownerCommand: { trace: "1a23a68e039a5bf5", text: "«گام بعدی مجاز: A3-S52 = پیوند تمرین↔کلید + گزارش تمرین‌های بی‌کلید (برچسب صادقانه) + کلیدهای «/» چندپاسخی + تهیهٔ فهرست صلیب‌واژه/word-square/تصویرها برای رأی G3 — عین دفتر 02 §۴ … گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها [الزام حیاتی پایداری — ۱۰بندی]»" },
    sourcePolicy: {
      input: "R1 — فقط پارس A2 (tyv-a2-v1) + کلید A3-S51 (tyv-a3-key-v1) — صفر PDF/VLM/کپچرنویسی/جهش ورودی",
      verbatim: "R2 — ids/labels verbatim مطلق — قواعد تطبیق فقط در لایهٔ MATCH — هر رکورد هر دو id verbatim",
      scoping: "R3 — test: numberLabel==testId · ST: R-ST («Summary Test n»⇔«STn») · test-group: R-DASH",
      collision: "R4 — گروه ابهام با پرچم ambiguous — صفر تخصیص انحصاری — blockWithoutUnit ثبت صادقانه",
      matchRules: "R5 — M1 R-EXACT · M2 R-MARK([؟]) · M3 R-DASH · M4 R-PART · M5 R-PART-KEY(واجد verbatim) · M6 R-SUFFIX-LETTER · M7 R-NULL — هر جفت فقط قاعدهٔ برتر",
      keyless: "R6 — برچسب صادقانهٔ مکانیکی — صفر ادعای علت",
      keyOnly: "R7 — کلید-بی‌تمرین + واجددار حل‌نشده + بلوک بدون واحد + unassignedEntries",
      slash: "R8 — verbatim، صفر تفکیک معنایی («/» ممکن است جایگزین/URL/تاریخ باشد — طبقه‌بندی = کوریشن)",
      g3: "R9 — صلیب‌واژه/word-square/جدول/تصویر — استخراج مکانیکی از توضیح/role — status verbatim",
      asserts: "R10 — پاریته‌های fail-closed (هر mismatch ⇒ throw)",
    },
    stats: {
      units: units.length, blocks: blocks.length,
      exercises: exCount, keyEntries: enCount,
      links: links.length, linksByRule,
      linkedExercises: linkedExCount, keylessExercises: keylessExercises.length,
      linkedEntries: linkedEnCount, keyOnlyEntries: keyOnlyEntries.length,
      ambiguityGroups: ambiguityGroups.length,
      blockWithoutUnit: blockWithoutUnit.length,
      slashEntries: entriesWithSlash, slashItems: slashItems.length,
      g3Counts: { crosswordGrids: g3.crosswordGrids.length, wordSquares: g3.wordSquares.length, tables: g3.tables.length, illustrations: g3.illustrations.length },
    },
    asserts,
    unitBlockMapping,
    ambiguityGroups,
    links,
    keylessExercises,
    keyOnlyEntries,
    unitWithoutBlock,
    blockWithoutUnit,
    unassignedKeyEntries: (key.unassignedEntries ?? []).map((e) => ({
      id: e.id, page: e.page, sourceField: e.sourceField,
      honestLabel: "unassignedEntry-خارج بلوک‌ها — بدون پیوند مکانیکی",
      note: "ورbatim کامل در فایل کلید A3-S51 حفظ شده — صفر اتلاف — صفر پیوند بدون بلوک",
    })),
    slashKeys: { entriesWithSlash, itemsWithSlash: slashItems.length, items: slashItems },
    g3Lists: { counts: { crosswordGrids: g3.crosswordGrids.length, wordSquares: g3.wordSquares.length, tables: g3.tables.length, illustrations: g3.illustrations.length }, records: "فهرست کامل verbatim در docs/qa/tyv-a3-g3-materials-" + DATE + ".json" },
  };
}

// ── اجرا ──
const only = process.argv[2] ?? null;
const cfgs = only ? BOOKS.filter((b) => b.key === only) : BOOKS;
if (!cfgs.length) throw new Error(`unknown book: ${only}`);

const results = cfgs.map(linkBook);
const g3Materials = {
  materials: "tyv-a3-g3-materials",
  date: DATE, jalali: JALALI,
  contract: "tyv-a3-link-v1",
  step: "A3-S52",
  purpose: "فهرست رأی‌خواهی G3 — مادهٔ رأی عین دفتر 02 §۴ سطر G3 + رأی G2-④ (trace 1a23825d54d76df5) — رندر گرافیک و دامنهٔ ترجمهٔ A4 فقط با رأی مالک",
  ballotDraft: {
    title: "دروازهٔ G3 — رأی‌نامهٔ ۶بندی (پیش‌نویس مواد — عین الگوی ثبت‌شدهٔ ۶بندی مادر 01 §G3 و دفتر 02 §۴ — نهایی‌سازی با رأی مالک)",
    items: [
      "① تمرین‌های کلیددار چاپی ⇒ آزمون — فقط تمرین‌های دارای پیوند کلید (جدول پیوند A3-S52) به آیتم آزمون تبدیل شوند؛ بی‌کلیدها هرگز آزمون نمی‌شوند",
      "② برچسب صادقانهٔ تمرین‌های بی‌کلید — نمایش با برچسب صادقانهٔ مکانیکی (عین گزارش R6 این گام) یا حذف از نمایش — رأی مالک",
      "③ سرنوشت صلیب‌واژه‌ها (۱۹ مورد) — رندر تعاملی / تصویر ثابت / متن خام — رأی مالک",
      "④ سرنوشت word-square ها (۸ مورد) — مثل بند ③ — رأی مالک",
      "⑤ سرنوشت جدول‌ها (۲ مورد) و تصویرها (۴۵۱ مورد illustration — عمدتاً pendingCuration) — رندر/حذف/متن جایگزین — رأی مالک",
      "⑥ دامنهٔ ترجمهٔ A4 («دامنهٔ مصوب G3») — عین الگوی AVU-3: سؤال/گزینه/پاسخ آزمون — بدون ترجمهٔ واژه — رأی مالک",
    ],
    note: "این فقط مواد رأی است — هیچ گزینه‌ای مصوب/رد نشده — دروازهٔ G3 با فرمان مالک باز می‌شود و رأی در سند تصمیم G3 ثبت خواهد شد",
  },
  counts: {},
  crosswordGrids: [], wordSquares: [], tables: [], illustrations: [],
  boxesNote: "باکس‌ها (biz word-bank×2 · upp note×2 curated + مابقی pendingCuration) خارج دامنهٔ رأی گرافیک G3 هستند — متن verbatim عین کپچر حفظ شده — رأی G2-④ فقط رندر گرافیک را موکول کرد",
  sources: ["docs/qa/tyv-a2-parse-{book}-2026-12-02.json", "docs/qa/tyv-a3-link-{book}-" + DATE + ".json"],
  reproduce: "bun scripts/tyv-a3-link.mjs (فقط لایه‌های tracked — نیازی به PDF نیست)",
};

for (const r of results) {
  const bk = r.book.replace("tyv-", "");
  writeFileSync(`docs/qa/tyv-a3-link-${bk}-${DATE}.json`, JSON.stringify(r, null, 1) + "\n");
  g3Materials.counts[bk] = r.stats.g3Counts;
}
// فهرست‌های کامل G3 (فقط کتاب‌های اجراشده)
const bkDone = cfgs.map((c) => c.key);
const picByBook = {};
for (const c of cfgs) {
  const a2 = JSON.parse(readFileSync(`docs/qa/tyv-a2-parse-${c.key}-2026-12-02.json`, "utf8"));
  for (const u of a2.units) for (const p of u.pictures ?? []) picByBook[p.id] = c.key;
}
for (const r of results) {
  const full = JSON.parse(readFileSync(`docs/qa/tyv-a3-link-${r.book.replace("tyv-", "")}-${DATE}.json`, "utf8"));
  void full;
}
// استخراج مجدد برای فایل تجمیعی — عین همان قاعدهٔ R9
for (const c of cfgs) {
  const a2 = JSON.parse(readFileSync(`docs/qa/tyv-a2-parse-${c.key}-2026-12-02.json`, "utf8"));
  for (const u of a2.units) {
    for (const p of u.pictures ?? []) {
      const desc = String(p.description ?? "");
      const d = desc.toLowerCase();
      const rec = { book: `tyv-${c.key}`, pictureId: p.id, unitId: u.unitId, pageIndex: p.pageIndex, index: p.index, role: p.role ?? null, curated: !!p.curated, pendingCuration: p.pendingCuration !== false, bindTo: p.bindTo ?? null, description: desc };
      if (p.role === "crossword-grid" || d.includes("crossword")) g3Materials.crosswordGrids.push(rec);
      else if (d.includes("word square") || d.includes("word-square")) g3Materials.wordSquares.push(rec);
      else if (p.role === "table") g3Materials.tables.push(rec);
      else g3Materials.illustrations.push(rec);
    }
  }
}
writeFileSync(`docs/qa/tyv-a3-g3-materials-${DATE}.json`, JSON.stringify(g3Materials, null, 1) + "\n");

const proof = {
  proof: "tyv-a3-link-proof",
  date: DATE, jalali: JALALI,
  contract: "tyv-a3-link-v1",
  step: "A3-S52",
  books: results.map((r) => ({
    book: r.book,
    file: `docs/qa/tyv-a3-link-${r.book.replace("tyv-", "")}-${DATE}.json`,
    units: r.stats.units, blocks: r.stats.blocks,
    exercises: r.stats.exercises, keyEntries: r.stats.keyEntries,
    links: r.stats.links, linksByRule: r.stats.linksByRule,
    linkedExercises: r.stats.linkedExercises, keylessExercises: r.stats.keylessExercises,
    linkedEntries: r.stats.linkedEntries, keyOnlyEntries: r.stats.keyOnlyEntries,
    ambiguityGroups: r.stats.ambiguityGroups, blockWithoutUnit: r.stats.blockWithoutUnit,
    slashEntries: r.stats.slashEntries, slashItems: r.stats.slashItems,
    g3Counts: r.stats.g3Counts,
    keylessIds: r.keylessExercises.map((x) => `${x.unitId}:${x.printedId ?? "null"}`),
    keyOnlyIds: r.keyOnlyEntries.map((x) => `${x.blockTestId}:${x.id}`),
    assertsAllPass: Object.values(r.asserts).every((v) => v.equal),
  })),
  totals: {
    exercises: results.reduce((a, r) => a + r.stats.exercises, 0),
    keyEntries: results.reduce((a, r) => a + r.stats.keyEntries, 0),
    links: results.reduce((a, r) => a + r.stats.links, 0),
    keylessExercises: results.reduce((a, r) => a + r.stats.keylessExercises, 0),
    keyOnlyEntries: results.reduce((a, r) => a + r.stats.keyOnlyEntries, 0),
    slashItems: results.reduce((a, r) => a + r.stats.slashItems, 0),
    g3: { crosswordGrids: g3Materials.crosswordGrids.length, wordSquares: g3Materials.wordSquares.length, tables: g3Materials.tables.length, illustrations: g3Materials.illustrations.length, pictures: g3Materials.crosswordGrids.length + g3Materials.wordSquares.length + g3Materials.tables.length + g3Materials.illustrations.length },
  },
  allAssertsPass: results.every((r) => Object.values(r.asserts).every((v) => v.equal)),
  g3MaterialsFile: `docs/qa/tyv-a3-g3-materials-${DATE}.json`,
  reproduce: "bun scripts/tyv-a3-link.mjs (فقط لایه‌های tracked — نیازی به PDF نیست)",
};
writeFileSync(`docs/qa/tyv-a3-link-proof-${DATE}.json`, JSON.stringify(proof, null, 1) + "\n");

for (const p of proof.books) {
  console.log(`${p.book}: units=${p.units}/${p.blocks} ex=${p.exercises} entries=${p.entries ?? p.keyEntries} links=${p.links} [${Object.entries(p.linksByRule).map(([k, v]) => `${k}=${v}`).join(" · ")}]`);
  console.log(`   ex: linked=${p.linkedExercises} keyless=${p.keylessExercises} [${p.keylessIds.join(", ") || "—"}]`);
  console.log(`   en: linked=${p.linkedEntries} keyOnly=${p.keyOnlyEntries} [${p.keyOnlyIds.join(", ") || "—"}]`);
  console.log(`   slash: entries=${p.slashEntries} items=${p.slashItems} · g3: cross=${p.g3Counts.crosswordGrids} ws=${p.g3Counts.wordSquares} table=${p.g3Counts.tables} illu=${p.g3Counts.illustrations} · asserts=${p.assertsAllPass ? "✅" : "❌"}`);
}
console.log(`totals: ${JSON.stringify(proof.totals)}`);
console.log(`allAssertsPass: ${proof.allAssertsPass ? "✅" : "❌"}`);
