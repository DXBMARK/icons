# Browser and visual regression testing procedure

## Why browser tests did not run here

This cloud environment blocks browser downloads (`PLAYWRIGHT_DOWNLOAD_HOST` points to a closed address and no browser is installed). That is an environment policy, so it was not worked around. Browser tests are prepared and must run in one of the three places below. Status on 10 December 2026: the suite in `tests/playwright/explorer.spec.mjs` (6 tests in 4 browser projects, 24 runs) passed in GitHub Actions run 48533622232 on commit `863bb21`. Coverage gaps against the earlier 15-test draft are listed in `docs/known-limitations.md`.

What did run here instead:

- SVG visual regression with resvg and pixelmatch: 1,350 renders compared with committed baselines (`tests/visual`), including all 36 Core icons in both directions at all eight sizes and on navy. A deliberate one-icon change was detected (9 differing renders), then restored.
- Explorer behaviour and axe-core accessibility in jsdom (21 checks). Colour contrast cannot be measured in jsdom and is left to the browser run.
- Storybook static build and a render of every story through Storybook's own `composeStories` API.

## Option 1: GitHub Actions (recommended, after the private repository is approved)

`.github/workflows/ci.yml` job `browser` installs Chromium, Firefox and WebKit, builds the Explorer and Storybook and runs `tests/playwright`. The first run creates the screenshot baselines: download the `playwright-report` artefact, review the images, commit `tests/playwright/snapshots`, and from then on any visual change fails the job.

## Option 2: Tariq's Mac

```bash
# macOS, in the workspace folder (no global changes; everything stays in node_modules)
npm ci --ignore-scripts
npm i -D --ignore-scripts @playwright/test @axe-core/playwright http-server
npx playwright install chromium firefox webkit        # browsers go to ~/Library/Caches/ms-playwright
node scripts/build.mjs && node scripts/iconify-export.mjs && node explorer/build.mjs explorer-out
(cd storybook && npm ci --ignore-scripts && npx storybook build -o ../storybook-static --quiet)
npx playwright test -c tests/playwright/playwright.config.mjs --update-snapshots   # first run: creates baselines
npx playwright test -c tests/playwright/playwright.config.mjs                      # later runs: compares
npx playwright show-report tests/playwright/report
```

Expected: all tests pass on chromium, firefox, webkit and mobile; snapshots appear under `tests/playwright/snapshots/<project>/`. To remove the browsers later: `rm -rf ~/Library/Caches/ms-playwright`.

## Option 3: Claude Code on the Mac

Open the workspace in Claude Code and ask it to run the Option 2 commands. Claude Code runs locally, so the browser download works there.
