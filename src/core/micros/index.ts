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

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const MICROS: Record<string, MicroSpec<any>> = Object.fromEntries(
  [needle, twobirds, drip, rain, snakelegs, stump, bell, barn, frog, egg, crane, fire, beans, thinice, sleepsnake, gold, cow, dragon, sprout, pierce, horse, muddyfish, fishwater, pie].map((m) => [m.id, m]),
);
export const MICRO_IDS = Object.keys(MICROS);
