// The kit's cord: a knot that runs into a straight line, with real over-and-under.
import { mix, clamp } from '@/kit';

export type Pt = [number, number];

/**
 * An overhand knot round (cx, cy): a trefoil cut open at the lobe that points
 * along `open` (degrees, y down). Both ends leave through that lobe, crossed.
 */
export function knot(cx: number, cy: number, r: number, { open = 90, n = 48 } = {}): Pt[] {
  const rot = ((open - 30) * Math.PI) / 180;
  const cut = 0.45;
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const t = Math.PI / 3 - cut - (i / n) * (Math.PI * 2 - cut * 2);
    const x = (Math.sin(t) + 2 * Math.sin(2 * t)) / 3;
    const y = (Math.cos(t) - 2 * Math.cos(2 * t)) / 3;
    return [cx + r * (x * Math.cos(rot) - y * Math.sin(rot)), cy + r * (x * Math.sin(rot) + y * Math.cos(rot))];
  });
}

/** A level cord from x0 to x1 with a knot tied in it above the line. */
export const knottedLine = (x0: number, x1: number, y: number, cx: number, r: number): Pt[] =>
  smooth([[x0, y], [mix(x0, cx - r * 1.3, 0.6), y], [cx - r * 0.75, y - r * 0.02], ...knot(cx, y - r * 1.05, r, { n: 40 }), [cx + r * 0.75, y - r * 0.02], [mix(x1, cx + r * 1.3, 0.6), y], [x1, y]], 8);

/** `n + 1` points spaced evenly along a polyline. */
export function even(pts: Pt[], n: number): Pt[] {
  const run = [0];
  for (let i = 1; i < pts.length; i++) run.push(run[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = run[run.length - 1];
  let k = 1;
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const d = (i / n) * total;
    while (k < pts.length - 1 && run[k] < d) k++;
    const t = (d - run[k - 1]) / (run[k] - run[k - 1] || 1);
    return [mix(pts[k - 1][0], pts[k][0], t), mix(pts[k - 1][1], pts[k][1], t)];
  });
}

/** Point-by-point blend between two cords of the same length. */
export const morph = (a: Pt[], b: Pt[], t: number): Pt[] => a.map(([x, y], i): Pt => [mix(x, b[i][0], t), mix(y, b[i][1], t)]);

/** Evenly spaced points along a smooth curve through `pts`. */
export function smooth(pts: Pt[], step = 6): Pt[] {
  const out: Pt[] = [];
  const at = (i: number) => pts[clamp(i, 0, pts.length - 1)];
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const k = Math.max(1, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let j = 0; j < k; j++) {
      const t = j / k;
      const f = (d: 0 | 1) =>
        0.5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t * t + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t ** 3);
      out.push([f(0), f(1)]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

const line = (pts: Pt[]) => 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');

/** Draws points as an outlined, twisted cord. Later stretches lie over earlier ones. */
export function Cord({ pts, w, color, ink, twist = true }: { pts: Pt[]; w: number; color: string; ink: string; twist?: boolean }) {
  const size = 7;
  const chunks: [number, number][] = [];
  for (let i = 0; i < pts.length - 1; i += size) chunks.push([i, Math.min(pts.length - 1, i + size)]);
  const edge = w * 0.2;
  // Twist marks sit at even distances, whatever the spacing of the points.
  const marks: { at: number; d: string }[] = [];
  if (twist) {
    let run = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
      const len = Math.hypot(bx - ax, by - ay) || 1;
      while (run <= len) {
        const t = run / len, x = mix(ax, bx, t), y = mix(ay, by, t);
        const ux = (bx - ax) / len, uy = (by - ay) / len, h = w * 0.3;
        marks.push({ at: i, d: `M${(x - uy * h - ux * h * 0.7).toFixed(1)} ${(y + ux * h - uy * h * 0.7).toFixed(1)}L${(x + uy * h + ux * h * 0.7).toFixed(1)} ${(y - ux * h + uy * h * 0.7).toFixed(1)}` });
        run += w * 0.85;
      }
      run -= len;
    }
  }
  return (
    <g fill="none" strokeLinejoin="round">
      {chunks.map(([a, b], i) => (
        <g key={i}>
          <path d={line(pts.slice(a, b + 1))} stroke={ink} strokeWidth={w + edge * 2} strokeLinecap={i === 0 || b === pts.length - 1 ? 'round' : 'butt'} />
          <path d={line(pts.slice(Math.max(0, a - 2), b + 1))} stroke={color} strokeWidth={w} strokeLinecap="round" />
          {twist && <path d={marks.filter((m) => m.at > a - 1 && m.at <= b - 1).map((m) => m.d).join('')} stroke={ink} strokeOpacity={0.28} strokeWidth={w * 0.1} strokeLinecap="round" />}
        </g>
      ))}
    </g>
  );
}
