// 水滴石穿 / dripping water bores through stone: tap to drip until the stone gives way.
import type { MicroSpec, MicroBase } from '../types';

export const STONE = { x: 160, y: 300, w: 400, h: 400 };
export type DripState = MicroBase & { hits: number; need: number; cracks: { x: number; y: number; a: number }[]; drops: { x: number; y: number }[]; shake: number };

export const drip: MicroSpec<DripState> = {
  id: 'drip',
  survive: false,
  seconds: 4,
  init(_rng, level) {
    return { result: 'playing', t: 0, hits: 0, need: 12 + level * 3, cracks: [], drops: [], shake: 0 };
  },
  step(s, dt, inp, rng) {
    s.shake = Math.max(0, s.shake - dt * 6);
    for (const d of s.drops) d.y += 1400 * dt;
    s.drops = s.drops.filter((d) => d.y < STONE.y + 40);
    for (const p of inp.taps) {
      if (p.x > STONE.x - 40 && p.x < STONE.x + STONE.w + 40 && p.y > STONE.y - 40 && p.y < STONE.y + STONE.h + 40) {
        s.hits++;
        s.shake = 1;
        s.cracks.push({ x: p.x, y: p.y, a: rng.next() * Math.PI * 2 });
        s.drops.push({ x: STONE.x + STONE.w / 2 + rng.int(-20, 20), y: 140 });
        if (s.hits >= s.need) s.result = 'won';
      }
    }
  },
};
