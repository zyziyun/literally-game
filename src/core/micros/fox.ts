// 狐假虎威 / the fox borrowing the tiger's might: stay right in front of the tiger.
import type { MicroSpec, MicroBase, Pt } from '../types';
import { clamp } from '../types';

export const FOX_Y = 560;
export const LEAD = 125;
export type FoxState = MicroBase & { tx: number; dir: number; face: number; v: number; turnAt: number[]; fox: Pt; outT: number };

export function zone(s: FoxState): Pt { return { x: s.tx + s.face * LEAD, y: FOX_Y }; }

export const fox: MicroSpec<FoxState> = {
  id: 'fox',
  survive: true,
  seconds: 4,
  init(rng, level) {
    const dir = rng.next() < 0.5 ? 1 : -1;
    const tx = dir > 0 ? 220 : 500;
    const turnAt = [1.0 + rng.next() * 0.6, 2.4 + rng.next() * 0.6];
    return { result: 'playing', t: 0, tx, dir, face: dir, v: 120 + level * 25, turnAt, fox: { x: tx + dir * LEAD, y: FOX_Y }, outT: 0 };
  },
  step(s, dt, inp) {
    if (s.turnAt.length && s.t >= s.turnAt[0]) { s.turnAt.shift(); s.dir = -s.dir; }
    if ((s.tx > 560 && s.dir > 0) || (s.tx < 160 && s.dir < 0)) s.dir = -s.dir;
    // The tiger turns its head first, then walks the new way.
    s.face += clamp(s.dir - s.face, -dt / 0.35 * 2, dt / 0.35 * 2);
    if (Math.abs(s.face - s.dir) < 0.2) s.tx += s.dir * s.v * dt;
    if (inp.down && inp.pos) {
      const k = Math.min(1, dt * 14);
      s.fox.x += (clamp(inp.pos.x, 40, 680) - s.fox.x) * k;
      s.fox.y += (clamp(inp.pos.y, 300, 840) - s.fox.y) * k;
    }
    const z = zone(s);
    const out = Math.hypot(s.fox.x - z.x, s.fox.y - z.y) > 85;
    s.outT = out ? s.outT + dt : 0;
    if (s.outT > 0.4) s.result = 'lost';
  },
};
