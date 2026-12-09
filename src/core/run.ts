// The run: a fast sequence of microgames, each one an idiom acted out literally.
import { makeRng, hashString, type Rng } from './rng';
import type { MicroInput, MicroSpec, MicroBase } from './types';

export type Mode = 'daily' | 'endless' | 'bonus';
/** One twist per day so the daily run feels different even when idioms repeat. */
export type Modifier = 'none' | 'mirror' | 'fast' | 'flip';
export const MODIFIERS: Modifier[] = ['none', 'mirror', 'fast', 'flip'];
export const BONUS_LENGTH = 5;
export type Phase = 'cue' | 'play' | 'verdict' | 'over';

export const DAILY_LENGTH = 10;
export const START_LIVES = 3;
export const CUE_SECONDS = 1.4;
export const VERDICT_SECONDS = 1.3;

export type Played = { id: string; won: boolean; ms: number };

export type RunState = {
  mode: Mode;
  seed: number;
  order: string[];
  idx: number;
  lives: number;
  phase: Phase;
  phaseT: number;
  speed: number;
  level: number;
  micro: MicroBase | null;
  timeLeft: number;
  timeTotal: number;
  played: Played[];
  revived: boolean;
  rng: Rng;
  mod: Modifier;
};

export function speedFor(index: number, mod: Modifier = 'none'): number {
  // Every 4 rounds the clock runs 12% faster, capped at 1.8x. Fast days start one step ahead.
  return Math.min(1.8, (mod === 'fast' ? 1.12 : 1) + Math.floor(index / 4) * 0.12);
}

export function dailyModifier(dayKey: string): Modifier {
  // Day 1 is always plain so first-time players meet the game as designed.
  if (dayKey <= '2026-12-08') return 'none';
  return MODIFIERS[hashString('mod:' + dayKey) % MODIFIERS.length];
}

export function levelFor(index: number): number {
  return Math.min(3, Math.floor(index / 4));
}

export function dailyOrder(ids: readonly string[], dayKey: string): string[] {
  return makeRng(hashString('daily:' + dayKey)).shuffle(ids).slice(0, Math.min(DAILY_LENGTH, ids.length));
}

export function endlessOrder(ids: readonly string[], seed: number, count = 60): string[] {
  const rng = makeRng(seed);
  const out: string[] = [];
  while (out.length < count) {
    // Avoid back-to-back repeats, unless there is only one game to pick from.
    for (const id of rng.shuffle(ids)) if (ids.length < 2 || out[out.length - 1] !== id) out.push(id);
  }
  return out.slice(0, count);
}

export function newRun(mode: Mode, order: string[], seed: number, mod: Modifier = 'none'): RunState {
  return {
    mode, seed, order, idx: 0, lives: START_LIVES, phase: 'cue', phaseT: 0,
    speed: 1, level: 0, micro: null, timeLeft: 0, timeTotal: 0, played: [], revived: false,
    rng: makeRng(seed ^ 0x9e3779b9), mod,
  };
}

export function currentId(run: RunState): string {
  return run.order[run.idx];
}

export function score(run: RunState): number {
  return run.played.filter((p) => p.won).length;
}

/** Advance the run by dt seconds. Returns events for sound, haptics and screen readers. */
export function tick(run: RunState, dt: number, inp: MicroInput, specs: Record<string, MicroSpec<any>>): string[] {
  const ev: string[] = [];
  run.phaseT += dt;
  if (run.phase === 'cue') {
    if (run.phaseT >= CUE_SECONDS) {
      const spec = specs[currentId(run)];
      run.speed = speedFor(run.idx, run.mod);
      run.level = levelFor(run.idx);
      run.micro = spec.init(run.rng, run.level);
      run.timeTotal = spec.seconds / run.speed;
      run.timeLeft = run.timeTotal;
      run.phase = 'play';
      run.phaseT = 0;
      ev.push('start');
    }
    return ev;
  }
  if (run.phase === 'play' && run.micro) {
    const spec = specs[currentId(run)];
    const sdt = dt * run.speed;
    run.micro.t += sdt;
    spec.step(run.micro, sdt, inp, run.rng);
    run.timeLeft -= dt;
    if (run.micro.result === 'playing' && run.timeLeft <= 0) run.micro.result = spec.survive ? 'won' : 'lost';
    if (run.micro.result !== 'playing') {
      const won = run.micro.result === 'won';
      run.played.push({ id: spec.id, won, ms: Math.round((run.timeTotal - Math.max(0, run.timeLeft)) * 1000) });
      if (!won) run.lives -= 1;
      run.phase = 'verdict';
      run.phaseT = 0;
      ev.push(won ? 'win' : 'lose');
    }
    return ev;
  }
  if (run.phase === 'verdict' && run.phaseT >= VERDICT_SECONDS) {
    if (run.mode === 'endless' && run.idx + 2 >= run.order.length) {
      run.order = run.order.concat(endlessOrder(Array.from(new Set(run.order)), run.seed + run.order.length, 40));
    }
    const finished = run.lives <= 0 || run.idx + 1 >= run.order.length;
    if (finished) {
      run.phase = 'over';
      ev.push('over');
    } else {
      run.idx += 1;
      run.phase = 'cue';
      ev.push('next');
    }
    run.phaseT = 0;
  }
  return ev;
}

export function canRevive(run: RunState): boolean {
  return run.phase === 'over' && run.mode === 'endless' && !run.revived && run.lives <= 0;
}

export function revive(run: RunState): void {
  if (!canRevive(run)) return;
  run.revived = true;
  run.lives = 1;
  run.idx += 1;
  run.phase = 'cue';
  run.phaseT = 0;
}
