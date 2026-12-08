// 亡羊补牢 / better late than never: tap the gaps in the fence before the flock wanders off.
import type { MicroSpec, MicroBase, Pt } from '../types';
import { dist } from '../types';

export const PEN = { x: 360, y: 520, r: 250 };
export const POSTS = 10;
export type Sheep = Pt & { a: number; v: number; out: boolean };
export type BarnState = MicroBase & { gaps: boolean[]; sheep: Sheep[]; escaped: number; nextGap: number; allowed: number };

export function gapPos(i: number): Pt {
  const a = (i / POSTS) * Math.PI * 2 - Math.PI / 2;
  return { x: PEN.x + Math.cos(a) * PEN.r, y: PEN.y + Math.sin(a) * PEN.r };
}

/** Middle of the fence section between post i and post i+1, where gap i opens. */
export function gapMid(i: number): Pt {
  const a = gapPos(i), b = gapPos((i + 1) % POSTS);
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

export const barn: MicroSpec<BarnState> = {
  id: 'barn',
  survive: true,
  seconds: 5,
  init(rng, level) {
    const gaps = Array.from({ length: POSTS }, () => false);
    gaps[rng.int(0, POSTS - 1)] = true;
    const sheep = Array.from({ length: 6 }, () => ({ x: PEN.x + rng.int(-90, 90), y: PEN.y + rng.int(-90, 90), a: rng.next() * 6.28, v: 70 + level * 20, out: false }));
    return { result: 'playing', t: 0, gaps, sheep, escaped: 0, nextGap: 0.6, allowed: 1 };
  },
  step(s, dt, inp, rng) {
    for (const p of inp.taps) {
      s.gaps.forEach((open, i) => { if (open && dist(p, gapMid(i)) < 75) s.gaps[i] = false; });
    }
    s.nextGap -= dt;
    if (s.nextGap <= 0) { s.gaps[rng.int(0, POSTS - 1)] = true; s.nextGap = 0.55 + rng.next() * 0.35; }
    for (const sh of s.sheep) {
      if (sh.out) { sh.x += Math.cos(sh.a) * 160 * dt; sh.y += Math.sin(sh.a) * 160 * dt; continue; }
      // Sheep drift toward the nearest open gap.
      let target: Pt | null = null;
      s.gaps.forEach((open, i) => { if (open) { const g = gapMid(i); if (!target || dist(sh, g) < dist(sh, target)) target = g; } });
      if (target) {
        const want = Math.atan2((target as Pt).y - sh.y, (target as Pt).x - sh.x);
        const diff = Math.atan2(Math.sin(want - sh.a), Math.cos(want - sh.a));
        sh.a += diff * Math.min(1, dt * 2.5);
      }
      else sh.a += (rng.next() - 0.5) * dt * 4;
      sh.x += Math.cos(sh.a) * sh.v * dt; sh.y += Math.sin(sh.a) * sh.v * dt;
      const r = dist(sh, PEN);
      if (r > PEN.r - 30) {
        const idx = Math.floor((((Math.atan2(sh.y - PEN.y, sh.x - PEN.x) + Math.PI / 2) / (Math.PI * 2)) * POSTS + POSTS) % POSTS);
        if (s.gaps[idx]) { sh.out = true; s.escaped++; }
        else { sh.a += Math.PI; sh.x = PEN.x + ((sh.x - PEN.x) * (PEN.r - 32)) / r; sh.y = PEN.y + ((sh.y - PEN.y) * (PEN.r - 32)) / r; }
      }
    }
    if (s.escaped > s.allowed) s.result = 'lost';
  },
};
