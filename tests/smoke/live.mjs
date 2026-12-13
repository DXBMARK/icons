// Read-only smoke test of the deployed documentation site, in a real browser.
//
//   node tests/smoke/live.mjs                                   # https://icons.dxbmark.com/
//   node tests/smoke/live.mjs http://127.0.0.1:4301/icons/      # a local Pages build (npm run build:site, npm run serve)
//   node tests/smoke/live.mjs --commit <sha> --shots out/       # also require that commit, and save screenshots
//
// It only reads: it loads pages, types into search boxes, switches tabs and themes, and copies to the clipboard of
// its own throwaway browser. It never submits a form, signs in or calls npm. Every check prints PASS or FAIL, and
// the exit code is the number of failures (0 = everything passed). Needs the Playwright browsers (npx playwright
// install chromium), or CHROMIUM=/path/to/chrome.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args.splice(i, 2)[1] : undefined;
};
const wantCommit = opt('--commit');
const shots = opt('--shots');
const base = new URL(args[0] || 'https://icons.dxbmark.com/');
if (!base.pathname.endsWith('/')) base.pathname += '/';
if (shots) fs.mkdirSync(shots, { recursive: true });

let failures = 0;
const results = [];
const check = async (name, fn) => {
  try {
    const note = await fn();
    results.push({ name, ok: true, note });
    console.log(`PASS  ${name}${note ? `: ${note}` : ''}`);
  } catch (e) {
    failures++;
    results.push({ name, ok: false, note: e.message });
    console.log(`FAIL  ${name}: ${e.message.split('\n')[0]}`);
  }
};
const assert = (cond, msg) => {
  if (!cond) throw new Error(msg);
};
const until = async (fn, msg, ms = 15000) => {
  const end = Date.now() + ms;
  for (;;) {
    const v = await fn().catch(() => undefined);
    if (v) return v;
    if (Date.now() > end) throw new Error(msg);
    await new Promise((r) => setTimeout(r, 100));
  }
};
const TYPES = { css: /^text\/css/, js: /javascript/, json: /^application\/json/ };

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
let identity = {};

await check('build identity (build.json)', async () => {
  const ctx = await browser.newContext();
  const r = await ctx.request.get(new URL('build.json', base).href, { headers: { 'cache-control': 'no-cache' } });
  assert(r.ok(), `HTTP ${r.status()}`);
  identity = await r.json();
  await ctx.close();
  assert(/^[0-9a-f]{40}$/.test(identity.commit || ''), 'no commit');
  if (wantCommit) assert(identity.commit.startsWith(wantCommit), `serving ${identity.commit}, expected ${wantCommit}`);
  assert(
    /^[0-9a-f]{12}$/.test(identity.assetVersion || ''),
    'no assetVersion: stylesheets and scripts are not versioned',
  );
  return `commit ${identity.commit.slice(0, 12)}, package ${identity.packageVersion}, assets ${identity.assetVersion}`;
});

// One fresh browser profile per run, as a first-time visitor; reload checks the returning-visitor path.
for (const [label, viewport, theme] of [
  ['desktop 1440, light', { width: 1440, height: 900 }, 'light'],
  ['phone 390, dark', { width: 390, height: 844 }, 'dark'],
]) {
  const ctx = await browser.newContext({ viewport, reducedMotion: 'reduce', isMobile: viewport.width < 500 });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base.origin }).catch(() => {});
  await ctx.addInitScript((t) => localStorage.setItem('dx-theme', t), theme);
  const page = await ctx.newPage();
  const errors = [];
  const assets = [];
  page.on('pageerror', (e) => errors.push(`script error: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`));
  // A request cut short because the next page was opened is not a failure of the site.
  const aborted = (r) => /ABORTED/.test(r.failure()?.errorText || '');
  page.on(
    'requestfailed',
    (r) => new URL(r.url()).host === base.host && !aborted(r) && errors.push(`failed: ${r.url()}`),
  );
  page.on('response', (r) => {
    const u = new URL(r.url());
    if (u.host === base.host && /\.(css|js|json)$/.test(u.pathname) && !u.pathname.endsWith('/build.json'))
      assets.push({ u, status: r.status(), type: r.headers()['content-type'] || '' });
  });
  const assetsOk = (where) => {
    assert(assets.length > 2, `${where}: no stylesheets or scripts loaded`);
    const bad = assets.filter(
      ({ u, status, type }) =>
        ![200, 304].includes(status) ||
        (status === 200 && !TYPES[u.pathname.split('.').pop()].test(type)) ||
        u.searchParams.get('v') !== identity.assetVersion,
    );
    assert(
      !bad.length,
      `${where}: ${bad.map((b) => `${b.status} ${b.u.pathname}${b.u.search} (${b.type})`).join(', ')}`,
    );
    return `${assets.length} files`;
  };
  const shot = (name) =>
    shots && page.screenshot({ path: path.join(shots, `${label.replace(/\W+/g, '-')}-${name}.png`) });

  await check(`${label}: landing page loads, assets versioned with the right types`, async () => {
    await page.goto(base.href);
    await until(() => page.locator('html[data-ready="true"]').count(), 'page never became ready');
    assert((await page.locator('html').getAttribute('data-theme')) === theme, `theme is not ${theme}`);
    await shot('landing');
    return assetsOk('landing');
  });
  await check(`${label}: hero search and suggestions open the library`, async () => {
    await page.locator('#hero-search').fill('cloud upload');
    await page.locator('#hero-search').press('Enter');
    await until(
      () => page.locator('#icon-grid .icon-tile[data-id="cloud-upload"]').isVisible(),
      'no result for "cloud upload"',
    );
    await page.locator('[data-query="Security"]').first().click();
    await until(async () => (await page.locator('#search').inputValue()) === 'Security', 'suggestion did not search');
  });
  await check(`${label}: package manager switcher`, async () => {
    const docs = page.locator('#ref-install [data-pm-switch]');
    await docs.getByRole('tab', { name: 'pnpm', exact: true }).click();
    await until(
      async () => (await docs.locator('[data-pm-cmd]').textContent()) === 'pnpm add @dxbmark/icons',
      'command did not change',
    );
    await docs.getByRole('tab', { name: 'npm', exact: true }).click();
  });
  await check(`${label}: framework example switches and copies`, async () => {
    const tabs = page.locator('#framework-tabs').getByRole('tab');
    await tabs.nth(2).click();
    const panel = page.locator(`#${await tabs.nth(2).getAttribute('aria-controls')}`);
    await until(() => panel.isVisible(), 'panel not shown');
    const file = await panel.locator('[data-code-file]').textContent();
    assert(file === 'App.vue', `file is ${file}`);
    await panel.locator('[data-code-copy]').click();
    await until(
      async () => /Copied|Copy failed/.test(await panel.locator('[data-code-copy]').textContent()),
      'no copy feedback',
    );
  });
  await check(`${label}: Developer Reference contents`, async () => {
    const phone = viewport.width <= 720;
    await page.locator('#developers').scrollIntoViewIfNeeded();
    const toggle = page.locator('#ref-toc-toggle');
    assert(
      (await toggle.isVisible()) === phone,
      phone ? 'no Contents button' : 'Contents button shown on a wide screen',
    );
    if (phone) await toggle.click();
    await page.locator('#ref-toc').getByRole('link', { name: 'Accessibility' }).click();
    await until(
      async () => (await page.locator('#ref-toc a[aria-current]').textContent()) === 'Accessibility',
      'section not marked',
    );
    const top = await page.locator('#ref-accessibility h3').evaluate((h) => h.getBoundingClientRect().top);
    assert(top >= 0 && top < 220, `heading at ${Math.round(top)} px`);
    if (!phone) {
      const toc = await page.locator('#ref-toc').boundingBox();
      assert(toc && toc.y >= 0 && toc.y < viewport.height, 'contents scrolled out of view');
    }
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    assert(overflow <= 0, `page ${overflow} px wider than the screen`);
    await shot('developer-reference');
  });
  await check(`${label}: theme switch`, async () => {
    await page.locator('#theme').click();
    const other = theme === 'light' ? 'dark' : 'light';
    await until(async () => (await page.locator('html').getAttribute('data-theme')) === other, 'theme did not change');
    await page.locator('#theme').click();
  });
  await check(`${label}: reload as a returning visitor`, async () => {
    assets.length = 0;
    await page.reload();
    await until(() => page.locator('html[data-ready="true"]').count(), 'page never became ready');
    return assetsOk('landing after reload');
  });
  await check(`${label}: Explorer search, details and close`, async () => {
    assets.length = 0;
    await page.goto(new URL('explorer/', base).href);
    await until(
      async () => /icons shown/.test((await page.locator('#count').textContent()) || ''),
      'catalogue did not load',
    );
    if (viewport.width <= 900 && (await page.locator('#filters-open').isVisible())) {
      await page.locator('#filters-open').click();
      await page.keyboard.press('Escape');
    }
    await page.getByLabel('Search icons').fill('home');
    await until(() => page.getByRole('gridcell', { name: /^home \(/ }).count(), 'no result for "home"');
    await page.getByRole('gridcell', { name: /^home \(/ }).click();
    await until(() => page.getByRole('dialog').isVisible(), 'details did not open');
    assert((await page.locator('#dtitle').textContent()) === 'IconHome', 'wrong details');
    await shot('explorer');
    await page.keyboard.press('Escape');
    await until(async () => !(await page.getByRole('dialog').isVisible()), 'details did not close');
    return assetsOk('Explorer');
  });
  await check(`${label}: Storybook Docs`, async () => {
    const idx = await (await ctx.request.get(new URL('storybook/index.json', base).href)).json();
    const docs = Object.values(idx.entries).filter((e) => e.type === 'docs');
    assert(docs.length >= 10, `${docs.length} Docs pages`);
    for (const d of [docs[0], docs.find((x) => x.id === 'components-icon-props--docs') || docs[1]]) {
      await page.goto(new URL(`storybook/iframe.html?id=${d.id}&viewMode=docs`, base).href);
      await until(
        async () => ((await page.locator('#storybook-docs').innerText()) || '').trim().length > 200,
        `${d.id} is empty`,
        30000,
      );
    }
    await page.goto(new URL(`storybook/?path=/docs/${docs[0].id}`, base).href);
    await until(() => page.locator('iframe').count(), 'Storybook manager did not load', 30000);
    return `${docs.length} Docs pages`;
  });
  await check(`${label}: no browser errors`, async () => {
    assert(!errors.length, errors.slice(0, 5).join(' | '));
  });
  await ctx.close();
}

await browser.close();
console.log(`\n${results.length - failures} passed, ${failures} failed against ${base.href}`);
process.exitCode = failures;
