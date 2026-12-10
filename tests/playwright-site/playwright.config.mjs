// Browser tests for the built documentation site: landing page, Icon Explorer and Storybook.
// Build first: npm run build:site. Then: npx playwright test -c tests/playwright/playwright.config.mjs
// Screenshot baselines are created only in the pinned container (see docs/browser-testing-procedure.md), never on a laptop.
import { defineConfig, devices } from '@playwright/test';

const SERVE = 'node ../../scripts/serve.mjs ../../site';
export default defineConfig({
  testDir: '.',
  timeout: 120_000,
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.002, animations: 'disabled' } },
  reporter: [
    ['html', { outputFolder: 'report', open: 'never' }],
    ['json', { outputFile: 'report/results.json' }],
    ['list'],
  ],
  snapshotPathTemplate: '{testDir}/snapshots/{projectName}/{arg}{ext}',
  use: {
    baseURL: 'http://127.0.0.1:4301/icons/',
    reducedMotion: 'reduce',
    colorScheme: 'light',
    locale: 'en-GB',
    timezoneId: 'Asia/Dubai',
    trace: 'retain-on-failure',
  },
  webServer: [
    { command: `${SERVE} 4301 /icons/`, url: 'http://127.0.0.1:4301/icons/', reuseExistingServer: false },
    { command: `${SERVE} 4302 /`, url: 'http://127.0.0.1:4302/', reuseExistingServer: false },
  ],
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 800 } } },
    { name: 'webkit', use: { ...devices['Desktop Safari'], viewport: { width: 1280, height: 800 } } },
    { name: 'tablet', use: { ...devices['iPad (gen 7)'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
});
