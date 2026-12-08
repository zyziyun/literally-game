// 画龙点睛 / the cherry on top: one dot finishes the dragon. Tap exactly where its eye goes.
import type { MicroSpec, MicroBase, Pt } from '../types';
import { dist } from '../types';

export type DragonState = MicroBase & { eye: Pt; head: Pt; flip: boolean; dot: Pt | null; tol: number };

export const dragon: MicroSpec<DragonState> = {
  id: 'dragon',
  survive: false,
  seconds: 4,
  init(rng, level) {
    const head = { x: rng.int(260, 460), y: rng.int(380, 560) };
    const flip = rng.next() < 0.5;
    return { result: 'playing', t: 0, head, flip, eye: { x: head.x + (flip ? -38 : 38), y: head.y - 22 }, dot: null, tol: 40 - level * 4 };
  },
  step(s, _dt, inp) {
    if (inp.taps.length && !s.dot) {
      s.dot = inp.taps[0];
      s.result = dist(s.dot, s.eye) <= s.tol ? 'won' : 'lost';
    }
  },
};
