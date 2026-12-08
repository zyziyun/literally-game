// 守株待兔 / waiting for the rabbit at the stump: put the stump in the rabbit's lane.
import type { MicroSpec, MicroBase } from '../types';

export const LANES = [420, 600, 780];
export const STUMP_X = 520;
export type StumpState = MicroBase & { lane: number; stumpY: number; rx: number; rLane: number; switchAt: number; nextLane: number; speed: number };

export const stump: MicroSpec<StumpState> = {
  id: 'stump',
  survive: false,
  seconds: 5,
  init(rng, level) {
    const rLane = rng.int(0, 2);
    let nextLane = rng.int(0, 2);
    if (level > 0 && nextLane === rLane) nextLane = (rLane + 1) % 3;
    return {
      result: 'playing', t: 0, lane: 1, stumpY: LANES[1], rx: -80, rLane, nextLane: level > 0 ? nextLane : rLane,
      switchAt: rng.int(120, 300), speed: 210 + level * 40,
    };
  },
  step(s, dt, inp) {
    if (inp.down && inp.pos) {
      let best = 0;
      LANES.forEach((y, i) => { if (Math.abs(inp.pos!.y - y) < Math.abs(inp.pos!.y - LANES[best])) best = i; });
      s.lane = best;
    }
    s.stumpY += (LANES[s.lane] - s.stumpY) * Math.min(1, dt * 16);
    s.rx += s.speed * dt;
    if (s.rx > s.switchAt) s.rLane = s.nextLane;
    if (Math.abs(s.rx - STUMP_X) < 40) {
      if (s.rLane === s.lane && Math.abs(s.stumpY - LANES[s.lane]) < 30) s.result = 'won';
    }
    if (s.rx > STUMP_X + 60) s.result = 'lost';
  },
};
