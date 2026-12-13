// TEMPORARY diagnostic, round 6 (diag/firefox-recovery only): measures every Storybook screenshot against
// the committed baselines with soft assertions, so one mismatch does not hide the others. Never updates baselines.
import { test, expect } from '@playwright/test';

test('diag6: every story, soft comparison', async ({ page }) => {
  test.setTimeout(300_000);
  const idx = await (await page.request.get('http://localhost:4302/index.json')).json();
  for (const id of Object.keys(idx.entries).filter((k) => idx.entries[k].type === 'story')) {
    await page.goto(`http://localhost:4302/iframe.html?id=${id}&viewMode=story`);
    await expect(page.locator('#storybook-root svg, #storybook-root table, #storybook-root pre').first()).toBeVisible();
    await expect
      .soft(page.locator('#storybook-root'), id)
      .toHaveScreenshot(`story-${id}.png`, { maxDiffPixelRatio: 0.001 });
  }
});
