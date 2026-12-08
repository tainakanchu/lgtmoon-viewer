import { useState, useEffect, useMemo, type ReactNode } from "react";
import { buildImageUrl } from "../services/imageUrlBuilder.ts";
import { canLoadImage } from "../services/imageProbe.ts";

export type Bucket = {
  start: number;
  end: number;
};

type GapSamplerProps = {
  start: number;
  end: number;
  sampleSize?: number;
  renderActions?: (imageNumber: number, bucket: Bucket) => ReactNode;
};

// 区間ごとに試す番号の数
const TRIES_PER_BUCKET = 3;
const PROBE_TIMEOUT_MS = 8000;

// 隙間を等分して、各区間から 1 枚ずつ代表を選ぶ（前半に偏らないように）
function splitIntoBuckets(start: number, end: number, count: number): Bucket[] {
  const size = end - start + 1;
  const n = Math.min(count, size);
  return Array.from({ length: n }, (_, i) => ({
    start: start + Math.floor((i * size) / n),
    end: start + Math.floor(((i + 1) * size) / n) - 1,
  }));
}

function pickCandidates(bucket: Bucket, count: number): number[] {
  const size = bucket.end - bucket.start + 1;
  const seen = new Set<number>();
  while (seen.size < Math.min(count, size)) {
    seen.add(bucket.start + Math.floor(Math.random() * size));
  }
  return [...seen];
}

export function GapSampler({
  start,
  end,
  sampleSize = 20,
  renderActions,
}: GapSamplerProps) {
  const buckets = useMemo(
    () => splitIntoBuckets(start, end, sampleSize),
    [start, end, sampleSize],
  );
  const [round, setRound] = useState(0);
  // index → 見つかった番号（null は区間内で見つからなかった、undefined は確認中）
  const [found, setFound] = useState<Record<number, number | null>>({});

  useEffect(() => {
    let cancelled = false;
    buckets.forEach(async (bucket, index) => {
      for (const n of pickCandidates(bucket, TRIES_PER_BUCKET)) {
        const ok = await canLoadImage(buildImageUrl(n), PROBE_TIMEOUT_MS);
        if (cancelled) return;
        if (ok) {
          setFound((prev) => ({ ...prev, [index]: n }));
          return;
        }
      }
      if (!cancelled) setFound((prev) => ({ ...prev, [index]: null }));
    });
    return () => {
      cancelled = true;
    };
  }, [buckets, round]);

  const handleResample = () => {
    setFound({});
    setRound((r) => r + 1);
  };

  const results = buckets.map((_, i) => found[i]);
  const loadedCount = results.filter((r) => typeof r === "number").length;
  const checking = results.some((r) => r === undefined);

  return (
    <div className="gap-sampler">
      <div className="gap-sampler-header">
        <span className="gap-sampler-info">
          Sampling from {start}–{end} (
          {(end - start + 1).toLocaleString()} numbers)
        </span>
        <button className="btn btn-sm" onClick={handleResample}>
          Resample
        </button>
      </div>
      {checking && (
        <div className="gap-sampler-status">
          Loading... ({loadedCount} found so far)
        </div>
      )}
      {!checking && loadedCount === 0 && (
        <div className="gap-sampler-status">
          No valid images found in this range.
        </div>
      )}
      <div className="gap-sampler-grid">
        {buckets.map((bucket, i) => {
          const n = results[i];
          if (typeof n === "number") {
            return (
              <div key={i} className="gap-sampler-item">
                <div className="gap-sampler-thumb">
                  <img src={buildImageUrl(n)} alt={`#${n}`} loading="lazy" />
                  <span className="gap-sampler-number">#{n}</span>
                </div>
                {renderActions?.(n, bucket)}
              </div>
            );
          }
          return (
            <div
              key={i}
              className={`gap-sampler-item gap-sampler-item-${n === null ? "empty" : "loading"}`}
            >
              <div className="gap-sampler-thumb">
                <div className="gap-sampler-placeholder">
                  {n === null ? "×" : "…"}
                </div>
                <span className="gap-sampler-number">
                  {bucket.start}–{bucket.end}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
