/* global performance */
// Browser tests for the built site (landing page, Icon Explorer, Storybook) on Chromium, Firefox, WebKit, tablet and mobile.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';

const meta = JSON.parse(fs.readFileSync(new URL('../../package/dist/metadata/icons.json', import.meta.url), 'utf8'));
const n = (x) => x.toLocaleString('en-GB');
const ALL = meta.counts.dataExports;
const desktop = (p) => ['chromium', 'firefox', 'webkit'].includes(p.project.name);
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
// Visual tests must not depend on a network font: block Google Fonts so every run uses the same fallback.
test.beforeEach(async ({ page }) => {
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
});
const ready = async (page) => {
  await page.goto('explorer/');
  await expect(page.locator('#count')).toHaveText(new RegExp(`^${n(ALL)} icons shown`));
};

test.describe('landing page', () => {
  test('loads, links resolve under /icons/ and at the root', async ({ page, request }) => {
    for (const base of ['http://127.0.0.1:4301/icons/', 'http://127.0.0.1:4302/']) {
      await page.goto(base);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      for (const href of await page.locator('a[href]').evaluateAll((as) => as.map((a) => a.getAttribute('href')))) {
        if (/^(https?:|mailto:|tel:|#)/.test(href)) continue;
        expect((await request.get(new URL(href, base).href)).status(), href).toBe(200);
      }
    }
  });
  test('accessibility (axe, WCAG 2.2 AA tags)', async ({ page }) => {
    await page.goto('./');
    const r = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
    expect(r.violations).toEqual([]);
  });
  test('visual', async ({ page }) => {
    await page.goto('./');
    await expect(page).toHaveScreenshot('landing.png', { fullPage: true });
  });
  test('theme toggle, framework tabs and colour playground', async ({ page }) => {
    await page.goto('./');
    const theme = page.locator('#theme');
    await theme.click();
    const first = await page.locator('html').getAttribute('data-theme');
    expect(['light', 'dark']).toContain(first);
    await theme.click();
    expect(await page.locator('html').getAttribute('data-theme')).not.toBe(first);
    const tabs = page.getByRole('tab');
    await tabs.first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#panel-next')).toBeVisible();
    await expect(page.locator('#panel-react')).toBeHidden();
    await page.locator('#pg-p').fill('#123456');
    await expect(page.locator('#pg-code')).toContainText('primaryColor="#123456"');
    await page.locator('#pg-reset').click();
    await expect(page.locator('#pg-code')).toContainText('primaryColor="#0A1F46"');
  });

  test('no horizontal scrolling at any width, in both themes', async ({ page }) => {
    for (const theme of ['light', 'dark']) {
      await page.addInitScript((t) => localStorage.setItem('dx-theme', t), theme);
      for (const width of [320, 375, 390, 414, 500, 768, 860, 1024, 1280, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto('./');
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        // Open every FAQ answer, so long answers are measured too.
        await page.locator('details.qa').evaluateAll((ds) => ds.forEach((d) => (d.open = true)));
        // Name the outermost elements that reach past the viewport, so a failure says where to look.
        const wide = await page.evaluate(() => {
          const max = document.documentElement.clientWidth;
          const name = (e) =>
            e.tagName.toLowerCase() +
            (e.id ? `#${e.id}` : '') +
            (e.classList.length ? `.${[...e.classList].join('.')}` : '');
          const out = [...document.body.querySelectorAll('*')].filter((e) => e.getBoundingClientRect().right > max + 1);
          return out
            .filter((e) => !out.includes(e.parentElement))
            .slice(0, 6)
            .map((e) => `${name(e)} (right edge ${Math.round(e.getBoundingClientRect().right)} px)`);
        });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `${theme} page wider than a ${width} px viewport: ${wide.join(', ')}`).toBeLessThanOrEqual(0);
        const box = await page.locator('#pg-code').locator('xpath=..').boundingBox();
        expect(box.x + box.width, `${theme} playground code wider than a ${width} px viewport`).toBeLessThanOrEqual(
          width,
        );
      }
    }
  });
});

test.describe('icon explorer', () => {
  test('full catalogue and collections', async ({ page }) => {
    await ready(page);
    await page.getByRole('radio', { name: 'Premium Duotone' }).click();
    await expect(page.locator('#count')).toHaveText(new RegExp(`^${n(meta.counts.duotone)} icons shown`));
    await page.getByRole('radio', { name: 'Filled' }).click();
    await expect(page.locator('#count')).toHaveText(new RegExp(`^${n(meta.counts.filled)} icons shown`));
    await page.getByRole('radio', { name: 'DXBMARK Core' }).click();
    await expect(page.locator('#count')).toHaveText(new RegExp(`^${meta.counts.dxbmarkCore} icons shown`));
  });
  test('search by name and by Lucide name', async ({ page }) => {
    await ready(page);
    await page.getByLabel('Search icons').fill('server');
    // The search input is debounced (120 ms): wait for the count to change instead of reading it at once.
    await expect
      .poll(async () => Number((await page.locator('#count').textContent()).replace(/[^0-9]/g, '')))
      .toBeLessThan(ALL);
    await expect(page.locator('.cell').first()).toBeVisible();
    await page.getByRole('radio', { name: 'Lucide names' }).click();
    await page.getByLabel('Search icons').fill('LayoutDashboard');
    await expect(page.locator('.cell').first()).toBeVisible();
  });
  test('category filter', async ({ page }) => {
    await ready(page);
    const opt = await page.locator('#cat option').nth(1).getAttribute('value');
    await page.locator('#cat').selectOption(opt);
    expect(Number((await page.locator('#count').textContent()).replace(/[^0-9]/g, ''))).toBeLessThan(ALL);
  });
  test('size, stroke and colour controls change the rendered icons', async ({ page }) => {
    await ready(page);
    await page.getByRole('radio', { name: 'Premium Duotone' }).click();
    await page.locator('#size').fill('48');
    await expect(page.locator('.cell svg').first()).toHaveAttribute('width', '48');
    await page.locator('#stroke').fill('1.5');
    await expect(page.locator('.cell svg').first()).toHaveAttribute('stroke-width', /1\.5/);
    await page.getByRole('radio', { name: 'Custom' }).click();
    await page.locator('#sc').fill('#16a34a');
    await expect(page.locator('.cell svg path[stroke="#16a34a"]').first()).toBeAttached();
    await page.getByRole('radio', { name: 'Dark' }).click();
    await expect(page.locator('.cell.darkbg').first()).toBeVisible();
  });
  test('keyboard: arrows, Enter opens details, Escape closes and returns focus', async ({ page }) => {
    await ready(page);
    await page.locator('.cell').first().focus();
    await page.keyboard.press('ArrowRight');
    const label = await page.evaluate(() => document.activeElement.getAttribute('aria-label'));
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    expect(await page.evaluate(() => document.activeElement.getAttribute('aria-label'))).toBe(label);
  });
  test('details: copy SVG, copy code, framework tabs, SVG and PNG downloads', async ({
    page,
    browserName,
    context,
  }) => {
    if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await ready(page);
    await page.getByLabel('Search icons').fill('home');
    await page.locator('.cell').first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('button', { name: 'Copy SVG' }).click();
    await expect(page.locator('#dmsg')).toHaveText(/copied|shown in the code box/);
    if (browserName === 'chromium') expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/^<svg /);
    for (const tab of ['Vue / Nuxt', 'Svelte', 'Web Component', 'HTML / PHP', 'React']) {
      await page.getByRole('tab', { name: tab, exact: true }).click();
      await expect(page.locator('#code')).not.toBeEmpty();
    }
    const [svgDl] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Download SVG' }).click(),
    ]);
    expect(svgDl.suggestedFilename()).toMatch(/\.svg$/);
    const [pngDl] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Download PNG' }).click(),
    ]);
    expect(pngDl.suggestedFilename()).toMatch(/\.png$/);
    const png = fs.readFileSync(await pngDl.path());
    expect(png.subarray(1, 4).toString()).toBe('PNG');
  });
  test('loading: build-time icons are visible but inert, the state is busy, then the grid becomes interactive', async ({
    page,
  }) => {
    let release;
    const gate = new Promise((r) => (release = r));
    await page.route('**/catalogue.json', async (route) => {
      await gate;
      await route.continue();
    });
    await page.goto('explorer/');
    await expect(page.locator('#grid .cell').first()).toBeVisible();
    await expect(page.locator('#grid')).toHaveAttribute('aria-hidden', 'true');
    await expect(page.locator('#viewport')).toHaveAttribute('aria-busy', 'true');
    await expect(page.locator('#count')).toHaveAttribute('aria-busy', 'true');
    expect(await page.locator('#grid button, #grid [tabindex]').count()).toBe(0);
    expect(await page.locator('#grid').evaluate((g) => window.getComputedStyle(g).pointerEvents)).toBe('none');
    release();
    await expect(page.locator('#count')).toHaveText(new RegExp(`^${n(ALL)} icons shown`));
    await expect(page.locator('#viewport')).not.toHaveAttribute('aria-busy');
    await expect(page.locator('#grid')).not.toHaveAttribute('aria-hidden');
    await expect(page.locator('#grid button.cell').first()).toBeVisible();
  });
  test('loading failure: a clear message, and the build-time icons stay inert', async ({ page }) => {
    await page.route('**/catalogue.json', (route) => route.abort());
    await page.goto('explorer/');
    await expect(page.locator('#count')).toHaveText(/could not be loaded/);
    await expect(page.locator('#count')).not.toHaveAttribute('aria-busy');
    await expect(page.locator('#grid')).toHaveAttribute('aria-hidden', 'true');
    expect(await page.locator('#grid button, #grid [tabindex]').count()).toBe(0);
  });
  test('large catalogue: scrolling stays virtualised', async ({ page }) => {
    await ready(page);
    const before = await page.locator('.cell').count();
    await page.locator('#viewport').evaluate((v) => {
      v.scrollTop = v.scrollHeight / 2;
    });
    await page.waitForTimeout(300);
    expect(await page.locator('.cell').count()).toBeLessThan(600);
    expect(before).toBeLessThan(600);
  });
  test('accessibility (axe, WCAG 2.2 AA tags, contrast included)', async ({ page }) => {
    await ready(page);
    const r = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
    expect(r.violations).toEqual([]);
  });
  test('performance: catalogue ready time and memory', async ({ page, browserName }, info) => {
    const t0 = Date.now();
    await ready(page);
    const ms = Date.now() - t0;
    const t1 = Date.now();
    await page.getByLabel('Search icons').fill('cloud');
    await expect(page.locator('.cell').first()).toBeVisible();
    const searchMs = Date.now() - t1;
    const mem =
      browserName === 'chromium' ? await page.evaluate(() => performance.memory?.usedJSHeapSize || null) : null;
    info.annotations.push({
      type: 'perf',
      description: JSON.stringify({ readyMs: ms, searchMs, usedJSHeapSize: mem }),
    });
    expect(ms).toBeLessThan(15000);
    expect(searchMs).toBeLessThan(2000);
  });
  test('visual: duotone grid, light and dark', async ({ page }, info) => {
    test.skip(!desktop(info), 'one layout per desktop engine');
    await ready(page);
    await page.getByRole('radio', { name: 'Premium Duotone' }).click();
    await expect(page.locator('#grid')).toHaveScreenshot('explorer-duotone-light.png');
    await page.getByRole('radio', { name: 'Dark' }).click();
    await expect(page.locator('#grid')).toHaveScreenshot('explorer-duotone-dark.png');
  });
  test('visual: responsive layout', async ({ page }) => {
    await ready(page);
    await expect(page).toHaveScreenshot('explorer-first-screen.png');
  });
});

test.describe('storybook', () => {
  test('every story renders, with a reviewed screenshot', async ({ page, request }, info) => {
    test.skip(!desktop(info), 'stories are checked on the desktop engines');
    const idx = await (await request.get('storybook/index.json')).json();
    const ids = Object.keys(idx.entries).filter((k) => idx.entries[k].type === 'story');
    expect(ids.length).toBeGreaterThan(30);
    for (const id of ids) {
      await page.goto(`storybook/iframe.html?id=${id}&viewMode=story`);
      await expect(
        page.locator('#storybook-root svg, #storybook-root table, #storybook-root pre').first(),
      ).toBeVisible();
      await expect(page.locator('#storybook-root')).toHaveScreenshot(`story-${id}.png`);
    }
  });
});
