import { test, expect } from '@playwright/test';
import path from 'path';

const viewports = [
  { width: 375, height: 800 },
  { width: 768, height: 1024 },
  { width: 1200, height: 800 },
];

for (const viewport of viewports) {
  test(`Project media fits and aligns at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('file://' + path.resolve(process.cwd(), 'index.html'));
    const cards = page.locator('article.project-card');
    await expect(cards).toHaveCount(3);
    const slots: number[] = [];
    for (const card of await cards.all()) {
      const content = card.locator('.project-content');
      const slot = card.locator('.project-media');
      const artwork = slot.locator('img, video, svg').first();
      await artwork.scrollIntoViewIfNeeded();
      await expect(artwork).toBeVisible();
      const [c, p, m, a] = await Promise.all([
        card.boundingBox(), content.boundingBox(), slot.boundingBox(), artwork.boundingBox(),
      ]);
      expect(c && p && m && a).toBeTruthy();
      if (!c || !p || !m || !a) throw new Error('Missing project geometry');
      slots.push(m.width);
      expect(m.x).toBeGreaterThanOrEqual(c.x - 2);
      expect(m.x + m.width).toBeLessThanOrEqual(c.x + c.width + 2);
      expect(a.x).toBeGreaterThanOrEqual(m.x - 2);
      expect(a.x + a.width).toBeLessThanOrEqual(m.x + m.width + 2);
      const isBrand = await artwork.evaluate(el => Boolean(el.closest('.brand-lockup--card')));
      if (isBrand) {
        // The brand mark is deliberately smaller than the screenshots.
        expect(a.width).toBeLessThanOrEqual(viewport.width <= 832 ? 104 : 150);
        expect(a.width).toBeGreaterThan(80);
      } else {
        expect(a.width).toBeCloseTo(m.width, 0);
      }
      expect(a.width / a.height).toBeGreaterThan(0.5);
      expect(a.width / a.height).toBeLessThan(3);
      if (viewport.width <= 832) {
        expect(m.y).toBeGreaterThanOrEqual(p.y + p.height - 2);
        expect(m.width).toBeLessThanOrEqual(360);
      } else {
        expect(m.x).toBeGreaterThan(p.x + p.width);
        expect(m.width).toBeLessThanOrEqual(245);
      }
    }
    expect(Math.max(...slots) - Math.min(...slots)).toBeLessThanOrEqual(2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  });
}
