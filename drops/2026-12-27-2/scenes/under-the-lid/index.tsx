import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text, toggle } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, IsoWindow, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Under the Lid',
  description:
    'Landing-page hero for a restaurant opening: a whole dining room served on a plate, framed by the lid that has just come off. Guests arrive on the carpet, a waiter crosses, the kitchen works, and once per loop the pass bell rings and confetti goes up.',
  tags: ['restaurant', 'grand opening', 'isometric', 'diorama', 'landing page', 'animated svg'],
};

// Every SMIL duration divides this loop (8, 4, 2, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 8 };

export const schema = z.object({
  sign: text('Sign in the lid').default('BIG SPOON'),
  backTop: color('Backdrop top').default('#FFD9EA'),
  backBottom: color('Backdrop bottom').default('#CFC4FF'),
  cloth: color('Tablecloth').default('#BDB0FF'),
  lid: color('Lid').default('#C6BBFF'),
  lining: color('Lid lining').default('#FF6BAE'),
  plate: color('Plate').default('#FFF9FC'),
  trim: color('Plate trim').default('#4FD1C5'),
  wall: color('Walls').default('#FFE1EE'),
  panel: color('Wall panelling').default('#8A7BFF'),
  tile1: color('Floor tile 1').default('#FFF6FB'),
  tile2: color('Floor tile 2').default('#FF9CC8'),
  seat: color('Booths and carpet').default('#F0438F'),
  linen: color('Table linen').default('#FFFFFF'),
  glow: color('Lamp light').default('#FFE28A'),
  confetti: toggle('Confetti on the bell').default(true),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'opening-night': { backTop: '#1B0D33', backBottom: '#4A2470', cloth: '#35195A', lid: '#8E7BE8', lining: '#B8286F', plate: '#EADFF7', wall: '#C99BC9', panel: '#4B34A8', tile1: '#EBD8EE', tile2: '#C2568F', seat: '#D92C7D', glow: '#FFD36B' },
  brunch: { sign: 'PIP & PITH', backTop: '#FFF3C9', backBottom: '#FFD98C', cloth: '#FFB84D', lid: '#FFE0A3', lining: '#FF8A1F', plate: '#FFFDF4', trim: '#2BB24C', wall: '#FFF6DC', panel: '#2BB24C', tile1: '#FFFDF4', tile2: '#FFC75A', seat: '#FF6A1F', glow: '#FFF1A8' },
  diner: { sign: 'LUCILLE\'S', backTop: '#FFE8E0', backBottom: '#F2A58C', cloth: '#C81E3E', lid: '#F5D3C0', lining: '#E3173E', plate: '#FFF6F0', trim: '#F7B32B', wall: '#FFEFE6', panel: '#8E1730', tile1: '#FFF8F2', tile2: '#2F1418', seat: '#D3122F', glow: '#FFD98A' },
  matcha: { sign: 'KETTLE', backTop: '#EEF1E6', backBottom: '#C9D8A6', cloth: '#93AE62', lid: '#DCE3CC', lining: '#6A8D3A', plate: '#FBFCF5', trim: '#E85D3F', wall: '#F4F2DF', panel: '#3F5A2A', tile1: '#FBFCF5', tile2: '#BBCD8E', seat: '#C9752E', glow: '#FFE9A0' },
};

type P = z.infer<typeof schema>;

const U = 34;
const LOOP = scene.loop;
const OX = 600;
const OY = 452;
const INK = 'rgba(52,22,70,0.62)';
const line = { stroke: INK, strokeWidth: 1.3, strokeLinejoin: 'round' as const };
const ink = { stroke: INK };
const C30 = Math.cos(Math.PI / 6);
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const spline3 = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;
const quad = (x: number, y: number, w: number, d: number, z = 0.01) => poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]]);
const f1 = (n: number) => Math.round(n * 10) / 10;
/** The bell rings here, as a fraction of the loop. */
const DING = 0.53;

const SKIN = ['#8A5237', '#F2C09B', '#C98A62', '#FBD9BF', '#6B3F2C'];
const HAIR = ['#2E1737', '#6B3A1E', '#E8B04A', '#3A1F4A', '#C8502E'];

/** A small figure standing (or sitting) on a world point. */
function Person({ x, y, z = 0, top, i, hat, seated, apron, children }: { x: number; y: number; z?: number; top: string; i: number; hat?: boolean; seated?: boolean; apron?: string; children?: ReactNode }) {
  const [cx, cy] = S([x, y, z]);
  const h = seated ? 25 : 40;
  const skin = SKIN[i % SKIN.length];
  const hair = HAIR[(i * 3 + 1) % HAIR.length];
  const hy = cy - h - 9;
  return (
    <g>
      {!seated && <ellipse cx={cx} cy={cy + 1} rx="13" ry="6" fill="#34164A" opacity="0.25" />}
      {!seated && <path d={`M${cx - 6} ${cy - 14}V${cy - 1}H${cx - 1}V${cy - 14}M${cx + 1} ${cy - 14}V${cy + 1}H${cx + 6}V${cy - 14}`} fill="#3A1F4A" />}
      <path d={`M${cx - 10} ${cy - (seated ? 0 : 11)}C${cx - 12} ${cy - h * 0.7} ${cx - 9} ${cy - h} ${cx} ${cy - h}S${cx + 12} ${cy - h * 0.7} ${cx + 10} ${cy - (seated ? 0 : 11)}Q${cx} ${cy - (seated ? -4 : 7)} ${cx - 10} ${cy - (seated ? 0 : 11)}Z`} fill={top} {...line} />
      {apron && <path d={`M${cx - 5} ${cy - h + 8}H${cx + 7}L${cx + 9} ${cy - 11}Q${cx} ${cy - 8} ${cx - 7} ${cy - 11}Z`} fill={apron} />}
      <circle cx={cx} cy={hy} r="8.4" fill={skin} {...line} />
      {hat ? (
        <path d={`M${cx - 7.5} ${hy - 4}V${hy - 12}C${cx - 15} ${hy - 15} ${cx - 11} ${hy - 25} ${cx - 4} ${hy - 23}C${cx - 2} ${hy - 29} ${cx + 6} ${hy - 29} ${cx + 7} ${hy - 22}C${cx + 14} ${hy - 22} ${cx + 14} ${hy - 13} ${cx + 7.5} ${hy - 12}V${hy - 4}Z`} fill="#FFFFFF" {...line} />
      ) : (
        <path d={i % 2 ? `M${cx - 9} ${hy + 3}C${cx - 13} ${hy - 12} ${cx + 11} ${hy - 15} ${cx + 9} ${hy - 1}C${cx + 4} ${hy - 6} ${cx - 3} ${hy - 6} ${cx - 5} ${hy - 1}Z` : `M${cx - 9} ${hy + 9}C${cx - 15} ${hy - 10} ${cx - 5} ${hy - 13} ${cx + 2} ${hy - 11}C${cx + 10} ${hy - 11} ${cx + 11} ${hy - 4} ${cx + 9} ${hy - 1}C${cx + 3} ${hy - 6} ${cx - 3} ${hy - 4} ${cx - 4} ${hy + 8}Z`} fill={hair} {...line} />
      )}
      {children}
    </g>
  );
}

function Table({ x, y, p, r = 0.78, seed, dish }: { x: number; y: number; p: P; r?: number; seed: number; dish: 'jelly' | 'cloche' | 'bowls' }) {
  const [gx, gy] = S([x, y, 0]);
  const [cx, cy] = S([x, y, 0.95]);
  const rx = r * U * 1.2247;
  const ry = r * U * 0.7071;
  const n = 7;
  // Linen: a drape with a scalloped hem.
  let hem = `M${cx - rx} ${cy}V${cy + 15}`;
  for (let i = 0; i < n; i++) {
    const a = Math.PI - ((i + 1) / n) * Math.PI;
    const b = Math.PI - ((i + 0.5) / n) * Math.PI;
    hem += `Q${f1(cx + Math.cos(b) * rx * 1.08)} ${f1(cy + 25 + Math.sin(b) * ry)} ${f1(cx + Math.cos(a) * rx)} ${f1(cy + 15 + Math.sin(a) * ry)}`;
  }
  return (
    <g>
      <ellipse cx={gx - 6} cy={gy + 5} rx={rx * 1.05} ry={ry * 1.05} fill="#34164A" opacity="0.22" />
      <IsoCylinder x={x} y={y} r={0.3} h={0.06} color={p.panel} u={U} ink={ink} />
      <IsoCylinder x={x} y={y} r={0.07} h={0.95} color={p.panel} u={U} ink={ink} />
      <path d={`${hem}V${cy}Z`} fill={shade(p.linen, -0.13)} {...line} />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={p.linen} {...line} />
      <ellipse cx={cx} cy={cy} rx={rx * 0.9} ry={ry * 0.86} fill={p.glow} opacity="0.3">
        <Flicker dur={LOOP} seed={seed} low={0.6} />
      </ellipse>
      {/* Places */}
      <ellipse cx={cx - 13} cy={cy + 5} rx="8" ry="4.4" fill="#FFFFFF" {...line} strokeWidth="1" />
      <ellipse cx={cx + 14} cy={cy - 3} rx="8" ry="4.4" fill="#FFFFFF" {...line} strokeWidth="1" />
      {dish === 'jelly' && (
        <g>
          <animateTransform attributeName="transform" type="skewX" values="0;5;-4;3;0" dur="2s" begin={`-${seed % 2}s`} repeatCount="indefinite" additive="sum" />
          <g transform="translate(0 0)">
            <path d={`M${cx - 12} ${cy + 1}C${cx - 13} ${cy - 9} ${cx - 8} ${cy - 10} ${cx - 7} ${cy - 13}C${cx - 6} ${cy - 21} ${cx + 6} ${cy - 21} ${cx + 7} ${cy - 13}C${cx + 8} ${cy - 10} ${cx + 13} ${cy - 9} ${cx + 12} ${cy + 1}Q${cx} ${cy + 7} ${cx - 12} ${cy + 1}Z`} fill="#FF3D93" {...line} />
            <path d={`M${cx - 6} ${cy - 1}V${cy - 8}M${cx} ${cy + 1}V${cy - 7}M${cx + 6} ${cy - 1}V${cy - 8}`} stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx={cx} cy={cy - 22} r="3.6" fill="#D9143A" {...line} strokeWidth="1" />
          </g>
        </g>
      )}
      {dish === 'cloche' && (
        <g>
          <path d={`M${cx - 14} ${cy - 1}C${cx - 14} ${cy - 20} ${cx + 14} ${cy - 20} ${cx + 14} ${cy - 1}Q${cx} ${cy + 6} ${cx - 14} ${cy - 1}Z`} fill={p.lid} {...line} />
          <path d={`M${cx - 9} ${cy - 4}C${cx - 9} ${cy - 11} ${cx - 5} ${cy - 13} ${cx - 2} ${cy - 14}`} fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx={cx} cy={cy - 18} r="3" fill={p.trim} {...line} strokeWidth="1" />
        </g>
      )}
      {dish === 'bowls' && (
        <g>
          <path d={`M${cx - 9} ${cy - 6}C${cx - 8} ${cy + 3} ${cx + 8} ${cy + 3} ${cx + 9} ${cy - 6}Z`} fill={p.trim} {...line} />
          <ellipse cx={cx} cy={cy - 6} rx="9" ry="3.6" fill="#FFD07A" {...line} strokeWidth="1" />
          {[0, 1].map((k) => (
            <path key={k} d={`M${cx - 3 + k * 6} ${cy - 10}q-4 -5 0 -10t0 -9`} fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0">
              <animate attributeName="opacity" values="0;0.9;0" dur="2s" begin={`-${k}s`} repeatCount="indefinite" />
              <animateTransform attributeName="transform" type="translate" values="0 4;0 -8" dur="2s" begin={`-${k}s`} repeatCount="indefinite" />
            </path>
          ))}
        </g>
      )}
      {/* Candle */}
      <rect x={cx - 24} y={cy - 9} width="5" height="9" rx="1.5" fill="#FFFFFF" {...line} strokeWidth="1" />
      <circle cx={cx - 21.5} cy={cy - 14} r="11" fill={p.glow} opacity="0.45" filter="url(#ul-glow)">
        <Flicker dur={LOOP} seed={seed + 40} low={0.5} />
      </circle>
      <path d={`M${cx - 21.5} ${cy - 19}q4 5 0 9q-4 -4 0 -9Z`} fill="#FF9A2E" />
    </g>
  );
}

const Stool = ({ x, y, p }: { x: number; y: number; p: P }) => (
  <g>
    <IsoCylinder x={x} y={y} r={0.07} h={0.42} color={p.panel} u={U} ink={ink} />
    <IsoCylinder x={x} y={y} z={0.42} r={0.32} h={0.13} color={p.seat} u={U} ink={ink} />
  </g>
);

function Plant({ x, y, p, s = 1 }: { x: number; y: number; p: P; s?: number }) {
  const [cx, cy] = S([x, y, 0.55 * s]);
  return (
    <g>
      <IsoCylinder x={x} y={y} r={0.33 * s} h={0.55 * s} color={p.trim} u={U} ink={ink} />
      <g>
        <animateTransform attributeName="transform" type="rotate" values={`-1.5 ${cx} ${cy};1.5 ${cx} ${cy};-1.5 ${cx} ${cy}`} dur="4s" repeatCount="indefinite" {...spline3} />
        {[-58, -30, 0, 28, 56].map((a, i) => (
          <path key={a} transform={`translate(${cx} ${cy}) rotate(${a}) scale(${s})`} d={`M0 2C-11 -16 -8 -${36 + (i % 2) * 9} 0 -${50 + (i % 2) * 8}C8 -${36 + (i % 2) * 9} 11 -16 0 2Z`} fill={shade('#2FA37A', i % 2 ? 0.12 : -0.14)} {...line} />
        ))}
      </g>
    </g>
  );
}

/** Giant cutlery on the cloth, so the plate reads as a plate. */
function Cutlery({ p }: { p: P }) {
  const steel = shade(p.lid, 0.45);
  return (
    <g>
      <g transform="translate(94 640) rotate(16)">
        <path d="M-9 -20C-7 60 -10 130 -13 196C-13 218 13 218 13 196C10 130 7 60 9 -20Z" transform="translate(12 14)" fill="#34164A" opacity="0.2" />
        <path d="M-9 -20C-7 60 -10 130 -13 196C-13 218 13 218 13 196C10 130 7 60 9 -20C34 -34 36 -70 34 -150C33 -160 24 -160 24 -150L21 -84C20 -76 13 -76 13 -84L11 -152C10 -162 1 -162 0 -152L-3 -84C-4 -76 -11 -76 -12 -84L-14 -152C-15 -161 -24 -161 -24 -151L-26 -84C-30 -60 -28 -30 -9 -20Z" fill={steel} {...line} strokeWidth="1.8" />
        <path d="M-5 0C-4 60 -7 130 -8 190" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" fill="none" />
      </g>
      <g transform="translate(1112 640) rotate(-16)">
        <path d="M-9 -30C-7 60 -10 130 -13 196C-13 218 13 218 13 196C10 130 7 60 9 -30Z" transform="translate(12 14)" fill="#34164A" opacity="0.2" />
        <path d="M-9 -30C-7 60 -10 130 -13 196C-13 218 13 218 13 196C10 130 7 60 9 -30C36 -46 46 -82 42 -114C38 -150 20 -168 0 -168S-38 -150 -42 -114C-46 -82 -36 -46 -9 -30Z" fill={steel} {...line} strokeWidth="1.8" />
        <path d="M-32 -108C-30 -138 -16 -154 0 -154S30 -138 32 -108C34 -78 20 -52 0 -52S-34 -78 -32 -108Z" fill={shade(steel, -0.14)} />
        <path d="M-24 -104C-22 -128 -14 -140 -4 -144C-14 -124 -16 -100 -12 -74C-20 -80 -26 -90 -24 -104Z" fill="#FFFFFF" opacity="0.85" />
        <path d="M-5 0C-4 60 -7 130 -8 190" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" fill="none" />
      </g>
    </g>
  );
}

/** The lid, tipped right back behind the room, lining toward us, with the sign hung inside. */
function OpenLid({ p }: { p: P }) {
  const size = Math.min(118, 600 / (Math.max(3, p.sign.length) * 0.47));
  const bulbs = (x0: number, y0: number, x1: number, y1: number, sag: number, n: number, k: number) => {
    const at = (t: number): [number, number] => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)];
    return (
      <g>
        <path d={`M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag * 2} ${x1} ${y1}`} fill="none" stroke="#3A1F4A" strokeWidth="2" opacity="0.75" />
        {Array.from({ length: n }, (_, i) => {
          const [x, y] = at((i + 0.5) / n);
          return (
            <g key={i}>
              <circle cx={x} cy={y + 8} r="13" fill={p.glow} opacity="0.4" filter="url(#ul-glow)" />
              <circle cx={x} cy={y + 8} r="6" fill={(i + k) % 3 === 2 ? '#FFFFFF' : p.glow}>
                <animate attributeName="opacity" values={(i + k) % 2 ? '1;0.45;1' : '0.45;1;0.45'} dur="2s" repeatCount="indefinite" />
              </circle>
            </g>
          );
        })}
      </g>
    );
  };
  return (
    <g>
      {/* Rocks when the bell rings. */}
      <animateTransform attributeName="transform" type="rotate" values="0 600 620;0.7 600 620;0 600 620;-2.6 600 620;1.6 600 620;-0.7 600 620;0 600 620" keyTimes={`0;0.25;${DING};${DING + 0.035};${DING + 0.075};${DING + 0.12};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
      <g transform="rotate(5 600 380)">
        {/* Outside of the dome, seen past the rim */}
        <path d="M586 62h28l7 26h-42Z" fill={shade(p.lid, -0.35)} {...line} />
        <circle cx="600" cy="44" r="24" fill={p.trim} {...line} strokeWidth="1.8" />
        <ellipse cx="592" cy="35" rx="7" ry="5" fill="#FFFFFF" opacity="0.9" />
        <ellipse cx="600" cy="374" rx="468" ry="300" fill="url(#ul-dome)" {...line} strokeWidth="1.8" />
        <path d="M186 251C225 202 300 148 430 111" fill="none" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" opacity="0.85" />
        {/* Inside */}
        <ellipse cx="600" cy="394" rx="462" ry="286" fill={shade(p.lid, 0.45)} {...line} strokeWidth="1.8" />
        <ellipse cx="600" cy="398" rx="438" ry="268" fill="url(#ul-lining)" {...line} />
        <clipPath id="ul-in">
          <ellipse cx="600" cy="398" rx="438" ry="268" />
        </clipPath>
        <g clipPath="url(#ul-in)">
          {/* Light fanning up the lining from the room */}
          {Array.from({ length: 11 }, (_, i) => {
            const a = Math.PI + ((i + 0.5) / 11) * Math.PI;
            const L = 620;
            return <polygon key={i} points={`600,500 ${f1(600 + Math.cos(a - 0.07) * L)},${f1(500 + Math.sin(a - 0.07) * L)} ${f1(600 + Math.cos(a + 0.07) * L)},${f1(500 + Math.sin(a + 0.07) * L)}`} fill="#FFFFFF" opacity="0.13" />;
          })}
          <ellipse cx="600" cy="500" rx="420" ry="200" fill={p.glow} opacity="0.35" filter="url(#ul-soft)" />
          <path d="M196 330C230 220 330 160 440 142C340 190 270 260 250 360Z" fill="#FFFFFF" opacity="0.22" />
        </g>
        <path d="M164 326C196 244 290 178 400 148" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" />
      </g>
      {/* Sign: stacked offset for depth, then lit letters */}
      <g textAnchor="middle" fontFamily="'Anton','Bebas Neue',Impact,sans-serif" fontSize={size} letterSpacing="2">
        <text x="605" y={256} fill={shade(p.lining, -0.55)}>{p.sign}</text>
        <text x="600" y={250} fill={p.glow} filter="url(#ul-glow)" opacity="0.8">
          {p.sign}
          <animate attributeName="opacity" values="0.8;0.45;0.8" dur="4s" repeatCount="indefinite" />
        </text>
        <text x="600" y={250} fill="#FFFDF4">
          {p.sign}
          <animate attributeName="opacity" values="1;1;0.5;1;0.6;1;1" keyTimes="0;0.8;0.81;0.825;0.835;0.85;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </text>
      </g>
      {bulbs(214, 262, 600, 280, 24, 8, 0)}
      {bulbs(600, 280, 992, 278, 24, 8, 1)}
    </g>
  );
}

export default function UnderTheLid(p: P) {
  const wallH = 3;
  const [bellX, bellY] = S([6.9, 1.12, 1.27]);

  // Everything that stands on the floor, sorted back to front.
  const items: { d: number; el: ReactNode }[] = [];
  const add = (x: number, y: number, el: ReactNode, bias = 0) => items.push({ d: x + y + bias, el: <g key={items.length}>{el}</g> });

  // Banquette along the left wall, with guests on it.
  for (const [i, y0] of [1.7, 4.4, 7.1].entries()) {
    add(0.6, y0, (
      <g>
        <IsoBox x={0.32} y={y0} w={0.95} d={2.35} h={0.5} color={p.seat} u={U} ink={ink} />
        <IsoBox x={0.32} y={y0} z={0.5} w={0.32} d={2.35} h={0.85} color={shade(p.seat, 0.08)} u={U} ink={ink} />
        {[0.58, 1.17, 1.76].map((k) => (
          <polyline key={k} points={poly([[0.64, y0 + k, 0.55], [0.64, y0 + k, 1.32]])} stroke={shade(p.seat, -0.4)} strokeWidth="1.2" fill="none" />
        ))}
      </g>
    ), -0.6);
    add(0.95, y0 + 0.7, <Person x={0.95} y={y0 + 0.7} z={0.5} seated top={[p.trim, '#FFC94D', '#FFFFFF'][i]} i={i} />);
    if (i !== 1) add(0.95, y0 + 1.7, <Person x={0.95} y={y0 + 1.7} z={0.5} seated top={[p.panel, '#FFFFFF', '#FF9A5C'][i]} i={i + 3} />);
    add(2.25, y0 + 1.2, <Table x={2.25} y={y0 + 1.2} p={p} seed={i + 2} r={0.72} dish={(['jelly', 'bowls', 'cloche'] as const)[i]} />);
  }
  // Two tables in the middle of the room.
  add(5.1, 3.6, <Stool x={5.1} y={3.6} p={p} />, -0.1);
  add(5.1, 3.6, <Person x={5.1} y={3.6} z={0.55} seated top="#FFC94D" i={7} />);
  add(5.1, 4.75, <Table x={5.1} y={4.75} p={p} seed={9} dish="cloche" />);
  add(6.2, 5.0, <Stool x={6.25} y={4.75} p={p} />, 0.2);
  add(6.2, 5.0, <Person x={6.25} y={4.75} z={0.55} seated top={p.trim} i={5} />, 0.25);
  add(4.9, 7.5, <Stool x={4.9} y={7.35} p={p} />, -0.1);
  add(4.9, 7.5, <Person x={4.9} y={7.35} z={0.55} seated top={p.panel} i={8} />);
  add(4.9, 8.55, <Table x={4.9} y={8.55} p={p} seed={12} dish="jelly" />);
  add(6.05, 8.6, <Stool x={6.05} y={8.6} p={p} />, 0.1);
  add(6.05, 8.6, <Person x={6.05} y={8.6} z={0.55} seated top="#FF9A5C" i={11} />, 0.15);
  add(9.35, 0.95, <Plant x={9.35} y={0.95} p={p} s={1.1} />);
  add(7.3, 9.45, <Plant x={7.3} y={9.45} p={p} s={0.85} />);
  add(0.9, 9.6, <Plant x={0.85} y={9.72} p={p} s={0.8} />);

  // Waiter: pass → table → pass, tray held high.
  const [w0x, w0y] = S([7.6, 2.1, 0]);
  const [w1x, w1y] = S([6.9, 6.3, 0]);
  const go = `0 0;0 0;${f1(w1x - w0x)} ${f1(w1y - w0y)};${f1(w1x - w0x)} ${f1(w1y - w0y)};0 0;0 0`;
  add(7.4, 4.4, (
    <g>
      <animateTransform attributeName="transform" type="translate" values={go} keyTimes="0;0.06;0.32;0.44;0.7;1" calcMode="spline" keySplines="0 0 1 1;0.4 0 0.3 1;0 0 1 1;0.4 0 0.3 1;0 0 1 1" dur={`${LOOP}s`} repeatCount="indefinite" />
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -2.6;0 0" dur="0.5s" repeatCount="indefinite" />
        <Person x={7.6} y={2.1} top="#FFFFFF" apron="#3A1F4A" i={2}>
          <path d={`M${w0x + 8} ${w0y - 32}q9 -4 10 -18`} fill="none" stroke="#C98A62" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx={w0x + 18} cy={w0y - 53} rx="16" ry="5" fill={shade(p.lid, 0.3)} {...line} />
          <path d={`M${w0x + 7} ${w0y - 55}c0 -15 22 -15 22 0Z`} fill={p.lid} {...line} />
          <circle cx={w0x + 18} cy={w0y - 68} r="2.6" fill={p.trim} />
        </Person>
      </g>
    </g>
  ));

  // Host at the stand by the door.
  add(8.75, 5.5, <Person x={8.6} y={5.55} top="#3A1F4A" i={1} />);
  add(9.1, 6.1, (
    <g>
      <IsoBox x={8.75} y={6.0} w={0.75} d={0.5} h={1.05} color={p.panel} u={U} ink={ink} />
      <IsoBox x={8.68} y={5.94} z={1.05} w={0.9} d={0.62} h={0.1} color={shade(p.panel, 0.25)} u={U} ink={ink} />
      <polygon points={poly([[8.85, 6.05, 1.16], [9.4, 6.05, 1.16], [9.4, 6.45, 1.16], [8.85, 6.45, 1.16]])} fill="#FFFFFF" {...line} strokeWidth="1" />
    </g>
  ));

  // Guests arriving: the queue moves up two places per loop. Two guests alternate,
  // so after two steps the line is back where it started.
  const [qx, qy] = S([-1.15, 0, 0]);
  const seen = (place: number) => (place >= 0 && place <= 3 ? 1 : 0);
  for (let i = 0; i < 6; i++) {
    const x = 7.9 + i * 1.15;
    const o = [seen(i), seen(i - 1), seen(i - 2)];
    add(x, 7.75, (
      <g>
        <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;${f1(qx)} ${f1(qy)};${f1(qx)} ${f1(qy)};${f1(qx * 2)} ${f1(qy * 2)}`} keyTimes="0;0.22;0.46;0.74;1" calcMode="spline" keySplines="0 0 1 1;0.4 0 0.3 1;0 0 1 1;0.4 0 0.3 1" dur={`${LOOP}s`} repeatCount="indefinite" />
        <g opacity={o[0]}>
          <animate attributeName="opacity" values={`${o[0]};${o[0]};${o[1]};${o[1]};${o[2]}`} keyTimes="0;0.26;0.42;0.78;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <Person x={x} y={7.75} top={i % 2 ? p.trim : '#FFC94D'} i={i % 2 ? 9 : 6} />
        </g>
      </g>
    ));
  }

  items.sort((a, b) => a.d - b.d);

  const carpet = (z: number) => poly([[6.9, 7.1, z], [13, 7.1, z], [13, 8.4, z], [6.9, 8.4, z]]);

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="ul-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.backTop} />
          <stop offset="1" stopColor={p.backBottom} />
        </linearGradient>
        <linearGradient id="ul-cloth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(p.cloth, 0.12)} />
          <stop offset="1" stopColor={shade(p.cloth, -0.12)} />
        </linearGradient>
        <linearGradient id="ul-dome" x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0" stopColor={shade(p.lid, -0.2)} />
          <stop offset="0.25" stopColor={shade(p.lid, 0.5)} />
          <stop offset="0.6" stopColor={p.lid} />
          <stop offset="1" stopColor={shade(p.lid, -0.42)} />
        </linearGradient>
        <radialGradient id="ul-lining" cx="0.5" cy="0.8" r="0.85">
          <stop offset="0" stopColor={shade(p.lining, 0.35)} />
          <stop offset="0.5" stopColor={p.lining} />
          <stop offset="1" stopColor={shade(p.lining, -0.3)} />
        </radialGradient>
        <radialGradient id="ul-plate" cx="0.4" cy="0.3" r="0.8">
          <stop offset="0" stopColor={shade(p.plate, 0.5)} />
          <stop offset="0.7" stopColor={p.plate} />
          <stop offset="1" stopColor={shade(p.plate, -0.12)} />
        </radialGradient>
        <linearGradient id="ul-pass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(p.glow, -0.12)} />
          <stop offset="1" stopColor={shade(p.glow, 0.55)} />
        </linearGradient>
        <pattern id="ul-check" width="72" height="42" patternUnits="userSpaceOnUse">
          <path d="M36 0L72 21L36 42L0 21Z" fill="#FFFFFF" opacity="0.2" />
        </pattern>
        <filter id="ul-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <filter id="ul-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
        <clipPath id="ul-hatch">
          <polygon points={poly([[3.1, 0.3, 1.2], [7.7, 0.3, 1.2], [7.7, 0.3, 2.55], [3.1, 0.3, 2.55]])} />
        </clipPath>
      </defs>

      {/* ── Wall and tablecloth ── */}
      <rect width="1200" height="900" fill="url(#ul-back)" />
      {Array.from({ length: 13 }, (_, i) => (
        <rect key={i} x={i * 100 - 25} y="0" width="50" height="560" fill="#FFFFFF" opacity="0.12" />
      ))}
      <path d="M0 520C300 478 900 478 1200 520V900H0Z" fill="url(#ul-cloth)" />
      <path d="M0 520C300 478 900 478 1200 520V900H0Z" fill="url(#ul-check)" />
      <ellipse cx="600" cy="690" rx="560" ry="230" fill="#34164A" opacity="0.28" filter="url(#ul-soft)" />
      <Cutlery p={p} />
      <OpenLid p={p} />

      {/* ── Plate ── */}
      <ellipse cx="600" cy="652" rx="478" ry="238" fill={shade(p.plate, -0.3)} {...line} strokeWidth="1.8" />
      <ellipse cx="600" cy="636" rx="478" ry="236" fill="url(#ul-plate)" {...line} strokeWidth="1.8" />
      <ellipse cx="600" cy="637" rx="456" ry="222" fill="none" stroke={p.trim} strokeWidth="9" />
      <ellipse cx="600" cy="640" rx="396" ry="190" fill={shade(p.plate, -0.05)} stroke={shade(p.plate, -0.2)} strokeWidth="1.6" />

      <g transform={`translate(${OX} ${OY - 24}) scale(1.17)`}>
        {/* ── Floor ── */}
        <polygon points={quad(-0.2, 0.5, 10.6, 10.4, -0.28)} fill="#34164A" opacity="0.3" filter="url(#ul-glow)" />
        <IsoBox x={0} y={0} z={-0.3} w={10} d={10} h={0.3} color={shade(p.panel, 0.1)} u={U} ink={ink} />
        {Array.from({ length: 100 }, (_, i) => {
          const x = i % 10, y = Math.floor(i / 10);
          return <polygon key={i} points={quad(x, y, 1, 1, 0.005)} fill={(x + y) % 2 ? p.tile2 : p.tile1} />;
        })}
        <polygon points={quad(0, 0, 10, 10, 0.005)} fill="none" {...line} />

        {/* ── Walls ── */}
        <IsoBox x={0} y={0} w={10} d={0.3} h={wallH} color={p.wall} u={U} ink={ink} />
        <IsoBox x={0} y={0} w={0.3} d={10} h={wallH} color={p.wall} u={U} ink={ink} />
        <polygon points={poly([[0.3, 0.3, 0], [10, 0.3, 0], [10, 0.3, wallH], [0.3, 0.3, wallH]])} fill={shade(p.wall, -0.1)} {...line} />
        <polygon points={poly([[0.3, 0.3, 0], [0.3, 10, 0], [0.3, 10, wallH], [0.3, 0.3, wallH]])} fill={p.wall} {...line} />
        {Array.from({ length: 12 }, (_, i) => (
          <polygon key={i} points={poly([[0.3, 0.55 + i * 0.8, 1], [0.3, 0.95 + i * 0.8, 1], [0.3, 0.95 + i * 0.8, wallH], [0.3, 0.55 + i * 0.8, wallH]])} fill={p.tile2} opacity="0.42" />
        ))}
        <polygon points={poly([[0.3, 0.3, 0], [10, 0.3, 0], [10, 0.3, 1], [0.3, 0.3, 1]])} fill={shade(p.panel, -0.16)} {...line} />
        <polygon points={poly([[0.3, 0.3, 0], [0.3, 10, 0], [0.3, 10, 1], [0.3, 0.3, 1]])} fill={p.panel} {...line} />
        {Array.from({ length: 9 }, (_, i) => (
          <polyline key={i} points={poly([[1.2 + i, 0.3, 0.1], [1.2 + i, 0.3, 0.92]])} stroke={shade(p.panel, -0.45)} strokeWidth="1.2" />
        ))}
        {/* Frames between the booths */}
        {[[2.1, 1.75, p.trim], [4.75, 1.75, p.glow], [7.45, 1.75, p.lid]].map(([y, z, c], i) => (
          <g key={i}>
            <IsoWindow face="right" plane={0.32} a={Number(y)} z={Number(z)} w={1.5} h={0.95} fill="#3A1F4A" u={U} ink={ink} />
            <IsoWindow face="right" plane={0.33} a={Number(y) + 0.1} z={Number(z) + 0.1} w={1.3} h={0.75} fill={String(c)} u={U} ink={ink} />
            <polygon points={poly([[0.34, Number(y) + 0.35, 1.9], [0.34, Number(y) + 1.15, 1.9], [0.34, Number(y) + 0.98, 2.3], [0.34, Number(y) + 0.52, 2.3]])} fill={p.seat} />
          </g>
        ))}

        {/* ── Open kitchen: a lit hatch in the right-hand wall ── */}
        <IsoWindow face="left" plane={0.31} a={2.95} z={1.05} w={4.9} h={1.65} fill="#3A1F4A" u={U} ink={ink} />
        <polygon points={poly([[3.1, 0.3, 1.2], [7.7, 0.3, 1.2], [7.7, 0.3, 2.55], [3.1, 0.3, 2.55]])} fill="url(#ul-pass)" />
        <g clipPath="url(#ul-hatch)">
          {[3.4, 4.0, 6.6, 7.1].map((x, i) => {
            const [a, b] = S([x, 0.3, 2.3]);
            return <path key={x} d={`M${a} ${b - 14}v10m-8 0h16l-2 ${12 + (i % 2) * 4}h-12Z`} fill={shade(p.lid, -0.2)} {...line} strokeWidth="1" />;
          })}
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0;5 2;0 0" dur="1s" repeatCount="indefinite" {...spline3} />
            <Person x={4.5} y={0.1} z={0.72} top="#FFFFFF" hat i={2} />
          </g>
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0;-26 -15;-26 -15;0 0" keyTimes="0;0.3;0.7;1" dur="4s" repeatCount="indefinite" />
            <Person x={6.2} y={0.1} z={0.72} top="#FFFFFF" hat i={3} />
          </g>
          {/* Flare from the pan */}
          {[0, 1, 2].map((i) => {
            const [a, b] = S([5.15 + i * 0.16, 0.3, 1.25]);
            return (
              <path key={i} d={`M${a - 7} ${b}C${a - 9} ${b - 12} ${a - 1} ${b - 14} ${a} ${b - 27}C${a + 7} ${b - 15} ${a + 9} ${b - 10} ${a + 7} ${b}Z`} fill={i === 1 ? '#FFFFFF' : '#FF8A2E'} opacity="0.9">
                <animate attributeName="opacity" values="0.95;0.25;0.9;0.1;0.95" dur="1s" begin={`-${i * 0.3}s`} repeatCount="indefinite" />
              </path>
            );
          })}
        </g>
        {/* Heat lamps over the pass */}
        {[3.9, 5.4, 6.9].map((x, i) => {
          const [a, b] = S([x, 0.75, 2.35]);
          return (
            <g key={x}>
              <polygon points={`${a - 8},${b + 8} ${a + 8},${b + 8} ${a + 24},${b + 44} ${a - 24},${b + 44}`} fill={p.glow} opacity="0.4">
                <Flicker dur={LOOP} seed={i + 21} low={0.65} />
              </polygon>
              <path d={`M${a} ${b - 26}V${b - 4}`} stroke="#3A1F4A" strokeWidth="2" />
              <path d={`M${a - 11} ${b + 8}C${a - 10} ${b - 5} ${a + 10} ${b - 5} ${a + 11} ${b + 8}Z`} fill={p.trim} {...line} />
            </g>
          );
        })}
        {/* The pass itself */}
        <IsoBox x={2.9} y={0.32} w={5} d={0.95} h={1.05} color={shade(p.panel, 0.18)} u={U} ink={ink} />
        <IsoBox x={2.8} y={0.32} z={1.05} w={5.2} d={1.08} h={0.14} color="#FFFFFF" u={U} ink={ink} />
        {[3.4, 4.35, 5.3, 6.1].map((x, i) => {
          const [a, b] = S([x, 0.85, 1.2]);
          return (
            <g key={x}>
              <ellipse cx={a} cy={b} rx="15" ry="7" fill="#FFFFFF" {...line} strokeWidth="1" />
              {i % 2 ? <path d={`M${a - 8} ${b}c0 -9 3 -8 4 -12c1 -5 7 -5 8 0c1 4 4 3 4 12q-8 4 -16 0Z`} fill="#FF3D93" {...line} strokeWidth="1" /> : <path d={`M${a - 11} ${b}c0 -15 22 -15 22 0q-11 5 -22 0Z`} fill={p.lid} {...line} strokeWidth="1" />}
            </g>
          );
        })}
        {/* Bell */}
        <path d={`M${bellX - 9} ${bellY}c0 -13 18 -13 18 0q-9 5 -18 0Z`} fill={p.glow} {...line} />
        <circle cx={bellX} cy={bellY - 11} r="2.6" fill="#3A1F4A" />

        {/* ── Carpet, running out over the edge of the plate ── */}
        <polygon points={poly([[10, 7.1, 0.02], [13, 7.1, 0.02], [13, 8.4, 0.02], [10, 8.4, 0.02]])} transform="translate(-3 9)" fill="#34164A" opacity="0.25" />
        <polygon points={carpet(0.02)} fill={p.seat} {...line} />
        <polygon points={poly([[6.9, 7.22, 0.03], [13, 7.22, 0.03], [13, 7.34, 0.03], [6.9, 7.34, 0.03]])} fill={p.glow} opacity="0.9" />
        <polygon points={poly([[6.9, 8.16, 0.03], [13, 8.16, 0.03], [13, 8.28, 0.03], [6.9, 8.28, 0.03]])} fill={p.glow} opacity="0.9" />
        {/* Lamp light pooled on the tiles */}
        <ellipse cx={S([5, 5, 0])[0]} cy={S([5, 5, 0])[1]} rx="230" ry="120" fill={p.glow} opacity="0.16" filter="url(#ul-soft)" />

        {items.map((i) => i.el)}

        {/* Rope along the front of the carpet */}
        {[10.4, 12.7].map((x, i) => {
          const [a, b] = S([x, 8.62, 0]);
          return (
            <g key={x}>
              <ellipse cx={a} cy={b} rx="8" ry="4" fill={p.glow} {...line} />
              <path d={`M${a} ${b}V${b - 30}`} stroke={shade(p.glow, -0.25)} strokeWidth="4" />
              <circle cx={a} cy={b - 32} r="4.4" fill={p.glow} {...line} />
              {i === 1 && <path d={`M${S([10.4, 8.62, 0])[0]} ${S([10.4, 8.62, 0])[1] - 28}Q${(a + S([10.4, 8.62, 0])[0]) / 2} ${b - 26} ${a} ${b - 28}`} fill="none" stroke={shade(p.panel, -0.2)} strokeWidth="5" strokeLinecap="round" />}
            </g>
          );
        })}

        {/* ── The moment: ding! ── */}
        {[0, 0.02].map((d) => (
          <ellipse key={d} cx={bellX} cy={bellY - 8} rx="8" ry="8" fill="none" stroke="#FFFFFF" strokeWidth="4" opacity="0">
            <animate attributeName="rx" values="8;8;78;78" keyTimes={`0;${DING + d};${DING + d + 0.09};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
            <animate attributeName="ry" values="8;8;60;60" keyTimes={`0;${DING + d};${DING + d + 0.09};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${DING + d - 0.002};${DING + d};${DING + d + 0.09};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
          </ellipse>
        ))}
        {p.confetti &&
          Array.from({ length: 46 }, (_, i) => {
            const side = i % 2 ? 1 : -1;
            const x0 = side * 250, y0 = 150;
            const ax = -side * (40 + rand(i * 3.7) * 300), ay = -130 - rand(i * 5.3) * 155; // stays under the sign
            const bx = ax * 1.25 + (rand(i * 9.1) - 0.5) * 60, by = 60 + rand(i * 7.7) * 120;
            const at = DING + rand(i * 2.1) * 0.02;
            const c = [p.trim, p.glow, p.lining, '#FFFFFF', p.panel][i % 5];
            return (
              <g key={i} transform={`translate(${x0} ${y0})`}>
                <g opacity="0">
                  <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${f3(at)};${f3(at + 0.004)};0.84;0.93;1`} dur={`${LOOP}s`} repeatCount="indefinite" />
                  <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;${f1(ax)} ${f1(ay)};${f1(bx)} ${f1(by)};${f1(bx)} ${f1(by)}`} keyTimes={`0;${f3(at)};${f3(at + 0.09)};0.93;1`} calcMode="spline" keySplines="0 0 1 1;0.1 0.8 0.3 1;0.4 0 0.8 0.7;0 0 1 1" dur={`${LOOP}s`} repeatCount="indefinite" />
                  <g>
                    <animateTransform attributeName="transform" type="rotate" values={`${i * 40};${i * 40 + side * 360}`} dur={i % 3 ? '1s' : '2s'} repeatCount="indefinite" />
                    {i % 4 === 0 ? <circle r="5" fill={c} /> : <rect x="-6" y="-3.5" width="12" height="7" rx="1" fill={c} />}
                  </g>
                </g>
              </g>
            );
          })}
      </g>
    </svg>
  );
}

const f3 = (n: number) => Math.round(n * 1000) / 1000;
