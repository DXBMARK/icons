// Cache-safe asset URLs for the documentation site.
//
// GitHub Pages serves every file with a short public cache lifetime and no content hash in its name. After a
// deploy, a returning visitor can therefore receive the new HTML together with the previous deploy's
// stylesheets and scripts from the browser cache: new markup without its styles, and old scripts looking for
// elements that no longer exist. This module gives every stylesheet, script and data file one version derived
// from their contents, and appends it as ?v=<version> to each reference in the HTML pages and in the scripts'
// own imports and fetches. A deploy that changes any of these files changes every reference, so the browser
// fetches the matching set. Fonts and images are left as they are: their contents do not depend on the markup.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const VERSIONED = /\.(?:css|js|json)$/;
// Directories whose stylesheets, scripts and data files the site loads (Storybook hashes its own file names).
const DIRS = ['assets', 'explorer'];
const PAGES = ['index.html', 'explorer/index.html'];

const STAMP = /\?v=[0-9a-f]{12}(?=["'])/g;
// A rebuild into the same directory starts from unversioned references, so versioning twice gives the same result.
const unstamp = (text) => text.replace(STAMP, '');

const walk = (dir) =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir, { withFileTypes: true })
        .flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]))
    : [];

/** True for a reference this site serves itself: relative, no scheme, no query, a versioned file type. */
export const isLocalAsset = (ref) =>
  VERSIONED.test(ref) && !ref.includes('?') && !ref.includes('#') && !/^[a-z][a-z0-9+.-]*:|^\/\//i.test(ref);

/** One short version for the whole asset set, from the files' paths and contents (order-independent). */
export function assetVersion(outDir) {
  const h = crypto.createHash('sha256');
  const files = DIRS.flatMap((d) => walk(path.join(outDir, d)))
    .filter((f) => VERSIONED.test(f))
    .map((f) => path.relative(outDir, f).split(path.sep).join('/'))
    .sort();
  for (const rel of files)
    h.update(rel + '\0')
      .update(unstamp(fs.readFileSync(path.join(outDir, rel), 'utf8')))
      .update('\0');
  return h.digest('hex').slice(0, 12);
}

/** Appends ?v=<version> to stylesheet, script, preload and module references in an HTML page. */
export function versionHtml(html, v) {
  return html.replace(/(<(?:link|script)\b[^>]*?\s(?:href|src)=)(["'])([^"']+)\2/g, (all, head, q, ref) =>
    isLocalAsset(ref) ? `${head}${q}${ref}?v=${v}${q}` : all,
  );
}

/** Appends ?v=<version> to static, side-effect and dynamic imports, fetch() calls and new URL(…) in a script. */
export function versionScript(js, v) {
  return js.replace(
    /(\bfrom\s*|\bimport\s*|\bimport\(\s*|\bfetch\(\s*|\bnew URL\(\s*)(['"])([^'"\n]+)\2/g,
    (all, head, q, ref) => (isLocalAsset(ref) && !ref.includes('$') ? `${head}${q}${ref}?v=${v}${q}` : all),
  );
}

/** Versions the built site in place. Returns the version and the number of references changed per file. */
export function versionSite(outDir) {
  const v = assetVersion(outDir);
  const changed = {};
  const rewrite = (rel, fn) => {
    const file = path.join(outDir, rel);
    if (!fs.existsSync(file)) return;
    const before = fs.readFileSync(file, 'utf8');
    const after = fn(unstamp(before), v);
    const n = (after.match(STAMP) || []).length;
    if (n) changed[rel] = n;
    if (after !== before) fs.writeFileSync(file, after);
  };
  for (const rel of PAGES) rewrite(rel, versionHtml);
  for (const file of DIRS.flatMap((d) => walk(path.join(outDir, d))).filter((f) => f.endsWith('.js')))
    rewrite(path.relative(outDir, file).split(path.sep).join('/'), versionScript);
  return { version: v, changed };
}
