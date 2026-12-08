// 倾盆大雨 / raining cats and dogs: keep the walker dry until the shower passes.
import type { MicroSpec, MicroBase } from '../types';
import { clamp } from '../types';

export const WALKER_Y = 800;
export type Drop = { x: number; y: number; vy: number; kind: number; spin: number };
export type RainState = MicroBase & { x: number; drops: Drop[]; spawn: number; rate: number };

export const rain: MicroSpec<RainState> = {
  id: 'rain',
  survive: true,
  seconds: 5,
  init(_rng, level) {
    return { result: 'playing', t: 0, x: 360, drops: [], spawn: 0, rate: 0.32 - level * 0.04 };
  },
  step(s, dt, inp, rng) {
    if (inp.down && inp.pos) s.x = clamp(s.x + (inp.pos.x - s.x) * Math.min(1, dt * 18), 60, 660);
    s.spawn -= dt;
    if (s.spawn <= 0) {
      s.spawn = s.rate;
      // Aim a third of the drops at the walker so standing still never works.
      const x = rng.next() < 0.25 ? s.x + rng.int(-40, 40) : rng.int(40, 680);
      s.drops.push({ x, y: -40, vy: rng.int(520, 700), kind: rng.int(0, 1), spin: rng.next() * 6 });
    }
    for (const d of s.drops) { d.y += d.vy * dt; d.spin += dt * 3; }
    s.drops = s.drops.filter((d) => d.y < 960);
    if (s.drops.some((d) => Math.abs(d.x - s.x) < 46 && Math.abs(d.y - (WALKER_Y - 40)) < 56)) s.result = 'lost';
  },
};
