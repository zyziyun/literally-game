// Render the 1200x630 share images from the real home screen. node scripts/og.mjs (after a build)
import { chromium } from '@playwright/test';
import { serve } from './serve.mjs';
const srv = await serve(4185);
const b = await chromium.launch();
for (const l of ['en', 'zh', 'fr', 'es']) {
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await p.goto(`http://localhost:4185/${l}/`);
  await p.waitForTimeout(600);
  await p.screenshot({ path: `public/og-${l}.png` });
  await p.close();
}
await b.close(); srv.close();
