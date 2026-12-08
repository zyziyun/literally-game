// Screenshot helper: node scripts/shots.mjs <outDir> <ui|-> <lang> [widths...]
// Captures home, a microgame mid-play, the verdict, the result screen and an album entry.
import { chromium } from '@playwright/test';
import { serve } from './serve.mjs';
const [out = 'shots', ui = 'A', lang = 'en', ...ws] = process.argv.slice(2);
const widths = ws.length ? ws.map(Number) : [375, 1440];
const srv = await serve(4184);
const browser = await chromium.launch();
const tag = ui === '-' ? lang : `${ui}-${lang}`;
const q = ui === '-' ? '' : `?ui=${ui}`;
for (const w of widths) {
  const h = w <= 400 ? 812 : w <= 800 ? 1024 : 900;
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await page.goto(`http://localhost:4184/${lang}/${q}`);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/${tag}-home-${w}.png` });
  await page.evaluate(() => window.__game.startCustom(['needle', 'twobirds', 'rain', 'cow'], 3));
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${out}/${tag}-cue-${w}.png` });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${out}/${tag}-play-${w}.png` });
  await page.waitForFunction(() => window.__game.state().run?.phase === 'verdict', null, { timeout: 15000 });
  await page.waitForTimeout(350);
  await page.screenshot({ path: `${out}/${tag}-verdict-${w}.png` });
  await page.evaluate(() => { const g = window.__game; g.state().progress.seen.push('needle', 'rain'); g.goTo('detail', 'needle'); });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/${tag}-detail-${w}.png` });
  await page.close();
}
await browser.close();
srv.close();
