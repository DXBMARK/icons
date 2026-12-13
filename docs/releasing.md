# Releasing @dxbmark/icons

One package, one install command: `npm install @dxbmark/icons`. Every version is released from the exact tarball that full CI tested. Nothing reaches npm until the owner approves it: in direct mode by approving the protected `npm-release` environment in GitHub, in stage mode by approving the staged version on npm with 2FA. No npm token is stored in the repository, in GitHub secrets or on a workstation.

## Rules

- The tarball is built once, by `verify.sh` in full CI, and never rebuilt. Its SHA-256 and SHA-512 are recorded by the release workflow and checked again before staging. After approval, npm's `dist.integrity` must equal the recorded SHA-512.
- The release workflow publishes or stages that file (`npm publish ./<file>.tgz` or `npm stage publish ./<file>.tgz`). It does not unpack, repack or rebuild it, and no lifecycle script runs.
- Only the official registry, `https://registry.npmjs.org/`, is used. A different registry in the package manifest stops the release.
- Before staging, the workflow checks the manifest inside the tarball: name `@dxbmark/icons`, the version matches the tag, not private, repository `DXBMARK/icons`, public access. It also checks that it runs in `DXBMARK/icons` on a `v*` tag.
- Registry checks fail closed. A network error, a timeout, HTTP 429, an authentication error, an outage or any unexpected answer stops the release. Only npm's clear "not found" for the whole package, or a package document without this version, lets it continue.
- npm's public package document does not show versions that are waiting in the staging area, and the short-lived OIDC credential that CI uses can run only `npm stage publish` and `npm publish`, not `npm stage list`, `view`, `download` or `approve`. So the owner checks the staging queue with their own npm session before approving staging, and before any recovery attempt.
- Publishing or staging is attempted once. The workflow never retries it. After a failed or unclear attempt, nobody reruns the job until the owner has checked the registry (`npm view` for direct, `npm stage list` for stage).
- The website (GitHub Pages, `pages.yml`) and the npm package are released separately. Deploying the website can never publish the package: only `release.yml`, from a `v*` tag, can send anything to npm, and only through the `npm-release` environment.
- Each version has its own checksums and validation evidence. A release candidate's evidence never stands in for a stable version's.
- The repository must be public before the first release. GitHub-hosted runners are free there, and Trusted Publishing produces provenance only for public repositories and public packages.

## Release modes

The repository variable `NPM_RELEASE_MODE` decides what the release workflow may do. It is set by the owner in the repository settings, never by a workflow.

| Value | What the workflow does |
| --- | --- |
| unset or `bootstrap` | Full CI, all checks, checksums and the `release-tarball` artifact. Nothing is sent to npm. The workflow ends green. |
| `stage` | The same, then waits for the owner to approve the `npm-release` environment, then makes one `npm stage publish` of the tested tarball with an OIDC credential. The version becomes installable only after `npm stage approve` (2FA). |
| `direct` | The same, then waits for the owner to approve the `npm-release` environment, checks everything again, makes one `npm publish` of the tested tarball with an OIDC credential (with npm provenance), then checks, read only, that npm serves exactly the tested bytes under the right dist-tag. |
| anything else | The workflow stops before doing anything. Values are exact and lower case: `Direct` or ` direct` stop the release. |

`stage` and `direct` also stop if the package does not exist yet (no trusted publisher can exist for it), and whenever the registry's answer about the version is anything but a clear "not published". Stable versions get the `latest` dist-tag, pre-releases (`1.2.0-rc.1`) get `next`.

## First version (one time only)

npm can bind a trusted publisher only to a package that already exists, so the owner stages the first version from their own computer. The bytes are still the CI-tested tarball.

1. Keep `NPM_RELEASE_MODE` unset or `bootstrap`. Merge the release pull request and push the tag `v<version>`. The workflow runs full CI, records the checksums and uploads the `release-tarball` artifact. It does not contact npm with any credential.
2. Download the `release-tarball` artifact. Check its SHA-256 and SHA-512 against the run summary.
3. Sign in with `npm login` (web sign-in with 2FA, a 2-hour session, not a stored token).
4. `npm stage list @dxbmark/icons --registry=https://registry.npmjs.org/`. Nothing may be waiting.
5. `npm stage publish ./dxbmark-icons-<version>.tgz --access public --tag latest --registry=https://registry.npmjs.org/`
6. Staging a package that does not exist yet creates it. npm then publishes a placeholder version `0.0.0-stage`, which is publicly visible. The real version stays private in the staging queue until it is approved.
7. `npm stage list @dxbmark/icons`, then `npm stage download <stage-id>`, and compare its SHA-256 with step 2. If they differ, stop and run `npm stage reject <stage-id>` (2FA).
8. `npm stage approve <stage-id>` (2FA). Then `npm view @dxbmark/icons@<version> dist.integrity` must equal the SHA-512 from step 2.
9. On npmjs.com, package settings, Publishing access: "Require two-factor authentication and disallow tokens".
10. `npm logout`.

The first version (1.0.0, 12 December 2026) has no provenance statement, because it was not published from CI with OIDC. Later versions use the trusted publisher below.

## Trusted Publisher (npm)

Owner-confirmed configuration on npmjs.com, package `@dxbmark/icons`, Settings, Trusted publishing:

| Field | Value |
| --- | --- |
| Publisher | GitHub Actions |
| Label | DXBMARK Icons - Production Release |
| Repository | `DXBMARK/icons` |
| Workflow filename | `release.yml` (the file name only, case-sensitive) |
| Environment | `npm-release` |
| Direct publishing | allowed |
| Staged publishing | allowed |
| Independent dist-tag management | not allowed (publishing with `--tag` does not need it) |

npm checks this configuration only when it is used. A new configuration that has not completed one successful publish within 2 days expires and cannot be edited. The window never decides when a version is released: if it expires, it is recreated with the next genuine release (see "When the trusted publisher has expired"). No version is ever published only to validate the connection.

npm needs npm CLI 11.5.1 or later and a GitHub-hosted runner. The workflow pins npm 11.21.3, runs on `ubuntu-24.04`, grants `id-token: write` only to the job that sends to npm, and configures no token, so npm uses the OIDC credential. Provenance is generated automatically, because the repository and the package are public.

## Direct publication (NPM_RELEASE_MODE=direct)

### Activation (one time, by the owner)

1. The trusted publisher above exists on npm and the `npm-release` environment is as in "Owner settings".
2. The release pull request for the next genuine version is merged and full CI passed on that commit.
3. Set the repository variable `NPM_RELEASE_MODE` to `direct` (Settings, Secrets and variables, Actions, Variables). Nothing else changes: no secret, no token.

### Every direct release

1. Push the annotated tag `v<version>` on the merged commit. The workflow reruns full CI on the tagged commit, records the tarball's SHA-256 and SHA-512, checks the manifest, licence, repository and tag, and asks the registry whether the version exists.
2. The run waits for the `npm-release` environment. Before approving, read the run summary and run `npm view @dxbmark/icons versions --json`: the version must not be listed.
3. Approve the environment. The publish job checks again that the tag is on `main`, that the tarball's bytes, manifest, version and licence are the tested ones, that no npm token is configured, and asks the registry once more. Only a clear "not published" lets it run `npm publish` once.
4. The read-only `verify-publication` job then waits a bounded time (10 requests, 30 seconds apart) for the registry to list the version, and checks that `dist.integrity` equals the tested SHA-512 and that the dist-tag points to the version. It downloads what npm serves and compares its SHA-256 and SHA-512, installs it in a clean project with lifecycle scripts off, and runs `npm audit signatures` and an attestation check for npm provenance.

### Verifying a publication

The `verify-publication` job reports one of four results:

| Result | Meaning | What to do |
| --- | --- | --- |
| confirmed | npm lists the version with the tested integrity, under the right dist-tag, and serves the tested bytes with valid signatures and provenance | Nothing. Continue with the GitHub Release. |
| processing | The upload was submitted but npm does not list the version yet | Wait, then check by hand: `npm view @dxbmark/icons@<version> dist.integrity`. Never publish again. |
| mismatch | npm lists the version but the integrity or dist-tag is not what was tested | Stop. Treat it as an incident. Do not publish again. |
| unknown | The registry gave no clear answer | Check by hand later. Never publish again. |

By hand, with any npm version 11.21 or later:

```bash
npm view @dxbmark/icons@<version> dist.integrity      # must equal the run's SHA-512
npm view @dxbmark/icons dist-tags                      # latest (or next) must point to <version>
mkdir /tmp/check && cd /tmp/check && npm init -y && npm install @dxbmark/icons@<version> --ignore-scripts && npm audit signatures
```

### After every publication: keep GitHub, the README and the website consistent

The npm registry decides what is published; GitHub records it. After "Verifying a publication" reports confirmed:

1. `node scripts/release/registry-record.mjs <version> <sha512-...>` (read only on npm) writes `scripts/readme-assets/registry-record.json`. Commit it through a normal pull request.
2. The website reads the same record: after that pull request is merged, run the Pages workflow once so the site shows the new version.
3. Create the GitHub Release for the tag with the tested tarball, its `.sha256` and `.sha512`, and the SBOM.

Nothing in the package says whether it is published: the README shows the live npm badge (`img.shields.io/npm/v/@dxbmark/icons`), which always reflects what npm serves. Website, documentation and CI-only changes never need a package release; changes to `package/` (including `package/README.md` and `package/package.json`) ship only with the next approved version.

### When publication fails or its result is unclear

Do not rerun the job: the upload may have reached npm even if the job failed.

1. Wait a few minutes, then `npm view @dxbmark/icons@<version> version`.
2. If the version exists, follow "Verifying a publication". It was published once, which is the goal.
3. If it does not exist after an hour and `npm view @dxbmark/icons versions --json` does not list it, a new attempt is a deliberate owner decision: rerun only the failed `publish` job of the same run, so the same tested tarball is used. Never build a new tarball for the same version.

### When the trusted publisher has expired or is refused

npm refuses the OIDC credential when the configuration is missing, expired or does not match (repository, `release.yml`, environment). The publish job then fails with an authentication error and nothing is published.

1. On npmjs.com, delete the expired configuration and create it again with the values in "Trusted Publisher (npm)". Configurations cannot be edited.
2. Rerun only the failed `publish` job of the same run within 2 days.
3. If the next genuine release is not ready, leave it: recreate the configuration only when it is. Never publish a placeholder version.

### Emergency fallback: interactive publication with 2FA

Only if GitHub Actions or Trusted Publishing is unavailable and a release cannot wait. The bytes are still the CI-tested tarball, and the version has no provenance.

1. Download the `release-tarball` artifact of the tag's run and check its SHA-256 and SHA-512 against the run summary.
2. `npm login` (web sign-in with 2FA, a 2-hour session, not a stored token).
3. `npm view @dxbmark/icons versions --json`: the version must not be listed.
4. `npm publish ./dxbmark-icons-<version>.tgz --access public --tag <latest|next> --ignore-scripts --registry https://registry.npmjs.org/`, confirming with 2FA. Or stage it with `npm stage publish` and approve it with 2FA.
5. Verify as in "Verifying a publication", then `npm logout`.

## Staged publication (NPM_RELEASE_MODE=stage)

1. Merge the release pull request (sets the version and changelog). Full CI must pass on that commit.
2. Push the tag `v<version>`. The workflow reruns full CI on the tagged commit, records the checksums, checks the registry and waits for approval of the `npm-release` environment.
3. Before approving, run `npm stage list @dxbmark/icons`. If anything for this version is waiting, reject the environment and deal with that entry first.
4. Approve the environment. The workflow stages the tested tarball once and writes the checks to the run summary.
5. `npm stage download <stage-id>`, compare its SHA-256 with the run summary, then `npm stage approve <stage-id>` (2FA).
6. `npm view @dxbmark/icons@<version> dist.integrity` must equal the SHA-512 in the run summary.

### When staging fails or its result is unclear

Do not rerun the job. The submission may have reached npm even if the job failed.

1. `npm stage list @dxbmark/icons` with your own session.
2. If an entry for the version is waiting, download it, compare its SHA-256, then approve or reject it.
3. If nothing is waiting and the version is not published, a new attempt is a deliberate owner decision: rerun only the failed `stage` job of the same run, so the same tested tarball is used.

## Owner settings

These are set by the owner in GitHub. Each publication gate stays separate: merging, tagging, staging, approving on npm and deploying Pages are different steps with different approvals.

- `main` ruleset: pull request required, "CI result" required, squash only, no force push, no deletion, no administrator bypass.
- Release tag ruleset for `refs/tags/v*`: no update, no force push, no deletion.
- Secret scanning and push protection on.
- Private vulnerability reporting on.
- Dependabot security alerts on.
- Release immutability on.
- Environment `npm-release`: Tariq as required reviewer, deployments from tags `v*` only, administrators may not bypass, "Prevent self-review" off while Tariq is the only reviewer.
- Environment `github-pages`: deployments from `main` only.
- Repository variable `NPM_RELEASE_MODE`: `bootstrap` (or unset) until the owner activates `stage` or `direct`.
- No repository or environment secrets. No npm token anywhere.

## Rolling back

npm versions cannot be replaced, and a version number is never published twice. Recovery never republishes an existing version. Deprecate a bad version with `npm deprecate @dxbmark/icons@<version> "<reason>"`, move the `latest` tag back with `npm dist-tag add @dxbmark/icons@<previous> latest`, and release a fixed patch version. Unpublishing is a last resort and follows npm's unpublish policy.
