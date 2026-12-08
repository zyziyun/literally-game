// Canvas helpers shared by every screen. Only the CanvasRenderingContext2D API, so it runs on web, wx and tt.
import type { Theme } from '../core/tokens';

export type Ctx = CanvasRenderingContext2D;

export function rr(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  const k = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + k, y);
  ctx.arcTo(x + w, y, x + w, y + h, k);
  ctx.arcTo(x + w, y + h, x, y + h, k);
  ctx.arcTo(x, y + h, x, y, k);
  ctx.arcTo(x, y, x + w, y, k);
  ctx.closePath();
}

/** Fill a path in the theme's art style: sticker gets a hard drop shadow, chalk gets a light outline. */
export function blob(ctx: Ctx, th: Theme, path: () => void, fill: string, lineScale = 1) {
  if (th.shadow) {
    ctx.save();
    ctx.translate(th.shadow * 0.6 * lineScale, th.shadow * 0.6 * lineScale);
    path();
    ctx.fillStyle = th.line;
    ctx.fill();
    ctx.restore();
  }
  path();
  ctx.fillStyle = fill;
  ctx.fill();
  if (th.outline > 0) {
    ctx.lineWidth = th.outline * lineScale;
    ctx.strokeStyle = th.line;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

export function circle(ctx: Ctx, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2);
}

export function ellipse(ctx: Ctx, x: number, y: number, rx: number, ry: number, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
}

export function line(ctx: Ctx, th: Theme, pts: number[], w: number, color = th.line) {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.lineWidth = w;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

export function font(th: Theme, px: number, head = false, weight?: number) {
  return `${weight ?? (head ? th.headWeight : 600)} ${Math.round(px)}px ${head ? th.head : th.font}`;
}

/** Wrap text to a width. CJK breaks per character, other scripts per word. */
const wrapCache = new Map<string, string[]>();
export function wrap(ctx: Ctx, text: string, maxW: number): string[] {
  const key = ctx.font + '|' + Math.round(maxW) + '|' + text;
  const hit = wrapCache.get(key);
  if (hit) return hit;
  const out = wrapRaw(ctx, text, maxW);
  if (wrapCache.size > 4000) wrapCache.clear();
  wrapCache.set(key, out);
  return out;
}

function wrapRaw(ctx: Ctx, text: string, maxW: number): string[] {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    const cjk = /[　-鿿＀-￯]/.test(para);
    const tokens = cjk ? Array.from(para) : para.split(/(\s+)/);
    let cur = '';
    for (const tk of tokens) {
      const next = cur + tk;
      if (ctx.measureText(next).width > maxW && cur.trim()) {
        out.push(cur.trimEnd());
        cur = tk.trimStart();
      } else cur = next;
    }
    out.push(cur.trimEnd());
  }
  return out;
}

/** Draw wrapped text; returns the height used. Shrinks the font until it fits maxLines. */
export function textBlock(
  ctx: Ctx, th: Theme, text: string, x: number, y: number, maxW: number,
  o: { size: number; min?: number; head?: boolean; weight?: number; color?: string; align?: CanvasTextAlign; maxLines?: number; lh?: number },
): number {
  const lkey = `${text}|${Math.round(maxW)}|${o.size}|${o.min}|${o.head}|${o.weight}|${o.maxLines}|${o.align}|${th.font}`;
  const cached = layoutCache.get(lkey);
  if (cached) return paint(ctx, th, cached.lines, cached.size, x, y, o);
  let size = o.size;
  let lines: string[] = [];
  const min = o.min ?? o.size * 0.7;
  for (;;) {
    ctx.font = font(th, size, o.head, o.weight);
    lines = wrap(ctx, text, maxW);
    if (!o.maxLines || lines.length <= o.maxLines || size <= min) break;
    size -= 1;
  }
  // Balance short headings so a single word is never left alone on the last line.
  if ((o.head || o.align === 'center') && lines.length >= 2 && lines.length <= 3) {
    let lo = maxW * 0.45, hi = maxW;
    for (let k = 0; k < 12; k++) {
      const mid = (lo + hi) / 2;
      if (wrap(ctx, text, mid).length === lines.length) hi = mid; else lo = mid;
    }
    lines = wrap(ctx, text, hi);
  }
  if (layoutCache.size > 3000) layoutCache.clear();
  layoutCache.set(lkey, { lines, size });
  return paint(ctx, th, lines, size, x, y, o);
}

const layoutCache = new Map<string, { lines: string[]; size: number }>();
function paint(ctx: Ctx, th: Theme, lines: string[], size: number, x: number, y: number, o: { head?: boolean; weight?: number; color?: string; align?: CanvasTextAlign; lh?: number }) {
  ctx.font = font(th, size, o.head, o.weight);
  const lh = size * (o.lh ?? 1.3);
  ctx.fillStyle = o.color ?? th.ink;
  ctx.textAlign = o.align ?? 'left';
  ctx.textBaseline = 'top';
  lines.forEach((ln, i) => ctx.fillText(ln, x, y + i * lh));
  return lines.length * lh;
}

export type Rect = { x: number; y: number; w: number; h: number };
export const inside = (r: Rect, px: number, py: number) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
