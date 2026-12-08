// 鹬蚌相争 / the snipe and the clam: while they are locked together, the fisherman takes both.
import type { MicroSpec, MicroBase, Pt } from '../types';

export type SnipeState = MicroBase & { at: Pt; lockStart: number; lockEnd: number; scared: boolean };

export function locked(s: SnipeState): boolean { return s.t >= s.lockStart && s.t < s.lockEnd; }

export const snipe: MicroSpec<SnipeState> = {
  id: 'snipe',
  survive: false,
  seconds: 5,
  init(rng, level) {
    const lockStart = 1.1 + rng.next() * 0.9;
    return { result: 'playing', t: 0, at: { x: rng.int(220, 500), y: rng.int(560, 700) }, lockStart, lockEnd: lockStart + 1.1 - level * 0.12, scared: false };
  },
  step(s, _dt, inp) {
    for (const p of inp.taps) {
      if (locked(s) && Math.hypot(p.x - s.at.x, p.y - s.at.y) < 160) { s.result = 'won'; return; }
      // Throwing too early, or too late, scares them off.
      s.scared = true; s.result = 'lost'; return;
    }
  },
};
