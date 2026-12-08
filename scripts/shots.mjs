// Screenshot helper: node scripts/shots.mjs <outDir> <ui> [widths...]
import { chromium } from '@playwright/test';
import { serve } from './serve.mjs';
const [out = 'shots', ui = 'A', ...ws] = process.argv.slice(2);
const widths = ws.length ? ws.map(Number) : [375, 1440];
const srv = await serve(4184);
const browser = await chromium.launch();
for (const w of widths) {
  const h = w <= 400 ? 812 : w <= 800 ? 1024 : 900;
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: w <= 400 ? 2 : 1 });
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await page.goto(`http://localhost:4184/en/?ui=${ui}`);
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${out}/${ui}-home-${w}.png` });
  // Start a daily run and capture a microgame mid-play.
  const click = async (id) => { const b = await page.evaluate((id) => window.__game.state().buttons.find((x) => x.id === id), id); if (b) await page.mouse.click(b.x + b.w / 2, b.y + b.h / 2); return !!b; };
  await click('daily');
  await page.waitForTimeout(1700);
  await page.screenshot({ path: `${out}/${ui}-play-${w}.png` });
  await page.close();
}
await browser.close();
srv.close();
