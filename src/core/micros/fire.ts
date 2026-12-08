// 火上浇油 / adding fuel to the fire: hold the can over the flames until they roar.
import type { MicroSpec, MicroBase } from '../types';

export const CAN_Y = 330;
export type FireState = MicroBase & { canX: number; fireX: number; fireV: number; heat: number; pouring: boolean };

export const fire: MicroSpec<FireState> = {
  id: 'fire',
  survive: false,
  seconds: 5,
  init(rng, level) {
    return { result: 'playing', t: 0, canX: 360, fireX: rng.int(200, 520), fireV: (rng.next() < 0.5 ? -1 : 1) * (90 + level * 50), heat: 0.1, pouring: false };
  },
  step(s, dt, inp) {
    if (inp.down && inp.pos) s.canX += (inp.pos.x - s.canX) * Math.min(1, dt * 14);
    s.fireX += s.fireV * dt;
    if (s.fireX < 140 || s.fireX > 580) s.fireV *= -1;
    s.pouring = inp.down;
    const over = Math.abs(s.canX - s.fireX) < 70;
    if (s.pouring && over) s.heat += dt * 0.55;
    else s.heat = Math.max(0.1, s.heat - dt * 0.08);
    if (s.heat >= 1) s.result = 'won';
  },
};
