// Browser tests for the Icon Explorer and Storybook. Run where browsers can be installed (GitHub Actions or a Mac):
//   npx playwright install chromium firefox webkit && npx playwright test -c tests/playwright/playwright.config.mjs
import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: '.',
  reporter: [
    ['html', { outputFolder: 'report', open: 'never' }],
    ['json', { outputFile: 'report/results.json' }],
    ['list'],
  ],
  snapshotPathTemplate: '{testDir}/snapshots/{projectName}/{arg}{ext}',
  webServer: [
    { command: 'node ../../scripts/serve.mjs ../../explorer-out 4301 /', port: 4301 },
    { command: 'node ../../scripts/serve.mjs ../../storybook-static 4302 /', port: 4302 },
  ],
  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'] },
    { name: 'firefox', use: devices['Desktop Firefox'] },
    { name: 'webkit', use: devices['Desktop Safari'] },
    { name: 'mobile', use: devices['iPhone 15'] },
  ],
});
