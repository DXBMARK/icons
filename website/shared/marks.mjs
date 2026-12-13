/* DXBMARK Icons website: brand marks for frameworks and package managers, written into pages at build time.
 * The drawings are the Simple Icons 16.41.0 files in ./marks, unchanged (see ./marks/README.md for sources and
 * licences). Each mark keeps its brand colour; a black mark (ink) uses the page's text colour so it stays visible on
 * the dark theme. Marks sit on a light chip in both themes, so no mark is recoloured to reach contrast. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MARKS } from './frameworks.js';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'marks');
const cache = new Map();

/** The single path of a Simple Icons file. Fails closed if the file is not the one-path form expected. */
export function markPath(slug) {
  if (!MARKS[slug]) throw new Error(`unknown mark ${slug}`);
  if (!cache.has(slug)) {
    const svg = fs.readFileSync(path.join(DIR, `${slug}.svg`), 'utf8');
    const d = [...svg.matchAll(/<path d="([^"]+)"/g)].map((m) => m[1]);
    if (d.length !== 1 || !/viewBox="0 0 24 24"/.test(svg)) throw new Error(`unexpected mark file ${slug}.svg`);
    if (/[<>"&]/.test(d[0])) throw new Error(`unsafe path data in ${slug}.svg`);
    cache.set(slug, d[0]);
  }
  return cache.get(slug);
}

/** An inline, decorative mark: the control around it carries the accessible name. */
export function markSvg(slug, size = 20) {
  const m = MARKS[slug];
  const cls = m.ink ? 'dx-mark dx-mark-ink' : 'dx-mark';
  const fill = m.ink ? 'currentColor' : m.hex;
  return `<svg class="${cls}" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" focusable="false"><path fill="${fill}" d="${markPath(slug)}"/></svg>`;
}
