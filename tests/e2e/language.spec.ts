import { expect, test } from '@playwright/test';

const mockUrl = 'http://127.0.0.1:4319';

test.beforeEach(async ({ request }) => {
  const response = await request.post(`${mockUrl}/__control`, { data: { reset: true } });
  expect(response.ok()).toBeTruthy();
});

test.describe('first visit language', () => {
  test.use({ locale: 'en-US' });

  test('uses browser language and keeps an explicit choice', async ({ page, request }) => {
    for (const [route, title] of [
      ['/', 'Posts'],
      ['/post-2', 'Тестовая публикация 2 · Posts'],
      ['/post-2-comments', 'Comments: Тестовая публикация 2 · Posts'],
    ]) {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      expect(await response?.text()).toMatch(/<html[^>]*lang="en"/);
      await expect(page).toHaveTitle(title);
    }

    const missing = await page.goto('/post-0');
    expect(missing?.status()).toBe(404);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    await page.context().addCookies([{ name: 'ui-locale', value: 'ru', url: 'http://127.0.0.1:4320' }]);
    await page.goto('/post-2-comments');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Комментарии');

    await page.context().addCookies([{ name: 'ui-locale', value: 'de', url: 'http://127.0.0.1:4320' }]);
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    const fallback = await request.get('http://127.0.0.1:4320/', {
      headers: { 'Accept-Language': 'de-DE,fr-FR;q=0.9' },
    });
    expect(fallback.status()).toBe(200);
    expect(await fallback.text()).toMatch(/<html[^>]*lang="ru"/);
  });
});

test('renders the selected language in initial HTML, metadata, and every exact route', async ({ page }) => {
  await page.context().addCookies([{ name: 'ui-locale', value: 'en', url: 'http://127.0.0.1:4320' }]);

  for (const [route, heading, title, description] of [
    ['/', 'Post feed', 'Posts', 'Posts and discussions'],
    ['/post-2', 'Тестовая публикация 2', 'Тестовая публикация 2 · Posts', 'Полный текст публикации 2. Это предложение делает проверку текста однозначной.'],
    ['/post-2-comments', 'Comments', 'Comments: Тестовая публикация 2 · Posts', 'Comments: Тестовая публикация 2'],
  ]) {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    expect(await response?.text()).toMatch(/<html[^>]*lang="en"/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    await expect(page).toHaveTitle(title);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', description);
    if (route !== '/') {
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
      await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', description);
    }
    await expect(page.getByRole('combobox', { name: 'Language: English' })).toContainText('EN');
  }

  await expect(page.getByRole('combobox', { name: 'Language: English' }).locator('[aria-hidden="true"]')).toHaveText('🇬🇧');

  await page.goto('/post-0');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  await page.context().addCookies([{ name: 'ui-locale', value: 'ru', url: 'http://127.0.0.1:4320' }]);
  await page.goto('/post-2');
  await expect(page).toHaveTitle('Тестовая публикация 2 · Публикации');
  await page.goto('/post-2-comments');
  await expect(page).toHaveTitle('Комментарии: Тестовая публикация 2 · Публикации');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', 'Комментарии: Тестовая публикация 2');
});

test('switches both ways, keeps the current post ID and survives reload', async ({ page }) => {
  await page.goto('/post-2-comments');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await page.getByRole('combobox', { name: 'Язык: Русский' }).click();
  await expect(page.getByRole('option', { name: 'Русский' })).toBeVisible();
  await expect(page.getByRole('option', { name: 'English' })).toBeVisible();
  await page.getByRole('option', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/post-2-comments$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Comments');
  await expect(page.getByText('Комментарий 2-1')).toBeVisible();
  expect((await page.context().cookies()).find((cookie) => cookie.name === 'ui-locale')?.value).toBe('en');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.getByRole('combobox', { name: 'Language: English' }).click();
  await page.getByRole('option', { name: 'Русский' }).click();
  await expect(page).toHaveURL(/\/post-2-comments$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Комментарии');
});

test('translates loading feedback, empty and error states, and POST result', async ({ page, request }) => {
  await page.context().addCookies([{ name: 'ui-locale', value: 'en', url: 'http://127.0.0.1:4320' }]);
  await page.goto('/');
  await page.getByRole('button', { name: 'Show More' }).click();
  await expect(page.locator('main li')).toHaveCount(24);

  await request.post(`${mockUrl}/__control`, { data: { posts: 'empty' } });
  await page.goto('/');
  await expect(page.getByText('There are no posts yet.')).toBeVisible();
  await request.post(`${mockUrl}/__control`, { data: { posts: 'error' } });
  await page.goto('/');
  await expect(page.locator('main [role="alert"]')).toContainText('Could not load posts.');
  await expect(page.locator('main [role="alert"]')).toContainText('The service returned an error.');
  await expect(page.getByRole('link', { name: 'Retry loading' })).toHaveAttribute('href', '/');

  await request.post(`${mockUrl}/__control`, { data: { reset: true } });
  await request.post(`${mockUrl}/__control`, { data: { post: 'error' } });
  await page.goto('/post-2');
  await expect(page.locator('main [role="alert"]')).toContainText('Could not load the post.');

  await request.post(`${mockUrl}/__control`, { data: { reset: true } });
  await request.post(`${mockUrl}/__control`, { data: { comments: 'empty' } });
  await page.goto('/post-2-comments');
  await expect(page.getByRole('alert').filter({ hasText: 'There are no comments yet.' })).toBeVisible();
  await request.post(`${mockUrl}/__control`, { data: { comments: 'error' } });
  await page.goto('/post-2-comments');
  await expect(page.locator('main [role="alert"]')).toContainText('Could not load comments.');

  await request.post(`${mockUrl}/__control`, { data: { reset: true } });
  await request.post(`${mockUrl}/__control`, { data: { submit: 'error-once' } });
  await page.goto('/post-2-comments');
  await page.getByRole('textbox', { name: 'Name' }).fill('New author');
  await page.getByRole('textbox', { name: 'Email' }).fill('author@example.com');
  await page.getByRole('textbox', { name: 'Comment', exact: true }).fill('New API comment');
  await page.getByRole('button', { name: 'Send comment' }).click();
  await expect(page.locator('main [role="alert"]')).toContainText('Could not send your comment.');
  await expect(page.getByRole('textbox', { name: 'Comment', exact: true })).toHaveValue('New API comment');
  await page.getByRole('button', { name: 'Send comment' }).click();
  await expect(page.getByText('Comment added.')).toBeVisible();
  await expect(page.locator('main li').first()).toContainText('New API comment');
});

test('language control works by keyboard without mobile overflow', async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await expect(page.getByRole('combobox', { name: 'Язык: Русский' })).toBeVisible();
  }
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('combobox', { name: 'Язык: Русский' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('option', { name: 'English' })).toBeVisible();
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page).toHaveURL(/\/$/);
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

for (const language of [
  {
    code: 'ru',
    name: 'Имя',
    email: 'Электронная почта',
    comment: 'Комментарий',
    submit: 'Отправить комментарий',
    required: 'Укажите электронную почту.',
    invalid: 'Введите корректный адрес электронной почты.',
  },
  {
    code: 'en',
    name: 'Name',
    email: 'Email',
    comment: 'Comment',
    submit: 'Send comment',
    required: 'Enter your email address.',
    invalid: 'Enter a valid email address.',
  },
]) {
  test(`shows localized form validation without a browser popup (${language.code})`, async ({ page }) => {
    await page.context().addCookies([{ name: 'ui-locale', value: language.code, url: 'http://127.0.0.1:4320' }]);
    await page.goto('/post-2-comments');
    const form = page.locator('main form');
    await expect(form).toHaveAttribute('novalidate', '');
    await page.getByRole('textbox', { name: language.name }).fill('Author');
    await page.getByRole('textbox', { name: language.comment, exact: true }).fill('A comment');
    await page.getByRole('button', { name: language.submit }).click();
    await expect(form).toContainText(language.required);
    await expect(page.getByRole('textbox', { name: language.email })).toBeFocused();

    await page.getByRole('textbox', { name: language.email }).fill('invalid-email');
    await page.getByRole('button', { name: language.submit }).click();
    await expect(form).toContainText(language.invalid);
    await expect(page.getByRole('textbox', { name: language.email })).toBeFocused();
    await page.getByRole('textbox', { name: language.email }).fill('author@example.com');
    await page.getByRole('button', { name: language.submit }).click();
    await expect(page.locator('main li')).toHaveCount(3);
  });
}
