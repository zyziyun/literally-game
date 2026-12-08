// 大海捞针 / needle in a haystack: brush straws aside, tap the needle once it shows.
import type { MicroSpec, MicroBase, Pt } from '../types';
import { dist } from '../types';

export type Straw = { x: number; y: number; a: number; len: number; vx: number; vy: number };
export type NeedleState = MicroBase & { straws: Straw[]; needle: Pt & { a: number }; misses: number };

export const COVER_R = 34;

export function covering(s: NeedleState): number {
  return s.straws.filter((w) => dist(w, s.needle) < COVER_R).length;
}

export const needle: MicroSpec<NeedleState> = {
  id: 'needle',
  survive: false,
  seconds: 6,
  init(rng, level) {
    const needle = { x: rng.int(160, 560), y: rng.int(320, 700), a: rng.next() * Math.PI };
    const straws: Straw[] = [];
    const n = 70 + level * 15;
    for (let i = 0; i < n; i++) {
      // A third of the straws pile onto the needle so it starts fully hidden.
      const near = i < 12;
      straws.push({
        x: near ? needle.x + rng.int(-28, 28) : rng.int(90, 630),
        y: near ? needle.y + rng.int(-28, 28) : rng.int(260, 760),
        a: rng.next() * Math.PI, len: rng.int(70, 120), vx: 0, vy: 0,
      });
    }
    return { result: 'playing', t: 0, straws, needle, misses: 0 };
  },
  step(s, dt, inp) {
    if (inp.down && inp.pos) {
      // The finger is a brush: strands near it fly outward and along the swipe.
      const p = inp.pos;
      for (const w of s.straws) {
        const d = dist(w, p);
        if (d < 100) {
          const push = (100 - d) / 100;
          const nx = (w.x - p.x) / (d || 1);
          const ny = (w.y - p.y) / (d || 1);
          w.vx += (nx * 5200 * push + inp.drag.x * 30 * push) * dt;
          w.vy += (ny * 5200 * push + inp.drag.y * 30 * push) * dt;
        }
      }
    }
    for (const w of s.straws) {
      w.x += w.vx * dt; w.y += w.vy * dt;
      w.vx *= Math.pow(0.02, dt); w.vy *= Math.pow(0.02, dt);
      w.x = Math.max(30, Math.min(690, w.x)); w.y = Math.max(200, Math.min(840, w.y));
    }
    for (const tap of inp.taps) {
      if (dist(tap, s.needle) < 48 && covering(s) <= 2) s.result = 'won';
      else s.misses++;
    }
  },
};
