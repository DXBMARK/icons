# Releasing @dxbmark/icons

One package, one install command: `npm install @dxbmark/icons`. Every release is staged on npm from the exact tarball that full CI tested, and becomes public only when a maintainer approves it with 2FA. No npm token is stored in the repository, in GitHub secrets or on a workstation.

## Rules

- The tarball is built once, by `verify.sh` in full CI, and never rebuilt. Its SHA-256 is recorded in the CI run and checked again before staging.
- The release workflow stages that file (`npm stage publish ./<file>.tgz`). It does not unpack or repack it.
- A version that npm already holds is refused before staging, so there is no second staging attempt.
- Each version has its own checksums and validation evidence. A release candidate's evidence never stands in for a stable version's.
- The repository must be public before the first release: Trusted Publishing produces provenance only for public repositories.

## First version (one time only)

npm can bind a trusted publisher only to a package that already exists, so the owner stages the first version from their own computer. The bytes are still the CI-tested tarball.

1. Merge the release pull request and push the tag `v<version>`. The release workflow runs full CI and records the tarball. When it waits for approval of the `npm-release` environment, reject that job: no trusted publisher exists yet. Download the `release-tarball` artifact and check its SHA-256 against the run summary.
2. Sign in with `npm login` (web sign-in with 2FA; npm issues a 2-hour session, not a stored token).
3. `npm stage publish ./dxbmark-icons-<version>.tgz --access public --tag latest`
4. `npm stage list @dxbmark/icons`, then `npm stage download <stage-id>`, and compare its SHA-256 with step 1. Stop if they differ and reject with `npm stage reject <stage-id>`.
5. `npm stage approve <stage-id>` (2FA).
6. Bind the trusted publisher, stage only: `npm trust github @dxbmark/icons --file release.yml --repository DXBMARK/icons --environment npm-release --allow-stage-publish`
7. On npmjs.com, package settings, Publishing access: "Require two-factor authentication and disallow tokens". Trusted Publishing keeps working.
8. `npm logout`.

The first version has no provenance statement, because it was not published from CI. Every later version has one.

## Every later version

1. Merge the release pull request (removes `"private": true`, sets the version and changelog). Full CI must pass on that commit.
2. Push the tag `v<version>`. The release workflow reruns full CI on the tagged commit, records the tarball's SHA-256 and waits for approval of the `npm-release` environment.
3. Approve the environment. The workflow stages the tested tarball and writes the checks to the run summary.
4. Download the staged tarball (`npm stage download <stage-id>`), compare its SHA-256 with the run summary, then `npm stage approve <stage-id>` (2FA).
5. After approval, check `npm view @dxbmark/icons@<version> dist.integrity` against the `sha512-…` value in the run summary.

## Rolling back

npm versions cannot be replaced. Deprecate a bad version with `npm deprecate @dxbmark/icons@<version> "<reason>"`, move the `latest` tag back with `npm dist-tag add @dxbmark/icons@<previous> latest`, and release a fixed patch version. Unpublishing is a last resort and follows npm's unpublish policy.
