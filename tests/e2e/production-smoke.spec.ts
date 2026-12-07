import { expect, test } from '@playwright/test';

const mockUrl = 'http://127.0.0.1:4319';

test.beforeEach(async ({ request }) => {
  const response = await request.post(`${mockUrl}/__control`, { data: { reset: true } });
  expect(response.ok()).toBeTruthy();
});

test('serves exact routes and submits a comment from the production client', async ({ page }) => {
  const home = await page.goto('/');
  expect(home?.status()).toBe(200);
  await expect(page.locator('main ul li')).toHaveCount(12);
  await page.getByRole('button', { name: 'Показать ещё' }).click();
  await expect(page.locator('main ul li')).toHaveCount(24);

  const post = await page.goto('/post-1');
  expect(post?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Тестовая публикация 1');
  await expect(page.locator('main')).toContainText('Полный текст публикации 1.');

  const comments = await page.goto('/post-1-comments');
  expect(comments?.status()).toBe(200);
  await expect(page.locator('main ul li')).toHaveCount(2);
  await expect(page.locator('main ul li').first()).toContainText('Комментарий 1-1');

  await page.getByRole('textbox', { name: /Имя/ }).fill('Production author');
  await page.getByRole('textbox', { name: /Электронная почта/ }).fill('production@example.com');
  await page.getByRole('textbox', { name: /Комментарий/ }).fill('Production smoke comment');
  await page.getByRole('button', { name: 'Отправить комментарий' }).click();
  await expect(page.locator('main ul li')).toHaveCount(3);
  await expect(page.locator('main ul li').first()).toContainText('Production smoke comment');
});

test('returns HTTP 404 for invalid and missing post IDs', async ({ page }) => {
  for (const route of ['/post-0', '/post-999999-comments']) {
    const response = await page.goto(route);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'Страница не найдена' })).toBeVisible();
  }
});

test('fetches each post only once for metadata and page content', async ({ page, request }) => {
  for (const [route, title] of [
    ['/post-2', 'Тестовая публикация 2 · Публикации'],
    ['/post-2-comments', 'Комментарии: Тестовая публикация 2 · Публикации'],
  ]) {
    await request.post(`${mockUrl}/__control`, { data: { reset: true } });
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(title);

    const metrics = await request.post(`${mockUrl}/__control`, { data: {} });
    expect((await metrics.json()).postRequests).toBe(1);
  }
});

test('keeps streamed MUI styles in the document head across loaded and fallback states', async ({ request }) => {
  const cases = [
    { route: '/', control: {} },
    { route: '/', control: { posts: 'empty' } },
    { route: '/', control: { posts: 'error' } },
    { route: '/post-1-comments', control: {} },
    { route: '/post-1-comments', control: { comments: 'empty' } },
    { route: '/post-1-comments', control: { comments: 'error' } },
  ];

  for (const { route, control } of cases) {
    const configured = await request.post(`${mockUrl}/__control`, { data: { reset: true, ...control } });
    expect(configured.ok()).toBeTruthy();

    const response = await request.get(route);
    expect(response.status()).toBe(200);
    const html = await response.text();
    const bodyStart = html.indexOf('<body');
    expect(bodyStart, `Missing body on ${route} with ${JSON.stringify(control)}`).toBeGreaterThan(-1);
    expect(html.slice(0, bodyStart)).toMatch(/<style\b[^>]*data-emotion=/);
    expect(html.slice(bodyStart), `Late MUI style on ${route} with ${JSON.stringify(control)}`)
      .not.toMatch(/<style\b[^>]*data-emotion=/);
  }
});
