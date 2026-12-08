// 鸡蛋里挑骨头 / nitpicking: there is one tiny bone in this omelette. Tap it.
import type { MicroSpec, MicroBase, Pt } from '../types';
import { dist } from '../types';

export const PLATE = { x: 360, y: 480, r: 270 };
export type Fleck = Pt & { a: number; kind: number };
export type EggState = MicroBase & { bone: Pt & { a: number }; flecks: Fleck[]; wrong: number; lastWrong: Pt | null };

export const egg: MicroSpec<EggState> = {
  id: 'egg',
  survive: false,
  seconds: 5,
  init(rng, level) {
    const inDisc = (): Pt => {
      const a = rng.next() * 6.28, r = Math.sqrt(rng.next()) * (PLATE.r - 70);
      return { x: PLATE.x + Math.cos(a) * r, y: PLATE.y + Math.sin(a) * r };
    };
    const bone = { ...inDisc(), a: rng.next() * 3.14 };
    const flecks = Array.from({ length: 26 + level * 10 }, () => ({ ...inDisc(), a: rng.next() * 3.14, kind: rng.int(0, 2) }))
      .filter((f) => dist(f, bone) > 40);
    return { result: 'playing', t: 0, bone, flecks, wrong: 0, lastWrong: null };
  },
  step(s, _dt, inp) {
    for (const p of inp.taps) {
      if (dist(p, s.bone) < 42) { s.result = 'won'; return; }
      s.wrong++;
      s.lastWrong = p;
      if (s.wrong >= 3) s.result = 'lost';
    }
  },
};
