// 打草惊蛇 / let sleeping dogs lie: drag through the grass slowly enough not to wake it.
import type { MicroSpec, MicroBase, Pt } from '../types';

export const GOAL_Y = 220;
export const LOUD_SPEED = 380;
export type SleepState = MicroBase & { me: Pt; noise: number; grabbed: boolean };

export const sleepsnake: MicroSpec<SleepState> = {
  id: 'sleepsnake',
  survive: false,
  seconds: 6,
  init() {
    return { result: 'playing', t: 0, me: { x: 360, y: 800 }, noise: 0, grabbed: false };
  },
  step(s, dt, inp) {
    let speed = 0;
    if (inp.down && inp.pos) {
      const tx = inp.pos.x, ty = inp.pos.y;
      const nx = s.me.x + (tx - s.me.x) * Math.min(1, dt * 10);
      const ny = s.me.y + (ty - s.me.y) * Math.min(1, dt * 10);
      speed = Math.hypot(nx - s.me.x, ny - s.me.y) / (dt || 1 / 60);
      s.me = { x: Math.max(60, Math.min(660, nx)), y: Math.max(150, Math.min(860, ny)) };
    }
    const over = Math.max(0, speed - LOUD_SPEED);
    s.noise = Math.max(0, s.noise + (over > 0 ? over / 260 : -0.6) * dt);
    if (s.noise >= 1) s.result = 'lost';
    else if (s.me.y <= GOAL_Y) s.result = 'won';
  },
};
