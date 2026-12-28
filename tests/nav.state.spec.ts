import { test, expect } from '@playwright/test';
import path from 'path';

function fileUrl() {
  return 'file://' + path.resolve(process.cwd(), 'index.html');
}

test('nav aria-current updates on scroll for Experience and About', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(fileUrl());
  await page.waitForLoadState('load');

  // Initially near top; Experience may not yet be current
  await page.locator('#experience').scrollIntoViewIfNeeded();
  await page.waitForTimeout(150);
  await expect(page.locator('nav a[href="#experience"][aria-current="page"]')).toHaveCount(1);

  await page.locator('#about').scrollIntoViewIfNeeded();
  await page.waitForTimeout(150);
  await expect(page.locator('nav a[href="#about"][aria-current="page"]')).toHaveCount(1);
});

test('keyboard activation marks just the requested section at the page end', async ({ page }) => {
    await page.goto(fileUrl());
    for (const id of ['about', 'contact', 'about']) {
        await page.locator('nav a[href="#' + id + '"]').press('Enter');
        await expect(page.locator('nav [aria-current]')).toHaveAttribute('href', '#' + id);
    }
});

test('large navigation labels fit at 320px and named roles retain section semantics', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 812 });
    await page.goto(fileUrl());
    await page.addStyleTag({ content: '.nav-links a { font-size: 32px }' });
    await expect(page.locator('.role-segments[role="list"]')).toHaveCount(0);
    await expect(page.getByRole('region', { name: /Principal Software Engineer \(Wonder\)/ })).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Michael Liquori');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await expect(page.getByRole('link', { name: 'Contact', exact: true })).toBeInViewport({ ratio: 1 });
});
