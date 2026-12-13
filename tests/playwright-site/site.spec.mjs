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
const WIDTHS = [320, 375, 390, 414, 500, 768, 860, 1024, 1280, 1440, 1920];
// Visual tests must not depend on a network font: block Google Fonts so every run uses the same fallback.
test.beforeEach(async ({ page }) => {
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
});
const ready = async (page) => {
  await page.goto('explorer/');
  await expect(page.locator('#count')).toHaveText(new RegExp(`^${n(ALL)} icons shown`));
};
// On tablet and phone widths the filters live in a drawer. Open it the way a visitor would before using a filter,
// and close it again (Escape) so the search box and the grid are not behind the backdrop.
const filters = async (page, fn) => {
  const open = page.locator('#filters-open');
  const drawer = await open.isVisible();
  if (drawer) {
    await open.click();
    await expect(open).toHaveAttribute('aria-expanded', 'true');
  }
  await fn();
  if (drawer) {
    await page.keyboard.press('Escape');
    await expect(open).toHaveAttribute('aria-expanded', 'false');
  }
};
// Types a query and waits until the Explorer has applied exactly that query (data-query on the viewport) and no
// newer one is pending, so assertions never read a grid that the debounced search is about to replace.
const search = async (page, q) => {
  await page.getByLabel('Search icons').fill(q);
  await expect(page.locator('#viewport')).toHaveAttribute('data-query', q.trim().toLowerCase());
  await expect(page.locator('#viewport')).not.toHaveAttribute('data-pending', 'true');
};
const shown = async (page) => Number((await page.locator('#count').textContent()).replace(/[^0-9]/g, ''));

test.describe('landing page', () => {
  const home = async (page) => {
    await page.goto('./');
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true', { timeout: 30_000 });
  };
  test('loads, links resolve under /icons/ and at the root', async ({ page, request }) => {
    for (const base of ['http://127.0.0.1:4301/icons/', 'http://127.0.0.1:4302/']) {
      await page.goto(base);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      for (const href of await page.locator('a[href], link[href]').evaluateAll((as) => as.map((a) => a.getAttribute('href')))) {
        if (/^(https?:|mailto:|tel:|#)/.test(href)) continue;
        expect((await request.get(new URL(href, base).href)).status(), href).toBe(200);
      }
    }
  }); // prettier-ignore
  test('search engines: https canonical, social card, sitemap and robots, nothing marked as a preview', async ({ page, request }) => {
    await page.goto('./');
    const head = page.locator('head');
    await expect(head.locator('link[rel=canonical]')).toHaveAttribute('href', /^https:\/\//);
    await expect(head.locator('meta[property="og:url"]')).toHaveAttribute('content', /^https:\/\//);
    await expect(head.locator('meta[property="og:image"]')).toHaveAttribute('content', /^https:\/\/.+social-preview\.png$/);
    // The declared social card size matches the served image (width and height from the PNG header).
    const png = Buffer.from(await (await request.get('social-preview.png')).body());
    const [w, h] = [png.readUInt32BE(16), png.readUInt32BE(20)];
    await expect(head.locator('meta[property="og:image:width"]')).toHaveAttribute('content', String(w));
    await expect(head.locator('meta[property="og:image:height"]')).toHaveAttribute('content', String(h));
    await expect(head.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
    // Structured data parses, and its FAQ matches the visible questions exactly.
    const ld = await page.locator('script[type="application/ld+json"]').evaluateAll((els) => els.map((e) => e.textContent));
    expect(ld).toHaveLength(1);
    expect(ld[0]).not.toMatch(/<|>/);
    const faq = JSON.parse(ld[0]).find((x) => x['@type'] === 'FAQPage');
    expect(faq.mainEntity.map((q) => q.name)).toEqual(await page.locator('.faq-grid details summary').allTextContents());
    // Only the page's own scripts: the theme bootstrap, the module and the JSON-LD.
    expect(await page.locator('script').count()).toBe(3);
    await expect(head.locator('meta[name=robots]')).toHaveCount(0);
    await expect(page.locator('body')).not.toContainText(/design review|not a production/i);
    for (const f of ['sitemap.xml', 'robots.txt']) {
      const body = await (await request.get(f)).text();
      expect(body, f).toContain('https://');
      expect(body, f).not.toContain('http://icons');
    }
    for (const f of ['favicon.ico', 'apple-touch-icon.png', 'assets/motion.js', 'assets/motion-LICENSE.md'])
      expect((await request.get(f)).status(), f).toBe(200);
  }); // prettier-ignore
  // One test per theme: each gets its own browser context and page from the fixture, one theme
  // initialisation and one complete scan. The Firefox crash seen in December 2026 was not caused by this
  // page: Playwright 1.65 with Firefox 159 crashed the content process (signal 11) when an aria-labelledby
  // property was read from two script worlds (microsoft/playwright#43967, Mozilla bug 2090055).
  // Playwright 1.66.0 (Firefox 162) does not crash; evidence in the release kit, firefox-recovery-evidence.
  for (const theme of ['light', 'dark']) {
    test(`accessibility (axe, WCAG 2.2 AA tags), ${theme}`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem('dx-theme', t), theme);
      await home(page);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const r = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
      expect(r.violations, theme).toEqual([]);
    });
  }
  test('visual', async ({ page }) => {
    await home(page);
    await expect(page).toHaveScreenshot('landing.png', { fullPage: true });
  });
  test('theme: light by default even when the system is dark, dark is remembered and shared with the Explorer', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('./');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    const theme = page.locator('#theme');
    await expect(theme).toHaveAttribute('aria-pressed', 'false');
    await theme.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(theme).toHaveAttribute('aria-label', 'Switch to light theme');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.goto('explorer/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  }); // prettier-ignore
  test('framework tabs: names, tooltips, keyboard, panel and copy', async ({ page, browserName, context }) => {
    if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await home(page);
    const list = page.locator('#framework-tabs');
    const tabs = list.getByRole('tab');
    await expect(tabs).toHaveCount(10);
    // Every tab has an accessible name; the selected one is also named, with its file, in the panel header.
    expect(await tabs.evaluateAll((ts) => ts.map((t) => t.textContent.trim()))).toEqual([
      'React', 'Next.js', 'Vue and Nuxt', 'Svelte', 'SolidJS', 'Preact', 'Astro', 'Web Component and Angular', 'HTML and sprites', 'SVG strings',
    ]);
    await tabs.first().focus();
    // Keyboard focus shows the tooltip, Escape dismisses it without leaving the tab.
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    // The tooltip repeats the tab's visible name, so it is shown but hidden from screen readers (no double reading).
    const tip = page.locator('#dx-tip');
    await expect(tip).toBeVisible();
    await expect(tip).toHaveText('Next.js');
    await expect(tip).toHaveAttribute('aria-hidden', 'true');
    await expect(tabs.nth(1)).not.toHaveAttribute('aria-describedby', /./);
    await page.keyboard.press('Escape');
    await expect(tip).toBeHidden();
    await expect(tabs.nth(1)).toBeFocused();
    await expect(page.locator('#fw-panel-next')).toBeVisible();
    await expect(page.locator('#fw-panel-react')).toBeHidden();
    await expect(page.locator('#fw-panel-next [data-code-file]')).toHaveText('app/icons.tsx');
    await page.keyboard.press('End');
    await expect(tabs.last()).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#fw-panel-server [data-code-file]')).toHaveText('render.mjs');
    // One row at 1440 px on the desktop engines.
    if (desktop(test.info())) {
      await page.setViewportSize({ width: 1440, height: 900 });
      const rows = await tabs.evaluateAll((ts) => new Set(ts.map((t) => Math.round(t.getBoundingClientRect().top))).size);
      expect(rows).toBe(1);
    }
    // Copy gives visible feedback, and the clipboard holds the example exactly as shown.
    const copy = page.locator('#fw-panel-server [data-code-copy]');
    await copy.click();
    await expect(copy).toHaveText(/Copied|Copy failed/);
    if (browserName === 'chromium')
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
        await page.locator('#fw-code-server').evaluate((c) => c.textContent),
      );
  }); // prettier-ignore
  test('package manager switcher: four commands, shared by both switchers, kept after a reload', async ({ page }) => {
    await home(page);
    const hero = page.locator('.hero-install [data-pm-switch]');
    const docs = page.locator('#ref-install [data-pm-switch]');
    await expect(hero.locator('[data-pm-cmd]')).toHaveText('npm install @dxbmark/icons');
    for (const [name, cmd] of [['pnpm', 'pnpm add @dxbmark/icons'], ['Yarn', 'yarn add @dxbmark/icons'], ['Bun', 'bun add @dxbmark/icons'], ['npm', 'npm install @dxbmark/icons']]) {
      await docs.getByRole('tab', { name, exact: true }).click();
      await expect(docs.locator('[data-pm-cmd]')).toHaveText(cmd);
      await expect(hero.locator('[data-pm-cmd]')).toHaveText(cmd);
    }
    await hero.getByRole('tab', { name: 'Bun', exact: true }).click();
    await page.reload();
    await expect(docs.locator('[data-pm-cmd]')).toHaveText('bun add @dxbmark/icons');
    await expect(docs.getByRole('tab', { name: 'Bun', exact: true })).toHaveAttribute('aria-selected', 'true');
  }); // prettier-ignore
  test('hero search and suggestions carry the query into the library', async ({ page }) => {
    await home(page);
    await page.locator('#hero-search').fill('cloud upload');
    await page.locator('#hero-search').press('Enter');
    await expect(page.locator('#search')).toHaveValue('cloud upload');
    await expect(page.locator('#icon-grid .icon-tile[data-id="cloud-upload"]')).toBeVisible();
    await page.locator('[data-query="Security"]').click();
    await expect(page.locator('#search')).toHaveValue('Security');
    await expect(page.locator('#result-count')).not.toHaveText(/^0 /);
    // Lucide and old upstream names find their icons.
    await page.locator('#search').fill('ActivityIcon');
    await expect(page.locator('#icon-grid .icon-tile[data-id="activity"]')).toBeVisible();
  });
  test('search text is never treated as markup', async ({ page }) => {
    let dialog = false;
    page.on('dialog', (d) => ((dialog = true), d.dismiss()));
    await home(page);
    for (const q of ['<img src=x onerror=alert(1)>', '"><svg onload=alert(1)>', "'); alert(1); ('"]) {
      await page.locator('#search').fill(q);
      await expect(page.locator('#result-count')).toHaveText('0 entries');
      await expect(page.locator('#icon-grid img, #icon-grid [onerror], #icon-grid [onload]')).toHaveCount(0);
    }
    expect(dialog).toBe(false);
  });
  test('icon fields, collections and Core domains open the library', async ({ page }) => {
    await home(page);
    // Phones show a shorter icon field, so take the first glyph that is on screen.
    const glyph = page.locator('.field-glyph:visible').first();
    const id = await glyph.getAttribute('data-field-icon');
    await glyph.click();
    await expect(page.locator('#selected-meta')).toContainText(`/ ${id}`);
    await page.locator('[data-browse="filled"]').first().click();
    await expect(page.locator('[data-filter="filled"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#result-count')).toHaveText(`${n(meta.counts.filled)} entries`);
    await page.locator('.domain').first().click();
    await expect(page.locator('[data-filter="core"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#result-count')).toHaveText('6 entries');
  });
  test('inspector: variants, colours, contrast warning, and every export agrees', async ({ page }) => {
    await home(page);
    await page.locator('#search').fill('rocket');
    await page.locator('.icon-tile[data-id="rocket"]').click();
    await page.locator('[data-variant="duotone"]').click();
    await page.locator('#primary').fill('#123456');
    await expect(page.locator('#component-label')).toHaveText('IconRocket');
    const shown = await page.locator('#preview-svg').innerHTML();
    expect(shown).toContain('#123456');
    await page.locator('#primary').fill('#ffffff');
    await expect(page.locator('#contrast-warning')).toBeVisible();
    await page.locator('#reset-colours').click();
    await expect(page.locator('#contrast-warning')).toBeHidden();
    const preview = await page.locator('#preview-svg').innerHTML();
    const [svgDownload] = await Promise.all([page.waitForEvent('download'), page.locator('#download-svg').click()]);
    expect(svgDownload.suggestedFilename()).toBe('rocket.svg');
    // The page serialises <path></path> where the renderer writes <path/>; the markup is otherwise identical.
    const selfClose = (x) => x.replace(/><\/(path|circle|ellipse|line|polyline|polygon|rect)>/g, '/>');
    expect(fs.readFileSync(await svgDownload.path(), 'utf8')).toBe(selfClose(preview));
    const [pngDownload] = await Promise.all([page.waitForEvent('download'), page.locator('#download-png').click()]);
    const png = fs.readFileSync(await pngDownload.path());
    expect(png.subarray(1, 4).toString()).toBe('PNG');
    expect(png.readUInt32BE(16)).toBe(72 * 4); // real raster, four times the chosen size
  });
  test('favourites survive a reload', async ({ page }) => {
    await home(page);
    await page.locator('#fav').click();
    await expect(page.locator('#fav')).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true', { timeout: 30_000 });
    await expect(page.locator('#saved-count')).toHaveText('1');
    await page.locator('#favorites-filter').click();
    await expect(page.locator('#result-count')).toHaveText('1 entry');
  });
  test('loading: first screen is drawn at build time and inert, failure offers a retry', async ({ page }) => {
    let fail = true;
    // The page asks for catalogue.json?v=<asset version>, so the route matches the path with or without a query.
    await page.route(/\/explorer\/catalogue\.json(\?|$)/, (r) => (fail ? r.abort() : r.continue()));
    await page.goto('./');
    await expect(page.locator('#icon-grid .icon-tile')).toHaveCount(36);
    await expect(page.locator('#copy-svg')).toBeDisabled();
    await expect(page.locator('#lib-status')).toContainText('could not load');
    fail = false;
    await page.locator('#lib-retry').click();
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true', { timeout: 30_000 });
    await expect(page.locator('#lib-status')).toBeHidden();
    await expect(page.locator('#copy-svg')).toBeEnabled();
  });
  test('motion: on by default, finished within five seconds, none with reduced motion, no Pause button', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await home(page);
    await page.locator('[data-filter="duotone"]').click();
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    // A visitor who paused motion on the old page gets the default again, and the old setting is removed.
    await page.addInitScript(() => localStorage.setItem('dx-motion', '"paused"'));
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('./');
    await expect(page.locator('#motion-toggle')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /pause motion|enable motion/i })).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem('dx-motion'))).toBeNull();
    // The entrance runs and then stops by itself, within five seconds of load.
    await expect.poll(() => page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length), { timeout: 5_000 }).toBe(0);
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true', { timeout: 30_000 });
    await expect(page.locator('#shuffle-icons')).toBeVisible();
  }); // prettier-ignore
  test('no horizontal scrolling at any width, in both themes', async ({ page }) => {
    for (const theme of ['light', 'dark']) {
      await page.addInitScript((t) => localStorage.setItem('dx-theme', t), theme);
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto('./');
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        // Open every FAQ answer, so long answers are measured too.
        await page.locator('details').evaluateAll((ds) => ds.forEach((d) => (d.open = true)));
        // Name the outermost elements that reach past the viewport. Text inside a scrolling code block is clipped
        // by the block, so it is measured through the block itself.
        const wide = await page.evaluate(() => {
          const max = document.documentElement.clientWidth;
          const name = (e) =>
            e.tagName.toLowerCase() +
            (e.id ? `#${e.id}` : '') +
            (e.classList.length ? `.${[...e.classList].join('.')}` : '');
          const out = [...document.body.querySelectorAll('*')].filter(
            (e) => !e.closest('pre, .dx-pm-cmd code, .dx-tip') && e.getBoundingClientRect().right > max + 1,
          );
          return out
            .filter((e) => !out.includes(e.parentElement))
            .slice(0, 6)
            .map((e) => `${name(e)} (right edge ${Math.round(e.getBoundingClientRect().right)} px)`);
        });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `${theme} page wider than a ${width} px viewport: ${wide.join(', ')}`).toBeLessThanOrEqual(0);
        expect(wide, `${theme} elements past a ${width} px viewport`).toEqual([]);
      }
    }
  });
});

// ---- Production frontend regression of 13 Dec 2026 (kit file 64). After a deploy, returning visitors got the new
// page with the previous deploy's stylesheets and scripts from their browser cache: the Developer Reference lost
// its layout and the old scripts stopped at elements that no longer exist. These tests run on the exact output of
// the Pages build (npm run build:site), served the way Pages serves it.
test.describe('production build', () => {
  const home = async (page) => {
    await page.goto('./');
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true', { timeout: 30_000 });
  };
  const LOCAL = /\.(css|js|json)$/;
  const TYPES = { css: /^text\/css/, js: /javascript/, json: /^application\/json/ };
  const own = (page, url) => new URL(url).host === new URL(page.url()).host;
  test("assets: every stylesheet, script and data file carries this build's version and loads with its type, fresh and after a reload", async ({ page, request }) => {
    const { commit, assetVersion } = await (await request.get('build.json')).json();
    expect(commit).toMatch(/^[0-9a-f]{40}$/);
    expect(assetVersion).toMatch(/^[0-9a-f]{12}$/);
    const errors = [];
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`));
    // A request cut short because the next page was opened is not a failure of the site.
    page.on('requestfailed', (r) => own(page, r.url()) && !/ABORTED/.test(r.failure()?.errorText || '') && errors.push(`failed: ${r.url()}`));
    const loaded = [];
    page.on('response', (r) => {
      const u = new URL(r.url());
      if (page.url() && own(page, r.url()) && LOCAL.test(u.pathname)) loaded.push({ u, status: r.status(), type: r.headers()['content-type'] || '' });
    });
    for (const [path, ready] of [['./', () => expect(page.locator('html')).toHaveAttribute('data-ready', 'true', { timeout: 30_000 })], ['explorer/', () => expect(page.locator('#count')).toHaveText(new RegExp(`^${n(ALL)} icons shown`))]]) {
      for (const visit of ['fresh', 'reloaded']) {
        loaded.length = 0;
        if (visit === 'fresh') await page.goto(path);
        else await page.reload();
        await ready();
        const refs = await page.evaluate(() =>
          [...document.querySelectorAll('link[rel="stylesheet"], link[rel="modulepreload"], script[src]')]
            .map((e) => e.getAttribute('href') || e.getAttribute('src'))
            .filter((r) => !/^(https?:)?\/\//.test(r)),
        );
        expect(refs.length, `${path} ${visit}`).toBeGreaterThan(2);
        for (const ref of refs) expect(ref, `${path} ${visit}: ${ref}`).toMatch(new RegExp(`\\?v=${assetVersion}$`));
        // Every stylesheet, module, preload, import and data fetch the page made: this build's version, the right type.
        expect(loaded.length, `${path} ${visit}`).toBeGreaterThan(2);
        for (const { u, status, type } of loaded) {
          expect(u.searchParams.get('v'), `${path} ${visit}: ${u.pathname}`).toBe(assetVersion);
          expect([200, 304], `${path} ${visit}: ${u.pathname}`).toContain(status);
          if (status === 200) expect(type, u.pathname).toMatch(TYPES[u.pathname.split('.').pop()]);
        }
      }
    }
    expect(errors).toEqual([]);
  }); // prettier-ignore
  test('a returning visitor never gets an older cached stylesheet or script with the new page', async ({ page }) => {
    // Answer every unversioned request for a stylesheet, script or data file the way a browser cache holding the
    // previous deploy would: an outdated stylesheet, and a script that looks for markup the new page no longer has.
    const stale = [];
    await page.route('**/*', (route) => {
      const u = new URL(route.request().url());
      if (u.hostname !== '127.0.0.1' || !LOCAL.test(u.pathname) || u.searchParams.has('v')) return route.continue();
      stale.push(u.pathname);
      const kind = u.pathname.split('.').pop();
      const body = { css: '/* previous deploy */', js: "document.querySelector('#previous-deploy-only').addEventListener('click', () => {});", json: '[]' }[kind];
      return route.fulfill({ status: 200, contentType: { css: 'text/css', js: 'text/javascript', json: 'application/json' }[kind], body });
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await home(page);
    // The scripts run: the package manager switcher works. The stylesheets apply: the contents are laid out.
    const docs = page.locator('#ref-install [data-pm-switch]');
    await docs.getByRole('tab', { name: 'pnpm', exact: true }).click();
    await expect(docs.locator('[data-pm-cmd]')).toHaveText('pnpm add @dxbmark/icons');
    await expect(page.locator('#ref-toc a')).toHaveCount(9);
    await expect(page.locator('#ref-toc-toggle')).toHaveCSS('min-height', '44px');
    await page.goto('explorer/');
    await expect(page.locator('#count')).toHaveText(new RegExp(`^${n(ALL)} icons shown`));
    expect(stale, 'requests that a browser cache could answer from an older deploy').toEqual([]);
    expect(errors).toEqual([]);
  }); // prettier-ignore
});

test.describe('developer reference', () => {
  const SECTIONS = [
    ['Installation', 'ref-install'], ['Framework', 'ref-frameworks'], ['Quick start', 'ref-quick-start'], ['Icon variants', 'ref-variants'],
    ['Customisation', 'ref-customise'], ['TypeScript', 'ref-typescript'], ['Accessibility', 'ref-accessibility'], ['Imports and tree shaking', 'ref-imports'], ['Complete reference', 'ref-complete'],
  ]; // prettier-ignore
  const home = async (page, hash = '') => {
    await page.goto(`./${hash}`);
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true', { timeout: 30_000 });
  };
  // Where the sticky section bar ends (0 when it does not stay on screen), and where a section's heading sits.
  const barBottom = (page) =>
    page.evaluate(() => {
      const bar = document.querySelector('.section-nav');
      return bar && getComputedStyle(bar).position === 'sticky' ? Math.max(0, bar.getBoundingClientRect().bottom) : 0;
    });
  const top = (page, id) => page.locator(`#${id} h3`).evaluate((h) => h.getBoundingClientRect().top);
  const current = (page) => page.locator('#ref-toc a[aria-current]');
  // A link lands its section's heading just below the sticky bar (or at the top), and marks that section as current.
  const lands = async (page, name, id) => {
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(current(page)).toHaveCount(1);
    await expect(current(page)).toHaveText(name);
    const bar = await barBottom(page);
    await expect.poll(() => top(page, id), name).toBeGreaterThanOrEqual(bar - 1);
    if (id !== 'ref-complete') expect(await top(page, id), name).toBeLessThan(bar + 140);
    else expect(await top(page, id), name).toBeLessThan(page.viewportSize().height);
  };
  const mode = (page) =>
    page.evaluate(() => ({
      toggle: !document.querySelector('#ref-toc-toggle').hidden,
      listShown: getComputedStyle(document.querySelector('#ref-toc')).display !== 'none',
      sticky: getComputedStyle(document.querySelector('.ref-side')).position === 'sticky',
      overflow: (() => {
        const max = document.documentElement.clientWidth;
        return [...document.querySelectorAll('#developers *')]
          .filter((e) => !e.closest('pre, .dx-pm-cmd code, .dx-tip') && e.getBoundingClientRect().right > max + 1)
          .map((e) => e.tagName.toLowerCase() + (e.className ? `.${String(e.className).split(' ')[0]}` : '')).slice(0, 5);
      })(),
    })); // prettier-ignore

  test('wide screens: the contents stay beside the sections, every link lands below the bar and marks its section, by mouse and keyboard', async ({ page }) => {
    test.skip(!desktop(test.info()), 'desktop engines');
    await page.setViewportSize({ width: 1440, height: 900 });
    await home(page);
    const links = page.locator('#ref-toc a');
    expect(await links.allTextContents()).toEqual(SECTIONS.map(([name]) => name));
    await expect(page.locator('#ref-toc-toggle')).toBeHidden();
    // One link a line, aligned on the left, in order.
    const boxes = await links.evaluateAll((ls) => ls.map((l) => l.getBoundingClientRect()).map((r) => ({ x: Math.round(r.left), y: r.top })));
    expect(new Set(boxes.map((b) => b.x)).size).toBe(1);
    boxes.slice(1).forEach((b, i) => expect(b.y).toBeGreaterThan(boxes[i].y));
    for (const [i, [name, id]] of SECTIONS.entries()) {
      if (i % 2) {
        await links.nth(i).focus();
        await page.keyboard.press('Enter');
      } else await links.nth(i).click();
      await lands(page, name, id);
      // The contents are still on screen next to the section.
      const toc = await page.locator('#ref-toc').boundingBox();
      expect(toc.y, name).toBeGreaterThanOrEqual(0);
      expect(toc.y + 40, name).toBeLessThan(900);
    }
    // Scrolling by hand moves the mark too, and a reload keeps the section the address points to.
    await page.locator('#ref-typescript h3').evaluate((h) => window.scrollTo(0, window.scrollY + h.getBoundingClientRect().top - 90));
    await expect(current(page)).toHaveText('TypeScript');
    await home(page, '#ref-accessibility');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
    await lands(page, 'Accessibility', 'ref-accessibility');
  }); // prettier-ignore

  test('every width and both themes: contents as a column, chips or a Contents button, and nothing past the edge', async ({ page }) => {
    test.skip(!desktop(test.info()), 'desktop engines set the width; tablet and mobile run on their own devices');
    for (const theme of ['light', 'dark']) {
      await page.addInitScript((t) => localStorage.setItem('dx-theme', t), theme);
      for (const width of [320, 390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        // A full load each time (an address that differs only in its # would not load the page again).
        await home(page);
        await page.locator('#developers').scrollIntoViewIfNeeded();
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        const m = await mode(page);
        const want = width <= 720 ? { toggle: true, listShown: false, sticky: false } : width <= 1050 ? { toggle: false, listShown: true, sticky: false } : { toggle: false, listShown: true, sticky: true };
        expect({ toggle: m.toggle, listShown: m.listShown, sticky: m.sticky }, `${theme} ${width} px`).toEqual(want);
        expect(m.overflow, `${theme} ${width} px: past the edge`).toEqual([]);
        // The current section's mark is visible in this theme: a coloured border that differs from the page.
        await page.locator(width <= 720 ? '#ref-toc-toggle' : '#ref-toc a >> nth=4').click();
        if (width <= 720) await page.locator('#ref-toc').getByRole('link', { name: 'Customisation' }).click();
        await expect(current(page)).toHaveText('Customisation');
        const [on, off] = await page.locator('#ref-toc').evaluate((toc) => [toc.querySelector('a[aria-current]'), toc.querySelector('a:not([aria-current])')].map((a) => getComputedStyle(a).borderLeftColor));
        expect(on, `${theme} ${width} px: the current section is marked`).not.toBe(off);
      }
    }
  }); // prettier-ignore

  test('tablet: chips that wrap, no sideways scrolling, and each chip takes you to its section', async ({ page }) => {
    test.skip(test.info().project.name !== 'tablet', 'tablet device');
    await home(page, '#developers');
    const m = await mode(page);
    expect(m).toEqual({ toggle: false, listShown: true, sticky: false, overflow: [] });
    const rows = await page.locator('#ref-toc a').evaluateAll((ls) => new Set(ls.map((l) => Math.round(l.getBoundingClientRect().top))).size);
    expect(rows).toBeGreaterThan(1);
    await page.locator('#ref-toc').getByRole('link', { name: 'Imports and tree shaking' }).click();
    await lands(page, 'Imports and tree shaking', 'ref-imports');
  }); // prettier-ignore

  test('phones: a Contents button opens the list, a link closes it and lands on its section, Escape closes it', async ({ page }) => {
    test.skip(test.info().project.name !== 'mobile', 'mobile device');
    await home(page, '#developers');
    const toggle = page.locator('#ref-toc-toggle');
    const list = page.locator('#ref-toc');
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAccessibleName(/^Contents/);
    await expect(toggle).toHaveAttribute('aria-controls', 'ref-toc');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(list).toBeHidden();
    expect((await toggle.boundingBox()).height).toBeGreaterThanOrEqual(44);
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(list.getByRole('link')).toHaveCount(9);
    await list.getByRole('link', { name: 'TypeScript' }).click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(list).toBeHidden();
    await lands(page, 'TypeScript', 'ref-typescript');
    await expect(page.locator('#ref-toc-current')).toHaveText('TypeScript');
    // Keyboard: open, move into the list, Escape closes it and puts focus back on the button.
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await list.getByRole('link').first().focus();
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();
    expect((await mode(page)).overflow).toEqual([]);
  }); // prettier-ignore

  test('framework selection changes the example, its file, language, documentation link and what Copy copies', async ({ page, browserName, context }) => {
    if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await home(page);
    const tabs = page.locator('#framework-tabs').getByRole('tab');
    const seen = [];
    for (let i = 0; i < (await tabs.count()); i++) {
      await tabs.nth(i).click();
      const panel = page.locator(`#${await tabs.nth(i).getAttribute('aria-controls')}`);
      await expect(panel).toBeVisible();
      await expect(page.locator('#ref-frameworks [role="tabpanel"]:visible')).toHaveCount(1);
      const shown = await panel.evaluate((p) => ({
        name: p.querySelector('[data-code-name]').textContent,
        file: p.querySelector('[data-code-file]').textContent,
        lang: p.querySelector('[data-code-lang]').textContent,
        docs: p.querySelector('.dx-code-foot a').getAttribute('href'),
        code: p.querySelector(p.querySelector('[data-code-copy]').dataset.copyFrom)?.textContent || '',
        copyInPanel: !!p.querySelector(p.querySelector('[data-code-copy]').dataset.copyFrom),
      }));
      expect(shown.name).toBe(await tabs.nth(i).textContent().then((t) => t.trim()));
      expect(shown.copyInPanel, shown.name).toBe(true);
      expect(shown.code.length, shown.name).toBeGreaterThan(20);
      expect(shown.docs, shown.name).toMatch(/^https:\/\/github\.com\/DXBMARK\/icons/);
      expect(shown.lang, shown.name).toMatch(/\S/);
      seen.push(shown);
    }
    expect(new Set(seen.map((s) => `${s.file}|${s.code}`)).size).toBe(seen.length);
    // Copy the selected example (the last one) and check the clipboard holds exactly what is shown.
    const copy = page.locator('#ref-frameworks [role="tabpanel"]:visible [data-code-copy]');
    await copy.click();
    await expect(copy).toHaveText(/Copied|Copy failed/);
    if (browserName === 'chromium') expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(seen.at(-1).code);
  }); // prettier-ignore
});

test.describe('icon explorer', () => {
  test('full catalogue and collections', async ({ page }) => {
    await ready(page);
    await filters(page, async () => {
      await page.getByRole('radio', { name: 'Premium Duotone' }).click();
      await expect(page.locator('#count')).toHaveText(new RegExp(`^${n(meta.counts.duotone)} icons shown`));
      await page.getByRole('radio', { name: 'Filled' }).click();
      await expect(page.locator('#count')).toHaveText(new RegExp(`^${n(meta.counts.filled)} icons shown`));
      await page.getByRole('radio', { name: 'DXBMARK Core' }).click();
      await expect(page.locator('#count')).toHaveText(new RegExp(`^${meta.counts.dxbmarkCore} icons shown`));
    });
  });
  test('search by name and by Lucide name', async ({ page }) => {
    await ready(page);
    // The search input is debounced (120 ms): wait until this query is applied instead of reading at once.
    await search(page, 'server');
    expect(await shown(page)).toBeLessThan(ALL);
    await expect(page.locator('.cell').first()).toBeVisible();
    // An exact name match comes first, ahead of names and tags that only contain the query.
    await search(page, 'home');
    await expect(page.locator('.cell').first()).toHaveAttribute('aria-label', /^home \(/);
    await filters(page, () => page.getByRole('radio', { name: 'Lucide names' }).click());
    await page.getByLabel('Search icons').fill('LayoutDashboard');
    await expect(page.locator('.cell').first()).toBeVisible();
  });
  test('category filter', async ({ page }) => {
    await ready(page);
    const opt = await page.locator('#cat option').nth(1).getAttribute('value');
    await filters(page, () => page.locator('#cat').selectOption(opt));
    expect(Number((await page.locator('#count').textContent()).replace(/[^0-9]/g, ''))).toBeLessThan(ALL);
  });
  test('size, stroke and colour controls change the rendered icons', async ({ page }) => {
    await ready(page);
    await filters(page, async () => {
      await page.getByRole('radio', { name: 'Premium Duotone' }).click();
      await page.locator('#size').fill('48');
      await expect(page.locator('.cell svg').first()).toHaveAttribute('width', '48');
      await page.locator('#stroke').fill('1.5');
      await expect(page.locator('.cell svg').first()).toHaveAttribute('stroke-width', /1\.5/);
      await page.getByRole('radio', { name: 'Custom' }).click();
      await page.locator('#sc').fill('#16a34a');
      await expect(page.locator('.cell svg path[stroke="#16a34a"]').first()).toBeAttached();
      await page.getByRole('radio', { name: 'Dark' }).click();
    });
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
  test('long names: truncated in the grid, read in full by screen readers, the tooltip and the inspector', async ({
    page,
  }) => {
    await ready(page);
    const name = [...meta.icons.map((i) => i.name)].sort((a, b) => b.length - a.length)[0];
    await search(page, name);
    const cell = page.locator('.cell', { has: page.locator('.nm', { hasText: new RegExp(`^${name}$`) }) }).first();
    await expect(cell).toBeVisible();
    // The visible label is cut with an ellipsis…
    const nm = cell.locator('.nm');
    expect(await nm.evaluate((e) => e.scrollWidth > e.clientWidth)).toBe(true);
    // …but the accessible name, the keyboard tooltip and the inspector all carry the whole name.
    await expect(cell).toHaveAttribute('aria-label', new RegExp(`^${name}\\b`));
    await page.getByLabel('Search icons').focus();
    for (let i = 0; i < 12 && !(await cell.evaluate((e) => e === document.activeElement)); i++)
      await page.keyboard.press('Tab');
    await expect(cell).toBeFocused();
    const tip = page.locator('#dx-tip');
    await expect(tip).toBeVisible();
    await expect(tip).toHaveText(name);
    expect(await tip.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
    await page.keyboard.press('Enter');
    await expect(page.locator('#dname')).toHaveText(name);
    expect(await page.locator('#dname').evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
  });
  test('search: rapid typing, repeated and cleared queries, keyboard selection and no results', async ({ page }) => {
    await ready(page);
    const box = page.getByLabel('Search icons');
    // Rapid typing: only the last query is applied, with the same result as typing it once.
    for (const q of ['h', 'ho', 'hom', 'home']) await box.fill(q);
    await expect(page.locator('#viewport')).toHaveAttribute('data-query', 'home');
    await expect(page.locator('#viewport')).not.toHaveAttribute('data-pending', 'true');
    const home = await shown(page);
    expect(home).toBeGreaterThan(0);
    expect(home).toBeLessThan(ALL);
    // Another query, then the first again: the same result both times.
    await search(page, 'server');
    expect(await shown(page)).not.toBe(ALL);
    await search(page, 'home');
    expect(await shown(page)).toBe(home);
    // Keyboard: the first result takes focus, Enter opens exactly that icon, Escape closes and returns focus.
    const first = page.getByRole('gridcell').first();
    const name = (await first.getAttribute('aria-label')).replace(/ \(.*$/, '');
    await first.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.locator('#dtitle')).toHaveText((await first.getAttribute('aria-label')).match(/\((.*)\)$/)[1]);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page.getByRole('gridcell', { name: new RegExp(`^${name} \\(`) }).first()).toBeFocused();
    // No results: nothing to select and the count says so.
    await search(page, 'zzqx-no-such-icon');
    await expect(page.locator('#count')).toHaveText(/^0 icons shown/);
    await expect(page.getByRole('gridcell')).toHaveCount(0);
    // Clearing restores the whole catalogue.
    await search(page, '');
    await expect(page.locator('#count')).toHaveText(new RegExp(`^${n(ALL)} icons shown`));
  });
  test('details: copy SVG, copy code, framework tabs, SVG and PNG downloads', async ({
    page,
    browserName,
    context,
  }) => {
    if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await ready(page);
    // The search is debounced (120 ms) and redraws the grid. Wait until this exact query is applied, then
    // open the intended icon by name and check that its details are the ones shown (Firefox, run 49100708729).
    await search(page, 'home');
    await page.getByRole('gridcell', { name: /^home \(/ }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.locator('#dtitle')).toHaveText('IconHome');
    const copySvg = page.locator('#cpsvg');
    await copySvg.click();
    await expect(copySvg).toHaveText(/Copied|Copy failed/);
    if (browserName === 'chromium') expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/^<svg /);
    const fw = page.locator('#xfw-tabs');
    for (const [tab, file] of [
      ['Vue and Nuxt', 'App.vue'],
      ['Svelte', 'App.svelte'],
      ['Web Component and Angular', 'main.ts'],
      ['HTML and sprites', 'index.html'],
      ['React', 'App.tsx'],
    ]) {
      await fw.getByRole('tab', { name: tab, exact: true }).click();
      await expect(page.locator('#code')).not.toBeEmpty();
      await expect(page.locator('#code-file')).toHaveText(file);
    }
    await page.locator('#cpcode').click();
    if (browserName === 'chromium')
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
        `import { IconHome } from '@dxbmark/icons';\n\n<IconHome size={32} />`,
      );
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
    await page.route(/\/catalogue\.json(\?|$)/, async (route) => {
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
    await page.route(/\/catalogue\.json(\?|$)/, (route) => route.abort());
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
  test('exports follow the current size, stroke and colours', async ({ page, browserName, context }) => {
    if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await ready(page);
    await filters(page, async () => {
      await page.locator('#size').fill('48');
      await page.locator('#stroke').fill('1.5');
      await page.getByRole('radio', { name: 'Custom' }).click();
      await page.locator('#pc').fill('#16a34a');
    });
    await search(page, 'home');
    await page.getByRole('gridcell', { name: /^home \(/ }).click();
    await expect(page.locator('#isize')).toHaveValue('48');
    await expect(page.locator('#code')).toContainText('size={48}');
    await expect(page.locator('#code')).toContainText('strokeWidth={1.5}');
    await expect(page.locator('#code')).toContainText('color="#16a34a"');
    const [svgDl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download SVG' }).click()]);
    const svg = fs.readFileSync(await svgDl.path(), 'utf8');
    expect(svg).toMatch(/width="48"/);
    expect(svg).toMatch(/stroke-width="1\.5"/);
    expect(svg).toContain('#16a34a');
  }); // prettier-ignore
  test('reset, empty state, results note and metadata', async ({ page }) => {
    await ready(page);
    await expect(page.locator('#reset')).toBeDisabled();
    await expect(page.locator('#note')).toContainText(`${n(meta.counts.outline)} outline`);
    await search(page, 'zzqx-no-such-icon');
    await expect(page.locator('#empty')).toBeVisible();
    await page.locator('#empty-reset').click();
    await expect(page.locator('#count')).toHaveText(new RegExp(`^${n(ALL)} icons shown`));
    await expect(page.locator('#reset')).toBeDisabled();
    await filters(page, async () => {
      await page.getByRole('radio', { name: 'Premium Duotone' }).click();
      await expect(page.locator('#reset')).toBeEnabled();
      await page.locator('#reset').click();
      await expect(page.getByRole('radio', { name: 'All', exact: true })).toHaveAttribute('aria-checked', 'true');
    });
    const head = page.locator('head');
    await expect(head.locator('link[rel=canonical]')).toHaveAttribute('href', /^https:\/\/.+\/explorer\/$/);
    await expect(head.locator('meta[property="og:url"]')).toHaveAttribute('content', /^https:\/\/.+\/explorer\/$/);
    await expect(head.locator('meta[property="og:image"]')).toHaveAttribute('content', /^https:\/\/.+social-preview\.png$/);
    for (const href of await page.locator('link[rel~=icon], link[rel=apple-touch-icon]').evaluateAll((ls) => ls.map((l) => l.href)))
      expect((await page.request.get(href)).status(), href).toBe(200);
    await page.reload();
    await expect(page.locator('#count')).toHaveText(new RegExp(`^${n(ALL)} icons shown`));
  }); // prettier-ignore
  test('narrow screens: filters drawer and inspector sheet', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await ready(page);
    const open = page.locator('#filters-open');
    await expect(open).toBeVisible();
    await open.click();
    await expect(open).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('radio', { name: 'Premium Duotone' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(open).toHaveAttribute('aria-expanded', 'false');
    await expect(open).toBeFocused();
    await page.locator('.cell').first().click();
    await expect(page.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
  });
  test('no horizontal scrolling at any width, in both themes, with the inspector open', async ({ page }) => {
    for (const theme of ['light', 'dark']) {
      await page.addInitScript((t) => localStorage.setItem('dx-theme', t), theme);
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        await ready(page);
        await page.locator('.cell').first().click();
        await expect(page.getByRole('dialog')).toBeVisible();
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow, `${theme} ${width} px`).toBeLessThanOrEqual(0);
      }
    }
  }); // prettier-ignore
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
  // An HTTP 200 is not enough: each Docs page must show its heading and real content, with no script errors or
  // failed requests, inside the same iframe that the Storybook manager loads.
  test('every Docs page shows its heading and content', async ({ page, request }) => {
    const problems = [];
    page.on('pageerror', (e) => problems.push(`script error: ${e.message}`));
    page.on('requestfailed', (r) => problems.push(`failed request: ${r.url()}`));
    page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
    const idx = await (await request.get('storybook/index.json')).json();
    const docs = Object.values(idx.entries).filter((e) => e.type === 'docs');
    expect(docs.map((d) => d.id)).toEqual(
      expect.arrayContaining(['introduction--docs', 'collections--docs', 'components-icon-props--docs']),
    );
    expect(docs.length).toBeGreaterThanOrEqual(10);
    for (const d of docs) {
      await page.goto(`storybook/iframe.html?id=${d.id}&viewMode=docs`);
      const root = page.locator('#storybook-docs');
      await expect(root.locator('h1').first(), d.id).toBeVisible();
      await expect(root.locator('h1').first(), d.id).not.toBeEmpty();
      await expect(root.locator('p, table, pre').first(), d.id).toBeVisible();
      await expect.poll(async () => (await root.innerText()).trim().length, d.id).toBeGreaterThan(200);
    }
    expect(problems).toEqual([]);
  });
  test('manager: DXBMARK brand, sidebar, deep links to Docs and Canvas, favicon', async ({ page, request }, info) => {
    test.skip(!desktop(info), 'the manager layout is checked on the desktop engines');
    await page.goto('storybook/?path=/docs/introduction--docs');
    await expect(page.locator('img[alt="DXBMARK Icons"]').first()).toBeVisible();
    await expect(page).toHaveTitle(/DXBMARK Icons/);
    const sidebar = page.locator('#storybook-explorer-tree');
    for (const name of ['Introduction', 'Collections', 'Technology Outline', 'Premium Duotone', 'Framework support'])
      await expect(sidebar.getByText(name, { exact: true }).first()).toBeVisible();
    const frame = page.frameLocator('#storybook-preview-iframe');
    await expect(frame.locator('#storybook-docs h1').first()).toHaveText(/\S/);
    const idx = await (await request.get('storybook/index.json')).json();
    const story = Object.values(idx.entries).find((e) => e.type === 'story');
    await page.goto(`storybook/?path=/story/${story.id}`);
    await expect(frame.locator('#storybook-root svg').first()).toBeVisible();
    for (const href of await page.locator('link[rel~=icon]').evaluateAll((ls) => ls.map((l) => l.href)))
      expect((await request.get(href)).status(), href).toBe(200);
  }); // prettier-ignore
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
