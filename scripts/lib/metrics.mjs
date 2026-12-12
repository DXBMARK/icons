// Per-path geometry metrics for the duotone colour-role engine. Analytic (sampled outline), no rasterising.
// Units are the 24 x 24 Tabler grid. ink = visible stroke area at stroke-width 2 with round caps.
import { svgPathProperties } from 'svg-path-properties';
export function pathMetrics(d) {
  const p = new svgPathProperties(d);
  const raw = p.getTotalLength();
  const len = Number.isFinite(raw) ? raw : 0;
  const n = Math.max(2, Math.ceil(len / 0.2));
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push(p.getPointAtLength((len * i) / n));
  // sub-paths: split on M commands so separate loops are measured separately for area
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (const q of pts) {
    minX = Math.min(minX, q.x);
    minY = Math.min(minY, q.y);
    maxX = Math.max(maxX, q.x);
    maxY = Math.max(maxY, q.y);
  }
  const a0 = pts[0],
    a1 = pts[pts.length - 1];
  const single = (d.match(/[Mm]/g) || []).length === 1;
  const closed = /z\s*$/i.test(d) || (single && Math.hypot(a0.x - a1.x, a0.y - a1.y) < 0.35 && len > 4);
  let area = 0;
  if (closed) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i],
        b = pts[(i + 1) % pts.length];
      area += a.x * b.y - b.x * a.y;
    }
    area = Math.abs(area) / 2;
  }
  const ink = 2 * len + Math.PI; // stroke 2 wide + round end caps
  return {
    pts: pts.filter((_, i) => i % 2 === 0),
    x: minX,
    y: minY,
    w: maxX - minX,
    h: maxY - minY,
    len,
    ink,
    ink16: ink * (16 / 24) ** 2,
    closed,
    fillArea: area,
  };
}
