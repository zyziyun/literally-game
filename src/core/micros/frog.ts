// 井底之蛙 / frog in a well: tap to hop up while the ledge on that side is out.
import type { MicroSpec, MicroBase } from '../types';

export const RUNGS = 4;
export type FrogState = MicroBase & { rung: number; jumpT: number; falling: number; phase: number[]; period: number };

/** Ledge i (1-based) is out when its sine is positive. */
export function ledgeOut(s: FrogState, i: number): boolean {
  return Math.sin((s.t / s.period) * Math.PI * 2 + s.phase[i]) > -0.2;
}

export const frog: MicroSpec<FrogState> = {
  id: 'frog',
  survive: false,
  seconds: 6,
  init(rng, level) {
    return { result: 'playing', t: 0, rung: 0, jumpT: 0, falling: 0, phase: Array.from({ length: RUNGS + 2 }, () => rng.next() * 6.28), period: 1.3 - level * 0.12 };
  },
  step(s, dt, inp) {
    s.jumpT = Math.max(0, s.jumpT - dt);
    s.falling = Math.max(0, s.falling - dt);
    if (inp.taps.length && s.jumpT === 0 && s.falling === 0) {
      const next = s.rung + 1;
      if (next > RUNGS) { s.result = 'won'; return; }
      if (ledgeOut(s, next)) { s.rung = next; s.jumpT = 0.22; }
      else { s.rung = Math.max(0, s.rung - 1); s.falling = 0.35; }
    }
  },
};
