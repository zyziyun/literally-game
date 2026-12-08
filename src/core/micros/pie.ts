// 画饼充饥 / drawing a cake to stop your hunger: trace one round pie in a single stroke.
import type { MicroSpec, MicroBase, Pt } from '../types';

export const PIE_C = { x: 360, y: 470 };
export type PieState = MicroBase & { path: Pt[]; drawing: boolean; verdict: 'none' | 'round' | 'wobbly' | 'open' };

/** Scores a closed stroke: how much of the circle it covers and how round it is. */
export function judgePie(path: Pt[]): { coverage: number; roundness: number; closed: boolean; r: number } {
  if (path.length < 8) return { coverage: 0, roundness: 0, closed: false, r: 0 };
  const cx = path.reduce((a, p) => a + p.x, 0) / path.length;
  const cy = path.reduce((a, p) => a + p.y, 0) / path.length;
  const rs = path.map((p) => Math.hypot(p.x - cx, p.y - cy));
  const r = rs.reduce((a, b) => a + b, 0) / rs.length;
  const sd = Math.sqrt(rs.reduce((a, b) => a + (b - r) ** 2, 0) / rs.length);
  const bins = new Set(path.map((p) => Math.floor(((Math.atan2(p.y - cy, p.x - cx) + Math.PI) / (Math.PI * 2)) * 24)));
  const closed = Math.hypot(path[0].x - path[path.length - 1].x, path[0].y - path[path.length - 1].y) < Math.max(70, r * 0.6);
  return { coverage: bins.size / 24, roundness: r > 0 ? 1 - sd / r : 0, closed, r };
}

export const pie: MicroSpec<PieState> = {
  id: 'pie',
  survive: false,
  seconds: 5,
  init() {
    return { result: 'playing', t: 0, path: [], drawing: false, verdict: 'none' };
  },
  step(s, _dt, inp) {
    if (inp.taps.length) { s.path = [inp.taps[0]]; s.drawing = true; }
    if (s.drawing && inp.pos) {
      const last = s.path[s.path.length - 1];
      if (!last || Math.hypot(inp.pos.x - last.x, inp.pos.y - last.y) > 6) s.path.push(inp.pos);
    }
    if (s.drawing && inp.releases.length) {
      s.drawing = false;
      const j = judgePie(s.path);
      if (j.r < 60 || j.coverage < 0.85) { s.verdict = 'open'; s.path = []; return; }
      if (j.roundness < 0.78) { s.verdict = 'wobbly'; s.path = []; return; }
      s.verdict = 'round';
      s.result = 'won';
    }
  },
};
