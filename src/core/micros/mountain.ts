// 愚公移山 / the old man who moved the mountain: keep digging, one basket per tap.
import type { MicroSpec, MicroBase } from '../types';

export type MountainState = MicroBase & { dug: number; need: number; shake: number };

export const mountain: MicroSpec<MountainState> = {
  id: 'mountain',
  survive: false,
  seconds: 5,
  init(_rng, level) {
    return { result: 'playing', t: 0, dug: 0, need: 12 + level * 2, shake: 0 };
  },
  step(s, dt, inp) {
    s.shake = Math.max(0, s.shake - dt * 6);
    for (const _ of inp.taps) { s.dug += 1; s.shake = 1; void _; }
    if (s.dug >= s.need) s.result = 'won';
  },
};
