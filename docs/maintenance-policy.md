# Maintenance policy

How DXBMARK maintains `@dxbmark/icons`. It is written for the resources DXBMARK has: one owner and a small team. There is no service-level agreement and no fixed release frequency.

## Versioning

The package follows [Semantic Versioning 2.0.0](https://semver.org/).

| Change | Version |
| --- | --- |
| New icons, new adapters, new optional props, upstream Tabler updates that only add icons | Minor |
| Fixes to rendering, types, metadata or docs. Artwork corrections that keep the meaning | Patch |
| Removing or renaming an export, changing a default (size, stroke, colours), dropping a Node.js or framework version | Major |

Pre-releases use `-rc.N` and are staged under the npm tag `next`.

## Compatibility

- **Node.js:** the active and maintenance LTS lines at the time of release. CI tests Node.js 22, 24 and 26. A Node.js line is dropped only in a major release.
- **Frameworks:** the support table in the README is the contract. Only adapters marked *Tested* are supported for production. *Experimental* adapters can change in a minor release.
- **Browsers:** current versions of Chromium, Firefox and Safari (WebKit).

## Deprecation

1. A renamed icon keeps its old name as an alias marked `@deprecated` in the types for at least one minor release, and until the next major release.
2. The changelog lists every deprecation with its replacement.
3. Removal happens only in a major release.

## Upstream synchronisation

Tabler Icons is pinned to an exact version and used only at build time. Updates follow [upstream-sync.md](./upstream-sync.md). New Tabler icons get duotone roles from the rule engine and are reviewed before release. Nothing is published automatically when Tabler releases.

## Dependency updates

- Dependabot opens weekly pull requests for npm development dependencies and GitHub Actions. Tabler packages are excluded and updated by hand.
- External GitHub Actions are pinned to commit SHAs. An update is reviewed against the action's release notes before merging.
- Every update passes the full CI, including browser, framework and supply-chain checks.

## Security

Security reports follow [SECURITY.md](../SECURITY.md): GitHub private vulnerability reporting first, support@dxbmark.com as the alternative. Fixes are released for the latest minor version.

## Bug triage

1. Confirm the report with the version, framework and a minimal example. Ask for missing details once.
2. Label it: `bug`, `docs`, `upstream` (Tabler artwork) or `question`.
3. Fix confirmed bugs with a regression test. Problems with Tabler drawings are referred upstream.
4. Close issues with no reply for 30 days after a question, with a note that they can be reopened.

## Icon requests

1. Search the catalogue first: the package contains every Tabler icon.
2. Requests that fit DXBMARK's services become DXBMARK Core candidates. Others are referred to Tabler.
3. A new Core icon is drawn on the 24 px grid, reviewed at 16 to 192 px in outline and duotone, and released in a minor version.

## Contribution review

- Every pull request needs CI to pass and an approving review from a code owner. Nothing is merged automatically.
- Contributors do not receive write access to the repository or publishing rights on npm.
- Visual changes include before and after screenshots. Screenshot baselines are only updated after a reviewer has looked at the new images.

## Regression testing

Every change runs `scripts/verify.sh` (build, lint, format, unit and renderer tests, resvg visual regression, pack, publint, types, audit, tarball contents, clean consumer installs), framework production builds (Astro, Nuxt, Next.js, Angular), Playwright browser, visual and accessibility tests, and secret and vulnerability scans.

## Release approval

1. A release pull request sets the version and changelog. `"private": true` is removed only in an approved release pull request.
2. Pushing the matching `v` tag runs every CI check on that commit, then builds and tests one tarball.
3. The owner checks npm's staging queue, then approves the protected `npm-release` environment. The tested tarball, checked by SHA-256 and SHA-512, is submitted once to npm staged publishing. The first version is staged by the owner by hand, as [releasing.md](releasing.md) describes.
4. The DXBMARK owner reviews and approves the staged version on npm with two-factor authentication. Only then is it public.
