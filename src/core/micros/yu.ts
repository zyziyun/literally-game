// 滥竽充数 / faking it in the pipe band: hold to "play" only while the band plays.
import type { MicroSpec, MicroBase } from '../types';

export type YuState = MicroBase & { band: boolean; switches: number[]; lastSwitch: number; wrongT: number; holding: boolean };

const GRACE = 0.28;

export const yu: MicroSpec<YuState> = {
  id: 'yu',
  survive: true,
  seconds: 5,
  init(rng, level) {
    const switches: number[] = [];
    let t = 0.5 + rng.next() * 0.3;
    while (t < 6) { switches.push(t); t += 0.75 + rng.next() * (0.7 - level * 0.1); }
    return { result: 'playing', t: 0, band: false, switches, lastSwitch: 0, wrongT: 0, holding: false };
  },
  step(s, dt, inp) {
    const n = s.switches.filter((x) => x <= s.t).length;
    const band = n % 2 === 1;
    if (band !== s.band) { s.band = band; s.lastSwitch = s.t; }
    s.holding = inp.down;
    const wrong = s.holding !== s.band && s.t - s.lastSwitch > GRACE;
    s.wrongT = wrong ? s.wrongT + dt : 0;
    if (s.wrongT > 0.12) s.result = 'lost';
  },
};
