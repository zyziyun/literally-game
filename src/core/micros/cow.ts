// 对牛弹琴 / casting pearls before swine: play the tune back to the cow. It will not care.
import type { MicroSpec, MicroBase } from '../types';

export const KEYS = 4;
export const KEY = { y: 640, h: 220, x0: 60, w: 150 };
export type CowState = MicroBase & { tune: number[]; showT: number; pos: number; flash: { key: number; t: number; ok: boolean } | null };

export const SHOW_STEP = 0.42;

export function keyAt(x: number, y: number): number {
  if (y < KEY.y || y > KEY.y + KEY.h) return -1;
  const k = Math.floor((x - KEY.x0) / KEY.w);
  return k >= 0 && k < KEYS ? k : -1;
}

export const cow: MicroSpec<CowState> = {
  id: 'cow',
  survive: false,
  seconds: 6,
  init(rng, level) {
    const tune: number[] = [];
    while (tune.length < 3 + (level > 1 ? 1 : 0)) { const k = rng.int(0, KEYS - 1); if (k !== tune[tune.length - 1]) tune.push(k); }
    return { result: 'playing', t: 0, tune, showT: tune.length * SHOW_STEP + 0.2, pos: 0, flash: null };
  },
  step(s, dt, inp) {
    if (s.flash) { s.flash.t -= dt; if (s.flash.t <= 0) s.flash = null; }
    if (s.t < s.showT) return;
    for (const p of inp.taps) {
      const k = keyAt(p.x, p.y);
      if (k < 0) continue;
      const ok = k === s.tune[s.pos];
      s.flash = { key: k, t: 0.2, ok };
      if (!ok) { s.result = 'lost'; return; }
      s.pos++;
      if (s.pos >= s.tune.length) { s.result = 'won'; return; }
    }
  },
};
