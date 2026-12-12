// Markup normalisation for comparing framework SSR output with the core renderer. Comparison only:
// nothing here sanitises markup for display. Copied next to frameworks.mjs by scripts/verify.sh.

/**
 * Removes HTML comments. Repeats until nothing changes, so nested or overlapping sequences such as
 * "<!<!-- -->-- -->" cannot leave a new comment behind, then removes any unterminated opener or
 * stray closer that is left.
 */
export function stripHtmlComments(s) {
  let out = String(s);
  let prev;
  do {
    prev = out;
    out = out.replace(/<!--[\s\S]*?--!?>/g, '');
  } while (out !== prev);
  do {
    prev = out;
    out = out.replace(/<!--|--!?>/g, '');
  } while (out !== prev);
  return out;
}

/** Comments removed, Vue scope attributes removed, whitespace collapsed. */
export const normaliseMarkup = (s) =>
  stripHtmlComments(s)
    .replace(/ data-v-[^ >]*/g, '')
    .replace(/\s+/g, ' ');
