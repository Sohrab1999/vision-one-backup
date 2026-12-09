"use client";

import { useSyncExternalStore } from "react";
import { readScoped, writeScoped, registerScopedReset } from "./book-storage";
import {
  weekStartOf,
  weekKeyOf,
  weekIndexOf,
} from "./server-safe-utils";

/**
 * Weekly Challenge store — بهترین نتیجهٔ هر هفته را در localStorage نگه می‌دارد (scoped هر کتاب).
 * کلید: visionone:book:<id>:weekly — ساختار: { [weekKey]: { pct, total } }
 * هفتهٔ ایرانی: از شنبه شروع می‌شود؛ weekKey = تاریخِ شنبهٔ آغازین (YYYY-MM-DD)
 * — هماهنگ با weekStart/weekKeyOf در /api/questions (seed قطعی هفتگی).
 */

export interface WeeklyResult {
  pct: number;
  total: number;
}

interface WeeklyStore {
  map: Record<string, WeeklyResult>;
}

const STORE_NAME = "weekly";
const KEEP_WEEKS = 120;

const EMPTY: WeeklyStore = { map: {} };

let cache: WeeklyStore | null = null;
const listeners = new Set<() => void>();
registerScopedReset(() => {
  cache = null;
});

/**
 * R20 — توحید utils سرور-امن: توابع هفتهٔ ایرانی از منبع واحد
 * src/lib/server-safe-utils می‌آیند و با همان نام عمومی قبلی re-export
 * می‌شوند (صفر تغییر سطح API برای مصرف‌کننده‌ها — home-view و quiz).
 */
export { weekStartOf, weekKeyOf, weekIndexOf };

function read(): WeeklyStore {
  if (cache) return cache;
  try {
    const raw = readScoped(STORE_NAME);
    const parsed = raw ? (JSON.parse(raw) as WeeklyStore) : EMPTY;
    cache = parsed && typeof parsed === "object" && parsed.map ? parsed : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function persist(next: WeeklyStore) {
  cache = next;
  try {
    writeScoped(STORE_NAME, JSON.stringify(next));
  } catch {
    /* noop */
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

/** ثبت نتیجهٔ چالش هفتگی — بهترین درصد هر هفته حفظ می‌شود؛ هفته‌های کهنه پاک می‌شوند */
export function recordWeeklyResult(weekKey: string, pct: number, total: number) {
  const cur = read();
  const prev = cur.map[weekKey];
  const best = prev ? { pct: Math.max(prev.pct, pct), total } : { pct, total };
  const entries = Object.entries({ ...cur.map, [weekKey]: best })
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .slice(0, KEEP_WEEKS);
  persist({ map: Object.fromEntries(entries) });
}

export interface WeeklyInfo {
  weekKey: string;
  weekIndex: number;
  doneThisWeek: boolean;
  bestThisWeek: number | null;
  totalDone: number;
  bestEver: number;
}

export function useWeeklyInfo(): WeeklyInfo {
  const store = useSyncExternalStore(
    subscribe,
    () => read(),
    () => EMPTY,
  );
  const weekKey = weekKeyOf();
  const entry = store.map[weekKey];
  const pcts = Object.values(store.map).map((r) => r.pct);
  return {
    weekKey,
    weekIndex: weekIndexOf(),
    doneThisWeek: !!entry,
    bestThisWeek: entry ? entry.pct : null,
    totalDone: Object.keys(store.map).length,
    bestEver: pcts.length ? Math.max(...pcts) : 0,
  };
}
