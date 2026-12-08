// Saved progress: album unlocks, best scores and the daily streak. Plain JSON so every shell can store it.
export type Progress = {
  seen: string[];
  bestEndless: number;
  daily: Record<string, { score: number; grid: string }>;
  locale?: string;
  muted?: boolean;
};

export const STORAGE_KEY = 'literally.v1';

export function emptyProgress(): Progress {
  return { seen: [], bestEndless: 0, daily: {} };
}

export function parseProgress(raw: string | null): Progress {
  if (!raw) return emptyProgress();
  try {
    const p = JSON.parse(raw);
    return {
      seen: Array.isArray(p.seen) ? p.seen.filter((x: unknown) => typeof x === 'string') : [],
      bestEndless: Number(p.bestEndless) || 0,
      daily: p.daily && typeof p.daily === 'object' ? p.daily : {},
      locale: typeof p.locale === 'string' ? p.locale : undefined,
      muted: !!p.muted,
    };
  } catch {
    return emptyProgress();
  }
}

/** Consecutive days with a finished daily run, counting back from today (or yesterday if today is not played yet). */
export function streak(p: Progress, todayKey: string): number {
  const day = (k: string, back: number) => new Date(Date.parse(k) - back * 86400000).toISOString().slice(0, 10);
  const start = p.daily[todayKey] ? 0 : 1;
  let n = 0;
  while (p.daily[day(todayKey, start + n)]) n++;
  return n;
}
