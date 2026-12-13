#!/usr/bin/env bash
# Diagnostic environment snapshot. Read only. Prints what is available and says so when it is not.
set -u
echo "== date"; date -u +%FT%TZ
echo "== uname"; uname -a
echo "== os"; (. /etc/os-release && echo "$PRETTY_NAME") 2>/dev/null
echo "== cpus"; nproc
echo "== memory"; free -m
echo "== shm"; df -h /dev/shm 2>/dev/null || echo "no /dev/shm"
echo "== ulimit"; ulimit -a
echo "== cgroup"; cat /proc/self/cgroup 2>/dev/null
for f in memory.max memory.high memory.current memory.peak memory.events memory.swap.max pids.max pids.current; do
  [ -r "/sys/fs/cgroup/$f" ] && echo "-- $f: $(tr '\n' ' ' < "/sys/fs/cgroup/$f")"
done
echo "== oom"; grep -E 'oom' /proc/vmstat 2>/dev/null
echo "== processes"; ps -e --no-headers | wc -l; echo "threads: $(ps -eLf --no-headers | wc -l)"
echo "== node"; node --version
echo "== playwright"; npx playwright --version
echo "== browsers"; ls "${PLAYWRIGHT_BROWSERS_PATH:-$HOME/.cache/ms-playwright}" /ms-playwright 2>/dev/null
for d in "${PLAYWRIGHT_BROWSERS_PATH:-$HOME/.cache/ms-playwright}"/firefox-* /ms-playwright/firefox-*; do
  [ -x "$d/firefox/firefox" ] && echo "$d: $("$d/firefox/firefox" --version 2>/dev/null)"
done
echo "== axe"; node -p "require('axe-core/package.json').version + ' / @axe-core/playwright ' + require('@axe-core/playwright/package.json').version"
