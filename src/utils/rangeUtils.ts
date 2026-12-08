import type { IgnoreRange } from "../types.ts";

export function isInRange(n: number, range: IgnoreRange): boolean {
  return range.enabled && n >= range.start && n <= range.end;
}

export function isIgnored(n: number, ranges: IgnoreRange[]): boolean {
  return ranges.some((r) => isInRange(n, r));
}

export function rangeSize(range: IgnoreRange): number {
  return range.end - range.start + 1;
}

function rangesOverlapOrAdjacent(a: IgnoreRange, b: IgnoreRange): boolean {
  return a.start <= b.end + 1 && b.start <= a.end + 1;
}

// 有効な範囲どうしだけを結合する。無効な範囲に吸収されて新しい Ignore が無効になるのを防ぐ
export function mergeRanges(ranges: IgnoreRange[]): IgnoreRange[] {
  const disabled = ranges.filter((r) => !r.enabled);
  const sorted = ranges
    .filter((r) => r.enabled)
    .sort((a, b) => a.start - b.start);
  const result: IgnoreRange[] = [];

  for (const current of sorted) {
    const last = result[result.length - 1];

    if (last && rangesOverlapOrAdjacent(last, current)) {
      const now = new Date().toISOString();
      result[result.length - 1] = {
        ...last,
        start: Math.min(last.start, current.start),
        end: Math.max(last.end, current.end),
        updatedAt: now,
      };
    } else {
      result.push(current);
    }
  }

  return [...result, ...disabled];
}

export function addRangeWithMerge(
  existing: IgnoreRange[],
  newStart: number,
  newEnd: number,
): IgnoreRange[] {
  const now = new Date().toISOString();
  const newRange: IgnoreRange = {
    id: crypto.randomUUID(),
    start: Math.min(newStart, newEnd),
    end: Math.max(newStart, newEnd),
    enabled: true,
    createdAt: now,
    updatedAt: now,
  };

  return mergeRanges([...existing, newRange]);
}

// 有効な範囲から [start, end] を取り除き、はみ出した部分だけ残す
export function subtractRange(
  ranges: IgnoreRange[],
  start: number,
  end: number,
): IgnoreRange[] {
  return ranges.flatMap((r) =>
    r.enabled && r.start <= end && start <= r.end
      ? splitRange(r, Math.max(start, r.start), Math.min(end, r.end))
      : [r],
  );
}

export function splitRange(
  range: IgnoreRange,
  restoreStart: number,
  restoreEnd: number,
): IgnoreRange[] {
  const result: IgnoreRange[] = [];
  const now = new Date().toISOString();

  if (restoreStart > range.start) {
    result.push({
      ...range,
      id: crypto.randomUUID(),
      end: restoreStart - 1,
      updatedAt: now,
    });
  }

  if (restoreEnd < range.end) {
    result.push({
      ...range,
      id: crypto.randomUUID(),
      start: restoreEnd + 1,
      updatedAt: now,
    });
  }

  return result;
}
