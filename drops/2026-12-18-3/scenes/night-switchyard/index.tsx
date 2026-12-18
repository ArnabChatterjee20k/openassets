import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text, toggle } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, IsoWindow, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Night Switchyard',
  description:
    'Landing-page hero for Waymark: a MacBook in a moonlit forest clearing sends three neon tracks to a switch post, where they split to their own glowing exit gates (FRA, TYO, DIRECT). Packets ride each track, fireflies drift, and once a loop the switch flips with a flash.',
  tags: ['hero', 'isometric', 'network', 'routing', 'night', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  exit1: text('Gate 1').default('FRA'),
  exit2: text('Gate 2').default('TYO'),
  exit3: text('Gate 3').default('DIRECT'),
  skyTop: color('Sky top').default('#050C08'),
  skyBottom: color('Sky bottom').default('#1C3A28'),
  ground: color('Ground').default('#2C4A34'),
  moss: color('Moss').default('#4E8A5B'),
  pine: color('Pines').default('#1F3D2A'),
  laptop: color('Laptop').default('#C8D0C6'),
  lane1: color('Lane 1').default('#B5E550'),
  lane2: color('Lane 2').default('#FF9F43'),
  lane3: color('Lane 3').default('#6FE3B4'),
  glow: color('Lantern / fireflies').default('#FFC65C'),
  night: toggle('Night (stars + moon)').default(true),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  dusk: { skyTop: '#2B1B3E', skyBottom: '#FF9A62', ground: '#4A3A40', moss: '#7A6A4E', pine: '#3A2A3E', lane1: '#FFE066', lane2: '#FF5C8A', lane3: '#8AE3FF' },
  day: { skyTop: '#8FCBEF', skyBottom: '#E8F6FB', ground: '#6B9E5E', moss: '#8CC66A', pine: '#3E7A4E', laptop: '#E4E8EC', lane1: '#3E9A2B', lane2: '#E4572E', lane3: '#1D7FA6', glow: '#FFD27F', night: false },
  ultraviolet: { skyTop: '#0A0014', skyBottom: '#2A0848', ground: '#2A1442', moss: '#4A2A6E', pine: '#1E0B33', lane1: '#B026FF', lane2: '#FF2E88', lane3: '#FFD600', glow: '#FF8CC2' },
  'deep-sea': { skyTop: '#01121A', skyBottom: '#0A3A4A', ground: '#0E3A44', moss: '#1B6F7A', pine: '#08303A', lane1: '#2EF2C4', lane2: '#FF7A59', lane3: '#7FB2FF', glow: '#BFF7EA' },
};

type P = z.infer<typeof schema>;

const U = 45;
const LOOP = scene.loop;
const OX = 556;
const OY = 232;
const INK = 'rgba(4,10,6,0.7)';
const C30 = Math.cos(Math.PI / 6);

// World coordinates project around (0, 0); the world group is translated to (OX, OY).
const S = (p: P3): [number, number] => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);

// ── Track geometry in world space ──
type V2 = [number, number];
const GX = 12.2; // gate plane
const J: V2 = [7.4, 6]; // junction
const STARTS: V2[] = [
  [4.9, 5.1],
  [4.9, 6],
  [4.9, 6.9],
];
const GATES = [2.6, 6, 9.4];

const cubic = (t: number, a: V2, b: V2, c: V2, d: V2): V2 => {
  const u = 1 - t;
  return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]];
};

/** Ground-plane polyline for lane i: laptop → junction → gate → off the edge. */
function lanePts(i: number): V2[] {
  const s = STARTS[i];
  const g: V2 = [GX, GATES[i]];
  const out: V2[] = [];
  for (let k = 0; k <= 14; k++) out.push(cubic(k / 14, s, [6.2, s[1]], [6.6, J[1]], J));
  for (let k = 1; k <= 22; k++) out.push(cubic(k / 22, J, [9.2, J[1]], [10.4, g[1]], g));
  out.push([13.8, g[1]]);
  return out;
}
const toPath = (ps: V2[], z = 0.03) =>
  ps
    .map(([x, y], k) => {
      const [a, b] = S([x, y, z]);
      return `${k ? 'L' : 'M'}${a.toFixed(1)},${b.toFixed(1)}`;
    })
    .join(' ');

function Pine({ x, y, s = 1, p }: { x: number; y: number; s?: number; p: P }) {
  const [cx] = S([x, y, 0]);
  const tier = (base: number, r: number, hh: number, k: number) => {
    const by = S([x, y, base])[1];
    const rx = r * U * 1.22;
    const ry = r * U * 0.7;
    const top = by - hh * U;
    return (
      <g key={k}>
        <path d={`M${cx - rx},${by} A${rx},${ry} 0 0 0 ${cx + rx},${by} L${cx},${top} Z`} fill={shade(p.pine, -0.1)} stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
        <path d={`M${cx},${top} L${cx + rx},${by} A${rx},${ry} 0 0 1 ${cx + rx * 0.15},${by + ry * 0.95} Z`} fill={shade(p.pine, 0.18)} opacity="0.85" />
      </g>
    );
  };
  const [gx, gy] = S([x, y, 0]);
  return (
    <g>
      <ellipse cx={gx + 0.5 * U * s} cy={gy + 0.15 * U} rx={0.9 * U * s} ry={0.35 * U * s} fill="#000" opacity="0.3" filter="url(#sy-blur)" />
      <IsoCylinder x={x} y={y} r={0.09 * s} h={0.5 * s} color="#4A3426" u={U} ink={{ stroke: INK }} />
      {tier(0.4 * s, 0.75 * s, 1.4 * s, 0)}
      {tier(1.1 * s, 0.58 * s, 1.2 * s, 1)}
      {tier(1.75 * s, 0.4 * s, 1.0 * s, 2)}
    </g>
  );
}

function Gate({ i, p, label }: { i: number; p: P; label: string }) {
  const gy = GATES[i];
  const c = [p.lane1, p.lane2, p.lane3][i];
  const post = shade(p.ground, -0.35);
  const arch: P3[] = [];
  arch.push([GX + 0.11, gy + 0.7, 0.05]);
  for (let k = 0; k <= 16; k++) {
    const th = (k / 16) * Math.PI;
    arch.push([GX + 0.11, gy + 0.7 * Math.cos(th), 1.2 + 0.7 * Math.sin(th)]);
  }
  arch.push([GX + 0.11, gy - 0.7, 0.05]);
  const archPts = arch.map((q) => S(q).map((v) => v.toFixed(1)).join(',')).join(' ');
  const [lx, ly] = S([GX + 0.12, gy, 2.42]);
  return (
    <g>
      {/* light pooling on the ground through the gate */}
      <ellipse cx={S([GX + 0.4, gy, 0])[0]} cy={S([GX + 0.4, gy, 0])[1]} rx={1.6 * U} ry={0.8 * U} fill={c} opacity="0.22" filter="url(#sy-blur)">
        <animate attributeName="opacity" values="0.16;0.3;0.16" dur="2s" begin={`-${i * 0.6}s`} repeatCount="indefinite" />
      </ellipse>
      <IsoBox x={GX - 0.1} y={gy - 1.0} w={0.2} d={0.2} h={2.1} color={post} u={U} ink={{ stroke: INK }} />
      <IsoBox x={GX - 0.1} y={gy + 0.8} w={0.2} d={0.2} h={2.1} color={post} u={U} ink={{ stroke: INK }} />
      <IsoBox x={GX - 0.12} y={gy - 1.08} z={2.1} w={0.24} d={2.16} h={0.62} color={shade(p.ground, -0.5)} u={U} ink={{ stroke: INK }} />
      {/* neon arch: glow + tube + core */}
      <polyline points={archPts} fill="none" stroke={c} strokeWidth="10" opacity="0.45" filter="url(#sy-glow)" />
      <polyline points={archPts} fill="none" stroke={c} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
        <Flicker dur={LOOP} seed={30 + i} low={0.55} />
      </polyline>
      <polyline points={archPts} fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.4" strokeLinejoin="round" />
      {/* sign lettering in the beam's plane */}
      <g transform={`translate(${lx} ${ly}) matrix(${C30}, -0.5, 0, 1, 0, 0)`}>
        <text x="0" y="0" textAnchor="middle" fontFamily={FONTS.spacemono} fontWeight="700" fontSize="15" letterSpacing="1.5" fill={c} filter="url(#sy-glow-sm)">
          {label}
        </text>
      </g>
    </g>
  );
}

function SwitchPost({ p }: { p: P }) {
  const x = 7.0;
  const y = 4.6;
  const [bx, by] = S([x, y, 0]);
  const [tx, ty] = S([x, y, 2.5]);
  const lanes = [p.lane1, p.lane2, p.lane3];
  // little arrow boards pointing toward each gate (screen-space, angled to match)
  const boards = [
    { z: 2.0, dir: [GX - x, GATES[0] - y] as V2, c: lanes[0] },
    { z: 1.6, dir: [GX - x, GATES[1] - y] as V2, c: lanes[1] },
    { z: 1.2, dir: [GX - x, GATES[2] - y] as V2, c: lanes[2] },
  ];
  return (
    <g>
      <ellipse cx={bx + 14} cy={by + 4} rx={26} ry={9} fill="#000" opacity="0.35" filter="url(#sy-blur)" />
      <IsoCylinder x={x} y={y} r={0.08} h={2.5} color="#5C4632" u={U} ink={{ stroke: INK }} />
      {boards.map((b, k) => {
        const [ox, oy] = S([x, y, b.z]);
        const len = Math.hypot(b.dir[0], b.dir[1]);
        const d: V2 = [b.dir[0] / len, b.dir[1] / len];
        const [ex, ey] = S([x + d[0] * 1.3, y + d[1] * 1.3, b.z]);
        const ang = (Math.atan2(ey - oy, ex - ox) * 180) / Math.PI;
        const L = Math.hypot(ex - ox, ey - oy);
        return (
          <g key={k} transform={`translate(${ox} ${oy}) rotate(${ang})`}>
            <polygon points={`-4,-7 ${L - 8},-7 ${L},0 ${L - 8},7 -4,7`} fill={shade(p.laptop, -0.1)} stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
            <line x1={4} y1={0} x2={L - 12} y2={0} stroke={b.c} strokeWidth="3" strokeLinecap="round" filter="url(#sy-glow-sm)" />
          </g>
        );
      })}
      {/* lantern */}
      <circle cx={tx} cy={ty - 6} r="22" fill={p.glow} opacity="0.3" filter="url(#sy-glow)">
        <animate attributeName="opacity" values="0.25;0.45;0.25" dur="3s" repeatCount="indefinite" />
      </circle>
      <rect x={tx - 6} y={ty - 14} width="12" height="14" rx="3" fill={p.glow} stroke={INK} strokeWidth="1.1" />
      <path d={`M${tx - 10},${ty - 14} L${tx},${ty - 22} L${tx + 10},${ty - 14} Z`} fill="#3A2A1C" stroke={INK} strokeWidth="1" />
      {/* the switch lever: flips over once a loop (the moment) */}
      <g transform={`translate(${bx + 12} ${by - 4})`}>
        <rect x="-8" y="-4" width="16" height="8" rx="2" fill="#2C2620" stroke={INK} strokeWidth="1" />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="-35;-35;35;35;-35" keyTimes="0;0.48;0.52;0.96;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <line x1="0" y1="0" x2="0" y2="-24" stroke="#8A7A66" strokeWidth="3" strokeLinecap="round" />
          <circle cx="0" cy="-25" r="4.5" fill={p.lane2} stroke={INK} strokeWidth="1" />
        </g>
      </g>
    </g>
  );
}

function Laptop({ p }: { p: P }) {
  const x0 = 1.6;
  const y0 = 4.0;
  const w = 3.2;
  const d = 3.9;
  const lanes = [p.lane1, p.lane2, p.lane3];
  const sx = x0 + 0.12; // screen plane
  const rowZ = [2.1, 1.55, 1.0];
  return (
    <g>
      {/* shadow + screen glow on the ground */}
      <polygon points={poly([[x0 - 0.2, y0 + d, 0.02], [x0 + w + 0.2, y0 + d, 0.02], [x0 + w + 1.2, y0 + d + 1.4, 0.02], [x0 + 0.6, y0 + d + 1.4, 0.02]])} fill="#000" opacity="0.35" filter="url(#sy-blur)" />
      <polygon points={poly([[x0 + w, y0, 0.02], [x0 + w + 2.2, y0 - 0.4, 0.02], [x0 + w + 2.2, y0 + d + 0.4, 0.02], [x0 + w, y0 + d, 0.02]])} fill={p.lane1} opacity="0.12" filter="url(#sy-blur)" />
      {/* base */}
      <IsoBox x={x0} y={y0} w={w} d={d} h={0.2} color={p.laptop} u={U} ink={{ stroke: INK }} />
      <polygon points={poly([[x0 + 1.3, y0 + 0.35, 0.21], [x0 + w - 0.3, y0 + 0.35, 0.21], [x0 + w - 0.3, y0 + d - 0.35, 0.21], [x0 + 1.3, y0 + d - 0.35, 0.21]])} fill={shade(p.laptop, -0.2)} stroke={INK} strokeWidth="0.8" />
      {Array.from({ length: 5 }, (_, r) => (
        <polyline key={r} points={poly([[x0 + 1.45 + r * 0.32, y0 + 0.5, 0.215], [x0 + 1.45 + r * 0.32, y0 + d - 0.5, 0.215]])} stroke={shade(p.laptop, -0.35)} strokeWidth="1" strokeDasharray="3 2" fill="none" />
      ))}
      {/* screen lid: bezel, then the display with Waymark's app list */}
      <IsoBox x={x0} y={y0} z={0.2} w={0.12} d={d} h={2.6} color={shade(p.laptop, -0.25)} u={U} ink={{ stroke: INK }} />
      <IsoWindow face="right" plane={sx} a={y0 + 0.18} z={0.36} w={d - 0.36} h={2.28} fill="#0B1510" u={U} />
      <IsoWindow face="right" plane={sx + 0.005} a={y0 + 0.18} z={2.36} w={d - 0.36} h={0.28} fill="#16271D" u={U} ink={{ strokeWidth: 0 }} />
      {[0, 1, 2].map((k) => (
        <circle key={k} cx={S([sx, y0 + d - 0.35 - k * 0.22, 2.5])[0]} cy={S([sx, y0 + d - 0.35 - k * 0.22, 2.5])[1]} r="2.6" fill={['#FF6B5E', '#FFC34A', '#6FCB4F'][k]} />
      ))}
      {rowZ.map((z, k) => (
        <g key={k}>
          <IsoWindow face="right" plane={sx + 0.01} a={y0 + d - 0.95} z={z - 0.16} w={0.42} h={0.42} fill={lanes[k]} u={U} ink={{ strokeWidth: 0 }}>
            <Flicker dur={LOOP} seed={k + 2} low={0.7} />
          </IsoWindow>
          <IsoWindow face="right" plane={sx + 0.01} a={y0 + 0.9} z={z} w={d - 2.05} h={0.1} fill="#EAF2DC" u={U} ink={{ strokeWidth: 0 }} />
          <IsoWindow face="right" plane={sx + 0.01} a={y0 + 0.55} z={z - 0.1} w={0.3} h={0.2} fill={lanes[k]} u={U} ink={{ strokeWidth: 0 }} />
        </g>
      ))}
    </g>
  );
}

function Stars() {
  const out: ReactNode[] = [];
  for (let i = 0; i < 70; i++) {
    const dur = [2, 3, 6][i % 3];
    out.push(
      <circle key={i} cx={rand(i * 3.1) * 1200} cy={rand(i * 7.7) * 380} r={0.6 + rand(i * 1.3) * 1.4} fill="#F4FBE8">
        <animate attributeName="opacity" values="0.2;1;0.2" dur={`${dur}s`} begin={`-${(rand(i * 5.9) * dur).toFixed(2)}s`} repeatCount="indefinite" />
      </circle>,
    );
  }
  return <g>{out}</g>;
}

/** Distant tree line: a ragged band of triangles. */
function TreeLine({ y, h, color, seed }: { y: number; h: number; color: string; seed: number }) {
  let d = `M0,900 L0,${y}`;
  for (let x = 0; x <= 1200; x += 22) {
    const hh = h * (0.5 + rand(x * 0.13 + seed) * 0.6);
    d += ` L${x + 11},${y - hh} L${x + 22},${y - rand(x + seed) * 8}`;
  }
  d += ' L1200,900 Z';
  return <path d={d} fill={color} />;
}

export default function NightSwitchyard(p: P) {
  const lanes = [p.lane1, p.lane2, p.lane3];
  const labels = [p.exit1, p.exit2, p.exit3];
  const paths = [0, 1, 2].map((i) => toPath(lanePts(i)));
  const [jx, jy] = S([J[0], J[1], 0.03]);
  const night = p.night;

  // Painter's order for upright things (smaller x + y first).
  const pines: [number, number, number][] = [
    [0.6, 1.2, 1.1],
    [2.4, 0.5, 0.9],
    [4.6, 0.8, 1.2],
    [6.8, 0.4, 1],
    [9.0, 0.7, 0.85],
    [0.5, 3.0, 0.9],
    [0.7, 9.6, 1.05],
    [1.6, 11.2, 0.9],
    [5.2, 11.3, 1.1],
    [8.4, 11.0, 0.95],
    [13.3, 0.8, 0.9],
    [13.2, 11.3, 1.15],
  ];

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="sy-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id="sy-halo">
          <stop offset="0" stopColor="#F4FBE8" stopOpacity="0.5" />
          <stop offset="0.35" stopColor="#F4FBE8" stopOpacity="0.15" />
          <stop offset="1" stopColor="#F4FBE8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sy-fog">
          <stop offset="0" stopColor="#EAF2DC" stopOpacity="0.16" />
          <stop offset="1" stopColor="#EAF2DC" stopOpacity="0" />
        </radialGradient>
        <filter id="sy-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="sy-glow-sm" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="sy-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>

      {/* ── Sky ── */}
      <rect width="1200" height="900" fill="url(#sy-sky)" />
      {night && <Stars />}
      <circle cx="1010" cy="130" r="150" fill="url(#sy-halo)" />
      <circle cx="1010" cy="130" r="46" fill={night ? '#F1F6E2' : '#FFF6D8'} />
      {night && (
        <>
          <circle cx="996" cy="118" r="8" fill="#D9E2C8" opacity="0.8" />
          <circle cx="1024" cy="146" r="5" fill="#D9E2C8" opacity="0.8" />
        </>
      )}
      {/* an owl gliding across the moon */}
      <g>
        <animateMotion dur={`${LOOP}s`} repeatCount="indefinite" path="M780,170 C880,110 1060,100 1220,150" />
        <path d="M-16,0 Q-8,-8 0,0 Q8,-8 16,0 Q8,-3 0,3 Q-8,-3 -16,0 Z" fill="#08110C">
          <animateTransform attributeName="transform" type="scale" values="1 1;1 -0.4;1 1" dur="1s" repeatCount="indefinite" />
        </path>
      </g>
      <TreeLine y={330} h={70} color={shade(p.pine, -0.35)} seed={3} />
      <TreeLine y={370} h={50} color={shade(p.pine, -0.2)} seed={9} />
      <rect y="560" width="1200" height="340" fill={shade(p.pine, -0.5)} opacity="0.55" />

      <g transform={`translate(${OX} ${OY})`}>
      {/* ── Clearing ── */}
      <polygon points={poly([[0, 12, -0.8], [14, 12, -0.8], [14, 12, 0], [0, 12, 0]])} fill={shade(p.ground, -0.45)} stroke={INK} strokeWidth="1.2" />
      <polygon points={poly([[14, 0, -0.8], [14, 12, -0.8], [14, 12, 0], [14, 0, 0]])} fill={shade(p.ground, -0.3)} stroke={INK} strokeWidth="1.2" />
      <polygon points={poly([[0, 0, 0], [14, 0, 0], [14, 12, 0], [0, 12, 0]])} fill={p.ground} stroke={INK} strokeWidth="1.2" />
      {/* moss patches + grass speckle */}
      {[
        [2, 2, 2.6],
        [9.5, 3.2, 2.2],
        [3.5, 9.6, 2.4],
        [10.5, 10.4, 1.8],
      ].map(([x, y, r], i) => {
        const [cx, cy] = S([x, y, 0.01]);
        return <ellipse key={i} cx={cx} cy={cy} rx={r * U * 1.1} ry={r * U * 0.55} fill={p.moss} opacity="0.35" />;
      })}
      {Array.from({ length: 70 }, (_, i) => {
        const [gx, gy] = S([0.3 + rand(i * 2.3) * 13.4, 0.3 + rand(i * 5.1) * 11.4, 0.01]);
        return <path key={i} d={`M${gx - 3},${gy} L${gx - 1},${gy - 6} L${gx},${gy} L${gx + 2},${gy - 5} L${gx + 3},${gy}`} stroke={shade(p.moss, 0.15)} strokeWidth="1.1" fill="none" opacity="0.7" />;
      })}

      {/* rocks and mushrooms scattered on the moss */}
      {[
        [3.2, 1.8, 1],
        [10.6, 1.6, 0.8],
        [6.2, 9.8, 1.1],
        [11.4, 8.0, 0.7],
        [1.4, 7.6, 0.9],
        [9.6, 11.2, 0.8],
      ].map(([x, y, s0], i) => {
        const s = s0 * 1.9;
        const [cx, cy] = S([x, y, 0]);
        return (
          <g key={`r${i}`}>
            <ellipse cx={cx + 6 * s} cy={cy + 3} rx={16 * s} ry={6 * s} fill="#000" opacity="0.3" filter="url(#sy-blur)" />
            <path d={`M${cx - 14 * s},${cy} Q${cx - 12 * s},${cy - 14 * s} ${cx},${cy - 15 * s} Q${cx + 13 * s},${cy - 12 * s} ${cx + 14 * s},${cy} Z`} fill={shade(p.laptop, -0.45)} stroke={INK} strokeWidth="1.1" />
            <path d={`M${cx - 6 * s},${cy - 12 * s} Q${cx},${cy - 15 * s} ${cx + 8 * s},${cy - 11 * s}`} stroke={shade(p.laptop, -0.2)} strokeWidth="1.5" fill="none" />
            {i % 2 === 0 && (
              <g>
                <rect x={cx + 16 * s} y={cy - 8} width="3" height="8" fill="#EAE2CF" />
                <path d={`M${cx + 11 * s},${cy - 7} Q${cx + 17.5 * s},${cy - 17} ${cx + 24 * s},${cy - 7} Z`} fill={p.lane2} stroke={INK} strokeWidth="1" />
              </g>
            )}
          </g>
        );
      })}

      {/* ── Tracks: sleepers, neon tube, packets ── */}
      {paths.map((d, i) => (
        <g key={i}>
          <path d={d} fill="none" stroke={shade(p.ground, -0.45)} strokeWidth="16" strokeDasharray="3 7" />
          <path d={d} fill="none" stroke={lanes[i]} strokeWidth="14" opacity="0.4" filter="url(#sy-glow)" />
          <path d={d} fill="none" stroke={lanes[i]} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
          <path d={d} fill="none" stroke={shade(p.ground, -0.55)} strokeWidth="2" strokeLinejoin="round" />
        </g>
      ))}
      {paths.map((d, i) =>
        [0, 1].map((k) => {
          const dur = [2, 3, 1.5][i];
          return (
            <g key={`${i}-${k}`}>
              <animateMotion dur={`${dur}s`} begin={`-${(k * dur) / 2 + i * 0.3}s`} repeatCount="indefinite" path={d} />
              <circle r="9" fill={lanes[i]} opacity="0.5" filter="url(#sy-glow)" />
              <rect x="-4.5" y="-4.5" width="9" height="9" rx="2" fill="#FFFFFF" transform="scale(1 0.7) rotate(45)" />
            </g>
          );
        }),
      )}
      {/* junction: a ring that flashes when the switch flips (the moment) */}
      <ellipse cx={jx} cy={jy} rx="16" ry="9" fill="none" stroke="#FFFFFF" strokeWidth="2.5">
        <animate attributeName="rx" values="16;16;16;110;110" keyTimes="0;0.5;0.505;0.7;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        <animate attributeName="ry" values="9;9;9;60;60" keyTimes="0;0.5;0.505;0.7;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.5;0.5;1;0;0" keyTimes="0;0.5;0.505;0.7;1" dur={`${LOOP}s`} repeatCount="indefinite" />
      </ellipse>
      <circle cx={jx} cy={jy} r="40" fill={p.lane1} opacity="0" filter="url(#sy-glow)">
        <animate attributeName="opacity" values="0;0;0.9;0.2;0;0" keyTimes="0;0.5;0.51;0.56;0.62;1" dur={`${LOOP}s`} repeatCount="indefinite" />
      </circle>

      {/* ── Upright things, back to front ── */}
      {pines.filter(([x, y]) => x + y < 8).map(([x, y, s], i) => <Pine key={`a${i}`} x={x} y={y} s={s} p={p} />)}
      <Laptop p={p} />
      <SwitchPost p={p} />
      {pines.filter(([x, y]) => x + y >= 8 && x + y < 14.8).map(([x, y, s], i) => <Pine key={`b${i}`} x={x} y={y} s={s} p={p} />)}
      <Gate i={0} p={p} label={labels[0]} />
      <Gate i={1} p={p} label={labels[1]} />
      {pines.filter(([x, y]) => x + y >= 14.8 && x + y < 21).map(([x, y, s], i) => <Pine key={`c${i}`} x={x} y={y} s={s} p={p} />)}
      <Gate i={2} p={p} label={labels[2]} />
      {pines.filter(([x, y]) => x + y >= 21).map(([x, y, s], i) => <Pine key={`d${i}`} x={x} y={y} s={s} p={p} />)}

      {/* fireflies */}
      {Array.from({ length: 14 }, (_, i) => {
        const [fx, fy] = S([1 + rand(i * 4.7) * 12, 1 + rand(i * 8.3) * 10, 1 + rand(i * 2.9) * 2]);
        const dur = [3, 6, 2][i % 3];
        return (
          <g key={i}>
            <animateMotion dur={`${dur}s`} begin={`-${(rand(i) * dur).toFixed(2)}s`} repeatCount="indefinite" path={`M${fx},${fy} c 12,-10 24,4 14,14 c -10,10 -26,0 -14,-14 Z`} />
            <circle r="6" fill={p.glow} opacity="0.35" filter="url(#sy-glow)" />
            <circle r="2" fill={p.glow}>
              <animate attributeName="opacity" values="1;0.2;1" dur={`${dur / 2}s`} repeatCount="indefinite" />
            </circle>
          </g>
        );
      })}
      </g>

      {/* low fog drifting over the clearing */}
      <ellipse cx="560" cy="700" rx="560" ry="90" fill="url(#sy-fog)">
        <animate attributeName="cx" values="540;640;540" dur={`${LOOP}s`} repeatCount="indefinite" />
      </ellipse>
    </svg>
  );
}
