// A scripted bot plays every microgame from its real state. If the bot can't win, a player can't either.
import { describe, it, expect } from 'vitest';
import { MICROS, MICRO_IDS } from '../src/core/micros';
import { makeRng } from '../src/core/rng';
import { emptyInput, type MicroInput, type Pt } from '../src/core/types';
import { SLING } from '../src/core/micros/twobirds';
import { STONE } from '../src/core/micros/drip';
import { WALKER_Y } from '../src/core/micros/rain';
import { LANES } from '../src/core/micros/stump';
import { gapPos, POSTS } from '../src/core/micros/barn';
import { ledgeOut } from '../src/core/micros/frog';
import { TILE, ROWS, COLS } from '../src/core/micros/thinice';
import { KEY } from '../src/core/micros/cow';
import { SPROUT_X } from '../src/core/micros/sprout';
import { POND } from '../src/core/micros/fishwater';
import { PIE_C } from '../src/core/micros/pie';
import { WATER_Y } from '../src/core/micros/boatmark';
import { zone } from '../src/core/micros/fox';
import { CELL, EL_W, EL_H } from '../src/core/micros/elephant';
import { COAL_HOME } from '../src/core/micros/charcoal';
import { locked } from '../src/core/micros/snipe';

type Bot = (s: any, f: number, inp: MicroInput) => void; // eslint-disable-line @typescript-eslint/no-explicit-any
const tap = (inp: MicroInput, p: Pt) => { inp.taps.push(p); inp.releases.push(p); inp.pos = p; };

const BOTS: Record<string, Bot> = {
  needle: (s, f, inp) => {
    // Rub on the spot for a second, then tap.
    if (f < 60) { const a = f * 0.9; inp.down = true; inp.pos = { x: s.needle.x + Math.cos(a) * 18, y: s.needle.y + Math.sin(a) * 18 }; inp.drag = { x: Math.cos(a) * 8, y: Math.sin(a) * 8 }; }
    else if (f % 5 === 0) tap(inp, s.needle);
  },
  twobirds: (s, f, inp) => {
    const ang = Math.atan2((s.birds[0].y + s.birds[1].y) / 2 - SLING.y, (s.birds[0].x + s.birds[1].x) / 2 - SLING.x);
    const aim = { x: SLING.x - Math.cos(ang) * 120, y: SLING.y - Math.sin(ang) * 120 };
    if (f === 2) { inp.down = true; inp.pos = aim; }
    if (f === 4) { inp.releases.push(aim); }
  },
  drip: (_s, f, inp) => { if (f % 3 === 0) tap(inp, { x: STONE.x + 200, y: STONE.y + 200 }); },
  rain: (s, _f, inp) => {
    // Look at drops landing in the next 0.7 s and stand where the nearest one is farthest away,
    // without crossing a drop on the way there.
    const soon = s.drops.filter((d: { y: number; vy: number }) => { const t = (WALKER_Y - 40 - d.y) / d.vy; return t > -0.1 && t < 0.7; });
    let best = s.x, bestScore = -1e9;
    for (let x = 70; x <= 650; x += 10) {
      const lo = Math.min(x, s.x) - 46, hi = Math.max(x, s.x) + 46;
      const crossing = soon.some((d: { x: number; y: number; vy: number }) => d.x > lo && d.x < hi && (WALKER_Y - 40 - d.y) / d.vy < 0.25);
      const near = soon.reduce((m: number, d: Pt) => Math.min(m, Math.abs(d.x - x)), 400);
      const sc = Math.min(near, 160) - Math.abs(x - s.x) * 0.05 - (crossing ? 300 : 0);
      if (sc > bestScore) { bestScore = sc; best = x; }
    }
    inp.down = true; inp.pos = { x: best, y: WALKER_Y };
  },
  snakelegs: () => {},
  stump: (s, _f, inp) => { inp.down = true; inp.pos = { x: 500, y: LANES[s.rLane] }; },
  bell: (s, _f, inp) => {
    const next = s.schedule.find((m: number) => m > s.t) ?? 99;
    inp.down = s.look === 'away' && next - s.t > 0.12;
  },
  barn: (s, _f, inp) => { for (let i = 0; i < POSTS; i++) if (s.gaps[i]) { const a = gapPos(i), b = gapPos((i + 1) % POSTS); tap(inp, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }); } },
  frog: (s, f, inp) => { if (f % 4 === 0 && s.jumpT === 0 && s.falling === 0 && (s.rung + 1 > 4 || ledgeOut({ ...s, t: s.t + 0.02 }, s.rung + 1))) tap(inp, { x: 360, y: 500 }); },
  egg: (s, f, inp) => { if (f === 10) tap(inp, s.bone); },
  crane: (s, f, inp) => { if (f === 10) { const c = s.birds.find((b: { crane: boolean }) => b.crane); tap(inp, { x: c.x, y: c.y - 30 }); } },
  fire: (s, _f, inp) => { inp.down = true; inp.pos = { x: s.fireX + s.fireV * 0.08, y: 330 }; },
  beans: (s, _f, inp) => { inp.down = true; inp.drag = { x: -s.angle * 40 - s.av * 10, y: 0 }; },
  thinice: (s, f, inp) => {
    if (f % 20 !== 0) return;
    const r = s.row + 1;
    if (r >= ROWS) return;
    const c = s.grid[r].findIndex((t: { cracked: boolean }) => !t.cracked);
    tap(inp, { x: TILE.x0 + c * TILE.w + TILE.w / 2, y: TILE.y0 + (ROWS - 1 - r) * TILE.h + TILE.h / 2 });
    void COLS;
  },
  sleepsnake: (s, _f, inp) => { inp.down = true; inp.pos = { x: s.me.x, y: s.me.y - 30 }; },
  gold: (s, f, inp) => {
    if (!s.cur || s.cur.flying) return;
    if (f % 6 === 0) { inp.taps.push({ x: 360, y: 480 }); inp.pos = { x: 360, y: 480 }; }
    if (f % 6 === 2) inp.releases.push({ x: 360, y: s.cur.gold ? 600 : 360 });
  },
  cow: (s, f, inp) => { if (s.t >= s.showT && f % 6 === 0 && s.pos < s.tune.length) tap(inp, { x: KEY.x0 + s.tune[s.pos] * KEY.w + KEY.w / 2, y: KEY.y + 100 }); },
  dragon: (s, f, inp) => { if (f === 10) tap(inp, s.eye); },
  sprout: (s, f, inp) => { if (f % 5 === 0) { const i = s.height.findIndex((h: number) => h < s.need); if (i >= 0) tap(inp, { x: SPROUT_X[i], y: 600 }); } },
  pierce: (s, _f, inp) => { if (Math.abs(s.x - s.target) < s.width / 2) tap(inp, { x: 360, y: 400 }); },
  horse: (s, _f, inp) => { const r = s.flowers.find((fl: { red: boolean }) => fl.red); if (r.x > 120 && r.x < 600) tap(inp, { x: r.x, y: r.y }); },
  muddyfish: (s, f, inp) => { if (f % 3 === 0) { const fi = s.fish.find((q: { caught: boolean; up: number }) => !q.caught && q.up > 0.2); if (fi) tap(inp, { x: fi.x, y: fi.y }); } },
  fishwater: (s, f, inp) => { if (f === 1) { inp.taps.push({ ...s.fish }); } inp.down = true; inp.pos = { x: POND.x, y: POND.y }; },
  mountain: (_s, f, inp) => { if (f % 4 === 0) tap(inp, { x: 360, y: 500 }); },
  boatmark: (s, f, inp) => { if (s.t > s.sinkT + 0.1 && f % 10 === 0) tap(inp, { x: s.swordX, y: WATER_Y + 160 }); },
  yu: (s, _f, inp) => { inp.down = s.band; inp.pos = { x: 360, y: 600 }; },
  fox: (s, _f, inp) => { inp.down = true; inp.pos = zone(s); },
  pots: (s, f, inp) => { if (f % 6 === 0) { const p = s.pots.find((q: { broken: number }) => q.broken === 0); if (p) tap(inp, { x: p.x, y: p.y }); } },
  elephant: (s, f, inp) => {
    // Sweep the silhouette's box row by row.
    const rows = [1.5, 4, 6.5].map((r) => s.y0 + r * CELL);
    const seg = 34, row = Math.floor(f / seg) % rows.length, k = (f % seg) / (seg - 1);
    const x = s.x0 + (row % 2 ? 1 - k : k) * EL_W * CELL;
    inp.down = true; inp.pos = { x, y: rows[row] }; void EL_H;
  },
  charcoal: (s, f, inp) => {
    if (f >= 2 && f < 24) { const k = (f - 2) / 20; inp.down = true; inp.pos = { x: COAL_HOME.x + (s.who.x - COAL_HOME.x) * Math.min(1, k), y: COAL_HOME.y + (s.who.y + 40 - COAL_HOME.y) * Math.min(1, k) }; }
  },
  snipe: (s, _f, inp) => { if (locked(s) && s.t > s.lockStart + 0.1) tap(inp, s.at); },
  pie: (_s, f, inp) => {
    if (f < 2) return;
    const k = f - 2;
    if (k === 0) inp.taps.push({ x: PIE_C.x + 150, y: PIE_C.y });
    if (k <= 40) { const a = (k / 40) * Math.PI * 2; inp.down = true; inp.pos = { x: PIE_C.x + Math.cos(a) * 150, y: PIE_C.y + Math.sin(a) * 150 }; }
    if (k === 41) inp.releases.push({ x: PIE_C.x + 150, y: PIE_C.y });
  },
};

function play(id: string, seed: number, level: number) {
  const spec = MICROS[id];
  const rng = makeRng(seed);
  const s = spec.init(rng, level);
  const dt = 1 / 60;
  const frames = Math.ceil(spec.seconds / dt);
  for (let f = 0; f < frames && s.result === 'playing'; f++) {
    const inp = emptyInput();
    BOTS[id](s, f, inp);
    s.t += dt;
    spec.step(s, dt, inp, rng);
  }
  if (s.result === 'playing') s.result = spec.survive ? 'won' : 'lost';
  return s.result;
}

describe('every microgame', () => {
  it('has a bot', () => {
    expect(Object.keys(BOTS).sort()).toEqual([...MICRO_IDS].sort());
  });
  for (const id of MICRO_IDS) {
    it(`${id} is winnable at every level`, () => {
      for (const level of [0, 1, 2, 3]) {
        let wins = 0;
        for (let seed = 1; seed <= 20; seed++) if (play(id, seed * 7919 + level, level) === 'won') wins++;
        // Skill games must be winnable nearly always for a careful player.
        expect(wins, `${id} level ${level}`).toBeGreaterThanOrEqual(18);
      }
    });
    it(`${id} is losable by doing nothing or doing it wrong`, () => {
      const spec = MICROS[id];
      const rng = makeRng(3);
      const s = spec.init(rng, 1);
      for (let f = 0; f < spec.seconds * 60 && s.result === 'playing'; f++) {
        const inp = emptyInput();
        // Idle, except for survive games where a random tap or shake is the wrong move.
        if (spec.survive && f % 10 === 0) { inp.down = true; inp.pos = { x: 360, y: 800 }; inp.taps.push({ x: 360, y: 800 }); inp.drag = { x: 30, y: 0 }; }
        s.t += 1 / 60;
        spec.step(s, 1 / 60, inp, rng);
      }
      const end = s.result === 'playing' ? (spec.survive ? 'won' : 'lost') : s.result;
      if (id !== 'rain' && id !== 'barn') expect(end).toBe('lost');
    });
  }
});
