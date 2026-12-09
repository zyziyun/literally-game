// Web-only "follow on X" card. The game reserves a slot for it on the result screen and passes the rectangle in;
// this module only draws DOM into that slot. Mini-game shells never load it (no external links there).
import { THEME as th } from '../core/tokens';

export type Slot = { x: number; y: number; w: number; h: number };
export interface FollowCard {
  /** Height the card needs at this width, or 0 when it should not be shown at all. */
  height(width: number): number;
  /** Put the card in a slot on the result screen, or take it away. */
  place(slot: Slot | null): void;
}

const KEY = 'xcard:dismissed';
const URL_X = 'https://x.com/Wendy_YunZi';
const DELAY_MS = 2500;

const COPY: Record<string, { head: string; body: string; follow: string; close: string }> = {
  en: { head: 'One person made this game.', body: 'I make small free games and tools like this one. Follow me on X to catch the next.', follow: 'Follow @Wendy_YunZi', close: 'Close' },
  zh: { head: '这个小游戏是我一个人做的', body: '我常做这种免费的小游戏和小工具，关注我的 X，下一个出来你就能看到。', follow: '关注 @Wendy_YunZi', close: '关闭' },
  fr: { head: 'Une seule personne a fait ce jeu.', body: 'Je fais de petits jeux et outils gratuits comme celui-ci. Suivez-moi sur X pour voir le prochain.', follow: 'Suivre @Wendy_YunZi', close: 'Fermer' },
  es: { head: 'Este juego lo hizo una sola persona.', body: 'Hago juegos y herramientas pequeños y gratis como este. Sígueme en X para ver el próximo.', follow: 'Seguir a @Wendy_YunZi', close: 'Cerrar' },
};

const X_LOGO = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>';

const CSS = `
#xcard { position: fixed; z-index: 5; box-sizing: border-box; display: none; background: ${th.panel}; color: ${th.ink};
  border: 3px solid ${th.line}; border-radius: 22px; box-shadow: 0 4px 0 ${th.line}; padding: 12px 14px 14px;
  font-family: ${th.font}; opacity: 0; transform: translateY(8px); transition: opacity .35s ease, transform .35s ease; }
#xcard.on { opacity: 1; transform: none; }
#xcard .top { display: flex; align-items: center; gap: 10px; padding-right: 34px; }
#xcard img { width: 40px; height: 40px; border-radius: 50%; border: 2px solid ${th.line}; flex: none; }
#xcard .name { font-weight: 800; font-size: 16px; line-height: 1.2; }
#xcard .sub { font-size: 13px; color: ${th.inkSoft}; line-height: 1.3; }
#xcard .head { font-family: ${th.head}; font-weight: 800; font-size: 16px; line-height: 1.3; margin: 10px 0 2px; }
#xcard .body { font-size: 14px; line-height: 1.4; color: ${th.inkSoft}; margin: 0 0 10px; }
#xcard .follow { display: flex; align-items: center; justify-content: center; gap: 8px; height: 44px; border-radius: 14px;
  background: ${th.ink}; color: ${th.white}; font-weight: 800; font-size: 15px; text-decoration: none; }
#xcard .follow:hover { background: #000; }
#xcard .close { position: absolute; top: 8px; right: 8px; width: 36px; height: 36px; border: 0; border-radius: 50%;
  background: transparent; color: ${th.ink}; font-size: 20px; line-height: 1; cursor: pointer; }
#xcard .close:hover { background: ${th.fur}; }
#xcard a:focus-visible, #xcard button:focus-visible { outline: 3px solid ${th.brand}; outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { #xcard { transition: none; transform: none; } }
`;

export function createFollowCard(doc: Document = document, store: Storage | null = safeStorage()): FollowCard {
  const dismissed = () => store?.getItem(KEY) === '1';
  let el: HTMLElement | null = null;
  let lang = '';
  const cache = new Map<string, number>();
  let placed: Slot | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let visible = false;

  const locale = () => (doc.documentElement.lang || 'en').slice(0, 2);
  const build = () => {
    if (!el) {
      const style = doc.createElement('style');
      style.textContent = CSS;
      doc.head.appendChild(style);
      el = doc.createElement('aside');
      el.id = 'xcard';
      doc.body.appendChild(el);
      doc.defaultView?.addEventListener('keydown', onKey, true);
    }
    const l = COPY[locale()] ? locale() : 'en';
    if (l === lang) return el;
    lang = l;
    const c = COPY[l];
    el.setAttribute('aria-label', c.follow);
    el.innerHTML = `<div class="top"><img src="/x_avatar_160.jpg" srcset="/x_avatar_160.jpg 1x, /x_avatar_400.jpg 2.5x" alt="" width="40" height="40" />
<div><div class="name">@Wendy_YunZi</div><div class="sub">Software engineer, for now</div></div></div>
<p class="head"></p><p class="body"></p>
<a class="follow" href="${URL_X}" target="_blank" rel="noopener">${X_LOGO}<span></span></a>
<button class="close" type="button">✕</button>`;
    el.querySelector('.head')!.textContent = c.head;
    el.querySelector('.body')!.textContent = c.body;
    el.querySelector('.follow span')!.textContent = c.follow;
    el.querySelector('.close')!.setAttribute('aria-label', c.close);
    el.querySelector('.close')!.addEventListener('click', dismiss);
    el.querySelector('.follow')!.addEventListener('click', dismiss);
    return el;
  };

  function dismiss() {
    try { store?.setItem(KEY, '1'); } catch { /* private mode */ }
    hide();
  }

  function hide() {
    placed = null;
    visible = false;
    if (timer) { clearTimeout(timer); timer = null; }
    if (el) { el.classList.remove('on'); el.style.display = 'none'; }
  }

  function onKey(e: KeyboardEvent) {
    if (!visible || !el) return;
    const inside = el.contains(doc.activeElement);
    if (e.key === 'Escape') { dismiss(); e.stopImmediatePropagation(); e.preventDefault(); return; }
    if (e.key !== 'Tab') return;
    // The canvas owns Tab for its own buttons. The first Tab after the card appears enters the card;
    // Tab inside moves natively, and leaving either end hands focus back to the canvas.
    const items = [...el.querySelectorAll<HTMLElement>('a, button')];
    if (!inside) {
      if (el.dataset.entered) return;
      el.dataset.entered = '1';
      items[0].focus();
    } else {
      const i = items.indexOf(doc.activeElement as HTMLElement);
      const j = i + (e.shiftKey ? -1 : 1);
      if (j < 0 || j >= items.length) { (doc.activeElement as HTMLElement).blur(); return void e.preventDefault(); }
      items[j].focus();
    }
    e.preventDefault();
    e.stopImmediatePropagation();
  }

  return {
    height(width) {
      if (dismissed()) return 0;
      const card = build();
      const key = lang + ':' + Math.round(width);
      if (!cache.has(key)) {
        const prev = card.style.cssText;
        card.style.cssText = `display:block;visibility:hidden;left:0;top:0;width:${Math.round(width)}px`;
        cache.set(key, card.offsetHeight);
        card.style.cssText = prev;
      }
      return cache.get(key)!;
    },
    place(slot) {
      if (!slot || dismissed()) { if (placed || visible) hide(); return; }
      const card = build();
      const first = !placed;
      placed = slot;
      Object.assign(card.style, { left: slot.x + 'px', top: slot.y + 'px', width: slot.w + 'px' });
      // Never on first paint: the result has to be on screen for a moment first.
      if (first && !timer && !visible) {
        timer = setTimeout(() => {
          timer = null;
          if (!placed) return;
          card.style.display = 'block';
          delete card.dataset.entered;
          visible = true;
          requestAnimationFrame(() => card.classList.add('on'));
        }, DELAY_MS);
      }
    },
  };
}

function safeStorage(): Storage | null {
  try { return localStorage; } catch { return null; }
}
