# GitHub Actions resource policy

Adopted for DXBMARK/icons on 10 December 2026 and proposed as the standard for DXBMARK software repositories. DXBMARK follows a zero-additional-cost strategy: no paid runner minutes, storage, larger runners or paid CI services.

## Two tiers

| Tier | When | What runs |
| --- | --- | --- |
| Lightweight | Every pull request and every push to `main` | Plan, README and release text check, secret and vulnerability scan. When code changed: `verify.sh` on Node.js 24 (build, lint, format, unit and renderer tests, resvg visual regression, pack, publint, attw, audit, tarball checks, clean consumer installs) |
| Full validation | Version tags (called by `release.yml`), or started by hand for a release candidate or a significant change | Node.js 22, 24 and 26, SBOM, tarball SHA-256, Chromium, Firefox, WebKit and mobile with visual regression and axe, Astro, Nuxt, Next.js and Angular production builds |

A release can only be staged after full validation of the exact tagged commit. The tarball built and tested in that run is the one staged, checked by SHA-256. Nothing is rebuilt after CI.

## Rules

- One required status check, **CI result**. It always reports, so skipped jobs never leave a check pending.
- Documentation-only changes (`docs/`, top-level Markdown, issue and pull request templates, README images, `LICENSE`) skip the build and test jobs.
- A new push to a pull request cancels its previous run. Runs on `main`, release runs and deployments are never cancelled.
- Timeouts match observed run times with headroom: verify 20 minutes, browser 30, frameworks 20, scans 10.
- Browser reports are uploaded only when a browser test fails (7 days). The tested tarball is kept 14 days, the release tarball 30 days. Release evidence lives in the release kit, not in Actions.
- Visual baselines are generated only by hand with a written reason, pushed to a review branch, and merged after review. Never to make a failing test pass.
- Documentation site, npm staging, release publication and visual baselines are manual workflows.
- CodeQL is free on public repositories only. While private it runs only on a weekly schedule or by hand and is skipped; a skipped run is not a scan. Free local scanners (Gitleaks, OSV-Scanner, npm audit, zizmor) cover private development.
- Dependabot: alerts and security updates on. Routine version updates monthly, minor and patch grouped, majors one at a time, never merged automatically. During a release freeze `open-pull-requests-limit` is 0.
- Local first: run `npm run verify` locally before pushing, and push related corrections as one reviewed batch.
- Do not rerun successful workflows without a technical reason. Reuse evidence only for the same commit and artifact.
