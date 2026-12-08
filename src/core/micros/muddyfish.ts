// 浑水摸鱼 / groping for fish in muddy water: shadows surface for a moment; tap them to catch three.
import type { MicroSpec, MicroBase } from '../types';

export type Fish = { x: number; y: number; vx: number; up: number; next: number; caught: boolean };
export type MuddyState = MicroBase & { fish: Fish[]; caught: number; need: number; upTime: number; splash: { x: number; y: number; t: number }[] };

export const UP_TIME = 0.75;

export const muddyfish: MicroSpec<MuddyState> = {
  id: 'muddyfish',
  survive: false,
  seconds: 6,
  init(rng, level) {
    const fish = Array.from({ length: 5 }, (_, i) => ({ x: rng.int(120, 600), y: 300 + i * 100, vx: (rng.next() < 0.5 ? -1 : 1) * rng.int(60, 120), up: 0, next: 0.2 + rng.next() * 1.0, caught: false }));
    return { result: 'playing', t: 0, fish, caught: 0, need: 3, upTime: UP_TIME - level * 0.08, splash: [] };
  },
  step(s, dt, inp, rng) {
    for (const f of s.fish) {
      if (f.caught) continue;
      f.x += f.vx * dt;
      if (f.x < 90 || f.x > 630) f.vx *= -1;
      if (f.up > 0) f.up = Math.max(0, f.up - dt);
      else { f.next -= dt; if (f.next <= 0) { f.up = s.upTime; f.next = 0.6 + rng.next() * 1.2; } }
    }
    for (const sp of s.splash) sp.t -= dt;
    s.splash = s.splash.filter((sp) => sp.t > 0);
    for (const p of inp.taps) {
      const f = s.fish.find((q) => !q.caught && q.up > 0 && Math.hypot(p.x - q.x, p.y - q.y) < 80);
      s.splash.push({ x: p.x, y: p.y, t: 0.35 });
      if (f) { f.caught = true; s.caught++; if (s.caught >= s.need) s.result = 'won'; }
    }
  },
};
