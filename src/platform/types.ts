// The only surface a shell (web, WeChat, Douyin) must implement. Core and render never touch wx, tt or the DOM.
export type PointerKind = 'down' | 'move' | 'up';
export type PointerEvt = { kind: PointerKind; x: number; y: number; id: number };

export interface Platform {
  readonly name: 'web' | 'wx' | 'tt';
  ctx: CanvasRenderingContext2D;
  /** CSS pixel size of the drawing surface and the device pixel ratio. */
  size(): { w: number; h: number; dpr: number };
  onResize(cb: () => void): void;
  onPointer(cb: (e: PointerEvt) => void): void;
  onKey(cb: (key: string) => void): void;
  raf(cb: (t: number) => void): void;
  now(): number;
  load(key: string): string | null;
  save(key: string, value: string): void;
  /** Query params the game was opened with (share links, challenge seeds). */
  launchQuery(): Record<string, string>;
  /** Locale hint from URL, channel or system language. */
  localeHint(): string | null;
  /** Called when the locale changes so the shell can update URL, html lang, storage. */
  setLocale(locale: string): void;
  /** Share text and a link. Resolves to 'shared' | 'copied' | 'failed'. */
  share(payload: { title: string; text: string; url: string }): Promise<'shared' | 'copied' | 'failed'>;
  /** Rewarded video. Resolves true only when the user watched to the end. */
  showRewarded(): Promise<boolean>;
  rewardedAvailable(): boolean;
  /** Banner or AdSense slot. Shown on the result screen only. */
  setBannerVisible(v: boolean): void;
  vibrate(ms: number): void;
  /** Lazily created after the first user gesture. Null when audio is unavailable. */
  audio(): AudioCtxLike | null;
  /** Text for screen readers; no-op on mini-game shells. */
  announce(text: string): void;
  track(event: string, props?: Record<string, string | number>): void;
  /** Web only: the follow card on the result screen. Mini-game shells leave it out. */
  followCard?: { height(width: number): number; place(slot: { x: number; y: number; w: number; h: number } | null): void };
}

/** Minimal audio surface; web uses AudioContext, wx/tt use createWebAudioContext. */
export type AudioCtxLike = {
  currentTime: number;
  destination: unknown;
  state?: string;
  resume?: () => Promise<void>;
  createOscillator(): any; // eslint-disable-line @typescript-eslint/no-explicit-any
  createGain(): any; // eslint-disable-line @typescript-eslint/no-explicit-any
};
