// 如履薄冰 / walking on eggshells: step only on solid ice, and don't stand still too long.
import type { MicroSpec, MicroBase } from '../types';

export const COLS = 3, ROWS = 5;
export const TILE = { w: 180, h: 120, x0: 90, y0: 200 };
export type IceTile = { cracked: boolean };
export type ThinIceState = MicroBase & { grid: IceTile[][]; row: number; col: number; stand: number; sink: number };

export function tileAt(x: number, y: number): { r: number; c: number } | null {
  const c = Math.floor((x - TILE.x0) / TILE.w);
  const r = ROWS - 1 - Math.floor((y - TILE.y0) / TILE.h);
  if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return null;
  return { r, c };
}

export const thinice: MicroSpec<ThinIceState> = {
  id: 'thinice',
  survive: false,
  seconds: 6,
  init(rng, level) {
    // Row 0 is the shore. Each row above has exactly one or two solid tiles.
    const grid = Array.from({ length: ROWS }, (_, r) => {
      if (r === 0) return Array.from({ length: COLS }, () => ({ cracked: false }));
      const solid = rng.int(0, COLS - 1);
      const second = level < 2 && rng.next() < 0.5 ? rng.int(0, COLS - 1) : -1;
      return Array.from({ length: COLS }, (_, c) => ({ cracked: c !== solid && c !== second }));
    });
    return { result: 'playing', t: 0, grid, row: -1, col: 1, stand: 0, sink: 1.3 - level * 0.15 };
  },
  step(s, dt, inp) {
    if (s.row >= 0) { s.stand += dt; if (s.stand > s.sink) { s.result = 'lost'; return; } }
    for (const p of inp.taps) {
      const t = tileAt(p.x, p.y);
      if (!t || t.r !== s.row + 1) continue;
      s.row = t.r; s.col = t.c; s.stand = 0;
      if (s.grid[t.r][t.c].cracked) { s.result = 'lost'; return; }
      if (s.row === ROWS - 1) { s.result = 'won'; return; }
    }
  },
};
