import type { IgnoreRange } from "../types.ts";
import { mergeRanges, subtractRange } from "../utils/rangeUtils.ts";
import { STORAGE_KEYS, getItem, setItem } from "./durableStorage.ts";

const STORAGE_KEY = STORAGE_KEYS.ignoreRanges;

export function loadIgnoreRanges(): IgnoreRange[] {
  try {
    const raw = getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as IgnoreRange[]) : [];
  } catch {
    return [];
  }
}

export function saveIgnoreRanges(ranges: IgnoreRange[]): void {
  setItem(STORAGE_KEY, JSON.stringify(ranges));
}

export function addIgnoreRange(start: number, end: number): IgnoreRange[] {
  const current = loadIgnoreRanges();
  const now = new Date().toISOString();
  const newRange: IgnoreRange = {
    id: crypto.randomUUID(),
    start: Math.min(start, end),
    end: Math.max(start, end),
    enabled: true,
    createdAt: now,
    updatedAt: now,
  };
  const merged = mergeRanges([...current, newRange]);
  saveIgnoreRanges(merged);
  return merged;
}

export function restoreFromIgnoreRanges(
  start: number,
  end: number,
): IgnoreRange[] {
  const updated = subtractRange(
    loadIgnoreRanges(),
    Math.min(start, end),
    Math.max(start, end),
  );
  saveIgnoreRanges(updated);
  return updated;
}

export function removeIgnoreRange(id: string): IgnoreRange[] {
  const current = loadIgnoreRanges();
  const updated = current.filter((r) => r.id !== id);
  saveIgnoreRanges(updated);
  return updated;
}

export function toggleIgnoreRange(id: string): IgnoreRange[] {
  const current = loadIgnoreRanges();
  // 有効に戻した範囲が既存の範囲と重なったら結合する
  const updated = mergeRanges(
    current.map((r) =>
      r.id === id
        ? { ...r, enabled: !r.enabled, updatedAt: new Date().toISOString() }
        : r,
    ),
  );
  saveIgnoreRanges(updated);
  return updated;
}
