// 鹤立鸡群 / standing out from the crowd: one bird here is a crane pretending to be a chicken.
import type { MicroSpec, MicroBase, Pt } from '../types';

export type Bird = Pt & { vx: number; crane: boolean; stretch: number };
export type CraneState = MicroBase & { birds: Bird[]; picked: number };

export const crane: MicroSpec<CraneState> = {
  id: 'crane',
  survive: false,
  seconds: 5,
  init(rng, level) {
    const n = 9 + level * 3;
    const craneIdx = rng.int(0, n - 1);
    const birds = Array.from({ length: n }, (_, i) => ({
      x: rng.int(90, 630), y: 300 + (i % 4) * 140 + rng.int(-20, 20), vx: (rng.next() - 0.5) * (80 + level * 40), crane: i === craneIdx, stretch: 0,
    }));
    return { result: 'playing', t: 0, birds, picked: -1 };
  },
  step(s, dt, inp) {
    for (const b of s.birds) {
      b.x += b.vx * dt;
      if (b.x < 70 || b.x > 650) b.vx *= -1;
      // The crane pops its long neck up every so often.
      if (b.crane) b.stretch = Math.max(0, Math.sin(s.t * 2.6)) ** 3;
    }
    for (const p of inp.taps) {
      let best = -1, bd = 1e9;
      s.birds.forEach((b, i) => { const d = Math.hypot(b.x - p.x, b.y - 30 - p.y); if (d < bd) { bd = d; best = i; } });
      if (best >= 0 && bd < 80) {
        s.picked = best;
        s.result = s.birds[best].crane ? 'won' : 'lost';
        return;
      }
    }
  },
};
