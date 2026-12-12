# Releasing @dxbmark/icons

One package, one install command: `npm install @dxbmark/icons`. Every version is staged on npm from the exact tarball that full CI tested, and becomes installable only when the owner approves it with 2FA. No npm token is stored in the repository, in GitHub secrets or on a workstation.

## Rules

- The tarball is built once, by `verify.sh` in full CI, and never rebuilt. Its SHA-256 and SHA-512 are recorded by the release workflow and checked again before staging. After approval, npm's `dist.integrity` must equal the recorded SHA-512.
- The release workflow stages that file (`npm stage publish ./<file>.tgz`). It does not unpack or repack it.
- Only the official registry, `https://registry.npmjs.org/`, is used. A different registry in the package manifest stops the release.
- Before staging, the workflow checks the manifest inside the tarball: name `@dxbmark/icons`, the version matches the tag, not private, repository `DXBMARK/icons`, public access. It also checks that it runs in `DXBMARK/icons` on a `v*` tag.
- Registry checks fail closed. A network error, a timeout, HTTP 429, an authentication error, an outage or any unexpected answer stops the release. Only npm's clear "not found" for the whole package, or a package document without this version, lets it continue.
- npm's public package document does not show versions that are waiting in the staging area, and the short-lived OIDC credential that CI uses can run only `npm stage publish` and `npm publish`, not `npm stage list`, `view`, `download` or `approve`. So the owner checks the staging queue with their own npm session before approving staging, and before any recovery attempt.
- Staging is attempted once. The workflow never retries it. After a failed or unclear attempt, nobody reruns the job until the owner has checked `npm stage list @dxbmark/icons`.
- Each version has its own checksums and validation evidence. A release candidate's evidence never stands in for a stable version's.
- The repository must be public before the first release. GitHub-hosted runners are free there, and Trusted Publishing produces provenance only for public repositories and public packages.

## Release modes

The repository variable `NPM_RELEASE_MODE` decides what the release workflow may do. It is set by the owner in the repository settings, never by a workflow.

| Value | What the workflow does |
| --- | --- |
| unset or `bootstrap` | Full CI, all checks, checksums and the `release-tarball` artifact. Nothing is sent to npm. The workflow ends green. |
| `stage` | The same, then waits for the owner to approve the `npm-release` environment, then makes one `npm stage publish` of the tested tarball with an OIDC credential. |
| anything else | The workflow stops before doing anything. |

`stage` also stops if the package does not exist yet, because no trusted publisher can exist for a package that does not exist.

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

The first version has no provenance statement, because it was not published from CI with OIDC. Do not configure the trusted publisher yet (next section).

## Connecting the trusted publisher (with the second genuine release)

npm deletes a new trusted publisher configuration that has not completed a successful publish within 2 days. So the connection is made only when a real release is ready, and no version is ever published just to test it.

1. Merge the release pull request for the next real version. Full CI must pass on that commit.
2. On the same day: `npm trust github @dxbmark/icons --file release.yml --repository DXBMARK/icons --environment npm-release --allow-stage-publish` (stage only: the credential can stage but never publish directly).
3. Set the repository variable `NPM_RELEASE_MODE` to `stage`.
4. Push the tag `v<version>` within the 2 days, and continue with "Every later version" from step 2.

If the 2 days pass without a successful staging, the configuration expires. Create it again only when the next real release is ready.

## Every later version

1. Merge the release pull request (sets the version and changelog). Full CI must pass on that commit.
2. Push the tag `v<version>`. The workflow reruns full CI on the tagged commit, records the checksums, checks the registry and waits for approval of the `npm-release` environment.
3. Before approving, run `npm stage list @dxbmark/icons`. If anything for this version is waiting, reject the environment and deal with that entry first.
4. Approve the environment. The workflow stages the tested tarball once and writes the checks to the run summary.
5. `npm stage download <stage-id>`, compare its SHA-256 with the run summary, then `npm stage approve <stage-id>` (2FA).
6. `npm view @dxbmark/icons@<version> dist.integrity` must equal the SHA-512 in the run summary.

## When staging fails or its result is unclear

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
- Repository variable `NPM_RELEASE_MODE`: unset until the trusted publisher is connected.

## Rolling back

npm versions cannot be replaced. Deprecate a bad version with `npm deprecate @dxbmark/icons@<version> "<reason>"`, move the `latest` tag back with `npm dist-tag add @dxbmark/icons@<previous> latest`, and release a fixed patch version. Unpublishing is a last resort and follows npm's unpublish policy.
