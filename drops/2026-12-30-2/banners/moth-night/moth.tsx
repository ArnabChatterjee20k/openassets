// A moth drawn from its own wing coordinates. Every point on a wing is (s, t):
// s runs from the body (0) to the hem (1), t from the front edge (0) to the back (1).
// Bands, veins and eyespots are set in those coordinates, so a pattern can never
// leave the wing, and one drawing gives many species.
import { useId } from 'react';
import { hexA, mix, rand, shade } from '@/kit';

type Pt = [number, number];
export interface Cloth {
  /** Forewing ground, its second colour, and the dark of the bands. */
  fore: string;
  fore2: string;
  line: string;
  /** Hindwing ground and second colour. */
  hind: string;
  hind2: string;
  pale: string;
  fur: string;
  pattern: 'merveille' | 'eyes' | 'tiger' | 'brass';
}

export const SPECIES: Record<'merveille' | 'brass' | 'peach' | 'tiger' | 'emperor', Cloth> = {
  merveille: { fore: '#A9D65A', fore2: '#5C9A52', line: '#122118', hind: '#6D7A62', hind2: '#3C4A3B', pale: '#F2F6DF', fur: '#D9E9A8', pattern: 'merveille' },
  brass: { fore: '#8A5A34', fore2: '#E2BE58', line: '#2C190F', hind: '#A98A68', hind2: '#6B4F38', pale: '#F6E7B4', fur: '#C98A4A', pattern: 'brass' },
  peach: { fore: '#6E4B39', fore2: '#4A2F25', line: '#2A1812', hind: '#C9B29A', hind2: '#8F755F', pale: '#F6B9BE', fur: '#8B6350', pattern: 'eyes' },
  tiger: { fore: '#F3E9D2', fore2: '#5B3220', line: '#33190F', hind: '#F08A35', hind2: '#C9561E', pale: '#F8F1DF', fur: '#7A3A20', pattern: 'tiger' },
  emperor: { fore: '#A7A3A0', fore2: '#6D5F66', line: '#231B22', hind: '#E9A25C', hind2: '#B4623C', pale: '#F4E9DC', fur: '#CDC3BB', pattern: 'eyes' },
};

const bez = (p: Pt[], u: number): Pt => {
  const v = 1 - u;
  const k = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u];
  return [0, 1].map((a) => p.reduce((sum, q, i) => sum + q[a] * k[i], 0)) as Pt;
};

interface Wing {
  front: Pt[];
  back: Pt[];
  bulge: number;
  lobes: number;
  depth: number;
}
// Right-hand wings in a box about 1000 wide with the body on x = 0.
const FORE: Wing = { front: [[18, -70], [120, -190], [290, -300], [470, -318]], back: [[22, -10], [140, 60], [270, 92], [392, 62]], bulge: 52, lobes: 7, depth: 9 };
const HIND: Wing = { front: [[20, -20], [130, 10], [250, 40], [360, 66]], back: [[14, 40], [40, 160], [90, 260], [170, 318]], bulge: 74, lobes: 6, depth: 11 };

/** Wing coordinates to the page. */
function at(w: Wing, s: number, t: number): Pt {
  const a = bez(w.front, s);
  const b = bez(w.back, s);
  const f1 = w.front[3];
  const b1 = w.back[3];
  const l = Math.hypot(b1[0] - f1[0], b1[1] - f1[1]);
  const n: Pt = [(b1[1] - f1[1]) / l, -(b1[0] - f1[0]) / l];
  const push = s ** 2.4 * (Math.sin(Math.PI * t) * w.bulge + (Math.abs(Math.sin(t * w.lobes * Math.PI)) - 0.5) * w.depth * s ** 6);
  return [a[0] + (b[0] - a[0]) * t + n[0] * push, a[1] + (b[1] - a[1]) * t + n[1] * push];
}

const d = (pts: Pt[], close = true) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('') + (close ? 'Z' : '');
const N = 84;
const seq = (n: number) => Array.from({ length: n + 1 }, (_, i) => i / n);

/** Outline of the wing, from the body round the hem and back. */
const outline = (w: Wing) => d([...seq(28).map((s) => at(w, s, 0)), ...seq(N).map((t) => at(w, 1, t)), ...seq(28).map((s) => at(w, 1 - s, 1))]);
/** Area between two lines s = lo(t) and s = hi(t). */
const band = (w: Wing, lo: (t: number) => number, hi: (t: number) => number, t0 = 0, t1 = 1) =>
  d([...seq(N).map((u) => at(w, hi(mix(t0, t1, u)), mix(t0, t1, u))), ...seq(N).map((u) => at(w, lo(mix(t1, t0, u)), mix(t1, t0, u)))]);
const line = (w: Wing, s: (t: number) => number, t0 = 0, t1 = 1) => d(seq(N).map((u) => at(w, s(mix(t0, t1, u)), mix(t0, t1, u))), false);

const lace = (base: number, amp: number, n: number, ph = 0) => (t: number) => base + amp * Math.abs(Math.sin((t * n + ph) * Math.PI)) - amp / 2;
const swell = (base: number, amp: number, n: number, ph = 0) => (t: number) => base + amp * Math.sin((t * n + ph) * Math.PI * 2);

function Veins({ w, c, o = 0.22 }: { w: Wing; c: string; o?: number }) {
  return (
    <g fill="none" stroke={c} strokeWidth={2} opacity={o}>
      {[0.12, 0.26, 0.4, 0.54, 0.68, 0.82].map((t) => (
        <path key={t} d={d(seq(20).map((s) => at(w, 0.12 + s * 0.86, 0.5 + (t - 0.5) * Math.min(1, 0.35 + s))), false)} />
      ))}
    </g>
  );
}

/** Fine scales: short dashes running towards the hem. They are what makes it cloth and not vinyl. */
function Scales({ w, c, n, seed, o }: { w: Wing; c: string; n: number; seed: number; o: number }) {
  let path = '';
  for (let i = 0; i < n; i++) {
    const s = 0.12 + rand(i * 1.7 + seed) * 0.84;
    const t = 0.03 + rand(i * 3.1 + seed * 2) * 0.94;
    const [x, y] = at(w, s, t);
    const [x2, y2] = at(w, Math.min(1, s + 0.018 + rand(i + seed) * 0.02), t);
    path += `M${x.toFixed(1)} ${y.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }
  return <path d={path} stroke={c} strokeWidth={2.4} strokeLinecap="round" opacity={o} />;
}

function Eye({ w, s, t, r, c, glow = 0 }: { w: Wing; s: number; t: number; r: number; c: Cloth; glow?: number }) {
  const [x, y] = at(w, s, t);
  return (
    <g transform={`translate(${x} ${y}) rotate(-18)`}>
      <ellipse rx={r * 1.28} ry={r * 1.14} fill={c.line} />
      <ellipse rx={r * 1.08} ry={r * 0.95} fill={c.pale} />
      <ellipse rx={r * 0.84} ry={r * 0.74} fill={c.hind === c.pale ? c.fore2 : c.hind2} />
      <circle r={r * 0.52} fill={c.line} />
      <path d={`M${-r * 0.36} ${-r * 0.2}A${r * 0.42} ${r * 0.42} 0 0 1 ${r * 0.3} ${-r * 0.28}`} stroke={c.pale} strokeWidth={r * 0.11} strokeLinecap="round" fill="none" />
      {glow > 0 && <circle r={r * 1.5} fill={c.pale} opacity={glow} style={{ mixBlendMode: 'screen' }} />}
    </g>
  );
}

function ForePattern({ c, glow }: { c: Cloth; glow: number }) {
  const w = FORE;
  const pale = { fill: c.pale };
  const dark = { fill: c.line };
  if (c.pattern === 'tiger')
    return (
      <>
        {/* Chocolate islands with cream rivers between them. */}
        <path d={band(w, lace(0.2, 0.05, 2), lace(0.33, 0.07, 3, 0.2))} fill={c.fore2} />
        <path d={band(w, lace(0.42, 0.08, 3, 0.4), lace(0.56, 0.06, 4))} fill={c.fore2} />
        <path d={band(w, lace(0.66, 0.08, 4, 0.3), lace(0.81, 0.07, 5, 0.1))} fill={c.fore2} />
        <path d={band(w, lace(0.89, 0.05, 6), () => 1)} fill={c.fore2} />
        <path d={band(w, () => 0.2, () => 1, 0.3, 0.37)} fill={c.fore} />
        <path d={band(w, () => 0.4, () => 1, 0.66, 0.72)} fill={c.fore} />
      </>
    );
  if (c.pattern === 'brass')
    return (
      <>
        {/* Two plates of metal either side of a dark strap. */}
        <path d={band(w, lace(0.3, 0.05, 3), swell(0.5, 0.05, 1), 0.12, 1)} fill={c.fore2} />
        <path d={band(w, swell(0.63, 0.06, 1, 0.2), lace(0.9, 0.05, 7), 0.02, 1)} fill={c.fore2} />
        <path d={line(w, swell(0.5, 0.05, 1), 0.02, 1)} stroke={c.pale} strokeWidth={5} fill="none" />
        <path d={line(w, swell(0.63, 0.06, 1, 0.2))} stroke={c.pale} strokeWidth={5} fill="none" />
        <path d={line(w, lace(0.77, 0.05, 7, 0.1))} stroke={hexA(c.line, 0.5)} strokeWidth={5} fill="none" />
        <path d={line(w, lace(0.95, 0.02, 9))} stroke={c.pale} strokeWidth={4} fill="none" opacity={0.7} />
      </>
    );
  if (c.pattern === 'eyes')
    return (
      <>
        <path d={band(w, () => 0, lace(0.26, 0.05, 3))} fill={c.fore2} />
        <path d={line(w, lace(0.29, 0.05, 3))} stroke={c.pale} strokeWidth={7} fill="none" />
        <path d={band(w, lace(0.72, 0.06, 6), lace(0.86, 0.05, 6))} fill={c.fore2} />
        <path d={line(w, lace(0.7, 0.06, 6))} stroke={c.line} strokeWidth={7} fill="none" />
        <path d={line(w, lace(0.89, 0.05, 6))} stroke={c.pale} strokeWidth={8} fill="none" />
        <Eye w={w} s={0.53} t={0.42} r={46} c={c} glow={glow} />
      </>
    );
  return (
    <>
      {/* Merveille du Jour: lichen cloth, black brackets trimmed in white. */}
      <path d={band(w, () => 0, lace(0.17, 0.05, 2))} fill={c.fore2} opacity={0.7} />
      <path d={band(w, lace(0.36, 0.07, 3, 0.1), lace(0.55, 0.08, 4, 0.2))} fill={c.fore2} opacity={0.62} />
      <path d={band(w, lace(0.78, 0.06, 6), lace(0.93, 0.04, 6))} fill={c.fore2} opacity={0.5} />
      {[[0.2, 0.05, 2, 0], [0.345, 0.07, 3, 0.1], [0.575, 0.08, 4, 0.2], [0.765, 0.06, 6, 0]].map(([b, a, n, ph], i) => (
        <g key={i} fill="none" strokeLinejoin="round">
          <path d={line(w, lace(b + (i % 2 ? -0.022 : 0.022), a, n, ph))} stroke={c.pale} strokeWidth={9} />
          <path d={line(w, lace(b, a, n, ph))} stroke={c.line} strokeWidth={i === 2 ? 13 : 9} strokeDasharray={i === 1 ? '70 16' : i === 2 ? '96 14' : undefined} />
        </g>
      ))}
      {/* Kidney and ring marks. */}
      {[[0.455, 0.3, 27], [0.4, 0.56, 17]].map(([s, t, r]) => {
        const [x, y] = at(w, s, t);
        return (
          <g key={s} transform={`translate(${x} ${y}) rotate(-24)`}>
            <ellipse rx={r * 0.95} ry={r * 1.3} {...dark} />
            <ellipse rx={r * 0.68} ry={r} {...pale} />
            <ellipse rx={r * 0.34} ry={r * 0.6} fill={c.fore2} />
            {glow > 0 && <ellipse rx={r * 1.4} ry={r * 1.7} fill={c.pale} opacity={glow} style={{ mixBlendMode: 'screen' }} />}
          </g>
        );
      })}
      {/* Black tabs along the hem. */}
      {seq(6).slice(0, 6).map((t) => (
        <path key={t} d={band(w, () => 0.905, () => 0.965, t + 0.055, t + 0.11)} {...dark} />
      ))}
    </>
  );
}

function HindPattern({ c, glow }: { c: Cloth; glow: number }) {
  const w = HIND;
  if (c.pattern === 'tiger')
    return (
      <>
        {[[0.52, 0.22, 34], [0.8, 0.2, 38], [0.78, 0.5, 40], [0.76, 0.8, 34]].map(([s, t, r]) => {
          const [x, y] = at(w, s, t);
          return (
            <g key={`${s}${t}`} transform={`translate(${x} ${y})`}>
              <ellipse rx={r} ry={r * 0.86} fill={c.line} />
              <ellipse rx={r * 0.62} ry={r * 0.5} fill="#2E4A73" />
              <ellipse cx={-r * 0.12} cy={-r * 0.16} rx={r * 0.3} ry={r * 0.16} fill="#7FA0C8" />
            </g>
          );
        })}
      </>
    );
  return (
    <>
      <path d={band(w, lace(0.7, 0.06, 5), lace(0.88, 0.05, 6))} fill={c.hind2} />
      <path d={line(w, lace(0.66, 0.06, 5))} stroke={hexA(c.line, 0.75)} strokeWidth={7} fill="none" />
      <path d={line(w, lace(0.915, 0.05, 6))} stroke={c.pale} strokeWidth={7} fill="none" opacity={0.9} />
      {c.pattern === 'eyes' && <Eye w={w} s={0.46} t={0.45} r={40} c={c} glow={glow} />}
    </>
  );
}

/** Feathered antenna: a curved rachis with barbs that shorten towards the tip. */
function Antenna({ c, sway }: { c: Cloth; sway: number }) {
  const p: Pt[] = [[12, -118], [40, -190], [92 + sway, -262], [170 + sway * 1.6, -300]];
  const barbs = seq(22).slice(2).map((u) => {
    const [x, y] = bez(p, u);
    const [x2, y2] = bez(p, Math.min(1, u + 0.02));
    const a = Math.atan2(y2 - y || -1, x2 - x || 1);
    const l = 40 * Math.sin(Math.PI * (0.12 + 0.84 * u)) ** 0.8;
    return [1, -1].map((k) => `M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(a + k * 0.95) * l).toFixed(1)} ${(Math.sin(a + k * 0.95) * l).toFixed(1)}`).join('');
  });
  return (
    <g fill="none" stroke={shade(c.fur, -0.5)} strokeLinecap="round">
      <path d={barbs.join('')} strokeWidth={3.4} />
      <path d={`M${p[0]}C${p[1]} ${p[2]} ${p[3]}`} strokeWidth={6.5} stroke={shade(c.fur, -0.65)} />
    </g>
  );
}

/** Tufts of fur, combed outward and down from the neck. */
function Fur({ c }: { c: Cloth }) {
  const rows = [
    { y: -78, r: 34, n: 17, l: 46 },
    { y: -42, r: 44, n: 19, l: 50 },
    { y: -4, r: 38, n: 17, l: 52 },
  ];
  return (
    <g strokeLinecap="round">
      <ellipse cy={-36} rx={52} ry={82} fill={shade(c.fur, -0.3)} />
      {rows.map((row, j) =>
        seq(row.n).map((u, i) => {
          const a = mix(Math.PI * 0.98, Math.PI * 0.02, u);
          const l = row.l * (0.8 + rand(i * 3.3 + j) * 0.4);
          const x = Math.cos(a) * row.r * 0.9;
          const y = row.y + Math.sin(a) * 14;
          const col = [shade(c.fur, -0.16), c.fur, shade(c.fur, 0.35)][(i * 2 + j) % 3];
          return <path key={`${j}-${i}`} d={`M${x * 0.4} ${y - 16}Q${x} ${y} ${x * 1.42} ${y + l * (0.45 + 0.5 * Math.sin(a))}`} stroke={col} strokeWidth={8} fill="none" />;
        }),
      )}
    </g>
  );
}

/**
 * The moth, centred on its thorax. The box is about 1040 wide and 720 tall.
 * `open` is how far the wings are spread (1 flat, 0 edge on), `glow` lights the eyespots.
 */
export function Moth({ x, y, size, cloth: c, open = 1, rotate = 0, glow = 0, lit = 0.5, detail = 1, opacity = 1, sway = 0 }: { x: number; y: number; size: number; cloth: Cloth; open?: number; rotate?: number; glow?: number; lit?: number; detail?: number; opacity?: number; sway?: number }) {
  const id = 'm' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const k = size / 1040;
  const o = Math.max(0.03, open);
  // Raised wings lift a little as they fold.
  const skew = (1 - o) * -16;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${k})`} opacity={opacity}>
      <defs>
        <clipPath id={`${id}f`}><path d={outline(FORE)} /></clipPath>
        <clipPath id={`${id}h`}><path d={outline(HIND)} /></clipPath>
        <radialGradient id={`${id}g`} gradientUnits="userSpaceOnUse" cx={40} cy={-20} r={520}>
          <stop offset="0" stopColor={c.line} stopOpacity={0.6} />
          <stop offset="0.35" stopColor={c.line} stopOpacity={0.06} />
          <stop offset="0.72" stopColor="#FFFBE6" stopOpacity={0.26 * lit} />
          <stop offset="1" stopColor={c.line} stopOpacity={0.28} />
        </radialGradient>
        <linearGradient id={`${id}b`} x1="0" x2="1">
          <stop offset="0" stopColor={shade(c.fur, -0.45)} />
          <stop offset="0.45" stopColor={shade(c.fur, 0.1)} />
          <stop offset="1" stopColor={shade(c.fur, -0.5)} />
        </linearGradient>
      </defs>
      {[1, -1].map((side) => (
        <g key={side} transform={`scale(${side * o} 1) skewY(${skew})`}>
          <g clipPath={`url(#${id}h)`}>
            <path d={outline(HIND)} fill={c.hind} />
            {detail > 0 && <Scales w={HIND} c={c.hind2} n={220 * detail} seed={5} o={0.5} />}
            <HindPattern c={c} glow={glow} />
            <Veins w={HIND} c={c.line} />
            <path d={outline(HIND)} fill={`url(#${id}g)`} />
          </g>
          <path d={outline(HIND)} fill="none" stroke={c.line} strokeWidth={5} strokeLinejoin="round" />
          {/* The forewing throws a shadow on the hindwing. */}
          <g clipPath={`url(#${id}h)`}><path d={outline(FORE)} fill={c.line} opacity={0.35} transform="translate(-4 22)" /></g>
          <g clipPath={`url(#${id}f)`}>
            <path d={outline(FORE)} fill={c.fore} />
            {detail > 0 && <Scales w={FORE} c={c.fore2} n={420 * detail} seed={2} o={0.6} />}
            <ForePattern c={c} glow={glow} />
            {detail > 0 && <Scales w={FORE} c={c.pale} n={260 * detail} seed={9} o={0.5} />}
            <Veins w={FORE} c={c.line} />
            <path d={outline(FORE)} fill={`url(#${id}g)`} />
          </g>
          <path d={outline(FORE)} fill="none" stroke={c.line} strokeWidth={5} strokeLinejoin="round" />
        </g>
      ))}
      {[1, -1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}><Antenna c={c} sway={sway * side} /></g>
      ))}
      <path d="M-34 10C-40 90 -26 190 0 236C26 190 40 90 34 10Z" fill={`url(#${id}b)`} stroke={c.line} strokeWidth={4} />
      {[52, 88, 124, 158, 190].map((yy, i) => (
        <path key={yy} d={`M${-35 + i * 4} ${yy}Q0 ${yy + 15} ${35 - i * 4} ${yy}`} stroke={hexA(c.line, 0.55)} strokeWidth={5} fill="none" />
      ))}
      <ellipse cy={-122} rx={27} ry={23} fill={shade(c.fur, -0.25)} stroke={c.line} strokeWidth={4} />
      <circle cx={-20} cy={-126} r={11} fill={c.line} />
      <circle cx={20} cy={-126} r={11} fill={c.line} />
      <circle cx={-23} cy={-130} r={3} fill={c.pale} />
      <circle cx={17} cy={-130} r={3} fill={c.pale} />
      <Fur c={c} />
    </g>
  );
}

/** Flat silhouette for distant or shadow moths. */
export function MothShadow({ x, y, size, color, open = 1, rotate = 0, opacity = 1 }: { x: number; y: number; size: number; color: string; open?: number; rotate?: number; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${size / 1040})`} opacity={opacity} fill={color}>
      {[1, -1].map((side) => (
        <g key={side} transform={`scale(${side * Math.max(0.05, open)} 1) skewY(${(1 - open) * -16})`}>
          <path d={outline(HIND)} />
          <path d={outline(FORE)} />
        </g>
      ))}
      <ellipse cy={40} rx={34} ry={190} />
      <path d="M8 -120C40 -190 92 -262 170 -300M-8 -120C-40 -190 -92 -262 -170 -300" stroke={color} strokeWidth={14} fill="none" strokeLinecap="round" />
    </g>
  );
}
