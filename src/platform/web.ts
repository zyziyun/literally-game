import type { AudioCtxLike, Platform, PointerEvt } from './types';
import { CONFIG } from '../config';
import { createFollowCard } from './xcard';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
    __rewardedStub?: boolean;
    plausible?: (e: string, o?: { props?: Record<string, string | number> }) => void;
  }
}

export function createWebPlatform(canvas: HTMLCanvasElement, live: HTMLElement, banner: HTMLElement): Platform {
  const ctx = canvas.getContext('2d')!;
  const resizeCbs: (() => void)[] = [];
  let actx: AudioCtxLike | null = null;
  const followCard = createFollowCard();
  const fit = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    resizeCbs.forEach((cb) => cb());
  };
  window.addEventListener('resize', fit);
  fit();

  return {
    name: 'web',
    ctx,
    size: () => ({ w: window.innerWidth, h: window.innerHeight, dpr: canvas.width / window.innerWidth }),
    onResize: (cb) => resizeCbs.push(cb),
    onPointer: (cb) => {
      const emit = (kind: PointerEvt['kind']) => (e: PointerEvent) => {
        if (kind === 'down') canvas.setPointerCapture?.(e.pointerId);
        cb({ kind, x: e.clientX, y: e.clientY, id: e.pointerId });
        e.preventDefault();
      };
      canvas.addEventListener('pointerdown', emit('down'));
      canvas.addEventListener('pointermove', emit('move'));
      canvas.addEventListener('pointerup', emit('up'));
      canvas.addEventListener('pointercancel', emit('up'));
    },
    onKey: (cb) => window.addEventListener('keydown', (e) => {
      if (['Enter', ' ', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Escape', 'Tab'].includes(e.key)) {
        cb(e.key === ' ' ? 'Space' : e.key);
        e.preventDefault();
      }
    }),
    raf: (cb) => requestAnimationFrame(cb),
    now: () => performance.now(),
    load: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    save: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
    launchQuery: () => Object.fromEntries(new URLSearchParams(location.search).entries()),
    localeHint: () => {
      const m = location.pathname.match(/^\/(zh|en|fr|es)(\/|$)/);
      if (m) return m[1];
      const q = new URLSearchParams(location.search).get('lang');
      if (q) return q;
      return null;
    },
    setLocale: (loc) => {
      document.documentElement.lang = loc === 'zh' ? 'zh-CN' : loc;
      const path = location.pathname.replace(/^\/(zh|en|fr|es)(?=\/|$)/, '') || '/';
      const next = '/' + loc + (path === '/' ? '/' : path) + location.search;
      if (next !== location.pathname + location.search) history.replaceState(null, '', next);
    },
    share: async ({ title, text, url }) => {
      try {
        if (navigator.share) { await navigator.share({ title, text, url }); return 'shared'; }
      } catch (e) {
        if ((e as Error).name === 'AbortError') return 'failed';
      }
      try { await navigator.clipboard.writeText(text + '\n' + url); return 'copied'; } catch { return 'failed'; }
    },
    rewardedAvailable: () => CONFIG.web.rewardedEnabled,
    showRewarded: async () => {
      // Web has no rewarded network wired yet. With the flag on, show a short labelled stub so the flow is testable.
      if (!CONFIG.web.rewardedEnabled) return false;
      window.__rewardedStub = true;
      await new Promise((r) => setTimeout(r, 1200));
      window.__rewardedStub = false;
      return true;
    },
    setBannerVisible: (v) => {
      banner.hidden = !v;
      if (!v) followCard.place(null);
      if (v && CONFIG.web.adsenseClient && !banner.dataset.filled) {
        banner.dataset.filled = '1';
        try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch { /* blocked */ }
      }
    },
    audio: () => {
      if (!actx) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        try { actx = AC ? (new AC() as unknown as AudioCtxLike) : null; } catch { actx = null; }
      }
      if (actx?.state === 'suspended') actx.resume?.();
      return actx;
    },
    vibrate: (ms) => { try { navigator.vibrate?.(ms); } catch { /* unsupported */ } },
    announce: (t) => { live.textContent = t; },
    followCard,
    track: (event, props) => { try { window.plausible?.(event, { props }); } catch { /* none */ } },
  };
}
