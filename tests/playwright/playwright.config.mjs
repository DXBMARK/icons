// Browser tests for the Icon Explorer and Storybook. Run where browsers can be installed (GitHub Actions or a Mac):
//   npx playwright install chromium firefox webkit && npx playwright test -c tests/playwright/playwright.config.mjs
import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: '.', reporter: [['html', { outputFolder: 'report', open: 'never' }], ['json', { outputFile: 'report/results.json' }]], snapshotPathTemplate: '{testDir}/snapshots/{projectName}/{arg}{ext}',
  webServer: [{ command: 'npx http-server ../../explorer-out -p 4301 -s', port: 4301 }, { command: 'npx http-server ../../storybook-static -p 4302 -s', port: 4302 }],
  projects: [{ name: 'chromium', use: devices['Desktop Chrome'] }, { name: 'firefox', use: devices['Desktop Firefox'] }, { name: 'webkit', use: devices['Desktop Safari'] }, { name: 'mobile', use: devices['iPhone 15'] }],
});
