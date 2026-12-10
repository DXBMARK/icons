// Manual colour-role decisions made during visual review (10 Dec 2026). Key = Tabler outline name.
// a = accent path indices (secondary colour), f = tinted fill path indices, note = reason.
// Indices refer to Tabler 3.56.0 node order. These replace the role engine output for the icon.
export const OVERRIDES = {
  home: { a: [2], f: [], note: 'door is the point of entry; engine found no closed container' },
  code: { a: [2], f: [], note: 'the slash is the code; brackets frame it' },
  'chart-bar': { a: [2], f: [2], note: 'highest bar is the result; baseline stays primary' },
  user: { a: [0], f: [], note: 'head as identity mark, consistent with users (second person accent)' },
};
