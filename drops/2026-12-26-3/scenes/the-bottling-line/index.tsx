import type { ReactNode } from 'react';
import { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { color, num, text } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'The Bottling Line',
  description:
    'Landing-page hero for a security product: loose keys drop into cola bottles, get filled, capped, scanned and rolled into a locked cooler. The capper slams with a flash. Loops seamlessly.',
  tags: ['hero', 'isometric', 'security', 'factory', 'secrets', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1, 0.5 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  sign: text('Neon sign').default('CRIMP'),
  boardLabel: text('Board label').default('LEAKS TODAY'),
  boardValue: text('Board value').default('0'),
  cooler: text('Cooler sign').default('VAULT'),
  bgTop: color('Background top').default('#2A0A10'),
  bgBottom: color('Background bottom').default('#5C1420'),
  wall: color('Wall').default('#F5C6AA'),
  tile: color('Wall tiles').default('#8E1B30'),
  floorA: color('Floor, light').default('#FFE8E0'),
  floorB: color('Floor, dark').default('#A5203A'),
  machine: color('Machines').default('#E3173E'),
  metal: color('Metal').default('#CFC4C8'),
  drink: color('Drink').default('#5A1A14'),
  glow: color('Keys and lamps').default('#F7B32B'),
  neon: color('Neon').default('#FFE8E0'),
  vignette: num(0, 1, 0.05, 'Vignette').default(0.5),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'mint-morning': { bgTop: '#BFE3DA', bgBottom: '#F3F7EE', wall: '#FFF6E6', tile: '#5FB3A3', floorA: '#FFFFFF', floorB: '#8ECBBE', machine: '#F2674A', metal: '#D9DEDC', drink: '#7A2E1C', glow: '#FFC247', neon: '#FFF1C9', vignette: 0 },
  'grape-night': { bgTop: '#12001F', bgBottom: '#4B1080', wall: '#6A3FA0', tile: '#2C0F52', floorA: '#CDB4F0', floorB: '#4A2380', machine: '#FF2E88', metal: '#BFB4D6', drink: '#3A0F5E', glow: '#FFD600', neon: '#8CF7FF', vignette: 0.6 },
  'storm-lime': { bgTop: '#0D1B1E', bgBottom: '#1F4A48', wall: '#9CC4BB', tile: '#16302F', floorA: '#EAF4EF', floorB: '#3FA7A0', machine: '#2C7F78', metal: '#C6D3D0', drink: '#1D4B35', glow: '#D4FF3A', neon: '#D4FF3A', boardLabel: 'KEYS AT RISK' },
  'orange-dusk': { bgTop: '#3A1730', bgBottom: '#F07B4F', wall: '#FFD9B0', tile: '#C6503A', floorA: '#FFF1DC', floorB: '#D9743F', machine: '#2C7873', metal: '#D8CDBE', drink: '#9A3A10', glow: '#FFC94A', neon: '#FFF1DC', cooler: 'SAFE', vignette: 0.35 },
};

type P = z.infer<typeof schema>;

const U = 40;
const LOOP = scene.loop;
const OX = 532;
const OY = 286;
const INK = 'rgba(38,6,14,0.62)';
const C30 = Math.cos(Math.PI / 6);
const L = { stroke: INK, strokeWidth: 1.3, strokeLinejoin: 'round' as const };
const ink = { stroke: INK, strokeWidth: 1.3 };
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const f1 = (n: number) => n.toFixed(1);

/** Quads on the two visible face directions. `yq` faces down-left, `xq` faces down-right. */
const yq = (y: number, x: number, zz: number, w: number, h: number) => poly([[x, y, zz], [x + w, y, zz], [x + w, y, zz + h], [x, y, zz + h]]);
const xq = (x: number, y: number, zz: number, w: number, h: number) => poly([[x, y, zz], [x, y + w, zz], [x, y + w, zz + h], [x, y, zz + h]]);
const fq = (x: number, y: number, w: number, d: number, zz = 0.01) => poly([[x, y, zz], [x + w, y, zz], [x + w, y + d, zz], [x, y + d, zz]]);
/** Local 2D frames on those faces: x runs along the wall in px, y is down. */
const onY = (p: P3) => { const [a, b] = S(p); return `matrix(${C30} 0.5 0 1 ${f1(a)} ${f1(b)})`; };
const onX = (p: P3) => { const [a, b] = S(p); return `matrix(${C30} -0.5 0 1 ${f1(a)} ${f1(b)})`; };

// ── Choreography ────────────────────────────────────────────────
// The capper has just hit at t = 0. Bottles step along from MOVE0 to MOVE1,
// then every station works until the next hit.
const MOVE0 = 0.3;
const MOVE1 = 0.52;
const LINE_Y = 5.8;
const BELT_Z = 1.2;
const STATION = [1.0, 3.5, 6.0, 8.5, 11.0, 13.5];
const at = (k: number) => S([STATION[k], LINE_Y, BELT_Z]);
const loop = { dur: `${LOOP}s`, repeatCount: 'indefinite' } as const;
const SOFT = '0.45 0 0.2 1';
const LIN = '0 0 1 1';
const HARD = '0.7 0 0.9 0.4';

const BODY = 'M-20,-4 C-20,7 20,7 20,-4 L20,-46 C20,-62 8,-63 7.5,-78 L7.5,-98 L-7.5,-98 L-7.5,-78 C-8,-63 -20,-62 -20,-46 Z';

function CapSide({ c }: { c: string }) {
  return (
    <g>
      <path d="M-9,-109 Q0,-114 9,-109 L13,-96 q-2.6,4 -5.2,0 q-2.6,4 -5.2,0 q-2.6,4 -5.2,0 q-2.6,4 -5.2,0 q-2.6,4 -5.2,0 Z" fill={c} {...L} strokeWidth={1.1} />
      <path d="M-6,-108 L-8.6,-98 M0,-110 V-97 M6,-108 L8.6,-98" stroke={shade(c, -0.45)} strokeWidth="1.1" />
      <path d="M-6.5,-109 Q-2,-111.5 1,-111" stroke="#fff" strokeOpacity="0.8" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </g>
  );
}

function Key({ c, s = 1, r = 0 }: { c: string; s?: number; r?: number }) {
  return (
    <g transform={`rotate(${r}) scale(${s})`}>
      <path d="M0,-14 a7.5,7.5 0 1 1 -0.1,0 M-2,0 H2 V20 H8 V15.5 H2 V11.5 H7 V7 H2" fill={c} stroke={shade(c, -0.6)} strokeWidth="1.3" strokeLinejoin="round" />
      <circle cy="-7.5" r="2.6" fill={shade(c, -0.6)} />
    </g>
  );
}

/** One bottle; `fill` 0 empty, 1 full, 'pour' fills during the working half of the loop. */
function Bottle({ id, p, fill, cap, children }: { id: string; p: P; fill: 0 | 1 | 'pour'; cap?: boolean; children?: ReactNode }) {
  return (
    <g>
      <ellipse cx="-6" cy="2" rx="25" ry="10" fill="#1a0408" opacity="0.32" filter="url(#bl-blur)" />
      <clipPath id={`bl-b${id}`}>
        <path d={BODY} />
      </clipPath>
      <path d={BODY} fill="#FFFFFF" fillOpacity="0.32" />
      <g clipPath={`url(#bl-b${id})`}>
        {fill !== 0 && (
          <g>
            <g transform="translate(0 0)">
              <rect x="-22" y="-84" width="44" height="96" fill={p.drink} />
              <rect x="6" y="-84" width="16" height="96" fill={shade(p.drink, -0.4)} opacity="0.7" />
              <ellipse cy="-84" rx="20" ry="4.5" fill={shade(p.glow, 0.72)} />
              {fill === 'pour' && <animateTransform attributeName="transform" type="translate" values="0 100;0 100;0 0;0 0" keyTimes="0;0.58;0.9;1" {...loop} />}
            </g>
            {[0, 1, 2, 3].map((i) => (
              <circle key={i} cx={-11 + i * 7} cy="-6" r={1.6 + (i % 2)} fill={shade(p.glow, 0.45)} opacity={fill === 1 ? 0.9 : 0}>
                <animate attributeName="cy" values="0;-78" dur={`${[1.5, 2, 1, 3][i]}s`} begin={`-${i * 0.4}s`} repeatCount="indefinite" />
                {fill === 'pour' && <animate attributeName="opacity" values="0;0;0.9;0.9" keyTimes="0;0.86;0.92;1" {...loop} />}
              </circle>
            ))}
          </g>
        )}
        {children}
      </g>
      <path d={BODY} fill="none" {...L} strokeWidth={1.6} />
      <path d="M-14,-10 V-44 C-14,-54 -5,-62 -4,-76" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="3.2" strokeLinecap="round" />
      {cap && <CapSide c={p.machine} />}
    </g>
  );
}

/** Moves its children from one station to the next. */
function Step({ from, children }: { from: number; children: ReactNode }) {
  const [a, b] = at(from);
  const [c, d] = at(from + 1);
  const A = `${f1(a)} ${f1(b)}`;
  const B = `${f1(c)} ${f1(d)}`;
  return (
    <g transform={`translate(${A})`}>
      <animateTransform attributeName="transform" type="translate" values={`${A};${A};${B};${B}`} keyTimes={`0;${MOVE0};${MOVE1};1`} calcMode="spline" keySplines={`${LIN};${SOFT};${LIN}`} {...loop} />
      {children}
    </g>
  );
}

function Shadow({ x, y, w, d }: { x: number; y: number; w: number; d: number }) {
  return <polygon points={fq(x - 0.5, y + 0.4, w, d)} fill="#1a0408" opacity="0.34" filter="url(#bl-blur)" />;
}

/** Lamp dot that blinks. */
const Lamp = ({ x, y, r = 4, c, dur = 1, begin = 0 }: { x: number; y: number; r?: number; c: string; dur?: number; begin?: number }) => (
  <g>
    <circle cx={x} cy={y} r={r * 2.6} fill={c} opacity="0.3" filter="url(#bl-blur)" />
    <circle cx={x} cy={y} r={r} fill={c} {...L} strokeWidth={1}>
      <animate attributeName="opacity" values="1;0.35;1" dur={`${dur}s`} begin={`-${begin}s`} repeatCount="indefinite" />
    </circle>
  </g>
);

function Crate({ x, y, zz = 0, p, caps }: { x: number; y: number; zz?: number; p: P; caps?: boolean }) {
  const w = 2.1;
  const d = 1.5;
  const c = shade(p.machine, -0.12);
  return (
    <g>
      {zz === 0 && <Shadow x={x} y={y} w={w} d={d} />}
      <polygon points={fq(x, y, w, d, zz + 0.9)} fill={shade(c, -0.6)} {...L} />
      {caps &&
        [0, 1].flatMap((r) =>
          [0, 1, 2].map((i) => {
            const [a, b] = S([x + 0.4 + i * 0.65, y + 0.4 + r * 0.7, zz + 0.95]);
            return (
              <g key={`${r}${i}`}>
                <path d={`M${a - 6},${b + 8} V${b - 10} H${a + 6} V${b + 8} Z`} fill={shade(p.drink, 0.12)} {...L} strokeWidth={1} />
                <g transform={`translate(${f1(a)} ${f1(b + 58)}) scale(0.68)`}>
                  <CapSide c={r === 0 && i === 1 ? p.glow : p.floorA} />
                </g>
              </g>
            );
          }),
        )}
      <polygon points={yq(y + d, x, zz, w, 0.95)} fill={shade(c, -0.24)} {...L} />
      <polygon points={xq(x + w, y, zz, d, 0.95)} fill={c} {...L} />
      <polygon points={yq(y + d, x + 0.75, zz + 0.55, 0.6, 0.2)} fill={shade(c, -0.65)} />
      <polygon points={xq(x + w, y + 0.5, zz + 0.55, 0.5, 0.2)} fill={shade(c, -0.6)} />
      <polyline points={poly([[x, y + d, zz + 0.3], [x + w, y + d, zz + 0.3], [x + w, y, zz + 0.3]])} fill="none" stroke={shade(c, 0.35)} strokeWidth="2.2" />
    </g>
  );
}

/** Inspector with a clipboard, ticking things off. */
function Inspector({ x, y, p }: { x: number; y: number; p: P }) {
  const [a, b] = S([x, y, 0]);
  const suit = p.floorA;
  return (
    <g transform={`translate(${f1(a)} ${f1(b)})`}>
      <ellipse cx="-8" cy="3" rx="24" ry="9" fill="#1a0408" opacity="0.35" filter="url(#bl-blur)" />
      <path d="M-9,0 V-30 H-1 V0 Z M1,2 V-30 H9 V2 Z" fill={shade(p.tile, -0.35)} {...L} />
      <path d="M-11,2 h11 v-5 h-9 Z M0,4 h12 v-5 h-10 Z" fill={shade(p.drink, -0.4)} {...L} strokeWidth={1} />
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -1.6;0 0" dur="2s" repeatCount="indefinite" />
        <path d="M-14,-26 C-15,-56 -10,-66 0,-66 C10,-66 15,-56 14,-26 Z" fill={suit} {...L} />
        <path d="M-1,-64 L-3,-27 H3 L1,-64 Z" fill={p.machine} />
        <circle cy="-78" r="12.5" fill="#C98962" {...L} />
        <path d="M-13.5,-80 C-14,-96 14,-96 13.5,-80 C8,-84 -8,-84 -13.5,-80 Z" fill={p.machine} {...L} />
        <path d="M-15,-80.5 C-8,-85 4,-85 10,-81 L8,-78 C2,-81 -8,-81 -15,-80.5 Z" fill={shade(p.machine, -0.4)} />
        <circle cx="1" cy="-76" r="1.7" fill="#2a0a10" />
        <circle cx="8" cy="-77" r="1.7" fill="#2a0a10" />
        {/* clipboard and the hand that ticks */}
        <path d="M4,-54 L25,-60 L29,-37 L8,-31 Z" fill="#8A5A3C" {...L} />
        <path d="M7,-52 L23,-56.5 L26,-39 L10,-34.5 Z" fill="#fff" />
        <path d="M11,-48 l9,-2.6 M12,-43 l9,-2.6 M13,-38.5 l6,-1.7" stroke={p.machine} strokeWidth="1.7" />
        <path d="M-12,-56 C-16,-44 -6,-36 8,-38" fill="none" stroke={shade(suit, -0.16)} strokeWidth="8" strokeLinecap="round" />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0 12 -58;-9 12 -58;0 12 -58;-6 12 -58;0 12 -58" dur="1.5s" repeatCount="indefinite" />
          <path d="M12,-58 C20,-54 25,-52 26,-46" fill="none" stroke={suit} strokeWidth="8" strokeLinecap="round" />
          <circle cx="26" cy="-46" r="4.4" fill="#C98962" {...L} strokeWidth={1} />
          <path d="M26,-46 l-5,7" stroke={p.glow} strokeWidth="2.6" strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
}

export default function TheBottlingLine(p: P) {
  const m = p.machine;
  const steel = p.metal;
  const [kx, ky] = at(1);
  const [fx, fy] = at(2);
  const [cx, cy] = at(3);
  const [sx, sy] = at(4);
  const [globeX, globeY] = S([3.5, 3.5, 4.75]);
  const [bowlX, bowlY] = S([8.5, 3.5, 4.7]);
  const X1 = 15;
  const Y1 = 11;
  const WALL = 6.1;

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="bl-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.bgTop} />
          <stop offset="1" stopColor={p.bgBottom} />
        </linearGradient>
        <radialGradient id="bl-glow">
          <stop offset="0" stopColor={p.glow} stopOpacity="0.7" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="bl-flash">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="0.3" stopColor={p.glow} stopOpacity="0.6" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="bl-vig" cx="0.5" cy="0.48" r="0.72">
          <stop offset="0.55" stopColor="#12030a" stopOpacity="0" />
          <stop offset="1" stopColor="#12030a" stopOpacity={0.85 * p.vignette} />
        </radialGradient>
        <radialGradient id="bl-globe" cx="0.36" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#fff" stopOpacity="0.75" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0.16" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0.35" />
        </radialGradient>
        <linearGradient id="bl-steel" x1="0" x2="1">
          <stop offset="0" stopColor={shade(steel, -0.4)} />
          <stop offset="0.35" stopColor={shade(steel, 0.7)} />
          <stop offset="1" stopColor={shade(steel, -0.45)} />
        </linearGradient>
        <filter id="bl-blur" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="bl-neon" x="-40%" y="-60%" width="180%" height="220%">
          <feGaussianBlur stdDeviation="7" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <clipPath id="bl-belt">
          <polygon points={fq(0.6, 5, 12.4, 1.6, BELT_Z)} />
        </clipPath>
      </defs>

      {/* ── Backdrop: slow sunburst ── */}
      <rect width="1200" height="900" fill="url(#bl-bg)" />
      <g opacity="0.22">
        <g transform="translate(600 430)">
          <path
            fill={m}
            d={Array.from({ length: 24 }, (_, i) => {
              const a = (i / 24) * Math.PI * 2;
              return `M0 0L${f1(Math.cos(a - 0.066) * 960)} ${f1(Math.sin(a - 0.066) * 960)}L${f1(Math.cos(a + 0.066) * 960)} ${f1(Math.sin(a + 0.066) * 960)}Z`;
            }).join('')}
          >
            <animateTransform attributeName="transform" type="rotate" values="0;15" {...loop} />
          </path>
        </g>
      </g>
      <ellipse cx="600" cy="812" rx="470" ry="64" fill={shade(p.bgBottom, -0.72)} opacity="0.38" filter="url(#bl-blur)" />

      <g transform={`translate(${OX} ${OY})`}>
        {/* ── Slab ── */}
        <polygon points={yq(Y1, 0, -0.7, X1, 0.7)} fill={shade(p.tile, -0.4)} {...L} />
        <polygon points={xq(X1, 0, -0.7, Y1, 0.7)} fill={shade(p.tile, -0.2)} {...L} />
        <polyline points={poly([[0, Y1, -0.18], [X1, Y1, -0.18], [X1, 0, -0.18]])} fill="none" stroke={shade(steel, 0.4)} strokeWidth="4" />

        {/* ── Checker floor ── */}
        <polygon points={fq(0, 0, X1, Y1, 0)} fill={p.floorA} {...L} />
        <path
          fill={p.floorB}
          d={Array.from({ length: X1 * Y1 }, (_, i) => [i % X1, Math.floor(i / X1)])
            .filter(([a, b]) => (a + b) % 2)
            .map(([a, b]) => `M${fq(a, b, 1, 1, 0).replace(/ /g, 'L')}Z`)
            .join('')}
        />
        <polygon points={fq(0, 0, X1, 2.4, 0.005)} fill="#1a0408" opacity="0.22" />

        {/* ── Back walls ── */}
        <polygon points={yq(0, 0, 0, X1, WALL)} fill={shade(p.wall, -0.06)} {...L} />
        <polygon points={xq(0, 0, 0, Y1, WALL)} fill={shade(p.wall, -0.2)} {...L} />
        {/* Tiled lower half */}
        <polygon points={yq(0, 0, 0, X1, 2.8)} fill={p.tile} />
        <polygon points={xq(0, 0, 0, Y1, 2.8)} fill={shade(p.tile, -0.18)} />
        <g stroke={shade(p.tile, 0.22)} strokeWidth="1" opacity="0.6" fill="none">
          {[0.7, 1.4, 2.1].map((h) => (
            <polyline key={h} points={poly([[0, Y1, h], [0, 0, h], [X1, 0, h]])} />
          ))}
          {Array.from({ length: X1 * 2 - 1 }, (_, i) => (
            <polyline key={`a${i}`} points={poly([[(i + 1) / 2, 0, 0], [(i + 1) / 2, 0, 2.8]])} />
          ))}
          {Array.from({ length: Y1 * 2 - 1 }, (_, i) => (
            <polyline key={`b${i}`} points={poly([[0, (i + 1) / 2, 0], [0, (i + 1) / 2, 2.8]])} />
          ))}
        </g>
        <polyline points={poly([[0, Y1, 2.85], [0, 0, 2.85], [X1, 0, 2.85]])} fill="none" stroke={INK} strokeWidth="9" />
        <polyline points={poly([[0, Y1, 2.87], [0, 0, 2.87], [X1, 0, 2.87]])} fill="none" stroke={shade(steel, 0.35)} strokeWidth="6" />
        {/* Top trim */}
        <polyline points={poly([[0, Y1, WALL], [0, 0, WALL], [X1, 0, WALL]])} fill="none" stroke={INK} strokeWidth="11" strokeLinejoin="round" />
        <polyline points={poly([[0, Y1, WALL], [0, 0, WALL], [X1, 0, WALL]])} fill="none" stroke={m} strokeWidth="8" strokeLinejoin="round" />
        <line x1="0" y1="0" x2="0" y2={-WALL * U} stroke={INK} strokeWidth="1.5" />

        {/* Neon sign on an enamel plate */}
        <g transform={onY([4.6, 0, 5.55])}>
          <rect x="4" y="6" width="272" height="84" rx="42" fill="#1a0408" opacity="0.35" />
          <rect width="272" height="84" rx="42" fill={shade(m, -0.55)} {...L} />
          <rect x="7" y="7" width="258" height="70" rx="35" fill="none" stroke={p.glow} strokeWidth="3" strokeDasharray="1 11" strokeLinecap="round">
            <animate attributeName="stroke-dashoffset" values="0;-12" dur="0.5s" repeatCount="indefinite" />
          </rect>
          <text x="136" y="59" textAnchor="middle" fontFamily={FONTS.unbounded} fontWeight="900" fontSize={Math.min(46, 270 / Math.max(5, p.sign.length))} fill={p.neon} filter="url(#bl-neon)">
            {p.sign}
            <Flicker dur={LOOP} seed={4} low={0.72} />
          </text>
        </g>
        {/* Porthole windows either side */}
        {[2.6, 13.2].map((x, i) => (
          <g key={x} transform={onY([x, 0, 4.5])}>
            <circle r="34" fill={shade(steel, 0.1)} {...L} />
            <circle r="26" fill={shade(p.bgTop, i ? 0.12 : 0.06)} {...L} />
            {[0, 1, 2, 3].map((k) => (
              <circle key={k} cx={-14 + rand(k + i * 7) * 28} cy={-16 + rand(k * 3 + i) * 26} r="1.5" fill="#fff">
                <animate attributeName="opacity" values="0.3;1;0.3" dur={`${[2, 3, 1.5, 3][k]}s`} begin={`-${k * 0.6}s`} repeatCount="indefinite" />
              </circle>
            ))}
            <path d="M-20,-6 A21,21 0 0 1 -2,-21" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="4" strokeLinecap="round" />
            {Array.from({ length: 8 }, (_, k) => (
              <circle key={k} cx={Math.cos((k * Math.PI) / 4) * 30} cy={Math.sin((k * Math.PI) / 4) * 30} r="1.8" fill={shade(steel, -0.5)} />
            ))}
          </g>
        ))}
        {/* Score board on the left wall */}
        <g transform={onX([0, 9.9, 5.4])}>
          <rect x="4" y="5" width="150" height="86" rx="8" fill="#1a0408" opacity="0.35" />
          <rect width="150" height="86" rx="8" fill={shade(m, -0.7)} {...L} />
          <rect x="5" y="5" width="140" height="76" rx="5" fill="none" stroke={steel} strokeWidth="2" />
          <text x="75" y="26" textAnchor="middle" fontFamily={FONTS.spacemono} fontWeight="700" fontSize={Math.min(17, 200 / Math.max(1, p.boardLabel.length))} fill={p.floorA}>
            {p.boardLabel}
          </text>
          <text x="75" y="70" textAnchor="middle" fontFamily={FONTS.unbounded} fontWeight="900" fontSize="42" fill={p.glow}>
            {p.boardValue}
            <Flicker dur={3} seed={9} low={0.8} />
          </text>
        </g>
        {/* Pressure pipes along the wall */}
        {[3.35, 3.6].map((h, i) => (
          <g key={h} fill="none" strokeLinejoin="round">
            <polyline points={poly([[0.15, 5.4 - i * 0.6, h], [0.15, 0.15, h], [11.4 + i * 0.4, 0.15, h], [11.4 + i * 0.4, 0.15, 0.2]])} stroke={INK} strokeWidth="9" />
            <polyline points={poly([[0.15, 5.4 - i * 0.6, h], [0.15, 0.15, h], [11.4 + i * 0.4, 0.15, h], [11.4 + i * 0.4, 0.15, 0.2]])} stroke={i ? shade(p.glow, -0.12) : shade(steel, 0.15)} strokeWidth="6" />
          </g>
        ))}

        {/* ── Station 1: gumball globe full of loose keys ── */}
        <Shadow x={2.4} y={2.6} w={2.2} d={2} />
        <IsoBox x={2.4} y={2.5} z={0} w={2.2} d={2} h={3.4} color={m} u={U} ink={ink} />
        <polygon points={yq(4.5, 2.6, 0.3, 1.8, 0.5)} fill={shade(m, -0.55)} />
        {[0, 1, 2, 3, 4].map((i) => (
          <polyline key={i} points={poly([[2.75 + i * 0.36, 4.51, 0.38], [2.75 + i * 0.36, 4.51, 0.72]])} stroke={shade(m, -0.1)} strokeWidth="2.4" />
        ))}
        <polygon points={xq(4.6, 2.7, 1.3, 1.6, 1.6)} fill={shade(m, 0.16)} {...L} strokeWidth={1} />
        <g transform={onX([4.61, 3.9, 2.15])}>
          <circle cx="16" cy="0" r="15" fill={shade(steel, 0.5)} {...L} />
          <path d="M16,0 L25,-7" stroke={m} strokeWidth="3" strokeLinecap="round">
            <animateTransform attributeName="transform" type="rotate" values="-40 16 0;50 16 0;10 16 0;60 16 0;-40 16 0" dur="3s" repeatCount="indefinite" />
          </path>
        </g>
        <IsoCylinder x={3.5} y={3.5} z={3.4} r={0.72} h={0.35} color={steel} u={U} ink={ink} />
        <circle cx={globeX} cy={globeY} r="64" fill="url(#bl-glow)" opacity="0.7" />
        <circle cx={globeX} cy={globeY} r="42" fill={shade(p.wall, 0.3)} fillOpacity="0.55" {...L} />
        <clipPath id="bl-gl">
          <circle cx={globeX} cy={globeY} r="40" />
        </clipPath>
        <g clipPath="url(#bl-gl)">
          {Array.from({ length: 26 }, (_, i) => {
            const row = Math.floor(i / 7);
            const x = globeX - 34 + (i % 7) * 11.5 + (row % 2) * 5;
            const y = globeY + 34 - row * 13 + rand(i * 2.7) * 5;
            return (
              <g key={i} transform={`translate(${f1(x)} ${f1(y)})`}>
                <Key c={i % 4 === 1 ? shade(p.glow, 0.45) : i % 5 === 2 ? steel : p.glow} s={0.66} r={rand(i * 5.1) * 360} />
              </g>
            );
          })}
          {/* One key tumbles down the middle as the hopper turns. */}
          <g>
            <animateTransform attributeName="transform" type="translate" values={`${f1(globeX)} ${f1(globeY - 30)};${f1(globeX)} ${f1(globeY - 30)};${f1(globeX - 5)} ${f1(globeY + 20)};${f1(globeX - 5)} ${f1(globeY + 20)}`} keyTimes="0;0.4;0.52;1" {...loop} />
            <Key c={p.glow} s={0.8} r={25}  />
          </g>
        </g>
        <circle cx={globeX} cy={globeY} r="42" fill="url(#bl-globe)" />
        <path d={`M${f1(globeX - 30)},${f1(globeY - 8)} A32,32 0 0 1 ${f1(globeX - 4)},${f1(globeY - 32)}`} fill="none" stroke="#fff" strokeOpacity="0.9" strokeWidth="5" strokeLinecap="round" />
        <path d={`M${f1(globeX - 15)},${f1(globeY - 40)} Q${f1(globeX)},${f1(globeY - 58)} ${f1(globeX + 15)},${f1(globeY - 40)} Z`} fill={m} {...L} />
        <circle cx={globeX} cy={globeY - 53} r="5" fill={steel} {...L} />

        {/* ── Station 2: syrup tank ── */}
        <Shadow x={4.9} y={2.6} w={2.2} d={2} />
        <IsoBox x={4.9} y={2.5} z={0} w={2.2} d={2} h={1.1} color={shade(steel, -0.1)} u={U} ink={ink} />
        <IsoCylinder x={6} y={3.5} z={1.1} r={0.98} h={3.6} color={steel} u={U} ink={ink} />
        {(() => {
          const [tx, ty] = S([6, 3.5, 1.1]);
          return (
            <g>
              {/* domed lid, bands, sight glass */}
              <path d={`M${f1(tx - 48)},${f1(ty - 144)} C${f1(tx - 44)},${f1(ty - 184)} ${f1(tx + 44)},${f1(ty - 184)} ${f1(tx + 48)},${f1(ty - 144)} A48,27.7 0 0 1 ${f1(tx - 48)},${f1(ty - 144)} Z`} fill={shade(steel, 0.2)} {...L} />
              <path d={`M${f1(tx - 30)},${f1(ty - 158)} Q${f1(tx - 16)},${f1(ty - 170)} ${f1(tx + 2)},${f1(ty - 172)}`} stroke="#fff" strokeOpacity="0.85" strokeWidth="5" strokeLinecap="round" fill="none" />
              {[26, 118].map((h) => (
                <path key={h} d={`M${f1(tx - 48)},${f1(ty - h)} A48,27.7 0 0 0 ${f1(tx + 48)},${f1(ty - h)}`} fill="none" stroke={m} strokeWidth="7" />
              ))}
              <rect x={tx - 13} y={ty - 82} width="26" height="78" rx="13" fill={shade(p.drink, -0.5)} {...L} />
              <clipPath id="bl-sight">
                <rect x={tx - 10} y={ty - 79} width="20" height="72" rx="10" />
              </clipPath>
              <g clipPath="url(#bl-sight)">
                <rect x={tx - 12} y={ty - 60} width="24" height="70" fill={shade(p.drink, 0.22)}>
                  <animate attributeName="y" values={`${f1(ty - 52)};${f1(ty - 62)};${f1(ty - 62)};${f1(ty - 52)}`} keyTimes="0;0.4;0.58;1" {...loop} />
                </rect>
                {[0, 1, 2].map((i) => (
                  <circle key={i} cx={tx - 5 + i * 5} cy={ty} r={2 + (i % 2)} fill={shade(p.glow, 0.4)}>
                    <animate attributeName="cy" values={`${f1(ty)};${f1(ty - 58)}`} dur={`${[1, 1.5, 2][i]}s`} begin={`-${i * 0.35}s`} repeatCount="indefinite" />
                  </circle>
                ))}
              </g>
              <circle cx={tx + 27} cy={ty - 88} r="11" fill="#fff" {...L} />
              <path d={`M${f1(tx + 27)},${f1(ty - 88)} l0,-8`} stroke={m} strokeWidth="2.4" strokeLinecap="round">
                <animateTransform attributeName="transform" type="rotate" values={`-60 ${f1(tx + 27)} ${f1(ty - 88)};70 ${f1(tx + 27)} ${f1(ty - 88)};30 ${f1(tx + 27)} ${f1(ty - 88)};-60 ${f1(tx + 27)} ${f1(ty - 88)}`} dur="2s" repeatCount="indefinite" />
              </path>
              {/* steam from the relief valve */}
              {[0, 1, 2].map((i) => (
                <circle key={i} cx={tx + 8} cy={ty - 178} r="5" fill="#fff" opacity="0">
                  <animate attributeName="cy" values={`${f1(ty - 176)};${f1(ty - 226)}`} dur="3s" begin={`-${i}s`} repeatCount="indefinite" />
                  <animate attributeName="r" values="3;13" dur="3s" begin={`-${i}s`} repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0;0.5;0" dur="3s" begin={`-${i}s`} repeatCount="indefinite" />
                </circle>
              ))}
            </g>
          );
        })()}

        {/* ── Station 3: the capper ── */}
        <Shadow x={7.4} y={2.6} w={2.2} d={2} />
        <IsoBox x={7.4} y={2.5} z={0} w={2.2} d={2} h={4.3} color={p.floorA} u={U} ink={ink} />
        <polygon points={xq(9.6, 2.7, 2.2, 1.6, 1.8)} fill={shade(m, -0.5)} {...L} strokeWidth={1} />
        {[0, 1, 2].map((i) => {
          const [a, b] = S([9.62, 3.0 + i * 0.5, 3.55]);
          return <Lamp key={i} x={a} y={b} r={4.5} c={i === 1 ? p.glow : p.neon} dur={[1, 0.5, 1.5][i]} begin={i * 0.3} />;
        })}
        <g transform={onX([9.62, 4.05, 2.75])}>
          <rect width="46" height="14" rx="3" fill={shade(p.glow, 0.2)} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={3 + i * 11} y="2" width="8" height="10" fill={shade(m, -0.5)}>
              <animate attributeName="opacity" values="1;0.2;1" dur="1s" begin={`-${i * 0.25}s`} repeatCount="indefinite" />
            </rect>
          ))}
        </g>
        {/* bowl of caps on top */}
        <path d={`M${f1(bowlX - 40)},${f1(bowlY)} C${f1(bowlX - 38)},${f1(bowlY + 30)} ${f1(bowlX + 38)},${f1(bowlY + 30)} ${f1(bowlX + 40)},${f1(bowlY)} Z`} fill="url(#bl-steel)" {...L} />
        <ellipse cx={bowlX} cy={bowlY} rx="40" ry="17" fill={shade(steel, -0.45)} {...L} />
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -1.6;0 0;0 -1;0 0" dur="0.5s" repeatCount="indefinite" />
          {Array.from({ length: 15 }, (_, i) => {
            const x = bowlX - 27 + (i % 5) * 13.5 + (Math.floor(i / 5) % 2) * 4 - 1;
            const y = bowlY + 4 - Math.floor(i / 5) * 7 - (2 - Math.abs((i % 5) - 2)) * 2.4;
            const c = i % 4 === 2 ? p.floorA : i % 7 === 3 ? p.glow : m;
            return (
              <g key={i}>
                <ellipse cx={x} cy={y} rx="9" ry="5.4" fill={shade(c, -0.35)} {...L} strokeWidth={0.9} />
                <ellipse cx={x} cy={y - 2} rx="7.4" ry="4.2" fill={shade(c, 0.12)} />
              </g>
            );
          })}
        </g>

        {/* ── Belt ── */}
        {[0.9, 4.7, 8.6, 12.1].map((x) => (
          <g key={x}>
            <IsoBox x={x} y={5.15} z={0} w={0.3} d={0.3} h={0.85} color={shade(steel, -0.3)} u={U} ink={ink} />
            <IsoBox x={x} y={6.2} z={0} w={0.3} d={0.3} h={0.85} color={shade(steel, -0.3)} u={U} ink={ink} />
          </g>
        ))}
        <polygon points={fq(0.2, 5.9, 12.6, 1.6)} fill="#1a0408" opacity="0.32" filter="url(#bl-blur)" />
        <IsoBox x={0.6} y={5} z={0.75} w={12.4} d={1.6} h={0.45} color={shade(steel, -0.12)} u={U} ink={ink} />
        <polygon points={fq(0.6, 5.12, 12.4, 1.36, BELT_Z)} fill={shade(p.drink, -0.45)} {...L} />
        <g clipPath="url(#bl-belt)">
          <g stroke={shade(p.drink, 0.16)} strokeWidth="2">
            <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;${f1(2.5 * C30 * U)} ${f1(2.5 * 0.5 * U)};${f1(2.5 * C30 * U)} ${f1(2.5 * 0.5 * U)}`} keyTimes={`0;${MOVE0};${MOVE1};1`} calcMode="spline" keySplines={`${LIN};${SOFT};${LIN}`} {...loop} />
            {Array.from({ length: 34 }, (_, i) => (
              <polyline key={i} points={poly([[-2.4 + i * 0.5, 5.12, BELT_Z], [-2.4 + i * 0.5, 6.48, BELT_Z]])} />
            ))}
          </g>
        </g>
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i} transform={onY([1.2 + i, 6.61, 0.98])}>
            <circle r="6.4" fill={shade(steel, 0.35)} {...L} strokeWidth={1} />
            <path d="M-5,0 H5 M0,-5 V5" stroke={shade(steel, -0.5)} strokeWidth="1.6">
              <animateTransform attributeName="transform" type="rotate" values="0;0;360;360" keyTimes={`0;${MOVE0};${MOVE1};1`} {...loop} />
            </path>
          </g>
        ))}

        {/* Scanner arch: back leg */}
        <IsoBox x={10.75} y={4.55} z={0} w={0.5} d={0.4} h={4.5} color={steel} u={U} ink={ink} />

        {/* ── Bottles, each doing one step per loop ── */}
        <Step from={0}>
          <Bottle id="0" p={p} fill={0}>
            <g opacity="0" transform="translate(0 -14)">
              <animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.6;0.605;1" calcMode="discrete" {...loop} />
              <animateTransform attributeName="transform" type="translate" values="0 -150;0 -150;0 -14;0 -21;0 -14;0 -14" keyTimes="0;0.6;0.68;0.71;0.74;1" calcMode="spline" keySplines={`${LIN};${HARD};${SOFT};${HARD};${LIN}`} {...loop} />
              <Key c={p.glow} s={1.05} r={18} />
            </g>
          </Bottle>
        </Step>
        <Step from={1}>
          <Bottle id="1" p={p} fill="pour">
            <g transform="translate(0 -14)">
              <Key c={p.glow} s={1.05} r={18} />
            </g>
          </Bottle>
        </Step>
        <Step from={2}>
          <Bottle id="2" p={p} fill={1}>
            <g transform="translate(0 -14)">
              <Key c={p.glow} s={1.05} r={18} />
            </g>
          </Bottle>
        </Step>
        <Step from={3}>
          <Bottle id="3" p={p} fill={1} cap>
            <g transform="translate(0 -14)">
              <Key c={p.glow} s={1.05} r={18} />
            </g>
          </Bottle>
        </Step>
        <Step from={4}>
          <Bottle id="4" p={p} fill={1} cap>
            <g transform="translate(0 -14)">
              <Key c={p.glow} s={1.05} r={18} />
            </g>
          </Bottle>
        </Step>

        {/* ── Heads above the belt ── */}
        {/* 1: key chute */}
        <IsoBox x={3.2} y={4.5} z={4.15} w={0.6} d={1.5} h={0.42} color={shade(steel, 0.05)} u={U} ink={ink} />
        <path d={`M${f1(kx - 13)},${f1(ky - 128)} L${f1(kx + 13)},${f1(ky - 128)} L${f1(kx + 9)},${f1(ky - 107)} L${f1(kx - 9)},${f1(ky - 107)} Z`} fill="url(#bl-steel)" {...L} />
        {/* 2: filler nozzle and stream */}
        <IsoBox x={5.7} y={4.4} z={4.15} w={0.6} d={1.6} h={0.42} color={shade(steel, 0.05)} u={U} ink={ink} />
        <rect x={fx - 2.6} y={fy - 108} width="5.2" height="100" fill={shade(p.drink, 0.2)} opacity="0">
          <animate attributeName="opacity" values="0;0;0.95;0.95;0;0" keyTimes="0;0.565;0.58;0.88;0.9;1" {...loop} />
          <animate attributeName="height" values="100;100;24;24" keyTimes="0;0.58;0.9;1" {...loop} />
        </rect>
        <path d={`M${f1(fx - 11)},${f1(fy - 128)} H${f1(fx + 11)} L${f1(fx + 5)},${f1(fy - 106)} H${f1(fx - 5)} Z`} fill={p.glow} {...L} />
        {/* 3: capper piston */}
        <IsoBox x={8.0} y={4.4} z={4.75} w={1} d={1.9} h={0.75} color={m} u={U} ink={ink} />
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -30;0 -30;0 -40;0 0" keyTimes="0;0.05;0.16;0.84;0.95;1" calcMode="spline" keySplines={`${LIN};${SOFT};${LIN};${SOFT};${HARD}`} {...loop} />
          <rect x={cx - 7} y={cy - 172} width="14" height="52" fill="url(#bl-steel)" {...L} />
          <path d={`M${f1(cx - 24)},${f1(cy - 128)} C${f1(cx - 24)},${f1(cy - 136)} ${f1(cx + 24)},${f1(cy - 136)} ${f1(cx + 24)},${f1(cy - 128)} L${f1(cx + 19)},${f1(cy - 108)} H${f1(cx - 19)} Z`} fill={shade(p.glow, -0.05)} {...L} />
          <path d={`M${f1(cx - 19)},${f1(cy - 124)} H${f1(cx - 4)}`} stroke="#fff" strokeOpacity="0.8" strokeWidth="3.4" strokeLinecap="round" />
          <g transform={`translate(${f1(cx)} ${f1(cy)})`}>
            <g opacity="0">
              <animate attributeName="opacity" values="0;1" keyTimes="0;0.3" calcMode="discrete" {...loop} />
              <CapSide c={m} />
            </g>
          </g>
        </g>
        <path d={`M${f1(cx - 20)},${f1(cy - 176)} H${f1(cx + 20)} V${f1(cy - 158)} H${f1(cx - 20)} Z`} fill={shade(m, -0.35)} {...L} />
        {/* The moment: metal meets glass */}
        <g transform={`translate(${f1(cx)} ${f1(cy - 102)})`}>
          <circle r="74" fill="url(#bl-flash)" opacity="1">
            <animate attributeName="opacity" values="1;0.75;0;0;1" keyTimes="0;0.04;0.14;0.992;1" {...loop} />
          </circle>
          <path d={Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2 + 0.2; const r = i % 2 ? 46 : 62; return `M${f1(Math.cos(a) * 28)} ${f1(Math.sin(a) * 28)}L${f1(Math.cos(a) * r)} ${f1(Math.sin(a) * r)}`; }).join('')} stroke={p.glow} strokeWidth="4.5" strokeLinecap="round" opacity="1">
            <animateTransform attributeName="transform" type="scale" values="1;1.7;1.7;0.6;1" keyTimes="0;0.1;0.98;0.985;1" {...loop} />
            <animate attributeName="opacity" values="1;0;0;1" keyTimes="0;0.1;0.99;1" {...loop} />
          </path>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const dx = (i - 2.5) * 26;
            return (
              <circle key={i} r={3 + (i % 3)} fill={i % 2 ? p.glow : p.floorA} opacity="0">
                <animateTransform attributeName="transform" type="translate" values={`0 0;${f1(dx * 0.7)} ${-44 - (i % 3) * 12};${f1(dx * 1.3)} 40;0 0`} keyTimes="0;0.09;0.22;1" {...loop} />
                <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.15;0.22;1" {...loop} />
              </circle>
            );
          })}
        </g>

        {/* 4: scanner arch, beam and front leg */}
        <polygon points={poly([[11, 4.95, 1.2], [11, 6.75, 1.2], [11, 6.75, 1.32], [11, 4.95, 1.32]])} fill={p.neon} opacity="0">
          <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -112;0 0;0 0" keyTimes="0;0.56;0.72;0.88;1" {...loop} />
          <animate attributeName="opacity" values="0;0;0.95;0.95;0;0" keyTimes="0;0.55;0.57;0.87;0.89;1" {...loop} />
        </polygon>
        <IsoBox x={10.85} y={6.8} z={0} w={0.26} d={0.26} h={4.5} color={steel} u={U} ink={ink} />
        <IsoBox x={10.6} y={4.45} z={4.5} w={0.8} d={2.8} h={0.6} color={m} u={U} ink={ink} />
        <g transform={onX([11.41, 6.7, 4.95])}>
          <rect width="62" height="17" rx="4" fill={shade(m, -0.6)} />
          <path d="M8,9 l4,4 l8,-8 M27,9 l4,4 l8,-8 M46,9 l4,4 l8,-8" stroke={p.glow} strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <animate attributeName="opacity" values="1;1;0.15;0.15;1;1" keyTimes="0;0.3;0.32;0.86;0.88;1" {...loop} />
          </path>
        </g>
        {(() => {
          const [a, b] = S([11, 5.85, 5.1]);
          return (
            <g>
              <path d={`M${f1(a - 9)},${f1(b)} V${f1(b - 9)} A9,9 0 0 1 ${f1(a + 9)},${f1(b - 9)} V${f1(b)} Z`} fill={p.glow} {...L} />
              <circle cx={a} cy={b - 8} r="34" fill="url(#bl-glow)">
                <animate attributeName="opacity" values="1;0.9;0.1;0.1;1;1" keyTimes="0;0.3;0.34;0.86;0.88;1" {...loop} />
              </circle>
            </g>
          );
        })()}

        {/* ── In: crate chute at the start of the belt ── */}
        <Shadow x={0.2} y={4.6} w={1.8} d={2.5} />
        <IsoBox x={0.2} y={4.55} z={0} w={1.8} d={2.5} h={4.0} color={shade(p.tile, 0.1)} u={U} ink={ink} />
        <polygon points={xq(2.01, 5.1, 1.2, 1.4, 2.7)} fill="#1a0408" opacity="0.8" />
        {[0, 1, 2, 3, 4].map((i) => (
          <polygon key={i} points={xq(2.02, 5.1 + i * 0.28, 1.7, 0.25, 2.2)} fill={i % 2 ? p.floorA : p.machine} opacity="0.92" />
        ))}
        <polygon points={yq(7.06, 0.45, 0.5, 1.3, 1.4)} fill={shade(p.tile, -0.4)} {...L} strokeWidth={1} />
        <g transform={onY([0.5, 7.06, 3.55])}>
          <rect width="50" height="24" rx="5" fill={p.floorA} {...L} strokeWidth={1} />
          <text x="25" y="17" textAnchor="middle" fontFamily={FONTS.spacemono} fontWeight="700" fontSize="14" fill={shade(p.tile, -0.5)}>IN</text>
        </g>
        {/* bottles waiting on top */}
        {[[0.6, 5.1], [1.4, 5.3], [0.7, 6.1], [1.5, 6.4]].map(([x, y], i) => {
          const [a, b] = S([x, y, 4]);
          return (
            <g key={i} transform={`translate(${f1(a)} ${f1(b)}) scale(0.62)`}>
              <Bottle id={`w${i}`} p={p} fill={0} />
            </g>
          );
        })}

        {/* ── Out: the cooler vault ── */}
        <g transform="translate(22.5 1)">
        <Shadow x={12.3} y={4.5} w={2.3} d={2.7} />
        <IsoBox x={12.3} y={4.4} z={0} w={2.3} d={2.8} h={5.2} color={m} u={U} ink={ink} />
        <polygon points={yq(7.21, 12.5, 0.6, 1.9, 3.7)} fill={shade(steel, 0.2)} {...L} />
        <polygon points={yq(7.22, 12.62, 0.75, 1.66, 3.4)} fill={shade(p.glow, 0.62)} {...L} strokeWidth={1}>
          <Flicker dur={LOOP} seed={2} low={0.86} />
        </polygon>
        {[0.8, 2.5].map((zz) => (
          <g key={zz}>
            {[0, 1, 2].map((i) => {
              const [a, b] = S([12.92 + i * 0.53, 7.22, zz + 0.05]);
              return (
                <g key={i} transform={`translate(${f1(a)} ${f1(b)}) scale(0.5)`}>
                  <Bottle id={`c${zz * 10}${i}`} p={p} fill={1} cap />
                </g>
              );
            })}
            <polyline points={poly([[12.62, 7.23, zz], [14.28, 7.23, zz]])} stroke={shade(steel, -0.4)} strokeWidth="3" />
          </g>
        ))}
        <polygon points={poly([[12.75, 7.24, 3.9], [13.25, 7.24, 3.9], [13.9, 7.24, 0.9], [13.4, 7.24, 0.9]])} fill="#fff" opacity="0.22" />
        <g transform={onY([12.42, 7.22, 5.05])}>
          <rect width="76" height="26" rx="6" fill={shade(m, -0.6)} {...L} strokeWidth={1} />
          <text x="38" y="19" textAnchor="middle" fontFamily={FONTS.unbounded} fontWeight="900" fontSize={Math.min(15, 80 / Math.max(4, p.cooler.length))} fill={p.floorA}>{p.cooler}</text>
        </g>
        {/* padlock hasp on the side; it kicks as each bottle arrives */}
        <g transform={onX([14.62, 6.35, 2.9])}>
          <rect x="4" y="-8" width="46" height="12" rx="4" fill={shade(steel, 0.1)} {...L} />
          <g>
            <animateTransform attributeName="transform" type="rotate" values="0 27 -2;0 27 -2;12 27 -2;-8 27 -2;4 27 -2;0 27 -2;0 27 -2" keyTimes="0;0.5;0.54;0.59;0.64;0.7;1" {...loop} />
            <path d="M16,10 V2 A11,11 0 0 1 38,2 V10" fill="none" stroke={shade(steel, 0.5)} strokeWidth="6" />
            <circle cx="27" cy="25" r="19" fill={p.glow} {...L} />
            <circle cx="27" cy="25" r="11" fill={shade(p.glow, 0.6)} />
            <path d="M24.4,25 a4.6,4.6 0 1 1 5.2,0 l1.6,7 h-8.4 Z" fill={shade(p.drink, -0.4)} />
          </g>
        </g>
        {[1, 1.4, 1.8].map((h) => (
          <polyline key={h} points={poly([[14.61, 4.9, h - 0.4], [14.61, 6.7, h - 0.4]])} stroke={shade(m, -0.5)} strokeWidth="3.4" strokeLinecap="round" />
        ))}
        </g>

        {/* ── Shop floor ── */}
        <Crate x={1.0} y={8.7} p={p} />
        <Crate x={1.0} y={8.7} zz={0.98} p={p} />
        <Crate x={3.6} y={9.1} p={p} caps />
        <Inspector x={7.6} y={8.6} p={p} />
        {/* Spilt cap and key: today's stragglers */}
        {(() => {
          const [a, b] = S([9.9, 9.6, 0]);
          return (
            <g>
              <ellipse cx={a} cy={b} rx="11" ry="6.4" fill={shade(m, -0.3)} {...L} />
              <ellipse cx={a} cy={b - 3} rx="9" ry="5" fill={shade(m, 0.15)} />
            </g>
          );
        })()}
        <Crate x={11.0} y={9.0} p={p} caps />
      </g>

      {/* Dust in the light */}
      {Array.from({ length: 22 }, (_, i) => {
        const y = 200 + rand(i * 3.3) * 520;
        const d = [3, 6, 2, 6][i % 4];
        return (
          <circle key={i} cx={120 + rand(i * 7.7) * 960} cy={y} r={1 + rand(i * 1.9) * 2} fill={p.glow} opacity="0.5">
            <animate attributeName="cy" values={`${f1(y)};${f1(y - 26)};${f1(y)}`} dur={`${d}s`} begin={`-${f1(rand(i) * d)}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.1;0.7;0.1" dur={`${d}s`} begin={`-${f1(rand(i * 2) * d)}s`} repeatCount="indefinite" />
          </circle>
        );
      })}
      <rect width="1200" height="900" fill="url(#bl-vig)" />
    </svg>
  );
}
