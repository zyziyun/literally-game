// Art for each microgame, drawn in stage coordinates (720 x 900). Shapes only, no image assets,
// so the mini-game packages stay tiny and every theme restyles the art for free.
import type { Theme } from '../core/tokens';
import type { Locale } from '../core/types';
import { STAGE_W, STAGE_H } from '../core/types';
import { blob, circle, ellipse, line, rr, type Ctx } from './draw';
import type { NeedleState } from '../core/micros/needle';
import { SLING, type BirdsState } from '../core/micros/twobirds';
import { STONE, type DripState } from '../core/micros/drip';
import { WALKER_Y, type RainState } from '../core/micros/rain';
import type { SnakeState } from '../core/micros/snakelegs';
import { LANES, STUMP_X, type StumpState } from '../core/micros/stump';
import { BELL_X, type BellState } from '../core/micros/bell';
import { PEN, POSTS, gapPos, gapMid, type BarnState } from '../core/micros/barn';
import { RUNGS, ledgeOut, type FrogState } from '../core/micros/frog';
import { PLATE, type EggState } from '../core/micros/egg';
import type { CraneState } from '../core/micros/crane';
import { CAN_Y, type FireState } from '../core/micros/fire';
import { SPILL_ANGLE, type BeansState } from '../core/micros/beans';
import { COLS, ROWS, TILE, type ThinIceState } from '../core/micros/thinice';
import { GOAL_Y, type SleepState } from '../core/micros/sleepsnake';
import type { GoldState } from '../core/micros/gold';
import { SPROUT_X, SPROUT_BASE, type SproutState } from '../core/micros/sprout';
import { PIERCE_Y, type PierceState } from '../core/micros/pierce';
import type { HorseState } from '../core/micros/horse';
import type { MuddyState } from '../core/micros/muddyfish';
import { POND, type FishWaterState } from '../core/micros/fishwater';
import { PIE_C, type PieState } from '../core/micros/pie';
import { KEYS, KEY, SHOW_STEP, type CowState } from '../core/micros/cow';
import type { DragonState } from '../core/micros/dragon';
import type { MountainState } from '../core/micros/mountain';
import { WATER_Y, BOAT_Y, type BoatMarkState } from '../core/micros/boatmark';
import type { YuState } from '../core/micros/yu';
import { FOX_Y, zone, type FoxState } from '../core/micros/fox';
import type { PotsState } from '../core/micros/pots';
import { CELL, EL_W, type ElephantState } from '../core/micros/elephant';
import { COAL_HOME, type CharcoalState } from '../core/micros/charcoal';
import { locked, type SnipeState } from '../core/micros/snipe';

type Draw = (ctx: Ctx, th: Theme, s: any, loc: Locale) => void; // eslint-disable-line @typescript-eslint/no-explicit-any

function sky(ctx: Ctx, th: Theme, groundY = 760) {
  ctx.fillStyle = th.sky;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.fillStyle = th.ground;
  ctx.fillRect(0, groundY, STAGE_W, STAGE_H - groundY);
}

function eye(ctx: Ctx, th: Theme, x: number, y: number, r = 6) {
  circle(ctx, x, y, r);
  ctx.fillStyle = th.line;
  ctx.fill();
}

function person(ctx: Ctx, th: Theme, x: number, y: number, s = 1, coverEars = false) {
  blob(ctx, th, () => rr(ctx, x - 34 * s, y - 70 * s, 68 * s, 80 * s, 26 * s), th.brand);
  blob(ctx, th, () => circle(ctx, x, y - 104 * s, 38 * s), th.fur);
  eye(ctx, th, x - 13 * s, y - 108 * s, 5 * s);
  eye(ctx, th, x + 13 * s, y - 108 * s, 5 * s);
  if (coverEars) {
    // Arms up, palms pressed on the ears.
    line(ctx, th, [x - 30 * s, y - 50 * s, x - 56 * s, y - 80 * s, x - 44 * s, y - 104 * s], 14 * s, th.line);
    line(ctx, th, [x + 30 * s, y - 50 * s, x + 56 * s, y - 80 * s, x + 44 * s, y - 104 * s], 14 * s, th.line);
    line(ctx, th, [x - 30 * s, y - 50 * s, x - 56 * s, y - 80 * s, x - 44 * s, y - 104 * s], 9 * s, th.brand);
    line(ctx, th, [x + 30 * s, y - 50 * s, x + 56 * s, y - 80 * s, x + 44 * s, y - 104 * s], 9 * s, th.brand);
    blob(ctx, th, () => ellipse(ctx, x - 42 * s, y - 106 * s, 15 * s, 20 * s), th.warn);
    blob(ctx, th, () => ellipse(ctx, x + 42 * s, y - 106 * s, 15 * s, 20 * s), th.warn);
  }
}

function birdShape(ctx: Ctx, th: Theme, x: number, y: number, r: number, color: string, dizzy = false) {
  blob(ctx, th, () => circle(ctx, x, y, r), color);
  blob(ctx, th, () => { ctx.beginPath(); ctx.moveTo(x + r * 0.8, y - 6); ctx.lineTo(x + r * 1.5, y); ctx.lineTo(x + r * 0.8, y + 8); ctx.closePath(); }, th.warn);
  if (dizzy) {
    ctx.font = `700 ${r}px sans-serif`;
    ctx.fillStyle = th.warn;
    ctx.fillText('✦', x - r * 0.4, y - r * 1.2);
    line(ctx, th, [x - 2, y - 10, x + 14, y - 2], 4);
    line(ctx, th, [x + 14, y - 10, x - 2, y - 2], 4);
  } else eye(ctx, th, x + r * 0.35, y - r * 0.25, 6);
}

const needle: Draw = (ctx, th, s: NeedleState) => {
  // The sea: waves on top, sandy floor, seaweed strands to sweep aside.
  ctx.fillStyle = th.water; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.fillStyle = th.sky; ctx.fillRect(0, 0, STAGE_W, 150);
  for (let i = 0; i < 8; i++) { ctx.fillStyle = th.water; circle(ctx, 45 + i * 90, 150, 48); ctx.fill(); }
  ctx.fillStyle = th.hayLight; ctx.fillRect(0, 800, STAGE_W, 100);
  ctx.save(); ctx.translate(s.needle.x, s.needle.y); ctx.rotate(s.needle.a);
  line(ctx, th, [-34, 0, 34, 0], 8, th.line);
  line(ctx, th, [-31, 0, 31, 0], 4, th.white);
  circle(ctx, -26, 0, 4); ctx.strokeStyle = th.line; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  for (const w of s.straws) {
    const dx = Math.cos(w.a) * w.len / 2, dy = Math.sin(w.a) * w.len / 2;
    const mx = w.x + Math.sin(s.t * 3 + w.len) * 6, my = w.y;
    ctx.beginPath(); ctx.moveTo(w.x - dx, w.y - dy); ctx.quadraticCurveTo(mx + dy * 0.3, my - dx * 0.3, w.x + dx, w.y + dy);
    ctx.lineCap = 'round'; ctx.strokeStyle = th.line; ctx.lineWidth = 14; ctx.stroke();
    ctx.strokeStyle = th.grass; ctx.lineWidth = 9; ctx.stroke();
  }
  for (let i = 0; i < 6; i++) { ctx.fillStyle = th.white; ctx.globalAlpha = 0.5; circle(ctx, (i * 131 + s.t * 40) % 700 + 10, 760 - ((s.t * 90 + i * 140) % 600), 7); ctx.fill(); ctx.globalAlpha = 1; }
};

const twobirds: Draw = (ctx, th, s: BirdsState) => {
  sky(ctx, th, 860);
  for (const b of s.birds) {
    // Eagles: brown body, white head, spread wings.
    const flap = Math.sin(s.t * 10 + b.phase) * 14;
    blob(ctx, th, () => { ctx.beginPath(); ctx.moveTo(b.x - 10, b.y); ctx.quadraticCurveTo(b.x - 60, b.y - 40 - flap, b.x - 90, b.y - 10 - flap); ctx.quadraticCurveTo(b.x - 50, b.y + 6, b.x - 10, b.y + 14); ctx.closePath(); }, th.woodDark);
    blob(ctx, th, () => { ctx.beginPath(); ctx.moveTo(b.x + 10, b.y); ctx.quadraticCurveTo(b.x + 60, b.y - 40 - flap, b.x + 90, b.y - 10 - flap); ctx.quadraticCurveTo(b.x + 50, b.y + 6, b.x + 10, b.y + 14); ctx.closePath(); }, th.woodDark);
    birdShape(ctx, th, b.x, b.y + (b.hit ? 10 : 0), 34, b.hit ? th.fur : th.wood, b.hit);
  }
  // A bow that points away from where you pull.
  const aimAng = s.aim ? Math.atan2(SLING.y - s.aim.y, SLING.x - s.aim.x) : -Math.PI / 2;
  ctx.save(); ctx.translate(SLING.x, SLING.y); ctx.rotate(aimAng + Math.PI / 2);
  ctx.beginPath(); ctx.arc(0, 30, 90, Math.PI * 1.15, Math.PI * 1.85); ctx.lineWidth = 16; ctx.strokeStyle = th.line; ctx.stroke(); ctx.lineWidth = 10; ctx.strokeStyle = th.wood; ctx.stroke();
  const pull = s.aim ? Math.min(70, Math.hypot(SLING.x - s.aim.x, SLING.y - s.aim.y) * 0.4) : 0;
  line(ctx, th, [Math.cos(Math.PI * 1.15) * 90, 30 + Math.sin(Math.PI * 1.15) * 90, 0, pull, Math.cos(Math.PI * 1.85) * 90, 30 + Math.sin(Math.PI * 1.85) * 90], 3, th.line);
  if (!s.stone) { line(ctx, th, [0, pull, 0, pull - 120], 6, th.woodDark); blob(ctx, th, () => { ctx.beginPath(); ctx.moveTo(-12, pull - 110); ctx.lineTo(0, pull - 136); ctx.lineTo(12, pull - 110); ctx.closePath(); }, th.inkSoft); }
  ctx.restore();
  const pouch = s.aim;
  if (pouch) {
    if (s.aim) {
      const dx = SLING.x - s.aim.x, dy = SLING.y - s.aim.y, L = Math.hypot(dx, dy) || 1;
      ctx.setLineDash([14, 14]);
      line(ctx, th, [SLING.x, SLING.y, SLING.x + (dx / L) * 900, SLING.y + (dy / L) * 900], 4, th.inkSoft);
      ctx.setLineDash([]);
    }
  }
  if (s.stone) {
    const a = Math.atan2(s.stone.vy, s.stone.vx);
    ctx.save(); ctx.translate(s.stone.x, s.stone.y); ctx.rotate(a);
    line(ctx, th, [-60, 0, 10, 0], 6, th.woodDark);
    blob(ctx, th, () => { ctx.beginPath(); ctx.moveTo(4, -12); ctx.lineTo(30, 0); ctx.lineTo(4, 12); ctx.closePath(); }, th.inkSoft);
    ctx.restore();
  }
};

const drip: Draw = (ctx, th, s: DripState) => {
  ctx.fillStyle = th.sky; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // Eaves with a leaking tile.
  blob(ctx, th, () => rr(ctx, 120, 60, 480, 70, 14), th.woodDark);
  const k = s.hits / s.need;
  const sx = Math.sin(s.t * 80) * s.shake * 6;
  ctx.save(); ctx.translate(sx, 0);
  blob(ctx, th, () => rr(ctx, STONE.x, STONE.y + 120, STONE.w, STONE.h - 120, 60), th.inkSoft);
  // The hollow grows with every drop.
  const holeW = 30 + k * 140, holeH = 10 + k * (STONE.h - 160);
  blob(ctx, th, () => ellipse(ctx, STONE.x + STONE.w / 2, STONE.y + 130, holeW / 2, Math.max(8, holeH / 2) * 0.5 + 6), th.dark, 0.6);
  for (const c of s.cracks.slice(-6)) line(ctx, th, [c.x, STONE.y + 160, c.x + Math.cos(c.a) * 50, STONE.y + 200 + Math.sin(c.a) * 30], 3, th.fur);
  ctx.restore();
  for (const d of s.drops) blob(ctx, th, () => { ctx.beginPath(); ctx.moveTo(d.x, d.y - 22); ctx.quadraticCurveTo(d.x + 16, d.y + 4, d.x, d.y + 12); ctx.quadraticCurveTo(d.x - 16, d.y + 4, d.x, d.y - 22); ctx.closePath(); }, th.water, 0.6);
  blob(ctx, th, () => rr(ctx, 80, 800, 560, 30, 15), th.ground);
};

const rain: Draw = (ctx, th, s: RainState) => {
  sky(ctx, th);
  const kind = 'basin' as string;
  for (const d of s.drops) {
    ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(Math.sin(d.spin) * 0.4);
    if (kind === 'basin') { blob(ctx, th, () => { ctx.beginPath(); ctx.moveTo(-34, -10); ctx.lineTo(34, -10); ctx.lineTo(24, 18); ctx.lineTo(-24, 18); ctx.closePath(); }, th.water); }
    else if (kind === 'rope') { line(ctx, th, [0, -40, 8, -20, -8, 0, 8, 20, 0, 40], 12, th.woodDark); line(ctx, th, [0, -40, 8, -20, -8, 0, 8, 20, 0, 40], 7, th.hay); }
    else if (kind === 'jug') { blob(ctx, th, () => { ellipse(ctx, 0, 6, 26, 28); }, th.wood); blob(ctx, th, () => rr(ctx, -12, -34, 24, 18, 6), th.wood); }
    else {
      const cat = d.kind === 0;
      blob(ctx, th, () => ellipse(ctx, 0, 6, 30, 24), cat ? th.warn : th.wood);
      blob(ctx, th, () => circle(ctx, 0, -22, 20), cat ? th.warn : th.wood);
      if (cat) { blob(ctx, th, () => { ctx.beginPath(); ctx.moveTo(-18, -32); ctx.lineTo(-12, -50); ctx.lineTo(-4, -38); ctx.closePath(); }, th.warn); blob(ctx, th, () => { ctx.beginPath(); ctx.moveTo(18, -32); ctx.lineTo(12, -50); ctx.lineTo(4, -38); ctx.closePath(); }, th.warn); }
      else { blob(ctx, th, () => ellipse(ctx, -20, -18, 8, 14), th.woodDark); blob(ctx, th, () => ellipse(ctx, 20, -18, 8, 14), th.woodDark); }
      eye(ctx, th, -7, -24, 4); eye(ctx, th, 7, -24, 4);
    }
    ctx.restore();
  }
  person(ctx, th, s.x, WALKER_Y + 20);
};

const snakelegs: Draw = (ctx, th, s: SnakeState) => {
  ctx.fillStyle = th.panel; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  const n = Math.floor(40 * s.drawn);
  const pts: number[] = [];
  for (let i = 0; i <= n; i++) { const u = i / 40; pts.push(130 + u * 460, 470 + Math.sin(u * Math.PI * 3) * 90); }
  if (pts.length >= 4) { line(ctx, th, pts, 54, th.line); line(ctx, th, pts, 44, th.grass); }
  if (s.drawn >= 1) {
    blob(ctx, th, () => ellipse(ctx, 610, 470, 50, 38), th.grass);
    eye(ctx, th, 625, 455, 7);
    line(ctx, th, [660, 478, 690, 470, 700, 460], 4, th.bad);
  }
  // The tempting brush with legs, wobbling, begging to be used.
  if (s.t > s.temptAt) {
    const wob = Math.sin(s.t * 12) * 6;
    ctx.save(); ctx.translate(560, 720 + wob); ctx.rotate(-0.5);
    blob(ctx, th, () => rr(ctx, -14, -110, 28, 160, 12), th.wood);
    blob(ctx, th, () => { ctx.beginPath(); ctx.moveTo(-18, 50); ctx.lineTo(18, 50); ctx.lineTo(0, 100); ctx.closePath(); }, th.line);
    ctx.restore();
    for (let i = 0; i < 4; i++) line(ctx, th, [380 + i * 50, 560, 370 + i * 50, 620, 390 + i * 50, 620], 8, th.inkSoft);
  }
};

function rabbit(ctx: Ctx, th: Theme, x: number, y: number, hop: number) {
  const yy = y - Math.abs(Math.sin(hop)) * 40;
  blob(ctx, th, () => ellipse(ctx, x - 10, yy - 24, 12, 34, -0.3), th.white);
  blob(ctx, th, () => ellipse(ctx, x + 12, yy - 28, 12, 34, 0.2), th.white);
  blob(ctx, th, () => ellipse(ctx, x - 20, yy + 30, 44, 30), th.white);
  blob(ctx, th, () => circle(ctx, x + 18, yy + 10, 26), th.white);
  eye(ctx, th, x + 28, yy + 4, 5);
  blob(ctx, th, () => circle(ctx, x + 42, yy + 14, 6), th.pink);
}

const stump: Draw = (ctx, th, s: StumpState) => {
  sky(ctx, th, 340);
  LANES.forEach((y) => { ctx.fillStyle = th.grass; ctx.globalAlpha = 0.25; ctx.fillRect(0, y + 20, STAGE_W, 10); ctx.globalAlpha = 1; });
  rabbit(ctx, th, s.rx, LANES[s.rLane] - 30, s.t * 9);
  blob(ctx, th, () => rr(ctx, STUMP_X - 44, s.stumpY - 70, 88, 100, 14), th.wood);
  blob(ctx, th, () => ellipse(ctx, STUMP_X, s.stumpY - 70, 44, 16), th.hayLight);
  person(ctx, th, 640, 300, 0.9);
};

const bell: Draw = (ctx, th, s: BellState) => {
  ctx.fillStyle = th.panelAlt; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.fillStyle = th.wood; ctx.fillRect(0, 700, STAGE_W, 200);
  // Bell on a stand.
  line(ctx, th, [BELL_X + 40, 700, BELL_X + 40, 520, BELL_X + 10, 520], 10, th.woodDark);
  blob(ctx, th, () => { ctx.beginPath(); ctx.moveTo(BELL_X - 30, 600); ctx.quadraticCurveTo(BELL_X - 30, 530, BELL_X + 10, 530); ctx.quadraticCurveTo(BELL_X + 50, 530, BELL_X + 50, 600); ctx.closePath(); }, th.warn);
  // Guard in the window: eyes shut, peeking, or wide open.
  blob(ctx, th, () => rr(ctx, 220, 120, 280, 220, 20), th.sky);
  blob(ctx, th, () => circle(ctx, 360, 250, 70), th.fur);
  if (s.look === 'away') { line(ctx, th, [320, 240, 345, 240], 6); line(ctx, th, [375, 240, 400, 240], 6); ctx.font = '700 40px sans-serif'; ctx.fillStyle = th.inkSoft; ctx.fillText('z', 440, 180); }
  else if (s.look === 'turning') { eye(ctx, th, 330, 240, 5); eye(ctx, th, 390, 240, 5); line(ctx, th, [310, 215, 350, 225], 5); line(ctx, th, [370, 225, 410, 215], 5); }
  else { blob(ctx, th, () => circle(ctx, 330, 240, 16), th.white); blob(ctx, th, () => circle(ctx, 390, 240, 16), th.white); eye(ctx, th, 330, 242, 8); eye(ctx, th, 390, 242, 8); }
  person(ctx, th, s.x, 740, 1, true);
  if (s.moving) {
    ctx.globalAlpha = 0.4; line(ctx, th, [s.x - 70, 690, s.x - 110, 690], 6); line(ctx, th, [s.x - 70, 650, s.x - 100, 650], 6); ctx.globalAlpha = 1;
    // The bell rings with every step. He cannot hear it, the guard can.
    ctx.strokeStyle = th.line; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let i = 1; i <= 3; i++) { const r = 40 + i * 26 + Math.sin(s.t * 18) * 4; ctx.beginPath(); ctx.arc(BELL_X + 10, 570, r, -0.6, 0.6); ctx.stroke(); ctx.beginPath(); ctx.arc(BELL_X + 10, 570, r, Math.PI - 0.6, Math.PI + 0.6); ctx.stroke(); }
  }
};

function sheep(ctx: Ctx, th: Theme, x: number, y: number, a: number) {
  blob(ctx, th, () => { ctx.beginPath(); for (let i = 0; i < 7; i++) { const b = (i / 7) * Math.PI * 2; ctx.moveTo(x + Math.cos(b) * 20 + 16, y + Math.sin(b) * 16); ctx.arc(x + Math.cos(b) * 20, y + Math.sin(b) * 16, 16, 0, Math.PI * 2); } }, th.white);
  blob(ctx, th, () => circle(ctx, x + Math.cos(a) * 30, y + Math.sin(a) * 26, 14), th.dark);
}

const barn: Draw = (ctx, th, s: BarnState) => {
  ctx.fillStyle = th.ground; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  for (let i = 0; i < POSTS; i++) {
    const a = gapPos(i), b = gapPos((i + 1) % POSTS);
    if (!s.gaps[i]) {
      const m1 = { x: (a.x * 2 + b.x) / 3, y: (a.y * 2 + b.y) / 3 };
      line(ctx, th, [a.x, a.y, b.x, b.y], 18, th.woodDark);
      line(ctx, th, [a.x, a.y, b.x, b.y], 11, th.wood);
      blob(ctx, th, () => circle(ctx, m1.x, m1.y, 6), th.woodDark);
    }
  }
  for (let i = 0; i < POSTS; i++) {
    const g = gapPos(i);
    if (s.gaps[i]) {
      const pulse = 1 + Math.sin(s.t * 10) * 0.12;
      const m = gapMid(i); void g;
      ctx.globalAlpha = 0.85; blob(ctx, th, () => circle(ctx, m.x, m.y, 34 * pulse), th.bad); ctx.globalAlpha = 1;
    }
  }
  for (let i = 0; i < POSTS; i++) { const g = gapPos(i); blob(ctx, th, () => rr(ctx, g.x - 10, g.y - 22, 20, 44, 6), th.woodDark); }
  for (const sh of s.sheep) sheep(ctx, th, sh.x, sh.y, sh.a);
  void PEN;
};

const frog: Draw = (ctx, th, s: FrogState) => {
  ctx.fillStyle = th.sky; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  blob(ctx, th, () => rr(ctx, 90, 120, 540, 780, 0), th.inkSoft);
  ctx.fillStyle = th.dark; ctx.globalAlpha = 0.6; ctx.fillRect(170, 120, 380, 780); ctx.globalAlpha = 1;
  const rungY = (i: number) => 820 - i * 150;
  for (let i = 1; i <= RUNGS; i++) {
    const left = i % 2 === 1;
    const out = ledgeOut(s, i);
    const w = out ? 130 : 20;
    blob(ctx, th, () => rr(ctx, left ? 170 : 550 - w, rungY(i) - 14, w, 28, 10), out ? th.grass : th.inkSoft);
  }
  const left = s.rung % 2 === 1;
  const fx = s.rung === 0 ? 360 : left ? 230 : 490;
  const fy = rungY(s.rung) - 40 - (s.jumpT > 0 ? Math.sin((s.jumpT / 0.22) * Math.PI) * 50 : 0) + s.falling * 120;
  blob(ctx, th, () => ellipse(ctx, fx, fy, 50, 36), th.grass);
  blob(ctx, th, () => circle(ctx, fx - 22, fy - 30, 14), th.grass);
  blob(ctx, th, () => circle(ctx, fx + 22, fy - 30, 14), th.grass);
  eye(ctx, th, fx - 22, fy - 32, 6); eye(ctx, th, fx + 22, fy - 32, 6);
  line(ctx, th, [fx - 16, fy + 4, fx, fy + 12, fx + 16, fy + 4], 4);
  // A slice of sky above the well mouth.
  ctx.fillStyle = th.warn; circle(ctx, 600, 70, 34); ctx.fill();
};

const egg: Draw = (ctx, th, s: EggState) => {
  ctx.fillStyle = th.panelAlt; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  blob(ctx, th, () => circle(ctx, PLATE.x, PLATE.y, PLATE.r + 40), th.white);
  blob(ctx, th, () => circle(ctx, PLATE.x, PLATE.y, PLATE.r), th.hayLight);
  for (const f of s.flecks) {
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.a);
    if (f.kind === 0) { ctx.fillStyle = th.grass; ellipse(ctx, 0, 0, 10, 5); ctx.fill(); }
    else if (f.kind === 1) { ctx.fillStyle = th.bad; circle(ctx, 0, 0, 6); ctx.fill(); }
    else { line(ctx, th, [-12, 0, 12, 0], 5, th.white); }
    ctx.restore();
  }
  ctx.save(); ctx.translate(s.bone.x, s.bone.y); ctx.rotate(s.bone.a);
  line(ctx, th, [-12, 0, 12, 0], 6, th.white);
  ctx.fillStyle = th.white; for (const [x, y] of [[-13, -3], [-13, 3], [13, -3], [13, 3]]) { circle(ctx, x, y, 4); ctx.fill(); }
  ctx.restore();
  if (s.lastWrong) { line(ctx, th, [s.lastWrong.x - 16, s.lastWrong.y - 16, s.lastWrong.x + 16, s.lastWrong.y + 16], 7, th.bad); line(ctx, th, [s.lastWrong.x + 16, s.lastWrong.y - 16, s.lastWrong.x - 16, s.lastWrong.y + 16], 7, th.bad); }
};

const crane: Draw = (ctx, th, s: CraneState) => {
  sky(ctx, th, 260);
  const sorted = s.birds.map((b, i) => ({ b, i })).sort((p, q) => p.b.y - q.b.y);
  for (const { b, i } of sorted) {
    const dir = b.vx >= 0 ? 1 : -1;
    const neck = b.crane ? 18 + b.stretch * 70 : 0;
    const col = b.crane ? th.white : th.white;
    line(ctx, th, [b.x - 10, b.y + 30, b.x - 10, b.y + 54], 5, th.warn);
    line(ctx, th, [b.x + 10, b.y + 30, b.x + 10, b.y + 54], 5, th.warn);
    blob(ctx, th, () => ellipse(ctx, b.x, b.y + 6, 42, 32), col);
    if (neck) line(ctx, th, [b.x + dir * 20, b.y - 10, b.x + dir * 26, b.y - 10 - neck], 14, th.line);
    if (neck) line(ctx, th, [b.x + dir * 20, b.y - 10, b.x + dir * 26, b.y - 10 - neck], 8, col);
    const hx = b.x + dir * 26, hy = b.y - 18 - neck;
    blob(ctx, th, () => circle(ctx, hx, hy, 20), col);
    if (b.crane) { ctx.fillStyle = th.bad; circle(ctx, hx, hy - 12, 7); ctx.fill(); }
    else blob(ctx, th, () => { ctx.beginPath(); ctx.moveTo(hx - 8, hy - 18); ctx.lineTo(hx, hy - 30); ctx.lineTo(hx + 8, hy - 18); ctx.closePath(); }, th.bad);
    blob(ctx, th, () => { ctx.beginPath(); ctx.moveTo(hx + dir * 16, hy - 4); ctx.lineTo(hx + dir * (b.crane ? 46 : 30), hy + 2); ctx.lineTo(hx + dir * 16, hy + 8); ctx.closePath(); }, th.warn);
    eye(ctx, th, hx + dir * 6, hy - 4, 4);
    if (s.picked === i) { ctx.strokeStyle = b.crane ? th.ok : th.bad; ctx.lineWidth = 8; circle(ctx, b.x, b.y - 10, 70); ctx.stroke(); }
  }
};

const fire: Draw = (ctx, th, s: FireState) => {
  sky(ctx, th, 780);
  const h = 60 + s.heat * 300;
  const fx = s.fireX;
  blob(ctx, th, () => rr(ctx, fx - 90, 770, 180, 24, 10), th.woodDark);
  for (let i = 0; i < 3; i++) {
    const w = (90 - i * 26) * (0.8 + s.heat * 0.6);
    const hh = h * (1 - i * 0.28) + Math.sin(s.t * 14 + i) * 10;
    blob(ctx, th, () => { ctx.beginPath(); ctx.moveTo(fx - w, 770); ctx.quadraticCurveTo(fx - w * 0.9, 770 - hh * 0.5, fx, 770 - hh); ctx.quadraticCurveTo(fx + w * 0.9, 770 - hh * 0.5, fx + w, 770); ctx.closePath(); }, i === 0 ? th.bad : i === 1 ? th.fire : th.fireLight);
  }
  ctx.save(); ctx.translate(s.canX, CAN_Y); ctx.rotate(s.pouring ? 0.7 : 0.1);
  blob(ctx, th, () => rr(ctx, -50, -60, 100, 120, 16), th.inkSoft);
  blob(ctx, th, () => rr(ctx, 40, -50, 50, 18, 8), th.inkSoft);
  ctx.restore();
  if (s.pouring) {
    ctx.globalAlpha = 0.9;
    line(ctx, th, [s.canX + 70, CAN_Y + 20, s.canX + 66, 770 - h * 0.4], 10, th.warn);
    ctx.globalAlpha = 1;
  }
  // Heat bar.
  blob(ctx, th, () => rr(ctx, 60, 60, 600, 36, 18), th.panel);
  ctx.fillStyle = th.fire; rr(ctx, 66, 66, 588 * Math.min(1, s.heat), 24, 12); ctx.fill();
};

const beans: Draw = (ctx, th, s: BeansState) => {
  ctx.fillStyle = th.panelAlt; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  blob(ctx, th, () => rr(ctx, 120, 760, 480, 40, 14), th.wood);
  ctx.save(); ctx.translate(360, 760); ctx.rotate(s.angle);
  blob(ctx, th, () => rr(ctx, -110, -360, 220, 360, 40), th.sky);
  for (let i = 0; i < 18; i++) { ctx.fillStyle = i % 2 ? th.wood : th.woodDark; ellipse(ctx, -70 + (i % 5) * 35, -40 - Math.floor(i / 5) * 40, 16, 11, i); ctx.fill(); }
  blob(ctx, th, () => rr(ctx, -80, -400, 160, 50, 12), th.brand);
  ctx.restore();
  const danger = Math.abs(s.angle) / SPILL_ANGLE;
  if (danger > 0.6) { ctx.fillStyle = th.bad; ctx.globalAlpha = (danger - 0.6) * 1.5; ctx.fillRect(0, 0, STAGE_W, STAGE_H); ctx.globalAlpha = 1; }
};

const thinice: Draw = (ctx, th, s: ThinIceState) => {
  ctx.fillStyle = th.water; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const x = TILE.x0 + c * TILE.w, y = TILE.y0 + (ROWS - 1 - r) * TILE.h;
    const t = s.grid[r][c];
    blob(ctx, th, () => rr(ctx, x + 8, y + 8, TILE.w - 16, TILE.h - 16, 16), r === 0 ? th.ground : th.white);
    if (t.cracked) { line(ctx, th, [x + 30, y + 30, x + 80, y + 70, x + 70, y + 95], 4, th.inkSoft); line(ctx, th, [x + 80, y + 70, x + 140, y + 50], 4, th.inkSoft); }
    if (r === s.row + 1) { ctx.strokeStyle = th.brand; ctx.lineWidth = 6; rr(ctx, x + 14, y + 14, TILE.w - 28, TILE.h - 28, 12); ctx.stroke(); }
  }
  const pr = Math.max(0, s.row), px = TILE.x0 + s.col * TILE.w + TILE.w / 2, py = TILE.y0 + (ROWS - 1 - pr) * TILE.h + TILE.h - 10;
  person(ctx, th, px, s.row < 0 ? 860 : py, 0.7);
  if (s.row >= 0) { ctx.fillStyle = th.bad; rr(ctx, px - 40, py + 6, 80 * (s.stand / s.sink), 8, 4); ctx.fill(); }
};

const sleepsnake: Draw = (ctx, th, s: SleepState) => {
  ctx.fillStyle = th.ground; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.fillStyle = th.sky; ctx.fillRect(0, 0, STAGE_W, GOAL_Y);
  // Coiled sleeping snake by the path.
  blob(ctx, th, () => ellipse(ctx, 560, 470, 80, 40), th.grass);
  blob(ctx, th, () => ellipse(ctx, 560, 450, 56, 26), th.grass);
  blob(ctx, th, () => ellipse(ctx, 610, 430, 26, 18), th.grass);
  if (s.noise < 0.5) { line(ctx, th, [600, 428, 616, 428], 4); ctx.font = '700 40px sans-serif'; ctx.fillStyle = th.inkSoft; ctx.fillText('z z', 620, 380); }
  else { eye(ctx, th, 610, 426, 6); }
  for (let i = 0; i < 26; i++) {
    const gx = (i * 137) % 680 + 20, gy = 260 + ((i * 89) % 560);
    const sway = Math.sin(s.t * 3 + i) * (2 + s.noise * 20);
    line(ctx, th, [gx, gy + 40, gx + sway, gy], 6, th.grass);
    line(ctx, th, [gx + 12, gy + 40, gx + 16 + sway, gy + 6], 6, th.grass);
  }
  person(ctx, th, s.me.x, s.me.y + 40, 0.8);
  blob(ctx, th, () => rr(ctx, 60, 60, 600, 32, 16), th.panel);
  ctx.fillStyle = s.noise > 0.6 ? th.bad : th.warn; rr(ctx, 66, 66, 588 * Math.min(1, s.noise), 20, 10); ctx.fill();
};

const gold: Draw = (ctx, th, s: GoldState) => {
  ctx.fillStyle = th.sky; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.fillStyle = th.water; ctx.fillRect(0, 700, STAGE_W, 200);
  // The pan below, the wind above.
  blob(ctx, th, () => ellipse(ctx, 360, 820, 230, 60), th.inkSoft);
  blob(ctx, th, () => ellipse(ctx, 360, 806, 180, 34), th.hayLight);
  line(ctx, th, [240, 140, 290, 120, 340, 140, 390, 120, 440, 140, 490, 120], 6, th.inkSoft);
  line(ctx, th, [220, 190, 280, 170, 340, 190, 400, 170, 460, 190], 6, th.inkSoft);
  const c = s.cur;
  if (c) {
    ctx.save(); ctx.translate(360, c.y);
    if (c.gold) {
      blob(ctx, th, () => { ctx.beginPath(); ctx.moveTo(-50, 10); ctx.lineTo(-30, -30); ctx.lineTo(20, -40); ctx.lineTo(55, -5); ctx.lineTo(30, 30); ctx.lineTo(-30, 32); ctx.closePath(); }, th.warn);
      ctx.fillStyle = th.white; ctx.globalAlpha = 0.7; circle(ctx, -12, -16, 8); ctx.fill(); ctx.globalAlpha = 1;
    } else {
      for (let i = 0; i < 9; i++) { ctx.fillStyle = th.hayLight; circle(ctx, -40 + (i % 3) * 40, -30 + Math.floor(i / 3) * 30, 22); ctx.fill(); }
      ctx.fillStyle = th.inkSoft; for (let i = 0; i < 14; i++) { circle(ctx, -50 + ((i * 37) % 100), -40 + ((i * 53) % 80), 3); ctx.fill(); }
    }
    ctx.restore();
  }
  for (let i = 0; i < s.need; i++) { ctx.fillStyle = i < s.sorted ? th.ok : th.panel; circle(ctx, 360 - (s.need - 1) * 22 + i * 44, 60, 14); ctx.fill(); }
};

const cow: Draw = (ctx, th, s: CowState) => {
  ctx.fillStyle = th.sky; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.fillStyle = th.ground; ctx.fillRect(0, 440, STAGE_W, 460);
  // The cow, chewing, unimpressed.
  blob(ctx, th, () => ellipse(ctx, 360, 330, 150, 90), th.white);
  ctx.fillStyle = th.dark; ellipse(ctx, 310, 310, 40, 26); ctx.fill(); ellipse(ctx, 420, 350, 30, 22); ctx.fill();
  blob(ctx, th, () => ellipse(ctx, 520, 250, 70, 60), th.white);
  blob(ctx, th, () => ellipse(ctx, 560, 280, 40, 28), th.pink);
  const bored = s.pos > 0;
  if (bored) { line(ctx, th, [495, 235, 520, 235], 5); } else eye(ctx, th, 505, 235, 7);
  line(ctx, th, [470, 200, 450, 160], 10, th.line);
  line(ctx, th, [560, 200, 590, 165], 10, th.line);
  for (let k = 0; k < KEYS; k++) {
    const x = KEY.x0 + k * KEY.w;
    let fill = th.white;
    const showing = s.t < s.showT && Math.floor(s.t / SHOW_STEP) < s.tune.length && s.tune[Math.floor(s.t / SHOW_STEP)] === k && (s.t % SHOW_STEP) < SHOW_STEP * 0.75;
    if (showing) fill = th.warn;
    if (s.flash && s.flash.key === k) fill = s.flash.ok ? th.ok : th.bad;
    blob(ctx, th, () => rr(ctx, x + 6, KEY.y, KEY.w - 12, KEY.h, 16), fill);
    ctx.fillStyle = th.inkSoft; ctx.font = '700 40px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(['♪', '♫', '♩', '♬'][k], x + KEY.w / 2, KEY.y + KEY.h - 30);
  }
  ctx.textAlign = 'left';
};

const dragon: Draw = (ctx, th, s: DragonState) => {
  ctx.fillStyle = th.panel; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  const { head, flip } = s;
  const d = flip ? -1 : 1;
  ctx.save();
  const pts: number[] = [];
  for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push(head.x - d * (20 + u * 320), head.y + 20 + Math.sin(u * Math.PI * 2.5 + s.t * 2) * 50 * u + u * 160); }
  line(ctx, th, pts, 56, th.line); line(ctx, th, pts, 46, th.bad);
  blob(ctx, th, () => ellipse(ctx, head.x, head.y, 70, 50), th.bad);
  blob(ctx, th, () => ellipse(ctx, head.x + d * 64, head.y + 14, 40, 26), th.bad);
  line(ctx, th, [head.x - d * 20, head.y - 44, head.x - d * 50, head.y - 100], 8, th.warn);
  line(ctx, th, [head.x + d * 10, head.y - 48, head.x + d * 0, head.y - 110], 8, th.warn);
  line(ctx, th, [head.x + d * 90, head.y + 6, head.x + d * 140, head.y - 20], 4, th.line);
  // The empty eye socket: a faint ring, no pupil.
  ctx.setLineDash([4, 6]); ctx.strokeStyle = th.line; ctx.lineWidth = 2; circle(ctx, s.eye.x, s.eye.y, 15); ctx.stroke(); ctx.setLineDash([]);
  if (s.dot) eye(ctx, th, s.dot.x, s.dot.y, 10);
  ctx.restore();
};


const sprout: Draw = (ctx, th, s: SproutState) => {
  sky(ctx, th, SPROUT_BASE);
  SPROUT_X.forEach((x, i) => {
    const h = 40 + (s.height[i] / s.need) * 280;
    const pulled = s.pulled === i;
    const base = pulled ? SPROUT_BASE - 120 : SPROUT_BASE;
    if (pulled) { line(ctx, th, [x, base, x - 10, base + 40, x + 8, base + 60], 4, th.woodDark); }
    line(ctx, th, [x, base, x, base - h], 14, th.line);
    line(ctx, th, [x, base, x, base - h], 9, pulled ? th.hay : th.grass);
    for (let k = 1; k <= s.height[i] + 1; k++) {
      const ly = base - (h * k) / (s.height[i] + 2);
      blob(ctx, th, () => ellipse(ctx, x + (k % 2 ? 34 : -34), ly, 34, 14, k % 2 ? -0.4 : 0.4), pulled ? th.hay : th.grass, 0.7);
    }
    blob(ctx, th, () => ellipse(ctx, x, SPROUT_BASE + 14, 70, 18), th.woodDark, 0.6);
    if (s.splash && s.splash.i === i) for (let k = 0; k < 5; k++) blob(ctx, th, () => circle(ctx, x - 40 + k * 20, base - h - 30 - s.splash!.t * 60, 8), th.water, 0.5);
  });
  // A watering can follows the action.
  blob(ctx, th, () => rr(ctx, 560, 120, 110, 80, 18), th.water);
  line(ctx, th, [560, 140, 500, 110], 12, th.water);
};

const pierce: Draw = (ctx, th, s: PierceState) => {
  ctx.fillStyle = th.panelAlt; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // A practice cushion with one marked point.
  blob(ctx, th, () => rr(ctx, 80, PIERCE_Y, 560, 200, 60), th.white);
  blob(ctx, th, () => circle(ctx, s.target, PIERCE_Y + 70, s.width / 2), th.bad);
  ctx.fillStyle = th.white; circle(ctx, s.target, PIERCE_Y + 70, 6); ctx.fill();
  const x = s.jab ?? s.x;
  const down = s.jab !== null ? 70 : 0;
  line(ctx, th, [x, PIERCE_Y - 240 + down, x, PIERCE_Y + 60 + down - 70], 8, th.line);
  line(ctx, th, [x, PIERCE_Y - 240 + down, x, PIERCE_Y + 60 + down - 70], 4, th.white);
  blob(ctx, th, () => rr(ctx, x - 22, PIERCE_Y - 300 + down, 44, 70, 14), th.warn);
  if (s.result === 'won') blob(ctx, th, () => { ctx.beginPath(); ctx.moveTo(x, PIERCE_Y + 40); ctx.quadraticCurveTo(x + 14, PIERCE_Y + 70, x, PIERCE_Y + 78); ctx.quadraticCurveTo(x - 14, PIERCE_Y + 70, x, PIERCE_Y + 40); ctx.closePath(); }, th.bad, 0.6);
  // Guide rail.
  ctx.setLineDash([12, 12]); line(ctx, th, [100, PIERCE_Y - 280, 620, PIERCE_Y - 280], 3, th.inkSoft); ctx.setLineDash([]);
};

const horse: Draw = (ctx, th, s: HorseState) => {
  sky(ctx, th, 330);
  for (const f of s.flowers) {
    if (f.x < -80 || f.x > 800) continue;
    const petal = f.red ? th.bad : [th.white, th.warn, th.brandSoft][f.hue];
    line(ctx, th, [f.x, f.y + 20, f.x, f.y + 90], 6, th.grass);
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2 + s.t; blob(ctx, th, () => circle(ctx, f.x + Math.cos(a) * 20, f.y + Math.sin(a) * 20, 16), petal, 0.6); }
    blob(ctx, th, () => circle(ctx, f.x, f.y, 12), th.warn, 0.6);
  }
  // Galloping horse and rider along the bottom; motion lines sell the speed.
  const bob = Math.abs(Math.sin(s.t * 14)) * 14;
  blob(ctx, th, () => ellipse(ctx, 300, 800 - bob, 120, 44), th.wood);
  blob(ctx, th, () => ellipse(ctx, 420, 760 - bob, 46, 30, -0.5), th.wood);
  for (const lx of [220, 260, 340, 380]) line(ctx, th, [lx, 830 - bob, lx + Math.sin(s.t * 14 + lx) * 20, 890], 12, th.woodDark);
  person(ctx, th, 300, 770 - bob, 0.7);
  for (let i = 0; i < 4; i++) line(ctx, th, [80, 700 + i * 40, 150, 700 + i * 40], 5, th.inkSoft);
};

const muddyfish: Draw = (ctx, th, s: MuddyState) => {
  ctx.fillStyle = th.wood; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.fillStyle = th.woodDark; ctx.globalAlpha = 0.35;
  for (let i = 0; i < 9; i++) { ellipse(ctx, (i * 173 + s.t * 30) % 760, 220 + (i * 97) % 600, 90, 30); ctx.fill(); }
  ctx.globalAlpha = 1;
  for (const f of s.fish) {
    if (f.caught) continue;
    const vis = f.up > 0 ? Math.min(1, f.up / 0.15) : 0.12;
    ctx.globalAlpha = vis;
    const d = f.vx > 0 ? 1 : -1;
    blob(ctx, th, () => ellipse(ctx, f.x, f.y, 54, 26), f.up > 0 ? th.fire : th.dark, 0.6);
    blob(ctx, th, () => { ctx.beginPath(); ctx.moveTo(f.x - d * 50, f.y); ctx.lineTo(f.x - d * 84, f.y - 24); ctx.lineTo(f.x - d * 84, f.y + 24); ctx.closePath(); }, f.up > 0 ? th.fire : th.dark, 0.6);
    if (f.up > 0) eye(ctx, th, f.x + d * 30, f.y - 6, 5);
    ctx.globalAlpha = 1;
  }
  for (const sp of s.splash) { ctx.strokeStyle = th.white; ctx.lineWidth = 4; circle(ctx, sp.x, sp.y, 60 - sp.t * 100); ctx.stroke(); }
  for (let i = 0; i < s.need; i++) { ctx.fillStyle = i < s.caught ? th.ok : th.panel; circle(ctx, 360 - (s.need - 1) * 26 + i * 52, 70, 18); ctx.fill(); }
};

const fishwater: Draw = (ctx, th, s: FishWaterState) => {
  ctx.fillStyle = th.hayLight; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  blob(ctx, th, () => ellipse(ctx, POND.x, POND.y, POND.rx, POND.ry), th.water);
  ctx.fillStyle = th.white; ctx.globalAlpha = 0.4; ellipse(ctx, POND.x - 60, POND.y - 30, 70, 14); ctx.fill(); ctx.globalAlpha = 1;
  const f = s.fish;
  const wig = Math.sin(s.flop * (s.held ? 20 : 9)) * 0.35;
  ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(wig);
  const col = s.dry > 0.7 ? th.inkSoft : th.fire;
  blob(ctx, th, () => ellipse(ctx, 0, 0, 64, 30), col);
  blob(ctx, th, () => { ctx.beginPath(); ctx.moveTo(-58, 0); ctx.lineTo(-100, -30); ctx.lineTo(-100, 30); ctx.closePath(); }, col);
  eye(ctx, th, 34, -8, 6);
  ctx.restore();
  // Sun and the drying bar.
  blob(ctx, th, () => circle(ctx, 640, 80, 46), th.warn);
  blob(ctx, th, () => rr(ctx, 60, 840, 600, 30, 15), th.panel, 0.6);
  ctx.fillStyle = s.dry > 0.7 ? th.bad : th.warn; rr(ctx, 66, 846, 588 * Math.min(1, s.dry), 18, 9); ctx.fill();
};

const pie: Draw = (ctx, th, s: PieState) => {
  ctx.fillStyle = th.panel; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // A hungry face waits for its drawn pie.
  blob(ctx, th, () => circle(ctx, 360, 160, 70), th.fur);
  eye(ctx, th, 335, 150, 7); eye(ctx, th, 385, 150, 7);
  blob(ctx, th, () => ellipse(ctx, 360, 192, 22, s.result === 'won' ? 14 : 8), th.bad, 0.6);
  ctx.setLineDash([10, 14]); ctx.strokeStyle = th.fur; ctx.lineWidth = 4; circle(ctx, PIE_C.x, PIE_C.y + 60, 180); ctx.stroke(); ctx.setLineDash([]);
  if (s.path.length > 1) {
    const pts: number[] = [];
    for (const p of s.path) pts.push(p.x, p.y);
    if (s.result === 'won') {
      ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath();
      ctx.fillStyle = th.hay; ctx.fill();
    }
    line(ctx, th, pts, 14, th.woodDark);
  }
  if (s.verdict === 'wobbly' || s.verdict === 'open') { ctx.font = '700 64px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = th.bad; ctx.fillText('?', 360, 560); ctx.textAlign = 'left'; }
};


// ---------- batch 2 ----------

const mountain: Draw = (ctx, th, s: MountainState) => {
  sky(ctx, th, 720);
  const left = 1 - s.dug / s.need;
  const sx = Math.sin(s.t * 60) * 6 * s.shake;
  // The mountain shrinks with every basket.
  const peak = 720 - 520 * Math.max(0.08, left);
  blob(ctx, th, () => { ctx.beginPath(); ctx.moveTo(60 + sx, 720); ctx.lineTo(300 + sx, peak); ctx.lineTo(520 + sx, 720); ctx.closePath(); }, th.wood);
  blob(ctx, th, () => { ctx.beginPath(); ctx.moveTo(240 + sx, peak + 90); ctx.lineTo(300 + sx, peak); ctx.lineTo(360 + sx, peak + 90); ctx.closePath(); }, th.white, 0.6);
  person(ctx, th, 590, 760, 0.9);
  // Shovel swings on each tap.
  const a = -0.6 + s.shake * 1.1;
  line(ctx, th, [560, 680, 560 - Math.cos(a) * 120, 680 - Math.sin(a) * 120], 10, th.woodDark);
  blob(ctx, th, () => ellipse(ctx, 560 - Math.cos(a) * 130, 680 - Math.sin(a) * 130, 26, 18, a), th.fur);
  // Basket of rocks.
  blob(ctx, th, () => rr(ctx, 600, 780, 90, 60, 14), th.hay);
  for (let i = 0; i < Math.min(6, s.dug); i++) blob(ctx, th, () => circle(ctx, 616 + (i % 3) * 28, 780 - Math.floor(i / 3) * 18, 14), th.fur, 0.5);
  // Progress pips.
  for (let i = 0; i < s.need; i++) { ctx.fillStyle = i < s.dug ? th.ok : th.panel; circle(ctx, 360 - (s.need - 1) * 14 + i * 28, 70, 10); ctx.fill(); }
};

const boatmark: Draw = (ctx, th, s: BoatMarkState) => {
  ctx.fillStyle = th.sky; ctx.fillRect(0, 0, STAGE_W, WATER_Y);
  ctx.fillStyle = th.water; ctx.fillRect(0, WATER_Y, STAGE_W, STAGE_H - WATER_Y);
  for (let i = 0; i < 6; i++) { ctx.strokeStyle = th.white; ctx.globalAlpha = 0.35; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc((i * 140 + s.t * 30) % 800 - 40, WATER_Y + 120 + (i % 3) * 140, 40, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.globalAlpha = 1; }
  // The sword sinks where it fell, with rings that fade.
  const sinkP = Math.min(1, s.t / s.sinkT);
  if (sinkP < 1) {
    const y = BOAT_Y + sinkP * 260;
    line(ctx, th, [s.swordX, y - 60, s.swordX, y + 60], 8, th.fur);
    line(ctx, th, [s.swordX - 22, y - 40, s.swordX + 22, y - 40], 8, th.warn);
  }
  const ringA = Math.max(0, 1 - Math.max(0, s.t - s.sinkT) / 1.2);
  if (ringA > 0) { ctx.globalAlpha = ringA; ctx.strokeStyle = th.white; ctx.lineWidth = 5; for (let r = 0; r < 3; r++) { ellipse(ctx, s.swordX, WATER_Y + 40, 30 + r * 26 + (1 - ringA) * 30, 10 + r * 8); ctx.stroke(); } ctx.globalAlpha = 1; }
  // Boat with the scratched mark on its side.
  const bx = s.boatX;
  blob(ctx, th, () => { ctx.beginPath(); ctx.moveTo(bx - 140, BOAT_Y - 30); ctx.lineTo(bx + 140, BOAT_Y - 30); ctx.lineTo(bx + 100, BOAT_Y + 30); ctx.lineTo(bx - 100, BOAT_Y + 30); ctx.closePath(); }, th.wood);
  line(ctx, th, [bx + s.markOffset - 14, BOAT_Y - 18, bx + s.markOffset + 14, BOAT_Y + 14], 6, th.bad);
  line(ctx, th, [bx + s.markOffset + 14, BOAT_Y - 18, bx + s.markOffset - 14, BOAT_Y + 14], 6, th.bad);
  person(ctx, th, bx - 50, BOAT_Y - 30, 0.8);
  if (s.picked !== null) { ctx.strokeStyle = th.line; ctx.lineWidth = 5; circle(ctx, s.picked, WATER_Y + 160, 40); ctx.stroke(); }
};

const yu: Draw = (ctx, th, s: YuState) => {
  ctx.fillStyle = th.panelAlt; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.fillStyle = th.wood; ctx.fillRect(0, 720, STAGE_W, 180);
  // Conductor: baton up means play.
  person(ctx, th, 360, 330, 0.9);
  const up = s.band;
  line(ctx, th, [390, 260, up ? 460 : 470, up ? 150 : 300], 8, th.line);
  blob(ctx, th, () => circle(ctx, up ? 460 : 470, up ? 150 : 300, 10), th.warn, 0.6);
  // Three players with 竽 pipes; the middle one is you.
  [160, 360, 560].forEach((x, i) => {
    const me = i === 1;
    person(ctx, th, x, 760, 0.9);
    const blowing = me ? s.holding : s.band;
    for (let k = 0; k < 5; k++) line(ctx, th, [x + 30 + k * 10, 660, x + 30 + k * 10, 560 - k * 8], 8, th.hay);
    blob(ctx, th, () => ellipse(ctx, x + 50, 670, 34, 20), th.woodDark, 0.6);
    if (blowing) blob(ctx, th, () => circle(ctx, x + 22, 655, 14), th.pink, 0.5);
    if (me) { ctx.fillStyle = th.brand; ctx.font = '900 34px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('▼', x, 590); }
    if (blowing && !me) for (let n = 0; n < 2; n++) { ctx.fillStyle = th.line; ctx.font = '700 40px sans-serif'; ctx.fillText('♪', x + 70 + n * 30, 520 - ((s.t * 120 + n * 40 + i * 30) % 80)); }
  });
};

const fox: Draw = (ctx, th, s: FoxState) => {
  sky(ctx, th, FOX_Y + 60);
  // Small animals flee when the fox leads the tiger.
  const z = zone(s);
  ctx.globalAlpha = 0.18; blob(ctx, th, () => ellipse(ctx, z.x, z.y + 30, 85, 30), th.ok, 0.5); ctx.globalAlpha = 1;
  // Tiger.
  const d = s.face >= 0 ? 1 : -1;
  blob(ctx, th, () => ellipse(ctx, s.tx, FOX_Y, 110, 56), th.fire);
  for (let k = -2; k <= 2; k++) line(ctx, th, [s.tx + k * 34, FOX_Y - 50, s.tx + k * 34 + 8, FOX_Y - 10], 8, th.line);
  blob(ctx, th, () => circle(ctx, s.tx + d * 100, FOX_Y - 30, 48), th.fire);
  eye(ctx, th, s.tx + d * 118, FOX_Y - 42, 7);
  line(ctx, th, [s.tx - d * 110, FOX_Y - 10, s.tx - d * 160, FOX_Y - 70], 12, th.fire);
  for (const lx of [-70, -30, 30, 70]) line(ctx, th, [s.tx + lx, FOX_Y + 40, s.tx + lx, FOX_Y + 80], 16, th.fire);
  // Fox, small and proud, nose in the air.
  const fd = s.fox.x >= s.tx ? 1 : -1;
  blob(ctx, th, () => ellipse(ctx, s.fox.x, s.fox.y + 10, 46, 26), th.hay);
  blob(ctx, th, () => { ctx.beginPath(); ctx.moveTo(s.fox.x + fd * 30, s.fox.y - 30); ctx.lineTo(s.fox.x + fd * 80, s.fox.y - 34); ctx.lineTo(s.fox.x + fd * 34, s.fox.y + 4); ctx.closePath(); }, th.hay);
  blob(ctx, th, () => { ctx.beginPath(); ctx.moveTo(s.fox.x + fd * 22, s.fox.y - 30); ctx.lineTo(s.fox.x + fd * 30, s.fox.y - 66); ctx.lineTo(s.fox.x + fd * 44, s.fox.y - 34); ctx.closePath(); }, th.hay, 0.6);
  blob(ctx, th, () => ellipse(ctx, s.fox.x - fd * 56, s.fox.y, 30, 14, -fd * 0.5), th.white, 0.6);
  eye(ctx, th, s.fox.x + fd * 46, s.fox.y - 26, 5);
  if (s.outT > 0) { ctx.fillStyle = th.bad; ctx.font = '900 54px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('!', s.fox.x, s.fox.y - 90); }
};

const pots: Draw = (ctx, th, s: PotsState) => {
  sky(ctx, th, 640);
  ctx.fillStyle = th.water; ctx.fillRect(0, 640, STAGE_W, STAGE_H - 640);
  for (const p of s.pots) {
    const b = p.broken;
    ctx.save(); ctx.translate(p.x, p.y + (p.boat ? b * 60 : 0)); ctx.rotate(p.boat ? b * 0.5 : 0); ctx.globalAlpha = p.boat ? 1 - b * 0.6 : 1;
    if (p.boat) {
      blob(ctx, th, () => { ctx.beginPath(); ctx.moveTo(-90, -24); ctx.lineTo(90, -24); ctx.lineTo(62, 24); ctx.lineTo(-62, 24); ctx.closePath(); }, th.wood);
    } else if (b === 0) {
      blob(ctx, th, () => { ctx.beginPath(); ctx.ellipse(0, 10, 54, 46, 0, 0, Math.PI * 2); }, th.woodDark);
      blob(ctx, th, () => ellipse(ctx, 0, -30, 40, 12), th.wood, 0.6);
    } else {
      for (let k = 0; k < 4; k++) { const a = k * 1.6; blob(ctx, th, () => { ctx.beginPath(); ctx.moveTo(Math.cos(a) * b * 60, Math.sin(a) * b * 40); ctx.lineTo(Math.cos(a) * b * 60 + 26, Math.sin(a) * b * 40 + 10); ctx.lineTo(Math.cos(a) * b * 60 + 6, Math.sin(a) * b * 40 + 30); ctx.closePath(); }, th.woodDark, 0.5); }
    }
    ctx.restore(); ctx.globalAlpha = 1;
  }
};

const elephant: Draw = (ctx, th, s: ElephantState) => {
  ctx.fillStyle = th.dark; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // A faint silhouette so the search is fair; felt cells light up. One path per layer so overlaps don't stack.
  const layer = (felt: boolean) => {
    ctx.beginPath();
    for (let i = 0; i < s.cells.length; i++) {
      if (!s.cells[i] || (felt && !s.felt[i])) continue;
      const x = s.x0 + (i % EL_W) * CELL + CELL / 2, y = s.y0 + Math.floor(i / EL_W) * CELL + CELL / 2;
      ctx.moveTo(x + CELL * 0.78, y); ctx.arc(x, y, CELL * 0.78, 0, Math.PI * 2);
    }
  };
  layer(false); ctx.fillStyle = th.white; ctx.globalAlpha = 0.09; ctx.fill('nonzero');
  ctx.globalAlpha = 1; layer(true); ctx.fillStyle = th.fur; ctx.fill('nonzero');
  ctx.globalAlpha = 1;
  // Trunk and eye appear once the head is felt.
  const headFelt = s.felt[EL_W * 2 + 10];
  if (headFelt) {
    line(ctx, th, [s.x0 + 11.6 * CELL, s.y0 + 3.5 * CELL, s.x0 + 12.2 * CELL, s.y0 + 6 * CELL, s.x0 + 11.6 * CELL, s.y0 + 7.4 * CELL], 22, th.fur);
    eye(ctx, th, s.x0 + 10.6 * CELL, s.y0 + 2 * CELL, 7);
  }
  if (s.hand) {
    const g = ctx.createRadialGradient(s.hand.x, s.hand.y, 10, s.hand.x, s.hand.y, 90);
    g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(s.hand.x - 90, s.hand.y - 90, 180, 180);
    blob(ctx, th, () => ellipse(ctx, s.hand!.x, s.hand!.y, 26, 34), th.hayLight, 0.6);
  }
  const total = s.cells.filter(Boolean).length, felt = s.felt.filter(Boolean).length;
  ctx.fillStyle = th.panel; rr(ctx, 160, 60, 400, 22, 11); ctx.fill();
  ctx.fillStyle = th.ok; rr(ctx, 160, 60, 400 * Math.min(1, felt / total / s.need), 22, 11); ctx.fill();
};

const charcoal: Draw = (ctx, th, s: CharcoalState) => {
  ctx.fillStyle = th.sky; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.fillStyle = th.white; ctx.fillRect(0, 520, STAGE_W, STAGE_H - 520);
  for (const f of s.flakes) { ctx.fillStyle = th.white; circle(ctx, f.x, f.y, 6); ctx.fill(); }
  // Shivering person.
  const shiver = Math.sin(s.t * 50) * 4;
  person(ctx, th, s.who.x + shiver, s.who.y + 120, 0.9);
  blob(ctx, th, () => rr(ctx, s.who.x - 40 + shiver, s.who.y + 50, 80, 14, 7), th.bad, 0.5);
  ctx.fillStyle = th.inkSoft; ctx.font = '700 32px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('❄', s.who.x + 60, s.who.y - 10);
  // Basket of glowing charcoal.
  const c = s.coal;
  blob(ctx, th, () => rr(ctx, c.x - 54, c.y - 20, 108, 56, 14), th.woodDark);
  for (let k = 0; k < 4; k++) blob(ctx, th, () => circle(ctx, c.x - 30 + k * 20, c.y - 22 + (k % 2) * 6, 14), k % 2 ? th.fire : th.dark, 0.5);
  if (!s.held) { ctx.globalAlpha = 0.5 + Math.sin(s.t * 8) * 0.3; ctx.strokeStyle = th.brand; ctx.lineWidth = 5; circle(ctx, COAL_HOME.x, COAL_HOME.y, 80); ctx.stroke(); ctx.globalAlpha = 1; }
};

const snipe: Draw = (ctx, th, s: SnipeState) => {
  sky(ctx, th, 520);
  ctx.fillStyle = th.hayLight; ctx.fillRect(0, 520, STAGE_W, STAGE_H - 520);
  const L = locked(s);
  const a = s.at;
  // Clam.
  const open = L ? 0.15 : 0.5 + Math.sin(s.t * 3) * 0.2;
  blob(ctx, th, () => { ctx.beginPath(); ctx.ellipse(a.x + 70, a.y + 20, 60, 30, 0, 0, Math.PI); }, th.fur);
  blob(ctx, th, () => { ctx.beginPath(); ctx.ellipse(a.x + 70, a.y + 20, 60, 30, -open, Math.PI, Math.PI * 2); }, th.fur);
  // Snipe: walks in, then its beak is caught.
  const sx = L ? a.x - 60 : a.x - 60 - Math.max(0, s.lockStart - s.t) * 120;
  const tug = L ? Math.sin(s.t * 30) * 8 : 0;
  blob(ctx, th, () => ellipse(ctx, sx + tug, a.y - 30, 48, 30), th.wood);
  blob(ctx, th, () => circle(ctx, sx + 40 + tug, a.y - 60, 22), th.wood);
  line(ctx, th, [sx + 58 + tug, a.y - 58, a.x + 40, a.y + 10], 6, th.warn);
  for (const lx of [-14, 14]) line(ctx, th, [sx + lx + tug, a.y, sx + lx + tug, a.y + 50], 5, th.woodDark);
  eye(ctx, th, sx + 46 + tug, a.y - 66, 4);
  if (L) { ctx.fillStyle = th.bad; ctx.font = '900 46px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('!!', a.x, a.y - 120); }
  // Fisherman waiting with a net at the edge.
  person(ctx, th, 620, 480, 0.8);
  line(ctx, th, [600, 420, 520, 330], 8, th.woodDark);
  ctx.strokeStyle = th.line; ctx.lineWidth = 3; circle(ctx, 505, 310, 34); ctx.stroke();
  if (s.scared) { ctx.fillStyle = th.inkSoft; ctx.font = '700 40px sans-serif'; ctx.fillText('~ ~', a.x, a.y - 120); }
};

export const MICRO_ART: Record<string, Draw> = { needle, twobirds, drip, rain, snakelegs, stump, bell, barn, frog, egg, crane, fire, beans, thinice, sleepsnake, gold, cow, dragon, sprout, pierce, horse, muddyfish, fishwater, pie, mountain, boatmark, yu, fox, pots, elephant, charcoal, snipe };
