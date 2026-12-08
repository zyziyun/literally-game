import type { Rng } from './rng';

export const LOCALES = ['zh', 'en', 'fr', 'es'] as const;
export type Locale = (typeof LOCALES)[number];

/** Microgames run in a fixed logical stage; the renderer scales it to the screen. */
export const STAGE_W = 720;
export const STAGE_H = 900;

export type Pt = { x: number; y: number };

/** Input for one frame, already mapped to stage coordinates. */
export type MicroInput = {
  down: boolean;
  pos: Pt | null;
  taps: Pt[];
  releases: Pt[];
  /** Movement since last frame while held. */
  drag: Pt;
};

export type Result = 'playing' | 'won' | 'lost';

export type MicroBase = { result: Result; t: number };

export interface MicroSpec<S extends MicroBase = MicroBase> {
  id: string;
  /** If true the player wins by still being alive when time runs out. */
  survive: boolean;
  /** Seconds at speed 1. */
  seconds: number;
  init(rng: Rng, level: number): S;
  step(s: S, dt: number, inp: MicroInput, rng: Rng): void;
}

export function emptyInput(): MicroInput {
  return { down: false, pos: null, taps: [], releases: [], drag: { x: 0, y: 0 } };
}

export const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
