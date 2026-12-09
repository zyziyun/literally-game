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

test.describe('follow card on X', () => {
  const toOver = (p: Page) => p.evaluate(() => (window as unknown as { __game: { goTo(s: string): void } }).__game.goTo('over'));
  for (const [w, h] of [[375, 812], [1280, 800]] as const) {
    test(`hidden on load, shown after a result, stays dismissed (${w}x${h})`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.goto('/en/');
      await page.waitForTimeout(300);
      const card = page.locator('#xcard');
      expect(await card.isVisible()).toBe(false);
      await toOver(page);
      await page.waitForTimeout(500);
      // Not on first paint of the result either.
      expect(await card.isVisible()).toBe(false);
      await expect(card).toBeVisible({ timeout: 5000 });
      const link = card.locator('a.follow');
      expect(await link.getAttribute('href')).toBe('https://x.com/Wendy_YunZi');
      expect(await link.getAttribute('target')).toBe('_blank');
      expect(await link.getAttribute('rel')).toContain('noopener');
      await expect(card).toContainText('@Wendy_YunZi');
      // Sits inside the viewport and above the ad slot at the bottom.
      const box = (await card.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(w);
      expect(box.y + box.height).toBeLessThanOrEqual(h - 72);
      await card.getByRole('button', { name: 'Close' }).click();
      await expect(card).toBeHidden();
      expect(await page.evaluate(() => localStorage.getItem('xcard:dismissed'))).toBe('1');
      await page.reload();
      await page.waitForTimeout(300);
      await toOver(page);
      await page.waitForTimeout(3500);
      expect(await card.isVisible()).toBe(false);
    });
  }

  test('Esc closes it, keyboard reaches it, and leaving the result hides it', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/zh/');
    await page.waitForTimeout(300);
    await toOver(page);
    const card = page.locator('#xcard');
    await expect(card).toBeVisible({ timeout: 5000 });
    await expect(card).toContainText('关注 @Wendy_YunZi');
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.activeElement?.classList.contains('follow'))).toBe(true);
    await page.keyboard.press('Escape');
    await expect(card).toBeHidden();
    expect((await game(page)).screen).toBe('over');
  });

  test('menu after a result takes the card away without dismissing it', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/en/');
    await page.waitForTimeout(300);
    await toOver(page);
    const card = page.locator('#xcard');
    await expect(card).toBeVisible({ timeout: 5000 });
    await page.evaluate(() => (window as unknown as { __game: { goTo(s: string): void } }).__game.goTo('menu'));
    await expect(card).toBeHidden();
    expect(await page.evaluate(() => localStorage.getItem('xcard:dismissed'))).toBeNull();
  });
});
