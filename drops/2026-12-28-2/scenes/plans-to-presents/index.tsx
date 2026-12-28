import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text, toggle } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Plans to Presents',
  description:
    'Landing-page hero for a holiday campaign: a blueprint unrolls onto a conveyor, is cut into boards, built into a box and tied with a ribbon, then rides into the delivery van while a flat-pack tree lights its star.',
  tags: ['hero', 'isometric', 'holiday', 'christmas', 'gift', 'conveyor', 'factory', 'process', 'landing page', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1, 0.5, 0.25 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  sign: text('Billboard').default('HOLIDAY PLANS'),
  step1: text('Machine 1').default('CUT'),
  step2: text('Machine 2').default('BUILD'),
  step3: text('Machine 3').default('WRAP'),
  van: text('Van lettering').default('DADO'),
  note: text('Title block note').default('SHEET 24 OF 24'),
  skyTop: color('Background top').default('#0B3274'),
  skyBottom: color('Background bottom').default('#2B79D6'),
  sheet: color('Floor sheet').default('#0F4491'),
  machine: color('Machines').default('#3F86DE'),
  line: color('Line work').default('#EFF5FF'),
  faint: color('Faint lines').default('#8FC1F5'),
  wood: color('Plywood').default('#F0CB94'),
  gift: color('Gift box').default('#1E5FC0'),
  ribbon: color('Ribbon').default('#F7FAFF'),
  light: color('Lights & star').default('#FFD91A'),
  snow: toggle('Snow').default(true),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'daylight-paper': { skyTop: '#CFE0EA', skyBottom: '#F4F6F2', sheet: '#FBFBF6', machine: '#8DB9DC', line: '#1D4A78', faint: '#9DBBD0', wood: '#E9BC80', gift: '#E2574C', ribbon: '#FFF6E2', light: '#FFB400', snow: false },
  'cherry-dusk': { skyTop: '#2C0712', skyBottom: '#A5273E', sheet: '#5E1222', machine: '#D4475A', line: '#FFEDE4', faint: '#F0A08C', wood: '#F3C48C', gift: '#8E1730', ribbon: '#FFE9D2', light: '#FFC53D' },
  'spruce-night': { skyTop: '#07201A', skyBottom: '#2B7455', sheet: '#123A2C', machine: '#4F9A76', line: '#F1F5E4', faint: '#8FC7A4', wood: '#E8B97C', gift: '#C8412F', ribbon: '#FFF1DC', light: '#FFC44D' },
  'gift-studio': { sign: 'MADE TO ORDER', step1: 'PRINT', step2: 'FOLD', step3: 'TIE', van: 'POSTED', skyTop: '#2A2140', skyBottom: '#8A6BC8', sheet: '#3D3160', machine: '#8E7AD0', line: '#F6EFFF', faint: '#BBA8E8', wood: '#F2C9A8', gift: '#C93A52', ribbon: '#FFF3DF', light: '#FFE066' },
};

type P = z.infer<typeof schema>;

const U = 40;
const LOOP = scene.loop;
const OX = 598;
const OY = 484;
const C30 = Math.cos(Math.PI / 6);
const S = (q: P3) => iso(q, U);
const poly = (qs: P3[]) => pts(qs, U);
const FONT = "'Big Shoulders Display','Oswald',system-ui,sans-serif";

// The line: three machines and a van, evenly spaced, with one item in each gap.
const CENTRES = [-6.2, -1.3, 3.6];
const STEP = 4.9;
const HALF = 1.15; // machine half-width along the belt
const DEEP = 1.7; // machine half-depth
const TALL = 3.3;
const BELT = 1; // belt surface height
const RIDE = 2; // seconds from one machine to the next
const VAN = 7.7;

/** Group whose local axes lie in a wall facing the lower left (y = const). Local units are px, y down. */
const LeftWall = ({ at, children }: { at: P3; children: ReactNode }) => {
  const [x, y] = S(at);
  return <g transform={`matrix(${C30} 0.5 0 1 ${x.toFixed(2)} ${y.toFixed(2)})`}>{children}</g>;
};
/** The same, flat on the floor (x to the lower right, y to the lower left). */
const Floor = ({ at, children }: { at: P3; children: ReactNode }) => {
  const [x, y] = S(at);
  return <g transform={`matrix(${C30} 0.5 ${-C30} 0.5 ${x.toFixed(2)} ${y.toFixed(2)})`}>{children}</g>;
};
/** The same, on a wall facing the lower right (x = const); local x runs toward the back. */
const RightWall = ({ at, children }: { at: P3; children: ReactNode }) => {
  const [x, y] = S(at);
  return <g transform={`matrix(${C30} -0.5 0 1 ${x.toFixed(2)} ${y.toFixed(2)})`}>{children}</g>;
};

const Spin = ({ dur, dir = 1 }: { dur: number; dir?: number }) => (
  <animateTransform attributeName="transform" type="rotate" values={`0;${360 * dir}`} dur={`${dur}s`} repeatCount="indefinite" />
);

function starPath(r: number, k = 0.46) {
  return `M${Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const q = i % 2 ? r * k : r;
    return `${(Math.cos(a) * q).toFixed(2)},${(Math.sin(a) * q).toFixed(2)}`;
  }).join('L')}Z`;
}

function gearPath(r: number, n = 8) {
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    for (const [d, q] of [[-0.22, 0.78], [-0.13, 1], [0.13, 1], [0.22, 0.78]]) out.push(`${(Math.cos(a + d) * r * q).toFixed(2)},${(Math.sin(a + d) * r * q).toFixed(2)}`);
  }
  return `M${out.join('L')}Z`;
}

/** Soft shadow on the floor, cast toward the lower left. */
const Shadow = ({ x, y, w, d, l = 1.1 }: { x: number; y: number; w: number; d: number; l?: number }) => (
  <polygon points={poly([[x, y + d, 0], [x + w, y + d, 0], [x + w, y, 0], [x + w + l * 0.35, y + l * 0.4, 0], [x + w + l * 0.35, y + d + l, 0], [x + l * 0.35, y + d + l, 0]])} fill="#020A1C" opacity="0.28" filter="url(#pp-soft)" />
);

/** A ribboned present. Origin is the centre of its base. */
function Gift({ x, y, z, s, h, p, c, rib, star = false }: { x: number; y: number; z: number; s: number; h: number; p: P; c: string; rib: string; star?: boolean }) {
  const a = s / 2;
  const w = s * 0.11;
  const ink = { stroke: p.line, strokeWidth: 1.4 };
  const f = { stroke: p.line, strokeWidth: 0.8, strokeLinejoin: 'round' as const };
  const lid = z + h * 0.74;
  const o = s * 0.05;
  const [kx, ky] = S([x, y, z + h]);
  const k = s * U * 0.3;
  return (
    <g>
      <IsoBox x={x - a} y={y - a} z={z} w={s} d={s} h={h * 0.76} color={c} u={U} ink={ink} />
      <polygon points={poly([[x - w, y + a, z], [x + w, y + a, z], [x + w, y + a, lid], [x - w, y + a, lid]])} fill={shade(rib, -0.16)} {...f} />
      <polygon points={poly([[x + a, y - w, z], [x + a, y + w, z], [x + a, y + w, lid], [x + a, y - w, lid]])} fill={rib} {...f} />
      <IsoBox x={x - a - o} y={y - a - o} z={lid} w={s + o * 2} d={s + o * 2} h={h * 0.26} color={shade(c, 0.12)} u={U} ink={ink} />
      <polygon points={poly([[x - w, y + a + o, lid], [x + w, y + a + o, lid], [x + w, y + a + o, z + h], [x - w, y + a + o, z + h]])} fill={shade(rib, -0.16)} {...f} />
      <polygon points={poly([[x + a + o, y - w, lid], [x + a + o, y + w, lid], [x + a + o, y + w, z + h], [x + a + o, y - w, z + h]])} fill={rib} {...f} />
      <polygon points={poly([[x - w, y - a - o, z + h], [x + w, y - a - o, z + h], [x + w, y + a + o, z + h], [x - w, y + a + o, z + h]])} fill={rib} />
      <polygon points={poly([[x - a - o, y - w, z + h], [x + a + o, y - w, z + h], [x + a + o, y + w, z + h], [x - a - o, y + w, z + h]])} fill={rib} />
      {[-1, 1].map((d) => (
        <path key={d} d={`M${kx},${ky} C${kx + d * k * 0.3},${ky - k * 1.1} ${kx + d * k * 1.5},${ky - k * 1.1} ${kx + d * k * 1.35},${ky - k * 0.4} C${kx + d * k * 1.2},${ky + k * 0.05} ${kx + d * k * 0.5},${ky} ${kx},${ky} Z`} fill={rib} stroke={shade(c, -0.3)} strokeWidth="1.2" strokeLinejoin="round" />
      ))}
      {star && <path d={starPath(k * 0.62)} transform={`translate(${kx} ${ky - k * 0.35})`} fill={p.light} stroke={shade(p.light, -0.45)} strokeWidth="1" strokeLinejoin="round" />}
    </g>
  );
}

/** Slides its children one step along the belt, forever. Clipped so items appear through the exit. */
function Ride({ from, clipX, id, lag, tall = 2.75, children }: { from: number; clipX: number; id: string; lag: number; tall?: number; children: ReactNode }) {
  const y = 1;
  const far = clipX + 8;
  const [dx, dy] = [STEP * C30 * U, (STEP / 2) * U];
  const [sx, sy] = S([from, 0, 0]);
  const at = (k: number) => `${(sx + dx * k).toFixed(2)} ${(sy + dy * k).toFixed(2)}`;
  return (
    <g clipPath={`url(#${id})`}>
      <clipPath id={id}>
        <polygon points={poly([[clipX, y, BELT - 0.05], [clipX, y, tall], [clipX, -y, tall], [far, -y, tall], [far, -y, BELT - 0.05], [far, y, BELT - 0.05]])} />
      </clipPath>
      <g>
        <animateTransform attributeName="transform" type="translate" values={`${at(0)};${at(1)}`} dur={`${RIDE}s`} begin={`-${lag}s`} repeatCount="indefinite" />
        {children}
      </g>
    </g>
  );
}

function Machine({ c, i, label, p, back, children }: { c: number; i: number; label: string; p: P; back?: ReactNode; children?: ReactNode }) {
  const ink = { stroke: p.line, strokeWidth: 1.6 };
  const x = c - HALF;
  const X = c + HALF;
  const m = p.machine;
  const dark = shade(m, -0.6);
  const lampAt = S([X - 0.35, DEEP - 0.35, TALL + 0.25]);
  return (
    <g>
      {back}
      <IsoBox x={x} y={-DEEP} w={HALF * 2} d={DEEP * 2} h={TALL} color={m} u={U} ink={ink} />
      {/* Plinth and roof slab */}
      <IsoBox x={x - 0.1} y={-DEEP - 0.1} w={HALF * 2 + 0.2} d={DEEP * 2 + 0.2} h={0.35} color={shade(m, -0.3)} u={U} top={false} ink={ink} />
      <IsoBox x={x - 0.1} y={-DEEP - 0.1} z={TALL} w={HALF * 2 + 0.2} d={DEEP * 2 + 0.2} h={0.22} color={shade(m, 0.18)} u={U} ink={ink} />
      {/* Exit: a lit tunnel with a rubber flap fringe */}
      <polygon points={poly([[X, -1, BELT], [X, 1, BELT], [X, 1, 2.75], [X, -1, 2.75]])} fill={dark} stroke={p.line} strokeWidth="1.6" strokeLinejoin="round" />
      <g opacity="0.42">
        <polygon points={poly([[X, -1, BELT], [X, 0.55, BELT], [X, 0.55, 2.35], [X, -1, 2.35]])} fill={p.light}>
          <Flicker dur={LOOP} seed={i + 2} low={0.35} />
        </polygon>
      </g>
      <RightWall at={[X + 0.01, 1, 2.75]}>
        {Array.from({ length: 6 }, (_, k) => (
          <rect key={k} x={2 + k * 12.8} y={0} width={11.6} height={11} rx={1.5} fill={shade(m, 0.3)} stroke={p.line} strokeWidth="0.8" />
        ))}
      </RightWall>
      <RightWall at={[X + 0.01, DEEP, 0.88]}>
        {Array.from({ length: 11 }, (_, k) => (
          <path key={k} d={`M${k * 12.4},14 l8,-14 h6 l-8,14 z`} fill={p.light} opacity="0.9" />
        ))}
      </RightWall>
      {/* Side: name plate, window with gears, gauge */}
      <LeftWall at={[x, DEEP + 0.01, TALL]}>
        <rect x={7} y={9} width={78} height={34} rx={3} fill={p.sheet} stroke={p.line} strokeWidth="1.6" />
        <text x={46} y={36} textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize={label.length > 5 ? 22 : 29} fill={p.line} letterSpacing="1">
          {label}
        </text>
        <rect x={7} y={52} width={50} height={46} rx={4} fill={dark} stroke={p.line} strokeWidth="1.6" />
        <g transform="translate(25 72)">
          <g>
            <Spin dur={3} />
            <path d={gearPath(15)} fill={p.wood} />
            <circle r="4.5" fill={dark} />
          </g>
        </g>
        <g transform="translate(45 87)">
          <g>
            <Spin dur={3} dir={-1} />
            <path d={gearPath(10.5)} fill={p.faint} />
            <circle r="3" fill={dark} />
          </g>
        </g>
        <circle cx={72} cy={64} r={11} fill={shade(p.line, 0)} stroke={p.sheet} strokeWidth="1.6" />
        <g transform="translate(72 64)">
          <line x1="0" y1="0" x2="0" y2="-8" stroke={p.sheet} strokeWidth="2.4" strokeLinecap="round">
            <animateTransform attributeName="transform" type="rotate" values="-60;40;-10;70;-60" dur={`${[3, 2, 1.5][i]}s`} repeatCount="indefinite" />
          </line>
        </g>
        {[0, 1, 2].map((k) => (
          <circle key={k} cx={64 + k * 8} cy={88} r={2.8} fill={k === i ? p.light : p.line}>
            <animate attributeName="opacity" values="1;0.25;1" dur={`${[1, 1.5, 2][k]}s`} begin={`-${k * 0.3}s`} repeatCount="indefinite" />
          </circle>
        ))}
      </LeftWall>
      {children}
      {/* Beacon */}
      <g>
        <circle cx={lampAt[0]} cy={lampAt[1] - 8} r="20" fill="url(#pp-glow)">
          <animate attributeName="opacity" values="0.15;1;0.15" dur="1s" begin={`-${i * 0.33}s`} repeatCount="indefinite" />
        </circle>
        <path d={`M${lampAt[0] - 8},${lampAt[1]} v-7 a8,8 0 0 1 16,0 v7 a8,4 0 0 1 -16,0 Z`} fill={p.light} stroke={p.line} strokeWidth="1.4" />
      </g>
    </g>
  );
}

/** Flat-pack tree: four half profiles meeting at the trunk, back pair first. */
function FlatTree({ x, y, p, k = 1 }: { x: number; y: number; p: P; k?: number }) {
  const prof: [number, number][] = [[0, 6.1], [0.75, 4.7], [0.4, 4.7], [1.2, 3.2], [0.7, 3.2], [1.65, 1.5], [1.2, 1.5], [1.95, 0.5], [0.3, 0.5], [0.3, 0.12], [0.9, 0.12], [0.9, 0], [0, 0]];
  const half = (dx: number, dy: number): P3[] => prof.map(([r, h]) => [x + dx * r * k, y + dy * r * k, h * k]);
  const f = { stroke: p.line, strokeWidth: 1.6, strokeLinejoin: 'round' as const };
  const dots: [number, number, number][] = [[1, 0, 4.85], [0, 1, 4.85], [1, 0, 3.35], [0, 1, 3.35], [1, 0, 1.7], [0, 1, 1.7], [1, 0, 0.7], [0, 1, 0.7]];
  const reach: Record<string, number> = { '4.85': 0.6, '3.35': 1.02, '1.7': 1.44, '0.7': 1.74 };
  const top = S([x, y, 6.1 * k]);
  const TIMES = '0;0.5;0.545;0.57;0.6;0.8;1';
  return (
    <g>
      <polygon points={poly(half(-1, 0))} fill={shade(p.wood, -0.34)} {...f} />
      <polygon points={poly(half(0, -1))} fill={shade(p.wood, -0.18)} {...f} />
      <polygon points={poly(half(0, 1))} fill={shade(p.wood, -0.22)} {...f} />
      <polygon points={poly(half(1, 0))} fill={p.wood} {...f} />
      {dots.map(([dx, dy, h], i) => {
        const r = reach[String(h)];
        const [a, b] = S([x + dx * r * k, y + dy * r * k, h * k]);
        return (
          <g key={i}>
            <circle cx={a} cy={b} r="19" fill="url(#pp-glow)">
              <Flicker dur={3} seed={i + 5} low={0.2} />
            </circle>
            <circle cx={a} cy={b} r="6" fill={i % 3 ? p.light : p.line} stroke={shade(p.wood, -0.5)} strokeWidth="1" />
          </g>
        );
      })}
      {/* The moment: the star flares, throws a ring and rays, and settles. */}
      <circle cx={top[0]} cy={top[1] - 8} r="110" fill="url(#pp-glow)" opacity="0.55">
        <animate attributeName="opacity" values="0.55;0.45;1;0.8;1;0.6;0.55" keyTimes={TIMES} dur={`${LOOP}s`} repeatCount="indefinite" />
        <animate attributeName="r" values="80;74;190;160;180;90;80" keyTimes={TIMES} dur={`${LOOP}s`} repeatCount="indefinite" />
      </circle>
      <circle cx={top[0]} cy={top[1] - 8} r="30" fill="none" stroke={p.light} strokeWidth="4" opacity="0">
        <animate attributeName="r" values="30;30;150;150" keyTimes="0;0.54;0.74;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;0;0.9;0;0" keyTimes="0;0.539;0.545;0.74;1" dur={`${LOOP}s`} repeatCount="indefinite" />
      </circle>
      <g transform={`translate(${top[0]} ${top[1] - 8})`}>
        <g>
          <animateTransform attributeName="transform" type="scale" values="1;0.92;1.55;1.3;1.42;1;1" keyTimes={TIMES} dur={`${LOOP}s`} repeatCount="indefinite" />
          <g stroke={p.light} strokeWidth="3.4" strokeLinecap="round" opacity="0">
            <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.54;0.555;0.66;1" dur={`${LOOP}s`} repeatCount="indefinite" />
            {Array.from({ length: 10 }, (_, i) => (
              <line key={i} x1="0" y1="-33" x2="0" y2="-46" transform={`rotate(${i * 36 + 18})`} />
            ))}
          </g>
          <path d={starPath(27)} fill={p.light} stroke={shade(p.light, -0.4)} strokeWidth="1.6" strokeLinejoin="round" />
          <path d={starPath(27)} fill={shade(p.light, 0.5)} clipPath="url(#pp-half)" />
        </g>
      </g>
    </g>
  );
}

/** Elf-sized fitter with a bobble hat. */
function Fitter({ x, y, p, coat, begin, children }: { x: number; y: number; p: P; coat: string; begin: number; children?: ReactNode }) {
  const [a, b] = S([x, y, 0]);
  const st = { stroke: p.line, strokeWidth: 1.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  return (
    <g transform={`translate(${a} ${b})`}>
      <ellipse cx="-3" cy="2" rx="19" ry="8" fill="#020A1C" opacity="0.32" />
      <path d="M-7,-14 V0 M6,-14 V0" stroke={shade(p.sheet, -0.55)} strokeWidth="8" strokeLinecap="round" />
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -2.5;0 0" dur="1s" begin={`-${begin}s`} repeatCount="indefinite" />
        <path d="M-14,-12 C-16,-34 -11,-44 0,-44 C11,-44 16,-34 14,-12 Q0,-6 -14,-12 Z" fill={coat} {...st} />
        <path d="M-9,-41 Q0,-34 9,-41 L10,-35 Q0,-28 -10,-35 Z" fill={p.ribbon} {...st} strokeWidth={1} />
        <circle cx="0" cy="-53" r="11.5" fill="#F0BE96" {...st} />
        <path d="M-12,-56 C-13,-74 13,-74 12,-56 Q0,-61 -12,-56 Z" fill={p.light} {...st} />
        <circle cx="0" cy="-73" r="5" fill={p.ribbon} {...st} strokeWidth={1.2} />
        <circle cx="3.5" cy="-51" r="1.5" fill="#1A2238" />
        <circle cx="9" cy="-52" r="1.5" fill="#1A2238" />
        {children}
      </g>
    </g>
  );
}

export default function PlansToPresents(p: P) {
  const ink = { stroke: p.line, strokeWidth: 1.6 };
  const f = { stroke: p.line, strokeWidth: 1.5, strokeLinejoin: 'round' as const };
  const [SX, SY] = [11.6, 5.9]; // half-size of the floor sheet
  const slat = STEP / RIDE / 4; // belt slats advance exactly one spacing per 0.25 s
  const rollEnd = 1.05;

  // Lights strung between the billboard and the tree.
  const A = S([-0.6, -4.6, 5.3]);
  const B = S([5.9, -4.3, 5.7]);
  const wire = (t: number): [number, number] => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t + Math.sin(Math.PI * t) * 46];

  const sawAt = S([CENTRES[0] + 0.1, -0.2, TALL + 0.22]);
  const spoolAt = S([CENTRES[2], 0, TALL + 1.05]);
  const pistonAt = S([CENTRES[1], 0, TALL + 0.22]);
  const chimney = S([CENTRES[1] - 0.7, -1.2, TALL + 1.5]);

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="pp-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id="pp-glow">
          <stop offset="0" stopColor={p.light} stopOpacity="0.9" />
          <stop offset="0.35" stopColor={p.light} stopOpacity="0.32" />
          <stop offset="1" stopColor={p.light} stopOpacity="0" />
        </radialGradient>
        <filter id="pp-soft" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <clipPath id="pp-half">
          <rect x="-40" y="-40" width="40" height="80" />
        </clipPath>
        <clipPath id="pp-belt">
          <polygon points={poly([[-10.6, -0.95, BELT], [VAN, -0.95, BELT], [VAN, 0.95, BELT], [-10.6, 0.95, BELT]])} />
        </clipPath>
        <clipPath id="pp-floor">
          <polygon points={poly([[-SX, -SY, 0], [SX, -SY, 0], [SX, SY, 0], [-SX, SY, 0]])} />
        </clipPath>
      </defs>

      {/* ── Backdrop: drafting paper with a compass rose of construction lines ── */}
      <rect width="1200" height="900" fill="url(#pp-sky)" />
      <g stroke={p.faint} fill="none" opacity="0.32">
        {Array.from({ length: 31 }, (_, i) => (
          <line key={`v${i}`} x1={i * 40} y1="0" x2={i * 40} y2="900" strokeWidth={i % 5 ? 0.6 : 1.3} />
        ))}
        {Array.from({ length: 23 }, (_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 40 + 10} x2="1200" y2={i * 40 + 10} strokeWidth={i % 5 ? 0.6 : 1.3} />
        ))}
      </g>
      <g transform="translate(168 716)" stroke={p.line} fill="none" strokeLinecap="round" opacity="0.5">
        <circle r="104" strokeWidth="1.4" strokeDasharray="9 7">
          <Spin dur={6} />
        </circle>
        <circle r="84" strokeWidth="1.2" />
        <circle r="38" strokeWidth="1.2" />
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <path key={a} transform={`rotate(${a})`} strokeWidth="4" d="M0,0 V-82 M0,-34 l17,-12 M0,-34 l-17,-12 M0,-54 l15,-11 M0,-54 l-15,-11 M0,-70 l9,-7 M0,-70 l-9,-7" />
        ))}
      </g>

      <g transform={`translate(${OX} ${OY}) scale(0.94)`}>
        {/* ── Floor: one giant plan ── */}
        <polygon points={poly([[-SX, SY + 0.4, -0.5], [SX + 0.4, SY + 0.4, -0.5], [SX + 0.4, -SY, -0.5], [SX + 1, SY + 1.4, -0.9], [-SX + 0.6, SY + 1.4, -0.9]])} fill="#020A1C" opacity="0.35" filter="url(#pp-soft)" />
        <IsoBox x={-SX} y={-SY} z={-0.28} w={SX * 2} d={SY * 2} h={0.28} color={p.sheet} u={U} ink={ink} />
        <g clipPath="url(#pp-floor)">
          <g stroke={p.faint} opacity="0.36">
            {Array.from({ length: 47 }, (_, i) => {
              const x = -SX + i * 0.5;
              const [a, b] = [S([x, -SY, 0]), S([x, SY, 0])];
              return <line key={`x${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} strokeWidth={i % 4 ? 0.6 : 1.3} />;
            })}
            {Array.from({ length: 24 }, (_, i) => {
              const y = -SY + i * 0.5;
              const [a, b] = [S([-SX, y, 0]), S([SX, y, 0])];
              return <line key={`y${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} strokeWidth={i % 4 ? 0.6 : 1.3} />;
            })}
          </g>
        </g>
        <polygon points={poly([[-SX + 0.4, -SY + 0.4, 0], [SX - 0.4, -SY + 0.4, 0], [SX - 0.4, SY - 0.4, 0], [-SX + 0.4, SY - 0.4, 0]])} fill="none" stroke={p.line} strokeWidth="2" />
        {/* Footprints, centre line and the running dimension in front of the line */}
        <g fill="none" stroke={p.line} strokeWidth="1.4" strokeDasharray="8 6" opacity="0.8">
          {CENTRES.map((c) => (
            <polygon key={c} points={poly([[c - HALF - 0.45, -DEEP - 0.45, 0], [c + HALF + 0.45, -DEEP - 0.45, 0], [c + HALF + 0.45, DEEP + 0.45, 0], [c - HALF - 0.45, DEEP + 0.45, 0]])} />
          ))}
        </g>
        <g stroke={p.line} strokeWidth="2" strokeLinecap="round">
          <line x1={S([CENTRES[0], 2.75, 0])[0]} y1={S([CENTRES[0], 2.75, 0])[1]} x2={S([CENTRES[2], 2.75, 0])[0]} y2={S([CENTRES[2], 2.75, 0])[1]} />
          {CENTRES.map((c) => {
            const [a, b] = S([c, 2.75, 0]);
            return <line key={c} x1={a - 10} y1={b + 4} x2={a + 10} y2={b - 4} strokeWidth="4" />;
          })}
        </g>
        {/* Title block lettered on the floor */}
        <Floor at={[6.4, 3.7, 0]}>
          <rect x="0" y="0" width="190" height="70" fill={p.sheet} stroke={p.line} strokeWidth="2" />
          <line x1="0" y1="44" x2="190" y2="44" stroke={p.line} strokeWidth="1.5" />
          <text x="12" y="34" fontFamily={FONT} fontWeight="900" fontSize="32" letterSpacing="1" fill={p.line}>{p.van}</text>
          <text x="12" y="61" fontFamily="'JetBrains Mono',ui-monospace,monospace" fontSize="15" fontWeight="700" fill={p.line}>{p.note}</text>
        </Floor>

        {/* ── Back row: billboard, timber, tree, lights ── */}
        <Shadow x={-7.4} y={-4.7} w={6.6} d={0.3} l={0.9} />
        {[-6.9, -1.4].map((x) => (
          <IsoBox key={x} x={x} y={-4.75} w={0.28} d={0.28} h={3} color={p.wood} u={U} ink={ink} />
        ))}
        <IsoBox x={-7.5} y={-4.75} z={2.3} w={6.9} d={0.25} h={2.5} color={p.wood} u={U} ink={ink} />
        <LeftWall at={[-7.5, -4.49, 4.8]}>
          <rect x="9" y="9" width="258" height="82" fill={p.sheet} stroke={p.line} strokeWidth="1.6" />
          <text x="138" y={66} textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize={Math.min(56, 480 / Math.max(8, p.sign.length))} letterSpacing="1" fill={p.line}>{p.sign}</text>
          {Array.from({ length: 24 }, (_, i) => {
            const x = i < 12 ? 9 + i * 23.45 : 9 + (i - 12) * 23.45;
            return (
              <circle key={i} cx={x} cy={i < 12 ? 5 : 95.5} r="3.6" fill={p.light}>
                <animate attributeName="opacity" values="1;0.25;1" dur="1s" begin={`-${((i % 4) * 0.25).toFixed(2)}s`} repeatCount="indefinite" />
              </circle>
            );
          })}
        </LeftWall>
        {/* Timber waiting to be cut */}
        <Shadow x={-10.6} y={-4.4} w={2.3} d={1.5} l={0.7} />
        {[0, 1, 2, 3, 4].map((i) => (
          <IsoBox key={i} x={-10.6 + (i % 2) * 0.12} y={-4.4 + (i % 3) * 0.06} z={i * 0.24} w={2.2} d={1.4} h={0.2} color={shade(p.wood, i % 2 ? 0.1 : -0.05)} u={U} ink={ink} />
        ))}
        {/* Finished presents behind the line */}
        <Shadow x={0.9} y={-4.8} w={2.6} d={1.5} l={0.8} />
        <Gift x={1.5} y={-4.1} z={0} s={1.3} h={1.2} p={p} c={p.gift} rib={p.ribbon} />
        <Gift x={2.9} y={-3.9} z={0} s={1.05} h={1.7} p={p} c={p.wood} rib={p.gift} />

        <Shadow x={5} y={-4.6} w={2.4} d={1.2} l={1.5} />
        <path d={`M${A.join(',')} ${Array.from({ length: 20 }, (_, i) => `L${wire((i + 1) / 20).map((v) => v.toFixed(1)).join(',')}`).join(' ')}`} fill="none" stroke={p.line} strokeWidth="1.6" />
        {Array.from({ length: 9 }, (_, i) => {
          const [a, b] = wire((i + 0.7) / 9.4);
          return (
            <g key={i}>
              <circle cx={a} cy={b + 8} r="17" fill="url(#pp-glow)">
                <animate attributeName="opacity" values="1;0.2;1" dur="1.5s" begin={`-${((i % 3) * 0.5).toFixed(1)}s`} repeatCount="indefinite" />
              </circle>
              <path d={`M${a - 4},${b + 3} h8 l1.5,6 a5.5,5.5 0 1 1 -11,0 Z`} fill={i % 2 ? p.line : p.light} stroke={shade(p.sheet, -0.3)} strokeWidth="0.8" />
            </g>
          );
        })}
        <FlatTree x={6.9} y={-4.1} p={p} />

        {/* ── Belt ── */}
        <Shadow x={-10.6} y={-0.95} w={VAN + 10.6} d={1.9} l={0.9} />
        {[-10.2, -8.4, -4, -3.4, 1, 1.5, 5.6, 6.9].map((x) => (
          <IsoBox key={x} x={x} y={0.55} w={0.22} d={0.22} h={0.6} color={shade(p.machine, -0.35)} u={U} ink={ink} />
        ))}
        <IsoBox x={-10.6} y={-0.95} z={0.55} w={VAN + 10.6} d={1.9} h={0.45} color={shade(p.machine, -0.42)} u={U} ink={ink} />
        <g clipPath="url(#pp-belt)">
          <g stroke={p.faint} strokeWidth="1.3" opacity="0.55">
            <animateTransform attributeName="transform" type="translate" values={`0 0;${(slat * C30 * U).toFixed(3)} ${((slat / 2) * U).toFixed(3)}`} dur="0.25s" repeatCount="indefinite" />
            {Array.from({ length: 32 }, (_, i) => {
              const x = -11.2 + i * slat;
              const [a, b] = [S([x, -0.95, BELT]), S([x, 0.95, BELT])];
              return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />;
            })}
          </g>
        </g>
        <LeftWall at={[-10.6, 0.96, 0.92]}>
          {Array.from({ length: 24 }, (_, i) => (
            <circle key={i} cx={14 + i * 31} cy={6} r="4" fill={p.line} opacity="0.85" />
          ))}
        </LeftWall>

        {/* The roll of plans feeding the belt: discs stacked along y make a lying cylinder */}
        <g>
          <IsoBox x={-11.15} y={-1.25} w={0.9} d={0.2} h={1.9} color={p.machine} u={U} ink={ink} />
          {Array.from({ length: 22 }, (_, i) => (
            <LeftWall key={i} at={[-10.7, -rollEnd + (i / 21) * rollEnd * 2, 1.85]}>
              <circle r={U * 0.72} fill={shade(p.sheet, i === 0 ? 0 : 0.24)} />
            </LeftWall>
          ))}
          <LeftWall at={[-10.7, rollEnd, 1.85]}>
            <circle r={U * 0.72} fill={p.ribbon} stroke={p.line} strokeWidth="1.6" />
            <g>
              <Spin dur={2} />
              <path d={Array.from({ length: 60 }, (_, i) => { const a = i * 0.42; const r = 6 + i * 0.36; return `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`; }).join('')} fill="none" stroke={p.gift} strokeWidth="1.6" />
              <circle r="5.5" fill={p.gift} />
            </g>
          </LeftWall>
        </g>

        {/* ── Items and machines, back to front along the belt ── */}
        <Ride from={-11.1} clipX={-10.25} id="pp-c0" lag={0.95} tall={1.2}>
          <polygon points={poly([[-0.85, -0.75, 1.03], [0.85, -0.75, 1.03], [0.85, 0.75, 1.03], [-0.85, 0.75, 1.03]])} fill={p.ribbon} {...f} />
          <Floor at={[0, 0, 1.04]}>
            <g fill="none" stroke={p.gift} strokeWidth="2.6" strokeLinejoin="round">
              <rect x="-28" y="-24" width="56" height="48" strokeWidth="1.6" />
              <path d={starPath(19)} />
              <circle r="21" strokeWidth="1" />
            </g>
          </Floor>
        </Ride>

        <Machine c={CENTRES[0]} i={0} label={p.step1} p={p}>
          {/* Saw blade turning in a slot on the roof, with chips flying off */}
          <g transform={`matrix(${C30} 0.5 0 1 ${sawAt[0]} ${sawAt[1]})`}>
            <clipPath id="pp-saw">
              <rect x="-60" y="-60" width="120" height="60" />
            </clipPath>
            <g clipPath="url(#pp-saw)">
              <g>
                <Spin dur={1} />
                <path d={gearPath(40, 16)} fill={p.line} stroke={shade(p.machine, -0.4)} strokeWidth="1.4" />
                <circle r="13" fill={p.light} />
                {[0, 120, 240].map((a) => (
                  <circle key={a} cx="24" cy="0" r="4" fill={shade(p.machine, -0.4)} transform={`rotate(${a})`} />
                ))}
              </g>
            </g>
          </g>
          {Array.from({ length: 7 }, (_, i) => (
            <rect key={i} x={sawAt[0] + 26} y={sawAt[1] - 14} width="5" height="3.4" fill={p.wood} opacity="0">
              <animateTransform attributeName="transform" type="translate" values={`0 0;${18 + rand(i * 3) * 24} ${-24 - rand(i * 5) * 26};${40 + rand(i * 3) * 40} ${6 + rand(i * 7) * 18}`} dur="1s" begin={`-${(i / 7).toFixed(2)}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="1;1;0" dur="1s" begin={`-${(i / 7).toFixed(2)}s`} repeatCount="indefinite" />
            </rect>
          ))}
        </Machine>
        <Ride from={CENTRES[0]} clipX={CENTRES[0] + HALF} id="pp-c1" lag={1.05}>
          {[0, 1, 2, 3].map((i) => (
            <IsoBox key={i} x={-0.72 + (i % 2) * 0.08} y={-0.66 + (i % 2) * 0.1} z={BELT + i * 0.2} w={1.4} d={1.2} h={0.15} color={shade(p.wood, i % 2 ? 0.14 : 0)} u={U} ink={ink} />
          ))}
        </Ride>

        <Machine
          c={CENTRES[1]}
          i={1}
          label={p.step2}
          p={p}
        >
          {/* Chimney with steam, and a mallet on a piston */}
          <IsoCylinder x={CENTRES[1] - 0.7} y={-1.2} z={TALL + 0.22} r={0.26} h={1.25} color={p.machine} u={U} ink={ink} />
          {[0, 1, 2].map((k) => (
            <circle key={k} cx={chimney[0]} cy={chimney[1]} r="6" fill={p.line} opacity="0">
              <animate attributeName="cy" values={`${chimney[1]};${chimney[1] - 74}`} dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
              <animate attributeName="cx" values={`${chimney[0]};${chimney[0] - 20}`} dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
              <animate attributeName="r" values="6;19" dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.7;0" dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
            </circle>
          ))}
          <ellipse cx={pistonAt[0]} cy={pistonAt[1] + 6} rx="30" ry="16" fill={shade(p.machine, -0.35)} stroke={p.line} strokeWidth="1.5" />
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 -20;0 0;0 -4;0 0;0 -20" keyTimes="0;0.28;0.4;0.5;1" dur="1s" repeatCount="indefinite" />
            <rect x={pistonAt[0] - 6} y={pistonAt[1] - 44} width="12" height="50" fill={p.line} stroke={shade(p.machine, -0.3)} strokeWidth="1.2" />
            <IsoBox x={CENTRES[1] - 0.6} y={-0.35} z={TALL + 1.05} w={1.2} d={0.7} h={0.6} color={p.wood} u={U} ink={ink} />
          </g>
        </Machine>
        <Ride from={CENTRES[1]} clipX={CENTRES[1] + HALF} id="pp-c2" lag={0.95}>
          <IsoBox x={-0.66} y={-0.66} z={BELT} w={1.32} d={1.32} h={1.12} color={p.wood} u={U} ink={ink} />
          {/* Finger joints on the corner, plus a stamped star */}
          {[0, 1, 2, 3].map((i) => (
            <polygon key={i} points={poly([[0.66, 0.46, BELT + 0.07 + i * 0.27], [0.66, 0.66, BELT + 0.07 + i * 0.27], [0.66, 0.66, BELT + 0.2 + i * 0.27], [0.66, 0.46, BELT + 0.2 + i * 0.27]])} fill={shade(p.wood, -0.5)} />
          ))}
          <LeftWall at={[-0.05, 0.665, BELT + 0.56]}>
            <path d={starPath(14)} fill="none" stroke={shade(p.wood, -0.6)} strokeWidth="2.2" strokeLinejoin="round" />
          </LeftWall>
        </Ride>

        <Machine c={CENTRES[2]} i={2} label={p.step3} p={p}>
          {/* Ribbon spool on brackets, unwinding into the roof */}
          <polygon points={poly([[CENTRES[2] - 0.12, -0.95, TALL + 0.22], [CENTRES[2] + 0.12, -0.95, TALL + 0.22], [CENTRES[2] + 0.12, -0.95, TALL + 1.2], [CENTRES[2] - 0.12, -0.95, TALL + 1.2]])} fill={p.machine} {...f} />
          <LeftWall at={[CENTRES[2], -0.72, TALL + 1.05]}>
            <circle r="37" fill={shade(p.wood, -0.25)} stroke={p.line} strokeWidth="1.5" />
          </LeftWall>
          {Array.from({ length: 16 }, (_, i) => (
            <LeftWall key={i} at={[CENTRES[2], -0.65 + (i / 15) * 1.25, TALL + 1.05]}>
              <circle r="29" fill={i % 4 === 3 ? shade(p.light, -0.18) : p.light} />
            </LeftWall>
          ))}
          <LeftWall at={[CENTRES[2], 0.68, TALL + 1.05]}>
            <circle r="37" fill={p.wood} stroke={p.line} strokeWidth="1.5" />
            <g>
              <Spin dur={2} />
              {[0, 72, 144, 216, 288].map((a) => (
                <circle key={a} cx="0" cy="-22" r="6.5" fill={shade(p.wood, -0.45)} transform={`rotate(${a})`} />
              ))}
              <circle r="6" fill={p.line} />
            </g>
          </LeftWall>
          <path d={`M${spoolAt[0] + 40},${spoolAt[1] + 24} q10,16 -4,26`} fill="none" stroke={p.light} strokeWidth="7" />
        </Machine>
        <Ride from={CENTRES[2]} clipX={CENTRES[2] + HALF} id="pp-c3" lag={0.9} tall={3.1}>
          <Gift x={0} y={0} z={BELT} s={1.34} h={1.28} p={p} c={p.gift} rib={p.ribbon} star />
        </Ride>

        {/* ── Van ── */}
        <Shadow x={VAN} y={-1.35} w={5} d={2.7} l={0.9} />
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 1.6;0 0" dur="0.5s" repeatCount="indefinite" />
          <IsoBox x={VAN} y={-1.35} z={0.5} w={3} d={2.7} h={2.95} color={p.ribbon} u={U} ink={{ stroke: shade(p.sheet, -0.2), strokeWidth: 1.6 }} />
          <polygon points={poly([[VAN, 1.36, 0.95], [VAN + 3, 1.36, 0.95], [VAN + 3, 1.36, 1.25], [VAN, 1.36, 1.25]])} fill={p.light} />
          <LeftWall at={[VAN + 1.5, 1.36, 1.72]}>
            <text x="0" y="0" textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize={Math.min(50, 172 / Math.max(3, p.van.length))} letterSpacing="1" fill={p.gift}>{p.van}</text>
          </LeftWall>
          <IsoBox x={VAN + 3} y={-1.25} z={0.5} w={1.55} d={2.5} h={1.05} color={p.machine} u={U} ink={ink} />
          <IsoBox x={VAN + 3} y={-1.2} z={1.55} w={1.0} d={2.4} h={0.95} color={p.machine} u={U} ink={ink} />
          <polygon points={poly([[VAN + 4, -1.05, 1.65], [VAN + 4, 1.05, 1.65], [VAN + 4, 1.05, 2.38], [VAN + 4, -1.05, 2.38]])} fill={shade(p.sheet, -0.3)} {...f} />
          <polygon points={poly([[VAN + 3.15, 1.21, 1.65], [VAN + 3.85, 1.21, 1.65], [VAN + 3.85, 1.21, 2.38], [VAN + 3.15, 1.21, 2.38]])} fill={shade(p.sheet, -0.3)} {...f} />
          {[-0.95, 0.7].map((y) => {
            const [a, b] = S([VAN + 4.56, y + 0.12, 1.05]);
            return (
              <g key={y}>
                <circle cx={a} cy={b} r="26" fill="url(#pp-glow)" opacity="0.8" />
                <ellipse cx={a} cy={b} rx="6" ry="7.5" fill={p.light} stroke={p.line} strokeWidth="1.3" />
              </g>
            );
          })}
        </g>
        {[VAN + 0.75, VAN + 3.75].map((x) => (
          <LeftWall key={x} at={[x, 1.42, 0.5]}>
            <circle r="21" fill={shade(p.sheet, -0.6)} stroke={p.line} strokeWidth="1.6" />
            <circle r="9" fill={p.line} />
          </LeftWall>
        ))}

        {/* ── Front: fitters, tools, presents ── */}
        <Fitter x={-3.6} y={3.2} p={p} coat={p.gift} begin={0}>
          <path d="M11,-30 L24,-24" stroke={p.gift} strokeWidth="8" strokeLinecap="round" />
          <g transform="translate(24 -30)">
            <polygon points="-9,-7 11,4 11,22 -9,11" fill={p.ribbon} stroke={p.gift} strokeWidth="1.4" />
            <path d="M-5,0 L7,6.6 M-5,5 L7,11.6 M-5,10 L3,14.4" stroke={p.gift} strokeWidth="1.4" />
          </g>
        </Fitter>
        <Fitter x={1.5} y={3.5} p={p} coat={p.machine} begin={0.5}>
          <g>
            <animateTransform attributeName="transform" type="rotate" values="0 12 -34;-24 12 -34;0 12 -34" dur="1s" repeatCount="indefinite" />
            <path d="M12,-34 L24,-50" stroke={p.machine} strokeWidth="8" strokeLinecap="round" />
            <circle cx="25" cy="-52" r="4.6" fill="#F0BE96" stroke={p.line} strokeWidth="1.2" />
          </g>
        </Fitter>

        {/* Giant pencil lying on the plan, at the end of the line it's drawing */}
        <g>
          <Shadow x={-9.6} y={4.1} w={4.6} d={0.4} l={0.4} />
          <IsoBox x={-9.4} y={4} z={0} w={3.6} d={0.44} h={0.4} color={p.light} u={U} ink={ink} />
          <IsoBox x={-9.95} y={4} z={0} w={0.55} d={0.44} h={0.4} color={p.gift} u={U} ink={ink} />
          <polygon points={poly([[-5.8, 4, 0.4], [-5.8, 4.44, 0.4], [-4.75, 4.22, 0.08]])} fill={shade(p.wood, 0.25)} {...f} />
          <polygon points={poly([[-5.8, 4.44, 0], [-5.8, 4.44, 0.4], [-4.75, 4.22, 0.08]])} fill={shade(p.wood, -0.2)} {...f} />
          <polygon points={poly([[-5.05, 4.16, 0.17], [-5.05, 4.29, 0.12], [-4.7, 4.22, 0.06]])} fill={shade(p.sheet, -0.5)} />
          {(() => {
            const [a, b] = S([-4.7, 4.22, 0.02]);
            const [c, d] = S([-1.1, 4.22, 0.02]);
            return (
              <line x1={a} y1={b} x2={c} y2={d} stroke={p.line} strokeWidth="3" strokeLinecap="round" pathLength={1} strokeDasharray="1 1">
                <animate attributeName="stroke-dashoffset" values="1;0;0;1" keyTimes="0;0.35;0.85;1" dur="6s" begin="-3s" repeatCount="indefinite" />
              </line>
            );
          })()}
        </g>

        <Shadow x={3.4} y={3.2} w={2.4} d={1.7} l={0.6} />
        <Gift x={3.9} y={3.7} z={0} s={1.25} h={1.1} p={p} c={p.gift} rib={p.light} />
        <Gift x={5.3} y={3.6} z={0} s={1.0} h={0.8} p={p} c={p.machine} rib={p.ribbon} />
        <Gift x={4.7} y={4.8} z={0} s={0.9} h={0.75} p={p} c={p.wood} rib={p.gift} />
      </g>

      {/* ── Snow, in front of everything ── */}
      {p.snow && (
        <g stroke={p.line} strokeLinecap="round">
          {Array.from({ length: 34 }, (_, i) => {
            const near = rand(i * 2.7);
            const s = 3 + near * 6;
            const x = rand(i * 5.3) * 1200;
            const dur = near > 0.55 ? 3 : 6;
            return (
              <g key={i} strokeWidth={1.2 + near} opacity={0.35 + near * 0.4}>
                <animateTransform attributeName="transform" type="translate" values={`${x.toFixed(0)} -20;${(x + (rand(i * 9.1) - 0.5) * 80).toFixed(0)} 920`} dur={`${dur}s`} begin={`-${(rand(i * 7.7) * dur).toFixed(2)}s`} repeatCount="indefinite" />
                {[0, 60, 120].map((a) => (
                  <line key={a} x1={-s} x2={s} y1="0" y2="0" transform={`rotate(${a})`} />
                ))}
              </g>
            );
          })}
        </g>
      )}
    </svg>
  );
}
