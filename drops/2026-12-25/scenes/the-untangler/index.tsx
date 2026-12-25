import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text, toggle } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Face, IsoBox, IsoCylinder, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'The Untangler',
  description:
    'Landing-page hero for a help desk: knotted questions drop into a machine, rollers pull them straight, and answers ride a belt to be stamped and filed as solved while an agent in a headset runs it all. Loops seamlessly.',
  tags: ['hero', 'support', 'help desk', 'isometric', 'machine', 'memphis', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1, 0.5 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  sign: text('Machine sign').default('UNKNOT'),
  tray: text('Tray label').default('SOLVED'),
  background: color('Background').default('#FFF6E9'),
  wall: color('Wall arch').default('#FFDCCB'),
  floor: color('Floor').default('#FFF1E2'),
  floor2: color('Floor tiles').default('#FFC9B8'),
  ink: color('Ink').default('#1A1A2E'),
  machine: color('Machine').default('#00B3A4'),
  cord: color('Cord').default('#FF6F91'),
  pop: color('Hopper & bell').default('#FFC93C'),
  lit: toggle('Lights on (night)').default(false),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'night-shift': { background: '#1B0B33', wall: '#35155C', floor: '#5B3A8C', floor2: '#472A75', ink: '#0E0420', machine: '#2BC4B6', cord: '#FF5C9A', pop: '#FFD23F', lit: true },
  dusk: { background: '#FFB59A', wall: '#FF8E7A', floor: '#FFE3C9', floor2: '#F7B08A', ink: '#3A1030', machine: '#7A5BD6', cord: '#FF4F7B', pop: '#FFD166' },
  riso: { background: '#F4EFE6', wall: '#CFE3F3', floor: '#FBF7EF', floor2: '#FFD0EC', ink: '#1F2A6B', machine: '#4AA6E0', cord: '#FF48B0', pop: '#FFE800' },
  'mid-century': { background: '#F4E9D8', wall: '#E6CFA8', floor: '#FAF2E4', floor2: '#DDBf94', ink: '#2E2A24', machine: '#3F8F88', cord: '#D96C3D', pop: '#E9B44C', sign: 'FERNWAY', tray: 'DONE' },
};

type P = z.infer<typeof schema>;

const U = 42;
const OX = 552;
const OY = 326;
const LOOP = scene.loop;
const C30 = Math.cos(Math.PI / 6);
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const soft = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;
const CREAM = '#FFF6E9';

/** Children drawn flat on a wall that faces front-left (plane y = const); px units, y up is negative. */
const LeftWall = ({ at, children }: { at: P3; children: ReactNode }) => <g transform={`translate(${S(at).join(' ')}) matrix(${C30} 0.5 0 1 0 0)`}>{children}</g>;
/** Same for a wall facing front-right (plane x = const), starting at its near-left edge. */
const RightWall = ({ at, children }: { at: P3; children: ReactNode }) => <g transform={`translate(${S(at).join(' ')}) matrix(${C30} -0.5 0 1 0 0)`}>{children}</g>;
/** Children drawn flat on a horizontal plane: local x runs along world x, local y along world y. */
const Flat = ({ at, children }: { at: P3; children: ReactNode }) => <g transform={`translate(${S(at).join(' ')}) matrix(${C30} 0.5 ${-C30} 0.5 0 0)`}>{children}</g>;

/** Overhand knot as a path, with two loose ends. */
function knotPath(r: number) {
  const cut = 0.45;
  const out: string[] = [`${(r * 1.05).toFixed(1)} ${(r * 0.95).toFixed(1)}`];
  for (let i = 0; i <= 44; i++) {
    const t = Math.PI / 3 + cut + (i / 44) * (Math.PI * 2 - cut * 2);
    const x = (Math.sin(t) + 2 * Math.sin(2 * t)) / 3, y = (Math.cos(t) - 2 * Math.cos(2 * t)) / 3;
    out.push(`${(r * (x * 0.5 - y * 0.866)).toFixed(1)} ${(r * (x * 0.866 + y * 0.5)).toFixed(1)}`);
  }
  out.push(`${(-r * 0.95).toFixed(1)} ${(r * 1.05).toFixed(1)}`);
  return `M${out.join('L')}`;
}
function Knot({ r, w, c, ink }: { r: number; w: number; c: string; ink: string }) {
  const d = knotPath(r);
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={ink} strokeWidth={w + 5} />
      <path d={d} stroke={c} strokeWidth={w} />
      <path d={d} stroke={ink} strokeOpacity="0.3" strokeWidth={w * 0.55} strokeDasharray="2 11" strokeLinecap="butt" />
    </g>
  );
}

/** Cone or drum foot with an outline. */
function Drum({ x, y, z = 0, r, h, stripes, a, b, ink }: { x: number; y: number; z?: number; r: number; h: number; stripes: number; a: string; b: string; ink: string }) {
  return (
    <g>
      {Array.from({ length: stripes }, (_, i) => (
        <IsoCylinder key={i} x={x} y={y} z={z + (i * h) / stripes} r={r} h={h / stripes} color={i % 2 ? b : a} u={U} ink={{ stroke: ink, strokeWidth: 2 }} />
      ))}
    </g>
  );
}

/** Little person: legs, coat, head, hair and an optional headset. (x, y) is where they stand. */
function Person({ x, y, z = 0, coat, skin, hair, headset, ink, dur, flip = 1, children }: { x: number; y: number; z?: number; coat: string; skin: string; hair: string; headset?: string; ink: string; dur: number; flip?: 1 | -1; children?: ReactNode }) {
  const [cx, cy] = S([x, y, z]);
  return (
    <g transform={`translate(${cx} ${cy}) scale(${flip} 1)`} stroke={ink} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx="0" cy="2" rx="26" ry="12" fill={ink} opacity="0.22" stroke="none" />
      <path d="M-8-34V-3H-14M8-34V0H2" fill="none" strokeWidth="7" />
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur={`${dur}s`} repeatCount="indefinite" {...soft} />
        <path d="M-18-32Q-20-78 0-80Q20-78 18-32Q0-24-18-32Z" fill={coat} />
        <path d="M-15-52H15M-17-42H17" stroke={ink} strokeWidth="2" opacity="0.5" />
        {children}
        <circle cx="0" cy="-94" r="16" fill={skin} />
        <path d="M-16-94Q-18-114 0-114Q18-114 16-95Q8-104-2-103Q-10-103-16-94Z" fill={hair} />
        <circle cx="-5" cy="-93" r="1.6" fill={ink} stroke="none" />
        <circle cx="6" cy="-93" r="1.6" fill={ink} stroke="none" />
        <path d="M-3-86Q1-83 5-86" fill="none" strokeWidth="2" />
        {headset && (
          <g>
            <path d="M-17-94A17.500 18 0 0 1 17-94" fill="none" stroke={ink} strokeWidth="7" />
            <path d="M-17-94A17.500 18 0 0 1 17-94" fill="none" stroke={headset} strokeWidth="3.500" />
            <rect x="-22" y="-100" width="9" height="15" rx="4" fill={headset} />
            <rect x="13" y="-100" width="9" height="15" rx="4" fill={headset} />
            <path d="M-17-85Q-14-78-5-80" fill="none" />
            <circle cx="-4" cy="-80" r="2.600" fill={headset} />
          </g>
        )}
      </g>
    </g>
  );
}

function Tag({ x, y, w, h, fill, ink, tail = -1, children, dur }: { x: number; y: number; w: number; h: number; fill: string; ink: string; tail?: 1 | -1; children: ReactNode; dur: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g strokeLinejoin="round">
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -5;0 0" dur={`${dur}s`} repeatCount="indefinite" {...soft} />
        {[5, 0].map((d) => (
          <path key={d} transform={`translate(${d} ${d})`} d={`M0 0H${w}V${h}H${w / 2 + 10}L${w / 2 + tail * 6} ${h + 15}L${w / 2 - 8} ${h}H0Z`} fill={d ? ink : fill} stroke={ink} strokeWidth="3" />
        ))}
        {children}
      </g>
    </g>
  );
}

const HOP = { x0: 2.3, x1: 5.7, y0: 1.9, y1: 5.1, z0: 4, z1: 5.7 };
const STEP = 2.05; // distance a card travels per 2 s beat
const PRESS = 8.55;
const BELT = { x0: 6, x1: 11.4, y0: 2.75, y1: 4.25, z: 1.2 };

export default function TheUntangler(p: P) {
  const ink = { stroke: p.ink, strokeWidth: 2.2 };
  const out = p.lit ? shade(p.background, 0.62) : p.ink; // squiggles on the backdrop
  const [hx, hy] = S([4, 3.5, HOP.z1]);
  const step = `${(STEP * C30 * U).toFixed(2)} ${((STEP / 2) * U).toFixed(2)}`;
  const [px, py] = S([5.35, 2.35, 5.3]);
  const [bx, by] = S([PRESS, 2.45, 4.3]);
  const [ax, ay] = S([2.9, 7.4, 0]);
  const [ux, uy] = S([10.4, 7.6, 0]);

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <pattern id="tu-lam" width="116" height="102" patternUnits="userSpaceOnUse">
          <g fill="none" stroke={out} strokeOpacity={p.lit ? 0.22 : 0.15} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 27l11-11 10 12 11-11M70 17l6 14 13-5 5 15M27 75l13-7 5 14 15-6M88 73l-4 14 15 1-3 10" />
          </g>
        </pattern>
        <pattern id="tu-side" width="60" height="40" patternUnits="userSpaceOnUse">
          <path d="M6 14l6-7 6 7 6-7M36 30l7-5 4 8 8-4" fill="none" stroke={CREAM} strokeOpacity="0.8" strokeWidth="3.600" strokeLinecap="round" strokeLinejoin="round" />
        </pattern>
        <clipPath id="tu-belt">
          <polygon points={poly([[BELT.x0, BELT.y0, BELT.z], [BELT.x1, BELT.y0, BELT.z], [BELT.x1, BELT.y1, BELT.z], [BELT.x0, BELT.y1, BELT.z]])} />
        </clipPath>
        <clipPath id="tu-port">
          <rect x="16" y="-118" width="92" height="84" rx="10" />
        </clipPath>
        <clipPath id="tu-hop">
          <path d={`M-400-900H1200V${hy}L${S([HOP.x1, HOP.y0, HOP.z1]).join(' ')}L${S([HOP.x1, HOP.y1, HOP.z1]).join(' ')}L${S([HOP.x0, HOP.y1, HOP.z1]).join(' ')}L-400 ${hy}Z`} />
        </clipPath>
        <filter id="tu-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <filter id="tu-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
      </defs>

      {/* ── Wall ── */}
      <rect width="1200" height="900" fill={p.background} />
      <path d="M168 900V470A432 432 0 0 1 1032 470V900Z" fill={p.wall} />
      <path d="M168 900V470A432 432 0 0 1 1032 470V900Z" fill="url(#tu-lam)" />
      {/* Big loose squiggles, each on its own slow drift */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {[
          { x: 90, y: 200, c: p.machine, d: 'M0 0l26-26 24 28 26-26 24 28', dur: 6, r: -14 },
          { x: 1010, y: 130, c: p.cord, d: 'M0 0q18-34 36 0t36 0t36 0', dur: 6, r: 12 },
          { x: 62, y: 700, c: p.cord, d: 'M0 0q18-34 36 0t36 0', dur: 3, r: 18 },
          { x: 1082, y: 640, c: p.pop, d: 'M0 0l22-24 22 26 22-24', dur: 3, r: -20 },
        ].map((q, i) => (
          <g key={i} transform={`translate(${q.x} ${q.y}) rotate(${q.r})`}>
            <g>
              <animateTransform attributeName="transform" type="translate" values="0 0;6 -14;0 0" dur={`${q.dur}s`} begin={`-${i * 0.7}s`} repeatCount="indefinite" {...soft} />
              <path d={q.d} stroke={p.ink} strokeWidth="19" />
              <path d={q.d} stroke={q.c} strokeWidth="12" />
            </g>
          </g>
        ))}
      </g>

      <g transform={`translate(${OX} ${OY})`}>
        {/* ── Floor slab ── */}
        <polygon points={poly([[0, 10, -1.1], [13.6, 10, -1.1], [13.6, 0, -1.1], [14.6, 1, -1.8], [14.6, 11, -1.8], [1, 11, -1.8]])} fill={p.ink} opacity="0.28" filter="url(#tu-blur)" />
        <IsoBox x={0} y={0} z={-0.95} w={13.6} d={10} h={0.95} color={p.ink} u={U} ink={ink} />
        <LeftWall at={[0, 10, 0]}><rect y="0" width={13.6 * U} height={0.95 * U} fill="url(#tu-side)" /></LeftWall>
        <RightWall at={[13.6, 10, 0]}><rect y="0" width={10 * U} height={0.95 * U} fill="url(#tu-side)" /></RightWall>
        <Face u={U} ink={ink} fill={p.floor} p={[[0, 0, 0], [13.6, 0, 0], [13.6, 10, 0], [0, 10, 0]]} />
        {Array.from({ length: 70 }, (_, k) => [k % 14, Math.floor(k / 14)] as const).filter(([i, j]) => (i + j) % 2 === 0).map(([i, j]) => {
          const x1 = Math.min(13.6, i + 1);
          return <polygon key={`${i}-${j}`} points={poly([[i, j * 2, 0], [x1, j * 2, 0], [x1, j * 2 + 2, 0], [i, j * 2 + 2, 0]])} fill={p.floor2} />;
        })}
        <polygon points={poly([[0, 0, 0], [13.6, 0, 0], [13.6, 10, 0], [0, 10, 0]])} fill="none" stroke={p.ink} strokeWidth="2.4" />
        {/* Cast shadows, light from upper right */}
        <g fill={p.ink} opacity="0.3" filter="url(#tu-blur)">
          <polygon points={poly([[1.6, 5.4, 0], [6.2, 5.4, 0], [6.4, 6.9, 0], [1.1, 6.9, 0]])} />
          <polygon points={poly([[6.4, 4.1, 0], [13, 4.1, 0], [13, 5.3, 0], [6.2, 5.3, 0]])} />
        </g>
        {p.lit && <ellipse cx={S([5, 7, 0])[0]} cy={S([5, 7, 0])[1]} rx="250" ry="120" fill={p.cord} opacity="0.3" filter="url(#tu-glow)" />}

        {/* ── Back right: totem lamp ── */}
        <Drum x={11.7} y={1.1} r={0.42} h={0.9} stripes={4} a={p.ink} b={CREAM} ink={p.ink} />
        <IsoCylinder x={11.7} y={1.1} z={0.9} r={0.62} h={0.22} color={p.pop} u={U} ink={ink} />
        <IsoCylinder x={11.7} y={1.1} z={1.12} r={0.12} h={1.7} color={p.machine} u={U} ink={ink} />
        {(() => {
          const [x, y] = S([11.7, 1.1, 3.25]);
          return (
            <g stroke={p.ink} strokeWidth="2.4">
              <circle cx={x} cy={y} r="62" fill={p.pop} stroke="none" opacity={p.lit ? 0.55 : 0.3} filter="url(#tu-glow)">
                <animate attributeName="opacity" values={p.lit ? '0.5;0.75;0.5' : '0.2;0.42;0.2'} dur="3s" repeatCount="indefinite" />
              </circle>
              <circle cx={x} cy={y} r="24" fill={p.lit ? '#FFF3C4' : CREAM} />
              <path d={`M${x - 34} ${y - 16}L${x} ${y - 58}L${x + 34} ${y - 16}Q${x} ${y - 2} ${x - 34} ${y - 16}Z`} fill={p.cord} strokeLinejoin="round" />
            </g>
          );
        })()}

        {/* ── Crate of knots still waiting ── */}
        <IsoBox x={0.15} y={4.95} w={1.7} d={1.7} h={0.95} color={p.machine} u={U} ink={ink} />
        <Face u={U} ink={ink} fill={p.ink} p={[[0.27, 5.07, 0.95], [1.73, 5.07, 0.95], [1.73, 6.53, 0.95], [0.27, 6.53, 0.95]]} />
        {[[0.85, 5.5, p.cord, 21], [1.35, 5.9, p.pop, 18], [0.65, 6.15, p.cord, 18]].map(([x, y, c, r], i) => {
          const [kx, ky] = S([x as number, y as number, 1.25]);
          return (
            <g key={i} transform={`translate(${kx} ${ky}) rotate(${i * 70 - 30})`}>
              <Knot r={r as number} w={7} c={c as string} ink={p.ink} />
            </g>
          );
        })}
        <LeftWall at={[0.15, 6.65, 0]}>
          <path d="M8-34H63M8-6H63" stroke={p.ink} strokeWidth="2.400" />
          <text x="36" y="-13" textAnchor="middle" fontFamily="'Chakra Petch',system-ui,sans-serif" fontWeight="700" fontSize="22" fill={p.ink}>???</text>
        </LeftWall>

        {/* ── The machine ── */}
        <IsoBox x={2} y={2} w={4} d={3} h={4} color={p.machine} u={U} ink={ink} />
        {/* exhaust pipe that puffs out squiggles */}
        <Drum x={5.35} y={2.35} z={4} r={0.24} h={1.3} stripes={5} a={p.ink} b={CREAM} ink={p.ink} />
        {[0, 1, 2].map((k) => (
          <g key={k} opacity="0">
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.6;1" dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
            <animateTransform attributeName="transform" type="translate" values={`${px} ${py};${px + 26} ${py - 62};${px + 20} ${py - 130}`} dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
            <path d="M-11 4l8-9 7 9 8-9" fill="none" stroke={p.ink} strokeWidth="8.500" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M-11 4l8-9 7 9 8-9" fill="none" stroke={k === 1 ? p.pop : p.cord} strokeWidth="4.500" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}

        {/* Hopper: open mouth, knots falling in, then its front faces */}
        <Face u={U} ink={ink} fill={p.ink} p={[[HOP.x0, HOP.y0, HOP.z1], [HOP.x1, HOP.y0, HOP.z1], [HOP.x1, HOP.y1, HOP.z1], [HOP.x0, HOP.y1, HOP.z1]]} />
        <Face u={U} ink={{ strokeWidth: 0 }} fill={shade(p.pop, -0.45)} p={[[HOP.x0, HOP.y0, HOP.z1], [HOP.x1, HOP.y0, HOP.z1], [4.8, 2.9, HOP.z1 - 0.7], [3.2, 2.9, HOP.z1 - 0.7]]} />
        <Face u={U} ink={{ strokeWidth: 0 }} fill={shade(p.pop, -0.62)} p={[[HOP.x0, HOP.y0, HOP.z1], [HOP.x0, HOP.y1, HOP.z1], [3.2, 4.1, HOP.z1 - 0.7], [3.2, 2.9, HOP.z1 - 0.7]]} />
        <g clipPath="url(#tu-hop)">
          {[0, 1, 2].map((k) => (
            <g key={k}>
              <animateMotion dur={`${LOOP}s`} begin={`-${(k * 2 + 0.7).toFixed(1)}s`} repeatCount="indefinite" calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines="0.35 0 0.85 0.75" path={`M${hx + [-190, 30, 190][k]} ${hy - 420}Q${hx + [-90, 30, 110][k]} ${hy - 230} ${hx} ${hy + 60}`} />
              <g>
                <animateTransform attributeName="transform" type="rotate" values={k % 2 ? '0;360' : '360;0'} dur={`${LOOP}s`} repeatCount="indefinite" />
                <Knot r={[46, 38, 43][k]} w={9}c={[p.cord, p.pop, p.cord][k]} ink={p.ink} />
              </g>
            </g>
          ))}
        </g>
        <Face u={U} ink={ink} fill={shade(p.pop, -0.12)} p={[[HOP.x0, HOP.y1, HOP.z1], [HOP.x1, HOP.y1, HOP.z1], [5, 4.4, HOP.z0], [3, 4.4, HOP.z0]]} />
        <Face u={U} ink={ink} fill={p.pop} p={[[HOP.x1, HOP.y0, HOP.z1], [HOP.x1, HOP.y1, HOP.z1], [5, 4.4, HOP.z0], [5, 2.6, HOP.z0]]} />
        {[0.2, 0.4, 0.6, 0.8].map((t) => {
          const m = (a: number, b: number) => a + (b - a) * t;
          return (
            <g key={t} stroke={p.ink} strokeWidth="6">
              <polyline points={poly([[m(HOP.x0, HOP.x1), HOP.y1, HOP.z1], [m(3, 5), 4.4, HOP.z0]])} />
              <polyline points={poly([[HOP.x1, m(HOP.y0, HOP.y1), HOP.z1], [5, m(2.6, 4.4), HOP.z0]])} />
            </g>
          );
        })}
        <g fill="none" stroke={p.ink} strokeWidth="9" strokeLinejoin="round" strokeLinecap="round">
          <polyline points={poly([[HOP.x0, HOP.y1, HOP.z1], [HOP.x1, HOP.y1, HOP.z1], [HOP.x1, HOP.y0, HOP.z1]])} />
        </g>

        {/* Front-left face: sign, porthole with rollers, gauge, lamps, kick plate */}
        <LeftWall at={[2, 5, 0]}>
          <rect x="10" y="-160" width="148" height="32" fill={p.ink} />
          <text x="84" y="-136" textAnchor="middle" fontFamily="'Chakra Petch',system-ui,sans-serif" fontWeight="700" fontSize={p.sign.length > 8 ? 17 : 24} letterSpacing="2" fill={p.pop}>
            {p.sign}
            <animate attributeName="opacity" values="1;1;0.4;1;0.5;1;1" keyTimes="0;0.7;0.71;0.73;0.74;0.76;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          </text>
          <rect x="16" y="-118" width="92" height="84" rx="10" fill={p.lit ? '#FFE9A8' : CREAM} />
          <g clipPath="url(#tu-port)">
            {/* Tangle in at the top, two rollers, straight out to the right */}
            {['', 'top'].map((k) => (
              <path key={k} d="M44-124q-22 14 2 18t-6 16t-10 20a17 17 0 0 0 28 14l12-22a16 16 0 0 1 28 6V-56a8 8 0 0 0 8 8H124" fill="none" stroke={k ? p.cord : p.ink} strokeWidth={k ? 8 : 13} strokeLinejoin="round" />
            ))}
            <path d="M44-124q-22 14 2 18t-6 16t-10 20a17 17 0 0 0 28 14l12-22a16 16 0 0 1 28 6V-56a8 8 0 0 0 8 8H124" fill="none" stroke={p.ink} strokeOpacity="0.45" strokeWidth="8" strokeDasharray="2 8">
              <animate attributeName="stroke-dashoffset" values="0;-40" dur="1s" repeatCount="indefinite" />
            </path>
            {[[46, -68, 13, '0;360'], [84, -76, 11, '360;0']].map(([x, y, r, v]) => (
              <g key={x as number} transform={`translate(${x} ${y})`}>
                <g>
                  <animateTransform attributeName="transform" type="rotate" values={v as string} dur="1s" repeatCount="indefinite" />
                  <circle r={r as number} fill={p.pop} stroke={p.ink} strokeWidth="3" />
                  <path d={`M0 0V-${r}M0 0L${(r as number) * 0.87} ${(r as number) * 0.5}M0 0L-${(r as number) * 0.87} ${(r as number) * 0.5}`} stroke={p.ink} strokeWidth="3" />
                </g>
              </g>
            ))}
          </g>
          <rect x="16" y="-118" width="92" height="84" rx="10" fill="none" stroke={p.ink} strokeWidth="5" />
          <circle cx="137" cy="-97" r="19" fill={CREAM} stroke={p.ink} strokeWidth="3.500" />
          <path d="M124-97a13 13 0 0 1 26 0" fill="none" stroke={p.cord} strokeWidth="4" />
          <g transform="translate(137 -94)">
            <path d="M0 0V-14" stroke={p.ink} strokeWidth="3.500" strokeLinecap="round">
              <animateTransform attributeName="transform" type="rotate" values="-60;20;-10;55;-60" dur="2s" repeatCount="indefinite" />
            </path>
          </g>
          {[p.cord, p.pop, CREAM].map((c, i) => (
            <circle key={c + i} cx={122 + i * 15} cy="-60" r="5.500" fill={c} stroke={p.ink} strokeWidth="2.500">
              <animate attributeName="opacity" values="1;0.25;1" keyTimes="0;0.5;1" dur="1.5s" begin={`-${i * 0.5}s`} repeatCount="indefinite" />
            </circle>
          ))}
          <path d="M120-44H154" stroke={p.ink} strokeWidth="4" strokeLinecap="round" />
          {Array.from({ length: 14 }, (_, i) => (
            <rect key={i} x={i * 12} y="-20" width="12" height="20" fill={i % 2 ? CREAM : p.ink} />
          ))}
        </LeftWall>
        {/* Front-right face: vents and the outlet */}
        <RightWall at={[6, 5, 0]}>
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M22 ${-146 + i * 11}H${104 - i * 12}`} stroke={p.ink} strokeWidth="5" strokeLinecap="round" />)}
          <rect x="24" y="-92" width="80" height="44" fill={p.ink} />
          <rect x="18" y="-98" width="92" height="10" fill={p.pop} stroke={p.ink} strokeWidth="2.400" />
        </RightWall>

        {/* ── Press: rear post, bell, then belt, cards, head, front post ── */}
        <IsoBox x={PRESS - 0.28} y={2.2} w={0.56} d={0.42} h={4} color={p.cord} u={U} ink={ink} />
        {/* Belt */}
        {[6.9, 10.7].map((x) => <Drum key={x} x={x} y={3.5} r={0.34} h={0.95} stripes={4} a={p.ink} b={CREAM} ink={p.ink} />)}
        <IsoBox x={BELT.x0} y={BELT.y0} z={0.92} w={BELT.x1 - BELT.x0} d={BELT.y1 - BELT.y0} h={0.28} color={shade(p.ink, 0.22)} u={U} ink={ink} />
        <LeftWall at={[BELT.x0, BELT.y1, 0.92]}>
          {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={13 + i * 25} cy="-6" r="3.600" fill={p.pop} />)}
        </LeftWall>
        <g clipPath="url(#tu-belt)">
          <g stroke={shade(p.ink, 0.45)} strokeWidth="2.400">
            <animateTransform attributeName="transform" type="translate" values={`0 0;${step};${step}`} keyTimes="0;0.55;1" calcMode="spline" keySplines="0.5 0 0.4 1;0 0 1 1" dur="2s" repeatCount="indefinite" />
            {Array.from({ length: 24 }, (_, i) => {
              const x = BELT.x0 - STEP + i * (STEP / 6);
              return <polyline key={i} points={poly([[x, BELT.y0, BELT.z], [x, BELT.y1, BELT.z]])} />;
            })}
          </g>
          <g>
            <animateTransform attributeName="transform" type="translate" values={`0 0;${step};${step}`} keyTimes="0;0.55;1" calcMode="spline" keySplines="0.5 0 0.4 1;0 0 1 1" dur="2s" repeatCount="indefinite" />
            {[-2, -1, 0, 1].map((k) => (
              <Flat key={k} at={[PRESS + k * STEP, 3.5, BELT.z]}>
                <rect x="-27" y="-24" width="54" height="48" fill={CREAM} stroke={p.ink} strokeWidth="3" />
                <path d="M-18 13H18" stroke={p.ink} strokeWidth="9" strokeLinecap="round" />
                <path d="M-18 13H18" stroke={p.cord} strokeWidth="5" strokeLinecap="round" />
                {k >= -1 && (
                  <g>
                    {k === -1 && <animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.65;0.66;1" dur="2s" repeatCount="indefinite" />}
                    <circle cx="0" cy="-7" r="12" fill={p.machine} stroke={p.ink} strokeWidth="2.600" />
                    <path d="M-6-7L-1-2L7-12" fill="none" stroke={CREAM} strokeWidth="3.600" />
                  </g>
                )}
              </Flat>
            ))}
          </g>
        </g>
        {/* Stamp head */}
        <g>
          <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;0 ${1.72 * U};0 ${1.72 * U};0 0`} keyTimes="0;0.56;0.65;0.72;1" calcMode="spline" keySplines="0 0 1 1;0.7 0 1 1;0 0 1 1;0.3 0 0.3 1" dur="2s" repeatCount="indefinite" />
          <IsoCylinder x={PRESS} y={3.5} z={3.35} r={0.14} h={1.1} color={CREAM} u={U} ink={ink} />
          <IsoCylinder x={PRESS} y={3.5} z={2.95} r={0.52} h={0.4} color={p.machine} u={U} ink={ink} />
        </g>
        {/* Cantilever arm, so the stamp stays in plain sight */}
        <IsoBox x={PRESS - 0.4} y={2.1} z={4} w={0.8} d={2.1} h={0.55} color={p.pop} u={U} ink={ink} />
        <RightWall at={[PRESS + 0.4, 4.2, 4]}>
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M${12 + i * 18}-4L${20 + i * 18}-19`} stroke={p.ink} strokeWidth="6" />)}
        </RightWall>

        {/* Bell on the gantry: rings once per loop */}
        <g transform={`translate(${bx + 6} ${by - 30})`} stroke={p.ink} strokeWidth="3" strokeLinejoin="round">
          <g>
            <animateTransform attributeName="transform" type="rotate" values="0;0;-20;17;-12;8;-4;0;0" keyTimes="0;0.55;0.57;0.6;0.63;0.66;0.69;0.73;1" dur={`${LOOP}s`} repeatCount="indefinite" />
            <circle cx="0" cy="5" r="6" fill={p.ink} />
            <path d="M-26 2Q-22-8-20-20A20 20 0 0 1 20-20Q22-8 26 2Z" fill={p.pop} />
            <path d="M-6-41a6 6 0 0 1 12 0" fill={p.cord} />
          </g>
          {[-1, 1].map((s) => (
            <path key={s} d={`M${s * 38}-34q${s * 9} 14 0 28M${s * 52}-42q${s * 14} 22 0 44`} fill="none" strokeWidth="4.500" strokeLinecap="round" opacity="0">
              <animate attributeName="opacity" values="0;0;1;0;1;0;0" keyTimes="0;0.55;0.56;0.61;0.63;0.7;1" dur={`${LOOP}s`} repeatCount="indefinite" />
            </path>
          ))}
        </g>

        {/* ── Solved tray ── */}
        <IsoBox x={11.55} y={2.55} w={1.75} d={1.95} h={0.85} color={p.cord} u={U} ink={ink} />
        {[0, 1, 2, 3].map((i) => (
          <Flat key={i} at={[12.42, 3.52, 0.92 + i * 0.1]}>
            <rect x="-27" y="-29" width="54" height="58" fill={i % 2 ? shade(CREAM, -0.1) : CREAM} stroke={p.ink} strokeWidth="2.600" transform={`rotate(${[4, -5, 3, -2][i]})`} />
          </Flat>
        ))}
        {/* The newest card lands on the stack with every beat */}
        <g>
          <animateTransform attributeName="transform" type="translate" values="-34 -34;0 0;0 0" keyTimes="0;0.35;1" calcMode="spline" keySplines="0.5 0 0.9 0.6;0 0 1 1" dur="2s" repeatCount="indefinite" />
          <Flat at={[12.42, 3.52, 1.32]}>
            <rect x="-27" y="-29" width="54" height="58" fill={CREAM} stroke={p.ink} strokeWidth="3" />
            <circle cx="0" cy="-6" r="13" fill={p.machine} stroke={p.ink} strokeWidth="2.600" />
            <path d="M-6-6L-1-1L7-11" fill="none" stroke={CREAM} strokeWidth="3.600" />
            <path d="M-18 17H18" stroke={p.ink} strokeWidth="8" strokeLinecap="round" />
            <path d="M-18 17H18" stroke={p.cord} strokeWidth="4.500" strokeLinecap="round" />
          </Flat>
        </g>
        <LeftWall at={[11.55, 4.5, 0]}>
          <rect x="6" y="-29" width="62" height="22" fill={p.ink} />
          <text x="37" y="-12.500" textAnchor="middle" fontFamily="'Chakra Petch',system-ui,sans-serif" fontWeight="700" fontSize={p.tray.length > 7 ? 11 : 15} letterSpacing="0.500" fill={p.pop}>{p.tray}</text>
        </LeftWall>

        {/* ── Agent at the console ── */}
        <Person x={3.1} y={7.1} coat={p.pop} skin="#8A5A3C" hair={p.ink} headset={p.cord} ink={p.ink} dur={1.5}>
          {/* arm that works the lever */}
          <path d="M14-62Q30-60 38-50" fill="none" strokeWidth="10" />
          <path d="M14-62Q30-60 38-50" fill="none" stroke={p.pop} strokeWidth="5.500" />
        </Person>
        <IsoBox x={2.4} y={7.75} w={2.9} d={0.95} h={1.15} color={CREAM} u={U} ink={ink} />
        <LeftWall at={[2.4, 8.7, 0]}>
          {Array.from({ length: 12 }, (_, i) => i % 2 === 0 && <rect key={i} x={i * 10.150} y="-47" width="10.150" height="46" fill={p.ink} />)}
        </LeftWall>
        <Flat at={[2.4, 7.75, 1.15]}>
          <rect x="12" y="9" width="42" height="22" rx="3" fill={shade(p.ink, 0.25)} stroke={p.ink} strokeWidth="2" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={17 + (i % 3) * 12} y={13 + Math.floor(i / 3) * 9} width="8" height="6" fill={[p.cord, p.pop, p.machine][i % 3]}>
              <animate attributeName="opacity" values="1;0.2;1" dur="1s" begin={`-${(rand(i) * 1).toFixed(2)}s`} repeatCount="indefinite" />
            </rect>
          ))}
        </Flat>
        {(() => {
          const [lx, ly] = S([4.7, 8.2, 1.15]);
          return (
            <g transform={`translate(${lx} ${ly})`} stroke={p.ink}>
              <ellipse rx="15" ry="8" fill={p.machine} strokeWidth="2.400" />
              <g>
                <animateTransform attributeName="transform" type="rotate" values="-26;-26;24;24;-26" keyTimes="0;0.45;0.62;0.72;1" dur="2s" repeatCount="indefinite" />
                <path d="M0 0V-36" strokeWidth="5" strokeLinecap="round" />
                <circle cy="-40" r="8.500" fill={p.cord} strokeWidth="2.600" />
              </g>
            </g>
          );
        })()}
        {/* Typing bubble: ball, block, cone */}
        <Tag x={ax - 108} y={ay - 212} w={92} h={42} fill={p.lit ? CREAM : '#FFFDF8'} ink={p.ink} tail={1} dur={3}>
          {[
            <circle key="a" cx="22" cy="21" r="8.500" fill={p.cord} />,
            <rect key="b" x="38" y="13" width="16" height="16" fill={p.machine} />,
            <path key="c" d="M70 11.500L79.500 29.500H60.500Z" fill={p.pop} />,
          ].map((dot, i) => (
            <g key={i} stroke={p.ink} strokeWidth="2.400" strokeLinejoin="round">
              <animateTransform attributeName="transform" type="translate" values="0 0;0 -9;0 0;0 0" keyTimes="0;0.15;0.3;1" dur="1.5s" begin={`-${(1.5 - i * 0.22).toFixed(2)}s`} repeatCount="indefinite" />
              {dot}
            </g>
          ))}
        </Tag>

        {/* ── Customer on a stool, answer arriving ── */}
        <Flat at={[10.4, 7.6, 0.01]}>
          <circle r="66" fill={p.machine} stroke={p.ink} strokeWidth="3" />
          <circle r="66" fill="url(#tu-side)" />
          <circle r="50" fill="none" stroke={p.ink} strokeWidth="2.400" strokeDasharray="8 7" />
        </Flat>
        <Person x={10.4} y={7.6} coat={p.cord} skin="#F2BE98" hair="#7A3B22" ink={p.ink} dur={2} flip={-1}>
          {/* phone held up */}
          <path d="M14-60Q24-58 26-68" fill="none" strokeWidth="10" />
          <path d="M14-60Q24-58 26-68" fill="none" stroke={p.cord} strokeWidth="5.500" />
          <rect x="19" y="-88" width="15" height="24" rx="3" fill={p.ink} />
          <rect x="21.500" y="-85" width="10" height="17" fill={p.pop} stroke="none">
            <animate attributeName="opacity" values="0.6;1;0.6" dur="1s" repeatCount="indefinite" />
          </rect>
        </Person>
        <Tag x={ux - 98} y={uy - 162} w={62} h={46} fill={p.machine} ink={p.ink} tail={1} dur={2}>
          <path d="M18 24L28 34L46 12" fill="none" stroke={CREAM} strokeWidth="7">
            <animate attributeName="stroke-width" values="7;7;12;7;7" keyTimes="0;0.6;0.64;0.72;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          </path>
        </Tag>
        {/* Plant on a totem, front corner */}
        <Drum x={0.8} y={9.15} r={0.4} h={0.75} stripes={3} a={p.pop} b={p.ink} ink={p.ink} />
        {(() => {
          const [x, y] = S([0.8, 9.15, 0.8]);
          return (
            <g transform={`translate(${x} ${y})`} fill={p.machine} stroke={p.ink} strokeWidth="2.400" strokeLinejoin="round">
              {[-48, -22, 4, 30, 54].map((a, i) => (
                <g key={a} transform={`rotate(${a})`}>
                  <path d="M0 2Q-13-28 0-58Q13-28 0 2Z">
                    <animateTransform attributeName="transform" type="rotate" values="-3;4;-3" dur="3s" begin={`-${i * 0.4}s`} repeatCount="indefinite" {...soft} />
                  </path>
                </g>
              ))}
            </g>
          );
        })()}
        {/* Knot that missed the crate */}
        <g transform={`translate(${S([6.9, 8.7, 0.2]).join(' ')}) rotate(20)`}><Knot r={34} w={8} c={p.cord} ink={p.ink} /></g>

        {/* ── The moment: confetti when the bell rings ── */}
        {Array.from({ length: 26 }, (_, i) => {
          const a = -Math.PI * (0.08 + 0.84 * rand(i * 3.7));
          const d = 90 + rand(i * 1.9) * 150;
          const x = bx + Math.cos(a) * d, y = by - 30 + Math.sin(a) * d * 0.85;
          const c = [p.cord, p.pop, p.machine, CREAM][i % 4];
          return (
            <g key={i} opacity="0">
              <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.545;0.55;0.68;0.76;1" dur={`${LOOP}s`} repeatCount="indefinite" />
              <animateTransform attributeName="transform" type="translate" values={`${bx} ${by - 30};${bx} ${by - 30};${x} ${y};${x + 8} ${y + 90};${x + 8} ${y + 90}`} keyTimes="0;0.545;0.6;0.76;1" calcMode="spline" keySplines="0 0 1 1;0.1 0.7 0.3 1;0.4 0 0.8 0.8;0 0 1 1" dur={`${LOOP}s`} repeatCount="indefinite" />
              <g transform={`rotate(${rand(i * 5.1) * 180})`} stroke={p.ink} strokeWidth="2.200">
                {i % 3 === 0 ? <circle r="6.500" fill={c} /> : i % 3 === 1 ? <rect x="-6" y="-6" width="12" height="12" fill={c} /> : <path d="M0-8L8 6H-8Z" fill={c} />}
              </g>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
