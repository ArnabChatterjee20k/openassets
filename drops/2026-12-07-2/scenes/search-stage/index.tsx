import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { IsoBox, IsoCylinder, IsoGrid, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Search Stage',
  description:
    'Landing-page hero for Magpie: a giant isometric tablet lies on the desk running a search for "red chair by a window". A scan line sweeps the photo grid, embeddings drift up as little circles, squares and triangles, the GPU dock hums, Pip the magpie hops on the screen, and the matching photo pops up with a 0.92 score. Loops seamlessly.',
  tags: ['hero', 'isometric', 'landing page', 'search', 'ai', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  query: text('Search query').default('red chair by a window'),
  score: text('Match score').default('0.92'),
  skyTop: color('Backdrop top').default('#F2EBDD'),
  skyBottom: color('Backdrop bottom').default('#E4D9C4'),
  desk: color('Desk').default('#D8C9AE'),
  body: color('Tablet body').default('#2A2A2E'),
  screen: color('Screen').default('#FBF7EF'),
  ink: color('Ink').default('#111111'),
  accent: color('Accent (image)').default('#D9381E'),
  accent2: color('Accent 2 (text)').default('#1D4E9E'),
  pop: color('Pop (query)').default('#F2B90F'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  dusk: { skyTop: '#F6C9A0', skyBottom: '#C9849A', desk: '#B98E7E', body: '#3A2433' },
  night: { skyTop: '#0E1426', skyBottom: '#1D2A4A', desk: '#2B3350', body: '#0B0B10', screen: '#E9F0FF', ink: '#05060C' },
  swiss: { skyTop: '#F5F5F0', skyBottom: '#E6E6E1', desk: '#D6D6D0', body: '#0A0A0A', accent: '#E3000F', accent2: '#0A0A0A', pop: '#E3000F' },
  riso: { skyTop: '#F4EFE6', skyBottom: '#EAE2D3', desk: '#DCCFBC', body: '#1F2A6B', ink: '#1F2A6B', accent: '#FF48B0', accent2: '#0078BF', pop: '#FFE800', query: 'pink neon sign at night', score: '0.89' },
};

type P = z.infer<typeof schema>;

const U = 38;
const LOOP = scene.loop;
const OX = 520;
const OY = 300;
const C30 = Math.cos(Math.PI / 6);
const SZ = 0.62; // screen surface height
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const quad = (x: number, y: number, w: number, d: number, z = SZ) => poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]]);
const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};
/** Matrix that lays SVG content flat on the ground plane at a screen point (text x → world x, text y → world y). */
const flat = (x: number, y: number, z = SZ) => {
  const [sx, sy] = S([x, y, z]);
  return `translate(${sx.toFixed(2)} ${sy.toFixed(2)}) matrix(${C30} 0.5 ${-C30} 0.5 0 0)`;
};
/** A circle lying on a horizontal plane. */
const Disc = ({ x, y, r, z = SZ, fill, ...rest }: { x: number; y: number; r: number; z?: number; fill: string } & Record<string, unknown>) => {
  const [cx, cy] = S([x, y, z]);
  return <ellipse cx={cx} cy={cy} rx={r * U * 1.2247} ry={r * U * 0.7071} fill={fill} {...rest} />;
};

// Result grid: 4 × 2 photos on the screen.
const TS = 2.6;
const TG = 0.3;
const TX = 1.25;
const TY = 3.1;
const tileAt = (i: number) => [TX + (i % 4) * (TS + TG), TY + Math.floor(i / 4) * (TS + TG)] as const;
const MATCH = 1;

/** Flat "photo" art for tile i, at (x, y) on plane z. Coordinates are 0..1 of the tile. */
function TileArt({ i, x, y, z, p }: { i: number; x: number; y: number; z: number; p: P }) {
  const L = '#F2EBDD';
  const D = '#1A1A1A';
  const q = (a: number, b: number, w: number, d: number, fill: string, k?: string) => <polygon key={k} points={quad(x + a * TS, y + b * TS, w * TS, d * TS, z)} fill={fill} />;
  const tri = (pts3: [number, number][], fill: string, k?: string) => <polygon key={k} points={poly(pts3.map(([a, b]): P3 => [x + a * TS, y + b * TS, z]))} fill={fill} />;
  const disc = (a: number, b: number, r: number, fill: string, k?: string) => <Disc key={k} x={x + a * TS} y={y + b * TS} r={r * TS} z={z} fill={fill} />;
  const art: ReactNode[][] = [
    [q(0, 0, 1, 1, p.accent2), disc(0.5, 0.52, 0.28, p.accent), q(0, 0.8, 1, 0.2, D)],
    [
      q(0, 0, 1, 1, L),
      q(0.5, 0.1, 0.4, 0.45, p.accent2),
      tri([[0.15, 0.3], [0.27, 0.3], [0.27, 0.62], [0.5, 0.62], [0.5, 0.9], [0.44, 0.9], [0.44, 0.74], [0.22, 0.74], [0.22, 0.9], [0.15, 0.9]], p.accent),
    ],
    [q(0, 0, 1, 1, p.pop), tri([[0.1, 0.9], [0.5, 0.15], [0.9, 0.9]], D), disc(0.76, 0.24, 0.1, L)],
    [q(0, 0, 1, 1, D), ...[0, 1, 2, 3].map((k) => q(0.12 + k * 0.2, 0.18, 0.12, 0.64, k === 1 ? p.pop : L, `s${k}`))],
    [q(0, 0, 1, 1, p.accent), q(0.14, 0.14, 0.4, 0.4, L), disc(0.68, 0.68, 0.2, p.pop)],
    [q(0, 0, 1, 1, L), tri(Array.from({ length: 13 }, (_, k): [number, number] => [0.5 - Math.cos((k / 12) * Math.PI) * 0.42, 0.95 - Math.sin((k / 12) * Math.PI) * 0.42]), p.accent2), q(0.42, 0.1, 0.16, 0.3, p.accent)],
    [q(0, 0, 1, 1, p.accent2), disc(0.5, 0.5, 0.3, p.pop)],
    [q(0, 0, 1, 1, L), tri([[0.12, 0.85], [0.42, 0.2], [0.72, 0.85]], p.accent), q(0.56, 0.5, 0.34, 0.34, p.accent2)],
  ];
  return (
    <g>
      {art[i].map((n, k) => (
        <g key={k}>{n}</g>
      ))}
    </g>
  );
}

/** Pip the magpie, facing left, standing at screen point (0, 0). */
function Pip({ p }: { p: P }) {
  const ink = p.ink;
  return (
    <g stroke={ink} strokeWidth="2.4" strokeLinejoin="round">
      <ellipse cx="2" cy="4" rx="20" ry="6" fill={ink} opacity="0.18" stroke="none" />
      <path d="M-4 0 L-8 8 M6 0 L4 8" stroke={shade(p.pop, -0.4)} strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M14 -28 L46 -12 L42 -4 L10 -18 Z" fill={shade(p.accent2, -0.35)} />
      <ellipse cx="0" cy="-22" rx="22" ry="20" fill={p.accent2} />
      <circle cx="-14" cy="-44" r="14" fill={p.accent2} />
      <ellipse cx="-4" cy="-16" rx="12" ry="10" fill="#F2EBDD" stroke="none" />
      <path d="M2 -30 Q14 -34 18 -20 Q8 -16 2 -20 Z" fill={shade(p.accent2, -0.3)} />
      <path d="M-26 -48 L-40 -42 L-26 -38 Z" fill={p.pop} />
      <circle cx="-17" cy="-48" r="4.2" fill="#F2EBDD" stroke="none" />
      <circle cx="-18" cy="-48" r="2.2" fill={ink} stroke="none" />
    </g>
  );
}

export default function SearchStage(p: P) {
  const dark = lum(p.skyTop) < 110;
  const INK = p.ink;
  const line = { stroke: INK, strokeWidth: 1.6, strokeLinejoin: 'round' as const };
  const screenGlow = dark ? 0.55 : 0;
  const [mx, my] = tileAt(MATCH);
  const matchCenter = S([mx + TS / 2, my + TS / 2, SZ]);
  const lift = 30;
  // Moment: the match lifts at 55–60% of the loop, holds, settles back by 92%.
  const liftKT = '0;0.55;0.6;0.62;0.86;0.92;1';
  const liftVals = `0 0;0 0;0 ${-lift - 6};0 ${-lift};0 ${-lift};0 0;0 0`;
  const [gx, gy] = S([18.2, 1.6, 1.3]); // GPU fan centre on its right face

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="ss-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id="ss-halo">
          <stop offset="0" stopColor={p.accent} stopOpacity="0.35" />
          <stop offset="1" stopColor={p.accent} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ss-screen">
          <stop offset="0" stopColor={p.screen} stopOpacity="0.9" />
          <stop offset="1" stopColor={p.screen} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ss-scan" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={p.pop} stopOpacity="0" />
          <stop offset="0.5" stopColor={p.pop} stopOpacity="0.9" />
          <stop offset="1" stopColor={p.pop} stopOpacity="0" />
        </linearGradient>
        <pattern id="ss-dots" width="26" height="26" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.4" fill={dark ? '#ffffff' : INK} opacity={dark ? 0.12 : 0.1} />
        </pattern>
        <filter id="ss-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <filter id="ss-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* ── Backdrop: paper wall with Bauhaus forms ── */}
      <rect width="1200" height="900" fill="url(#ss-sky)" />
      <rect width="1200" height="900" fill="url(#ss-dots)" />
      <circle cx="210" cy="190" r="230" fill="url(#ss-halo)" />
      <circle cx="210" cy="190" r="120" fill={p.accent}>
        <animate attributeName="r" values="120;126;120" dur="6s" repeatCount="indefinite" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" keyTimes="0;0.5;1" />
      </circle>
      <rect x="1010" y="60" width="150" height="300" fill={p.accent2} opacity={dark ? 0.8 : 1} />
      <path d="M1010 360 a150 150 0 0 1 150 -150 v150 z" fill={p.pop} opacity="0.95" />
      {/* a drifting cloud of embeddings in the sky */}
      <g opacity="0.7">
        <animateTransform attributeName="transform" type="translate" values="0 0;24 -6;0 0" dur="6s" repeatCount="indefinite" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" keyTimes="0;0.5;1" />
        {Array.from({ length: 16 }, (_, i) => {
          const x = 420 + rand(i * 3.3) * 520;
          const y = 60 + rand(i * 5.1) * 150;
          const c = [p.accent, p.accent2, p.pop][i % 3];
          const s = 5 + rand(i * 7.7) * 5;
          return i % 3 === 0 ? <circle key={i} cx={x} cy={y} r={s} fill={c} /> : i % 3 === 1 ? <rect key={i} x={x - s} y={y - s} width={s * 2} height={s * 2} fill={c} /> : <path key={i} d={`M${x} ${y - s * 1.2} L${x + s * 1.2} ${y + s} L${x - s * 1.2} ${y + s} Z`} fill={c} />;
        })}
      </g>

      {/* ── Desk ── */}
      <path d="M0 560 L1200 520 L1200 900 L0 900 Z" fill={p.desk} />
      <path d="M0 560 L1200 520" stroke={shade(p.desk, -0.3)} strokeWidth="2" />

      <g transform={`translate(${OX} ${OY})`}>
        <IsoGrid x={-4} y={-5} w={26} d={20} u={U} color={shade(p.desk, -0.4)} opacity={0.18} />

        {/* soft cast shadow of the tablet */}
        <polygon points={poly([[0.6, 0.8, 0], [15, 0.8, 0], [15.6, 11.4, 0], [1.2, 11.4, 0]])} fill={INK} opacity="0.22" filter="url(#ss-blur)" />

        {/* ── Back-left: a stack of photo prints waiting to be indexed ── */}
        {[0, 1, 2, 3].map((k) => (
          <IsoBox key={k} x={-4 + k * 0.06} y={7 - k * 0.05} z={k * 0.16} w={2.8} d={2.2} h={0.14} color={k === 3 ? '#F7F2E8' : shade('#F2EBDD', -0.05 * k)} u={U} ink={line} />
        ))}
        <Disc x={-2.6} y={7.9} r={0.55} z={0.66} fill={p.accent} />
        <polygon points={quad(-3.7, 7.2, 1.0, 0.6, 0.66)} fill={p.accent2} />

        {/* ── Back-right: GPU dock with a spinning fan and status LED ── */}
        <IsoBox x={15.2} y={-0.6} w={3} d={3.4} h={2.6} color={shade(p.body, 0.15)} u={U} ink={line} />
        <IsoBox x={15.2} y={-0.6} z={2.6} w={3} d={3.4} h={0.12} color={p.accent2} u={U} ink={line} />
        {[0.5, 0.9, 1.3, 1.7, 2.1].map((zz) => (
          <polyline key={zz} points={poly([[15.6, 2.8, zz], [17.8, 2.8, zz]])} stroke={shade(p.body, 0.45)} strokeWidth="1.5" fill="none" />
        ))}
        <g transform={`translate(${gx} ${gy}) matrix(${-C30} 0.5 0 1 0 0)`}>
          <circle r="30" fill={shade(p.body, -0.3)} stroke={INK} strokeWidth="1.5" />
          <g>
            <animateTransform attributeName="transform" type="rotate" values="0;360" dur="1s" repeatCount="indefinite" />
            {[0, 72, 144, 216, 288].map((a) => (
              <path key={a} transform={`rotate(${a})`} d="M0 -4 C10 -10 24 -10 27 -2 C18 2 8 4 0 4 Z" fill={shade(p.body, 0.55)} />
            ))}
          </g>
          <circle r="5" fill={p.pop} />
        </g>
        {(() => {
          const [lx, ly] = S([18.2, 0.2, 2.25]);
          return (
            <circle cx={lx} cy={ly} r="5" fill={p.pop} filter="url(#ss-glow)">
              <animate attributeName="opacity" values="1;1;0.2;1" keyTimes="0;0.5;0.6;1" dur="1s" repeatCount="indefinite" />
            </circle>
          );
        })()}
        {/* cable from the dock to the tablet */}
        {(() => {
          const [a1, b1] = S([15.2, 2.2, 0.3]);
          const [a2, b2] = S([14, 3.2, 0.25]);
          return <path d={`M${a1} ${b1} C${a1 - 10} ${b1 + 30} ${a2 + 30} ${b2 + 20} ${a2} ${b2}`} stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />;
        })()}

        {/* ── The tablet ── */}
        <IsoBox x={0} y={0} w={14} d={10} h={SZ} color={p.body} u={U} ink={line} />
        <polygon points={quad(0.5, 0.5, 13, 9)} fill={p.screen} stroke={INK} strokeWidth="1.4" />
        {dark && <polygon points={quad(0.5, 0.5, 13, 9)} fill="url(#ss-screen)" opacity={screenGlow} />}

        {/* query bar with the yellow query triangle and the typed text */}
        <polygon points={quad(1.2, 1.1, 11.6, 1.3)} fill="#FFFFFF" stroke={INK} strokeWidth="2.2" />
        <polygon points={poly([[1.7, 1.95, SZ], [2.15, 1.25, SZ], [2.6, 1.95, SZ]])} fill={p.pop} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
        <g transform={flat(3.0, 1.98)}>
          <text x="0" y="0" fontFamily="Outfit, system-ui, sans-serif" fontWeight="600" fontSize="26" fill={INK}>
            {p.query}
          </text>
          <rect x={p.query.length * 13 + 6} y="-24" width="3" height="28" fill={INK}>
            <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.5;0.5;1" dur="1s" repeatCount="indefinite" />
          </rect>
        </g>

        {/* result grid; the match tile has an empty slot underneath so it can lift out */}
        {Array.from({ length: 8 }, (_, i) => {
          const [x, y] = tileAt(i);
          if (i === MATCH) return <polygon key={i} points={quad(x, y, TS, TS)} fill={shade(p.screen, -0.25)} stroke={INK} strokeWidth="1.2" />;
          return (
            <g key={i}>
              <TileArt i={i} x={x} y={y} z={SZ} p={p} />
              <polygon points={quad(x, y, TS, TS)} fill="none" stroke={INK} strokeWidth="1.4" />
              {/* tiles pulse as the scan line passes their row */}
              <polygon points={quad(x, y, TS, TS)} fill="#FFFFFF" opacity="0">
                <animate attributeName="opacity" values="0;0.45;0;0" keyTimes={i < 4 ? '0;0.15;0.3;1' : '0;0.45;0.6;1'} dur="3s" begin={`${(-(i % 4) * 0.08).toFixed(2)}s`} repeatCount="indefinite" />
              </polygon>
            </g>
          );
        })}

        {/* scan line sweeping down the grid (along world +y) */}
        <g>
          <animateTransform attributeName="transform" type="translate" values={`0 0;${(-C30 * U * 5.8).toFixed(1)} ${(0.5 * U * 5.8).toFixed(1)}`} keyTimes="0;1" dur="3s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.08;0.85;1" dur="3s" repeatCount="indefinite" />
          <polygon points={quad(1.0, TY - 0.1, 11.6, 0.22, SZ + 0.02)} fill={p.pop} opacity="0.85" filter="url(#ss-glow)" />
        </g>

        {/* embeddings rising off the photos as little primaries */}
        {Array.from({ length: 9 }, (_, i) => {
          const [x, y] = tileAt([0, 2, 3, 4, 5, 6, 7, 0, 5][i]);
          const [sx, sy] = S([x + TS * (0.3 + rand(i * 2.1) * 0.4), y + TS * (0.3 + rand(i * 4.3) * 0.4), SZ]);
          const c = [p.accent, p.accent2, p.pop][i % 3];
          const dur = i % 2 ? 3 : 2;
          const begin = `${(-rand(i * 9.1) * dur).toFixed(2)}s`;
          const shape = i % 3 === 0 ? <circle r="6" fill={c} stroke={INK} strokeWidth="1.2" /> : i % 3 === 1 ? <rect x="-5.5" y="-5.5" width="11" height="11" fill={c} stroke={INK} strokeWidth="1.2" /> : <path d="M0 -7 L7 6 L-7 6 Z" fill={c} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />;
          return (
            <g key={i} transform={`translate(${sx.toFixed(1)} ${sy.toFixed(1)})`}>
              <g opacity="0">
                <animateTransform attributeName="transform" type="translate" values="0 0;0 -120" dur={`${dur}s`} begin={begin} repeatCount="indefinite" />
                <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.7;1" dur={`${dur}s`} begin={begin} repeatCount="indefinite" />
                {shape}
              </g>
            </g>
          );
        })}

        {/* ── The moment: the matching photo lifts out with an ink ring and a score flag ── */}
        <Disc x={mx + TS / 2} y={my + TS / 2} r={0.4} fill="none" stroke={INK} strokeWidth="4" opacity="0">
          <animate attributeName="opacity" values="0;0;0.9;0;0" keyTimes="0;0.58;0.6;0.75;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <animate attributeName="rx" values={`${0.4 * U * 1.22};${0.4 * U * 1.22};${2.4 * U * 1.22};${2.4 * U * 1.22}`} keyTimes="0;0.59;0.75;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <animate attributeName="ry" values={`${0.4 * U * 0.71};${0.4 * U * 0.71};${2.4 * U * 0.71};${2.4 * U * 0.71}`} keyTimes="0;0.59;0.75;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </Disc>
        <polygon points={quad(mx + 0.25, my + 0.35, TS, TS, SZ)} fill={INK} opacity="0.0" filter="url(#ss-blur)">
          <animate attributeName="opacity" values="0;0;0.35;0.35;0;0" keyTimes="0;0.55;0.6;0.86;0.92;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </polygon>
        <g>
          <animateTransform attributeName="transform" type="translate" values={liftVals} keyTimes={liftKT} dur={`${LOOP}s`} repeatCount="indefinite" calcMode="spline" keySplines="0 0 1 1;0.2 0.9 0.3 1;0.4 0 0.6 1;0 0 1 1;0.6 0 0.4 1;0 0 1 1" />
          <IsoBox x={mx} y={my} z={SZ - 0.22} w={TS} d={TS} h={0.22} color={p.screen} u={U} ink={line} top={false} />
          <TileArt i={MATCH} x={mx} y={my} z={SZ} p={p} />
          <polygon points={quad(mx, my, TS, TS)} fill="none" stroke={INK} strokeWidth="3.2" />
          {/* score flag */}
          <g transform={`translate(${matchCenter[0] - 30} ${matchCenter[1] - 10})`} opacity="0">
            <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.6;0.62;0.86;0.88;1" dur={`${LOOP}s`} repeatCount="indefinite" />
            <line x1="0" y1="0" x2="0" y2="-40" stroke={INK} strokeWidth="3" />
            <rect x="-90" y="-62" width="90" height="40" rx="20" fill={p.pop} stroke={INK} strokeWidth="3" />
            <text x="-45" y="-34" textAnchor="middle" fontFamily="Outfit, system-ui, sans-serif" fontWeight="800" fontSize="22" fill="#111111">
              {p.score}
            </text>
          </g>
        </g>
        {/* a flash as it pops */}
        <circle cx={matchCenter[0]} cy={matchCenter[1] - lift} r="90" fill="#FFFFFF" opacity="0" filter="url(#ss-blur)">
          <animate attributeName="opacity" values="0;0;0.75;0;0" keyTimes="0;0.59;0.61;0.7;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </circle>

        {/* Pip hops along the bottom row, looking at the match */}
        {(() => {
          const [px, py] = S([10.2, 8.6, SZ]);
          return (
            <g transform={`translate(${px} ${py})`}>
              <g>
                <animateTransform attributeName="transform" type="translate" values="0 0;0 -16;0 0;0 0" keyTimes="0;0.2;0.4;1" dur="1.5s" repeatCount="indefinite" calcMode="spline" keySplines="0.2 0.8 0.4 1;0.6 0 0.8 0.2;0 0 1 1" />
                <g transform="scale(1.4)">
                  <Pip p={p} />
                </g>
              </g>
            </g>
          );
        })()}

        {/* ── Front: stylus and a coffee cup with steam ── */}
        <IsoBox x={2} y={11.2} w={6.4} d={0.36} h={0.36} color={p.pop} u={U} ink={line} />
        <polygon points={poly([[8.4, 11.2, 0.36], [8.4, 11.56, 0.36], [9.3, 11.38, 0.18], [8.4, 11.56, 0]])} fill={shade(p.accent, -0.1)} {...line} />
        <IsoBox x={1.6} y={11.2} w={0.4} d={0.36} h={0.36} color={p.accent} u={U} ink={line} />
        <IsoCylinder x={16.2} y={8.2} r={0.9} h={1.5} color={p.accent2} u={U} ink={line} />
        <Disc x={16.2} y={8.2} r={0.72} z={1.5} fill={shade('#6B4A2E', -0.1)} />
        {(() => {
          const [cx, cy] = S([16.2, 8.2, 1.6]);
          return [0, 1, 2].map((k) => (
            <circle key={k} cx={cx} cy={cy} r="6" fill={dark ? '#ffffff' : '#FFFFFF'} opacity="0">
              <animate attributeName="cy" values={`${cy};${cy - 70}`} dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
              <animate attributeName="cx" values={`${cx};${cx + 14}`} dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
              <animate attributeName="r" values="5;13" dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.7;0" dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
            </circle>
          ));
        })()}
      </g>
    </svg>
  );
}
