// Cut-paper runner bean: a tapering vine through any points, with two-tone
// leaves, scarlet flowers, pods and curling tendrils placed along it.
// Everything is plain SVG, driven by `grow` (0..1) and `frame` (sway).
import { clamp, ease, shade } from '@/kit';

export type Pt = [number, number];
export interface Tones {
  leaf: string;
  /** The shaded half of every leaf, and the stem. */
  deep: string;
  flower: string;
  /** Flower eye. */
  eye: string;
  shadow: string;
}
export interface Growth {
  t: number;
  kind: 'leaf' | 'trio' | 'flower' | 'pod' | 'curl';
  /** -1 left of the direction of travel, 1 right. */
  side: 1 | -1;
  size: number;
  /** Extra degrees on top of the natural angle. */
  turn?: number;
}
interface Sample {
  x: number;
  y: number;
  a: number;
}

/** Evenly spaced samples along a Catmull-Rom curve, with headings. */
export function sampleCurve(pts: Pt[], n = 180): Sample[] {
  const raw: Pt[] = [];
  const at = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < 40; k++) {
      const t = k / 40;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
      raw.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  raw.push(pts[pts.length - 1]);
  const len = [0];
  for (let i = 1; i < raw.length; i++) len.push(len[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const total = len[len.length - 1];
  const even: Pt[] = [];
  for (let i = 0, j = 0; i <= n; i++) {
    const want = (i / n) * total;
    while (j < len.length - 2 && len[j + 1] < want) j++;
    const k = clamp((want - len[j]) / Math.max(1e-6, len[j + 1] - len[j]));
    even.push([raw[j][0] + (raw[j + 1][0] - raw[j][0]) * k, raw[j][1] + (raw[j + 1][1] - raw[j][1]) * k]);
  }
  return even.map(([x, y], i) => {
    const [ax, ay] = even[Math.max(0, i - 1)];
    const [bx, by] = even[Math.min(n, i + 1)];
    return { x, y, a: Math.atan2(by - ay, bx - ax) };
  });
}

const HALF = 'M0 0C16 10 47 6 50-26C53-60 20-78 0-108Z';

/** One leaf, stalk at the origin, tip up, 108 units long. */
export function Leaf({ tones, flip = false }: { tones: Tones; flip?: boolean }) {
  const vein = shade(tones.leaf, 0.42);
  return (
    <g>
      <g transform="translate(5 7)" fill={tones.shadow} opacity={0.16}>
        <path d={HALF} />
        <path d={HALF} transform="scale(-1 1)" />
      </g>
      <path d={HALF} fill={flip ? tones.leaf : tones.deep} />
      <path d={HALF} transform="scale(-1 1)" fill={flip ? tones.deep : tones.leaf} />
      <g fill="none" stroke={vein} strokeLinecap="round" strokeOpacity={0.75}>
        <path d="M0 0V-96" strokeWidth={2.6} />
        <path d="M0-14C12-20 28-22 40-34M0-38C12-44 24-48 34-60M0-14C-12-20-28-22-40-34M0-38C-12-44-24-48-34-60M0-62C8-66 14-70 20-78M0-62C-8-66-14-70-20-78" strokeWidth={1.6} strokeOpacity={0.6} />
      </g>
    </g>
  );
}

/** A bean leaf proper: three leaflets on a short stalk. */
export function Trio({ tones, flip }: { tones: Tones; flip?: boolean }) {
  return (
    <g>
      <path d="M0 0V-46" stroke={tones.deep} strokeWidth={6} strokeLinecap="round" />
      <g transform="translate(-3 -34) rotate(-74) scale(0.84)">
        <Leaf tones={tones} flip={flip} />
      </g>
      <g transform="translate(3 -34) rotate(74) scale(0.84)">
        <Leaf tones={tones} flip={!flip} />
      </g>
      <g transform="translate(0 -46)">
        <Leaf tones={tones} flip={flip} />
      </g>
    </g>
  );
}

/** Runner-bean flowers: one open bloom with two smaller ones behind it. `open` 0..1. */
export function Flower({ tones, open = 1 }: { tones: Tones; open?: number }) {
  const dark = shade(tones.flower, -0.22);
  const pale = shade(tones.flower, 0.3);
  const one = (k: number) => (
    <g transform={`scale(${k})`}>
      <g transform="translate(4 6)" fill={tones.shadow} opacity={0.16}>
        <path d="M0 4C-34 2-46-26-34-46C-22-62-8-56 0-46C8-56 22-62 34-46C46-26 34 2 0 4Z" />
      </g>
      <path d="M0 4C-34 2-46-26-34-46C-22-62-8-56 0-46Z" fill={tones.flower} />
      <path d="M0 4C34 2 46-26 34-46C22-62 8-56 0-46Z" fill={dark} />
      <g transform={`rotate(${-34 * open})`}>
        <path d="M0 2C-22 0-26-20-16-32C-8-40 0-34 0-26Z" fill={pale} />
      </g>
      <g transform={`rotate(${34 * open})`}>
        <path d="M0 2C22 0 26-20 16-32C8-40 0-34 0-26Z" fill={shade(tones.flower, 0.12)} />
      </g>
      <circle cx={0} cy={-8} r={6.5} fill={tones.eye} />
    </g>
  );
  return (
    <g>
      <path d="M0 0C2-20-2-40 0-62" stroke={tones.deep} strokeWidth={5} fill="none" strokeLinecap="round" />
      <g transform="translate(-20 -56) rotate(-46)">{one(0.62 * open + 0.001)}</g>
      <g transform="translate(20 -60) rotate(44)">{one(0.62 * open + 0.001)}</g>
      <g transform="translate(0 -60)">{one(0.2 + 0.8 * open)}</g>
    </g>
  );
}

function Pod({ tones }: { tones: Tones }) {
  return (
    <g>
      <path d="M0 0C-3 14 0 20 4 26" stroke={tones.deep} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M4 22C18 40 24 82 12 128C10 136 4 138 3 130C4 92-6 60-6 34C-6 24-2 18 4 22Z" fill={tones.leaf} />
      <path d="M4 22C18 40 24 82 12 128C10 136 6 137 4 134C12 92 8 54 4 22Z" fill={tones.deep} />
      {[48, 70, 92].map((y, i) => (
        <ellipse key={y} cx={6 + i} cy={y} rx={4.6} ry={7} fill={shade(tones.leaf, 0.35)} opacity={0.8} />
      ))}
    </g>
  );
}

/** Tendril: a curve that winds up into a spiral as it grows. */
function Curl({ tones, k }: { tones: Tones; k: number }) {
  const pts: string[] = [];
  for (let i = 0; i <= 46; i++) {
    const t = i / 46;
    const a = -Math.PI / 2 + t * t * Math.PI * 4.6;
    const r = 34 * (1 - t) ** 0.8;
    pts.push(`${(t * 26 + 24 + Math.cos(a + Math.PI) * r * 0.9 - 24).toFixed(1)} ${(-t * 74 - 26 + Math.sin(a + Math.PI) * r).toFixed(1)}`);
  }
  return <path d={`M0 0L${pts.join('L')}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} fill="none" stroke={tones.deep} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />;
}

/** The whole plant along `pts`. `width` is the stem at its base; it tapers to the tip. */
export function Vine({ pts, tones, growths, grow = 1, width = 12, frame = 0, shadow = true }: { pts: Pt[]; tones: Tones; growths: Growth[]; grow?: number; width?: number; frame?: number; shadow?: boolean }) {
  const N = 180;
  const s = sampleCurve(pts, N);
  const end = clamp(grow) * N;
  if (end < 1) return null;
  const upto = s.slice(0, Math.floor(end) + 1);
  const edge = (k: 1 | -1) =>
    upto.map((q, i) => {
      // Tapers along the plant and again right at the growing tip.
      const w = (width / 2) * (1 - 0.6 * (i / N)) * Math.min(1, (upto.length - i) / 10 + 0.15);
      return `${(q.x - Math.sin(q.a) * w * k).toFixed(1)} ${(q.y + Math.cos(q.a) * w * k).toFixed(1)}`;
    });
  const stem = `M${edge(1).join('L')}L${edge(-1).reverse().join('L')}Z`;
  return (
    <g>
      {shadow && <path d={stem} fill={tones.shadow} opacity={0.14} transform={`translate(${width * 0.4} ${width * 0.6})`} />}
      <path d={stem} fill={tones.deep} />
      {growths.map((g, i) => {
        const k = clamp((clamp(grow) * 1.12 - g.t) / 0.12);
        if (k <= 0) return null;
        const q = s[Math.round(clamp(g.t) * N)];
        const pop = ease.backOut(k);
        const lean = g.kind === 'pod' ? 0 : (q.a * 180) / Math.PI + 90 + g.side * 62 + (g.turn ?? 0);
        const sway = Math.sin(frame / 38 + i * 1.7) * (g.kind === 'pod' ? 5 : 3.2);
        const size = g.size / 108;
        return (
          <g key={i} transform={`translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${(lean + sway + (g.kind === 'pod' ? (g.turn ?? 0) : 0)).toFixed(2)}) scale(${(size * (g.kind === 'curl' ? 1 : pop)).toFixed(4)})`}>
            {g.kind === 'leaf' && (
              <g>
                <path d="M0 0V-22" stroke={tones.deep} strokeWidth={6} strokeLinecap="round" />
                <g transform="translate(0 -20)">
                  <Leaf tones={tones} flip={g.side < 0} />
                </g>
              </g>
            )}
            {g.kind === 'trio' && <Trio tones={tones} flip={g.side < 0} />}
            {g.kind === 'flower' && <Flower tones={tones} open={clamp(k * 1.2)} />}
            {g.kind === 'pod' && <Pod tones={tones} />}
            {g.kind === 'curl' && (
              <g transform={`scale(${g.side} 1)`}>
                <Curl tones={tones} k={k} />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
}
