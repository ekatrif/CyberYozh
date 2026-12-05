import { expect, test } from '@playwright/test';

const mockUrl = 'http://127.0.0.1:4319';
const items = (page: import('@playwright/test').Page) => page.locator('main ul li');

async function visiblePostSkeletonSnapshot(page: import('@playwright/test').Page, limit: number) {
  const snapshot = await page.waitForFunction((count) => {
    const cards = [...document.querySelectorAll<HTMLElement>('main [aria-hidden="true"] .MuiCard-root')];
    if (cards.length !== 12 || !cards[0]?.getClientRects().length) return false;
    const status = document.querySelector('main [role="status"]');
    if (!status?.textContent?.includes('Загрузка публикаций')) return false;

    return {
      rects: cards.slice(0, count).map((card) => {
        const { y, height } = card.getBoundingClientRect();
        return { y, height };
      }),
      statusHidden: status.classList.contains('visually-hidden'),
      animations: cards[0].querySelector('.MuiSkeleton-root')?.getAnimations({ subtree: true }).length ?? -1,
      scrollWidth: document.documentElement.scrollWidth,
    };
  }, limit);
  const value = await snapshot.jsonValue();
  if (!value) throw new Error('Visible post skeletons were not captured');
  return value;
}

test.beforeEach(async ({ request }) => {
  const response = await request.post(`${mockUrl}/__control`, { data: { reset: true } });
  expect(response.ok()).toBeTruthy();
});

test('loads 12, 24, then 36 unique posts', async ({ page }) => {
  await page.goto('/');
  await expect(items(page)).toHaveCount(12);
  await page.getByRole('button', { name: 'Показать ещё' }).click();
  await expect(items(page)).toHaveCount(24);
  await page.getByRole('button', { name: 'Показать ещё' }).click();
  await expect(items(page)).toHaveCount(36);

  const hrefs = await page.locator('main li .post-link').evaluateAll((links) =>
    links.map((link) => link.getAttribute('href')),
  );
  expect(hrefs).toEqual(Array.from({ length: 36 }, (_, index) => `/post-${index + 1}`));
});

test('omits overlapping IDs and advances by the fetched page size', async ({ page, request }) => {
  await page.goto('/');
  await expect(items(page)).toHaveCount(12);
  await request.post(`${mockUrl}/__control`, { data: { posts: 'overlap-once' } });

  await page.getByRole('button', { name: 'Показать ещё' }).click();
  await expect(items(page)).toHaveCount(23);
  await page.getByRole('button', { name: 'Показать ещё' }).click();
  await expect(items(page)).toHaveCount(35);

  const hrefs = await page.locator('main li .post-link').evaluateAll((links) =>
    links.map((link) => link.getAttribute('href')),
  );
  expect(hrefs).toEqual([
    ...Array.from({ length: 23 }, (_, index) => `/post-${index + 1}`),
    ...Array.from({ length: 12 }, (_, index) => `/post-${index + 25}`),
  ]);
});

test('rejects repeated IDs in the first page and recovers on retry', async ({ page, request }) => {
  await request.post(`${mockUrl}/__control`, { data: { posts: 'duplicate-initial' } });
  await page.goto('/');
  await expect(page.locator('main [role="alert"]')).toContainText('Сервис вернул некорректные данные.');
  await expect(items(page)).toHaveCount(0);

  await request.post(`${mockUrl}/__control`, { data: { posts: 'ok' } });
  await page.getByRole('link', { name: 'Повторить загрузку' }).click();
  await expect(items(page)).toHaveCount(12);
});

test('shows distinct accessible skeletons while posts and comments stream', async ({ page, request }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await request.post(`${mockUrl}/__control`, { data: { posts: 'slow-layout' } });
  await page.goto('/', { waitUntil: 'commit' });

  const postsStatus = page.getByRole('status').filter({ hasText: 'Загрузка публикаций…' });
  const snapshot = await visiblePostSkeletonSnapshot(page, 1);
  expect(snapshot.statusHidden).toBe(true);
  expect(snapshot.scrollWidth).toBeLessThanOrEqual(320);
  expect(snapshot.animations).toBe(0);
  await expect(items(page)).toHaveCount(12);
  await expect(postsStatus).toHaveCount(0);
  const postRect = await page.locator('main li.post-card').first().boundingBox();
  expect(postRect).not.toBeNull();
  expect(Math.abs(postRect!.y - snapshot.rects[0].y)).toBeLessThan(1);
  expect(Math.abs(postRect!.height - snapshot.rects[0].height)).toBeLessThan(1);

  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await request.post(`${mockUrl}/__control`, { data: { comments: 'slow' } });
  await page.goto('/post-1-comments', { waitUntil: 'commit' });

  const commentsStatus = page.getByRole('status').filter({ hasText: 'Загрузка комментариев…' });
  await expect(commentsStatus).toBeVisible();
  const commentSkeletons = page.locator('main [aria-hidden="true"] .MuiCard-root');
  await expect(commentSkeletons).toHaveCount(3);
  await expect(commentSkeletons.first()).toHaveCSS('background-color', 'rgb(27, 38, 52)');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await expect(items(page)).toHaveCount(2);
  await expect(commentsStatus).toHaveCount(0);
});

test('post skeletons keep the desktop grid geometry during loading', async ({ page, request }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await request.post(`${mockUrl}/__control`, { data: { posts: 'slow-layout' } });
  await page.goto('/', { waitUntil: 'commit' });

  const { rects: skeletonRects } = await visiblePostSkeletonSnapshot(page, 3);

  await expect(items(page)).toHaveCount(12);
  const postRects = await page.locator('main li.post-card').evaluateAll((cards) => cards.slice(0, 3).map((card) => {
    const { y, height } = card.getBoundingClientRect();
    return { y, height };
  }));
  for (let index = 0; index < skeletonRects.length; index += 1) {
    expect(Math.abs(postRects[index].y - skeletonRects[index].y)).toBeLessThan(1);
    expect(Math.abs(postRects[index].height - skeletonRects[index].height)).toBeLessThan(1);
  }
});

test('opens both exact post routes with the selected post and comments', async ({ page }) => {
  await page.goto('/post-2');
  await expect(page).toHaveURL(/\/post-2$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Тестовая публикация 2');
  await expect(page.locator('main .MuiCard-root')).toContainText('Полный текст публикации 2.');
  await page.getByRole('link', { name: 'Смотреть комментарии' }).click();
  await expect(page).toHaveURL(/\/post-2-comments$/);
  await expect(items(page)).toHaveCount(2);
  await expect(items(page).first()).toContainText('Комментарий 2-1');

  await page.goto('/post-1-comments');
  await expect(page).toHaveURL(/\/post-1-comments$/);
  await expect(items(page).first()).toContainText('Комментарий 1-1');
});

test('shows a submitted comment immediately and drops it after reload', async ({ page }) => {
  await page.goto('/post-1-comments');
  await expect(items(page)).toHaveCount(2);
  await page.getByRole('textbox', { name: /Имя/ }).fill('Новый автор');
  await page.getByRole('textbox', { name: /Электронная почта/ }).fill('new@example.com');
  await page.getByRole('textbox', { name: /Комментарий/ }).fill('Новый комментарий');
  await page.getByRole('button', { name: 'Отправить комментарий' }).click();
  await expect(items(page)).toHaveCount(3);
  await expect(items(page).first()).toContainText('Новый комментарий');
  await expect(page.getByText('Комментарий добавлен.')).toBeVisible();
  await page.reload();
  await expect(items(page)).toHaveCount(2);
  await expect(page.getByText('Новый комментарий')).toHaveCount(0);
});

test('rejects whitespace-only fields, trims submitted values, and resets after success', async ({ page }) => {
  await page.goto('/post-1-comments');
  const name = page.getByRole('textbox', { name: /Имя/ });
  const email = page.getByRole('textbox', { name: /Электронная почта/ });
  const body = page.getByRole('textbox', { name: /Комментарий/ });

  await name.fill('   ');
  await email.fill(' author@example.com ');
  await body.fill('   ');
  await page.getByRole('button', { name: 'Отправить комментарий' }).click();
  await expect(name).toBeFocused();
  await expect(page.locator('main form')).toContainText('Укажите имя.');
  await expect(items(page)).toHaveCount(2);

  await name.fill('  Автор  ');
  await body.fill('  Новый текст  ');
  await page.getByRole('button', { name: 'Отправить комментарий' }).click();
  await expect(items(page)).toHaveCount(3);
  await expect(items(page).first()).toContainText('Новый текст');
  await expect(items(page).first()).toContainText('Автор');
  await expect(name).toHaveValue('');
  await expect(email).toHaveValue('');
  await expect(body).toHaveValue('');
});

test('retains form fields after a failed POST and succeeds on retry', async ({ page, request }) => {
  await request.post(`${mockUrl}/__control`, { data: { submit: 'error-once' } });
  await page.goto('/post-1-comments');
  const name = page.getByRole('textbox', { name: /Имя/ });
  const email = page.getByRole('textbox', { name: /Электронная почта/ });
  const body = page.getByRole('textbox', { name: /Комментарий/ });
  await name.fill('Сохранённый автор');
  await email.fill('saved@example.com');
  await body.fill('Сохранённый текст');
  await page.getByRole('button', { name: 'Отправить комментарий' }).click();
  await expect(page.locator('main [role="alert"]')).toContainText('Не удалось отправить комментарий');
  await expect(name).toHaveValue('Сохранённый автор');
  await expect(email).toHaveValue('saved@example.com');
  await expect(body).toHaveValue('Сохранённый текст');
  await page.getByRole('button', { name: 'Отправить комментарий' }).click();
  await expect(items(page)).toHaveCount(3);
  await expect(items(page).first()).toContainText('Сохранённый текст');
});

test('keeps loaded posts after a network failure and retries the next page', async ({ page, request }) => {
  await page.goto('/');
  await expect(items(page)).toHaveCount(12);
  await request.post(`${mockUrl}/__control`, { data: { posts: 'drop-once' } });
  await page.getByRole('button', { name: 'Показать ещё' }).click();
  await expect(page.locator('main [role="alert"]')).toContainText('Не удалось загрузить следующие публикации');
  await expect(page.locator('main [role="alert"]')).toContainText('Проверьте подключение к сети');
  await expect(items(page)).toHaveCount(12);
  await page.getByRole('button', { name: 'Повторить' }).click();
  await expect(items(page)).toHaveCount(24);
});

test('recovers from a stalled next page without losing loaded posts', async ({ page, request }) => {
  await page.goto('/');
  await expect(items(page)).toHaveCount(12);
  await request.post(`${mockUrl}/__control`, { data: { posts: 'hang-once' } });
  await page.getByRole('button', { name: 'Показать ещё' }).click();
  await expect(page.getByRole('button', { name: 'Загрузка…' })).toBeDisabled();
  await expect(page.locator('main [role="alert"]')).toContainText(
    'Не удалось загрузить следующие публикации',
    { timeout: 12_000 },
  );
  await expect(page.locator('main [role="alert"]')).toContainText('Время ожидания истекло');
  await expect(items(page)).toHaveCount(12);
  await page.getByRole('button', { name: 'Повторить' }).click();
  await expect(items(page)).toHaveCount(24);
});

test('recovers from a stalled comment submission with the fields intact', async ({ page, request }) => {
  await page.goto('/post-1-comments');
  const name = page.getByRole('textbox', { name: /Имя/ });
  const email = page.getByRole('textbox', { name: /Электронная почта/ });
  const body = page.getByRole('textbox', { name: /Комментарий/ });
  await name.fill('Автор после тайм-аута');
  await email.fill('timeout@example.com');
  await body.fill('Текст после тайм-аута');
  await request.post(`${mockUrl}/__control`, { data: { submit: 'hang-once' } });
  await page.getByRole('button', { name: 'Отправить комментарий' }).click();
  await expect(page.getByRole('button', { name: 'Отправка…' })).toBeDisabled();
  await expect(page.locator('main [role="alert"]')).toContainText(
    'Не удалось отправить комментарий',
    { timeout: 12_000 },
  );
  await expect(page.locator('main [role="alert"]')).toContainText('Время ожидания истекло');
  await expect(name).toHaveValue('Автор после тайм-аута');
  await expect(email).toHaveValue('timeout@example.com');
  await expect(body).toHaveValue('Текст после тайм-аута');
  await page.getByRole('button', { name: 'Отправить комментарий' }).click();
  await expect(items(page)).toHaveCount(3);
  await expect(items(page).first()).toContainText('Текст после тайм-аута');
});

test('cancels a pending submission when leaving the comments page', async ({ page, request }) => {
  await page.goto('/post-1-comments');
  await page.getByRole('textbox', { name: /Имя/ }).fill('Автор');
  await page.getByRole('textbox', { name: /Электронная почта/ }).fill('author@example.com');
  await page.getByRole('textbox', { name: /Комментарий/ }).fill('Незавершённый текст');
  await request.post(`${mockUrl}/__control`, { data: { submit: 'hang-once' } });
  await page.getByRole('button', { name: 'Отправить комментарий' }).click();
  await expect(page.getByRole('button', { name: 'Отправка…' })).toBeDisabled();
  await page.getByRole('link', { name: 'К публикации' }).click();
  await expect(page).toHaveURL(/\/post-1$/);
  await expect.poll(async () => {
    const response = await request.post(`${mockUrl}/__control`, { data: {} });
    return (await response.json()).aborted;
  }).toBe(1);
  await expect(page.locator('main [role="alert"]')).toHaveCount(0);
});

test('cancels a pending next page when opening a post', async ({ page, request }) => {
  await page.goto('/');
  await expect(items(page)).toHaveCount(12);
  await request.post(`${mockUrl}/__control`, { data: { posts: 'hang-once' } });
  await page.getByRole('button', { name: 'Показать ещё' }).click();
  await expect(page.getByRole('button', { name: 'Загрузка…' })).toBeDisabled();
  await page.locator('main .post-link').first().click();
  await expect(page).toHaveURL(/\/post-1$/);
  await expect.poll(async () => {
    const response = await request.post(`${mockUrl}/__control`, { data: {} });
    return (await response.json()).aborted;
  }).toBe(1);
  await expect(page.locator('main [role="alert"]')).toHaveCount(0);
});

test('handles empty and failed server responses with retry', async ({ page, request }) => {
  await request.post(`${mockUrl}/__control`, { data: { posts: 'empty' } });
  await page.goto('/');
  await expect(page.getByRole('alert').filter({ hasText: 'Публикаций пока нет.' })).toBeVisible();

  await request.post(`${mockUrl}/__control`, { data: { posts: 'invalid' } });
  await page.goto('/');
  await expect(page.locator('main [role="alert"]')).toContainText('Сервис вернул некорректные данные');

  await request.post(`${mockUrl}/__control`, { data: { posts: 'error' } });
  await page.goto('/');
  await expect(page.locator('main [role="alert"]')).toContainText('Не удалось загрузить публикации');
  await request.post(`${mockUrl}/__control`, { data: { reset: true } });
  await page.getByRole('link', { name: 'Повторить загрузку' }).click();
  await expect(items(page)).toHaveCount(12);

  await request.post(`${mockUrl}/__control`, { data: { post: 'error' } });
  await page.goto('/post-1');
  await expect(page.locator('main [role="alert"]')).toContainText('Не удалось загрузить публикацию');
  await request.post(`${mockUrl}/__control`, { data: { reset: true } });
  await page.getByRole('link', { name: 'Повторить загрузку' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Тестовая публикация 1');

  await request.post(`${mockUrl}/__control`, { data: { comments: 'empty' } });
  await page.goto('/post-1-comments');
  await expect(page.getByRole('alert').filter({ hasText: 'Пока нет комментариев.' })).toBeVisible();
  await request.post(`${mockUrl}/__control`, { data: { comments: 'error' } });
  await page.goto('/post-1-comments');
  await expect(page.locator('main [role="alert"]')).toContainText('Не удалось загрузить комментарии');
  await request.post(`${mockUrl}/__control`, { data: { reset: true } });
  await page.getByRole('link', { name: 'Повторить загрузку' }).click();
  await expect(items(page)).toHaveCount(2);
});

test('reports a post failure on the comments route and retries that route', async ({ page, request }) => {
  await request.post(`${mockUrl}/__control`, { data: { post: 'error' } });
  await page.goto('/post-1-comments');
  await expect(page.locator('main [role="alert"]')).toContainText('Не удалось загрузить публикацию');
  await expect(page.locator('main [role="alert"]')).not.toContainText('Не удалось загрузить комментарии');
  await expect(page.getByRole('link', { name: 'Повторить загрузку' })).toHaveAttribute('href', '/post-1-comments');

  await request.post(`${mockUrl}/__control`, { data: { reset: true } });
  await page.getByRole('link', { name: 'Повторить загрузку' }).click();
  await expect(page).toHaveURL(/\/post-1-comments$/);
  await expect(items(page)).toHaveCount(2);
});

test('announces a slow post transition on both routes', async ({ page, request }) => {
  await page.goto('/');
  await request.post(`${mockUrl}/__control`, { data: { post: 'slow' } });

  const postLink = page.locator('main .post-link').first();
  const openPost = postLink.click();
  await expect(postLink.getByRole('status')).toHaveText('Загрузка…');
  await openPost;
  await expect(page).toHaveURL(/\/post-1$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Тестовая публикация 1');

  const commentsLink = page.locator('main a[href="/post-1-comments"]');
  const openComments = commentsLink.click();
  await expect(commentsLink.getByRole('status')).toHaveText('Загрузка комментариев…');
  await openComments;
  await expect(page).toHaveURL(/\/post-1-comments$/);
  await expect(items(page)).toHaveCount(2);
});

test('returns 404 for invalid or missing IDs', async ({ page }) => {
  for (const route of ['/post-0', '/post-abc', '/post-999999', '/post-01-comments']) {
    const response = await page.goto(route);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'Страница не найдена' })).toBeVisible();
  }
});

test('keeps HTTP 404 on both direct routes when the missing post responds slowly', async ({ page, request }) => {
  await request.post(`${mockUrl}/__control`, { data: { post: 'slow' } });

  for (const route of ['/post-999999', '/post-999999-comments']) {
    const response = await page.goto(route);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'Страница не найдена' })).toBeVisible();
  }
});

test('supports mobile widths and keyboard navigation', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  await expect(items(page)).toHaveCount(12);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.keyboard.press('Tab');
  await expect(page.locator('header a')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('combobox', { name: 'Тема' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('combobox', { name: 'Язык: Русский' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('main li .post-link').first()).toBeFocused();
  await expect(items(page).first()).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, -4)');
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
