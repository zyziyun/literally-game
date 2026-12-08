// 盲人摸象 / blind men feeling the elephant: in the dark, feel all of it, not just one part.
import type { MicroSpec, MicroBase, Pt } from '../types';

export const CELL = 30;
export const EL_W = 12;
export const EL_H = 8;
export type ElephantState = MicroBase & { x0: number; y0: number; cells: boolean[]; felt: boolean[]; hand: Pt | null; need: number };

/** Cells that belong to the elephant silhouette: body, head, legs. */
export function inElephant(cx: number, cy: number): boolean {
  const x = cx + 0.5, y = cy + 0.5;
  const body = ((x - 5.5) / 5) ** 2 + ((y - 3.2) / 2.6) ** 2 <= 1;
  const head = ((x - 10.3) / 1.9) ** 2 + ((y - 2.6) / 2) ** 2 <= 1;
  const legs = y > 5 && y < 8 && [2.2, 4.2, 6.8, 8.6].some((lx) => Math.abs(x - lx) < 0.75);
  return body || head || legs;
}

export const elephant: MicroSpec<ElephantState> = {
  id: 'elephant',
  survive: false,
  seconds: 5,
  init(rng, level) {
    const cells: boolean[] = [];
    for (let cy = 0; cy < EL_H; cy++) for (let cx = 0; cx < EL_W; cx++) cells.push(inElephant(cx, cy));
    return {
      result: 'playing', t: 0, x0: rng.int(60, 720 - EL_W * CELL - 60), y0: rng.int(260, 900 - EL_H * CELL - 120),
      cells, felt: cells.map(() => false), hand: null, need: 0.62 + level * 0.04,
    };
  },
  step(s, _dt, inp) {
    s.hand = inp.down && inp.pos ? inp.pos : null;
    if (s.hand) {
      for (let i = 0; i < s.cells.length; i++) {
        if (!s.cells[i] || s.felt[i]) continue;
        const cx = s.x0 + (i % EL_W) * CELL + CELL / 2, cy = s.y0 + Math.floor(i / EL_W) * CELL + CELL / 2;
        if (Math.hypot(cx - s.hand.x, cy - s.hand.y) < 70) s.felt[i] = true;
      }
    }
    const total = s.cells.filter(Boolean).length;
    const felt = s.felt.filter(Boolean).length;
    if (felt / total >= s.need) s.result = 'won';
  },
};
