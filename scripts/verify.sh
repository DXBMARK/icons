#!/usr/bin/env bash
# Full local verification of @dxbmark/icons. Builds, packs, then tests the real tarball in clean consumer projects.
# Usage: bash scripts/verify.sh [workdir]   Needs network access to the npm registry for the consumer installs.
set -u; ROOT=$(cd "$(dirname "$0")/.." && pwd); W=${1:-/tmp/dxbmark-verify}; PASS=0; FAIL=0
step() { echo; echo "=== $1"; shift; if "$@"; then PASS=$((PASS+1)); echo "--> PASS"; else FAIL=$((FAIL+1)); echo "--> FAIL"; fi; }
cd "$ROOT"
step "roles are current" bash -c 'cp sources/duotone/roles.generated.json /tmp/roles.before && node scripts/roles.mjs >/dev/null && cmp -s /tmp/roles.before sources/duotone/roles.generated.json'
step "build" bash -c 'node scripts/build.mjs && node scripts/iconify-export.mjs'
step "lint and formatting (ESLint, Prettier)" npm run --silent lint
step "type check (core renderer, JSDoc)" npm run --silent typecheck
step "unit tests (renderer safety, all components, all variants)" npx vitest run tests/unit
step "visual regression (resvg, 1,350 renders)" node tests/visual/visual.mjs
step "npm pack --dry-run" bash -c "cd package && npm pack --dry-run >/dev/null 2>&1"
step "pack" bash -c 'cd package && rm -f *.tgz && npm pack >/dev/null 2>&1 && ls *.tgz'
TGZ=$(ls "$ROOT"/package/*.tgz)
step "reproducible build (rebuild gives the same tarball, SHA-256)" bash scripts/reproducible.sh "$TGZ" "$W"
step "publint" npx publint package
step "are the types wrong" npx attw "$TGZ" --profile esm-only --exclude-entrypoints ./tokens.css ./astro ./svelte
step "secret scan (tracked files)" node scripts/secret-scan.mjs
step "release readiness (no rejected names, repository fields)" node scripts/check-release-readiness.mjs
step "SBOM (CycloneDX)" node scripts/sbom.mjs
step "workspace dependency audit" bash -c 'npm audit --omit=optional'
step "tarball contents: no confidential, designer or rejected files" bash -c "tar -tzf '$TGZ' | grep -E -i 'archive/|rejected|\.psd$|\.ai$|\.env|signature\.mjs|Interlock|review/|\.task-notes' && exit 1 || exit 0"
step "zero runtime dependencies" node -e "const p=require('$ROOT/package/package.json');process.exit(Object.keys(p.dependencies||{}).length?1:0)"
rm -rf "$W" && mkdir -p "$W"/{none,react,fw}
for d in none react fw; do echo '{"private":true,"type":"module"}' > "$W/$d/package.json"; done
( cd "$W/none" && npm i --ignore-scripts --no-audit --no-fund "$TGZ" >/dev/null 2>&1 )
( cd "$W/react" && npm i --ignore-scripts --no-audit --no-fund "$TGZ" react@19.3.1 react-dom@19.3.1 typescript@7.0.2 @types/react >/dev/null 2>&1 )
( cd "$W/fw" && npm i --ignore-scripts --no-audit --no-fund "$TGZ" vue@3.5.47 svelte@5.60.2 preact@11.3.0 preact-render-to-string@6.8.4 solid-js@1.9.20 @babel/core babel-preset-solid jsdom@31.0.1 react@19.3.1 react-dom@19.3.1 >/dev/null 2>&1 )
cp tests/acceptance/none.mjs "$W/none/"; cp tests/acceptance/react-ssr.mjs tests/acceptance/types.tsx "$W/react/"; cp tests/acceptance/frameworks.mjs tests/acceptance/normalise.mjs "$W/fw/"
step "clean consumer without any framework" bash -c "cd '$W/none' && node none.mjs"
step "no Tabler or Lucide installed in React consumer" bash -c "! ls '$W/react/node_modules' | grep -i -E 'tabler|lucide'"
step "React SSR consumer" bash -c "cd '$W/react' && node react-ssr.mjs 2>/dev/null"
for MR in Bundler NodeNext; do
  step "TypeScript strict, moduleResolution $MR" bash -c "cd '$W/react' && echo '{\"compilerOptions\":{\"strict\":true,\"jsx\":\"react-jsx\",\"module\":\"$([ $MR = Bundler ] && echo ESNext || echo NodeNext)\",\"moduleResolution\":\"$MR\",\"noEmit\":true,\"types\":[]},\"files\":[\"types.tsx\"]}' > tsconfig.json && npx tsc -p ."
done
step "native framework adapters" bash -c "cd '$W/fw' && node frameworks.mjs 2>/dev/null"
step "offline rendering (no network needed at runtime)" bash -c "cd '$W/none' && HTTPS_PROXY=http://127.0.0.1:9 HTTP_PROXY=http://127.0.0.1:9 node -e \"import('@dxbmark/icons/data').then(m=>process.exit(m.toSvg(m.iconHome).startsWith('<svg')?0:1))\""
step "explorer build + behaviour + axe" bash -c "node explorer/build.mjs '$W/explorer' >/dev/null && node tests/acceptance/explorer.mjs '$W/explorer'"
echo; echo "SUMMARY: $PASS passed, $FAIL failed"; [ $FAIL -eq 0 ]
