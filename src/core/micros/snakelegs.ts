// 画蛇添足 / gilding the lily: the snake is finished. Touch nothing.
import type { MicroSpec, MicroBase } from '../types';

export type SnakeState = MicroBase & { drawn: number; temptAt: number; touched: boolean };

export const snakelegs: MicroSpec<SnakeState> = {
  id: 'snakelegs',
  survive: true,
  seconds: 4,
  init(rng) {
    return { result: 'playing', t: 0, drawn: 0, temptAt: 1 + rng.next() * 0.8, touched: false };
  },
  step(s, dt, inp) {
    s.drawn = Math.min(1, s.drawn + dt * 1.4);
    if (inp.taps.length) { s.touched = true; s.result = 'lost'; }
  },
};
