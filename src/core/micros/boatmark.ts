// 刻舟求剑 / marking the boat to find the sword: the boat drifts on, the sword stays where it sank.
import type { MicroSpec, MicroBase } from '../types';

export const WATER_Y = 430;
export const BOAT_Y = 420;
export type BoatMarkState = MicroBase & { swordX: number; boatX: number; markOffset: number; v: number; sinkT: number; picked: number | null; lostByMark: boolean };

export const boatmark: MicroSpec<BoatMarkState> = {
  id: 'boatmark',
  survive: false,
  seconds: 5,
  init(rng, level) {
    const left = rng.next() < 0.5;
    const swordX = left ? rng.int(180, 260) : rng.int(460, 540);
    const v = (left ? 1 : -1) * (120 + level * 25);
    return { result: 'playing', t: 0, swordX, boatX: swordX, markOffset: 0, v, sinkT: 0.9, picked: null, lostByMark: false };
  },
  step(s, dt, inp) {
    if (s.t > 0.3) s.boatX = Math.max(110, Math.min(610, s.boatX + s.v * dt));
    // Taps only count once the sword has gone under.
    if (s.t < s.sinkT) return;
    for (const p of inp.taps) {
      if (p.y < WATER_Y - 60) continue;
      const markX = s.boatX + s.markOffset;
      s.picked = p.x;
      if (Math.abs(p.x - s.swordX) < 75) { s.result = 'won'; return; }
      if (Math.abs(p.x - markX) < 70) { s.lostByMark = true; s.result = 'lost'; return; }
    }
  },
};
