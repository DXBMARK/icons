#!/usr/bin/env bash
# Rebuilds the package and checks that the new tarball is byte-identical to the one given (same SHA-256).
# Usage: bash scripts/reproducible.sh <first.tgz> <workdir>
set -eu
FIRST=$1; W=$2; ROOT=$(cd "$(dirname "$0")/.." && pwd)
mkdir -p "$W/repro"
A=$(sha256sum "$FIRST" | cut -d' ' -f1)
cd "$ROOT" && node scripts/build.mjs >/dev/null 2>&1 && node scripts/iconify-export.mjs >/dev/null 2>&1
cd "$ROOT/package" && npm pack --pack-destination "$W/repro" >/dev/null 2>&1
B=$(sha256sum "$W/repro/$(basename "$FIRST")" | cut -d' ' -f1)
echo "first $A"; echo "again $B"; [ "$A" = "$B" ]
