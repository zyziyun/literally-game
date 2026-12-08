// 拔苗助长 / pulling sprouts to help them grow: tap to water each sprout. Swiping up pulls it out.
import type { MicroSpec, MicroBase } from '../types';

export const SPROUT_X = [180, 360, 540];
export const SPROUT_BASE = 720;
export type SproutState = MicroBase & { height: number[]; need: number; pulled: number; splash: { i: number; t: number } | null; start: { x: number; y: number } | null };

export function sproutAt(x: number): number {
  let best = -1, bd = 110;
  SPROUT_X.forEach((sx, i) => { const d = Math.abs(x - sx); if (d < bd) { bd = d; best = i; } });
  return best;
}

export const sprout: MicroSpec<SproutState> = {
  id: 'sprout',
  survive: false,
  seconds: 5,
  init(_rng, level) {
    return { result: 'playing', t: 0, height: [0, 0, 0], need: 3 + (level > 1 ? 1 : 0), pulled: -1, splash: null, start: null };
  },
  step(s, dt, inp) {
    if (s.splash) { s.splash.t -= dt; if (s.splash.t <= 0) s.splash = null; }
    if (inp.taps.length) s.start = inp.taps[0];
    for (const r of inp.releases) {
      const st = s.start ?? r;
      const i = sproutAt(st.x);
      s.start = null;
      if (i < 0) continue;
      if (st.y - r.y > 60) { s.pulled = i; s.result = 'lost'; return; }
      if (s.height[i] < s.need) { s.height[i]++; s.splash = { i, t: 0.3 }; }
    }
    if (s.height.every((h) => h >= s.need)) s.result = 'won';
  },
};
