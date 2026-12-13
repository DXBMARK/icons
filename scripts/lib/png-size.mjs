// Width and height of a PNG from its IHDR chunk, so page metadata is derived from the real image.
const SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

export function pngSize(buf) {
  if (!buf || buf.length < 24 || SIGNATURE.some((b, i) => buf[i] !== b)) throw new Error('not a PNG file');
  if (buf.toString('latin1', 12, 16) !== 'IHDR') throw new Error('PNG without an IHDR chunk first');
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (!width || !height) throw new Error('PNG with zero width or height');
  return { width, height };
}
