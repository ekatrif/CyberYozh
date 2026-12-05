import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const outputDir = join(process.cwd(), 'docs', 'screenshots');
const mockUrl = 'http://127.0.0.1:4319';

async function capture(page: Page, filename: string) {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await page.screenshot({
    path: join(outputDir, filename),
    type: 'jpeg',
    quality: 86,
    animations: 'disabled',
    caret: 'hide',
  });
}

test('capture the main pages with synthetic data', async ({ page, request }) => {
  const reset = await request.post(`${mockUrl}/__control`, { data: { reset: true } });
  expect(reset.ok()).toBeTruthy();
  await mkdir(outputDir, { recursive: true });
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('main li')).toHaveCount(12);
  await capture(page, 'home-desktop.jpg');

  await page.setViewportSize({ width: 390, height: 844 });
  await capture(page, 'home-mobile.jpg');
  await page.getByRole('combobox', { name: 'Язык: Русский' }).click();
  await expect(page.getByRole('option', { name: 'English' })).toBeVisible();
  await capture(page, 'language-menu-mobile.jpg');
  await page.keyboard.press('Escape');

  await page.setViewportSize({ width: 1440, height: 600 });
  await page.goto('/post-2');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Тестовая публикация 2');
  await capture(page, 'post-desktop.jpg');

  await page.setViewportSize({ width: 1440, height: 1350 });
  await page.goto('/post-2-comments');
  await expect(page.locator('main li')).toHaveCount(2);
  await capture(page, 'comments-desktop.jpg');

  await page.getByRole('combobox', { name: 'Тема' }).click();
  await page.getByRole('option', { name: 'Тёмная' }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    window.scrollTo(0, 0);
  });
  await capture(page, 'comments-dark-desktop.jpg');

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('main li')).toHaveCount(12);
  await capture(page, 'home-dark-desktop.jpg');

  await page.setViewportSize({ width: 390, height: 844 });
  await capture(page, 'home-dark-mobile.jpg');

  await page.setViewportSize({ width: 1440, height: 600 });
  await page.goto('/post-2');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Тестовая публикация 2');
  await capture(page, 'post-dark-desktop.jpg');

  await page.getByRole('combobox', { name: 'Язык: Русский' }).click();
  await page.getByRole('option', { name: 'English' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.getByRole('combobox', { name: 'Theme' }).click();
  await page.getByRole('option', { name: 'Light' }).click();
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Post feed');
  await page.setViewportSize({ width: 1440, height: 900 });
  await capture(page, 'home-en-desktop.jpg');

  await page.setViewportSize({ width: 390, height: 844 });
  await capture(page, 'home-en-mobile.jpg');

  await page.setViewportSize({ width: 1440, height: 1350 });
  await page.goto('/post-2-comments');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Comments');
  await capture(page, 'comments-en-desktop.jpg');
});
