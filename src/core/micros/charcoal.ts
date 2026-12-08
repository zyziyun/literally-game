// 雪中送炭 / sending charcoal in the snow: carry the charcoal to the one who is freezing.
import type { MicroSpec, MicroBase, Pt } from '../types';

export const COAL_HOME = { x: 360, y: 800 };
export type CharcoalState = MicroBase & { coal: Pt; held: boolean; who: Pt; vx: number; flakes: Pt[] };

export const charcoal: MicroSpec<CharcoalState> = {
  id: 'charcoal',
  survive: false,
  seconds: 4,
  init(rng, level) {
    const flakes: Pt[] = [];
    for (let i = 0; i < 40; i++) flakes.push({ x: rng.int(0, 720), y: rng.int(0, 900) });
    return {
      result: 'playing', t: 0, coal: { ...COAL_HOME }, held: false,
      who: { x: rng.int(120, 600), y: rng.int(260, 440) }, vx: level > 0 ? (rng.next() < 0.5 ? -1 : 1) * (40 + level * 25) : 0, flakes,
    };
  },
  step(s, dt, inp) {
    for (const f of s.flakes) { f.y += 120 * dt; f.x += Math.sin(s.t * 2 + f.y * 0.01) * 20 * dt; if (f.y > 900) f.y -= 900; }
    s.who.x += s.vx * dt;
    if (s.who.x < 100 || s.who.x > 620) s.vx = -s.vx;
    if (inp.down && inp.pos) {
      if (!s.held && Math.hypot(inp.pos.x - s.coal.x, inp.pos.y - s.coal.y) < 90) s.held = true;
      if (s.held) s.coal = { ...inp.pos };
    } else if (s.held) {
      s.held = false;
      if (Math.hypot(s.coal.x - s.who.x, s.coal.y - (s.who.y + 40)) < 110) { s.result = 'won'; return; }
    }
    if (!s.held) { s.coal.x += (COAL_HOME.x - s.coal.x) * Math.min(1, dt * 6); s.coal.y += (COAL_HOME.y - s.coal.y) * Math.min(1, dt * 6); }
  },
};
