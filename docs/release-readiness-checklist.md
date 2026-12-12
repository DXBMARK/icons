# Release-readiness checklist

Historical record: status on 10 December 2026 for `1.0.0-rc.1`. For the current release procedure and test coverage see [releasing.md](./releasing.md) and [known-limitations.md](./known-limitations.md). Nothing is published.

## Done and verified

- [x] One package, `npm install @dxbmark/icons`, zero runtime dependencies, framework peers optional.
- [x] Renderer fixes and input checks (ADR-0003), with 48 regression tests.
- [x] `scripts/verify.sh` passes: build, lint, format, unit and renderer tests, resvg visual regression, pack, publint, attw, audit, tarball contents, clean consumers, TypeScript strict, adapters, offline rendering, Explorer behaviour and axe.
- [x] Production builds pass for Astro 7.4, Nuxt 4.7, Next.js 16.5 and Angular 22.3 (`tests/frameworks/builds.sh`).
- [x] Secret scan (Gitleaks 8.30.0) and npm audit: no findings.
- [x] GitHub Actions pinned to commit SHAs, least-privilege permissions, zizmor: no high or medium findings.
- [x] Release gate (ADR-0004): full CI on the tagged commit, one tested tarball staged by SHA-256, protected environment, owner approval with 2FA.
- [x] Documentation deployment is manual only and refuses to run on a private repository.
- [x] Contacts: support@dxbmark.com (support, Code of Conduct, security alternative), info@dxbmark.com (company).

## Runs in GitHub Actions after the private repository is created

- [ ] CI on Node.js 24 and 26 (Node.js 22 passed locally).
- [ ] Playwright browser, visual and accessibility tests in Chromium, Firefox, WebKit and a mobile viewport. Baselines come from `visual-baselines.yml` and are reviewed before they are committed.
- [ ] OSV-Scanner against both lockfiles (the vulnerability database could not be reached from the preparation environment).

## Needs the owner's approval

1. Making the repository public. Then CodeQL, dependency review, private vulnerability reporting and branch rulesets become available on the free plan.
2. The Trusted Publisher for `@dxbmark/icons` on npmjs.com and the first staging, which creates a public placeholder version.
3. Deploying the documentation site, and later the `icons` DNS record for icons.dxbmark.com.
4. The final release: a release pull request that removes `"private": true` and sets `1.0.0`.
