// 如鱼得水 / like a fish finding water: drag the flopping fish back into the pond before it dries out.
import type { MicroSpec, MicroBase, Pt } from '../types';

export const POND = { x: 360, y: 260, rx: 230, ry: 120 };
export type FishWaterState = MicroBase & { fish: Pt; dry: number; held: boolean; flop: number };

export function inPond(p: Pt): boolean {
  return ((p.x - POND.x) / POND.rx) ** 2 + ((p.y - POND.y) / POND.ry) ** 2 < 0.8;
}

export const fishwater: MicroSpec<FishWaterState> = {
  id: 'fishwater',
  survive: false,
  seconds: 5,
  init(rng, level) {
    return { result: 'playing', t: 0, fish: { x: rng.int(150, 570), y: 740 }, dry: 0.15 * level, held: false, flop: 0 };
  },
  step(s, dt, inp) {
    s.flop += dt;
    if (inp.taps.some((p) => Math.hypot(p.x - s.fish.x, p.y - s.fish.y) < 110)) s.held = true;
    if (!inp.down) s.held = false;
    if (s.held && inp.pos) {
      // The fish wriggles, so it lags behind the finger a little.
      const wig = Math.sin(s.flop * 20) * 14;
      s.fish = { x: s.fish.x + (inp.pos.x + wig - s.fish.x) * Math.min(1, dt * 9), y: s.fish.y + (inp.pos.y - s.fish.y) * Math.min(1, dt * 9) };
    } else if (!inPond(s.fish)) {
      s.fish = { x: s.fish.x, y: s.fish.y + Math.sin(s.flop * 9) * 0.8 };
    }
    s.dry += dt * 0.28;
    if (inPond(s.fish)) s.result = 'won';
    else if (s.dry >= 1) s.result = 'lost';
  },
};
