// 沙里淘金 / panning for gold: swipe gold down into the pan, sand up into the wind.
import type { MicroSpec, MicroBase } from '../types';

export type Item = { gold: boolean; y: number; vy: number; flying: number };
export type GoldState = MicroBase & { queue: boolean[]; cur: Item | null; sorted: number; need: number; swipeStart: number | null };

export const gold: MicroSpec<GoldState> = {
  id: 'gold',
  survive: false,
  seconds: 6,
  init(rng, level) {
    const need = 5 + level;
    const queue = Array.from({ length: need }, () => rng.next() < 0.5);
    return { result: 'playing', t: 0, queue, cur: null, sorted: 0, need, swipeStart: null };
  },
  step(s, dt, inp) {
    if (!s.cur && s.queue.length) s.cur = { gold: s.queue.shift()!, y: 480, vy: 0, flying: 0 };
    const c = s.cur;
    if (!c) return;
    if (c.flying) {
      c.y += c.vy * dt;
      if (c.y < 120 || c.y > 860) {
        const right = (c.vy > 0) === c.gold;
        s.cur = null;
        if (!right) { s.result = 'lost'; return; }
        s.sorted++;
        if (s.sorted >= s.need) s.result = 'won';
      }
      return;
    }
    if (inp.taps.length && inp.pos) s.swipeStart = inp.pos.y;
    if (inp.releases.length && s.swipeStart !== null) {
      const dy = inp.releases[0].y - s.swipeStart;
      if (Math.abs(dy) > 40) { c.flying = 1; c.vy = Math.sign(dy) * 2000; }
      s.swipeStart = null;
    }
  },
};
