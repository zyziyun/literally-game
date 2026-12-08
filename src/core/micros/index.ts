import type { MicroSpec } from '../types';
import { needle } from './needle';
import { twobirds } from './twobirds';
import { drip } from './drip';
import { rain } from './rain';
import { snakelegs } from './snakelegs';
import { stump } from './stump';
import { bell } from './bell';
import { barn } from './barn';
import { frog } from './frog';
import { egg } from './egg';
import { crane } from './crane';
import { fire } from './fire';
import { beans } from './beans';
import { thinice } from './thinice';
import { sleepsnake } from './sleepsnake';
import { gold } from './gold';
import { cow } from './cow';
import { dragon } from './dragon';
import { sprout } from './sprout';
import { pierce } from './pierce';
import { horse } from './horse';
import { muddyfish } from './muddyfish';
import { fishwater } from './fishwater';
import { pie } from './pie';
import { mountain } from './mountain';
import { boatmark } from './boatmark';
import { yu } from './yu';
import { fox } from './fox';
import { pots } from './pots';
import { elephant } from './elephant';
import { charcoal } from './charcoal';
import { snipe } from './snipe';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const MICROS: Record<string, MicroSpec<any>> = Object.fromEntries(
  [needle, twobirds, drip, rain, snakelegs, stump, bell, barn, frog, egg, crane, fire, beans, thinice, sleepsnake, gold, cow, dragon, sprout, pierce, horse, muddyfish, fishwater, pie, mountain, boatmark, yu, fox, pots, elephant, charcoal, snipe].map((m) => [m.id, m]),
);
export const MICRO_IDS = Object.keys(MICROS);

/** Microgames added after launch join the shared daily pool from this date, so a day's run never changes once it has started. */
export const RELEASED: Record<string, string> = {
  mountain: '2026-12-09', boatmark: '2026-12-09', yu: '2026-12-09', fox: '2026-12-09',
  pots: '2026-12-09', elephant: '2026-12-09', charcoal: '2026-12-09', snipe: '2026-12-09',
};
export function dailyPool(dayKey: string): string[] {
  return MICRO_IDS.filter((id) => !RELEASED[id] || RELEASED[id] <= dayKey);
}
