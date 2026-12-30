// The heat network as a transit line you could touch: twin pipes laid through a
// dark city model, from the furnace that has heat to spare to the street that needs it.
import type { ReactNode } from 'react';
import { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { color, text, toggle } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, IsoGable, IsoRoof, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'The Line, Lit',
  description:
    'Landing-page hero for a heat network: fat twin pipes run through a night city like a transit line, from a glassworks furnace past the market, baths and library. Once a loop the heat reaches the last street and its windows come on. Loops seamlessly.',
  tags: ['hero', 'isometric', 'heat network', 'district heating', 'infrastructure', 'city', 'transit map', 'landing page', 'animated svg'],
};

// Every SMIL duration divides this loop (8, 4, 2, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 8 };

export const schema = z.object({
  works: text('Heat source sign').default('DUNMORE GLASSWORKS'),
  quay: text('Stop 2 sign').default('QUAY STREET'),
  market: text('Stop 3 sign').default('MARKET HALL'),
  baths: text('Stop 4 sign').default('TANNER BATHS'),
  library: text('Stop 5 sign').default('LIBRARY'),
  next: text('Street works board').default('LINE 2 NEXT'),
  flow: color('Flow pipe').default('#FF4D00'),
  back: color('Return pipe').default('#FFB000'),
  disc: color('Stops and signs').default('#FFEDE0'),
  street: color('Streets').default('#1F0C07'),
  block: color('City blocks').default('#3B1810'),
  wall: color('Buildings').default('#8A3E27'),
  water: color('River').default('#2C0E1C'),
  glow: color('Window light').default('#FFC667'),
  pop: color('Sparks and cones').default('#FF2E63'),
  night: toggle('Night (glow and haze)').default(true),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'morning-model': { street: '#CFC4B2', block: '#EFE6D6', wall: '#F4EDE0', water: '#8FBFC4', glow: '#5B3A2C', disc: '#FFFFFF', flow: '#F23C00', back: '#FFAE00', pop: '#E11D48', night: false },
  'line-2-blueprint': { works: 'KILN LANE STUDIOS', quay: 'ROPEWALK', market: 'CORN STREET', baths: 'ICE RINK', library: 'COLLEGE', next: 'LINE 3 NEXT', street: '#061B4A', block: '#0D3B8C', wall: '#2A66C8', water: '#04102E', flow: '#FFE600', back: '#7FB2FF', disc: '#FFFFFF', glow: '#FFF3A0', pop: '#FF6B4A' },
  'data-centre-heat': { works: 'HARBOUR DATA HALL', quay: 'FERRY LANE', market: 'FOOD HALL', baths: 'CITY POOL', library: 'ARCHIVE', next: 'PHASE 2', street: '#12001F', block: '#2C0B4C', wall: '#6B2FA0', water: '#0B0A33', flow: '#FF2E9A', back: '#FFD600', disc: '#FBEFFF', glow: '#FFB8EC', pop: '#00E0FF' },
  'first-frost': { street: '#A9BAC4', block: '#DCE6EA', wall: '#EEF3F4', water: '#5E8CA6', glow: '#E8802A', disc: '#FFFFFF', flow: '#E4431B', back: '#F2A93B', pop: '#C81E4A', night: false },
};

type P = z.infer<typeof schema>;

const U = 36;
const LOOP = scene.loop;
const OX = 590;
const OY = 548;
const C30 = Math.cos(Math.PI / 6);
const INK = 'rgba(16,4,4,0.62)';
const DARK = '#160705';
const ink = { stroke: INK };
const line = { stroke: INK, strokeWidth: 1.2, strokeLinejoin: 'round' as const };
const spline = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;
const loop = { dur: `${LOOP}s`, repeatCount: 'indefinite' } as const;

const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const quad = (x0: number, y0: number, x1: number, y1: number, z = 0) => poly([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]]);
/** Rectangle in a left-facing (y fixed) or right-facing (x fixed) wall. */
const onL = (y: number, x0: number, x1: number, z0: number, z1: number) => poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]]);
const onR = (x: number, y0: number, y1: number, z0: number, z1: number) => poly([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]]);
const r1 = (n: number) => Math.round(n * 10) / 10;
const kt = (...v: number[]) => v.map((q) => q.toFixed(3)).join(';');
const mixHex = (a: string, b: string, t: number) => {
  const [m, n] = [parseInt(a.slice(1), 16), parseInt(b.slice(1), 16)];
  return `#${[16, 8, 0].map((s) => Math.round(((m >> s) & 255) * (1 - t) + ((n >> s) & 255) * t).toString(16).padStart(2, '0')).join('')}`;
};

// ── The route ────────────────────────────────────────────────────────────────
type V = [number, number];
const ROUTE: V[] = [[-8.7, 2.2], [-8.7, 7.7], [1.1, 7.7], [1.1, 0], [7.2, 0], [7.2, -4], [11.6, -4]];
const PIPE_Z = 0.42;
const GAP = 0.42;

/** The route moved `o` to its left, with rounded bends, as an SVG path. */
function track(o: number, z: number) {
  const n = ROUTE.length;
  const dir = ROUTE.slice(1).map(([x, y], i): V => [Math.sign(x - ROUTE[i][0]), Math.sign(y - ROUTE[i][1])]);
  const left = dir.map(([x, y]): V => [y, -x]);
  const out: V[] = [];
  ROUTE.forEach(([x, y], i) => {
    if (i === 0 || i === n - 1) {
      const l = left[i === 0 ? 0 : n - 2];
      out.push([x + l[0] * o, y + l[1] * o]);
      return;
    }
    const [a, b] = [dir[i - 1], dir[i]];
    const turn = a[0] * b[1] - a[1] * b[0]; // -1: turning left
    const r = 1.25 + turn * o;
    const corner: V = [x + (left[i - 1][0] + left[i][0]) * o, y + (left[i - 1][1] + left[i][1]) * o];
    const c: V = [corner[0] - a[0] * r + b[0] * r, corner[1] - a[1] * r + b[1] * r];
    for (let k = 0; k <= 8; k++) {
      const t = (k / 8) * (Math.PI / 2);
      out.push([c[0] - b[0] * r * Math.cos(t) + a[0] * r * Math.sin(t), c[1] - b[1] * r * Math.cos(t) + a[1] * r * Math.sin(t)]);
    }
  });
  return 'M' + out.map(([x, y]) => S([x, y, z]).map(r1).join(',')).join(' L');
}
const FLOW = track(-GAP, PIPE_Z);
const BACK = track(GAP, PIPE_Z);
const MIDDLE = track(0, 0);
const LENGTH = ROUTE.slice(1).reduce((s, [x, y], i) => s + Math.abs(x - ROUTE[i][0]) + Math.abs(y - ROUTE[i][1]), 0);

// Heat leaves the works at 10% of the loop and reaches the last street at 60%.
const GO = 0.1;
const ARRIVE = 0.6;
/** Stops: position, the way the pipe runs there, distance along the line. */
const STOPS: { at: V; along: 'x' | 'y'; far: number }[] = [
  { at: [-8.7, 4.5], along: 'y', far: 2.6 },
  { at: [-5.1, 7.7], along: 'x', far: 9.4 },
  { at: [-1.7, 7.7], along: 'x', far: 12.8 },
  { at: [1.1, 3.2], along: 'y', far: 20.1 },
  { at: [4.1, 0], along: 'x', far: 26.3 },
  { at: [10.1, -4], along: 'x', far: 36.3 },
];

function Pipe({ d, hue, p, reverse }: { d: string; hue: string; p: P; reverse?: boolean }) {
  const s = { fill: 'none', strokeLinejoin: 'round' as const };
  return (
    <g>
      <path d={d} {...s} stroke={DARK} strokeWidth="27" strokeLinecap="round" />
      <path d={d} {...s} stroke={shade(hue, -0.42)} strokeWidth="23.5" strokeLinecap="round" />
      <path d={d} {...s} stroke={hue} strokeWidth="17" strokeLinecap="round" transform="translate(0 -2.6)" />
      <path d={d} {...s} stroke={shade(hue, 0.28)} strokeWidth="8" strokeLinecap="round" transform="translate(0 -4.6)" />
      {/* Water on the move: short dashes, always going the right way. */}
      <path d={d} {...s} pathLength={1} stroke={shade(hue, 0.72)} strokeWidth="3.4" strokeDasharray="0.012 0.019250" transform="translate(0 -5.4)" opacity="0.9">
        <animate attributeName="stroke-dashoffset" values={reverse ? '0;0.03125' : '0;-0.03125'} dur="1s" repeatCount="indefinite" />
      </path>
      {!reverse && (
        <g filter={p.night ? 'url(#ll-glow)' : undefined}>
          <path d={d} {...s} pathLength={1} stroke="#FFF6DC" strokeWidth="13" strokeDasharray="0.075 3" strokeDashoffset="0.08" transform="translate(0 -3)">
            <animate attributeName="stroke-dashoffset" values="0.08;0.08;-1;-1" keyTimes={kt(0, GO, ARRIVE, 1)} {...loop} />
          </path>
        </g>
      )}
    </g>
  );
}

/** Bolted flanges: a dark band across both pipes. */
function Flange({ x, y, along, p }: { x: number; y: number; along: 'x' | 'y'; p: P }) {
  return (
    <g>
      {[-GAP, GAP].map((o) => {
        const c: P3 = along === 'x' ? [x, y + o, PIPE_Z] : [x + o, y, PIPE_Z];
        const e: P3 = along === 'x' ? [x + 0.17, y + o, PIPE_Z] : [x + o, y + 0.17, PIPE_Z];
        const [[ax, ay], [bx, by]] = [S(c), S(e)];
        return (
          <g key={o}>
            <line x1={ax} y1={ay} x2={bx} y2={by} stroke={DARK} strokeWidth="33" />
            <line x1={ax} y1={ay - 1} x2={bx} y2={by - 1} stroke={mixHex(p.wall, p.disc, 0.35)} strokeWidth="28" />
            <line x1={ax} y1={ay - 9} x2={bx} y2={by - 9} stroke={p.disc} strokeWidth="6" opacity="0.6" />
          </g>
        );
      })}
    </g>
  );
}

function Stop({ stop, p, i }: { stop: (typeof STOPS)[number]; p: P; i: number }) {
  const [x, y] = stop.at;
  const z = PIPE_Z + 0.3;
  const [a, b] = stop.along === 'x' ? [S([x, y - 0.6, z]), S([x, y + 0.6, z])] : [S([x - 0.6, y, z]), S([x + 0.6, y, z])];
  const [cx, cy] = S([x, y, z]);
  const hit = GO + (ARRIVE - GO) * (stop.far / LENGTH);
  return (
    <g strokeLinecap="round">
      <ellipse cx={cx} cy={cy + 6} rx="30" ry="17" fill="none" stroke={p.disc} strokeWidth="4" opacity="0">
        <animate attributeName="rx" values="28;28;74;74" keyTimes={kt(0, hit, hit + 0.14, 1)} {...loop} />
        <animate attributeName="ry" values="16;16;42;42" keyTimes={kt(0, hit, hit + 0.14, 1)} {...loop} />
        <animate attributeName="opacity" values="0;0;0.95;0;0" keyTimes={kt(0, hit, hit + 0.01, hit + 0.14, 1)} {...loop} />
      </ellipse>
      <line x1={a[0]} y1={a[1] + 4} x2={b[0]} y2={b[1] + 4} stroke={DARK} strokeWidth="27" />
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={DARK} strokeWidth="27" />
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={shade(p.disc, -0.18)} strokeWidth="20" />
      <line x1={a[0]} y1={a[1] - 2} x2={b[0]} y2={b[1] - 2} stroke={p.disc} strokeWidth="16" />
      {(i === 0 || i === STOPS.length - 1) && <line x1={a[0]} y1={a[1] - 1} x2={b[0]} y2={b[1] - 1} stroke={p.flow} strokeWidth="5.5" />}
    </g>
  );
}

// ── Building parts ───────────────────────────────────────────────────────────
/** Framed window with mullions. */
function Win({ f, at, a, z, w, h, p, seed = 0, bars = 1, dim = 1 }: { f: 'L' | 'R'; at: number; a: number; z: number; w: number; h: number; p: P; seed?: number; bars?: number; dim?: number }) {
  const on = f === 'L' ? onL : onR;
  const pt = (q: number, zz: number): P3 => (f === 'L' ? [q, at, zz] : [at, q, zz]);
  const e = 0.05;
  return (
    <g>
      <polygon points={on(at, a - e, a + w + e, z - e, z + h + e)} fill={shade(p.wall, -0.62)} {...line} strokeWidth={0.8} />
      <polygon points={on(at, a, a + w, z, z + h)} fill={p.glow} opacity={dim}>
        {seed > 0 && p.night && <Flicker dur={LOOP} seed={seed} low={0.78} />}
      </polygon>
      <g stroke={shade(p.wall, -0.62)} strokeWidth="1.6">
        {Array.from({ length: bars }, (_, i) => <polyline key={i} points={poly([pt(a + ((i + 1) * w) / (bars + 1), z), pt(a + ((i + 1) * w) / (bars + 1), z + h)])} />)}
        <polyline points={poly([pt(a, z + h * 0.62), pt(a + w, z + h * 0.62)])} />
      </g>
    </g>
  );
}

/** Enamel sign fixed to a wall. (x, y) is its left end as you look at it. */
function Sign({ f, x, y, z, w, h = 0.46, children, p, plate }: { f: 'L' | 'R'; x: number; y: number; z: number; w: number; h?: number; children: string; p: P; plate?: string }) {
  const [sx, sy] = S([x, y, z]);
  const size = h * U * 0.92;
  const len = Math.min(w * U - 12, children.length * size * 0.56);
  return (
    <g transform={`translate(${r1(sx)} ${r1(sy)}) matrix(${C30} ${f === 'L' ? 0.5 : -0.5} 0 1 0 0)`}>
      <rect x="0" y={-h * U} width={w * U} height={h * U} rx="2" fill={plate ?? DARK} stroke={p.disc} strokeWidth="1.3" />
      <text x={(w * U) / 2} y={-h * U * 0.17} textAnchor="middle" fontFamily={FONTS.shoulders} fontWeight="900" fontSize={r1(size)} fill={p.disc} textLength={r1(len)} lengthAdjust="spacingAndGlyphs">
        {children}
      </text>
    </g>
  );
}

function Shadow({ x0, y0, x1, y1, h, p }: { x0: number; y0: number; x1: number; y1: number; h: number; p: P }) {
  const s = h * 0.5;
  return <polygon points={poly([[x0, y1, 0.13], [x0, y1 + s, 0.13], [x1 + s * 0.4, y1 + s, 0.13], [x1 + s * 0.4, y0, 0.13], [x1, y0, 0.13]])} fill={DARK} opacity={p.night ? 0.5 : 0.16} filter="url(#ll-soft)" />;
}

function Steam({ x, y, z, n, size, rise, drift, p, seed, tint }: { x: number; y: number; z: number; n: number; size: number; rise: number; drift: number; p: P; seed: number; tint: string }) {
  const [sx, sy] = S([x, y, z]);
  return (
    <g filter="url(#ll-steam)">
      {Array.from({ length: n }, (_, i) => {
        const b = `-${((i / n) * 4).toFixed(2)}s`;
        const dx = drift * (0.7 + rand(i + seed) * 0.6);
        return (
          <g key={i}>
            <animateTransform attributeName="transform" type="translate" values={`0 0;${r1(dx * 0.35)} ${r1(-rise * 0.55)};${r1(dx)} ${-rise}`} dur="4s" begin={b} repeatCount="indefinite" />
            <circle cx={r1(sx + (rand(i * 3 + seed) - 0.5) * size)} cy={sy} r={size * 0.4} fill={tint} opacity="0">
              <animate attributeName="r" values={`${r1(size * 0.35)};${r1(size * 1.2)}`} dur="4s" begin={b} repeatCount="indefinite" />
              <animate attributeName="opacity" values={`0;${p.night ? 0.5 : 0.75};0`} keyTimes="0;0.25;1" dur="4s" begin={b} repeatCount="indefinite" />
            </circle>
          </g>
        );
      })}
    </g>
  );
}

function Person({ x, y, z = 0.12, coat, p, hat, bob = 0, flip = 1 }: { x: number; y: number; z?: number; coat: string; p: P; hat?: string; bob?: number; flip?: number }) {
  const [cx, cy] = S([x, y, z]);
  return (
    <g transform={`translate(${r1(cx)} ${r1(cy)}) scale(${flip} 1)`}>
      <ellipse rx="9" ry="4.4" fill={DARK} opacity="0.4" />
      <g>
        {bob > 0 && <animateTransform attributeName="transform" type="translate" values="0 0;0 -1.8;0 0" dur={`${bob}s`} repeatCount="indefinite" {...spline} />}
        <path d="M-3,0 V-11 M3,0 V-11" stroke={DARK} strokeWidth="4.4" strokeLinecap="round" />
        <path d="M-7,-9 Q-8,-25 0,-26 Q8,-25 7,-9 Z" fill={coat} {...line} />
        <circle cy="-31" r="5.8" fill="#D99A74" {...line} />
        <path d="M-6.4,-31 a6.4,7 0 0 1 12.8,0 Z" fill={hat ?? '#2B1410'} {...line} strokeWidth={1} />
      </g>
    </g>
  );
}

function Lamp({ x, y, p }: { x: number; y: number; p: P }) {
  const [bx, by] = S([x, y, 0]);
  const [tx, ty] = S([x, y, 1.75]);
  return (
    <g>
      {p.night && <ellipse cx={bx} cy={by} rx="52" ry="28" fill="url(#ll-pool)" />}
      <line x1={bx} y1={by} x2={tx} y2={ty} stroke={DARK} strokeWidth="4" strokeLinecap="round" />
      <circle cx={tx} cy={ty - 4} r="6.4" fill={p.night ? shade(p.glow, 0.5) : p.disc} stroke={DARK} strokeWidth="2" filter={p.night ? 'url(#ll-glow)' : undefined} />
    </g>
  );
}

function Tree({ x, y, s = 1, p }: { x: number; y: number; s?: number; p: P }) {
  const [cx, cy] = S([x, y, 0.12]);
  const leaf = mixHex(p.wall, p.night ? '#12301F' : '#5E8A5A', 0.62);
  return (
    <g transform={`translate(${r1(cx)} ${r1(cy)}) scale(${s})`}>
      <ellipse rx="15" ry="7" fill={DARK} opacity="0.35" />
      <path d="M0,0 V-16" stroke={DARK} strokeWidth="4" />
      <circle cy="-26" r="15" fill={leaf} {...line} />
      <path d="M-10,-31 a12,12 0 0 1 12,-7" stroke={shade(leaf, 0.3)} strokeWidth="3.4" fill="none" strokeLinecap="round" />
    </g>
  );
}

// ── Quiet city around the line ───────────────────────────────────────────────
type R = [number, number, number, number];
const BUSY: R[] = [
  [-13.4, -7, -4.7, 2.4], [-6.9, 3.1, 0, 6.8], [-4.6, -4.2, 0.2, 2], [2, -5.4, 6.2, -1], [8, -8, 12.9, -4.6],
  [-9.9, 1.8, -7.4, 9.2], [-30, 6.7, 30, 9.6], [0, -1.2, 2.3, 9], [0, -1.2, 8.4, 1.2], [6, -5.2, 8.4, 1.2], [6, -5.2, 30, -2.7], [2.2, 1.1, 6.4, 7], [-30, 9.5, 30, 15.8],
];
interface Block { x: number; y: number; w: number; d: number; h: number; k: number; front: boolean }
const CITY: Block[] = (() => {
  const out: Block[] = [];
  for (let i = -11; i < 9; i++)
    for (let j = -11; j < 9; j++) {
      const k = i * 31.7 + j * 7.3;
      const [x, y] = [i * 2.9 + 0.35, j * 2.9 + 0.2];
      const [w, d] = [1.8 + rand(k) * 0.5, 1.8 + rand(k + 2) * 0.5];
      const [sx, sy] = S([x + w / 2, y + d / 2, 0]);
      if (sx < -OX - 70 || sx > 1200 - OX + 70 || sy < -OY - 60 || sy > 900 - OY + 90) continue;
      if (BUSY.some(([a, b, c, e]) => x < c && x + w > a && y < e && y + d > b)) continue;
      const front = x > 6 && y > -3;
      out.push({ x, y, w, d, h: front ? 0.65 + rand(k + 5) * 0.4 : 0.8 + rand(k + 5) * 1.7, k, front });
    }
  return out.sort((a, b) => a.x + a.y - b.x - b.y);
})();

function City({ p, front }: { p: P; front: boolean }) {
  const c = mixHex(p.block, p.wall, 0.3);
  return (
    <g>
      {CITY.filter((b) => b.front === front).map(({ x, y, w, d, h, k }) => {
        const X = x + w;
        const Y = y + d;
        const wins: ReactNode[] = [];
        for (let zz = 0.32; zz < h - 0.25; zz += 0.48)
          for (let q = 0; q < 3; q++) {
            const lit = rand(k * 3 + zz * 17 + q * 5) > 0.62;
            const fill = lit ? p.glow : shade(c, p.night ? -0.55 : -0.3);
            const o = lit ? (p.night ? 0.85 : 0.6) : 0.7;
            wins.push(<polygon key={`l${zz}${q}`} points={onL(Y, x + 0.25 + q * 0.52, x + 0.5 + q * 0.52, zz, zz + 0.25)} fill={fill} opacity={o} />);
            wins.push(<polygon key={`r${zz}${q}`} points={onR(X, y + 0.25 + q * 0.52, y + 0.5 + q * 0.52, zz, zz + 0.25)} fill={rand(k + zz * 9 + q * 3) > 0.7 ? p.glow : shade(c, p.night ? -0.45 : -0.2)} opacity={o} />);
          }
        const kind = Math.floor(rand(k + 9) * 3);
        return (
          <g key={k}>
            <polygon points={quad(x - 0.3, y - 0.3, X + 0.3, Y + 0.3, 0.06)} fill={p.block} stroke={shade(p.block, 0.1)} strokeWidth="1" />
            <IsoBox x={x} y={y} w={w} d={d} h={h} color={c} u={U} ink={ink} />
            {wins}
            {kind === 0 && <IsoRoof x={x - 0.08} y={y - 0.08} z={h} w={w + 0.16} d={d + 0.16} h={0.6} color={shade(c, -0.12)} u={U} ink={ink} />}
            {kind === 1 && <IsoGable x={x - 0.08} y={y - 0.08} z={h} w={w + 0.16} d={d + 0.16} h={0.62} color={shade(c, -0.08)} u={U} ink={ink} />}
            {kind === 2 && <IsoBox x={x + 0.3} y={y + 0.3} z={h} w={0.7} d={0.6} h={0.28} color={c} u={U} ink={ink} />}
          </g>
        );
      })}
    </g>
  );
}

// ── Heroes ───────────────────────────────────────────────────────────────────
function Glassworks({ p }: { p: P }) {
  const c = p.wall;
  const [x0, x1, y0, y1] = [-12.9, -5.3, -3.6, 1.9];
  const [kx, ky] = S([-7.3, -5.3, 0]);
  const H = 6.3 * U;
  const R = 1.75 * U * 1.2247;
  const prof: [number, number][] = [[0, 1], [0.2, 0.97], [0.42, 0.78], [0.6, 0.5], [0.78, 0.36], [1, 0.33]];
  const side = (s: 1 | -1) => prof.map(([h, r]): V => [kx + s * r * R, ky - h * H]);
  const [l, r] = [side(-1), side(1).reverse()];
  const curve = (q: V[]) => q.slice(1).map(([x, y], i) => { const [px, py] = q[i]; const m = (py + y) / 2; return `C${r1(px)},${r1(m)} ${r1(x)},${r1(m)} ${r1(x)},${r1(y)}`; }).join(' ');
  const topY = ky - H;
  const tr = R * 0.33;
  const teeth = 4;
  const tw = (x1 - x0) / teeth;
  return (
    <g>
      {/* Chimney */}
      <IsoCylinder x={-11.4} y={-5} r={0.42} h={5.4} color={shade(c, -0.12)} u={U} ink={ink} />
      {[4.2, 4.7].map((z) => {
        const [cx, cy] = S([-11.4, -5, z]);
        return <path key={z} d={`M${cx - 18.5},${cy} a18.5,10.7 0 0 0 37,0 v-9 a18.5,10.7 0 0 1 -37,0 Z`} fill={p.disc} {...line} />;
      })}
      <Steam x={-11.4} y={-5} z={5.5} n={7} size={22} rise={96} drift={90} p={p} seed={4} tint={p.night ? mixHex(p.disc, p.flow, 0.35) : '#FFFFFF'} />
      {/* The glass cone: a brick bottle with the furnace at the bottom of it. */}
      <path d={`M${r1(l[0][0])},${r1(l[0][1])} ${curve(l)} A${tr},${tr * 0.58} 0 0 1 ${r1(r[0][0])},${r1(r[0][1])} ${curve(r)} A${R},${R * 0.577} 0 0 1 ${r1(l[0][0])},${r1(l[0][1])} Z`} fill="url(#ll-cone)" {...line} />
      <g fill="none" stroke={shade(c, -0.55)} strokeWidth="1.3" opacity="0.6">
        {Array.from({ length: 15 }, (_, i) => {
          const h = 0.34 + i * 0.044;
          const j = prof.findIndex(([q]) => q >= h);
          const [[h0, r0], [h1, r1_]] = [prof[j - 1], prof[j]];
          const t = (h - h0) / (h1 - h0);
          const rr = (r0 + (r1_ - r0) * t * t * (3 - 2 * t)) * R;
          return <path key={i} d={`M${r1(kx - rr)},${r1(ky - h * H)} A${r1(rr)},${r1(rr * 0.5)} 0 0 0 ${r1(kx + rr)},${r1(ky - h * H)}`} />;
        })}
      </g>
      <ellipse cx={kx} cy={topY} rx={tr + 4} ry={tr * 0.58 + 3} fill={shade(c, 0.1)} {...line} />
      <ellipse cx={kx} cy={topY} rx={tr - 2} ry={tr * 0.58 - 1} fill={p.flow} />
      <ellipse cx={kx} cy={topY + 2} rx={tr - 9} ry={tr * 0.4 - 2} fill="#FFF3C8"><Flicker dur={2} seed={9} low={0.5} /></ellipse>
      {p.night && <circle cx={kx} cy={topY - 6} r="86" fill="url(#ll-fire)" style={{ mixBlendMode: 'screen' }}><animate attributeName="opacity" values="0.75;1;0.8;0.95;0.75" dur="2s" repeatCount="indefinite" /></circle>}
      {Array.from({ length: 9 }, (_, i) => {
        const b = `-${(rand(i * 4.4) * 2).toFixed(2)}s`;
        const x = kx + (rand(i * 7.1) - 0.5) * 26;
        return (
          <circle key={i} cx={r1(x)} cy={topY} r={1.6 + rand(i) * 1.8} fill={i % 3 ? p.back : p.pop}>
            <animate attributeName="cy" values={`${r1(topY)};${r1(topY - 46 - rand(i * 2) * 44)}`} dur="2s" begin={b} repeatCount="indefinite" />
            <animate attributeName="cx" values={`${r1(x)};${r1(x + 12)};${r1(x + 4 + rand(i * 3) * 26)}`} dur="2s" begin={b} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;1;1;0" dur="2s" begin={b} repeatCount="indefinite" />
          </circle>
        );
      })}

      {/* Furnace hall with a saw-tooth roof, lit from inside. */}
      <Shadow x0={x0} y0={y0} x1={x1} y1={y1} h={2.4} p={p} />
      <IsoBox x={x0} y={y0} w={x1 - x0} d={y1 - y0} h={2.4} color={c} u={U} ink={ink} />
      <g stroke={shade(c, -0.55)} strokeWidth="1" opacity="0.5">
        {[0.3, 0.6].map((z) => <polyline key={z} points={poly([[x0, y1, z], [x1, y1, z], [x1, y0, z]])} fill="none" />)}
      </g>
      {Array.from({ length: teeth }, (_, i) => {
        const a = x0 + i * tw;
        const b = a + tw;
        return (
          <g key={i}>
            <polygon points={poly([[a, y0, 2.4], [a, y1, 2.4], [b, y1, 3.35], [b, y0, 3.35]])} fill={shade(c, 0.1)} {...line} />
            {[0.2, 0.4, 0.6, 0.8].map((q) => <polyline key={q} points={poly([[a, y0 + (y1 - y0) * q, 2.4], [b, y0 + (y1 - y0) * q, 3.35]])} stroke={shade(c, -0.25)} strokeWidth="1" />)}
            <polygon points={poly([[a, y1, 2.4], [b, y1, 2.4], [b, y1, 3.35]])} fill={shade(c, -0.36)} {...line} />
            <polygon points={onR(b, y0, y1, 2.4, 3.35)} fill={shade(c, -0.6)} {...line} />
            <polygon points={onR(b, y0 + 0.12, y1 - 0.12, 2.5, 3.24)} fill={p.glow}><Flicker dur={LOOP} seed={i + 2} low={0.8} /></polygon>
            {[1, 2, 3, 4, 5].map((q) => <polyline key={q} points={poly([[b, y0 + ((y1 - y0) * q) / 6, 2.45], [b, y0 + ((y1 - y0) * q) / 6, 3.3]])} stroke={shade(c, -0.6)} strokeWidth="2" />)}
          </g>
        );
      })}
      {/* Furnace mouth, and a glassblower turning a gather in front of it. */}
      <polygon points={onL(y1, -12.3, -10.1, 0, 1.55)} fill={shade(c, -0.7)} {...line} />
      <polygon points={onL(y1, -12.15, -10.25, 0, 1.42)} fill="url(#ll-mouth)"><Flicker dur={2} seed={5} low={0.8} /></polygon>
      <polygon points={quad(-12.6, 1.9, -9.7, 4, 0.02)} fill={p.flow} opacity={p.night ? 0.6 : 0.25} filter="url(#ll-soft)"><animate attributeName="opacity" values={p.night ? '0.45;0.7;0.45' : '0.2;0.3;0.2'} dur="2s" repeatCount="indefinite" /></polygon>
      {/* Where the line leaves the building: a steel plate and two sleeves. */}
      <polygon points={onL(y1, -9.55, -7.85, 0, 1.1)} fill={shade(c, -0.68)} stroke={p.disc} strokeWidth="1.6" strokeLinejoin="round" />
      {[-8.7 - GAP, -8.7 + GAP].map((x) => { const [px, py] = S([x, y1, PIPE_Z]); return <ellipse key={x} cx={px} cy={py} rx="15" ry="18" fill={mixHex(c, p.disc, 0.35)} {...line} />; })}
      <Win f="L" at={y1} a={-7.5} z={0.55} w={0.75} h={0.85} p={p} seed={3} />
      <Win f="L" at={y1} a={-6.3} z={0.55} w={0.75} h={0.85} p={p} seed={7} />
      <Sign f="L" x={-12.6} y={y1} z={1.66} w={7} h={0.68} p={p}>{p.works}</Sign>
      <Person x={-11} y={2.7} z={0} coat={shade(p.wall, -0.5)} p={p} />
      {(() => {
        const [gx, gy] = S([-11, 2.7, 0.5]);
        return (
          <g transform={`translate(${r1(gx)} ${r1(gy)})`}>
            <line x1="4" y1="-2" x2="-24" y2="6" stroke={p.disc} strokeWidth="2.4" strokeLinecap="round" />
            <ellipse cx="-27" cy="7" rx="7" ry="6" fill={p.back} stroke={p.flow} strokeWidth="2" filter="url(#ll-glow)"><animate attributeName="rx" values="6;9;6" dur="2s" repeatCount="indefinite" /></ellipse>
          </g>
        );
      })()}
    </g>
  );
}

function Quay({ p }: { p: P }) {
  const c = mixHex(p.wall, p.flow, 0.12);
  const [x0, x1, y0, y1, h] = [-6.6, -3.6, 3.5, 6.4, 2];
  return (
    <g>
      <Shadow x0={x0} y0={y0} x1={x1} y1={y1} h={h} p={p} />
      <IsoBox x={x0} y={y0} w={x1 - x0} d={y1 - y0} h={h} color={c} u={U} ink={ink} />
      <polygon points={quad(x0 + 0.18, y0 + 0.18, x1 - 0.18, y1 - 0.18, h)} fill={shade(c, -0.2)} {...line} />
      <IsoBox x={-5.9} y={4.1} z={h} w={0.9} d={0.8} h={0.35} color={shade(c, 0.05)} u={U} ink={ink} />
      <IsoCylinder x={-4.4} y={4.7} z={h} r={0.4} h={0.55} color={shade(c, -0.05)} u={U} ink={ink} cone={{ h: 0.28, color: shade(c, -0.2) }} />
      {[-6.35, -5.4, -4.45].map((a, i) => <Win key={a} f="L" at={y1} a={a} z={0.3} w={0.6} h={0.78} p={p} seed={i + 20} dim={i === 1 ? 0.55 : 1} />)}
      {[3.8, 4.75, 5.7].map((a, i) => <Win key={a} f="R" at={x1} a={a} z={0.3} w={0.55} h={0.78} p={p} seed={i + 25} />)}
      <Sign f="L" x={x0 + 0.12} y={y1} z={1.26} w={2.8} h={0.64} p={p}>{p.quay}</Sign>
    </g>
  );
}

function Market({ p }: { p: P }) {
  const c = mixHex(p.wall, p.back, 0.28);
  const [x0, x1, y0, y1, h] = [-3.15, -0.15, 3.5, 6.4, 1.75];
  const mid = (y0 + y1) / 2;
  return (
    <g>
      <Shadow x0={x0} y0={y0} x1={x1} y1={y1} h={h} p={p} />
      <IsoBox x={x0} y={y0} w={x1 - x0} d={y1 - y0} h={h} color={c} u={U} ink={ink} />
      {/* Glazed roof on iron ribs. */}
      <polygon points={poly([[x1, y0, h], [x1, y1, h], [x1, mid, h + 1.05]])} fill={shade(c, -0.3)} {...line} />
      <polygon points={poly([[x1, y0 + 0.4, h + 0.08], [x1, y1 - 0.4, h + 0.08], [x1, mid, h + 0.86]])} fill={p.glow} />
      <polygon points={poly([[x0, y1 + 0.1, h - 0.06], [x1 + 0.1, y1 + 0.1, h - 0.06], [x1 + 0.1, mid, h + 1.05], [x0, mid, h + 1.05]])} fill={p.glow} opacity={p.night ? 0.92 : 0.7} />
      <polygon points={poly([[x0, y1 + 0.1, h - 0.06], [x1 + 0.1, y1 + 0.1, h - 0.06], [x1 + 0.1, mid, h + 1.05], [x0, mid, h + 1.05]])} fill="none" stroke={shade(c, -0.55)} strokeWidth="3" strokeLinejoin="round" />
      <g stroke={shade(c, -0.55)} strokeWidth="2">
        {[1, 2, 3, 4, 5, 6].map((i) => { const x = x0 + ((x1 - x0) * i) / 7; return <polyline key={i} points={poly([[x, y1 + 0.1, h - 0.06], [x, mid, h + 1.05]])} />; })}
        {[0.33, 0.66].map((q) => <polyline key={q} points={poly([[x0, y1 + (mid - y1) * q, h + 1.05 * q], [x1 + 0.1, y1 + (mid - y1) * q, h + 1.05 * q]])} />)}
        <polyline points={poly([[x1, mid, h + 0.1], [x1, mid, h + 0.9]])} />
      </g>
      {[3.75, 4.65, 5.55].map((a, i) => <Win key={a} f="R" at={x1} a={a} z={0.12} w={0.62} h={1.05} p={p} seed={i + 30} />)}
      <Sign f="L" x={x0 + 0.1} y={y1} z={1.1} w={2.86} h={0.6} p={p}>{p.market}</Sign>
      {/* Stalls under striped awnings. */}
      <polygon points={onL(y1, x0 + 0.15, x1 - 0.15, 0, 0.72)} fill={p.glow} {...line} />
      {[0, 1, 2].map((i) => {
        const a = x0 + 0.12 + i * 0.95;
        return (
          <g key={i}>
            {Array.from({ length: 5 }, (_, k) => (
              <polygon key={k} points={poly([[a + k * 0.17, y1, 1.08], [a + (k + 1) * 0.17, y1, 1.08], [a + (k + 1) * 0.17, y1 + 0.5, 0.78], [a + k * 0.17, y1 + 0.5, 0.78]])} fill={k % 2 ? p.disc : i === 1 ? p.pop : p.flow} stroke={INK} strokeWidth="0.7" />
            ))}
          </g>
        );
      })}
    </g>
  );
}

function Baths({ p }: { p: P }) {
  const c = mixHex(p.wall, p.disc, p.night ? 0.42 : 0.6);
  const [x0, x1, y0, y1, h] = [-4.2, -0.2, -3.6, 1.6, 1.95];
  const [dx, dy] = S([-2.2, -1, h + 0.5]);
  const R = 1.35 * U * 1.2247;
  return (
    <g>
      <Shadow x0={x0} y0={y0} x1={x1} y1={y1} h={h} p={p} />
      <IsoBox x={x0} y={y0} w={x1 - x0} d={y1 - y0} h={h} color={c} u={U} ink={ink} />
      <IsoBox x={x0 - 0.1} y={y0 - 0.1} z={h} w={x1 - x0 + 0.2} d={y1 - y0 + 0.2} h={0.18} color={shade(c, 0.12)} u={U} ink={ink} />
      <IsoCylinder x={-2.2} y={-1} z={h + 0.18} r={1.45} h={0.34} color={c} u={U} ink={ink} />
      {/* Glass dome over the pool. */}
      <path d={`M${dx - R},${dy} C${dx - R},${dy - R * 1.02} ${dx + R},${dy - R * 1.02} ${dx + R},${dy} A${R},${R * 0.577} 0 0 1 ${dx - R},${dy} Z`} fill="url(#ll-dome)" stroke={shade(p.wall, -0.6)} strokeWidth="2.4" />
      <g fill="none" stroke={shade(p.wall, -0.6)} strokeWidth="1.7" opacity="0.8">
        {[-0.62, -0.22, 0.22, 0.62].map((q) => <path key={q} d={`M${r1(dx)},${r1(dy - R * 0.765)} Q${r1(dx + q * R * 1.25)},${r1(dy - R * 0.58)} ${r1(dx + q * R * 1.12)},${r1(dy + R * 0.577 * Math.sqrt(Math.max(0, 1 - (q * 1.12) ** 2)))}`} />)}
        <path d={`M${r1(dx - R * 0.86)},${r1(dy - R * 0.36)} A${r1(R * 0.86)},${r1(R * 0.4)} 0 0 0 ${r1(dx + R * 0.86)},${r1(dy - R * 0.36)}`} />
      </g>
      <circle cx={dx} cy={dy - R * 0.79} r="6" fill={p.disc} {...line} />
      {[-3.3, -2.35, -1.4, -0.45, 0.5].map((a, i) => (
        <g key={a}>
          <Win f="R" at={x1} a={a} z={0.42} w={0.58} h={0.75} p={p} seed={i + 40} />
          <polygon points={poly([[x1, a - 0.07, 1.22], [x1, a + 0.65, 1.22], [x1 + 0.14, a + 0.65, 1.22], [x1 + 0.14, a - 0.07, 1.22]])} fill={shade(c, 0.25)} {...line} strokeWidth={0.8} />
        </g>
      ))}
      {[-3.8, -2.7].map((a, i) => <Win key={a} f="L" at={y1} a={a} z={0.6} w={0.6} h={0.75} p={p} seed={i + 48} />)}
      <polygon points={onR(x1, y0, y1, 0, 0.2)} fill={p.back} {...line} strokeWidth={0.8} />
      <Sign f="R" x={x1} y={1.45} z={1.29} w={4.9} h={0.64} p={p}>{p.baths}</Sign>
      <Steam x={-2.2} y={-1} z={3.4} n={9} size={30} rise={104} drift={34} p={p} seed={12} tint={p.night ? mixHex(p.disc, p.back, 0.2) : '#FFFFFF'} />
    </g>
  );
}

function Library({ p }: { p: P }) {
  const c = mixHex(p.wall, p.disc, p.night ? 0.22 : 0.4);
  const [x0, x1, y0, y1, h] = [2.3, 5.9, -4.9, -1.6, 2];
  return (
    <g>
      <Shadow x0={x0} y0={y0} x1={x1} y1={y1} h={h} p={p} />
      <IsoBox x={x0} y={y0} w={x1 - x0} d={y1 - y0} h={h} color={c} u={U} ink={ink} />
      <IsoBox x={x0 - 0.12} y={y0 - 0.12} z={h} w={x1 - x0 + 0.24} d={y1 - y0 + 0.24} h={0.2} color={shade(c, 0.1)} u={U} ink={ink} />
      <IsoRoof x={x0} y={y0} z={h + 0.2} w={x1 - x0} d={y1 - y0} h={1.15} color={shade(c, -0.25)} u={U} ink={ink} />
      {/* Readers' room behind the columns. */}
      <polygon points={onL(y1, x0 + 0.2, x1 - 0.2, 0.25, 1.35)} fill={shade(c, -0.6)} {...line} />
      <polygon points={onL(y1, x0 + 0.28, x1 - 0.28, 0.3, 1.28)} fill={p.glow}><Flicker dur={LOOP} seed={51} low={0.85} /></polygon>
      {Array.from({ length: 3 }, (_, i) => <polygon key={i} points={onL(y1, x0 + 0.55 + i * 0.95, x0 + 1.05 + i * 0.95, 0.3, 0.88)} fill={shade(p.wall, -0.45)} opacity="0.75" />)}
      <IsoBox x={x0 - 0.1} y={y1} w={x1 - x0 + 0.2} d={0.42} h={0.14} color={shade(c, 0.2)} u={U} ink={ink} />
      {[0, 1, 2, 3, 4].map((i) => <IsoCylinder key={i} x={x0 + 0.3 + i * 0.75} y={y1 + 0.18} z={0.14} r={0.1} h={1.24} color={shade(c, 0.35)} u={U} ink={ink} />)}
      <IsoBox x={x0} y={y1 - 0.05} z={1.38} w={x1 - x0} d={0.42} h={0.5} color={shade(c, 0.12)} u={U} ink={ink} />
      <Sign f="L" x={x0 + 0.4} y={y1 + 0.38} z={1.38} w={2.8} h={0.62} p={p}>{p.library}</Sign>
      {[-4.5, -3.5, -2.5].map((a, i) => <Win key={a} f="R" at={x1} a={a} z={0.4} w={0.6} h={1.1} p={p} seed={i + 53} />)}
    </g>
  );
}

/** Four terraced houses at the end of the line. Their windows are the moment. */
function ElmRise({ p }: { p: P }) {
  const [x0, y0, y1, h] = [8.5, -7.5, -5.4, 1.75];
  const w = 1;
  return (
    <g>
      <Shadow x0={x0} y0={y0} x1={x0 + 4 * w} y1={y1} h={h} p={p} />
      {[0, 1, 2, 3].map((i) => {
        const x = x0 + i * w;
        const c = mixHex(p.wall, [p.flow, p.disc, p.back, p.pop][i], p.night ? 0.26 : 0.34);
        const on = ARRIVE + 0.01 + i * 0.022;
        const off = 0.27 + i * 0.022;
        const lit = (
          <animate attributeName="opacity" values="1;0;0;1;0.4;1;1" keyTimes={kt(0, off, on, on + 0.004, on + 0.012, on + 0.02, 1)} calcMode="discrete" {...loop} />
        );
        const panes = [onL(y1, x + 0.15, x + 0.43, 1.02, 1.42), onL(y1, x + 0.58, x + 0.86, 1.02, 1.42), onL(y1, x + 0.5, x + 0.88, 0.28, 0.72)];
        return (
          <g key={i}>
            <IsoBox x={x} y={y0} w={w} d={y1 - y0} h={h} color={c} u={U} ink={ink} />
            <IsoGable x={x} y={y0 - 0.1} z={h} w={w} d={y1 - y0 + 0.2} h={0.85} color={shade(p.wall, -0.3)} u={U} ink={ink} />
            {[0.3, 0.6].map((q) => <polyline key={q} points={poly([[x, y1 + 0.1 - 1.15 * q, h + 0.85 * q], [x + w, y1 + 0.1 - 1.15 * q, h + 0.85 * q]])} stroke={INK} strokeWidth="1" />)}
            <IsoBox x={x + 0.72} y={-6.6} z={h + 0.6} w={0.28} d={0.32} h={0.5} color={c} u={U} ink={ink} />
            {panes.map((q) => <polygon key={q} points={q} fill={shade(p.wall, -0.72)} stroke={p.disc} strokeWidth="2.2" strokeLinejoin="round" />)}
            <g filter={p.night ? 'url(#ll-glow)' : undefined}>
              {lit}
              {panes.map((q) => <polygon key={q} points={q} fill={p.night ? shade(p.glow, 0.25) : p.back} />)}
            </g>
            <polygon points={onL(y1, x + 0.12, x + 0.38, 0, 0.72)} fill={[p.disc, p.flow, p.pop, p.back][i]} {...line} />
            <polygon points={quad(x + 0.35, y1 + 0.05, x + 1, y1 + 1.05, 0.02)} fill={p.glow} opacity="0" filter="url(#ll-soft)">
              <animate attributeName="opacity" values={`${p.night ? 0.6 : 0.25};0;0;${p.night ? 0.6 : 0.25};${p.night ? 0.6 : 0.25}`} keyTimes={kt(0, off, on, on + 0.01, 1)} calcMode="discrete" {...loop} />
            </polygon>
          </g>
        );
      })}
      <polygon points={onR(x0 + 4 * w, -6.9, -6.3, 0.95, 1.45)} fill={shade(p.wall, -0.7)} stroke={p.disc} strokeWidth="2" />
    </g>
  );
}

/** Where line 2 is going in: an open trench, cold pipe, a digger at work. */
function StreetWorks({ p }: { p: P }) {
  const cold = mixHex(p.block, p.disc, 0.42);
  const [gx, gy] = S([4.9, 3.1, 0.12]);
  const [bx, by] = S([3.1, 6.55, 0.12]);
  const cone = (x: number, y: number) => {
    const [cx, cy] = S([x, y, 0.12]);
    return (
      <g key={`${x}${y}`} transform={`translate(${r1(cx)} ${r1(cy)})`}>
        <path d="M-10,0 L0,-5 L10,0 L0,5 Z" fill={shade(p.pop, -0.3)} {...line} />
        <path d="M-6,0 L-1.6,-19 H1.6 L6,0 Q0,3.4 -6,0 Z" fill={p.pop} {...line} />
        <path d="M-4.4,-7 L-3.1,-12.6 H3.1 L4.4,-7 Q0,-5 -4.4,-7 Z" fill={p.disc} />
      </g>
    );
  };
  return (
    <g>
      <polygon points={quad(2.5, 1.5, 6.2, 6.8, 0.12)} fill={p.block} {...line} />
      <polygon points={onL(6.8, 2.5, 6.2, 0, 0.12)} fill={shade(p.block, -0.3)} />
      <polygon points={onR(6.2, 1.5, 6.8, 0, 0.12)} fill={shade(p.block, -0.15)} />
      {/* Trench, with two cold pipes already in it. */}
      <polygon points={quad(2.9, 4.3, 6.2, 5.8, 0.12)} fill={DARK} {...line} />
      <polygon points={poly([[2.9, 4.3, 0.12], [6.2, 4.3, 0.12], [6.2, 4.3, -0.35], [2.9, 4.3, -0.35]])} fill={shade(p.wall, -0.55)} />
      {[4.75, 5.3].map((y) => {
        const [[ax, ay], [ex, ey]] = [S([3.3, y, -0.1]), S([6.1, y, -0.1])];
        return (
          <g key={y} strokeLinecap="round">
            <line x1={ax} y1={ay} x2={ex} y2={ey} stroke={DARK} strokeWidth="19" />
            <line x1={ax} y1={ay} x2={ex} y2={ey} stroke={shade(cold, -0.3)} strokeWidth="15.5" />
            <line x1={ax} y1={ay - 3} x2={ex} y2={ey - 3} stroke={cold} strokeWidth="8" />
            <ellipse cx={ax} cy={ay} rx="5" ry="7.6" fill={DARK} transform={`rotate(-20 ${ax} ${ay})`} />
          </g>
        );
      })}
      {/* Digger */}
      <g transform={`translate(${r1(gx)} ${r1(gy)})`} strokeLinejoin="round">
        <ellipse cy="3" rx="44" ry="18" fill={DARK} opacity="0.45" />
        <path d="M-32,-2 L16,22 Q24,24 26,16 L26,8 L-22,-16 Q-32,-18 -32,-8 Z" fill={DARK} {...line} />
        <path d="M-24,-4 L18,17" stroke={shade(p.wall, 0.2)} strokeWidth="3" strokeDasharray="3 5" />
        <path d="M-28,-12 L12,8 V-14 L-28,-34 Z" fill={shade(p.back, -0.18)} {...line} />
        <path d="M12,8 L34,-3 V-25 L12,-14 Z" fill={p.back} {...line} />
        <path d="M-28,-34 L-6,-45 L34,-25 L12,-14 Z" fill={shade(p.back, 0.25)} {...line} />
        <path d="M-6,-24 L12,-15 V-40 L-6,-49 Z" fill={DARK} {...line} />
        <path d="M-3,-26 L9,-20 V-37 L-3,-43 Z" fill={p.glow} opacity="0.85" />
        <path d="M12,-15 L26,-22 V-47 L12,-40 Z" fill={shade(p.back, -0.05)} {...line} />
        <path d="M-6,-49 L8,-56 L26,-47 L12,-40 Z" fill={shade(p.back, 0.35)} {...line} />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0 -22 -26;-9 -22 -26;-9 -22 -26;4 -22 -26;0 -22 -26" keyTimes="0;0.3;0.5;0.8;1" dur="4s" repeatCount="indefinite" />
          <path d="M-22,-26 L-42,-52 L-62,-30" fill="none" stroke={DARK} strokeWidth="11" strokeLinecap="round" />
          <path d="M-22,-26 L-42,-52 L-62,-30" fill="none" stroke={p.back} strokeWidth="7" strokeLinecap="round" />
          <path d="M-70,-34 L-54,-26 L-58,-10 Q-70,-8 -76,-18 Z" fill={shade(p.wall, -0.4)} {...line} />
        </g>
        <circle cx="10" cy="-53" r="4" fill={p.pop}><animate attributeName="opacity" values="1;0.15" calcMode="discrete" dur="1s" repeatCount="indefinite" /></circle>
      </g>
      {[[2.75, 4.05], [6, 4.05], [2.75, 6.05], [4.5, 6.15], [6, 6.15]].map(([x, y]) => cone(x, y))}
      <g>
        <line x1={bx} y1={by} x2={bx} y2={by - 26} stroke={DARK} strokeWidth="4" />
        <line x1={bx + 46} y1={by + 26} x2={bx + 46} y2={by} stroke={DARK} strokeWidth="4" />
        <Sign f="L" x={2.75} y={6.55} z={0.5} w={2.3} h={0.66} p={p} plate={shade(p.pop, -0.35)}>{p.next}</Sign>
      </g>
      <Person x={5.6} y={6.5} coat={p.pop} hat={p.back} p={p} bob={2} />
    </g>
  );
}

function River({ p }: { p: P }) {
  const [mx, my] = S([-2.2, 11.4, 0]);
  return (
    <g>
      <polygon points={quad(-30, 9.9, 30, 15.6, -0.5)} fill="url(#ll-river)" />
      <polygon points={poly([[-30, 9.9, 0], [30, 9.9, 0], [30, 9.9, -0.5], [-30, 9.9, -0.5]])} fill={shade(p.block, -0.35)} {...line} />
      {/* The line's glow, broken up on the water. */}
      <g strokeLinecap="round" fill="none">
        {Array.from({ length: 58 }, (_, i) => {
          const y = 10.7 + rand(i * 3.7) * 4.5;
          const x = -11 + rand(i * 8.1) * 23;
          const w = 0.35 + rand(i * 1.9) * 1.1;
          const near = 1 - (y - 10.7) / 5.2;
          const [[ax, ay], [bx, by]] = [S([x, y, -0.5]), S([x + w, y, -0.5])];
          return (
            <line key={i} x1={r1(ax)} y1={r1(ay)} x2={r1(bx)} y2={r1(by)} stroke={i % 4 === 0 ? p.back : i % 4 === 1 && !p.night ? '#FFFFFF' : p.night ? p.flow : shade(p.water, 0.5)} strokeWidth={r1(1.8 + near * 2)} opacity="0.4">
              <animate attributeName="opacity" values={`0.08;${(0.35 + near * 0.5).toFixed(2)};0.08`} dur={i % 3 ? '2s' : '4s'} begin={`-${(rand(i * 6.7) * 4).toFixed(2)}s`} repeatCount="indefinite" />
            </line>
          );
        })}
      </g>
      {/* A barge of sand for the glassworks. */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 3;0 0" dur="4s" repeatCount="indefinite" {...spline} />
        <g transform={`translate(${r1(mx)} ${r1(my)})`}>
          <path d="M-96,-34 L-70,-58 L92,34 L92,58 L58,66 L-84,-14 Z" fill={DARK} opacity="0.5" transform="translate(-6 12)" />
          <path d="M-100,-44 L-84,-22 L56,58 L56,36 Z" fill={shade(p.wall, -0.5)} {...line} />
          <path d="M56,58 L90,40 L90,18 L56,36 Z" fill={shade(p.wall, -0.35)} {...line} />
          <path d="M-100,-44 L-62,-66 L90,18 L56,36 Z" fill={shade(p.wall, -0.15)} {...line} />
          <path d="M-94,-37 L56,46" stroke={p.back} strokeWidth="3" />
          <path d="M-72,-42 L-54,-53 L34,-3 L18,7 Z" fill={DARK} />
          <path d="M-70,-42 Q-50,-66 -34,-44 Q-18,-50 -8,-26 Q12,-28 32,-3 L18,6 Z" fill={mixHex(p.back, p.disc, 0.55)} {...line} />
          <path d="M44,20 L66,8 V-18 L44,-6 Z" fill={p.disc} {...line} />
          <path d="M44,20 L26,10 V-16 L44,-6 Z" fill={shade(p.disc, -0.25)} {...line} />
          <path d="M26,-16 L48,-28 L70,-18 L44,-5 Z" fill={p.flow} {...line} />
          <path d="M30,-9 L40,-3.500 V6 L30,0 Z" fill={p.glow} />
          <path d="M49,-3 L61,-9.500 V0 L49,6.500 Z" fill={p.glow} />
        </g>
      </g>
    </g>
  );
}

function Cyclist({ p }: { p: P }) {
  const a = S([-11.5, 9.35, 0]);
  const b = S([14.5, 9.35, 0]);
  return (
    <g>
      <animateTransform attributeName="transform" type="translate" values={`${a.map(r1)};${b.map(r1)}`} dur={`${LOOP}s`} begin="-3.5s" repeatCount="indefinite" />
      <ellipse rx="19" ry="6" fill={DARK} opacity="0.4" transform="rotate(28)" />
      {p.night && <path d="M14,-8 L74,14 L58,34 Z" fill={p.glow} opacity="0.32" />}
      <g fill="none" stroke={DARK} strokeWidth="2.4">
        <ellipse cx="-11" cy="-11" rx="6.500" ry="8.500" />
        <ellipse cx="11" cy="2" rx="6.500" ry="8.500" />
      </g>
      <path d="M-11,-11 L-2,-17 L7,-10 L11,2 M-11,-11 L0,-5 L7,-10 M7,-10 L8,-18" fill="none" stroke={p.flow} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M-4,-20 L3,-13 L0,-5" fill="none" stroke={DARK} strokeWidth="4.400" strokeLinecap="round" strokeLinejoin="round">
        <animate attributeName="d" values="M-4,-20 L3,-13 L0,-3;M-4,-20 L5,-17 L1,-9;M-4,-20 L3,-13 L0,-3" dur="1s" repeatCount="indefinite" />
      </path>
      <path d="M-8,-20 Q-7,-38 3,-37 L8,-24 L1,-18 Z" fill={p.disc} {...line} />
      <path d="M2,-31 L10,-21" stroke={p.disc} strokeWidth="4" strokeLinecap="round" />
      <circle cx="5" cy="-42" r="5.600" fill="#D99A74" {...line} />
      <path d="M-1,-42 a6.200,6.600 0 0 1 12.400,0 Z" fill={p.pop} {...line} />
    </g>
  );
}

export default function TheLineLit(p: P) {
  const legs: [number, number, 'x' | 'y'][] = [[-8.7, 2.7, 'y'], [-6.9, 7.7, 'x'], [-3.5, 7.7, 'x'], [-0.6, 7.7, 'x'], [1.1, 5.6, 'y'], [1.1, 1.5, 'y'], [2.6, 0, 'x'], [5.4, 0, 'x'], [7.2, -1.7, 'y'], [8.8, -4, 'x'], [11.4, -4, 'x']];
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="ll-haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.street} stopOpacity={p.night ? 1 : 0.9} />
          <stop offset="1" stopColor={p.street} stopOpacity="0" />
        </linearGradient>
        <radialGradient id="ll-vig" cx="0.5" cy="0.52" r="0.72">
          <stop offset="0.62" stopColor={p.street} stopOpacity="0" />
          <stop offset="1" stopColor={shade(p.street, p.night ? -0.4 : 0.1)} stopOpacity={p.night ? 0.92 : 0.7} />
        </radialGradient>
        <linearGradient id="ll-river" gradientUnits="userSpaceOnUse" x1="-300" y1="60" x2="-420" y2="260">
          <stop offset="0" stopColor={mixHex(p.water, p.flow, p.night ? 0.3 : 0.05)} />
          <stop offset="1" stopColor={p.water} />
        </linearGradient>
        <linearGradient id="ll-cone" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={shade(p.wall, -0.45)} />
          <stop offset="0.62" stopColor={shade(p.wall, 0.12)} />
          <stop offset="1" stopColor={shade(p.wall, -0.2)} />
        </linearGradient>
        <linearGradient id="ll-dome" x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0" stopColor={mixHex(p.glow, p.flow, 0.45)} />
          <stop offset="0.55" stopColor={p.glow} />
          <stop offset="1" stopColor={shade(p.glow, 0.55)} />
        </linearGradient>
        <linearGradient id="ll-mouth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.flow} />
          <stop offset="0.6" stopColor={p.back} />
          <stop offset="1" stopColor="#FFF6D0" />
        </linearGradient>
        <radialGradient id="ll-fire">
          <stop offset="0" stopColor={p.flow} stopOpacity="0.85" />
          <stop offset="1" stopColor={p.flow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ll-pool">
          <stop offset="0" stopColor={p.glow} stopOpacity="0.6" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <filter id="ll-glow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="ll-soft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="7" /></filter>
        <filter id="ll-wide" x="-30%" y="-40%" width="160%" height="180%"><feGaussianBlur stdDeviation="22" /></filter>
        <filter id="ll-steam" x="-100%" y="-60%" width="300%" height="220%"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>

      <rect width="1200" height="900" fill={p.street} />
      <g transform={`translate(${OX} ${OY})`}>
        {/* ── Ground: river, kerbs, lane marks ── */}
        <River p={p} />
        {([[-13.4, -6.9, -4.8, 2.3], [-6.9, 3.2, 0.1, 6.75], [-4.6, -4, 0.1, 1.9], [2, -5.3, 6.2, -0.95], [8.2, -7.9, 13, -4.95], [8.3, -2.9, 30, 6.7], [-30, 3.2, -10, 6.75]] as R[]).map(([a, b, c, d]) => (
          <g key={`${a}${b}`}>
            <polygon points={onL(d, a, c, 0, 0.1)} fill={shade(p.block, -0.35)} />
            <polygon points={onR(c, b, d, 0, 0.1)} fill={shade(p.block, -0.15)} />
            <polygon points={quad(a, b, c, d, 0.1)} fill={p.block} stroke={shade(p.block, 0.14)} strokeWidth="1.2" />
          </g>
        ))}
        <g stroke={p.disc} strokeWidth="2.6" strokeDasharray="15 17" opacity={p.night ? 0.3 : 0.75}>
          {([[2.6, 7.9, 26, 7.9], [7.25, 1.6, 7.25, 7.2], [13.4, -3.9, 26, -3.9], [1.1, -1.6, 1.1, -14], [-10.4, 7.9, -20, 7.9]] as R[]).map(([a, b, c, d]) => <polyline key={`${a}${b}`} points={poly([[a, b, 0], [c, d, 0]])} />)}
        </g>
        <City p={p} front={false} />
        <rect x={-OX} y={-OY} width="1200" height="330" fill="url(#ll-haze)" />

        {/* Heat soaking into the street under the pipes. */}
        {p.night && <path d={MIDDLE} fill="none" stroke={p.flow} strokeWidth="86" strokeLinejoin="round" opacity="0.42" filter="url(#ll-wide)"><animate attributeName="opacity" values="0.36;0.5;0.36" dur="4s" repeatCount="indefinite" /></path>}

        <Glassworks p={p} />
        <Baths p={p} />
        <Library p={p} />
        <ElmRise p={p} />
        <Quay p={p} />
        <Market p={p} />
        <Tree x={-0.4} y={2.6} p={p} s={0.8} />
        <Tree x={5.6} y={-1.15} p={p} s={0.8} />
        <Tree x={8.6} y={-5.15} p={p} s={0.62} />

        {/* ── The line ── */}
        <path d={MIDDLE} fill="none" stroke={DARK} strokeWidth="58" strokeLinejoin="round" opacity={p.night ? 0.55 : 0.2} transform="translate(-3 6)" filter="url(#ll-soft)" />
        <Pipe d={BACK} hue={p.back} p={p} reverse />
        <Pipe d={FLOW} hue={p.flow} p={p} />
        {legs.map(([x, y, along]) => <Flange key={`${x}${y}`} x={x} y={y} along={along} p={p} />)}
        {STOPS.map((s, i) => <Stop key={i} stop={s} p={p} i={i} />)}

        {/* ── In front of it ── */}
        <StreetWorks p={p} />
        <City p={p} front />
        {[-9, -3.2, 2.6, 8.4].map((x) => <Lamp key={x} x={x} y={9.6} p={p} />)}
        <Person x={-2.9} y={9} z={0} coat={p.back} p={p} bob={4} />
        <Person x={-2.3} y={9.1} z={0} coat={p.pop} p={p} bob={2} flip={-1} />
        <Cyclist p={p} />
      </g>
      <rect width="1200" height="900" fill="url(#ll-vig)" />
    </svg>
  );
}
