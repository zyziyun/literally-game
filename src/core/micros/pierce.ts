// 一针见血 / one prick of the needle: the needle sweeps across; tap to jab the red dot.
import type { MicroSpec, MicroBase } from '../types';

export const PIERCE_Y = 560;
export type PierceState = MicroBase & { x: number; dir: number; speed: number; target: number; width: number; jab: number | null };

export const pierce: MicroSpec<PierceState> = {
  id: 'pierce',
  survive: false,
  seconds: 4,
  init(rng, level) {
    return { result: 'playing', t: 0, x: 120, dir: 1, speed: 420 + level * 110, target: rng.int(220, 500), width: 46 - level * 5, jab: null };
  },
  step(s, dt, inp) {
    if (s.jab !== null) return;
    s.x += s.dir * s.speed * dt;
    if (s.x > 620) { s.x = 620; s.dir = -1; }
    if (s.x < 100) { s.x = 100; s.dir = 1; }
    if (inp.taps.length) {
      s.jab = s.x;
      s.result = Math.abs(s.x - s.target) <= s.width / 2 + 6 ? 'won' : 'lost';
    }
  },
};
