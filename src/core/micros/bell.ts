// 掩耳盗铃 / burying your head in the sand: hold to creep toward the bell, freeze when the guard looks.
import type { MicroSpec, MicroBase } from '../types';

export const BELL_X = 600;
export type BellState = MicroBase & { x: number; look: 'away' | 'turning' | 'watching'; lookT: number; schedule: number[]; moving: boolean };

export const bell: MicroSpec<BellState> = {
  id: 'bell',
  survive: false,
  seconds: 6,
  init(rng, level) {
    // Alternating calm and watch windows, shorter calm as the run speeds up.
    const schedule: number[] = [];
    let t = 0.7 + rng.next() * 0.5;
    // A mark starts 1.25 s of turning and watching, then 0.7 to 1.5 s of calm before the next.
    while (t < 8) { schedule.push(t); t += 1.25 + 0.7 + rng.next() * (0.8 - level * 0.15); }
    return { result: 'playing', t: 0, x: 110, look: 'away', lookT: 0, schedule, moving: false };
  },
  step(s, dt, inp) {
    // Each schedule mark starts a 0.45 s warning turn, then 0.8 s of watching.
    const since = s.schedule.map((m) => s.t - m).filter((d) => d >= 0);
    const d = since.length ? since[since.length - 1] : -1;
    s.look = d < 0 || d > 1.25 ? 'away' : d < 0.45 ? 'turning' : 'watching';
    s.moving = inp.down;
    if (inp.down) s.x += 230 * dt;
    if (s.look === 'watching' && s.moving) s.result = 'lost';
    else if (s.x >= BELL_X) s.result = 'won';
  },
};
