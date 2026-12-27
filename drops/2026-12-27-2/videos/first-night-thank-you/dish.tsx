// The kit's dish, drawn in SVG: a fluted jelly that can lean and squash, a
// plate, and a halftone. Pieces stand on (0, 0) with y going up as negative.
import { shade } from '@/kit';

export interface DishColors {
  jelly: string;
  lid: string;
  lining: string;
  plate: string;
  trim: string;
  cherry: string;
}

type Pt = [number, number];
const f1 = (n: number) => Math.round(n * 10) / 10;
const smooth = (pts: Pt[]) => {
  // Catmull-Rom through closed points.
  const n = pts.length;
  const at = (i: number) => pts[(i + n) % n];
  let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${f1(b[0] + (c[0] - a[0]) / 6)} ${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (e[0] - b[0]) / 6)} ${f1(c[1] - (e[1] - b[1]) / 6)} ${f1(c[0])} ${f1(c[1])}`;
  }
  return d + 'Z';
};

export const JELLY_H = 300;

/**
 * Two-tier moulded jelly, 390 wide and 300 tall. `lean` shifts the top sideways
 * in px, `squash` scales the height while the waist bulges to keep its volume.
 */
export function Jelly({ c, id, lean = 0, squash = 1 }: { c: DishColors; id: string; lean?: number; squash?: number }) {
  const warp = ([x, y]: Pt): Pt => {
    const h = -y / JELLY_H;
    const bulge = 1 + (1 - squash) * 0.8 * Math.sin(Math.PI * Math.min(1, Math.max(0, h)));
    return [x * bulge + lean * Math.pow(Math.max(0, h), 1.6), y * squash];
  };
  const tier = (key: string, o: { rb: number; rt: number; yb: number; yt: number; n: number; cap: number; dip: number; turn: number }) => {
    const step = Math.PI / o.n;
    const lobes = Array.from({ length: o.n + 1 }, (_, i) => -Math.PI / 2 + (i + o.turn) * step).filter((t) => Math.abs(t) < Math.PI / 2 + step * 0.4);
    // Outer lobes first, so the ones facing us overlap them.
    return lobes
      .sort((a, b) => Math.abs(b) - Math.abs(a))
      .map((th, i) => {
        const l = Math.max(-Math.PI / 2, th - step * 0.56);
        const r = Math.min(Math.PI / 2, th + step * 0.56);
        const face = Math.cos((l + r) / 2);
        const R = (v: number) => o.rb + (o.rt - o.rb) * v + Math.sin(Math.PI * v) * 8;
        const y = (v: number) => o.yb + (o.yt - o.yb) * v;
        const pts: Pt[] = [];
        for (const v of [0.08, 0.35, 0.65, 0.9]) pts.push([R(v) * Math.sin(l), -y(v) + o.dip * face * (1 - v)]);
        const x0 = R(1) * Math.sin(l), x1 = R(1) * Math.sin(r);
        // The cap rolls over the shoulder toward the middle of the mould.
        pts.push([x0 * 0.94 + (x1 - x0) * 0.16, -y(1) - o.cap * 0.62], [(x0 + x1) / 2 * 0.9, -y(1) - o.cap], [x1 * 0.94 - (x1 - x0) * 0.16, -y(1) - o.cap * 0.62]);
        for (const v of [0.9, 0.65, 0.35, 0.08]) pts.push([R(v) * Math.sin(r), -y(v) + o.dip * face * (1 - v)]);
        const b0 = R(0) * Math.sin(l), b1 = R(0) * Math.sin(r);
        pts.push([b1 - (b1 - b0) * 0.2, -y(0) + o.dip * face + 9], [b0 + (b1 - b0) * 0.2, -y(0) + o.dip * face + 9]);
        const mid = (l + r) / 2;
        const k = 0.05 + 0.24 * Math.max(0, Math.sin(mid + 0.35)); // light from the upper left
        const g = `${id}-${key}${i}`;
        const wide = (x1 - x0) / (o.rt * 2 * Math.sin(step * 0.56));
        const gx = R(0.72) * (Math.sin(l) * 0.7 + Math.sin(r) * 0.3);
        const gloss: Pt[] = [
          [gx, -y(0.92) - o.cap * 0.2],
          [gx + 13 * wide, -y(0.92) - o.cap * 0.32],
          [gx + 11 * wide, -y(0.42)],
          [gx + 4 * wide, -y(0.3)],
          [gx - 2 * wide, -y(0.42)],
        ];
        return (
          <g key={key + i}>
            <defs>
              <linearGradient id={g} x1="0" x2="1" y1="0" y2="0.12">
                <stop offset="0" stopColor={shade(c.jelly, -0.24 - k * 0.6)} />
                <stop offset="0.26" stopColor={shade(c.jelly, Math.max(-0.2, 0.26 - k))} />
                <stop offset="0.62" stopColor={shade(c.jelly, -k * 0.7)} />
                <stop offset="1" stopColor={shade(c.jelly, -0.3 - k * 0.7)} />
              </linearGradient>
            </defs>
            <path d={smooth(pts.map(warp))} fill={`url(#${g})`} />
            {wide > 0.45 && <path d={smooth(gloss.map(warp))} fill="#FFFFFF" opacity={0.62 - k * 0.9} />}
          </g>
        );
      });
  };
  const ring = (rx: number, ry: number, y: number): Pt[] => Array.from({ length: 16 }, (_, i): Pt => [Math.cos((i / 16) * Math.PI * 2) * rx, y + Math.sin((i / 16) * Math.PI * 2) * ry]);
  const core = (rb: number, rt: number, yb: number, yt: number, dip: number): Pt[] => [
    [-rb, -yb - 6], [-rb - 2, -yb - (yt - yb) * 0.35], [-rt - 3, -yb - (yt - yb) * 0.75], [-rt * 0.78, -yt - 6], [0, -yt - 12],
    [rt * 0.78, -yt - 6], [rt + 3, -yb - (yt - yb) * 0.75], [rb + 2, -yb - (yt - yb) * 0.35], [rb, -yb - 6], [rb * 0.6, -yb + dip * 0.8], [0, -yb + dip], [-rb * 0.6, -yb + dip * 0.8],
  ];
  const [tx, ty] = warp([0, -JELLY_H + 6]);
  return (
    <g>
      {/* Coloured light thrown on the plate through the jelly. */}
      <ellipse cx="30" cy="16" rx="236" ry="34" fill={c.jelly} opacity="0.34" />
      {/* Solid cores, so no background shows between the flutes. */}
      <path d={smooth(core(184, 166, 0, 146, 26).map(warp))} fill={shade(c.jelly, -0.34)} />
      {tier('a', { rb: 192, rt: 172, yb: 0, yt: 118, n: 6, cap: 44, dip: 24, turn: 0.5 })}
      <path d={smooth(ring(128, 17, -146).map(warp))} fill={shade(c.jelly, -0.42)} opacity="0.55" />
      <path d={smooth(core(117, 100, 146, 268, 14).map(warp))} fill={shade(c.jelly, -0.34)} />
      {tier('b', { rb: 122, rt: 104, yb: 150, yt: 248, n: 6, cap: 38, dip: 14, turn: 0.5 })}
      <path d={smooth(ring(60, 9, -282).map(warp))} fill={shade(c.jelly, 0.24)} opacity="0.75" />
      <g transform={`translate(${f1(tx)} ${f1(ty)}) rotate(${f1(lean * 0.22)})`}>
        <ellipse cx="2" cy="0" rx="36" ry="9" fill={shade(c.jelly, -0.5)} opacity="0.5" />
        <path d="M4 -62C8 -98 26 -116 50 -126" fill="none" stroke="#4E7F3B" strokeWidth="7" strokeLinecap="round" />
        <circle cx="0" cy="-32" r="38" fill={c.cherry} />
        <path d="M-30 -10A38 38 0 0 0 36 -20A46 46 0 0 1 -30 -10Z" fill={shade(c.cherry, -0.4)} opacity="0.7" />
        <ellipse cx="-13" cy="-48" rx="11" ry="7" transform="rotate(-32 -13 -48)" fill="#FFFFFF" opacity="0.85" />
      </g>
    </g>
  );
}

/** Plate, 700 wide, with a painted ring. */
export function Plate({ c, id, shadow = '#3A1F4A' }: { c: DishColors; id: string; shadow?: string }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-pl`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor={shade(c.plate, 0.6)} />
          <stop offset="0.6" stopColor={c.plate} />
          <stop offset="1" stopColor={shade(c.plate, -0.14)} />
        </linearGradient>
      </defs>
      <ellipse cx="14" cy="62" rx="330" ry="42" fill={shadow} opacity="0.3" />
      <path d="M-350 4C-330 56 -180 86 0 86S330 56 350 4Z" fill={shade(c.plate, -0.26)} />
      <ellipse cx="0" cy="4" rx="350" ry="68" fill={`url(#${id}-pl)`} />
      <ellipse cx="0" cy="5" rx="330" ry="61" fill="none" stroke={c.trim} strokeWidth="9" />
      <ellipse cx="0" cy="11" rx="252" ry="42" fill={shade(c.plate, -0.09)} />
      <ellipse cx="0" cy="15" rx="246" ry="38" fill={shade(c.plate, 0.35)} />
    </g>
  );
}

/** Halftone dots that grow from one edge of a w × h sheet to the other. */
export function Halftone({ w, h, step, color, from = 0, to = 1, max = 0.62 }: { w: number; h: number; step: number; color: string; from?: number; to?: number; max?: number }) {
  let d = '';
  const rows = Math.ceil(h / (step * 0.5));
  for (let j = 0; j <= rows; j++) {
    const y = j * step * 0.5;
    const t = (y / h - from) / (to - from);
    if (t <= 0.03) continue;
    const r = step * 0.5 * max * Math.min(1, t);
    for (let x = j % 2 ? step / 2 : 0; x <= w + step; x += step) d += `M${f1(x - r)} ${f1(y)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(r * 2)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-r * 2)} 0`;
  }
  return <path d={d} fill={color} />;
}
