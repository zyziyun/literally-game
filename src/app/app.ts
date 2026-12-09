// Platform-neutral game shell: screens, layout, input routing and saving.
// It talks to the outside world only through the Platform interface.
import type { Platform, PointerEvt } from '../platform/types';
import { CONFIG } from '../config';
import { LOCALES, STAGE_W, STAGE_H, emptyInput, type Locale, type MicroInput, type Pt } from '../core/types';
import { MESSAGES, LOCALE_NAMES, pickLocale, type Msg } from '../core/i18n';
import { IDIOMS, IDIOM_BY_ID } from '../core/idioms';
import { MICROS, MICRO_IDS, dailyPool } from '../core/micros';
import { makeRng, dayKey, dayNumber, hashString } from '../core/rng';
import { newRun, tick, dailyOrder, endlessOrder, dailyModifier, score, canRevive, revive, currentId, DAILY_LENGTH, BONUS_LENGTH, START_LIVES, type RunState } from '../core/run';
import { grid } from '../core/share';
import { parseProgress, streak, STORAGE_KEY, type Progress } from '../core/progress';
import type { Theme } from '../core/tokens';
import { MICRO_ART } from '../render/micros';
import { blob, font, inside, rr, textBlock, wrap, type Ctx, type Rect } from '../render/draw';
import { play as sfx } from '../render/sfx';

type Screen = 'menu' | 'play' | 'over' | 'album' | 'detail' | 'howto';
type Btn = { r: Rect; id: string; label: string; act: () => void };

export type AppOptions = { theme: Theme };

export function startApp(P: Platform, opts: AppOptions) {
  const th = opts.theme;
  const ctx: Ctx = P.ctx;
  let progress: Progress = parseProgress(P.load(STORAGE_KEY));
  const q = P.launchQuery();
  let loc: Locale = pickLocale(P.localeHint(), progress.locale ?? null, typeof navigator !== 'undefined' ? navigator.languages ?? [] : []);
  let M: Msg = MESSAGES[loc];
  P.setLocale(loc);

  let screen: Screen = 'menu';
  let run: RunState | null = null;
  let langOpen = false;
  let detailId = IDIOMS[0].id;
  let albumScroll = 0;
  let toast: { text: string; t: number } | null = null;
  let flash = 0;
  let reviving = false;
  let challenge: { seed: number; score: number } | null = null;
  if (q.mode === 'endless' && q.seed && /^\d+$/.test(q.seed)) challenge = { seed: Number(q.seed), score: Math.min(999, Number(q.score) || 0) };
  const friendDaily = q.mode === 'daily' && /^\d+$/.test(q.score || '') && (!q.day || q.day === dayKey(Date.now())) ? Math.min(DAILY_LENGTH, Number(q.score)) : null;

  let btns: Btn[] = [];
  let focus = -1;
  let pressed: Btn | null = null;
  let pressPos: Pt | null = null;
  let dragLast: Pt | null = null;
  let stageRect: Rect & { k: number } = { x: 0, y: 0, w: STAGE_W, h: STAGE_H, k: 1 };
  let input: MicroInput = emptyInput();
  let held = false;
  let lastStagePos: Pt | null = null;

  const today = () => dayKey(Date.now());
  const save = () => P.save(STORAGE_KEY, JSON.stringify(progress));
  const say = (text: string) => { toast = { text, t: 2.4 }; P.announce(text); };

  function setLocale(l: Locale) {
    loc = l;
    M = MESSAGES[l];
    progress.locale = l;
    save();
    P.setLocale(l);
    P.track('locale', { locale: l });
    announceScreen();
  }

  function announceScreen() {
    if (screen === 'menu') P.announce(`${M.title}. ${M.tagline}`);
    if (screen === 'over' && run) P.announce(`${run.mode === 'daily' ? M.overDaily : M.overEndless}. ${score(run)} ${M.cleared}.`);
  }

  function go(s: Screen) {
    screen = s;
    langOpen = false;
    focus = -1;
    P.setBannerVisible(s === 'over');
    announceScreen();
  }

  function startDaily() {
    const key = today();
    if (progress.daily[key]) { run = null; go('over'); return; }
    run = newRun('daily', dailyOrder(dailyPool(key), key), hashString('daily:' + key), dailyModifier(key));
    P.track('start', { mode: 'daily' });
    go('play');
  }

  function startEndless(seed?: number) {
    const s = seed ?? (Math.floor(Math.random() * 1e9) >>> 0);
    run = newRun('endless', endlessOrder(MICRO_IDS, s), s);
    P.track('start', { mode: 'endless' });
    go('play');
  }

  async function startBonus() {
    if (reviving) return;
    reviving = true;
    const ok = await P.showRewarded();
    reviving = false;
    P.track('bonus', { ok: ok ? 1 : 0 });
    if (!ok) return;
    const s = Math.floor(Math.random() * 1e9) >>> 0;
    run = newRun('bonus', endlessOrder(MICRO_IDS, s).slice(0, BONUS_LENGTH), s);
    go('play');
  }

  async function peek(id: string) {
    if (reviving) return;
    reviving = true;
    const ok = await P.showRewarded();
    reviving = false;
    P.track('peek', { ok: ok ? 1 : 0 });
    if (ok && !progress.seen.includes(id)) { progress.seen.push(id); save(); }
  }

  function finishRun(r: RunState) {
    for (const p of r.played) if (!progress.seen.includes(p.id)) progress.seen.push(p.id);
    if (r.mode === 'daily') progress.daily[today()] = { score: score(r), grid: grid(r.played, r.order.length) };
    else if (r.mode === 'endless') progress.bestEndless = Math.max(progress.bestEndless, score(r));
    save();
    P.track('finish', { mode: r.mode, score: score(r) });
  }

  const colon = () => (loc === 'fr' ? '\u00a0: ' : loc === 'zh' ? '：' : ': ');

  async function doShare() {
    const key = today();
    let text: string;
    let url = `${CONFIG.siteUrl}/${loc}/`;
    if (run && run.mode === 'endless') {
      text = M.shareEndless(score(run));
      url += `?mode=endless&seed=${run.seed}&score=${score(run)}`;
    } else {
      const d = progress.daily[key];
      text = M.shareText(d ? d.score : 0, DAILY_LENGTH, dayNumber(key), d ? d.grid : '');
      url += `?mode=daily&day=${key}&score=${d ? d.score : 0}`;
    }
    const res = await P.share({ title: M.title, text, url });
    P.track('share', { result: res });
    if (res === 'copied') say(M.copied);
    else if (res === 'shared') say(M.shared);
  }

  async function doRevive() {
    if (!run || !canRevive(run) || reviving) return;
    reviving = true;
    const ok = await P.showRewarded();
    reviving = false;
    P.track('revive', { ok: ok ? 1 : 0 });
    if (ok && run) { revive(run); go('play'); }
  }

  // ---------- input ----------
  P.onPointer((e: PointerEvt) => {
    const playing = screen === 'play' && run && !langOpen;
    if (e.kind === 'down') P.audio();
    if (playing) {
      const rawX = (e.x - stageRect.x) / stageRect.k;
      const rawY = (e.y - stageRect.y) / stageRect.k;
      const sp = { x: run!.mod === 'mirror' ? STAGE_W - rawX : rawX, y: run!.mod === 'flip' ? STAGE_H - rawY : rawY };
      if (e.kind === 'down') {
        const b = hit(e.x, e.y);
        if (b) { pressed = b; return; }
        held = true;
        input.taps.push(sp);
        input.pos = sp;
        lastStagePos = sp;
        if (run!.phase === 'play') sfx(P.audio(), currentId(run!) === 'cow' ? '' : 'tap', !!progress.muted);
      } else if (e.kind === 'move' && held) {
        if (lastStagePos) { input.drag.x += sp.x - lastStagePos.x; input.drag.y += sp.y - lastStagePos.y; }
        input.pos = sp;
        lastStagePos = sp;
      } else if (e.kind === 'up') {
        if (pressed) { const b = hit(e.x, e.y); if (b && b.id === pressed.id) b.act(); pressed = null; return; }
        held = false;
        input.releases.push(sp);
        input.pos = sp;
        lastStagePos = null;
      }
      return;
    }
    if (e.kind === 'down') {
      pressed = hit(e.x, e.y);
      pressPos = { x: e.x, y: e.y };
      dragLast = { x: e.x, y: e.y };
    } else if (e.kind === 'move' && dragLast) {
      if (screen === 'album' && !langOpen) albumScroll = Math.max(0, albumScroll - (e.y - dragLast.y));
      dragLast = { x: e.x, y: e.y };
    } else if (e.kind === 'up') {
      const b = hit(e.x, e.y);
      const moved = pressPos ? Math.hypot(e.x - pressPos.x, e.y - pressPos.y) : 0;
      if (b && pressed && b.id === pressed.id && moved < 14) { sfx(P.audio(), 'tap', !!progress.muted); b.act(); }
      pressed = null;
      dragLast = null;
    }
  });

  P.onKey((k) => {
    if (k === 'Tab' || k === 'ArrowDown' || k === 'ArrowRight') { focus = btns.length ? (focus + 1) % btns.length : -1; return; }
    if (k === 'ArrowUp' || k === 'ArrowLeft') { focus = btns.length ? (focus - 1 + btns.length) % btns.length : -1; return; }
    if ((k === 'Enter' || k === 'Space') && focus >= 0 && btns[focus]) { btns[focus].act(); return; }
    if (k === 'Escape') { if (langOpen) langOpen = false; else if (screen !== 'menu' && screen !== 'play') go(screen === 'detail' ? 'album' : 'menu'); }
  });

  function hit(x: number, y: number): Btn | null {
    for (let i = btns.length - 1; i >= 0; i--) if (inside(btns[i].r, x, y)) return btns[i];
    return null;
  }

  // ---------- drawing helpers ----------
  function button(r: Rect, label: string, id: string, act: () => void, kind: 'primary' | 'secondary' | 'ghost' = 'primary', size = 0) {
    const idx = btns.length;
    btns.push({ r, id, label, act });
    const isDown = pressed?.id === id;
    const y = r.y + (isDown ? 3 : 0);
    const fill = kind === 'primary' ? th.brand : kind === 'secondary' ? th.panel : 'rgba(0,0,0,0)';
    if (kind !== 'ghost') blob(ctx, th, () => rr(ctx, r.x, y, r.w, r.h, th.radius), fill, 0.8);
    if (focus === idx) { ctx.strokeStyle = th.warn; ctx.lineWidth = 4; rr(ctx, r.x - 6, y - 6, r.w + 12, r.h + 12, th.radius + 6); ctx.stroke(); }
    let fs = size || Math.min(26, Math.max(19, r.h * 0.36));
    ctx.font = font(th, fs, false, 800);
    while (fs > 17 && ctx.measureText(label).width > r.w - 24) { fs -= 1; ctx.font = font(th, fs, false, 800); }
    ctx.fillStyle = kind === 'primary' ? th.brandInk : th.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let text = label;
    while (ctx.measureText(text).width > r.w - 24 && text.length > 3) text = text.slice(0, -2) + '…';
    ctx.fillText(text, r.x + r.w / 2, y + r.h / 2 + 1);
  }

  function heart(x: number, y: number, s: number, full: boolean) {
    blob(ctx, th, () => {
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.35);
      ctx.bezierCurveTo(x - s * 0.9, y - s * 0.35, x - s * 0.35, y - s * 0.95, x, y - s * 0.4);
      ctx.bezierCurveTo(x + s * 0.35, y - s * 0.95, x + s * 0.9, y - s * 0.35, x, y + s * 0.35);
      ctx.closePath();
    }, full ? th.bad : th.fur, 0.6);
  }

  function langChip(w: number, top: number) {
    const r = { x: w - 20 - 120, y: top, w: 120, h: 52 };
    button(r, `${loc.toUpperCase()} ▾`, 'lang', () => { langOpen = true; focus = -1; }, 'secondary', 20);
  }

  function muteChip(x: number, top: number) {
    button({ x, y: top, w: 64, h: 52 }, progress.muted ? '🔇' : '🔊', 'mute', () => { progress.muted = !progress.muted; save(); }, 'secondary', 22);
  }

  function drawLangSheet(w: number, h: number) {
    ctx.fillStyle = th.dark; ctx.globalAlpha = 0.55; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1;
    btns = [];
    const cw = Math.min(460, w - 40), ch = 110 + LOCALES.length * 80;
    const x = (w - cw) / 2, y = (h - ch) / 2;
    blob(ctx, th, () => rr(ctx, x, y, cw, ch, th.radius), th.panel);
    textBlock(ctx, th, M.language, x + cw / 2, y + 28, cw - 40, { size: 26, head: true, align: 'center' });
    btns.push({ r: { x: 0, y: 0, w, h }, id: 'scrim', label: '', act: () => { langOpen = false; } });
    LOCALES.forEach((l, i) => {
      button({ x: x + 24, y: y + 86 + i * 80, w: cw - 48, h: 64 }, (l === loc ? '✓ ' : '') + LOCALE_NAMES[l], 'l-' + l, () => { setLocale(l); langOpen = false; }, l === loc ? 'primary' : 'secondary', 22);
    });
  }

  // ---------- screens ----------
  let cuePreview: { key: string; st: ReturnType<(typeof MICROS)[string]['init']> } | null = null;
  let menuStackH = 700, heroStackH = 560, btnStackH = 300;
  function drawMenu(w: number, h: number) {
    const wide = w >= 900 && w / h > 1.05;
    const key = today();
    const doneToday = progress.daily[key];

    const heroW = wide ? Math.min(620, w * 0.48) : Math.min(560, w - 40);
    const heroX = wide ? Math.max(40, w * 0.06) : (w - heroW) / 2;
    // Narrow screens: center the stack vertically using last frame's measured height.
    const y0 = wide ? Math.max(100, (h - heroStackH) / 2) : Math.max(96, Math.min(h * 0.22, (h - menuStackH) / 2));
    let y = y0;
    // Title in the brand color with a hard shadow, sized to the column.
    let titleSize = wide ? 84 : 56;
    ctx.font = font(th, titleSize, true);
    const fitW = heroW - th.shadow - 4;
    const tw0 = ctx.measureText(M.title).width;
    if (tw0 > fitW) { titleSize = Math.floor(titleSize * fitW / tw0); ctx.font = font(th, titleSize, true); }
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    if (th.shadow) { ctx.fillStyle = th.line; ctx.fillText(M.title, heroX + th.shadow * 0.6, y + th.shadow * 0.6); }
    ctx.fillStyle = th.brand;
    ctx.fillText(M.title, heroX, y);
    y += titleSize * 1.25;
    y += textBlock(ctx, th, M.tagline, heroX, y, heroW, { size: wide ? 26 : 20, color: th.inkSoft, maxLines: 3 }) + 20;

    // Today's teaser card: one idiom cycling through the four languages.
    const teaserId = dailyOrder(dailyPool(key), key)[0];
    const idiom = IDIOM_BY_ID[teaserId];
    const cardH = wide ? 300 : 200;
    const cardW = heroW;
    const cardY = wide ? y + 10 : y;
    blob(ctx, th, () => rr(ctx, heroX, cardY, cardW, cardH, th.radius), th.panelAlt);
    const thumbS = Math.min(cardH - 36, Math.round(cardW * (wide ? 0.42 : 0.34)));
    drawThumb(teaserId, heroX + 18, cardY + 18, thumbS);
    const tx = heroX + thumbS + 36, tw = cardW - thumbS - 54;
    const cycle = LOCALES[Math.floor(Date.now() / 1800) % 4];
    const mod = dailyModifier(key);
    const modH = textBlock(ctx, th, mod === 'none' ? M.dailyNo(dayNumber(key)) : `${M.dailyNo(dayNumber(key))} · ${M.mods[mod].split(/[:：]/).pop()!.trim()}`, tx, cardY + 20, tw, { size: wide ? 20 : 17, color: th.inkSoft, weight: 700, maxLines: 2, min: 17 });
    const py = cardY + 20 + modH + (wide ? 14 : 8);
    const ph = textBlock(ctx, th, idiom[cycle].phrase, tx, py, tw, { size: wide ? 32 : 22, head: true, maxLines: wide ? 3 : 2, min: 17 });
    if (cycle !== 'zh') textBlock(ctx, th, idiom.chengyu, tx, py + ph + 6, tw, { size: wide ? 30 : 20, head: true, color: th.brand, maxLines: 1, min: 17 });
    btns.push({ r: { x: heroX, y: cardY, w: cardW, h: cardH }, id: 'teaser', label: M.daily, act: startDaily });
    textBlock(ctx, th, LOCALE_NAMES[cycle], tx, cardY + cardH - (wide ? 44 : 36), tw, { size: wide ? 18 : 17, color: th.inkSoft });

    // Actions.
    const bw = wide ? Math.min(460, w - heroX - heroW - 120) : heroW;
    const bx = wide ? heroX + heroW + Math.max(60, (w - heroX - heroW - bw) / 2 - 20) : heroX;
    const bh = wide ? 76 : 64;
    if (wide) heroStackH = cardY + cardH - y0;
    let by = wide ? Math.max(100, (h - btnStackH) / 2) : cardY + cardH + 24;
    const by0 = by;
    const gap = wide ? 20 : 14;
    if (friendDaily !== null && !doneToday) {
      by += textBlock(ctx, th, `⚔ ${M.friendDaily(friendDaily)}`, bx, by, bw, { size: 20, color: th.badInk, weight: 800, maxLines: 2 }) + 10;
    }
    if (challenge) {
      by += textBlock(ctx, th, `⚔ ${M.friendEndless(challenge.score)}`, bx, by, bw, { size: 20, color: th.badInk, weight: 800, maxLines: 2 }) + 10;
      button({ x: bx, y: by, w: bw, h: bh }, `${M.play} ⚔ ${challenge.score}`, 'challenge', () => { const c = challenge!; challenge = null; startEndless(c.seed); });
      by += bh + gap;
    }
    button({ x: bx, y: by, w: bw, h: bh }, doneToday ? `${M.dailyDone} ${doneToday.score}/${DAILY_LENGTH}` : `${M.daily} · ${M.dailyNo(dayNumber(key))}`, 'daily', startDaily, challenge ? 'secondary' : 'primary');
    by += bh + gap;
    button({ x: bx, y: by, w: bw, h: bh }, `${M.endless}${progress.bestEndless ? ` · ${M.best} ${progress.bestEndless}` : ''}`, 'endless', () => startEndless(), 'secondary');
    by += bh + gap;
    const half = (bw - gap) / 2;
    button({ x: bx, y: by, w: half, h: bh }, `${M.album} ${progress.seen.length}/${IDIOMS.length}`, 'album', () => { albumScroll = 0; go('album'); }, 'secondary', wide ? 22 : 19);
    button({ x: bx + half + gap, y: by, w: half, h: bh }, M.howTo, 'howto', () => go('howto'), 'secondary', wide ? 22 : 19);
    by += bh + gap + 6;
    if (!wide) menuStackH = by + 30 - y0; else btnStackH = by - by0;
    const st = streak(progress, key);
    if (st > 0) textBlock(ctx, th, `🔥 ${M.streak}${colon()}${st}`, bx + bw / 2, by, bw, { size: 20, align: 'center', color: th.inkSoft, weight: 700 });
    // Drawn last so keyboard focus starts on the main actions.
    langChip(w, 20);
    muteChip(w - 20 - 120 - 76, 20);
  }

  function drawThumb(id: string, x: number, y: number, s: number) {
    const spec = MICROS[id];
    const st = spec.init(makeRng(hashString('thumb:' + id)), 0);
    if (id === 'snakelegs') (st as unknown as { drawn: number }).drawn = 1;
    st.t = 1.6;
    ctx.save();
    rr(ctx, x, y, s, s, Math.min(th.radius, 20));
    ctx.clip();
    const k = s / STAGE_H;
    ctx.translate(x + (s - STAGE_W * k) / 2, y);
    ctx.scale(k, k);
    MICRO_ART[id](ctx, th, st, loc);
    ctx.restore();
    if (th.outline) { ctx.strokeStyle = th.line; ctx.lineWidth = th.outline * 0.6; rr(ctx, x, y, s, s, Math.min(th.radius, 20)); ctx.stroke(); }
  }

  function drawPlay(w: number, h: number, dt: number) {
    const r = run!;
    const wide = w >= 900 && w / h > 1.05;
    const top = 16;
    // Top bar: lives, progress, exit.
    const hs = w < 520 ? 28 : 34, hg = w < 520 ? 38 : 46;
    for (let i = 0; i < START_LIVES; i++) heart(30 + i * hg, top + 30, hs, i < r.lives);
    const prog = r.mode === 'daily' ? `${Math.min(r.idx + 1, r.order.length)}/${r.order.length}` : `${M.score} ${score(r)}`;
    const hudL = 30 + (START_LIVES - 1) * hg + hs + 12, hudR = w - 20 - 56 - 12;
    textBlock(ctx, th, prog, (hudL + hudR) / 2, top + 14, hudR - hudL, { size: 24, align: 'center', weight: 800, maxLines: 1, min: 17 });
    button({ x: w - 20 - 56, y: top, w: 56, h: 56 }, '✕', 'exit', () => { run = null; go('menu'); }, 'secondary', 24);

    const idiom = IDIOM_BY_ID[currentId(r)][loc];
    const panelTop = top + 76;
    let area: Rect;
    if (wide) {
      const pw = Math.min(560, w * 0.38);
      const px = 32;
      blob(ctx, th, () => rr(ctx, px, panelTop, pw, h - panelTop - 32, th.radius), th.panel);
      let y = panelTop + 36;
      y += textBlock(ctx, th, idiom.phrase, px + 32, y, pw - 64, { size: loc === 'zh' ? 64 : 40, head: true, maxLines: 4, min: 26 }) + 18;
      y += textBlock(ctx, th, idiom.cue, px + 32, y, pw - 64, { size: 30, color: th.brand, weight: 800, maxLines: 3 }) + 28;
      if (r.phase === 'verdict') {
        const say = sayFor(currentId(r));
        y += textBlock(ctx, th, say.label, px + 32, y, pw - 64, { size: 20, color: th.inkSoft, weight: 700 }) + 6;
        y += textBlock(ctx, th, say.text, px + 32, y, pw - 64, { size: 30, head: true, maxLines: 3 }) + 10;
        y += textBlock(ctx, th, idiom.meaning, px + 32, y, pw - 64, { size: 22, color: th.inkSoft, maxLines: 3 }) + 16;
        if (loc === 'zh') for (const l of ['fr', 'es'] as const) {
          const idl = IDIOM_BY_ID[currentId(r)][l];
          y += textBlock(ctx, th, `${LOCALE_NAMES[l]}  ${idl.say}`, px + 32, y, pw - 64, { size: 20, maxLines: 2, weight: 700 }) + 8;
        }
      } else {
        const zh = IDIOM_BY_ID[currentId(r)];
        if (loc !== 'zh') y += textBlock(ctx, th, zh.chengyu, px + 32, y, pw - 64, { size: 72, head: true, color: th.brand, maxLines: 1 }) + 4;
        textBlock(ctx, th, zh.pinyin, px + 32, y, pw - 64, { size: 24, color: th.inkSoft, weight: 700, maxLines: 2 });
      }
      // Run so far: one dot per round, green cleared, red missed, grey to come.
      const total = r.mode === 'endless' ? Math.max(10, r.played.length + 1) : r.order.length;
      const shown = Math.min(total, 12), first = Math.max(0, r.played.length + 1 - shown);
      const dot = Math.min(36, (pw - 64) / shown - 8);
      for (let i = 0; i < shown; i++) {
        const pl = r.played[first + i];
        const cx = px + 32 + dot / 2 + i * (dot + 8), cy = h - 32 - 150;
        blob(ctx, th, () => { ctx.beginPath(); ctx.arc(cx, cy, dot / 2, 0, Math.PI * 2); }, pl ? (pl.won ? th.ok : th.bad) : first + i === r.idx ? th.brandSoft : th.fur, 0.5);
      }
      if (r.mod !== 'none') textBlock(ctx, th, M.mods[r.mod], px + 32, h - 32 - 104, pw - 64, { size: 20, color: th.badInk, weight: 800, maxLines: 1, min: 17 });
      timerBar(px + 32, h - 32 - 48, pw - 64, 20);
      area = { x: px + pw + 32, y: panelTop, w: w - (px + pw + 32) - 32, h: h - panelTop - 32 };
    } else {
      const hudH = 128;
      blob(ctx, th, () => rr(ctx, 16, panelTop, w - 32, hudH, th.radius), th.panel);
      textBlock(ctx, th, idiom.phrase, w / 2, panelTop + 14, w - 64, { size: loc === 'zh' ? 40 : 26, head: true, align: 'center', maxLines: 2, min: 18 });
      textBlock(ctx, th, idiom.cue, w / 2, panelTop + 82, w - 64, { size: 22, align: 'center', color: th.brand, weight: 800, maxLines: 1, min: 17 });
      timerBar(16, panelTop + hudH + 12, w - 32, 14);
      area = { x: 0, y: panelTop + hudH + 36, w, h: h - (panelTop + hudH + 36) - 12 };
    }

    // Stage, scaled to fit.
    const k = Math.min(area.w / STAGE_W, area.h / STAGE_H);
    const sw = STAGE_W * k, sh = STAGE_H * k;
    stageRect = { x: area.x + (area.w - sw) / 2, y: area.y + (area.h - sh) / 2, w: sw, h: sh, k };
    ctx.save();
    rr(ctx, stageRect.x, stageRect.y, sw, sh, th.radius);
    ctx.clip();
    ctx.translate(stageRect.x, stageRect.y);
    ctx.scale(k, k);
    if (r.mod === 'mirror') { ctx.translate(STAGE_W, 0); ctx.scale(-1, 1); }
    if (r.mod === 'flip') { ctx.translate(0, STAGE_H); ctx.scale(1, -1); }
    if (r.micro && r.phase !== 'cue') MICRO_ART[currentId(r)](ctx, th, r.micro, loc);
    else {
      // Show the coming scene, dimmed, so the cue card sits over the real picture.
      if (!cuePreview || cuePreview.key !== `${r.seed}:${r.idx}`) cuePreview = { key: `${r.seed}:${r.idx}`, st: MICROS[currentId(r)].init(makeRng(hashString(`preview:${r.seed}:${r.idx}`)), r.level) };
      MICRO_ART[currentId(r)](ctx, th, cuePreview.st, loc);
      ctx.fillStyle = th.dark; ctx.globalAlpha = 0.35; ctx.fillRect(0, 0, STAGE_W, STAGE_H); ctx.globalAlpha = 1;
    }
    ctx.restore();
    if (th.outline) { ctx.strokeStyle = th.line; ctx.lineWidth = th.outline; rr(ctx, stageRect.x, stageRect.y, sw, sh, th.radius); ctx.stroke(); }

    // Cue card pops in over the stage.
    if (r.phase === 'cue') {
      const p = Math.min(1, r.phaseT / 0.25);
      const s = 0.85 + 0.15 * (1 - (1 - p) ** 3);
      const cw = Math.min(sw - 40, 600), ch = Math.min(sh - 40, wide ? 360 : 220);
      ctx.save();
      ctx.translate(stageRect.x + sw / 2, stageRect.y + sh / 2);
      ctx.scale(s, s);
      blob(ctx, th, () => rr(ctx, -cw / 2, -ch / 2, cw, ch, th.radius), th.brand);
      let y = -ch / 2 + 30;
      if (r.idx > 0 && r.idx % 4 === 0) { textBlock(ctx, th, `⚡ ${M.speedUp}`, 0, y, cw - 40, { size: 22, align: 'center', color: th.brandInk, weight: 800 }); }
      y += 44;
      if (r.idx === 0 && r.mod !== 'none') textBlock(ctx, th, M.mods[r.mod], 0, y - 44, cw - 40, { size: 22, align: 'center', color: th.brandInk, weight: 800 });
      {
        // The header or side panel already shows the phrase, so the card is just the instruction, large.
        textBlock(ctx, th, idiom.cue, 0, y + (wide ? 30 : 10), cw - 48, { size: wide ? 52 : 40, head: true, align: 'center', color: th.brandInk, maxLines: 2, min: 30 });
      }
      ctx.restore();
    }
    if (r.phase === 'verdict' && r.played.length) {
      const won = r.played[r.played.length - 1].won;
      const p = Math.min(1, r.phaseT / 0.18);
      ctx.save();
      ctx.translate(stageRect.x + sw / 2, stageRect.y + sh * 0.42);
      ctx.rotate(-0.12);
      ctx.scale(1.4 - 0.4 * p, 1.4 - 0.4 * p);
      const label = won ? M.great : M.oops;
      ctx.font = font(th, Math.min(72, sw / 6), true);
      const tw = ctx.measureText(label).width + 60;
      blob(ctx, th, () => rr(ctx, -tw / 2, -56, tw, 112, th.radius), won ? th.ok : th.bad);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, 4);
      ctx.restore();
      if (!wide) {
        const say = sayFor(currentId(r));
        const bw = Math.min(sw - 32, 560);
        const ids = IDIOM_BY_ID[currentId(r)];
        const extra = loc === 'zh' ? [`FR  ${ids.fr.say}`, `ES  ${ids.es.say}`] : [];
        ctx.font = font(th, 17, false, 700);
        const extraLines = extra.map((t) => Math.min(2, wrap(ctx, t, bw - 28).length));
        const cardH = 120 + extraLines.reduce((a, n) => a + n * 23 + 6, 0);
        const bx = stageRect.x + (sw - bw) / 2, by = Math.min(stageRect.y + sh * 0.62, stageRect.y + sh - cardH - 14);
        ctx.font = font(th, 22, true);
        blob(ctx, th, () => rr(ctx, bx, by, bw, cardH, th.radius), th.panel, 0.7);
        textBlock(ctx, th, say.label, bx + bw / 2, by + 14, bw - 32, { size: 17, align: 'center', color: th.inkSoft, weight: 700 });
        textBlock(ctx, th, say.text, bx + bw / 2, by + 42, bw - 32, { size: 24, align: 'center', head: true, maxLines: 2, min: 17 });
        let ey = by + 108;
        extra.forEach((t) => { ey += textBlock(ctx, th, t, bx + bw / 2, ey, bw - 28, { size: 17, align: 'center', maxLines: 2, min: 17, weight: 700, color: th.inkSoft, lh: 1.35 }) + 6; });
      }
    }
    void dt;
  }

  /** What to show after a round: in zh the English idiom, elsewhere the player's own idiom. */
  function sayFor(id: string): { label: string; text: string } {
    const idm = IDIOM_BY_ID[id];
    return loc === 'zh' ? { label: M.sayLabel, text: idm.en.say } : { label: M.sayLabel, text: idm[loc].say };
  }

  function timerBar(x: number, y: number, w: number, hgt: number) {
    const r = run!;
    const frac = r.phase === 'play' ? Math.max(0, r.timeLeft / r.timeTotal) : r.phase === 'cue' ? 1 : 0;
    blob(ctx, th, () => rr(ctx, x, y, w, hgt, hgt / 2), th.fur, 0.5);
    if (frac > 0) { ctx.fillStyle = frac < 0.3 ? th.bad : th.brand; rr(ctx, x + 2, y + 2, (w - 4) * frac, hgt - 4, (hgt - 4) / 2); ctx.fill(); }
  }

  function drawOver(w: number, h: number) {
    const wide = w >= 900 && w / h > 1.05;
    langChip(w, 20);
    const key = today();
    const r = run;
    const isDaily = !r || r.mode === 'daily';
    const isBonus = !!r && r.mode === 'bonus';
    const daily = progress.daily[key];
    const played = r ? r.played : [];
    const sc = r ? score(r) : daily ? daily.score : 0;
    const total = isDaily ? DAILY_LENGTH : isBonus ? BONUS_LENGTH : null;
    const colW = wide ? Math.min(560, w * 0.42) : Math.min(560, w - 40);
    const cx = wide ? Math.max(40, w * 0.07) : (w - colW) / 2;
    let y = wide ? 110 : 92;
    y += textBlock(ctx, th, isDaily ? `${M.overDaily} · ${M.dailyNo(dayNumber(key))}` : isBonus ? M.bonusDone : M.overEndless, cx, y, colW, { size: wide ? 34 : 26, head: true, maxLines: 2 }) + 12;
    ctx.font = font(th, wide ? 120 : 84, true);
    ctx.fillStyle = th.brand;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const big = total ? `${sc}/${total}` : `${sc}`;
    ctx.fillText(big, cx, y);
    y += (wide ? 120 : 84) * 1.1;
    textBlock(ctx, th, total ? M.cleared : `${M.cleared} · ${M.best} ${progress.bestEndless}`, cx, y, colW, { size: 20, color: th.inkSoft });
    const g0 = isBonus ? grid(played, BONUS_LENGTH) : null;
    y += 36;
    const g = g0 ?? (isDaily ? daily?.grid ?? grid(played, DAILY_LENGTH) : grid(played, played.length));
    textBlock(ctx, th, g, cx, y, colW, { size: wide ? 30 : 24, maxLines: 3 });
    y += wide ? 62 : 50;
    if (isDaily) { textBlock(ctx, th, M.nextDaily, cx, y, colW, { size: 18, color: th.inkSoft }); y += 34; }

    const bh = wide ? 72 : 62, gap = 14;
    if (!isBonus) { button({ x: cx, y, w: colW, h: bh }, M.share, 'share', doShare); y += bh + gap; }
    if (isDaily && P.rewardedAvailable()) { button({ x: cx, y, w: colW, h: bh }, reviving ? '…' : `▶ ${M.bonus}`, 'bonus', startBonus, 'secondary'); y += bh + gap; }
    if (r && canRevive(r) && P.rewardedAvailable()) {
      button({ x: cx, y, w: colW, h: bh }, reviving ? '…' : `▶ ${M.revive}`, 'revive', doRevive, 'secondary');
      y += bh + 4;
      textBlock(ctx, th, M.reviveHint, cx, y, colW, { size: 17, color: th.inkSoft });
      y += 32;
    }
    const half = (colW - gap) / 2;
    if (!isDaily) button({ x: cx, y, w: half, h: bh }, M.again, 'again', () => startEndless(), 'secondary');
    else button({ x: cx, y, w: half, h: bh }, M.endless, 'again', () => startEndless(), 'secondary');
    button({ x: cx + half + gap, y, w: half, h: bh }, M.menu, 'menu', () => { run = null; go('menu'); }, 'secondary');
    y += bh + gap;

    // Idioms met this run, each a door into the album.
    const ids = played.length ? Array.from(new Set(played.map((p) => p.id))) : dailyOrder(dailyPool(key), key).filter((id) => progress.seen.includes(id));
    const lx = wide ? cx + colW + 60 : cx;
    const lw = wide ? w - lx - 40 : colW;
    let ly = wide ? 110 : y + 10;
    const rowH = wide ? 76 : 64;
    // Web follow card: a slot above the ad slot, taken from the idiom list, never from the score or buttons.
    const fw = wide ? lw : colW;
    const fh = P.followCard?.height(fw) ?? 0;
    const fy = h - 82 - fh;
    const fits = fh > 0 && fy >= (wide ? 110 : y + 10);
    P.followCard?.place(fits ? { x: wide ? lx : cx, y: fy, w: fw, h: fh } : null);
    const listEnd = fits ? Math.min(h - (wide ? 30 : 110), fy - 10) : h - (wide ? 30 : 110);
    const maxRows = Math.max(0, Math.floor((listEnd - ly) / (rowH + 10)));
    ids.slice(0, maxRows).forEach((id) => {
      const res = played.find((p) => p.id === id);
      const txt = IDIOM_BY_ID[id][loc].phrase;
      button({ x: lx, y: ly, w: lw, h: rowH }, `${res ? (res.won ? '🟩' : '🟥') : '·'}  ${txt}`, 'row-' + id, () => { detailId = id; go('detail'); }, 'secondary', wide ? 22 : 19);
      ly += rowH + 10;
    });
    if (CONFIG.web.adsenseClient === '' && P.name === 'web') {
      // Visible placeholder so the owner can see where the ad goes; replaced by AdSense once an ID is set.
      const ah = 60;
      const ay = h - ah - 12;
      if (ay > Math.max(y, ly) + 10) {
        ctx.setLineDash([8, 8]); ctx.strokeStyle = th.inkSoft; ctx.lineWidth = 2;
        rr(ctx, wide ? lx : cx, ay, wide ? lw : colW, ah, 12); ctx.stroke(); ctx.setLineDash([]);
        textBlock(ctx, th, M.adLabel, (wide ? lx + lw / 2 : cx + colW / 2), ay + 18, colW, { size: 17, align: 'center', color: th.inkSoft });
      }
    }
  }

  function drawAlbum(w: number, h: number) {
    const wide = w >= 900;
    button({ x: 20, y: 20, w: 120, h: 52 }, `‹ ${M.back}`, 'back', () => go('menu'), 'secondary', 20);
    langChip(w, 20);
    textBlock(ctx, th, `${M.album} ${progress.seen.length}/${IDIOMS.length}`, w / 2, 30, w - 320, { size: wide ? 30 : 24, head: true, align: 'center', maxLines: 1, min: 18 });
    const cols = w >= 1280 ? 4 : w >= 900 ? 3 : w >= 600 ? 3 : 2;
    const pad = wide ? 40 : 16, gap = wide ? 20 : 12;
    const cw = (Math.min(w, 1400) - pad * 2 - gap * (cols - 1)) / cols;
    const ox = (w - Math.min(w, 1400)) / 2 + pad;
    const ch = cw * 0.62 + 64;
    const top = 92;
    const rows = Math.ceil(IDIOMS.length / cols);
    const maxScroll = Math.max(0, top + rows * (ch + gap) - h + 20);
    albumScroll = Math.min(albumScroll, maxScroll);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, top - 6, w, h - top + 6); ctx.clip();
    IDIOMS.forEach((idm, i) => {
      const x = ox + (i % cols) * (cw + gap);
      const y = top + Math.floor(i / cols) * (ch + gap) - albumScroll;
      if (y > h || y + ch < top - 10) return;
      const seen = progress.seen.includes(idm.id);
      btns.push({ r: { x, y: Math.max(y, top), w: cw, h: Math.min(ch, y + ch - Math.max(y, top)) }, id: 'card-' + idm.id, label: idm[loc].phrase, act: () => { detailId = idm.id; go('detail'); } });
      blob(ctx, th, () => rr(ctx, x, y, cw, ch, th.radius), seen ? th.panel : th.fur, 0.7);
      const ts = cw * 0.62 - 16;
      if (seen) drawThumb(idm.id, x + (cw - ts) / 2, y + 12, ts);
      else textBlock(ctx, th, '?', x + cw / 2, y + 12 + ts / 2 - 30, cw, { size: 56, head: true, align: 'center', color: th.inkSoft });
      textBlock(ctx, th, seen ? idm[loc].phrase : M.locked, x + cw / 2, y + ts + 22, cw - 20, { size: wide ? 20 : 17, align: 'center', maxLines: 2, min: 17, weight: 700, color: seen ? th.ink : th.inkSoft });
    });
    ctx.restore();
  }

  function drawDetail(w: number, h: number) {
    const wide = w >= 900 && w / h > 1.05;
    button({ x: 20, y: 20, w: 120, h: 52 }, `‹ ${M.back}`, 'back', () => go('album'), 'secondary', 20);
    langChip(w, 20);
    const idm = IDIOM_BY_ID[detailId];
    const seen = progress.seen.includes(detailId);
    if (!seen) {
      const cw = Math.min(520, w - 40), x = (w - cw) / 2;
      let y = Math.max(110, h * 0.2);
      blob(ctx, th, () => rr(ctx, x, y, cw, 220, th.radius), th.fur);
      textBlock(ctx, th, '?', w / 2, y + 50, cw, { size: 96, head: true, align: 'center', color: th.inkSoft });
      y += 250;
      y += textBlock(ctx, th, M.locked, w / 2, y, cw, { size: 22, align: 'center', color: th.inkSoft }) + 24;
      if (P.rewardedAvailable()) button({ x, y, w: cw, h: 64 }, reviving ? '…' : `▶ ${M.peek}`, 'peek', () => peek(detailId), 'secondary');
      return;
    }
    const others = LOCALES.filter((l) => l !== loc);
    const mine = idm[loc];
    const x0 = wide ? 60 : 20;
    const ts = wide ? Math.min(h - 180, w * 0.34) : Math.min(w - 40, h * 0.26);
    if (wide) drawThumb(detailId, x0, 100, ts);
    else drawThumb(detailId, (w - ts) / 2, 84, ts);
    const x = wide ? x0 + ts + 60 : 20;
    const tw = wide ? w - x - 60 : w - 40;
    let y = wide ? 100 : 84 + ts + 16;
    const big = wide ? 1 : 0.72;
    // The 成语 itself is the anchor in every language.
    y += textBlock(ctx, th, idm.chengyu, x, y, tw, { size: 56 * big + 8, head: true, maxLines: 1, min: 24 }) + 2;
    y += textBlock(ctx, th, idm.pinyin, x, y, tw, { size: wide ? 22 : 18, color: th.inkSoft }) + (wide ? 18 : 10);
    if (loc !== 'zh') {
      y += textBlock(ctx, th, `${M.literal}${colon()}${mine.phrase}`, x, y, tw, { size: wide ? 22 : 18, maxLines: 2, weight: 700 }) + 8;
    }
    y += textBlock(ctx, th, loc === 'zh' ? mine.meaning : `${M.sayLabel}${colon()}${mine.say}`, x, y, tw, { size: wide ? 26 : 19, head: loc !== 'zh', maxLines: 3, min: 17 }) + 6;
    if (loc !== 'zh') y += textBlock(ctx, th, mine.meaning, x, y, tw, { size: wide ? 20 : 17, color: th.inkSoft, maxLines: 2 }) + 6;
    y += textBlock(ctx, th, mine.note, x, y, tw, { size: wide ? 20 : 17, maxLines: wide ? 5 : 4, lh: 1.4 }) + (wide ? 26 : 14);
    const btnH = wide ? 72 : 60, limit = h - btnH - 36;
    for (const l of others) {
      if (l === 'zh') continue;
      if (y + (wide ? 70 : 56) > limit) break;
      textBlock(ctx, th, LOCALE_NAMES[l], x, y, tw, { size: 17, color: th.inkSoft, weight: 700 });
      y += 24;
      y += textBlock(ctx, th, idm[l].say, x, y, tw, { size: wide ? 24 : 18, head: true, maxLines: 2, min: 17 }) + (wide ? 16 : 10);
    }
    // Step through the album or play this idiom right away.
    const seenIds = IDIOMS.map((i) => i.id).filter((id) => progress.seen.includes(id));
    const at = seenIds.indexOf(detailId);
    const bh = btnH, by = Math.max(Math.min(y + 12, h - bh - 24), h - bh - 24);
    {
      const bx = wide ? x : 20, bw = wide ? Math.min(tw, 620) : w - 40, side = bh + 12;
      const stepTo = (d: number) => { detailId = seenIds[(at + d + seenIds.length) % seenIds.length]; };
      if (seenIds.length > 1) button({ x: bx, y: by, w: bh + 8, h: bh }, '‹', 'prev', () => stepTo(-1), 'secondary', 28);
      button({ x: bx + side + 8, y: by, w: bw - 2 * (side + 8), h: bh }, `▶ ${M.play}`, 'practice', () => practice(detailId), 'primary', wide ? 24 : 21);
      if (seenIds.length > 1) button({ x: bx + bw - bh - 8, y: by, w: bh + 8, h: bh }, '›', 'next', () => stepTo(1), 'secondary', 28);
    }
  }

  function practice(id: string) {
    const s = (Date.now() & 0xffffff) >>> 0;
    run = newRun('endless', [id, ...endlessOrder(MICRO_IDS, s).filter((x) => x !== id)], s);
    go('play');
  }

  function drawHowto(w: number, h: number) {
    const wide = w >= 900;
    button({ x: 20, y: 20, w: 120, h: 52 }, `‹ ${M.back}`, 'back', () => go('menu'), 'secondary', 20);
    langChip(w, 20);
    const cw = Math.min(wide ? 900 : 560, w - 40);
    const x = (w - cw) / 2;
    let y = 110;
    y += textBlock(ctx, th, M.howTo, x, y, cw, { size: wide ? 40 : 30, head: true }) + 20;
    y += textBlock(ctx, th, M.howToBody, x, y, cw, { size: wide ? 24 : 19, lh: 1.5 }) + 30;
    const examples = ['needle', 'twobirds', 'snakelegs'];
    const es = Math.min(wide ? 240 : (cw - 24) / 3, (h - y - 140) * 0.7);
    examples.forEach((id, i) => {
      const ex = x + i * (es + 12);
      drawThumb(id, ex, y, es);
      textBlock(ctx, th, IDIOM_BY_ID[id][loc].cue, ex + es / 2, y + es + 8, es, { size: wide ? 19 : 17, align: 'center', maxLines: 2, min: 17, weight: 700 });
    });
    y += es + 70;
    button({ x, y: Math.min(y, h - 90), w: Math.min(cw, 460), h: 68 }, M.play, 'go', startDaily);
  }

  // ---------- loop ----------
  let last = P.now();
  function frame() {
    const now = P.now();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const { w, h, dpr } = P.size();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = th.bg;
    ctx.fillRect(0, 0, w, h);
    btns = [];

    if (screen === 'play' && run) {
      const ev = tick(run, dt, input, MICROS);
      for (const e of ev) {
        if (e === 'start') sfx(P.audio(), 'start', !!progress.muted);
        if (e === 'win') { sfx(P.audio(), 'win', !!progress.muted); P.vibrate(15); flash = 0.25; P.announce(M.great); }
        if (e === 'lose') { sfx(P.audio(), 'lose', !!progress.muted); P.vibrate(60); P.announce(M.oops); }
        if (e === 'next' || e === 'start') P.announce(`${IDIOM_BY_ID[currentId(run)][loc].phrase}. ${IDIOM_BY_ID[currentId(run)][loc].cue}`);
        if (e === 'over') { sfx(P.audio(), 'over', !!progress.muted); finishRun(run); go('over'); }
      }
      input = { down: held, pos: input.pos, taps: [], releases: [], drag: { x: 0, y: 0 } };
      if (screen === 'play') drawPlay(w, h, dt);
      else drawOver(w, h);
    } else if (screen === 'menu') drawMenu(w, h);
    else if (screen === 'over') drawOver(w, h);
    else if (screen === 'album') drawAlbum(w, h);
    else if (screen === 'detail') drawDetail(w, h);
    else if (screen === 'howto') drawHowto(w, h);

    if (flash > 0) { flash -= dt; ctx.fillStyle = th.ok; ctx.globalAlpha = Math.max(0, flash) * 0.6; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1; }
    if (langOpen) drawLangSheet(w, h);
    if (toast) {
      toast.t -= dt;
      ctx.font = font(th, 20, false, 700);
      const tw = Math.min(w - 40, ctx.measureText(toast.text).width + 48);
      blob(ctx, th, () => rr(ctx, (w - tw) / 2, h - 96, tw, 56, 28), th.dark, 0.5);
      ctx.fillStyle = th.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(toast.text, w / 2, h - 68);
      if (toast.t <= 0) toast = null;
    }
    if (focus >= btns.length) focus = -1;
    P.raf(frame);
  }
  announceScreen();
  P.raf(frame);

  // Exposed for tests and debugging only.
  return {
    state: () => ({ screen, loc, run, progress, langOpen, buttons: btns.map((b) => ({ id: b.id, label: b.label, ...b.r })), stage: stageRect }),
    /** Start a run with a fixed list of microgames, for screenshots and end-to-end tests. */
    startCustom: (ids: string[], seed = 1) => { run = newRun('endless', ids.filter((id) => MICROS[id]), seed); go('play'); },
    goTo: (s: Screen, id?: string) => { if (id) detailId = id; go(s); },
  };
}

