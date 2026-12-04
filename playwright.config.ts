import { defineConfig } from '@playwright/test';

const captureScreenshots = process.env.CAPTURE_SCREENSHOTS === '1';
const live = !captureScreenshots && process.env.E2E_LIVE === '1';
const appUrl = 'http://127.0.0.1:4320';
const mockUrl = 'http://127.0.0.1:4319';

export default defineConfig({
  testDir: './tests/e2e',
  testMatch: captureScreenshots ? '**/screenshots.capture.ts' : live ? '**/live-smoke.spec.ts' : '**/*.spec.ts',
  testIgnore: captureScreenshots || live ? [] : ['**/live-smoke.spec.ts'],
  workers: 1,
  fullyParallel: false,
  timeout: 30_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: {
    baseURL: appUrl,
    browserName: 'chromium',
    locale: 'ru-RU',
    headless: true,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: [
    ...(live ? [] : [{
      command: 'node tests/e2e/mock-api.mjs',
      url: `${mockUrl}/__health`,
      reuseExistingServer: false,
      timeout: 30_000,
    }]),
    {
      command: 'npm run dev -- --hostname 127.0.0.1 --port 4320',
      url: appUrl,
      reuseExistingServer: false,
      timeout: 120_000,
      env: {
        E2E: '1',
        NEXT_PUBLIC_JSONPLACEHOLDER_URL: live ? 'https://jsonplaceholder.typicode.com' : mockUrl,
      },
    },
  ],
});
