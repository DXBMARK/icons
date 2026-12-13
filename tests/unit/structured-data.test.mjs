import { describe, it, expect } from 'vitest';
import { escapeText, fillValues, faqToHtml, faqToJsonLd, jsonForScript } from '../../scripts/lib/structured-data.mjs';
import { FAQ } from '../../website/faq.mjs';

const VALUES = {
  duotone: '5,155',
  outline: '5,543',
  filled: '1,373',
  core: '36',
  entries: '6,952',
  lucideNames: '194',
  lucideRecords: '97',
};
const ld = (faq) => JSON.parse(jsonForScript({ '@type': 'FAQPage', mainEntity: faqToJsonLd(faq, VALUES) }));
// Everything inside one <script> element: the embedded text must not close the element or open a comment.
const scriptSafe = (s) => !/<\/script|<!--|<script|[<>\u2028\u2029]/i.test(s);

describe('landing page FAQ: one source for the page and its structured data', () => {
  it('renders the approved FAQ markup, with the Lucide link', () => {
    const html = faqToHtml(FAQ, VALUES);
    expect(html.match(/<details>/g)).toHaveLength(3);
    expect(html).toContain('<summary>Is the library free?</summary>');
    expect(html).toContain("subject to their owners' rights.</p></details>");
    expect(html).toContain('(6,952 in total)');
    expect(html).toContain(
      'See the <a href="https://github.com/DXBMARK/icons/blob/main/docs/lucide-migration-guide.md">Lucide migration guide</a>.',
    );
  });
  it('gives the same questions and answers as plain text in JSON-LD', () => {
    const data = ld(FAQ);
    expect(data.mainEntity.map((q) => q.name)).toEqual(FAQ.map((q) => q.q));
    expect(data.mainEntity[2].acceptedAnswer.text).toMatch(
      /^194 compatibility names .* See the Lucide migration guide\.$/,
    );
    expect(JSON.stringify(data)).not.toMatch(/[<>]|\{\{/);
  });
  it('fails the build on an unknown placeholder instead of publishing it', () => {
    expect(() => fillValues('{{nope}} icons', VALUES)).toThrow(/nope/);
    expect(() => faqToHtml([{ q: 'Q {{missing}}', a: ['A'] }], VALUES)).toThrow();
  });
});

describe('hostile or unusual FAQ text', () => {
  const nasty = [
    { q: 'Bold <b>text</b> & "quotes"', a: ['Uses <i>formatting</i> and <code>code</code>.'] },
    { q: 'Nested <scr<script>ipt>alert(1)</script>', a: ['<<script>script>x</script>'] },
    { q: 'Malformed <a href="x" <b', a: ['Unclosed <div', ' and a > b < c'] },
    { q: 'Ends the element </script><script>alert(1)</script>', a: ['<!-- comment --> </SCRIPT >'] },
    { q: "Apostrophes ' and ampersands &amp; &", a: ['Unicode: café, ٣, 日本, emoji 🎉, line\u2028separator\u2029.'] },
  ];
  it('visible HTML contains no markup from the text, only escaped characters', () => {
    const html = faqToHtml(nasty, VALUES);
    const inner = html.replace(/<\/?(details|summary|p)>/g, '');
    expect(inner).not.toMatch(/[<>]/);
    expect(html).toContain('&lt;/script&gt;&lt;script&gt;');
    expect(html).toContain('&amp;amp;');
    expect(html).toContain('café, ٣, 日本, emoji 🎉');
  });
  it('JSON-LD keeps the exact text, parses as JSON and cannot end the script element', () => {
    const out = jsonForScript({ '@type': 'FAQPage', mainEntity: faqToJsonLd(nasty, VALUES) });
    expect(scriptSafe(out)).toBe(true);
    const back = JSON.parse(out);
    expect(back.mainEntity[3].name).toBe('Ends the element </script><script>alert(1)</script>');
    expect(back.mainEntity[4].acceptedAnswer.text).toBe('Unicode: café, ٣, 日本, emoji 🎉, line\u2028separator\u2029.');
    expect(back.mainEntity[1].acceptedAnswer.text).toBe('<<script>script>x</script>');
  });
  it('only https links with plain addresses are accepted', () => {
    for (const href of ['javascript:alert(1)', 'http://example.com', 'https://x.com/"><script>', ' https://x.com'])
      expect(() => faqToHtml([{ q: 'Q', a: [{ text: 'link', href }] }], VALUES)).toThrow(/https/);
  });
  it('escapeText leaves quotes for the approved copy and escapes markup characters', () => {
    expect(escapeText(`a & b < c > d "e" 'f'`)).toBe(`a &amp; b &lt; c &gt; d "e" 'f'`);
  });
});
