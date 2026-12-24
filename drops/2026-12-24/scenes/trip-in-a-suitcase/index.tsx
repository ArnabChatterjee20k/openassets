import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text, toggle } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Trip in a Suitcase',
  description:
    'Landing-page hero for a trip planner: an open suitcase with the whole holiday packed inside. A motel, pool, palms and hire car fill the tray, and a jet flies the route across the map in the lid. Loops seamlessly.',
  tags: ['hero', 'isometric', 'travel', 'suitcase', 'motel', 'animated svg'],
};

// Every SMIL duration divides this loop (8, 4, 2, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 8 };

export const schema = z.object({
  sign: text('Motel sign').default('VACANCY'),
  stop1: text('Route: start').default('SFO'),
  stop2: text('Route: stop').default('LAX'),
  stop3: text('Route: end').default('PSP'),
  wallTop: color('Backdrop').default('#F4E9D8'),
  floor: color('Table').default('#E3C79C'),
  sun: color('Sun disc').default('#E9B44C'),
  leather: color('Suitcase').default('#D96C3D'),
  trim: color('Suitcase trim').default('#6B3A22'),
  lining: color('Map').default('#F8EBD0'),
  sand: color('Ground').default('#EBCF9F'),
  green: color('Palms and doors').default('#2C7873'),
  water: color('Pool').default('#58B5AD'),
  building: color('Motel walls').default('#FBF3E2'),
  neon: color('Neon').default('#F0763F'),
  lamp: color('Window light').default('#FFD98A'),
  night: toggle('Night').default(false),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  night: { night: true, wallTop: '#17302F', floor: '#23474A', sun: '#F4E3B5', leather: '#B9532B', trim: '#3B1E14', lining: '#D9CBA9', sand: '#A58A6A', building: '#D8CDBB', green: '#1F5F5A', water: '#3FC1B5', neon: '#FF8A50' },
  dusk: { night: true, wallTop: '#45293F', floor: '#6B3B52', sun: '#FF8E5E', leather: '#E5487A', trim: '#4A1530', lining: '#FFE1C4', sand: '#D99A7C', building: '#FFE9D6', green: '#5B3A6B', water: '#7FB8C9', neon: '#FFB066', lamp: '#FFE08A' },
  'riso-coast': { wallTop: '#F4EFE6', floor: '#F6C9DA', sun: '#FFD91A', leather: '#0078BF', trim: '#1F2A6B', lining: '#FFFBEF', sand: '#FBE5C8', building: '#FFFFFF', green: '#1F2A6B', water: '#6EC6F0', neon: '#FF48B0', lamp: '#FFF0A0', stop1: 'LHR', stop2: 'OPO', stop3: 'LIS', sign: 'HOTEL' },
  'rose-valley': { wallTop: '#F7DDD8', floor: '#E3A9A4', sun: '#F7F0E0', leather: '#8C2F4C', trim: '#4A1528', lining: '#FBEFE2', sand: '#F0CDB4', building: '#FFF8EF', green: '#4F6D58', water: '#8CC9C0', neon: '#E8506A', stop1: 'JFK', stop2: 'DFW', stop3: 'MRF', sign: 'MOTEL' },
};

type P = z.infer<typeof schema>;

const U = 42;
const LOOP = scene.loop;
const OX = 548;
const OY = 372;
const W = 11; // tray along x
const D = 8; // tray along y
const C30 = Math.cos(Math.PI / 6);
const INK = 'rgba(40,24,18,0.62)';
const ink = { stroke: INK, strokeWidth: 1.3 };
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const spline = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;
const PLANES = {
  /** Faces the viewer's left: a runs along x, b runs down. */
  left: `matrix(${C30} 0.5 0 1 0 0)`,
  /** Faces the viewer's right: a runs along -y (left to right on screen), b runs down. */
  right: `matrix(${C30} -0.5 0 1 0 0)`,
  /** Lies on the ground: a along x, b along y. */
  ground: `matrix(${C30} 0.5 ${-C30} 0.5 0 0)`,
};
function On({ plane, at, children }: { plane: keyof typeof PLANES; at: P3; children: ReactNode }) {
  const [x, y] = S(at);
  return <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) ${PLANES[plane]}`}>{children}</g>;
}
const Poly = ({ p, fill, o = 1, line = true }: { p: P3[]; fill: string; o?: number; line?: boolean }) => (
  <polygon points={poly(p)} fill={fill} opacity={o} stroke={line ? INK : 'none'} strokeWidth="1.3" strokeLinejoin="round" />
);
/** Soft cast shadow on the ground, falling toward the viewer's left. */
const Shadow = ({ x, y, w, d, l, z = 0.02 }: { x: number; y: number; w: number; d: number; l: number; z?: number }) => (
  <polygon points={poly([[x, y + d, z], [x + w, y + d, z], [x + w + l * 0.2, y + d + l, z], [x + l * 0.2, y + d + l, z]])} fill="#2a1408" opacity="0.26" filter="url(#ts-blur)" />
);
const burst = (R: number, waist = 0.26, mid = 0.66) =>
  Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8;
    const r = i % 2 ? R * waist : i % 4 === 0 ? R : R * mid;
    return `${(Math.sin(a) * r).toFixed(1)},${(-Math.cos(a) * r).toFixed(1)}`;
  }).join(' ');

function Palm({ x, y, h, p, k }: { x: number; y: number; h: number; p: P; k: number }) {
  const [gx, gy] = S([x, y, 0]);
  const H = h * U;
  const s = 0.5 + h * 0.055;
  return (
    <g>
      <ellipse cx={gx - 24} cy={gy + 13} rx="40" ry="15" fill="#2a1408" opacity="0.26" filter="url(#ts-blur)" />
      <g transform={`translate(${gx} ${gy})`}>
        <g>
          <animateTransform attributeName="transform" type="rotate" values="-1.4;1.6;-1.4" dur="4s" begin={`-${k}s`} repeatCount="indefinite" {...spline} />
          <path d={`M-5 0 Q2 ${-H * 0.5} 7 ${-H} H13 Q10 ${-H * 0.5} 6 0Z`} fill={shade(p.trim, 0.25)} stroke={INK} strokeWidth="1.2" />
          {[0.2, 0.4, 0.6, 0.8].map((t) => <path key={t} d={`M${-4 + 11 * t * t} ${-H * t} l9 -2`} stroke={INK} strokeWidth="1.3" />)}
          {[-168, -140, -105, -72, -38, -8, 20, 158].map((a, i) => (
            <path key={a} transform={`translate(10 ${-H}) rotate(${a}) scale(${s} ${Math.abs(a) > 90 ? -s : s})`} d="M0 0 Q34 -20 82 14 L70 13 L66 22 L56 12 L50 22 L41 9 L33 18 L26 6 L18 13Z" fill={shade(p.green, i % 2 ? 0.12 : -0.16)} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
          ))}
          <circle cx="6" cy={-H + 5} r="4.5" fill={p.neon} stroke={INK} />
          <circle cx="15" cy={-H + 6} r="4" fill={shade(p.neon, -0.2)} stroke={INK} />
        </g>
      </g>
    </g>
  );
}

/** Butterfly-roofed motel along the back of the tray. */
function Motel({ p }: { p: P }) {
  const [x, y, w, d, h] = [0.9, 0.7, 5.5, 2.2, 1.55];
  const Y = y + d;
  const X = x + w;
  const mid = x + w * 0.52;
  const [lo, l0, l1] = [h + 0.22, h + 0.95, h + 1.05];
  const glass = p.night ? p.lamp : shade(p.water, 0.35);
  const doors = [p.neon, p.sun, p.green];
  const unit = U;
  return (
    <g>
      <Shadow x={x} y={y} w={w} d={d} l={1} />
      <IsoBox x={x} y={y} w={w} d={d} h={h} color={p.building} u={U} ink={ink} />
      {/* Clerestory infill under the lifted wings */}
      <Poly p={[[x, Y, h], [X, Y, h], [X, Y, l1 - 0.1], [mid, Y, lo], [x, Y, l0 - 0.1]]} fill={p.night ? shade(p.lamp, -0.1) : shade(p.building, -0.42)} />
      <Poly p={[[X, y, h], [X, Y, h], [X, Y, l1 - 0.1], [X, y, l1 - 0.1]]} fill={shade(p.building, -0.2)} />
      <On plane="left" at={[x, Y, 0]}>
        {/* Breeze-block screen */}
        <rect x={0.14 * unit} y={-1.42 * unit} width={1.32 * unit} height={1.42 * unit} fill={shade(p.green, 0.1)} stroke={INK} />
        {Array.from({ length: 16 }, (_, i) => (
          <circle key={i} cx={0.14 * unit + 7 + (i % 4) * 13.8} cy={-1.42 * unit + 7.6 + Math.floor(i / 4) * 14.6} r="5.1" fill={shade(p.building, -0.1)} stroke={shade(p.green, -0.3)} strokeWidth="1" />
        ))}
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${(1.62 + i * 1.3) * unit} 0)`}>
            <rect x="0" y={-1.24 * unit} width={0.68 * unit} height={0.86 * unit} fill={glass} stroke={INK}>
              {p.night && <Flicker dur={LOOP} seed={i + 3} low={0.6} />}
            </rect>
            <path d={`M${0.34 * unit} ${-1.24 * unit} v${0.86 * unit}`} stroke={INK} strokeWidth="1.4" />
            <rect x="-2" y={-0.38 * unit} width={0.68 * unit + 4} height="3.5" fill={shade(p.building, -0.45)} />
            <rect x={0.78 * unit} y={-1.24 * unit} width={0.42 * unit} height={1.24 * unit} fill={doors[i]} stroke={INK} />
            <circle cx={1.12 * unit} cy={-0.58 * unit} r="1.6" fill={p.building} />
            <rect x={0.88 * unit} y={-1.1 * unit} width={0.2 * unit} height={0.2 * unit} fill={p.night ? p.lamp : p.building} />
          </g>
        ))}
      </On>
      <On plane="right" at={[X, Y, 0]}>
        <rect x={0.5 * unit} y={-1.24 * unit} width={1.1 * unit} height={0.86 * unit} fill={p.night ? shade(p.lamp, -0.08) : shade(glass, -0.1)} stroke={INK} />
        <path d={`M${1.05 * unit} ${-1.24 * unit} v${0.86 * unit}`} stroke={INK} strokeWidth="1.4" />
      </On>
      {/* Roof: two slabs meeting in a valley, with fascia on the near edges */}
      <Poly p={[[x - 0.35, y - 0.2, l0], [mid, y - 0.2, lo], [mid, Y + 0.45, lo], [x - 0.35, Y + 0.45, l0]]} fill={shade(p.neon, -0.08)} />
      <Poly p={[[mid, y - 0.2, lo], [X + 0.4, y - 0.2, l1], [X + 0.4, Y + 0.45, l1], [mid, Y + 0.45, lo]]} fill={shade(p.neon, 0.16)} />
      {[0.35, 1.05, 1.75, 2.45].map((q) => (
        <polyline key={q} points={poly([[x - 0.35, y - 0.2 + q, l0 + 0.01], [mid, y - 0.2 + q, lo + 0.01], [X + 0.4, y - 0.2 + q, l1 + 0.01]])} fill="none" stroke={shade(p.neon, -0.35)} strokeWidth="1" opacity="0.55" />
      ))}
      <Poly p={[[x - 0.35, Y + 0.45, l0], [mid, Y + 0.45, lo], [X + 0.4, Y + 0.45, l1], [X + 0.4, Y + 0.45, l1 - 0.17], [mid, Y + 0.45, lo - 0.17], [x - 0.35, Y + 0.45, l0 - 0.17]]} fill={shade(p.neon, -0.38)} />
      <Poly p={[[X + 0.4, y - 0.2, l1], [X + 0.4, Y + 0.45, l1], [X + 0.4, Y + 0.45, l1 - 0.17], [X + 0.4, y - 0.2, l1 - 0.17]]} fill={shade(p.neon, -0.2)} />
      {/* Paved walk along the rooms */}
      {p.night && <polygon points={poly([[x + 1.5, Y, 0.03], [X, Y, 0.03], [X + 0.3, Y + 0.95, 0.03], [x + 1.3, Y + 0.95, 0.03]])} fill={p.lamp} opacity="0.4" filter="url(#ts-blur)" />}
    </g>
  );
}

function Sign({ p }: { p: P }) {
  const [x, y] = [7.45, 2.35];
  const w = 4.1 * U;
  const h = 1.15 * U;
  const flash = { keyTimes: '0;0.53;0.54;0.55;0.565;0.58;0.6;1', dur: `${LOOP}s`, repeatCount: 'indefinite' };
  const [bx, by] = S([x + 0.55, y, 5.35]);
  const size = Math.min(30, 136 / (Math.max(4, p.sign.length) * 1.02));
  return (
    <g>
      <ellipse cx={S([x + 0.6, y, 0])[0] - 22} cy={S([x + 0.6, y, 0])[1] + 12} rx="46" ry="15" fill="#2a1408" opacity="0.28" filter="url(#ts-blur)" />
      <IsoBox x={x + 0.2} y={y - 0.35} w={1.5} d={0.7} h={0.3} color={shade(p.building, -0.2)} u={U} ink={ink} />
      <IsoBox x={x + 0.45} y={y - 0.12} z={0.3} w={0.2} d={0.2} h={4.7} color={p.green} u={U} ink={ink} />
      <IsoBox x={x + 1.2} y={y - 0.12} z={0.3} w={0.2} d={0.2} h={3.4} color={p.green} u={U} ink={ink} />
      {/* Slab behind the face gives the board its thickness */}
      <On plane="left" at={[x - 0.9, y - 0.12, 4.5]}>
        <path d={`M14 4 L${w} -8 Q${w + 14} -8 ${w + 10} 8 L${w - 8} ${h - 6} Q${w - 12} ${h + 6} ${w - 26} ${h + 6} L20 ${h} Q4 ${h} 2 ${h - 14} L0 20 Q0 6 14 4Z`} fill={shade(p.green, -0.5)} stroke={INK} strokeWidth="1.3" />
      </On>
      <On plane="left" at={[x - 0.9, y + 0.14, 4.5]}>
        <path d={`M14 4 L${w} -8 Q${w + 14} -8 ${w + 10} 8 L${w - 8} ${h - 6} Q${w - 12} ${h + 6} ${w - 26} ${h + 6} L20 ${h} Q4 ${h} 2 ${h - 14} L0 20 Q0 6 14 4Z`} fill={shade(p.green, -0.12)} stroke={INK} strokeWidth="1.3" />
        <path d={`M18 10 L${w - 4} 0 L${w - 18} ${h - 2} L22 ${h - 6} Q10 ${h - 6} 9 ${h - 16} L8 22 Q8 11 18 10Z`} fill={shade(p.green, -0.42)} />
        <text x={w * 0.5} y={h * 0.5 + size * 0.38} textAnchor="middle" fontFamily={FONTS.syne} fontWeight="800" fontSize={size} letterSpacing="0.5" fill={shade(p.neon, 0.35)} filter="url(#ts-glow)">
          {p.sign}
          <animate attributeName="opacity" values="1;1;0.2;1;0.3;1;1;1" {...flash} />
        </text>
        {/* Bulbs chase along the lower edge */}
        {Array.from({ length: 9 }, (_, i) => (
          <circle key={i} cx={20 + i * ((w - 48) / 8)} cy={h + 1 + i * 0.6} r="2.6" fill={p.lamp}>
            <animate attributeName="opacity" values="1;0.25;0.25;1" dur="1s" begin={`-${((i % 3) / 3).toFixed(2)}s`} repeatCount="indefinite" />
          </circle>
        ))}
      </On>
      {/* Starburst topper, and the moment: a ring and rays as the sign strikes */}
      <g transform={`translate(${bx} ${by})`}>
        <circle r="24" fill="none" stroke={p.neon} strokeWidth="4" opacity="0">
          <animate attributeName="r" values="24;24;96;96" keyTimes="0;0.545;0.66;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0;0.95;0;0" keyTimes="0;0.544;0.55;0.66;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </circle>
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0;90" dur="8s" repeatCount="indefinite" />
          <polygon points={burst(33)} fill={p.sun} stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
        </g>
        <polygon points={burst(52, 0.16)} fill={p.lamp} opacity="0">
          <animate attributeName="opacity" values="0;0;1;0.2;0.9;0;0;0" {...flash} />
        </polygon>
        <circle r="6" fill={p.neon} stroke={INK} />
      </g>
    </g>
  );
}

function Pool({ p }: { p: P }) {
  const shape = 'M20 34 C36 -2 92 8 118 6 C160 0 206 14 196 52 C188 88 146 78 116 84 C78 92 34 104 14 78 C4 62 12 50 20 34Z';
  return (
    <On plane="ground" at={[0.95, 4.05, 0.03]}>
      <path d={shape} transform="translate(104 48) scale(1.13) translate(-104 -48)" fill={shade(p.building, -0.04)} stroke={INK} strokeWidth="1.3" />
      <clipPath id="ts-pool"><path d={shape} /></clipPath>
      <path d={shape} fill={shade(p.water, -0.35)} />
      <g clipPath="url(#ts-pool)">
        <path d={shape} transform="translate(9 9)" fill={p.water} />
        {p.night && <ellipse cx="112" cy="46" rx="86" ry="36" fill="#fff" opacity="0.22"><animate attributeName="opacity" values="0.14;0.3;0.14" dur="4s" repeatCount="indefinite" /></ellipse>}
        <g stroke="#ffffff" strokeWidth="2.6" fill="none" strokeLinecap="round" opacity="0.7">
          <animateTransform attributeName="transform" type="translate" values="-5 0;6 2;-5 0" dur="4s" repeatCount="indefinite" {...spline} />
          {[[44, 38], [84, 62], [136, 30], [162, 58], [98, 28], [50, 72], [130, 70]].map(([x, y], i) => <path key={i} d={`M${x} ${y} q5 -4 10 0 t10 0`} />)}
        </g>
      </g>
      <path d={shape} fill="none" stroke={INK} strokeWidth="1.3" />
    </On>
  );
}

function Float({ p }: { p: P }) {
  const [x, y] = S([3.5, 5.35, 0.05]);
  return (
    <g>
      <animateTransform attributeName="transform" type="translate" values="0 0;12 3;0 0" dur="8s" repeatCount="indefinite" {...spline} />
      <ellipse cx={x} cy={y} rx="19" ry="10.5" fill="none" stroke="#fff" strokeWidth="9" />
      <ellipse cx={x} cy={y} rx="19" ry="10.5" fill="none" stroke={p.neon} strokeWidth="9" strokeDasharray="11.9 11.9">
        <animate attributeName="stroke-dashoffset" values="0;23.8" dur="8s" repeatCount="indefinite" />
      </ellipse>
      <ellipse cx={x} cy={y - 1} rx="23.5" ry="14.8" fill="none" stroke={INK} strokeWidth="1.1" />
      <ellipse cx={x} cy={y} rx="14.5" ry="6.2" fill="none" stroke={INK} strokeWidth="1.1" />
    </g>
  );
}

function Lounger({ x, y, c, p }: { x: number; y: number; c: string; p: P }) {
  return (
    <g>
      <Shadow x={x} y={y} w={1.3} d={0.5} l={0.3} />
      {[[x + 0.1, y + 0.45], [x + 1.15, y + 0.45]].map(([a, b], i) => <polyline key={i} points={poly([[a, b, 0], [a, b, 0.28]])} stroke={p.trim} strokeWidth="3" />)}
      <IsoBox x={x} y={y} z={0.25} w={1.3} d={0.5} h={0.1} color={c} u={U} ink={ink} />
      <Poly p={[[x, y, 0.35], [x, y + 0.5, 0.35], [x - 0.36, y + 0.5, 0.86], [x - 0.36, y, 0.86]]} fill={shade(c, 0.22)} />
    </g>
  );
}

function Parasol({ x, y, p }: { x: number; y: number; p: P }) {
  const [gx, gy] = S([x, y, 0]);
  return (
    <g>
      <ellipse cx={gx - 20} cy={gy + 12} rx="44" ry="17" fill="#2a1408" opacity="0.26" filter="url(#ts-blur)" />
      <IsoCylinder x={x} y={y} r={0.04} h={1.7} color={p.trim} u={U} ink={ink} />
      <g transform={`translate(${gx} ${gy - 1.62 * U})`}>
        <animateTransform attributeName="transform" type="rotate" additive="sum" values="-1.5;1.5;-1.5" dur="4s" repeatCount="indefinite" {...spline} />
        <path d="M-50 4 Q-40 -34 0 -38 Q40 -34 50 4 Q34 18 0 22 Q-34 18 -50 4Z" fill={p.building} stroke={INK} strokeWidth="1.3" />
        <path d="M-26 15 Q-24 -22 0 -38 Q-40 -34 -50 4 Q-42 11 -26 15Z M8 21.5 Q14 -14 0 -38 Q26 -24 35 13 Q24 19 8 21.5Z" fill={p.neon} stroke={INK} strokeWidth="1.1" />
        <circle cy="-39" r="3.4" fill={p.sun} stroke={INK} />
      </g>
    </g>
  );
}

/** Hire car: drives up to the motel, waits while the sign strikes, backs out. */
function Car({ p }: { p: P }) {
  const [x, y] = [8.75, 5.35];
  const c = p.sun;
  const [ax, ay] = S([0, 0.28, 0]);
  const [bx, by] = S([0, -1.95, 0]);
  const wheel = (yy: number) => {
    const [cx, cy] = S([x + 0.98, yy, 0.17]);
    return <g key={yy}><ellipse cx={cx} cy={cy} rx="7.4" ry="8.8" fill="#2a1c18" stroke={INK} transform={`rotate(-24 ${cx} ${cy})`} /><circle cx={cx} cy={cy} r="3" fill={p.building} /></g>;
  };
  return (
    <g>
      <animateTransform attributeName="transform" type="translate" values={`${ax} ${ay};${bx} ${by};${bx} ${by};${ax} ${ay};${ax} ${ay}`} keyTimes="0;0.36;0.66;0.96;1" calcMode="spline" keySplines="0.4 0 0.2 1;0 0 1 1;0.4 0 0.2 1;0 0 1 1" dur={`${LOOP}s`} repeatCount="indefinite" />
      <Shadow x={x} y={y} w={0.95} d={1.95} l={0.35} />
      {p.night && <polygon points={poly([[x + 0.1, y, 0.04], [x + 0.85, y, 0.04], [x + 1.25, y - 1.9, 0.04], [x - 0.3, y - 1.9, 0.04]])} fill={p.lamp} opacity="0.4" filter="url(#ts-blur)" />}
      <IsoBox x={x} y={y} z={0.16} w={0.95} d={1.95} h={0.36} color={c} u={U} ink={ink} />
      <IsoBox x={x + 0.08} y={y + 0.62} z={0.52} w={0.79} d={0.92} h={0.33} color={p.night ? p.lamp : shade(p.water, 0.25)} u={U} ink={ink} />
      <IsoBox x={x + 0.04} y={y + 0.58} z={0.85} w={0.87} d={1.0} h={0.07} color={p.building} u={U} ink={ink} />
      <IsoBox x={x + 0.2} y={y + 0.76} z={0.92} w={0.55} d={0.66} h={0.18} color={p.leather} u={U} ink={ink} />
      {wheel(y + 0.42)}
      {wheel(y + 1.52)}
      <polyline points={poly([[x + 0.96, y + 0.05, 0.36], [x + 0.96, y + 1.9, 0.36]])} stroke={p.building} strokeWidth="2.6" />
      {[0.16, 0.78].map((a) => { const [tx, ty] = S([x + a, y + 1.96, 0.36]); return <circle key={a} cx={tx} cy={ty} r="3.2" fill={p.neon} stroke={INK} />; })}
    </g>
  );
}

/** Lid: a shallow box standing on the hinge, lined with the route map. */
function Lid({ p }: { p: P }) {
  const land = shade(p.green, 0.42);
  const route = 'M44 -92 C70 -190 122 -236 176 -206 S258 -122 306 -150 S378 -218 408 -196';
  const stop = (x: number, y: number, label: string, i: number) => (
    <g key={i} transform={`translate(${x} ${y})`}>
      <ellipse rx="5" ry="3" fill="#2a1408" opacity="0.3" />
      <circle r="6" fill="none" stroke={p.neon} strokeWidth="2.2">
        <animate attributeName="r" values="5;17" dur="2s" begin={`-${i * 0.6}s`} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.9;0" dur="2s" begin={`-${i * 0.6}s`} repeatCount="indefinite" />
      </circle>
      <path d="M0 0 C-3 -9 -11 -13 -11 -22 A11 11 0 0 1 11 -22 C11 -13 3 -9 0 0Z" fill={p.neon} stroke={INK} strokeWidth="1.3" />
      <circle cy="-22" r="4.2" fill={p.lining} />
      <g transform="translate(0 20)">
        <rect x="-23" y="-11" width="46" height="19" rx="4" fill={p.trim} />
        <text y="3.6" textAnchor="middle" fontFamily={FONTS.spacemono} fontWeight="700" fontSize="14" fill={p.lining}>{label}</text>
      </g>
    </g>
  );
  return (
    <g>
      <IsoBox x={0} y={-1.5} z={0.1} w={W} d={1.5} h={7} color={p.leather} u={U} ink={ink} />
      {/* Stitching and metal corners on the outer edge */}
      <polyline points={poly([[0.2, -0.75, 7.12], [W - 0.2, -0.75, 7.12]])} stroke={shade(p.leather, 0.5)} strokeWidth="1.6" strokeDasharray="6 5" />
      <polyline points={poly([[W + 0.02, -0.75, 0.4], [W + 0.02, -0.75, 6.9]])} stroke={shade(p.leather, 0.35)} strokeWidth="1.6" strokeDasharray="6 5" />
      <On plane="left" at={[0, 0, 0]}>
        <rect x="5" y={-7.0 * U} width={W * U - 10} height={6.8 * U} rx="16" fill={shade(p.trim, -0.12)} stroke={INK} />
        <clipPath id="ts-map"><rect x="17" y={-6.72 * U} width={W * U - 34} height={6.4 * U} rx="9" /></clipPath>
        <g clipPath="url(#ts-map)">
          <rect x="0" y={-7 * U} width={W * U} height={7 * U} fill={p.lining} />
          <g stroke={shade(p.lining, -0.16)} strokeWidth="1.2" fill="none">
            {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${20 + i * 50} -300 Q${i * 50 - 5} -150 ${20 + i * 50} 0`} />)}
            {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M0 ${-280 + i * 44} Q231 ${-262 + i * 44} 470 ${-280 + i * 44}`} />)}
          </g>
          <g fill={land} stroke={shade(p.green, 0.1)} strokeWidth="1.6" strokeLinejoin="round">
            <path d="M-6 -262 L34 -276 L78 -262 L112 -270 L128 -240 L104 -214 L116 -186 L84 -160 L92 -124 L58 -96 L64 -60 L20 -40 L-6 -52Z" />
            <path d="M150 -238 L198 -262 L240 -246 L262 -214 L238 -182 L252 -152 L212 -130 L176 -146 L166 -186 L144 -206Z" />
            <path d="M286 -188 L330 -170 L352 -128 L326 -94 L286 -104 L268 -146Z" />
            <path d="M372 -252 L432 -270 L480 -250 V-90 L432 -112 L402 -156 L418 -196 L378 -220Z" />
          </g>
          {/* Compass star */}
          <g transform="translate(318 -244)"><polygon points={burst(25)} fill={p.sun} stroke={INK} strokeWidth="1.1" /><circle r="4.5" fill={p.neon} /></g>
          <path d={route} fill="none" stroke={p.neon} strokeWidth="4" strokeDasharray="9 9" strokeLinecap="round">
            <animate attributeName="stroke-dashoffset" values="0;-36" dur="4s" repeatCount="indefinite" />
          </path>
          {stop(44, -92, p.stop1, 0)}
          {stop(206, -186, p.stop2, 1)}
          {stop(408, -196, p.stop3, 2)}
          {/* Paper folds */}
          {[1, 2, 3].map((i) => <rect key={i} x={i * 115 - 1} y="-300" width="22" height="300" fill="#2a1408" opacity={i % 2 ? 0.05 : 0.08} />)}
        </g>
        {/* Jet flies the route; its nose follows the curve */}
        <g>
          <animateMotion path={route} dur="8s" repeatCount="indefinite" rotate="auto" keyPoints="0.12;1;1;0;0.12" keyTimes="0;0.6;0.6;0.6;1" calcMode="linear" />
          <g opacity="1">
            <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes="0;0.56;0.6;0.62;0.66;1" dur="8s" repeatCount="indefinite" />
            <path d="M-20 5 L17 5 Q26 5 27 1 L-20 1Z" fill="#2a1408" opacity="0.25" transform="translate(-6 12)" />
            <path d="M-26 -3.4 H14 Q26 -3.4 28 0 Q26 3.4 14 3.4 H-26 Q-30 0 -26 -3.4Z" fill="#FFFDF6" stroke={INK} strokeWidth="1.3" />
            <path d="M6 -3 L-8 -24 H-15 L-7 -3Z M6 3 L-8 24 H-15 L-7 3Z M-21 -3 L-28 -12 H-32 L-28 0 L-32 12 H-28 L-21 3Z" fill={p.neon} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
          </g>
        </g>
      </On>
      {/* Struts holding the lid open */}
      <polyline points={poly([[W - 0.3, 0.1, 2.5], [W - 0.3, 1.9, 0.2]])} stroke={shade(p.sun, -0.35)} strokeWidth="5" strokeLinecap="round" />
      <polyline points={poly([[W - 0.3, 0.1, 2.5], [W - 0.3, 1.9, 0.2]])} stroke={shade(p.sun, 0.15)} strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

/** Tray: the lower shell with its latches, handle, stickers and tag. */
function Shell({ p }: { p: P }) {
  const h = 2.1;
  const brass = shade(p.sun, -0.05);
  return (
    <g>
      <IsoBox x={0} y={0} z={-h} w={W} d={D} h={h + 0.12} color={p.leather} u={U} ink={ink} />
      <On plane="left" at={[0, D, 0]}>
        <rect x="0" y="-5" width={W * U} height="13" fill={p.trim} stroke={INK} />
        <rect x="0" y={(h - 0.3) * U} width={W * U} height={0.3 * U} fill={shade(p.trim, -0.15)} />
        <path d={`M14 19 H${W * U - 14} M14 ${(h - 0.46) * U} H${W * U - 14}`} stroke={shade(p.leather, 0.32)} strokeWidth="1.5" strokeDasharray="6 5" />
        {/* Leather corners */}
        <path d={`M0 -5 H44 Q40 34 0 38Z M${W * U} -5 H${W * U - 44} Q${W * U - 40} 34 ${W * U} 38Z M0 ${h * U} H48 Q42 ${h * U - 40} 0 ${h * U - 46}Z M${W * U} ${h * U} H${W * U - 48} Q${W * U - 42} ${h * U - 40} ${W * U} ${h * U - 46}Z`} fill={p.trim} stroke={INK} />
        {[[10, 6], [28, 6], [W * U - 10, 6], [W * U - 28, 6]].map(([x, y], i) => <circle key={i} cx={x} cy={y + 8} r="2.4" fill={brass} />)}
        {/* Latches */}
        {[92, W * U - 128].map((x) => (
          <g key={x} transform={`translate(${x} -9)`}>
            <rect width="36" height="30" rx="4" fill={brass} stroke={INK} strokeWidth="1.3" />
            <rect x="8" y="16" width="20" height="25" rx="4" fill={shade(brass, 0.25)} stroke={INK} strokeWidth="1.3" />
            <circle cx="18" cy="31" r="3" fill={p.trim} />
          </g>
        ))}
        {/* Handle */}
        <path d="M176 26 V40 Q176 60 196 60 H266 Q286 60 286 40 V26" fill="none" stroke={INK} strokeWidth="17" strokeLinejoin="round" />
        <path d="M176 26 V40 Q176 60 196 60 H266 Q286 60 286 40 V26" fill="none" stroke={shade(p.trim, 0.1)} strokeWidth="14" strokeLinejoin="round" />
        {[164, 274].map((x) => <rect key={x} x={x} y="14" width="24" height="18" rx="4" fill={brass} stroke={INK} strokeWidth="1.3" />)}
        {/* Luggage tag swings on the handle */}
        <g transform="translate(268 60)">
          <g>
            <animateTransform attributeName="transform" type="rotate" values="-9;11;-9" dur="2s" repeatCount="indefinite" {...spline} />
            <path d="M0 0 V13" stroke={p.trim} strokeWidth="3" />
            <path d="M-13 20 L-6 12 H6 L13 20 V54 H-13Z" fill={p.lining} stroke={INK} strokeWidth="1.3" />
            <circle cy="19" r="2.6" fill={p.trim} />
            <path d="M-8 30 H8 M-8 37 H8 M-8 44 H3" stroke={p.green} strokeWidth="2.6" />
          </g>
        </g>
      </On>
      <On plane="right" at={[W, D, 0]}>
        <rect x="0" y="-5" width={D * U} height="13" fill={shade(p.trim, 0.12)} stroke={INK} />
        <rect x="0" y={(h - 0.3) * U} width={D * U} height={0.3 * U} fill={p.trim} />
        <path d={`M14 19 H${D * U - 14}`} stroke={shade(p.leather, 0.45)} strokeWidth="1.5" strokeDasharray="6 5" />
        <path d={`M0 -5 H44 Q40 34 0 38Z M${D * U} -5 H${D * U - 44} Q${D * U - 40} 34 ${D * U} 38Z M0 ${h * U} H48 Q42 ${h * U - 40} 0 ${h * U - 46}Z M${D * U} ${h * U} H${D * U - 48} Q${D * U - 42} ${h * U - 40} ${D * U} ${h * U - 46}Z`} fill={shade(p.trim, 0.12)} stroke={INK} />
        {/* Travel stickers */}
        <g transform="translate(98 50) rotate(-8)">
          <circle r="25" fill={p.green} stroke={p.lining} strokeWidth="4" />
          <path d="M-14 8 Q0 -14 14 8Z" fill={p.sun} /><path d="M-17 11 H17" stroke={p.lining} strokeWidth="3" />
        </g>
        <g transform="translate(172 46) rotate(6)">
          <rect x="-33" y="-20" width="66" height="40" rx="5" fill={p.lining} stroke={INK} />
          <path d="M-33 -8 H33 V3 H-33Z" fill={p.neon} />
          <text y="16" textAnchor="middle" fontFamily={FONTS.spacemono} fontWeight="700" fontSize="13" fill={p.trim}>{p.stop3}</text>
        </g>
        <g transform="translate(244 50)"><polygon points={burst(31, 0.34)} fill={p.sun} stroke={p.lining} strokeWidth="3" /><circle r="5" fill={p.neon} /></g>
      </On>
    </g>
  );
}

export default function TripInASuitcase(p: P) {
  const asphalt = p.night ? shade(p.sand, -0.55) : shade(p.sand, -0.42);
  const G = 0.32; // rim width
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="ts-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(p.wallTop, p.night ? -0.35 : 0.12)} />
          <stop offset="1" stopColor={shade(p.wallTop, p.night ? 0.05 : -0.07)} />
        </linearGradient>
        <linearGradient id="ts-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(p.floor, -0.1)} />
          <stop offset="1" stopColor={shade(p.floor, 0.1)} />
        </linearGradient>
        <radialGradient id="ts-halo">
          <stop offset="0" stopColor={p.sun} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.sun} stopOpacity="0" />
        </radialGradient>
        <filter id="ts-glow" x="-60%" y="-120%" width="220%" height="340%">
          <feGaussianBlur stdDeviation="3.2" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="ts-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" /></filter>
        <filter id="ts-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16" /></filter>
      </defs>

      {/* ── Room: plaster wall, sun disc, atomic clock-stars, table ── */}
      <rect width="1200" height="900" fill="url(#ts-wall)" />
      <circle cx="372" cy="318" r="330" fill="url(#ts-halo)" />
      <clipPath id="ts-disc"><circle cx="350" cy="300" r="206" /></clipPath>
      <g clipPath="url(#ts-disc)">
        <rect x="130" y="80" width="440" height="440" fill={p.sun} opacity={p.night ? 0.9 : 1} />
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 34" dur="4s" repeatCount="indefinite" />
          {[-1, 0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x="130" y={312 + i * 34} width="440" height="11" fill={shade(p.wallTop, p.night ? -0.15 : 0.02)} opacity={i < 0 ? 0 : 1} />)}
        </g>
      </g>
      {([[120, 130, 40, 8], [92, 470, 26, 4], [1096, 150, 48, 8], [1130, 420, 24, 4], [640, 62, 22, 4]] as const).map(([x, y, r, dur], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <g>
            <animateTransform attributeName="transform" type="rotate" values={i % 2 ? '90;0' : '0;90'} dur={`${dur}s`} repeatCount="indefinite" />
            <polygon points={burst(r, 0.2)} fill={i % 2 ? p.neon : p.green} opacity="0.85" />
          </g>
          <circle r={r * 0.13} fill={p.sun} />
        </g>
      ))}
      {p.night && Array.from({ length: 34 }, (_, i) => (
        <circle key={i} cx={(rand(i * 3.1) * 1200).toFixed(1)} cy={(rand(i * 7.7) * 420).toFixed(1)} r={(0.8 + rand(i) * 1.6).toFixed(2)} fill={p.lining}>
          <animate attributeName="opacity" values="0.2;0.9;0.2" dur={i % 2 ? '4s' : '2s'} begin={`-${(rand(i * 5) * 4).toFixed(2)}s`} repeatCount="indefinite" />
        </circle>
      ))}
      <path d="M0 628 H1200 V900 H0Z" fill="url(#ts-floor)" />
      <path d="M0 628 H1200" stroke={shade(p.floor, -0.35)} strokeWidth="3" />
      <g stroke={shade(p.floor, -0.2)} strokeWidth="1.6" fill="none" opacity="0.5">
        {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M0 ${664 + i * i * 9 + i * 12} q300 ${i % 2 ? 10 : -8} 600 0 t600 0`} />)}
      </g>

      <g transform={`translate(${OX} ${OY})`}>
        <polygon points={poly([[0, D, -2.1], [W, D, -2.1], [W + 0.5, D + 1.7, -2.1], [-0.6, D + 1.9, -2.1], [-1.4, 0.5, -2.1]])} fill="#2a1408" opacity="0.42" filter="url(#ts-soft)" />
        <Lid p={p} />
        <Shell p={p} />

        {/* ── Ground packed into the tray ── */}
        <Poly p={[[G, 0.05, 0.12], [W - G, 0.05, 0.12], [W - G, D - G, 0.12], [G, D - G, 0.12]]} fill={shade(p.trim, -0.35)} />
        <Poly p={[[G + 0.06, 0.05, 0], [W - G - 0.02, 0.05, 0], [W - G - 0.02, D - G - 0.02, 0], [G + 0.06, D - G - 0.02, 0]]} fill={p.sand} />
        <On plane="ground" at={[0, 0, 0.01]}>
          {/* Paved terrace around the pool */}
          <rect x={0.55 * U} y={3.45 * U} width={6.2 * U} height={4 * U} rx="18" fill={shade(p.building, p.night ? -0.32 : -0.12)} stroke={shade(p.sand, -0.3)} strokeWidth="1.2" />
          <g stroke={shade(p.sand, -0.3)} strokeWidth="1" opacity="0.55">
            {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${(1.3 + i * 0.8) * U} ${3.45 * U} v${4 * U}`} />)}
            {Array.from({ length: 4 }, (_, i) => <path key={i} d={`M${0.55 * U} ${(4.25 + i * 0.8) * U} h${6.2 * U}`} />)}
          </g>
          {/* Driveway */}
          <rect x={8.3 * U} y={0.1 * U} width={1.9 * U} height={7.55 * U} fill={asphalt} stroke={INK} />
          {Array.from({ length: 8 }, (_, i) => <rect key={i} x={9.2 * U} y={(0.35 + i * 0.95) * U} width="4" height={0.5 * U} fill={p.lining} opacity="0.85" />)}
          {/* Raked gravel and small stones */}
          {Array.from({ length: 46 }, (_, i) => <ellipse key={i} cx={(0.6 + rand(i * 2.3) * 7.4) * U} cy={(0.4 + rand(i * 5.1) * 7) * U} rx="2" ry="1.6" fill={shade(p.sand, -0.28)} opacity="0.6" />)}
        </On>

        <Motel p={p} />
        <Palm x={0.72} y={3.6} h={3.7} p={p} k={1.7} />
        <Pool p={p} />
        <Float p={p} />
        <Sign p={p} />
        <Lounger x={5.45} y={4.25} c={p.neon} p={p} />
        <Lounger x={5.45} y={5.25} c={p.green} p={p} />
        <Parasol x={5.5} y={6.55} p={p} />
        <Car p={p} />
        <Palm x={10.42} y={3.9} h={2.3} p={p} k={0.4} />
        {/* Agaves along the drive */}
        {[[7.55, 4.6], [7.5, 5.9], [7.6, 7.15], [1.0, 7.2]].map(([x, y], i) => {
          const [cx, cy] = S([x, y, 0]);
          return (
            <g key={i} transform={`translate(${cx} ${cy}) scale(${1 - (i % 2) * 0.2})`} fill={shade(p.green, 0.15)} stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
              <ellipse cx="-6" cy="4" rx="20" ry="8" fill="#2a1408" opacity="0.22" stroke="none" />
              <path d="M-3 0 L-22 -12 L-6 -8 L-16 -27 L-2 -12 L0 -35 L4 -12 L17 -26 L8 -8 L23 -11 L4 1Z" />
            </g>
          );
        })}
        {/* Near rim, in front of everything in the tray */}
        <Poly p={[[0, D - G, 0.12], [W, D - G, 0.12], [W, D, 0.12], [0, D, 0.12]]} fill={shade(p.leather, 0.2)} />
        <Poly p={[[W - G, 0, 0.12], [W, 0, 0.12], [W, D, 0.12], [W - G, D - G, 0.12]]} fill={shade(p.leather, 0.28)} />
      </g>

      {/* ── On the table: camera and passport ── */}
      <g transform="translate(140 742)">
        <polygon points={poly([[-0.2, 1.0, 0], [2, 1.0, 0], [2.2, 1.9, 0], [0, 1.9, 0]])} fill="#2a1408" opacity="0.35" filter="url(#ts-blur)" />
        <IsoBox x={0} y={0} w={2.1} d={0.95} h={1.15} color={p.trim} u={U} ink={ink} />
        <IsoBox x={0} y={0} z={0.86} w={2.1} d={0.95} h={0.36} color={shade(p.lining, -0.1)} u={U} ink={ink} />
        <IsoBox x={0.7} y={0.2} z={1.22} w={0.75} d={0.55} h={0.24} color={shade(p.lining, -0.1)} u={U} ink={ink} />
        <On plane="left" at={[1.08, 0.97, 0.54]}>
          <circle cx="3" cy="3" r="21" fill={shade(p.trim, -0.5)} />
          <circle r="20" fill={shade(p.lining, -0.25)} stroke={INK} strokeWidth="1.4" />
          <circle r="14.5" fill={shade(p.green, -0.45)} stroke={INK} />
          <circle r="7" fill={shade(p.water, 0.1)} />
          <circle cx="-5" cy="-6" r="3" fill="#fff" opacity="0.9"><animate attributeName="opacity" values="0.9;0.3;0.9" dur="4s" repeatCount="indefinite" /></circle>
          <circle cx="-34" cy="-22" r="4.5" fill={p.neon} stroke={INK} />
        </On>
      </g>
      <g transform="translate(1010 770)">
        <polygon points={poly([[0, 1.7, 0], [1.3, 1.7, 0], [1.4, 2.0, 0], [0.1, 2.0, 0]])} fill="#2a1408" opacity="0.35" filter="url(#ts-blur)" />
        <IsoBox x={-0.2} y={0.2} w={1.35} d={1.8} h={0.06} color={p.lining} u={U} ink={ink} />
        <IsoBox x={0} y={0} z={0.06} w={1.35} d={1.85} h={0.13} color={p.green} u={U} ink={ink} />
        <On plane="ground" at={[0.67, 0.95, 0.2]}>
          <g transform="rotate(90)">
            <circle r="14" fill="none" stroke={p.sun} strokeWidth="2.4" />
            <polygon points={burst(12, 0.3)} fill={p.sun} />
            <path d="M-16 -23 H16 M-11 23 H11" stroke={p.sun} strokeWidth="3" />
          </g>
        </On>
      </g>
    </svg>
  );
}
