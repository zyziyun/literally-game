// 守口如瓶 / don't spill the beans: the jar keeps tipping. Drag to keep it upright.
import type { MicroSpec, MicroBase } from '../types';

export const SPILL_ANGLE = 0.85;
export type BeansState = MicroBase & { angle: number; av: number; gust: number };

export const beans: MicroSpec<BeansState> = {
  id: 'beans',
  survive: true,
  seconds: 5,
  init(rng, level) {
    return { result: 'playing', t: 0, angle: (rng.next() - 0.5) * 0.2, av: 0, gust: 0.8 + level * 0.35 };
  },
  step(s, dt, inp, rng) {
    // Inverted pendulum: the tilt feeds itself; dragging sideways pushes back.
    s.av += Math.sin(s.angle) * 3.2 * dt + (rng.next() - 0.5) * s.gust * dt * 6;
    if (inp.down) s.av += inp.drag.x * 0.012;
    s.av *= Math.pow(0.4, dt);
    s.angle += s.av * dt;
    if (Math.abs(s.angle) > SPILL_ANGLE) s.result = 'lost';
  },
};
