#!/usr/bin/env bash
# Production builds of real Astro, Nuxt, Next.js and Angular apps against the packed tarball.
# Usage: bash tests/frameworks/builds.sh package/dxbmark-icons-<version>.tgz [workdir]   Needs the npm registry.
set -u; TGZ=${1:?usage: builds.sh <tarball> [workdir]}; B=${2:-/tmp/dxbmark-frameworks}; mkdir -p "$B"; : > "$B/results.txt"
TGZ=$(cd "$(dirname "$TGZ")" && pwd)/$(basename "$TGZ")
res() { echo "$1 $2" >> $B/results.txt; }
# Astro
rm -rf $B/astro && mkdir -p $B/astro/src/pages && cd $B/astro && echo '{"private":true,"type":"module","scripts":{"build":"astro build"}}' > package.json
npm i --ignore-scripts=false --no-audit --no-fund astro@7.4.14 $TGZ > install.log 2>&1
cat > src/pages/index.astro <<'A'
---
import DxIcon from "@dxbmark/icons/astro";
import { iconHome, iconDxCybersecurity } from "@dxbmark/icons/data";
---
<html><body><DxIcon icon={iconHome} size={32} title="Home" /><DxIcon icon={iconDxCybersecurity} variant="duotone" size="1em" absoluteStrokeWidth /></body></html>
A
if npx astro build > build.log 2>&1 && grep -q 'dxi-home' dist/index.html && grep -q 'non-scaling-stroke' dist/index.html && ! grep -q '<script' dist/index.html; then res astro PASS; else res astro FAIL; fi
# Nuxt
rm -rf $B/nuxt && mkdir -p $B/nuxt/app && cd $B/nuxt && echo '{"private":true,"type":"module"}' > package.json
npm i --no-audit --no-fund nuxt@4.7.1 vue@3.5.47 $TGZ > install.log 2>&1
echo 'export default defineNuxtConfig({ compatibilityDate: "2026-12-01", telemetry: false })' > nuxt.config.ts
cat > app/app.vue <<'V'
<script setup>
import { DxIcon } from "@dxbmark/icons/vue";
import { iconHome, iconDxCybersecurity } from "@dxbmark/icons/data";
</script>
<template><main><DxIcon :icon="iconHome" :size="32" title="Home" /><DxIcon :icon="iconDxCybersecurity" variant="duotone" /></main></template>
V
if NUXT_TELEMETRY_DISABLED=1 npx nuxi generate > build.log 2>&1 && grep -q 'dxi-home' .output/public/index.html && grep -q '#F97E1B' .output/public/index.html; then res nuxt PASS; else res nuxt FAIL; fi
# Next.js
rm -rf $B/next && mkdir -p $B/next/app && cd $B/next && echo '{"private":true}' > package.json
npm i --no-audit --no-fund next@16.5.1 react@19.3.1 react-dom@19.3.1 typescript@5.9.3 @types/react@19.3.3 $TGZ > install.log 2>&1
cat > app/layout.jsx <<'L'
export default function RootLayout({ children }) { return <html lang="en"><body>{children}</body></html>; }
L
cat > app/page.jsx <<'P'
import { IconServerCog, IconDxManagedHosting } from "@dxbmark/icons";
import Client from "./client";
export default function Page() { return <main><IconServerCog size={32} title="Server" /><IconDxManagedHosting variant="duotone" /><Client /></main>; }
P
cat > app/client.jsx <<'C'
"use client";
import { IconProvider, IconHome } from "@dxbmark/icons";
export default function Client() { return <IconProvider value={{ variant: "duotone", size: "1em", absoluteStrokeWidth: true }}><IconHome /></IconProvider>; }
C
if NEXT_TELEMETRY_DISABLED=1 npx next build > build.log 2>&1 && grep -rq 'dxi-server-cog' .next/server/app/index.html && grep -q 'non-scaling-stroke' .next/server/app/index.html; then res next PASS; else res next FAIL; fi
# Angular (Web Component with CUSTOM_ELEMENTS_SCHEMA)
rm -rf $B/angular && mkdir -p $B/angular/src && cd $B/angular && echo '{"private":true}' > package.json
cat > angular.json <<'J'
{ "version": 1, "newProjectRoot": "projects", "projects": { "app": { "projectType": "application", "root": "", "sourceRoot": "src",
  "architect": { "build": { "builder": "@angular/build:application", "options": { "outputPath": "dist", "index": "src/index.html", "browser": "src/main.ts", "tsConfig": "tsconfig.json" } } } } } }
J
echo '{ "compilerOptions": { "strict": true, "target": "ES2022", "module": "preserve", "moduleResolution": "bundler", "skipLibCheck": true, "outDir": "out" }, "files": ["src/main.ts"] }' > tsconfig.json
echo '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>t</title></head><body><app-root></app-root></body></html>' > src/index.html
cat > src/main.ts <<'T'
import { Component, CUSTOM_ELEMENTS_SCHEMA } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { registerIcons, defineDxIcon } from "@dxbmark/icons/element";
import { iconHome, iconDxCybersecurity } from "@dxbmark/icons/data";
registerIcons({ iconHome, iconDxCybersecurity });
defineDxIcon();
@Component({ selector: "app-root", schemas: [CUSTOM_ELEMENTS_SCHEMA], template: `<dx-icon name="home" size="32" label="Home"></dx-icon><dx-icon name="dx-cybersecurity" variant="duotone"></dx-icon>` })
class App {}
bootstrapApplication(App);
T
npm i --no-audit --no-fund @angular/core@22.3.3 @angular/compiler@22.3.3 @angular/common@22.3.3 @angular/platform-browser@22.3.3 @angular/compiler-cli@22.3.3 @angular/build@22.3.1 @angular/cli@22.3.1 typescript@6.0.3 rxjs@7.8.2 tslib@2.8.1 $TGZ > install.log 2>&1
if NG_CLI_ANALYTICS=false npx ng build > build.log 2>&1 && grep -q dx-cybersecurity dist/browser/main.js && ! grep -q server-cog dist/browser/main.js; then res angular PASS; else res angular FAIL; fi
echo DONE >> $B/results.txt
cat $B/results.txt
! grep -q FAIL $B/results.txt
