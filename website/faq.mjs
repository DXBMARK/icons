// Landing page FAQ: the single source for the visible questions and for their structured data (JSON-LD).
// Plain text only. A part written as { text, href } becomes a link in the page and plain text in the JSON-LD.
// {{name}} placeholders are filled from the build's counts.
export const FAQ = [
  {
    q: 'Is the library free?',
    a: [
      "Yes. DXBMARK Icons is MIT licensed. Preserve the licence and third-party notices when required. Brand marks remain subject to their owners' rights.",
    ],
  },
  {
    q: 'Do the collections add up to the total?',
    a: [
      'No. The {{duotone}} duotone-eligible variants are derived styles. The catalogue includes {{outline}} outline, {{filled}} filled and {{core}} Core entries ({{entries}} in total).',
    ],
  },
  {
    q: 'Can I migrate from Lucide?',
    a: [
      '{{lucideNames}} compatibility names are documented across {{lucideRecords}} mapping records, including similar matches. Check geometry and meaning before replacing icons. See the ',
      {
        text: 'Lucide migration guide',
        href: 'https://github.com/DXBMARK/icons/blob/main/docs/lucide-migration-guide.md',
      },
      '.',
    ],
  },
];
