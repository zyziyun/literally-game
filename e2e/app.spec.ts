import { test, expect, type Page } from '@playwright/test';

type G = { state(): { screen: string; run: null | { phase: string; idx: number; played: unknown[] }; loc?: string }; startCustom(ids: string[], seed?: number): void };
const game = (p: Page) => p.evaluate(() => (window as unknown as { __game: G }).__game.state());

for (const [lang, title] of [['en', 'Idioms, Literally'], ['zh', '成语成真'], ['fr', 'Au pied de la lettre'], ['es', 'Al pie de la letra']] as const) {
  test(`${lang} page has localized head and boots without errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`/${lang}/`);
    await expect(page).toHaveTitle(new RegExp(title.split(',')[0]));
    expect(await page.getAttribute('link[hreflang="x-default"]', 'href')).toContain('/en/');
    expect(await page.locator('link[rel="alternate"]').count()).toBe(5);
    await page.waitForTimeout(300);
    expect((await game(page)).screen).toBe('menu');
    expect(errors).toEqual([]);
  });
}

test('tapping the daily button starts a run and a round reaches its verdict', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/en/');
  await page.waitForTimeout(300);
  // Keyboard path: Enter on the focused primary action starts the daily.
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => (window as unknown as { __game: G }).__game.state().screen === 'play');
  await page.waitForFunction(() => (window as unknown as { __game: G }).__game.state().run?.phase === 'verdict', null, { timeout: 20000 });
  expect((await game(page)).run!.played.length).toBe(1);
});

test('mute setting persists across reloads', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/en/');
  await page.waitForTimeout(300);
  await page.mouse.click(191, 46);
  await page.waitForTimeout(100);
  expect(await page.evaluate(() => localStorage.getItem('literally.v1'))).toContain('"muted":true');
  await page.reload();
  expect(await page.evaluate(() => localStorage.getItem('literally.v1'))).toContain('"muted":true');
});

test('sitemap, robots and privacy pages exist', async ({ request }) => {
  const sm = await (await request.get('/sitemap.xml')).text();
  for (const l of ['zh', 'en', 'fr', 'es']) expect(sm).toContain(`/${l}/`);
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap:');
  expect((await request.get('/zh/privacy.html')).status()).toBe(200);
});
