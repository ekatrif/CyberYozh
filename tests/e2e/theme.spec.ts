import { expect, test, type Page } from '@playwright/test';

const mockUrl = 'http://127.0.0.1:4319';

function contrastRatio(foreground: string, background: string) {
  const luminance = (color: string) => {
    const channels = color.match(/\d+(?:\.\d+)?/g)?.slice(0, 3).map(Number);
    if (!channels || channels.length !== 3) throw new Error(`Invalid color: ${color}`);
    const linear = channels.map((channel) => {
      const value = channel / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
  };
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

async function chooseTheme(page: Page, label: string) {
  await page.getByRole('combobox', { name: 'Тема' }).click();
  await page.getByRole('option', { name: label }).click();
}

test('system mode follows the browser preference without a hydration error', async ({ page }) => {
  const hydrationErrors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' && /hydrat|did not match|extra attributes/i.test(message.text())) {
      hydrationErrors.push(message.text());
    }
  });

  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(17, 25, 35)');
  await expect(page.getByRole('combobox', { name: 'Тема' })).toContainText('Системная');

  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveClass(/light/);
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(247, 244, 238)');
  expect(hydrationErrors).toEqual([]);
});

test('manual mode survives navigation and reload on the exact post routes', async ({ page }) => {
  await page.goto('/');
  await chooseTheme(page, 'Тёмная');
  await expect(page.locator('html')).toHaveClass(/dark/);
  expect(await page.evaluate(() => localStorage.getItem('mui-mode'))).toBe('dark');

  await page.goto('/post-2');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Тестовая публикация 2');
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.goto('/post-2-comments');
  await expect(page.locator('main li')).toHaveCount(2);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.getByRole('combobox', { name: 'Тема' })).toContainText('Тёмная');

  await chooseTheme(page, 'Светлая');
  await expect(page.locator('html')).toHaveClass(/light/);
  expect(await page.evaluate(() => localStorage.getItem('mui-mode'))).toBe('light');
  await chooseTheme(page, 'Системная');
  expect(await page.evaluate(() => localStorage.getItem('mui-mode'))).toBe('system');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveClass(/dark/);
});

test('theme selector does not flash system mode when switching language', async ({ page }) => {
  await page.goto('/');
  await chooseTheme(page, 'Тёмная');
  await expect(page.getByRole('combobox', { name: 'Тема' })).toContainText('Тёмная');

  await page.evaluate(() => {
    const state = window as Window & { themeLabels?: string[] };
    const labels: string[] = [];
    const record = () => {
      const label = document.querySelector('header [role="combobox"]')?.textContent?.trim();
      if (label && labels.at(-1) !== label) labels.push(label);
    };
    record();
    new MutationObserver(record).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    state.themeLabels = labels;
  });

  await page.getByRole('combobox', { name: 'Язык: Русский' }).click();
  await page.getByRole('option', { name: 'English' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page).toHaveTitle('Posts');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', 'Posts and discussions');
  await expect(page.getByRole('combobox', { name: 'Theme' })).toContainText('Dark');
  await expect(page.locator('html')).toHaveClass(/dark/);

  await page.getByRole('combobox', { name: 'Theme' }).click();
  await page.getByRole('option', { name: 'Light' }).click();
  await page.getByRole('combobox', { name: 'Language: English' }).click();
  await page.getByRole('option', { name: 'Русский' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await expect(page).toHaveTitle('Публикации');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', 'Публикации и обсуждения');
  await expect(page.getByRole('combobox', { name: 'Тема' })).toContainText('Светлая');
  await expect(page.locator('html')).toHaveClass(/light/);
  expect(await page.evaluate(() => (window as Window & { themeLabels?: string[] }).themeLabels)).toEqual([
    'Тёмная', 'Dark', 'Light', 'Светлая',
  ]);
});

test('theme control works by keyboard on mobile and styles the form', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/post-2-comments');
  await expect(page.locator('main li')).toHaveCount(2);
  await page.keyboard.press('Tab');
  await expect(page.locator('header a')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('combobox', { name: 'Тема' })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.locator('main section')).toHaveCSS('background-color', 'rgb(27, 38, 52)');
  await expect(page.getByRole('textbox', { name: /Имя/ }).locator('..')).toHaveCSS('background-color', 'rgb(27, 38, 52)');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('dark cards keep their hover and focus feedback', async ({ page }) => {
  await page.goto('/');
  await chooseTheme(page, 'Тёмная');
  const card = page.locator('main li.post-card').first();
  await card.hover();
  await expect(card).toHaveCSS('border-color', 'rgb(168, 196, 255)');
  await expect(card).toHaveCSS('box-shadow', /rgba\(0, 0, 0, 0\.3\)/);
  await page.mouse.move(0, 0);
  await card.locator('a').focus();
  await expect(card).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, -4)');
  await expect(card).toHaveCSS('box-shadow', /rgba\(0, 0, 0, 0\.3\)/);
});

test('dark theme keeps feedback and form controls readable', async ({ page, request }) => {
  await request.post(`${mockUrl}/__control`, { data: { reset: true } });
  await page.goto('/');
  await chooseTheme(page, 'Тёмная');

  const pageColors = await page.evaluate(() => ({
    foreground: getComputedStyle(document.querySelector('main h1')!).color,
    background: getComputedStyle(document.body).backgroundColor,
  }));
  expect(contrastRatio(pageColors.foreground, pageColors.background)).toBeGreaterThan(7);

  await request.post(`${mockUrl}/__control`, { data: { posts: 'empty' } });
  await page.goto('/');
  await expect(page.getByRole('alert').filter({ hasText: 'Публикаций пока нет.' })).toBeVisible();
  await expect(page.locator('html')).toHaveClass(/dark/);

  await request.post(`${mockUrl}/__control`, { data: { posts: 'error' } });
  await page.goto('/');
  await expect(page.locator('main [role="alert"]')).toContainText('Не удалось загрузить публикации');

  await request.post(`${mockUrl}/__control`, { data: { reset: true } });
  await page.goto('/post-2-comments');
  const button = page.getByRole('button', { name: 'Отправить комментарий' });
  const buttonColors = await button.evaluate((element) => ({
    foreground: getComputedStyle(element).color,
    background: getComputedStyle(element).backgroundColor,
  }));
  expect(contrastRatio(buttonColors.foreground, buttonColors.background)).toBeGreaterThan(4.5);

  let releaseSubmit: (() => void) | undefined;
  let markSubmitStarted!: () => void;
  const submitStarted = new Promise<void>((resolve) => { markSubmitStarted = resolve; });
  await page.route(`${mockUrl}/posts/2/comments`, async (route) => {
    if (route.request().method() === 'POST') {
      await new Promise<void>((resolve) => {
        releaseSubmit = resolve;
        markSubmitStarted();
      });
    }
    await route.continue();
  });

  await page.getByRole('textbox', { name: /Имя/ }).fill('Тестовый автор');
  await page.getByRole('textbox', { name: /Электронная почта/ }).fill('theme@example.com');
  await page.getByRole('textbox', { name: /Комментарий/ }).fill('Тест тёмной темы');
  await button.click();
  await submitStarted;
  const pendingButton = page.locator('main form button[type="submit"]');
  try {
    await expect(pendingButton).toBeDisabled();
    await expect(pendingButton).toHaveText('Отправка…');
  } finally {
    releaseSubmit?.();
  }
  await expect(page.locator('main li')).toHaveCount(3);
  await expect(page.getByText('Комментарий добавлен.')).toBeVisible();
  await expect(page.locator('html')).toHaveClass(/dark/);
});
