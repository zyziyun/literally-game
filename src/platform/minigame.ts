// One shell for WeChat (wx) and Douyin (tt) 小游戏. Both expose the same API names for what we use.
import type { AudioCtxLike, Platform, PointerEvt } from './types';
import { CONFIG } from '../config';

/* eslint-disable @typescript-eslint/no-explicit-any */
export type MiniApi = any;

export function createMiniPlatform(api: MiniApi, name: 'wx' | 'tt'): Platform {
  const canvas = api.createCanvas();
  const info = api.getWindowInfo ? api.getWindowInfo() : api.getSystemInfoSync();
  const w = info.windowWidth;
  const h = info.windowHeight;
  const dpr = Math.min(info.pixelRatio || 2, 3);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  const ids = CONFIG[name];
  const perf = api.getPerformance ? api.getPerformance() : null;

  let rewarded: any = null;
  if (ids.rewardedAdUnitId && api.createRewardedVideoAd) {
    rewarded = api.createRewardedVideoAd({ adUnitId: ids.rewardedAdUnitId });
    rewarded.onError?.(() => { /* no fill; button stays hidden */ });
  }
  let banner: any = null;
  const ensureBanner = () => {
    if (banner || !ids.bannerAdUnitId || !api.createBannerAd) return;
    banner = api.createBannerAd({ adUnitId: ids.bannerAdUnitId, style: { left: 0, top: h - 100, width: w } });
    banner.onResize?.((r: { height: number; width: number }) => { banner.style.top = h - r.height; banner.style.left = (w - r.width) / 2; });
  };

  let actx: AudioCtxLike | null = null;
  let shareText = { title: '', query: '' };
  api.showShareMenu?.({ withShareTicket: true, menus: ['shareAppMessage', 'shareTimeline'] });
  api.onShareAppMessage?.(() => ({ title: shareText.title, query: shareText.query }));
  api.onShareTimeline?.(() => ({ title: shareText.title, query: shareText.query }));

  const touch = (cb: (e: PointerEvt) => void, kind: PointerEvt['kind']) => (res: any) => {
    for (const t of res.changedTouches || []) cb({ kind, x: t.clientX, y: t.clientY, id: t.identifier });
  };

  return {
    name,
    ctx,
    size: () => ({ w, h, dpr }),
    onResize: () => { /* fixed size on mini-game platforms */ },
    onPointer: (cb) => {
      api.onTouchStart(touch(cb, 'down'));
      api.onTouchMove(touch(cb, 'move'));
      api.onTouchEnd(touch(cb, 'up'));
      api.onTouchCancel(touch(cb, 'up'));
    },
    onKey: () => { /* no keyboard */ },
    raf: (cb) => requestAnimationFrame(cb),
    now: () => (perf ? perf.now() : Date.now()),
    load: (k) => { try { const v = api.getStorageSync(k); return v === '' || v == null ? null : String(v); } catch { return null; } },
    save: (k, v) => { try { api.setStorageSync(k, v); } catch { /* full */ } },
    launchQuery: () => { try { return (api.getLaunchOptionsSync().query || {}) as Record<string, string>; } catch { return {}; } },
    localeHint: () => {
      // Chinese channels land on zh by default; the system language only switches away for non-Chinese phones.
      const lang = String((api.getAppBaseInfo ? api.getAppBaseInfo().language : info.language) || 'zh');
      return lang.startsWith('zh') ? 'zh' : lang.slice(0, 2);
    },
    setLocale: () => { /* stored by the app */ },
    share: async ({ title: appTitle, text, url }) => {
      const query = url.includes('?') ? url.split('?')[1] : '';
      // The card title carries the score line; the emoji grid does not render well in cards.
      const title = (text || appTitle).split('\n')[0];
      shareText = { title, query };
      try { api.shareAppMessage({ title, query }); return 'shared'; } catch { return 'failed'; }
    },
    rewardedAvailable: () => !!rewarded,
    showRewarded: () => new Promise<boolean>((resolve) => {
      if (!rewarded) return resolve(false);
      const onClose = (res: { isEnded?: boolean } | undefined) => {
        rewarded.offClose?.(onClose);
        resolve(!res || res.isEnded !== false);
      };
      rewarded.onClose(onClose);
      rewarded.show().catch(() => rewarded.load().then(() => rewarded.show()).catch(() => { rewarded.offClose?.(onClose); resolve(false); }));
    }),
    setBannerVisible: (v) => { ensureBanner(); if (banner) (v ? banner.show() : banner.hide()); },
    audio: () => {
      if (!actx && api.createWebAudioContext) { try { actx = api.createWebAudioContext(); } catch { actx = null; } }
      return actx;
    },
    vibrate: () => { try { api.vibrateShort?.({ type: 'light' }); } catch { /* none */ } },
    announce: () => { /* no screen reader bridge */ },
    track: (event, props) => { try { api.reportEvent?.(event, props || {}); } catch { /* none */ } },
  };
}
