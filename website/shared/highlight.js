/* DXBMARK Icons website: a small syntax highlighter for the code examples (JavaScript, TypeScript, JSX, Vue,
 * Svelte, Astro, HTML and shell). Runs at build time for the Developer Reference and in the browser for the
 * Explorer's per-icon snippets. No dependency. Every piece of text is escaped before it is wrapped, so the output
 * only ever contains the span elements written here. */

const KEYWORDS = new Set(
  'import export from default function return const let var if else new await async type interface as of in for while class extends true false null undefined'.split(
    ' ',
  ),
);
// One pass over the source. Order matters: comments and strings first, so their contents are never re-read.
const TOKEN =
  /(\/\*[\s\S]*?\*\/|\/\/[^\n]*|<!--[\s\S]*?--!?>|^---$)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|(<\/?)([A-Za-z][\w.:-]*)|(\/?>)|([A-Za-z_$][\w$-]*)(?==)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)|([{}()[\];,])/gm;

export const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);

/** Splits source code into [kind, text] pairs. Kinds: com, str, tag, attr, num, kw, fn, pun, txt. */
export function tokenize(source, lang = 'js') {
  const src = String(source);
  const out = [];
  let last = 0;
  if (lang === 'sh') {
    // Shell: the command name, flags and the package name are enough.
    for (const m of src.matchAll(/(#[^\n]*)|(--?[\w-]+)|(@[\w/.-]+(?:@[\w.-]+)?)|(^\s*[\w.-]+)/gm)) {
      if (m.index > last) out.push(['txt', src.slice(last, m.index)]);
      out.push([m[1] ? 'com' : m[2] ? 'attr' : m[3] ? 'str' : 'fn', m[0]]);
      last = m.index + m[0].length;
    }
    if (last < src.length) out.push(['txt', src.slice(last)]);
    return out;
  }
  for (const m of src.matchAll(TOKEN)) {
    if (m.index > last) out.push(['txt', src.slice(last, m.index)]);
    const [all, com, str, open, tagName, close, attr, num, word, pun] = m;
    if (com) out.push(['com', com]);
    else if (str) out.push(['str', str]);
    else if (open) out.push(['pun', open], ['tag', tagName]);
    else if (close) out.push(['pun', close]);
    else if (attr) out.push(['attr', attr]);
    else if (num) out.push(['num', num]);
    else if (word) {
      const next = src[m.index + all.length];
      out.push([KEYWORDS.has(word) ? 'kw' : next === '(' ? 'fn' : 'txt', word]);
    } else if (pun) out.push(['pun', pun]);
    last = m.index + all.length;
  }
  if (last < src.length) out.push(['txt', src.slice(last)]);
  return out;
}

/** Highlighted HTML, one <span class="line"> per source line (for line numbers), every text escaped. */
export function highlight(source, lang = 'js') {
  const lines = [[]];
  for (const [kind, text] of tokenize(source, lang)) {
    const parts = text.split('\n');
    parts.forEach((part, i) => {
      if (i > 0) lines.push([]);
      if (part)
        lines.at(-1).push(kind === 'txt' ? escapeHtml(part) : `<span class="tk-${kind}">${escapeHtml(part)}</span>`);
    });
  }
  return lines.map((l) => `<span class="line">${l.join('')}</span>`).join('\n');
}
