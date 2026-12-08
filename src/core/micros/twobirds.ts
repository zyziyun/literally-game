// 一石二鸟 / kill two birds with one stone: pull back the sling, one shot must pass through both birds.
import type { MicroSpec, MicroBase, Pt } from '../types';

export const SLING: Pt = { x: 360, y: 790 };
export type Bird = Pt & { hit: boolean; phase: number; baseY: number };
export type BirdsState = MicroBase & { birds: Bird[]; aim: Pt | null; stone: (Pt & { vx: number; vy: number }) | null; bob: number };

function segDist(p: Pt, a: Pt, b: Pt): number {
  const dx = b.x - a.x, dy = b.y - a.y;
  const L = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

export const twobirds: MicroSpec<BirdsState> = {
  id: 'twobirds',
  survive: false,
  seconds: 6,
  init(rng, level) {
    // Two birds roughly on one ray from the sling, so a careful shot gets both.
    const ang = -Math.PI / 2 + (rng.next() - 0.5) * 1.0;
    const r1 = rng.int(260, 340), r2 = rng.int(480, 600);
    const off = () => rng.int(-18, 18);
    const birds = [r1, r2].map((r) => {
      const y = SLING.y + Math.sin(ang) * r + off();
      return { x: SLING.x + Math.cos(ang) * r + off(), y, baseY: y, hit: false, phase: rng.next() * 6 };
    });
    return { result: 'playing', t: 0, birds, aim: null, stone: null, bob: level * 14 };
  },
  step(s, dt, inp) {
    for (const b of s.birds) if (!b.hit) b.y = b.baseY + Math.sin(s.t * 3 + b.phase) * s.bob;
    if (!s.stone) {
      if (inp.down && inp.pos) s.aim = inp.pos;
      if (inp.releases.length && s.aim) {
        const dx = SLING.x - s.aim.x, dy = SLING.y - s.aim.y;
        const L = Math.hypot(dx, dy);
        if (L > 30) s.stone = { x: SLING.x, y: SLING.y, vx: (dx / L) * 1700, vy: (dy / L) * 1700 };
        s.aim = null;
      }
      return;
    }
    const st = s.stone;
    const prev = { x: st.x, y: st.y };
    st.x += st.vx * dt; st.y += st.vy * dt;
    for (const b of s.birds) if (!b.hit && segDist(b, prev, st) < 52) b.hit = true;
    if (s.birds.every((b) => b.hit)) s.result = 'won';
    else if (st.y < -60 || st.x < -60 || st.x > 780 || st.y > 960) s.result = 'lost';
  },
};
