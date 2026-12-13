// FAQ rendering from structured content, and safe JSON for an HTML <script> element.
// The FAQ is data (website/faq.mjs): the page HTML and the JSON-LD are both generated from it, so no
// markup is ever parsed or stripped to produce structured data.

const HREF = /^https:\/\/[A-Za-z0-9.-]+(\/[A-Za-z0-9._~%!$&'()*+,;=:@/-]*)?$/;

/** Escapes text for HTML element content. */
export function escapeText(s) {
  return String(s).replace(/[&<>]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[ch]);
}

/** Escapes text for a double-quoted HTML attribute. */
export function escapeAttr(s) {
  return String(s).replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
  );
}

/** Fills {{name}} placeholders; an unknown name is an error, never left in the output. */
export function fillValues(text, values) {
  return String(text).replace(/\{\{(\w+)\}\}/g, (_, k) => {
    if (!Object.hasOwn(values, k)) throw new Error(`FAQ placeholder {{${k}}} has no value`);
    return String(values[k]);
  });
}

function checkFaq(faq) {
  if (!Array.isArray(faq) || faq.length === 0) throw new Error('FAQ must be a non-empty list');
  for (const item of faq) {
    if (typeof item?.q !== 'string' || !item.q.trim()) throw new Error('FAQ question must be text');
    if (!Array.isArray(item.a) || item.a.length === 0) throw new Error(`FAQ answer missing: ${item.q}`);
    for (const part of item.a) {
      if (typeof part === 'string') continue;
      if (typeof part?.text !== 'string' || typeof part?.href !== 'string' || !HREF.test(part.href))
        throw new Error(`FAQ link must have text and an https address: ${item.q}`);
    }
  }
}

/** Visible FAQ markup: <details><summary>question</summary><p>answer</p></details> for each entry. */
export function faqToHtml(faq, values = {}) {
  checkFaq(faq);
  return faq
    .map(({ q, a }) => {
      const answer = a
        .map((part) =>
          typeof part === 'string'
            ? escapeText(fillValues(part, values))
            : `<a href="${escapeAttr(part.href)}">${escapeText(fillValues(part.text, values))}</a>`,
        )
        .join('');
      return `<details><summary>${escapeText(fillValues(q, values))}</summary><p>${answer}</p></details>`;
    })
    .join('');
}

/** schema.org FAQPage entities, plain text, from the same content. */
export function faqToJsonLd(faq, values = {}) {
  checkFaq(faq);
  return faq.map(({ q, a }) => ({
    '@type': 'Question',
    name: fillValues(q, values),
    acceptedAnswer: {
      '@type': 'Answer',
      text: a.map((part) => fillValues(typeof part === 'string' ? part : part.text, values)).join(''),
    },
  }));
}

/**
 * JSON for embedding in <script type="application/ld+json">. JSON.stringify output contains no raw markup
 * structure, but a string value could contain "</script" or "<!--": every <, > and & is written as a \u escape
 * (still the same JSON value), as are U+2028 and U+2029.
 */
export function jsonForScript(value) {
  return JSON.stringify(value).replace(
    /[<>&\u2028\u2029]/g,
    (ch) => `\\u${ch.charCodeAt(0).toString(16).padStart(4, '0')}`,
  );
}
