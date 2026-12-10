# ADR-0004: Release gate and manual documentation deployment

Date: 10 December 2026. Status: accepted for 1.0.0-rc.1.

## Context

A successful build alone does not show that a release is safe. The earlier release workflow rebuilt the package in the publishing job, and the documentation site deployed on every push to `main`, including while the repository was private.

## Decision

- `release.yml` calls the full CI workflow on the tagged commit: all Node.js versions, framework builds, browser, visual and accessibility tests, and secret and vulnerability scans.
- One job builds and tests the tarball and records its SHA-256. The publishing job downloads that file, checks the hash and stages those exact files. Nothing is rebuilt.
- Publishing runs only after a maintainer approves the protected `npm-release` environment, and the result stays in npm's staging area until the owner approves it with 2FA.
- `pages.yml` runs only when started by hand with the word `deploy`, from `main`, on a public repository.
- External GitHub Actions are pinned to commit SHAs. Jobs have read-only permissions unless they need more. Pull requests from forks run without secrets.

## Consequences

Releases take longer, and a release cannot happen until the browser baselines are reviewed and committed. That is intended.
