#!/usr/bin/env bash
# Runs the Firefox diagnostics and keeps every piece of evidence, also when tests fail.
# Exit status: the recovery suite's own status, so the job shows red when Firefox crashed.
set -u
OUT=diag-out; mkdir -p "$OUT"; touch "$OUT/.start"
bash tests/firefox-diag/env.sh > "$OUT/env-before.txt" 2>&1
bash tests/firefox-diag/sample.sh > "$OUT/samples.txt" 2>&1 & SAMPLER=$!
export MOZ_CRASHREPORTER=1 MOZ_CRASHREPORTER_NO_REPORT=1
cfg=tests/playwright-site/playwright.config.mjs
# 1. Recovery suite: landing light, landing dark, Explorer, old landing (control), 5 fresh contexts each.
DEBUG='pw:browser*' npx playwright test -c "$cfg" --project=firefox --workers="$WORKERS" --retries=0 --repeat-each=5 \
  firefox-recovery > "$OUT/recovery.log" 2> "$OUT/recovery-browser-stderr.log"
STATUS=$?
cp -R tests/playwright-site/report "$OUT/recovery-report" 2>/dev/null
# 2. Per-section and per-rule-set scans (3 fresh contexts each).
npx playwright test -c "$cfg" --project=firefox --workers="$WORKERS" --retries=0 \
  firefox-axe-diagnostics > "$OUT/sections.log" 2>&1
cp -R tests/playwright-site/report "$OUT/sections-report" 2>/dev/null
kill "$SAMPLER" 2>/dev/null
bash tests/firefox-diag/env.sh > "$OUT/env-after.txt" 2>&1
cp test-results/metrics.jsonl "$OUT/" 2>/dev/null
find / -xdev \( -name '*.dmp' -o -name '*.extra' \) -newer "$OUT/.start" 2>/dev/null | head -50 > "$OUT/minidumps.txt"
while read -r f; do cp "$f" "$OUT/" 2>/dev/null; done < "$OUT/minidumps.txt"
(sudo -n dmesg 2>/dev/null || dmesg 2>/dev/null || echo "dmesg not readable") | tail -200 > "$OUT/dmesg-tail.txt"
grep -E "passed|failed|flaky|skipped|crash" "$OUT/recovery.log" "$OUT/sections.log" | tail -20
exit "$STATUS"
