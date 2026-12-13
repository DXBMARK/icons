#!/usr/bin/env bash
# Round 4: Playwright version matrix. Keeps every piece of evidence, also when tests fail.
set -u
OUT=diag-out; mkdir -p "$OUT" test-results; touch "$OUT/.start"
bash tests/firefox-diag/env.sh > "$OUT/env-before.txt" 2>&1
bash tests/firefox-diag/sample.sh > "$OUT/samples.txt" 2>&1 & SAMPLER=$!
export MOZ_CRASHREPORTER=1 MOZ_CRASHREPORTER_NO_REPORT=1
cfg=tests/playwright-site/playwright.config.mjs
# 1. The permanent accessibility tests exactly as CI runs them (landing light, landing dark, Explorer), 5 times each.
DEBUG='pw:browser*' npx playwright test -c "$cfg" --project=firefox --workers=1 --retries=0 --repeat-each=5 \
  site.spec.mjs --grep "accessibility" > "$OUT/permanent.log" 2> "$OUT/permanent-browser-stderr.log"
STATUS=$?
# 2. Variants: full page, hero without aria-labelledby, page without any aria-labelledby (both themes, 5 runs each).
DEBUG='pw:browser*' npx playwright test -c "$cfg" --project=firefox --workers=1 --retries=0 \
  firefox-version > "$OUT/variants.log" 2> "$OUT/variants-browser-stderr.log"
kill "$SAMPLER" 2>/dev/null
bash tests/firefox-diag/env.sh > "$OUT/env-after.txt" 2>&1
cp test-results/version.jsonl "$OUT/" 2>/dev/null
for f in permanent variants; do echo "===== $f ($PW_VERSION)"; grep -E "✓|✘|passed|failed|flaky" "$OUT/$f.log" | sed -E 's/^ +//'; done
echo "===== version.jsonl"; cat "$OUT/version.jsonl" 2>/dev/null
echo "===== browser versions"; npx playwright --version; ls ~/.cache/ms-playwright/ | grep -i firefox
for d in ~/.cache/ms-playwright/firefox-*; do "$d/firefox/firefox" --version 2>/dev/null; done
echo "===== cgroup and OOM after"; grep -E "^-- |oom" "$OUT/env-after.txt"
echo "===== peak samples"; sort -t'|' -k2 -V "$OUT/samples.txt" | tail -3
echo "===== browser stderr (signal lines, counted)"; grep -hE "exited on signal|SIG[A-Z]+|out of memory" "$OUT"/*browser-stderr.log | sed -E 's/process [0-9]+/process N/; s/ \+[0-9]+m?s$//; s/^\[pid=[0-9]+\]//; s/Parent [0-9]+/Parent N/' | sort | uniq -c | sort -rn | head -10
exit "$STATUS"
