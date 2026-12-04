import { expect, test } from '@playwright/test';

test('real JSONPlaceholder keeps a new comment only until reload', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('main ul li')).toHaveCount(12);
  await page.getByRole('button', { name: 'Показать ещё' }).click();
  await expect(page.locator('main ul li')).toHaveCount(24);
  await page.goto('/post-1');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.goto('/post-1-comments');
  await expect(page.locator('main ul li')).toHaveCount(5);
  await page.getByRole('textbox', { name: /Имя/ }).fill('Smoke check');
  await page.getByRole('textbox', { name: /Электронная почта/ }).fill('smoke@example.com');
  await page.getByRole('textbox', { name: /Комментарий/ }).fill('Temporary JSONPlaceholder comment');
  await page.getByRole('button', { name: 'Отправить комментарий' }).click();
  await expect(page.locator('main ul li')).toHaveCount(6);
  await page.reload();
  await expect(page.locator('main ul li')).toHaveCount(5);
});
