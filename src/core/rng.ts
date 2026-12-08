// Seeded RNG so the daily run is identical for every player.
export type Rng = {
  next(): number;
  int(min: number, max: number): number;
  pick<T>(arr: readonly T[]): T;
  shuffle<T>(arr: readonly T[]): T[];
};

export function makeRng(seed: number): Rng {
  let s = seed >>> 0 || 1;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));
  return {
    next,
    int,
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    shuffle: (arr) => {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
  };
}

export function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Day key in UTC+8 so the daily puzzle flips at midnight Beijing time for the main channel, same key worldwide. */
export function dayKey(nowMs: number): string {
  const d = new Date(nowMs + 8 * 3600 * 1000);
  return d.toISOString().slice(0, 10);
}

/** Puzzle number, day 1 = launch day. */
export const LAUNCH_DAY = '2026-12-08';
export function dayNumber(key: string): number {
  return Math.round((Date.parse(key) - Date.parse(LAUNCH_DAY)) / 86400000) + 1;
}
