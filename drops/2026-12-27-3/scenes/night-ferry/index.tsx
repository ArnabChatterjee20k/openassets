import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text, toggle } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Face, Flicker, IsoBox, IsoCylinder, IsoWindow, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'The Night Ferry',
  description:
    'Landing-page hero for an AI assistant: the orb steers a little ferry whose deck is an office. Loose papers fly in at the stern, ride a belt under a stamp and leave as tied stacks at the bow, crossing from the evening shore to the morning one. Loops seamlessly.',
  tags: ['hero', 'isometric', 'ai assistant', 'automation', 'ferry', 'sunset', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1, 0.5 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  shipName: text('Name on the hull').default('GLOAM'),
  sky: color('Sky').default('#FFEDE1'),
  cloud: color('Cloud').default('#FFD3C2'),
  water: color('Water').default('#FFB9A6'),
  sun: color('Sun').default('#FF4F6D'),
  hills: color('Far shore').default('#7B2CBF'),
  hull: color('Hull').default('#A03C9C'),
  cabin: color('Cabin').default('#FFF1E4'),
  deck: color('Deck').default('#E8A56E'),
  paper: color('Paper').default('#FFFAF2'),
  glow: color('Lamps').default('#FFB627'),
  ink: color('Line').default('#3D0E2A'),
  stars: toggle('Stars').default(false),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  midnight: { sky: '#251436', cloud: '#3B2150', water: '#3A2A66', sun: '#FFD9A0', hills: '#4A2B78', hull: '#E5487A', cabin: '#EBD9E6', deck: '#B8745C', glow: '#FFC65C', ink: '#160A24', stars: true },
  'morning-side': { sky: '#EEF4E8', cloud: '#D3E6DB', water: '#9FD0C4', sun: '#FFB03A', hills: '#5B8C6A', hull: '#E8604C', cabin: '#FFFDF4', deck: '#DDB27C', glow: '#FFE08A', ink: '#17352F' },
  dusk: { sky: '#FF9E7A', cloud: '#FF7F78', water: '#7A3E86', sun: '#FFD98C', hills: '#4B1F63', hull: '#2C7A8C', cabin: '#FFE3CF', deck: '#C98058', glow: '#FFCF5C', ink: '#2B0B2B' },
  riso: { sky: '#F4EFE6', cloud: '#CFE3EE', water: '#8CC7E6', sun: '#FF48B0', hills: '#0078BF', hull: '#FF6FC0', cabin: '#FFFDF5', deck: '#FFE27A', glow: '#FFE800', ink: '#1F2A6B' },
};

type P = z.infer<typeof schema>;

const U = 48;
const LOOP = scene.loop;
const OX = 478;
const OY = 372;
const C30 = Math.cos(Math.PI / 6);
const HORIZON = 318;
const DK = 1; // deck height
const RAIL = 1.5;
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const swell = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;
/** Screen vector for a move of `n` units along the ship. */
const along = (n: number) => `${(n * C30 * U).toFixed(2)} ${(n * 0.5 * U).toFixed(2)}`;
/** Local axes on a wall that faces down-left (y = const). */
const wall = (p: P3) => `translate(${S(p)[0]} ${S(p)[1]}) matrix(${C30},0.5,0,1,0,0)`;

/** Framed window with a mullion. */
function Pane({ face, plane, a, z: zz, w, h, p, seed }: { face: 'left' | 'right'; plane: number; a: number; z: number; w: number; h: number; p: P; seed: number }) {
  const ink = { stroke: p.ink, strokeWidth: 1.4 };
  const at = (aa: number, b: number): P3 => (face === 'left' ? [aa, plane, b] : [plane, aa, b]);
  return (
    <g>
      <IsoWindow face={face} plane={plane} a={a - 0.08} z={zz - 0.08} w={w + 0.16} h={h + 0.16} fill={p.hull} u={U} ink={ink} />
      <IsoWindow face={face} plane={plane} a={a} z={zz} w={w} h={h} fill={p.glow} u={U} ink={{ strokeWidth: 0 }}>
        <Flicker dur={LOOP} seed={seed} low={0.72} />
      </IsoWindow>
      <polyline points={poly([at(a + w / 2, zz), at(a + w / 2, zz + h)])} stroke={p.hull} strokeWidth="2.4" fill="none" />
    </g>
  );
}

/** A tied stack of finished papers. */
function Stack({ x, y, z: z0 = DK, w = 0.95, d = 1.1, h, p, tie }: { x: number; y: number; z?: number; w?: number; d?: number; h: number; p: P; tie: string }) {
  const X = x + w;
  const Y = y + d;
  const Z = z0 + h; // top sheet
  const n = Math.round(h / 0.11);
  const mx = x + w / 2;
  const my = y + d / 2;
  const [bx, by] = S([mx, my, Z]);
  return (
    <g>
      <IsoBox x={x} y={y} z={z0} w={w} d={d} h={h} color={p.paper} u={U} ink={{ stroke: p.ink, strokeWidth: 1.4 }} />
      <g stroke={p.ink} strokeWidth="0.9" opacity="0.3" fill="none">
        {Array.from({ length: n - 1 }, (_, i) => {
          const zz = z0 + ((i + 1) * h) / n;
          return <polyline key={i} points={poly([[x, Y, zz], [X, Y, zz], [X, y, zz]])} />;
        })}
      </g>
      {/* A typed page on top and one paper band, so it reads as documents, not a gift */}
      <g stroke={p.ink} strokeWidth="2" strokeLinecap="round" opacity="0.45">
        {[0.14, 0.26, 0.74, 0.86].map((a, k) => {
          const [x1, y1] = S([x + w * a, y + d * 0.14, Z]);
          const [x2, y2] = S([x + w * a, y + d * (k % 2 ? 0.6 : 0.84), Z]);
          return <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} />;
        })}
      </g>
      <g fill={tie} stroke={p.ink} strokeWidth="1.1" strokeLinejoin="round">
        <polygon points={poly([[mx - 0.11, y, Z], [mx + 0.11, y, Z], [mx + 0.11, Y, Z], [mx - 0.11, Y, Z]])} />
        <polygon points={poly([[mx - 0.11, Y, Z], [mx + 0.11, Y, Z], [mx + 0.11, Y, z0], [mx - 0.11, Y, z0]])} />
      </g>
      <ellipse cx={bx} cy={by} rx="8" ry="4.6" fill={p.paper} stroke={p.ink} strokeWidth="1.1" />
    </g>
  );
}

/** One sheet on the belt: goes in blank-ish, comes out from under the stamp approved. */
function Sheet({ i, p }: { i: number; p: P }) {
  const begin = `-${i * 1.5}s`;
  const x = 5.0;
  const y = 2.12;
  const z0 = DK + 0.64;
  const q = (a: number, b: number): P3 => [x + a, y + b, z0];
  const [sx, sy] = S(q(0.55, 0.72));
  return (
    <g>
      <animateTransform attributeName="transform" type="translate" values={`0 0;${along(4.3)}`} dur={`${LOOP}s`} begin={begin} repeatCount="indefinite" />
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.05;0.94;1" dur={`${LOOP}s`} begin={begin} repeatCount="indefinite" />
      <polygon points={poly([q(0, 0), q(0.8, 0), q(0.8, 1.06), q(0, 1.06)])} fill={p.paper} stroke={p.ink} strokeWidth="1.3" strokeLinejoin="round" />
      <g stroke={p.ink} strokeWidth="2" strokeLinecap="round" opacity="0.45">
        {[0.16, 0.3].map((a, k) => {
          const [x1, y1] = S(q(a, 0.14));
          const [x2, y2] = S(q(a, k ? 0.66 : 0.9));
          return <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} />;
        })}
      </g>
      <ellipse cx={sx} cy={sy} rx="11" ry="6.4" fill={p.sun}>
        <animate attributeName="opacity" values="0;1;1" keyTimes="0;0.5;1" calcMode="discrete" dur={`${LOOP}s`} begin={begin} repeatCount="indefinite" />
      </ellipse>
    </g>
  );
}

/** Loose paper fluttering down into the crate. */
function Stray({ d, begin, p }: { d: string; begin: number; p: P }) {
  return (
    <g>
      <animateMotion dur="3s" begin={`-${begin}s`} repeatCount="indefinite" path={d} />
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.9;1" dur="3s" begin={`-${begin}s`} repeatCount="indefinite" />
      <g>
        <animateTransform attributeName="transform" type="rotate" values="-24;26;-24" dur="1.5s" begin={`-${begin}s`} repeatCount="indefinite" {...swell} />
        <path d="M-15 -9 Q0 -15 15 -8 L12 12 Q-2 5 -17 11 Z" fill={p.paper} stroke={p.ink} strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M-9 -4 Q0 -8 9 -3 M-10 3 Q-2 -1 5 3" stroke={p.sun} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
}

function Background({ p }: { p: P }) {
  const night = p.stars;
  return (
    <g>
      <rect width="1200" height="900" fill={p.sky} />
      {night &&
        Array.from({ length: 60 }, (_, i) => (
          <circle key={i} cx={rand(i * 3.1) * 1200} cy={rand(i * 7.7) * 290} r={0.8 + rand(i * 1.3) * 1.6} fill={p.cabin}>
            <animate attributeName="opacity" values="0.25;1;0.25" dur={`${[2, 3, 6][i % 3]}s`} begin={`-${(rand(i * 5.9) * 3).toFixed(2)}s`} repeatCount="indefinite" />
          </circle>
        ))}
      <g filter="url(#nf-knife)">
        <path d="M600 60 L1300 18 L1300 128 L700 150 Z" fill={p.cloud} />
        <path d="M-80 150 L330 122 L420 158 L-80 204 Z" fill={p.cloud} />
        <path d="M930 158 L1300 138 L1300 184 L980 190 Z" fill={p.glow} opacity="0.75" />
        <circle cx="905" cy="240" r="152" fill={p.sun} />
        <path d="M985 330 L1060 262 L1112 232 L1170 262 L1300 236 L1300 330 Z" fill={p.hills} />
        <path d="M-80 330 L-80 262 L70 240 L190 272 L330 298 L470 330 Z" fill={p.hills} opacity="0.8" />
        <rect x="-60" y={HORIZON} width="1320" height="700" fill={p.water} />
      </g>
      {/* The office you left: windows go dark one after another */}
      <g>
        {[[40, 96, 46], [92, 132, 40], [138, 74, 54], [200, 50, 38]].map(([x, h, w], k) => (
          <g key={k}>
            <rect x={x} y={HORIZON - h} width={w} height={h} fill={shade(p.hills, -0.35)} />
            {Array.from({ length: Math.floor(h / 18) * 2 }, (_, i) => {
              const off = rand(k * 9 + i * 2.3);
              return (
                <rect key={i} x={x + 8 + (i % 2) * (w - 24)} y={HORIZON - h + 9 + Math.floor(i / 2) * 18} width="8" height="9" fill={p.glow}>
                  {off > 0.35 && <animate attributeName="opacity" values="1;0.12;0.12;1" keyTimes={`0;${(0.1 + off * 0.5).toFixed(2)};0.94;1`} calcMode="discrete" dur={`${LOOP}s`} repeatCount="indefinite" />}
                </rect>
              );
            })}
          </g>
        ))}
      </g>
      {/* Reflection: bars that breathe */}
      {Array.from({ length: 9 }, (_, i) => {
        const w = 268 - i * 22;
        const y = HORIZON + 22 + i * 27;
        const dur = [3, 2, 6][i % 3];
        const cx = 905 + (i % 2 ? 9 : -7);
        return (
          <rect key={i} x={cx - w / 2} y={y} width={w} height="13" rx="6.5" fill={i % 4 === 2 ? p.glow : p.sun} opacity={0.95 - i * 0.05}>
            <animate attributeName="width" values={`${w};${w + 46};${w}`} dur={`${dur}s`} repeatCount="indefinite" {...swell} />
            <animate attributeName="x" values={`${cx - w / 2};${cx - w / 2 - 23};${cx - w / 2}`} dur={`${dur}s`} repeatCount="indefinite" {...swell} />
          </rect>
        );
      })}
      {/* Swell strokes, sliding past so the ferry reads as under way */}
      {[0, 1].map((k) => (
        <g key={k} stroke={k ? shade(p.water, 0.42) : shade(p.water, -0.16)} strokeWidth="5" strokeLinecap="round">
          <animateTransform attributeName="transform" type="translate" values={`0 0;${k ? -300 : -150} 0`} dur={`${LOOP}s`} repeatCount="indefinite" />
          {Array.from({ length: 26 }, (_, i) => {
            const period = k ? 300 : 150;
            const row = i % 13;
            const y = HORIZON + 40 + row * 42 + k * 19;
            const w = 26 + rand(row * 4.1 + k) * 60;
            const x0 = rand(row * 9.7 + k * 3) * period;
            // Whole periods apart, so one period of travel lands on the same picture.
            return Array.from({ length: Math.ceil(1500 / period) + 1 }, (_, j) => (i < 13 && !(y < 580 && x0 + j * period > 1200) ? <line key={`${i}-${j}`} x1={x0 + j * period} y1={y} x2={x0 + j * period + w * (0.5 + y / 1100)} y2={y} opacity="0.55" /> : null));
          })}
        </g>
      ))}
      {/* A gull, twice round the evening */}
      <g stroke={p.ink} strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <animateMotion dur={`${LOOP}s`} repeatCount="indefinite" path="M-60 120 C 240 40 520 190 760 96 S 1140 60 1270 130" />
        <path d="M-19 -4 Q-9 -14 0 0 Q9 -14 19 -4">
          <animate attributeName="d" values="M-19 -4 Q-9 -14 0 0 Q9 -14 19 -4;M-18 9 Q-10 -5 0 0 Q10 -5 18 9;M-19 -4 Q-9 -14 0 0 Q9 -14 19 -4" dur="1s" repeatCount="indefinite" />
        </path>
      </g>
      {/* Buoy, front left */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;3 9;0 0" dur="3s" repeatCount="indefinite" {...swell} />
        <ellipse cx="150" cy="700" rx="50" ry="12" fill={shade(p.water, -0.22)} />
        <path d="M122 696 A28 11 0 0 0 178 696 L166 660 L134 660 Z" fill={p.sun} stroke={p.ink} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M130 676 L170 676 L173 686 L127 686 Z" fill={p.cabin} />
        <path d="M138 660 L144 616 M162 660 L156 616 M140 640 L160 640" stroke={p.ink} strokeWidth="2.6" fill="none" />
        <circle cx="150" cy="608" r="22" fill="url(#nf-halo)">
          <animate attributeName="opacity" values="1;1;0.1;0.1;1" keyTimes="0;0.35;0.45;0.92;1" dur="2s" repeatCount="indefinite" />
        </circle>
        <circle cx="150" cy="608" r="9" fill={p.glow} stroke={p.ink} strokeWidth="1.6" />
      </g>
    </g>
  );
}

export default function NightFerry(p: P) {
  const ink = { stroke: p.ink, strokeWidth: 1.5 };
  const [ox, oy] = S([2.6, 2.9, 4.72]);
  // Syne 800 caps run about 1.13 em each; longer names shrink to stay clear of the portholes.
  const nameSize = Math.min(46, 262 / (Math.max(1, p.shipName.length) * 1.13));
  const [fx, fy] = S([4.75, 0.95, 4.7]);
  const [hx, hy] = S([7.55, 2.65, DK + 0.7]);
  const [rx, ry] = S([1.5, 1.6, 6.95]);
  const [mx, my] = S([12.55, 2.5, 4.5]);
  const [cupX, cupY] = S([8.85, 4.3, 2.05]);
  const [plX, plY] = S([6.0, 4.35, 1.5]);

  // Festoon from the wheelhouse to the bow mast.
  const A = S([3.6, 1.3, 6.8]);
  const B: [number, number] = [mx, my - 6];
  const mid: [number, number] = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 96];
  const festoon = (t: number): [number, number] => [(1 - t) ** 2 * A[0] + 2 * (1 - t) * t * mid[0] + t * t * B[0], (1 - t) ** 2 * A[1] + 2 * (1 - t) * t * mid[1] + t * t * B[1]];

  const planks: ReactNode[] = [];
  for (let y = 0.5; y < 5; y += 0.5) planks.push(<polyline key={y} points={poly([[0, y, DK], [10.5 + Math.min(y, 5 - y) * 1.2, y, DK]])} />);

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <filter id="nf-knife" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.0013 0.008" numOctaves="3" seed="8" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="26" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feTurbulence type="fractalNoise" baseFrequency="0.0035 0.1" numOctaves="2" seed="3" result="t" />
          <feColorMatrix in="t" type="matrix" values={`0 0 0 0 1  0 0 0 0 0.95  0 0 0 0 0.9  0 0 0 ${p.stars ? '0.4 -0.18' : '1 -0.46'}`} result="drag" />
          <feComposite in="drag" in2="d" operator="in" result="lit" />
          <feMerge><feMergeNode in="d" /><feMergeNode in="lit" /></feMerge>
        </filter>
        <filter id="nf-blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9" /></filter>
        <radialGradient id="nf-halo">
          <stop offset="0" stopColor={p.glow} stopOpacity="0.95" />
          <stop offset="0.4" stopColor={p.glow} stopOpacity="0.35" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="nf-orb" x1="0.35" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#FFC247" />
          <stop offset="0.48" stopColor="#FF4F6D" />
          <stop offset="1" stopColor="#7B2CBF" />
          <animate attributeName="x1" values="0.1;0.6;0.1" dur={`${LOOP}s`} repeatCount="indefinite" {...swell} />
        </linearGradient>
      </defs>

      <Background p={p} />

      {/* Hull shadow and wake stay on the water while the ship rides over them */}
      <g transform={`translate(${OX} ${OY})`}>
        <polygon points={poly([[-0.4, 5.2, -0.9], [10.6, 5.2, -0.9], [13.6, 2.6, -0.9], [14, 4.4, -0.9], [10.8, 7.1, -0.9], [-0.6, 7.1, -0.9]])} fill={shade(p.water, -0.5)} opacity="0.5" filter="url(#nf-blur)" />
        {[[5.45, 9.4, 7], [6.05, 7.6, 5], [6.7, 5.4, 4]].map(([y, x1, w], i) => (
          <polyline key={i} points={poly([[-3.4 - i, y + (i + 1) * 0.55, -0.9], [x1, y, -0.9]])} stroke={shade(p.water, 0.62)} strokeWidth={w} strokeLinecap="round" strokeDasharray="70 26 34 20" fill="none">
            <animate attributeName="stroke-dashoffset" values="0;150" dur={`${[1, 1.5, 2][i]}s`} repeatCount="indefinite" />
          </polyline>
        ))}
        <polyline points={poly([[7.4, 5.75, -0.9], [10.3, 5.35, -0.9], [10.75, 5.15, -0.9], [13.4, 2.65, -0.9]])} stroke={shade(p.water, 0.72)} strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" fill="none">
          <animate attributeName="stroke-width" values="8;14;8" dur="1.5s" repeatCount="indefinite" {...swell} />
        </polyline>
      </g>

      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -8;0 0" dur="3s" repeatCount="indefinite" {...swell} />
        <g transform={`translate(${OX} ${OY})`}>
          {/* ── Far bulwarks and deck ── */}
          <Face u={U} ink={ink} fill={shade(p.hull, 0.12)} p={[[0, 0, DK], [0, 5, DK], [0, 5, RAIL], [0, 0, RAIL]]} />
          <Face u={U} ink={ink} fill={shade(p.hull, 0.2)} p={[[0, 0, DK], [10.5, 0, DK], [10.5, 0, RAIL], [0, 0, RAIL]]} />
          <Face u={U} ink={ink} fill={shade(p.hull, 0.28)} p={[[10.5, 0, DK], [13.4, 2.5, DK], [13.6, 2.5, RAIL + 0.35], [10.5, 0, RAIL]]} />
          <Face u={U} ink={ink} fill={p.deck} p={[[0, 0, DK], [10.5, 0, DK], [13.4, 2.5, DK], [10.5, 5, DK], [0, 5, DK]]} />
          <g stroke={shade(p.deck, -0.28)} strokeWidth="1.2" fill="none">{planks}</g>
          {/* Contact shadows on the deck */}
          <g fill={p.ink} opacity="0.2">
            <polygon points={poly([[0.5, 4.2, DK], [3.7, 4.2, DK], [4.0, 4.75, DK], [0.6, 4.75, DK]])} />
            <polygon points={poly([[4.4, 3.5, DK], [10.2, 3.4, DK], [10.3, 3.85, DK], [4.5, 3.95, DK]])} />
          </g>

          {/* ── Cabin ── */}
          <IsoBox x={0.5} y={0.8} z={DK} w={3.2} d={3.4} h={2.6} color={p.cabin} u={U} ink={ink} />
          <Face u={U} ink={ink} fill={p.sun} p={[[0.5, 4.2, DK], [3.7, 4.2, DK], [3.7, 4.2, DK + 0.42], [0.5, 4.2, DK + 0.42]]} />
          <Face u={U} ink={ink} fill={shade(p.sun, 0.14)} p={[[3.7, 0.8, DK], [3.7, 4.2, DK], [3.7, 4.2, DK + 0.42], [3.7, 0.8, DK + 0.42]]} />
          <Pane face="left" plane={4.2} a={0.85} z={2.0} w={0.95} h={1.0} p={p} seed={3} />
          <Pane face="left" plane={4.2} a={2.35} z={2.0} w={0.95} h={1.0} p={p} seed={5} />
          <Pane face="right" plane={3.7} a={1.15} z={2.0} w={0.9} h={1.0} p={p} seed={9} />
          {/* Door */}
          <IsoWindow face="right" plane={3.7} a={2.65} z={DK} w={1.0} h={2.05} fill={p.hull} u={U} ink={ink} />
          <IsoWindow face="right" plane={3.7} a={2.85} z={2.1} w={0.6} h={0.6} fill={p.glow} u={U} ink={ink} />
          <IsoBox x={0.25} y={0.55} z={3.6} w={3.7} d={3.9} h={0.2} color={p.hull} u={U} ink={ink} />

          {/* ── Wheelhouse: the orb at the helm ── */}
          <Face u={U} ink={ink} fill={shade(p.glow, 0.55)} p={[[0.9, 1.2, 3.8], [0.9, 3.6, 3.8], [0.9, 3.6, 6.7], [0.9, 1.2, 6.7]]} />
          <Face u={U} ink={ink} fill={shade(p.glow, 0.7)} p={[[0.9, 1.2, 3.8], [3.3, 1.2, 3.8], [3.3, 1.2, 6.7], [0.9, 1.2, 6.7]]} />
          <Face u={U} ink={ink} fill={shade(p.deck, -0.1)} p={[[0.9, 1.2, 3.8], [3.3, 1.2, 3.8], [3.3, 3.6, 3.8], [0.9, 3.6, 3.8]]} />
          <circle cx={ox} cy={oy} r="86" fill="url(#nf-halo)">
            <animate attributeName="opacity" values="0.6;1;0.6" dur="3s" repeatCount="indefinite" {...swell} />
          </circle>
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 3;0 -4;0 3" dur="2s" repeatCount="indefinite" {...swell} />
            <circle cx={ox} cy={oy} r="43" fill="url(#nf-orb)" stroke={p.ink} strokeWidth="1.8" />
            <path d={`M${ox - 27} ${oy - 17} A32 32 0 0 1 ${ox - 6} ${oy - 32}`} stroke="#FFF6EC" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.8" />
            <g fill="#FFF6EC">
              {[2, 21].map((dx) => (
                <rect key={dx} x={ox + dx - 4} y={oy - 10} width="9" height="22" rx="4.5">
                  <animate attributeName="height" values="22;22;3;22;22" keyTimes="0;0.62;0.65;0.68;1" dur={`${LOOP}s`} repeatCount="indefinite" />
                  <animate attributeName="y" values={`${oy - 10};${oy - 10};${oy};${oy - 10};${oy - 10}`} keyTimes="0;0.62;0.65;0.68;1" dur={`${LOOP}s`} repeatCount="indefinite" />
                </rect>
              ))}
            </g>
          </g>
          {/* Low wall, glass, corner posts */}
          <Face u={U} ink={ink} fill={shade(p.cabin, -0.24)} p={[[0.9, 3.6, 3.8], [3.3, 3.6, 3.8], [3.3, 3.6, 4.2], [0.9, 3.6, 4.2]]} />
          <Face u={U} ink={ink} fill={shade(p.cabin, -0.08)} p={[[3.3, 1.2, 3.8], [3.3, 3.6, 3.8], [3.3, 3.6, 4.2], [3.3, 1.2, 4.2]]} />
          <Face u={U} ink={{ strokeWidth: 0 }} fill="#FFFFFF" opacity={0.14} p={[[0.9, 3.6, 4.2], [3.3, 3.6, 4.2], [3.3, 3.6, 6.7], [0.9, 3.6, 6.7]]} />
          <Face u={U} ink={{ strokeWidth: 0 }} fill="#FFFFFF" opacity={0.4} p={[[1.35, 3.6, 4.2], [1.65, 3.6, 4.2], [1.35, 3.6, 6.7], [1.05, 3.6, 6.7]]} />
          {/* No post on the near corner: it would stand in front of the orb's face */}
          <g stroke={p.hull} strokeWidth="5" strokeLinecap="square">
            {[[0.9, 3.6], [3.3, 1.2]].map(([a, b]) => {
              const [x1, y1] = S([a, b, 4.2]);
              const [x2, y2] = S([a, b, 6.7]);
              return <line key={`${a}${b}`} x1={x1} y1={y1} x2={x2} y2={y2} />;
            })}
          </g>
          <IsoBox x={0.65} y={0.95} z={6.7} w={2.95} d={2.95} h={0.22} color={p.sun} u={U} ink={ink} />
          {/* Radar turning */}
          <line x1={rx} y1={ry} x2={rx} y2={ry - 28} stroke={p.ink} strokeWidth="3.4" />
          <g transform={`translate(${rx} ${ry - 30}) scale(1 0.5)`}>
            <g>
              <animateTransform attributeName="transform" type="rotate" values="0;360" dur="2s" repeatCount="indefinite" />
              <rect x="-27" y="-6" width="54" height="12" rx="6" fill={p.cabin} stroke={p.ink} strokeWidth="2" />
            </g>
          </g>

          {/* ── Funnel and its smoke rings ── */}
          <IsoCylinder x={4.75} y={0.95} z={DK} r={0.4} h={3.6} color={p.cabin} u={U} ink={ink} />
          <IsoCylinder x={4.75} y={0.95} z={3.3} r={0.41} h={0.6} color={p.sun} u={U} ink={ink} />
          <IsoCylinder x={4.75} y={0.95} z={4.35} r={0.44} h={0.32} color={p.hull} u={U} ink={ink} />
          {[0, 1, 2, 3].map((k) => (
            <circle key={k} cx={fx} cy={fy} r="8" fill={p.paper} stroke={p.ink} strokeWidth="1.2">
              <animate attributeName="cy" values={`${fy};${fy - 118}`} dur="3s" begin={`-${k * 0.75}s`} repeatCount="indefinite" />
              <animate attributeName="cx" values={`${fx};${fx - 58}`} dur="3s" begin={`-${k * 0.75}s`} repeatCount="indefinite" />
              <animate attributeName="r" values="7;22" dur="3s" begin={`-${k * 0.75}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.95;0.6;0" dur="3s" begin={`-${k * 0.75}s`} repeatCount="indefinite" />
            </circle>
          ))}

          {/* ── Finished stacks along the far rail ── */}
          <Stack x={8.1} y={0.3} h={0.75} p={p} tie={p.sun} />
          <Stack x={9.35} y={0.3} h={1.1} p={p} tie={p.hills} />

          {/* ── In-crate, overflowing ── */}
          <IsoBox x={4.35} y={1.75} z={DK} w={0.95} d={1.8} h={1.05} color={shade(p.deck, -0.18)} u={U} ink={ink} top={false} />
          {[0.35, 0.7].map((b) => <polyline key={b} points={poly([[4.35, 3.55, DK + b], [5.3, 3.55, DK + b], [5.3, 1.75, DK + b]])} stroke={p.ink} strokeWidth="1.2" opacity="0.5" fill="none" />)}
          {[[4.45, 1.8, 0.1, 0.0], [4.6, 2.5, 0.04, 0.12], [4.4, 2.1, 0.24, -0.1], [4.62, 1.95, 0.36, 0.14]].map(([x, y, dz, sk], i) => (
            <polygon key={i} points={poly([[x, y + sk, 2.02 + dz], [x + 0.78, y - sk, 2.02 + dz], [x + 0.8 + sk, y + 0.95, 2.02 + dz], [x + sk, y + 1.0, 2.02 + dz]])} fill={shade(p.paper, i % 2 ? -0.06 : 0)} stroke={p.ink} strokeWidth="1.3" strokeLinejoin="round" />
          ))}

          {/* ── Belt ── */}
          <IsoBox x={5.3} y={1.95} z={DK} w={4.7} d={1.4} h={0.6} color={p.hills} u={U} ink={ink} />
          <Face u={U} ink={ink} fill={shade(p.ink, 0.22)} p={[[5.3, 2.05, 1.61], [10, 2.05, 1.61], [10, 3.25, 1.61], [5.3, 3.25, 1.61]]} />
          <g stroke={shade(p.ink, 0.5)} strokeWidth="1.6">
            <animateTransform attributeName="transform" type="translate" values={`0 0;${along(0.3583)}`} dur="0.5s" repeatCount="indefinite" />
            {Array.from({ length: 13 }, (_, i) => {
              const [x1, y1] = S([5.3 + i * 0.3583, 2.05, 1.61]);
              const [x2, y2] = S([5.3 + i * 0.3583, 3.25, 1.61]);
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
            })}
          </g>
          <g fill={p.glow} stroke={p.ink} strokeWidth="1.2">
            {[5.7, 6.5, 7.3, 8.1, 8.9, 9.6].map((x) => <g key={x} transform={wall([x, 3.35, DK + 0.3])}><circle r="7" /><line x1="-5" x2="5" y1="0" y2="0"><animateTransform attributeName="transform" type="rotate" values="0;360" dur="1s" repeatCount="indefinite" /></line></g>)}
          </g>

          {/* Stamp press, straddling the belt */}
          <IsoBox x={7.4} y={1.5} z={DK} w={0.32} d={0.26} h={2.5} color={p.sun} u={U} ink={ink} />
          {[0, 1, 2, 3].map((i) => <Sheet key={i} i={i} p={p} />)}
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0;0 -40;0 -44;0 0" keyTimes="0;0.22;0.84;1" dur="1.5s" repeatCount="indefinite" />
            <IsoCylinder x={7.55} y={2.65} z={DK + 0.95} r={0.12} h={1.7} color={p.cabin} u={U} ink={ink} />
            <IsoBox x={7.1} y={2.15} z={DK + 0.68} w={0.9} d={1.0} h={0.34} color={p.glow} u={U} ink={ink} />
          </g>
          <IsoBox x={7.4} y={3.5} z={DK} w={0.32} d={0.26} h={2.5} color={p.sun} u={U} ink={ink} />
          <IsoBox x={7.25} y={1.4} z={3.5} w={0.62} d={2.46} h={0.46} color={p.sun} u={U} ink={ink} />
          <g transform={wall([7.36, 3.87, 3.74])}>
            <circle cx="16" cy="0" r="7" fill={p.glow} stroke={p.ink} strokeWidth="1.4">
              <animate attributeName="opacity" values="1;0.25;0.25;1" keyTimes="0;0.2;0.8;1" dur="1.5s" repeatCount="indefinite" />
            </circle>
          </g>
          {/* The moment: every fourth sheet gets the big yes */}
          <g transform={`translate(${hx} ${hy})`}>
            <circle r="120" fill="url(#nf-halo)" opacity="0">
              <animate attributeName="opacity" values="0;0;1;0.5;0;0" keyTimes="0;0.495;0.51;0.57;0.66;1" dur={`${LOOP}s`} repeatCount="indefinite" />
            </circle>
            {Array.from({ length: 10 }, (_, i) => {
              const a = (i / 10) * Math.PI * 2 + 0.2;
              const c = [Math.cos(a), Math.sin(a) * 0.72];
              return (
                <g key={i} opacity="0">
                  <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.495;0.505;0.6;0.68;1" dur={`${LOOP}s`} repeatCount="indefinite" />
                  <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;${c[0] * 66} ${c[1] * 66 - 18};${c[0] * 78} ${c[1] * 78 + 4};${c[0] * 78} ${c[1] * 78 + 4}`} keyTimes="0;0.495;0.58;0.68;1" dur={`${LOOP}s`} repeatCount="indefinite" />
                  <circle cx={c[0] * 40} cy={c[1] * 40} r={i % 2 ? 6 : 8} fill={[p.sun, p.glow, p.hills][i % 3]} stroke={p.ink} strokeWidth="1.2" />
                </g>
              );
            })}
          </g>

          {/* ── Bow: the last stack, mast and lamp ── */}
          <Stack x={10.2} y={1.95} w={0.95} d={1.25} h={0.62} p={p} tie={p.glow} />
          <Stack x={9.3} y={3.62} h={0.62} p={p} tie={p.sun} />
          <Stack x={9.38} y={3.68} z={DK + 0.62} w={0.82} d={0.95} h={0.5} p={p} tie={p.hills} />
          <IsoCylinder x={12.55} y={2.5} z={DK} r={0.09} h={3.5} color={p.cabin} u={U} ink={ink} />

          {/* ── Near rail: plant, crate with a mug ── */}
          <IsoCylinder x={6.0} y={4.35} z={DK} r={0.28} h={0.5} color={p.sun} u={U} ink={ink} />
          <g fill={shade(p.hills, 0.12)} stroke={p.ink} strokeWidth="1.4" strokeLinejoin="round">
            <animateTransform attributeName="transform" type="rotate" values={`-3 ${plX} ${plY};3 ${plX} ${plY};-3 ${plX} ${plY}`} dur="3s" repeatCount="indefinite" {...swell} />
            {[-58, -28, 4, 34, 62].map((a, i) => <path key={a} transform={`rotate(${a} ${plX} ${plY})`} d={`M${plX} ${plY} q-13 -${22 + (i % 2) * 8} 0 -${46 + (i % 2) * 10} q13 ${24} 0 ${46 + (i % 2) * 10}Z`} />)}
          </g>
          <IsoBox x={8.4} y={3.95} z={DK} w={0.72} d={0.7} h={0.62} color={p.deck} u={U} ink={ink} />
          <IsoCylinder x={8.78} y={4.3} z={DK + 0.62} r={0.15} h={0.32} color={p.paper} u={U} ink={ink} />
          {[0, 1].map((k) => (
            <path key={k} d={`M${cupX - 5 + k * 8} ${cupY - 2} q-7 -9 0 -18 t0 -18`} stroke={p.paper} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0">
              <animate attributeName="opacity" values="0;0.95;0" dur="2s" begin={`-${k}s`} repeatCount="indefinite" />
              <animateTransform attributeName="transform" type="translate" values="0 6;0 -10" dur="2s" begin={`-${k}s`} repeatCount="indefinite" />
            </path>
          ))}

          {/* ── Near hull ── */}
          <Face u={U} ink={ink} fill={shade(p.hull, -0.2)} p={[[0, 5, -0.9], [10.5, 5, -0.9], [10.5, 5, RAIL], [0, 5, RAIL]]} />
          <Face u={U} ink={ink} fill={shade(p.hull, 0.04)} p={[[10.5, 5, -0.9], [13.15, 2.5, -0.9], [13.6, 2.5, RAIL + 0.35], [10.5, 5, RAIL]]} />
          {/* Boot stripe and sheer line */}
          <Face u={U} ink={ink} fill={shade(p.sun, -0.1)} p={[[0, 5, -0.9], [10.5, 5, -0.9], [10.5, 5, -0.5], [0, 5, -0.5]]} />
          <Face u={U} ink={ink} fill={shade(p.sun, 0.1)} p={[[10.5, 5, -0.9], [13.15, 2.5, -0.9], [13.24, 2.5, -0.44], [10.5, 5, -0.5]]} />
          <Face u={U} ink={ink} fill={p.cabin} p={[[0, 5, RAIL - 0.16], [10.5, 5, RAIL - 0.16], [10.5, 5, RAIL + 0.04], [0, 5, RAIL + 0.04]]} />
          <Face u={U} ink={ink} fill={shade(p.cabin, 0.3)} p={[[10.5, 5, RAIL - 0.16], [13.56, 2.5, RAIL + 0.17], [13.61, 2.5, RAIL + 0.39], [10.5, 5, RAIL + 0.04]]} />
          {/* Name, portholes, tyres */}
          <g transform={wall([3.3, 5, 0.12])}>
            <text x="0" y="0" fontFamily="'Syne',system-ui,sans-serif" fontWeight="800" fontSize={nameSize} letterSpacing="1" fill={p.cabin}>{p.shipName}</text>
          </g>
          {[0.8, 1.65, 2.5, 9.8].map((x, i) => (
            <g key={x} transform={wall([x, 5, 0.45])}>
              <circle r="14" fill={p.cabin} stroke={p.ink} strokeWidth="1.5" />
              <circle r="9.5" fill={p.glow} stroke={p.ink} strokeWidth="1.2"><Flicker dur={LOOP} seed={i + 21} low={0.6} /></circle>
            </g>
          ))}
          {/* Hanging light on the bow facet: disc and bars, the house mark */}
          <g transform={`translate(${S([12.0, 3.7, 0.62])[0]} ${S([12.0, 3.7, 0.62])[1]}) matrix(${C30 * 1.0},-0.03,0,1,0,0)`}>
            <circle r="13" cy="-9" fill={p.glow} />
            <rect x="-17" y="10" width="34" height="6" rx="3" fill={p.cabin} />
            <rect x="-9" y="20" width="18" height="6" rx="3" fill={p.sun} />
          </g>

          {/* ── Festoon and mast lamp, over everything ── */}
          <path d={`M${A[0]} ${A[1]} Q${mid[0]} ${mid[1]} ${B[0]} ${B[1]}`} stroke={p.ink} strokeWidth="1.8" fill="none" />
          {Array.from({ length: 11 }, (_, i) => {
            const [x, y] = festoon((i + 0.7) / 11.4);
            return (
              <g key={i}>
                <circle cx={x} cy={y + 9} r="17" fill="url(#nf-halo)"><Flicker dur={3} seed={i * 3} low={0.35} /></circle>
                <circle cx={x} cy={y + 9} r="6" fill={i % 3 === 1 ? p.sun : i % 3 === 2 ? p.paper : p.glow} stroke={p.ink} strokeWidth="1.3" />
              </g>
            );
          })}
          <circle cx={mx} cy={my - 8} r="42" fill="url(#nf-halo)">
            <animate attributeName="r" values="34;50;34" dur="2s" repeatCount="indefinite" {...swell} />
          </circle>
          <circle cx={mx} cy={my - 8} r="11" fill={p.glow} stroke={p.ink} strokeWidth="1.7" />

          {/* Loose papers arriving from the office shore */}
          {[['M-330 -150 C-150 -330 60 -250 92 20', 0.2], ['M-380 -40 C-250 -300 20 -330 100 24', 1.2], ['M-250 -240 C-80 -340 130 -200 84 18', 2.2]].map(([d, b], i) => <Stray key={i} d={String(d)} begin={Number(b)} p={p} />)}
        </g>
      </g>
    </svg>
  );
}
