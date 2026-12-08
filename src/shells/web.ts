import { createWebPlatform } from '../platform/web';
import { startApp } from '../app/app';
import { THEMES } from '../core/tokens';

const canvas = document.getElementById('game') as HTMLCanvasElement;
const live = document.getElementById('live')!;
const banner = document.getElementById('banner')!;
const P = createWebPlatform(canvas, live, banner);
const pick = new URLSearchParams(location.search).get('ui');
const theme = THEMES[(pick === 'B' || pick === 'C' ? pick : 'A') as 'A' | 'B' | 'C'];
document.body.style.background = theme.bg;
const app = startApp(P, { theme });
(window as unknown as { __game: typeof app }).__game = app;
document.getElementById('noscript-copy')?.remove();
