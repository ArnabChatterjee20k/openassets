import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text, toggle } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, IsoWindow, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Three Chains',
  description:
    'Landing-page hero for a crypto wallet: tokens leave the mint, cross a checked bridge, hop through a giant wallet and roll on to the gallery. A press stamps a new piece once per loop. Loops seamlessly.',
  tags: ['hero', 'isometric', 'wallet', 'crypto', 'web3', 'bridge', 'network', 'bauhaus', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  mintLabel: text('Left island').default('MINT'),
  walletLabel: text('Middle island').default('WALLET'),
  galleryLabel: text('Right island').default('GALLERY'),
  background: color('Background').default('#F2EBDD'),
  board: color('Background shape').default('#E4D3B4'),
  sun: color('Big quarter').default('#F2B90F'),
  ground: color('Ground').default('#F7F0E1'),
  walls: color('Gallery walls').default('#FBF6EA'),
  red: color('Mint').default('#D9381E'),
  blue: color('Wallet').default('#1D4E9E'),
  yellow: color('Accents').default('#F2B90F'),
  leaf: color('Trees').default('#2E7A5B'),
  ink: color('Line').default('#1A1613'),
  glow: color('Window light').default('#FFE9A8'),
  night: toggle('Lamps on').default(false),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  night: { background: '#12302B', board: '#1C443C', sun: '#F0DFB4', ground: '#7C9C8D', walls: '#CBD8C6', red: '#D9472E', blue: '#2E6DB4', leaf: '#3C8A66', ink: '#071815', glow: '#FFD76A', night: true },
  dusk: { background: '#F0A07A', board: '#E5835F', sun: '#FFD36B', ground: '#F6CFAE', walls: '#FFE9D2', red: '#B8322B', blue: '#4A3F8F', yellow: '#FFC247', leaf: '#5E7A4C', ink: '#2B1420', glow: '#FFE28A', night: true },
  riso: { background: '#F4EFE6', board: '#DCE6F2', sun: '#FFE800', ground: '#FFFFFF', walls: '#F4EFE6', red: '#FF48B0', blue: '#0078BF', yellow: '#FFE800', leaf: '#38B6A6', ink: '#1F2A6B', glow: '#FFF7A0' },
  'mid-century': { background: '#F4E9D8', board: '#E6D3B3', sun: '#D96C3D', ground: '#EFE0C6', walls: '#FFF6E6', red: '#D96C3D', blue: '#2C7873', yellow: '#E9B44C', leaf: '#6B7F3A', ink: '#2E2A24', glow: '#FFE6A8' },
};

type P = z.infer<typeof schema>;
const U = 40;
const LOOP = scene.loop;
const OX = 600;
const OY = 208;
const C30 = Math.cos(Math.PI / 6);
/** Isometric planes for flat art: LEFT faces the viewer's left (y = const), RIGHT the right (x = const). */
const LEFT = `matrix(${C30} 0.5 0 1 0 0)`;
const RIGHT = `matrix(${C30} -0.5 0 1 0 0)`;
const S = (p: P3) => iso(p, U);
const at = (p: P3) => S(p).map((v) => v.toFixed(1)).join(' ');
const poly = (ps: P3[]) => pts(ps, U);
const flat = (x: number, y: number, w: number, d: number, zz = 0.01) => poly([[x, y, zz], [x + w, y, zz], [x + w, y + d, zz], [x, y + d, zz]]);
const spline = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;

function Shadow({ x, y, w, d, h }: { x: number; y: number; w: number; d: number; h: number }) {
  const l = h * 0.4;
  return <polygon points={poly([[x, y + d, 0.02], [x, y, 0.02], [x - l, y + l * 0.35, 0.02], [x - l, y + d + l * 0.35, 0.02], [x + w - l, y + d + l * 0.35, 0.02], [x + w, y + d, 0.02]])} fill="#1a1020" opacity="0.2" filter="url(#tc-blur)" />;
}

/** Round artwork in four quarters, radius r, centred on the origin. */
function Round({ r, p, k }: { r: number; p: P; k: number }) {
  const sets = [
    [p.red, p.walls, p.blue, p.yellow],
    [p.yellow, p.blue, p.walls, p.red],
    [p.blue, p.yellow, p.red, p.walls],
  ];
  const c = sets[k % 3];
  return (
    <g>
      {c.map((fill, i) => (
        <path key={i} transform={`rotate(${i * 90})`} d={`M0 0H${r}A${r} ${r} 0 0 1 0 ${r}Z`} fill={fill} />
      ))}
      <path d={`M0 0H${r * 0.55}A${r * 0.55} ${r * 0.55} 0 0 1 0 ${r * 0.55}Z`} fill={c[1]} transform={`rotate(${(k % 2) * 180})`} />
      <circle cx={-r * 0.42} cy={r * 0.42} r={r * 0.2} fill={p.ink} />
      <circle r={r} fill="none" stroke={p.ink} strokeWidth="2" />
    </g>
  );
}

/** A token standing on its edge, rolling in one of the two wall planes. */
function Token({ p, k, plane, r = 17, spin, begin }: { p: P; k: number; plane: 'left' | 'right'; r?: number; spin: number; begin: string }) {
  const back = plane === 'left' ? [4.5, -2.6] : [-4.5, -2.6];
  const m = plane === 'left' ? LEFT : RIGHT;
  return (
    <g>
      <g transform={`translate(${back[0]} ${back[1]}) ${m}`}><circle r={r} fill={shade(p.yellow, -0.35)} stroke={p.ink} strokeWidth="2" /></g>
      <g transform={m}>
        <g>
          <animateTransform attributeName="transform" type="rotate" values={`0;${spin}`} dur="3s" begin={begin} repeatCount="indefinite" />
          <Round r={r} p={p} k={k} />
        </g>
      </g>
    </g>
  );
}

function BallTree({ x, y, s = 1, c, p }: { x: number; y: number; s?: number; c: string; p: P }) {
  const [cx, cy] = S([x, y, 0]);
  const top = cy - 44 * s;
  return (
    <g>
      <ellipse cx={cx - 9} cy={cy + 3} rx={16 * s} ry={7 * s} fill="#1a1020" opacity="0.2" filter="url(#tc-blur)" />
      <rect x={cx - 2.5} y={top} width="5" height={44 * s} fill={shade(c, -0.55)} />
      <circle cx={cx} cy={top - 6} r={19 * s} fill={c} stroke={p.ink} strokeWidth="1.4" />
      <path d={`M${cx} ${top - 6 - 19 * s}A${19 * s} ${19 * s} 0 0 1 ${cx} ${top - 6 + 19 * s}Z`} fill={shade(c, -0.22)} />
    </g>
  );
}

function ConeTree({ x, y, s = 1, p }: { x: number; y: number; s?: number; p: P }) {
  const [cx, cy] = S([x, y, 0]);
  return (
    <g>
      <ellipse cx={cx - 9} cy={cy + 3} rx={16 * s} ry={7 * s} fill="#1a1020" opacity="0.2" filter="url(#tc-blur)" />
      <rect x={cx - 2.5} y={cy - 14 * s} width="5" height={14 * s} fill={shade(p.leaf, -0.55)} />
      <path d={`M${cx} ${cy - 74 * s}L${cx + 18 * s} ${cy - 15 * s}A${18 * s} ${8 * s} 0 0 1 ${cx - 18 * s} ${cy - 15 * s}Z`} fill={p.leaf} stroke={p.ink} strokeWidth="1.4" strokeLinejoin="round" />
      <path d={`M${cx} ${cy - 74 * s}L${cx + 18 * s} ${cy - 15 * s}A${18 * s} ${8 * s} 0 0 1 ${cx} ${cy - 7 * s}Z`} fill={shade(p.leaf, -0.25)} />
    </g>
  );
}

/** Small figure: cone coat, round head. Hops or waves on a loop. */
function Pawn({ x, y, z = 0, coat, head = '#E8B48E', p, begin = 0, wave = false }: { x: number; y: number; z?: number; coat: string; head?: string; p: P; begin?: number; wave?: boolean }) {
  const [cx, cy] = S([x, y, z]);
  return (
    <g transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)})`}>
      <ellipse cx="-5" cy="1" rx="11" ry="5" fill="#1a1020" opacity="0.22" />
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur={wave ? '1s' : '2s'} begin={`-${begin}s`} repeatCount="indefinite" {...spline} />
        {wave && (
          <line x1="5" y1="-20" x2="15" y2="-33" stroke={p.ink} strokeWidth="4" strokeLinecap="round">
            <animate attributeName="x2" values="15;9;15" dur="1s" repeatCount="indefinite" />
          </line>
        )}
        <path d="M-9 0A9 4 0 0 0 9 0L5-23A5 3 0 0 0-5-23Z" fill={coat} stroke={p.ink} strokeWidth="1.4" strokeLinejoin="round" />
        <circle cy="-30" r="7.5" fill={head} stroke={p.ink} strokeWidth="1.4" />
        <path d="M-7.5-31A7.5 7.5 0 0 1 7.5-31Z" fill={p.ink} />
      </g>
    </g>
  );
}

function Lamp({ x, y, p, k }: { x: number; y: number; p: P; k: number }) {
  const [gx, gy] = S([x, y, 0]);
  return (
    <g>
      {p.night && <ellipse cx={gx} cy={gy} rx="58" ry="30" fill="url(#tc-pool)"><animate attributeName="opacity" values="0.8;1;0.8" dur="3s" begin={`-${k}s`} repeatCount="indefinite" /></ellipse>}
      <line x1={gx} y1={gy} x2={gx} y2={gy - 66} stroke={p.ink} strokeWidth="3.4" strokeLinecap="round" />
      {p.night && <circle cx={gx} cy={gy - 72} r="19" fill={p.glow} opacity="0.4" filter="url(#tc-glow)" />}
      <circle cx={gx} cy={gy - 72} r="8.5" fill={p.night ? p.glow : p.walls} stroke={p.ink} strokeWidth="1.6" />
    </g>
  );
}

/** Island: a coloured plinth with a paved top and its name along the front edge. */
function Island({ x, y, c, label, side = 'left', p }: { x: number; y: number; c: string; label: string; side?: 'left' | 'right'; p: P }) {
  const onRight = side === 'right';
  const [lx, ly] = S(onRight ? [x + 5, y + 4.65, -0.93] : [x + 0.35, y + 5, -0.93]);
  const ink = { stroke: p.ink, strokeWidth: 1.6 };
  const dark = shade(c, -0.3);
  const n = parseInt(dark.slice(1), 16);
  const lightText = ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 125;
  return (
    <g>
      <IsoBox x={x + 0.5} y={y + 0.5} z={-2} w={4} d={4} h={0.9} color={p.ink} u={U} ink={ink} top={false} />
      <IsoBox x={x} y={y} z={-1.15} w={5} d={5} h={0.95} color={c} u={U} ink={ink} top={false} />
      <IsoBox x={x} y={y} z={-0.2} w={5} d={5} h={0.2} color={p.ground} u={U} ink={ink} />
      <g stroke={p.ink} strokeWidth="0.8" opacity="0.16">
        {[1, 2, 3, 4].map((i) => (
          <g key={i} fill="none">
            <polyline points={poly([[x + i, y, 0.005], [x + i, y + 5, 0.005]])} />
            <polyline points={poly([[x, y + i, 0.005], [x + 5, y + i, 0.005]])} />
          </g>
        ))}
      </g>
      <g transform={`translate(${lx} ${ly}) ${onRight ? RIGHT : LEFT}`}>
        <text fontFamily="'Outfit',system-ui,sans-serif" fontWeight="800" fontSize="23" letterSpacing="1" fill={lightText ? p.walls : p.ink}>{label}</text>
      </g>
      {/* Round lights along the right side */}
      {(onRight ? [0.45, 1.1] : [0.9, 1.7, 2.5, 3.3, 4.1]).map((a, i) => (
        <g key={a} transform={`translate(${at([x + 5, y + a, -0.68])}) ${RIGHT}`}>
          <circle r="6" fill={i % 2 ? p.ink : p.glow} stroke={p.ink} strokeWidth="1.4">{i % 2 === 0 && <Flicker dur={LOOP} seed={x + y + i} low={0.45} />}</circle>
        </g>
      ))}
    </g>
  );
}

/** Raised track the tokens roll on. */
const Track = ({ x, y, w, d, p }: { x: number; y: number; w: number; d: number; p: P }) => {
  const alongX = w > d;
  return (
    <g>
      <polygon points={flat(x, y, w, d, 0.03)} fill={shade(p.ink, 0.25)} stroke={p.ink} strokeWidth="1.4" />
      <polyline points={alongX ? poly([[x, y + d / 2, 0.04], [x + w, y + d / 2, 0.04]]) : poly([[x + w / 2, y + d, 0.04], [x + w / 2, y, 0.04]])} fill="none" stroke={p.yellow} strokeWidth="3" strokeDasharray="10 10">
        <animate attributeName="stroke-dashoffset" values="0;-80" dur="3s" repeatCount="indefinite" />
      </polyline>
    </g>
  );
};

const Win = ({ face, plane, a, zz, w, h, p, seed }: { face: 'left' | 'right'; plane: number; a: number; zz: number; w: number; h: number; p: P; seed: number }) => {
  const q = (aa: number, b: number): P3 => (face === 'left' ? [aa, plane, b] : [plane, aa, b]);
  const n = Math.max(1, Math.round(w / 0.5));
  return (
    <g>
      <IsoWindow face={face} plane={plane} a={a} z={zz} w={w} h={h} fill={p.night ? p.glow : shade(p.blue, 0.62)} u={U} ink={{ stroke: p.ink, strokeWidth: 1.6 }}>
        {p.night ? <Flicker dur={LOOP} seed={seed} low={0.7} /> : null}
      </IsoWindow>
      {Array.from({ length: n - 1 }, (_, i) => <polyline key={i} points={poly([q(a + ((i + 1) * w) / n, zz), q(a + ((i + 1) * w) / n, zz + h)])} stroke={p.ink} strokeWidth="1.6" fill="none" />)}
      <polyline points={poly([q(a - 0.06, zz - 0.04), q(a + w + 0.06, zz - 0.04)])} stroke={shade(p.walls, 0.1)} strokeWidth="3.4" fill="none" />
    </g>
  );
};

export default function ThreeChains(p: P) {
  const ink = { stroke: p.ink, strokeWidth: 1.6 };
  const HIT = '0;0.44;0.52;0.55;0.6;0.72;1'; // press: up, hold, slam at 0.55, stay, rise
  const [ax, ay] = S([2.3, 12.1, 0.95]); // die face of the press

  // Leg 1: out of the mint's door, along the track, then a hop into the wallet's pocket.
  const [h0, h1] = [S([7.7, 9.95, 0.47]), S([10, 10.75, 1.7])];
  const leg1 = `M${at([3.6, 9.95, 0.47])}L${at([7.7, 9.95, 0.47])}Q${((h0[0] + h1[0]) / 2).toFixed(1)} ${(h1[1] - 150).toFixed(1)} ${h1[0].toFixed(1)} ${h1[1].toFixed(1)}`;
  // Leg 2: up from behind the wallet, down onto the second track, on to the gallery door.
  const [g0, g1] = [S([11, 10.4, 1.8]), S([10.5, 8.3, 0.47])];
  const leg2 = `M${g0[0].toFixed(1)} ${g0[1].toFixed(1)}Q${((g0[0] + g1[0]) / 2).toFixed(1)} ${(g0[1] - 130).toFixed(1)} ${g1[0].toFixed(1)} ${g1[1].toFixed(1)}L${at([10.5, 3.6, 0.47])}`;

  const confetti: ReactNode[] = Array.from({ length: 18 }, (_, i) => {
    const a = -Math.PI * (0.12 + rand(i * 3.1) * 0.76);
    const d = 60 + rand(i * 5.7) * 80;
    const x = Math.cos(a) * d, y = Math.sin(a) * d;
    return (
      <path key={i} d={i % 3 ? 'M0-7A7 7 0 0 1 0 7Z' : 'M-5-5H5V5H-5Z'} fill={[p.yellow, p.red, p.blue, p.walls][i % 4]} stroke={p.ink} strokeWidth="1" opacity="0">
        <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;${x.toFixed(0)} ${y.toFixed(0)};${(x * 1.15).toFixed(0)} ${(y + 70).toFixed(0)};0 0`} keyTimes="0;0.55;0.66;0.86;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.549;0.55;0.74;0.86;1" dur={`${LOOP}s`} repeatCount="indefinite" />
      </path>
    );
  });

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <radialGradient id="tc-pool"><stop offset="0" stopColor={p.glow} stopOpacity="0.55" /><stop offset="1" stopColor={p.glow} stopOpacity="0" /></radialGradient>
        <filter id="tc-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" /></filter>
        <filter id="tc-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22" /></filter>
        <filter id="tc-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="7" /></filter>
        <pattern id="tc-dots" width="30" height="30" patternUnits="userSpaceOnUse"><circle cx="15" cy="15" r="1.5" fill={p.ink} opacity="0.13" /></pattern>
      </defs>

      {/* ── Backdrop: poster geometry ── */}
      <rect width="1200" height="900" fill={p.background} />
      <rect width="1200" height="900" fill="url(#tc-dots)" />
      <g transform="translate(600 330)">
        <circle r="292" fill={p.board} />
        <g>
          {/* One quarter turn every 1.5 s, eased, home again at 6 s */}
          <animateTransform attributeName="transform" type="rotate" values="0;0;90;90;180;180;270;270;360" keyTimes="0;0.15;0.25;0.4;0.5;0.65;0.75;0.9;1" calcMode="spline" keySplines={Array.from({ length: 8 }, (_, i) => (i % 2 ? '0.6 0 0.2 1' : '0 0 1 1')).join(';')} dur={`${LOOP}s`} repeatCount="indefinite" />
          <path d="M0 0V-292A292 292 0 0 1 292 0Z" fill={p.sun} />
          <path d="M0 0V292A292 292 0 0 1-292 0Z" fill={shade(p.board, p.night ? 0.12 : -0.1)} />
          <circle cx="-122" cy="-122" r="62" fill={p.red} />
        </g>
      </g>
      {/* Half-disc clouds */}
      {[[96, 190, 60, 0], [966, 118, 74, 1.2], [214, 92, 38, 2]].map(([x, y, r, b]) => (
        <g key={x}>
          <animateTransform attributeName="transform" type="translate" values="0 0;26 0;0 0" dur={`${LOOP}s`} begin={`-${b}s`} repeatCount="indefinite" {...spline} />
          <path d={`M${x} ${y}A${r} ${r} 0 0 1 ${x + r * 2} ${y}Z`} fill={shade(p.board, p.night ? 0.14 : 0.45)} stroke={p.ink} strokeWidth="1.6" />
          <path d={`M${x + r * 1.3} ${y}A${r * 0.6} ${r * 0.6} 0 0 1 ${x + r * 2.5} ${y}Z`} fill={shade(p.board, p.night ? 0.24 : 0.7)} stroke={p.ink} strokeWidth="1.6" />
        </g>
      ))}

      <g transform={`translate(${OX} ${OY}) scale(1.13)`}>
        {/* Ground shadow under all three */}
        <g filter="url(#tc-soft)" opacity="0.26" fill="#1a1020">
          <polygon points={flat(8, 0.6, 5, 5, -3.2)} />
          <polygon points={flat(0, 8.6, 5, 5, -3.2)} />
          <polygon points={flat(8, 8.6, 5, 5, -3.2)} />
        </g>

        {/* ══ Right: gallery ══ */}
        <Island x={8} y={0} c={p.yellow} label={p.galleryLabel} side="right" p={p} />
        <Shadow x={8.5} y={0.5} w={4} d={2.8} h={3.2} />
        <BallTree x={8.35} y={3.9} s={0.8} c={p.leaf} p={p} />
        <IsoBox x={8.6} y={0.5} w={3.9} d={2.8} h={3.1} color={p.walls} u={U} ink={ink} />
        <IsoBox x={8.6} y={0.5} z={3.1} w={3.9} d={2.8} h={0.2} color={p.ink} u={U} ink={ink} />
        {/* Barrel skylights */}
        {[9.1, 10.3, 11.5].map((x) => (
          <g key={x}>
            <polygon points={poly([[x, 3, 3.3], [x + 0.7, 3, 3.3], [x + 0.7, 0.9, 3.3], [x, 0.9, 3.3]])} fill={p.ink} />
            <path d={`M${at([x, 0.9, 3.3])}L${at([x, 3, 3.3])}L${at([x + 0.35, 3, 3.75])}L${at([x + 0.35, 0.9, 3.75])}Z`} fill={p.night ? p.glow : shade(p.blue, 0.7)} stroke={p.ink} strokeWidth="1.4" strokeLinejoin="round" />
            <path d={`M${at([x + 0.7, 0.9, 3.3])}L${at([x + 0.7, 3, 3.3])}L${at([x + 0.35, 3, 3.75])}L${at([x + 0.35, 0.9, 3.75])}Z`} fill={p.night ? shade(p.glow, -0.15) : shade(p.blue, 0.5)} stroke={p.ink} strokeWidth="1.4" strokeLinejoin="round" />
            <path d={`M${at([x, 3, 3.3])}L${at([x + 0.7, 3, 3.3])}L${at([x + 0.35, 3, 3.75])}Z`} fill={shade(p.walls, -0.2)} stroke={p.ink} strokeWidth="1.4" strokeLinejoin="round" />
          </g>
        ))}
        {/* Facade: two hung rounds, and the door the track runs into */}
        {[[9.35, 0], [11.72, 2]].map(([x, k], i) => (
          <g key={x} transform={`translate(${at([x, 3.3, 1.95])}) ${LEFT}`}>
            <circle cx="-3" cy="4" r="25" fill={p.ink} opacity="0.35" />
            <g>
              <animateTransform attributeName="transform" type="scale" values="1;1;1.16;1;1" keyTimes={i ? '0;0.72;0.76;0.82;1' : '0;0.22;0.26;0.32;1'} dur={`${LOOP}s`} repeatCount="indefinite" />
              <Round r={25} p={p} k={k} />
            </g>
          </g>
        ))}
        <IsoWindow face="left" plane={3.3} a={10} z={0} w={1} h={1.35} fill={p.ink} u={U} ink={ink} />
        <polygon points={poly([[9.85, 3.3, 1.5], [11.15, 3.3, 1.5], [11.15, 3.85, 1.36], [9.85, 3.85, 1.36]])} fill={p.red} stroke={p.ink} strokeWidth="1.6" strokeLinejoin="round" />
        <polygon points={poly([[11.15, 3.3, 1.5], [11.15, 3.85, 1.36], [11.15, 3.85, 1.24], [11.15, 3.3, 1.36]])} fill={shade(p.red, -0.35)} stroke={p.ink} strokeWidth="1.4" />
        <Win face="right" plane={12.5} a={0.85} zz={1.75} w={2.1} h={0.75} p={p} seed={3} />
        <Win face="right" plane={12.5} a={0.85} zz={0.55} w={2.1} h={0.75} p={p} seed={5} />
        {/* Flag */}
        <line x1={S([12.3, 0.8, 3.3])[0]} y1={S([12.3, 0.8, 3.3])[1]} x2={S([12.3, 0.8, 3.3])[0]} y2={S([12.3, 0.8, 3.3])[1] - 74} stroke={p.ink} strokeWidth="3" strokeLinecap="round" />
        <g transform={`translate(${at([12.3, 0.8, 5.1])})`}>
          <path fill={p.blue} stroke={p.ink} strokeWidth="1.6" strokeLinejoin="round" d="M0 0C14-7 28 5 44-2V22C28 29 14 17 0 24Z">
            <animate attributeName="d" dur="1.5s" repeatCount="indefinite" values="M0 0C14-7 28 5 44-2V22C28 29 14 17 0 24Z;M0 0C14 6 28-6 44 2V26C28 18 14 30 0 24Z;M0 0C14-7 28 5 44-2V22C28 29 14 17 0 24Z" />
          </path>
        </g>
        <Track x={10.1} y={3.3} w={0.8} d={1.7} p={p} />
        <Pawn x={12.1} y={4.1} coat={p.blue} p={p} begin={0.4} />
        <Pawn x={12.6} y={4.5} coat={p.walls} head="#8A5A3C" p={p} begin={1.1} />
        <Pawn x={9.2} y={4.5} coat={p.red} p={p} wave />

        {/* ══ Bridge 2: wallet to gallery ══ */}
        <IsoBox x={9.7} y={4.95} z={-0.35} w={1.6} d={3.1} h={0.35} color={p.ground} u={U} ink={ink} />
        <path d={`M${at([11.3, 5, -0.35])}L${at([11.3, 5, -1.05])}Q${at([11.3, 6.5, 0.1])} ${at([11.3, 8, -1.05])}L${at([11.3, 8, -0.35])}Z`} fill={shade(p.blue, -0.1)} stroke={p.ink} strokeWidth="1.6" strokeLinejoin="round" />
        <Track x={10.1} y={5} w={0.8} d={3} p={p} />
        <g stroke={p.ink} strokeWidth="2.4" strokeLinecap="round" fill="none">
          {[5.2, 5.9, 6.6, 7.3, 8].map((y) => <polyline key={y} points={poly([[9.75, y, 0], [9.75, y, 0.42]])} />)}
          <polyline points={poly([[9.75, 5.2, 0.42], [9.75, 8, 0.42]])} />
        </g>

        {/* ══ Left: mint ══ */}
        <Island x={0} y={8} c={p.red} label={p.mintLabel} p={p} />
        <Shadow x={0.6} y={8.5} w={3.1} d={2.5} h={3} />
        <IsoBox x={0.6} y={8.4} w={3.1} d={2.5} h={2.7} color={p.red} u={U} ink={ink} />
        {/* Saw-tooth roof */}
        {[0.6, 1.633, 2.666].map((x, i) => (
          <g key={x}>
            <polygon points={poly([[x, 8.4, 2.7], [x, 10.9, 2.7], [x + 1.034, 10.9, 3.4], [x + 1.034, 8.4, 3.4]])} fill={shade(p.walls, -0.06)} stroke={p.ink} strokeWidth="1.6" strokeLinejoin="round" />
            <polygon points={poly([[x, 10.9, 2.7], [x + 1.034, 10.9, 2.7], [x + 1.034, 10.9, 3.4]])} fill={shade(p.red, -0.32)} stroke={p.ink} strokeWidth="1.6" strokeLinejoin="round" />
            <polygon points={poly([[x + 1.034, 8.4, 2.7], [x + 1.034, 10.9, 2.7], [x + 1.034, 10.9, 3.4], [x + 1.034, 8.4, 3.4]])} fill={p.night ? p.glow : shade(p.blue, 0.55)} stroke={p.ink} strokeWidth="1.6" strokeLinejoin="round">{p.night ? <Flicker dur={LOOP} seed={i + 20} low={0.75} /> : null}</polygon>
          </g>
        ))}
        {/* Chimney, puffing half discs */}
        <IsoCylinder x={1} y={8.9} z={2.9} r={0.2} h={1.7} color={p.yellow} u={U} ink={ink} />
        {[0, 1, 2].map((k) => {
          const [sx, sy] = S([1, 8.9, 4.7]);
          return (
            <circle key={k} cx={sx} cy={sy} r="7" fill={p.walls} stroke={p.ink} strokeWidth="1.4" opacity="0">
              <animate attributeName="cy" values={`${sy.toFixed(1)};${(sy - 84).toFixed(1)}`} dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
              <animate attributeName="cx" values={`${sx.toFixed(1)};${(sx - 24).toFixed(1)}`} dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
              <animate attributeName="r" values="5;16" dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0;1;0.8;0" keyTimes="0;0.12;0.6;1" dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
            </circle>
          );
        })}
        <Win face="left" plane={10.9} a={0.9} zz={1.5} w={2.5} h={0.7} p={p} seed={8} />
        <IsoWindow face="left" plane={10.9} a={0.95} z={0} w={0.7} h={1.15} fill={p.ink} u={U} ink={ink} />
        {/* Door on the right face, where the track starts */}
        <IsoWindow face="right" plane={3.7} a={9.4} z={0} w={1.1} h={1.35} fill={p.ink} u={U} ink={ink} />
        <Win face="right" plane={3.7} a={8.65} zz={1.75} w={2} h={0.55} p={p} seed={10} />
        <Track x={3.7} y={9.55} w={1.3} d={0.8} p={p} />

        {/* Press: the moment happens here */}
        <g>
          <Shadow x={1.5} y={11.5} w={1.6} d={1.2} h={2} />
          <IsoBox x={1.5} y={11.5} w={1.6} d={1.2} h={0.5} color={p.blue} u={U} ink={ink} />
          <IsoCylinder x={2.3} y={12.1} z={0.5} r={0.4} h={0.35} color={shade(p.walls, -0.12)} u={U} ink={ink} />
          <IsoBox x={1.55} y={11.55} z={0.5} w={0.22} d={0.22} h={2.1} color={p.yellow} u={U} ink={ink} />
          {/* Fresh piece on the die */}
          <g transform={`translate(${ax} ${ay}) scale(1 0.577)`}>
            <g opacity="1">
              <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes="0;0.3;0.34;0.57;0.58;1" dur={`${LOOP}s`} repeatCount="indefinite" />
              <Round r={18} p={p} k={1} />
            </g>
          </g>
          <circle cx={ax} cy={ay} r="70" fill={p.glow} opacity="0" filter="url(#tc-soft)">
            <animate attributeName="opacity" values="0;0;1;0.3;0" keyTimes="0;0.545;0.56;0.62;0.7" dur={`${LOOP}s`} repeatCount="indefinite" />
          </circle>
          {/* Ram */}
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0;0 -8;0 -8;0 44;0 44;0 0;0 0" keyTimes={HIT} dur={`${LOOP}s`} repeatCount="indefinite" />
            <IsoCylinder x={2.3} y={12.1} z={2.05} r={0.16} h={0.7} color={shade(p.walls, -0.2)} u={U} ink={ink} />
            <IsoCylinder x={2.3} y={12.1} z={2.0} r={0.42} h={0.3} color={p.red} u={U} ink={ink} />
          </g>
          <IsoBox x={2.85} y={12.45} z={0.5} w={0.22} d={0.22} h={2.1} color={p.yellow} u={U} ink={ink} />
          <IsoBox x={1.45} y={11.45} z={2.6} w={1.7} d={1.3} h={0.36} color={p.yellow} u={U} ink={ink} />
          {/* Beacon */}
          <circle cx={S([2.3, 12.1, 3.15])[0]} cy={S([2.3, 12.1, 3.15])[1]} r="8" fill={p.red} stroke={p.ink} strokeWidth="1.6">
            <animate attributeName="fill" values={`${p.red};${p.red};${p.glow};${p.red};${p.glow};${p.red};${p.red}`} keyTimes="0;0.54;0.56;0.6;0.64;0.7;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          </circle>
          <ellipse cx={ax} cy={ay} rx="20" ry="11" fill="none" stroke={p.ink} strokeWidth="3" opacity="0">
            <animate attributeName="rx" values="20;20;130" keyTimes="0;0.55;0.72" dur={`${LOOP}s`} repeatCount="indefinite" />
            <animate attributeName="ry" values="11;11;75" keyTimes="0;0.55;0.72" dur={`${LOOP}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;0;0.8;0;0" keyTimes="0;0.549;0.55;0.72;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          </ellipse>
          <g transform={`translate(${ax} ${ay - 30})`}>{confetti}</g>
        </g>
        <Pawn x={3.8} y={12.2} coat={p.blue} p={p} begin={0.7} />
        <ConeTree x={0.45} y={12.3} s={0.95} p={p} />
        <Lamp x={4.55} y={11.7} p={p} k={0.5} />

        {/* ══ Bridge 1: mint to wallet ══ */}
        <IsoBox x={4.95} y={9.15} z={-0.35} w={3.1} d={1.6} h={0.35} color={p.ground} u={U} ink={ink} />
        <path d={`M${at([5, 10.75, -0.35])}L${at([5, 10.75, -1.05])}Q${at([6.5, 10.75, 0.1])} ${at([8, 10.75, -1.05])}L${at([8, 10.75, -0.35])}Z`} fill={shade(p.red, -0.2)} stroke={p.ink} strokeWidth="1.6" strokeLinejoin="round" />
        <g stroke={p.ink} strokeWidth="2.4" strokeLinecap="round" fill="none">
          {[5.1, 5.8, 6.5, 7.2, 7.9].map((x) => <polyline key={x} points={poly([[x, 9.2, 0], [x, 9.2, 0.42]])} />)}
          <polyline points={poly([[5.1, 9.2, 0.42], [7.9, 9.2, 0.42]])} />
        </g>
        <Track x={5} y={9.55} w={3} d={0.8} p={p} />

        {/* ══ Front: wallet ══ */}
        <Island x={8} y={8} c={p.blue} label={p.walletLabel} p={p} />
        <Track x={8} y={9.55} w={0.7} d={0.8} p={p} />
        <Track x={10.1} y={8} w={0.8} d={0.7} p={p} />
        <ConeTree x={12.5} y={8.5} s={1.05} p={p} />

        {/* Tokens leaving for the gallery pass behind the wallet */}
        {[0, 1.5].map((b, i) => (
          <g key={b} opacity="0">
            <animateMotion path={leg2} dur="3s" begin={`-${b}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.93;0.97;1" dur="3s" begin={`-${b}s`} repeatCount="indefinite" />
            <Token p={p} k={i + 1} plane="right" spin={720} begin={`-${b}s`} />
          </g>
        ))}

        <Shadow x={8.9} y={10.2} w={3.4} d={1.3} h={2.5} />
        {/* Wallet, back leaf and pocket */}
        <IsoBox x={8.95} y={10.2} w={3.3} d={0.35} h={2.75} color={shade(p.blue, -0.18)} u={U} ink={ink} />
        <IsoBox x={8.95} y={10.55} w={3.3} d={0.5} h={2.2} color={p.ink} u={U} ink={ink} />
        {/* A resting coin peeks out */}
        <g transform={`translate(${at([11.55, 10.8, 2.3])})`}>
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 4;0 -7;0 4" dur="3s" repeatCount="indefinite" {...spline} />
            <Token p={p} k={2} plane="left" r={21} spin={0} begin="0s" />
          </g>
        </g>
        {/* Tokens arriving from the mint */}
        {[0, 1.5].map((b, i) => (
          <g key={b}>
            <animateMotion path={leg1} dur="3s" begin={`-${b}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;1;1;1" keyTimes="0;0.05;0.98;1" dur="3s" begin={`-${b}s`} repeatCount="indefinite" />
            <Token p={p} k={i} plane="left" spin={720} begin={`-${b}s`} />
          </g>
        ))}
        {/* Front leaf */}
        <IsoBox x={8.8} y={11.05} w={3.6} d={0.5} h={2.3} color={p.blue} u={U} ink={ink} />
        <polyline points={poly([[8.98, 11.55, 2.08], [12.2, 11.55, 2.08]])} fill="none" stroke={p.walls} strokeWidth="2.6" strokeDasharray="8 6" />
        <polyline points={poly([[8.98, 11.55, 2.08], [8.98, 11.55, 0.2], [12.2, 11.55, 0.2]])} fill="none" stroke={p.walls} strokeWidth="2.6" strokeDasharray="8 6" />
        {/* Strap and clasp */}
        <IsoBox x={11.05} y={11.55} z={0.8} w={1.45} d={0.16} h={0.8} color={shade(p.blue, 0.28)} u={U} ink={ink} />
        <g transform={`translate(${at([11.5, 11.71, 1.2])}) ${LEFT}`}>
          <circle r="15" fill={p.glow} opacity="0">
            <animate attributeName="r" values="11;26" dur="1.5s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.8;0" dur="1.5s" repeatCount="indefinite" />
          </circle>
          <circle r="11" fill={p.yellow} stroke={p.ink} strokeWidth="2" />
          <path d="M0-11A11 11 0 0 1 0 11Z" fill={p.red} stroke={p.ink} strokeWidth="1.4" />
        </g>

        {/* Signing check on the bridge: boom and lamp */}
        <g transform={`translate(${at([5.75, 10.6, 0])})`}>
          <rect x="-5" y="-44" width="10" height="44" fill={p.walls} stroke={p.ink} strokeWidth="1.6" />
          <g transform={`translate(0 -34) ${RIGHT}`}>
            <g>
              <animateTransform attributeName="transform" type="rotate" values="0;-72;-72;0;0" keyTimes="0;0.25;0.68;0.9;1" dur="1.5s" begin="-0.15s" repeatCount="indefinite" />
              <rect x="0" y="-4" width="64" height="8" rx="4" fill={p.walls} stroke={p.ink} strokeWidth="1.6" />
              {[8, 26, 44].map((x) => <rect key={x} x={x} y="-3" width="9" height="6" fill={p.red} />)}
            </g>
          </g>
          <circle cy="-54" r="10" fill={p.red} stroke={p.ink} strokeWidth="1.6">
            <animate attributeName="fill" values={`${p.red};${p.leaf};${p.leaf};${p.red}`} keyTimes="0;0.2;0.7;0.9" calcMode="discrete" dur="1.5s" begin="-0.15s" repeatCount="indefinite" />
          </circle>
          <path d="M-4.5-54L-1-50.5L5-58" fill="none" stroke={p.walls} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>

        {/* Forecourt */}
        <Pawn x={9.4} y={12.5} coat={p.yellow} p={p} begin={0.2} wave />
        <Pawn x={10.2} y={12.6} coat={p.red} head="#8A5A3C" p={p} begin={1.3} />
        <IsoBox x={11.4} y={12.35} w={1} d={0.35} h={0.3} color={p.red} u={U} ink={ink} />
        <Lamp x={12.75} y={9.8} p={p} k={1.6} />
        <Lamp x={8.4} y={12.6} p={p} k={0} />
      </g>
    </svg>
  );
}
