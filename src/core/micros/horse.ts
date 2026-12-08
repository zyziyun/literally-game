// 走马观花 / viewing flowers from a galloping horse: flowers rush past; tap the one red flower.
import type { MicroSpec, MicroBase } from '../types';

export type Flower = { x: number; y: number; red: boolean; hue: number };
export type HorseState = MicroBase & { flowers: Flower[]; speed: number; miss: number };

export const horse: MicroSpec<HorseState> = {
  id: 'horse',
  survive: false,
  seconds: 5,
  init(rng, level) {
    const flowers: Flower[] = [];
    const n = 14;
    const redAt = rng.int(4, 9);
    for (let i = 0; i < n; i++) flowers.push({ x: 760 + i * 120, y: rng.int(380, 640), red: i === redAt, hue: rng.int(0, 2) });
    return { result: 'playing', t: 0, flowers, speed: 320 + level * 70, miss: 0 };
  },
  step(s, dt, inp) {
    for (const f of s.flowers) f.x -= s.speed * dt;
    const red = s.flowers.find((f) => f.red)!;
    for (const p of inp.taps) {
      if (Math.hypot(p.x - red.x, p.y - red.y) < 70) { s.result = 'won'; return; }
      const near = s.flowers.some((f) => !f.red && Math.hypot(p.x - f.x, p.y - f.y) < 50);
      if (near) { s.result = 'lost'; return; }
    }
    if (red.x < -60) s.result = 'lost';
  },
};
