// 破釜沉舟 / break the pots and sink the boats: smash every one, no way back.
import type { MicroSpec, MicroBase } from '../types';

export type Pot = { x: number; y: number; boat: boolean; broken: number };
export type PotsState = MicroBase & { pots: Pot[] };

export const pots: MicroSpec<PotsState> = {
  id: 'pots',
  survive: false,
  seconds: 5,
  init(rng, level) {
    const n = 5 + Math.min(3, level);
    const list: Pot[] = [];
    let guard = 0;
    while (list.length < n && guard++ < 500) {
      const boat = list.length < 2;
      const p = { x: rng.int(110, 610), y: boat ? rng.int(690, 800) : rng.int(240, 600), boat, broken: 0 };
      if (list.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 150)) list.push(p);
    }
    return { result: 'playing', t: 0, pots: list };
  },
  step(s, dt, inp) {
    for (const p of s.pots) if (p.broken > 0) p.broken = Math.min(1, p.broken + dt * 4);
    for (const tp of inp.taps) {
      const hit = s.pots.find((p) => p.broken === 0 && Math.hypot(tp.x - p.x, tp.y - p.y) < (p.boat ? 90 : 70));
      if (hit) hit.broken = 0.01;
    }
    if (s.pots.every((p) => p.broken > 0)) s.result = 'won';
  },
};
