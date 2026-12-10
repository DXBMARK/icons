# Upstream synchronisation workflow

1. Change the exact pin of `@tabler/icons` (and `@tabler/icons-react`, used only to read renamed-icon aliases) in the workspace `package.json`. Never a range.
2. `npm install --ignore-scripts`. npm checks the registry integrity hash and records it in `package-lock.json`.
3. Update `PINNED` in `scripts/build.mjs` and the version in `scripts/roles.mjs`.
4. `node scripts/roles.mjs`. Review new icons in `docs/reports/duotone-coverage.csv` and the class counts. Check new icons visually with `node scripts/review-sheet.mjs review/new.png <names>`; add overrides to `sources/duotone/overrides.mjs` where the engine's choice is wrong.
5. `bash scripts/verify.sh`. The build stops on a version mismatch, licence change, unexpected SVG content, missing roles, name collisions or rejected design material.
6. `node tests/visual/visual.mjs`. Differences are expected only for icons Tabler changed: inspect `tests/visual/output/*.diff.png`, then `--update`.
7. Record the change with a changeset and in CHANGELOG.md.
8. Publish only after DXBMARK approval. Nothing is published automatically when Tabler releases.
