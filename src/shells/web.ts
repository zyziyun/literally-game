import { createWebPlatform } from '../platform/web';
import { startApp } from '../app/app';
import { THEME as theme } from './theme';

const canvas = document.getElementById('game') as HTMLCanvasElement;
const live = document.getElementById('live')!;
const banner = document.getElementById('banner')!;
const P = createWebPlatform(canvas, live, banner);
document.body.style.background = theme.bg;
const app = startApp(P, { theme });
// Test hook for Playwright only; real browsers never get it.
if (navigator.webdriver) (window as unknown as { __game: typeof app }).__game = app;
document.documentElement.classList.add('booted');
