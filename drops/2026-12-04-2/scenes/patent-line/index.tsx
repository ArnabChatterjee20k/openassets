import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, IsoGrid, iso, pts, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Patent Line',
  description:
    "Landing-page hero for Napkin: a candy-coloured isometric production line. Napkin sketches ride a conveyor through a scanner arch, a plotter turns them into FIG. 1 drawings, a press stamps them PATENT PENDING, and the license kiosk at the end pays out mint coins into a jar. Loops seamlessly.",
  tags: ['hero', 'isometric', 'process', 'patent', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1, 0.5 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  sign: text('Kiosk sign').default('LICENSE'),
  wall: color('Wall').default('#F7DDEB'),
  floor: color('Floor').default('#EBD9F2'),
  ink: color('Outline ink').default('#3A1F4A'),
  machineA: color('Scanner + plotter').default('#8A7BFF'),
  machineB: color('Stamp press').default('#FF7EB6'),
  kiosk: color('Kiosk').default('#FDF3F8'),
  pop: color('Coins + scan light').default('#4FD1C5'),
  paper: color('Paper').default('#FFFDFB'),
  lamp: color('Lamp light').default('#FFE7A3'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'night-shift': { wall: '#2A1E3D', floor: '#3A2C52', ink: '#120A1E', machineA: '#6E5CF0', machineB: '#FF5FA2', kiosk: '#4A3A66', lamp: '#FFD27F', paper: '#F3EDF7' },
  lilac: { wall: '#E9E3F5', floor: '#D6CCEC', ink: '#231942', machineA: '#5E4AE3', machineB: '#F49CBB', pop: '#2EC4B6' },
  'mid-century': { wall: '#F4E9D8', floor: '#E6D3B3', ink: '#2E2A24', machineA: '#2C7873', machineB: '#D96C3D', pop: '#E9B44C', kiosk: '#FFF8EC', sign: 'ROYALTIES' },
  sorbet: { wall: '#FFEDE1', floor: '#FFD3C2', ink: '#3D0E2A', machineA: '#7B2CBF', machineB: '#FF4F6D', pop: '#FFB627' },
};

type P = z.infer<typeof schema>;

const U = 48;
const OX = 430;
const OY = 312;
const WALL = 5; // wall height
const FY = 7.6; // floor depth (front edge)
const LOOP = scene.loop;
const C30 = Math.cos(Math.PI / 6);
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
/** Screen offset of one world unit along x / y / z. */
const vx = (k: number) => `${(C30 * U * k).toFixed(2)} ${(0.5 * U * k).toFixed(2)}`;
const vz = (k: number) => `0 ${(-U * k).toFixed(2)}`;

// Conveyor: items travel 12 units in 6 s (2 u/s), one every 2 s.
const BELT_Z = 1.2;
const X0 = 0.4;
const X1 = 12.4;

function Belt({ p }: { p: P }) {
  const ink = { stroke: p.ink, strokeWidth: 1.2 };
  const top = poly([[0, 4.2, BELT_Z], [12.6, 4.2, BELT_Z], [12.6, 5.8, BELT_Z], [0, 5.8, BELT_Z]]);
  return (
    <g>
      {[0.6, 3.4, 6.2, 9, 11.8].map((x) => (
        <g key={x}>
          <IsoBox x={x} y={4.3} w={0.25} d={0.25} h={0.9} color={shade(p.ink, 0.35)} u={U} ink={ink} />
          <IsoBox x={x} y={5.45} w={0.25} d={0.25} h={0.9} color={shade(p.ink, 0.35)} u={U} ink={ink} />
        </g>
      ))}
      <IsoBox x={0} y={4.1} z={0.9} w={12.6} d={1.8} h={0.3} color={shade(p.ink, 0.25)} u={U} ink={ink} />
      <polygon points={top} fill={shade(p.ink, 0.12)} stroke={p.ink} strokeWidth={1.2} />
      <clipPath id="pl-belt">
        <polygon points={top} />
      </clipPath>
      {/* moving slats sell the belt's motion */}
      <g clipPath="url(#pl-belt)" stroke={shade(p.ink, 0.35)} strokeWidth={2}>
        <g>
          <animateTransform attributeName="transform" type="translate" values={`0 0;${vx(1)}`} dur="0.5s" repeatCount="indefinite" />
          {Array.from({ length: 15 }, (_, i) => (
            <polyline key={i} points={poly([[i - 1, 4.2, BELT_Z], [i - 1, 5.8, BELT_Z]])} fill="none" />
          ))}
        </g>
      </g>
    </g>
  );
}

/** One sheet on the belt: napkin sketch → FIG. drawing → stamped. `k` staggers it by 2 s. */
function Item({ p, k }: { p: P; k: number }) {
  const [ax, ay] = S([X0, 5, BELT_Z + 0.02]);
  const [bx, by] = S([X1, 5, BELT_Z + 0.02]);
  const begin = `-${k * 2}s`;
  const sheet = poly([[-0.55, -0.65, 0], [0.55, -0.65, 0], [0.55, 0.65, 0], [-0.55, 0.65, 0]]);
  const at = (x: number) => ((x - X0) / (X1 - X0)).toFixed(3);
  const draw = at(7.05);
  const stamp = at(10.7);
  const A = (vals: string, times: string) => <animate attributeName="opacity" values={vals} keyTimes={times} dur={`${LOOP}s`} begin={begin} repeatCount="indefinite" />;
  const [sx, sy] = S([0.2, 0.25, 0]);
  return (
    <g>
      <animateMotion path={`M${ax},${ay} L${bx},${by}`} dur={`${LOOP}s`} begin={begin} repeatCount="indefinite" />
      {A('0;1;1;0;0', '0;0.03;0.96;0.99;1')}
      <polygon points={poly([[-0.5, -0.6, -0.02], [0.6, -0.6, -0.02], [0.6, 0.7, -0.02], [-0.5, 0.7, -0.02]])} fill={p.ink} opacity={0.2} />
      {/* napkin + wobbly sketch */}
      <g>
        {A('1;1;0;0', `0;${draw};${(+draw + 0.02).toFixed(3)};1`)}
        <polygon points={sheet} fill={p.paper} stroke={p.ink} strokeWidth={1} />
        <polyline points={poly([[-0.2, -0.3, 0], [0.1, -0.35, 0], [0.25, 0, 0], [0.05, 0.3, 0], [-0.25, 0.1, 0]])} fill="none" stroke={shade(p.ink, 0.3)} strokeWidth={1.4} strokeLinejoin="round" />
      </g>
      {/* drafted sheet */}
      <g opacity={0}>
        {A('0;0;1;1', `0;${draw};${(+draw + 0.02).toFixed(3)};1`)}
        <polygon points={sheet} fill={shade(p.machineB, 0.75)} stroke={p.ink} strokeWidth={1} />
        <polygon points={poly([[-0.25, -0.35, 0], [0.2, -0.35, 0], [0.2, 0.2, 0], [-0.25, 0.2, 0]])} fill="none" stroke={p.machineA} strokeWidth={1.6} />
        <polyline points={poly([[-0.4, 0.4, 0], [0.3, 0.4, 0]])} stroke={p.ink} strokeWidth={1.4} />
      </g>
      {/* stamp mark */}
      <g opacity={0}>
        {A('0;0;1;1', `0;${stamp};${(+stamp + 0.01).toFixed(3)};1`)}
        <ellipse cx={sx} cy={sy} rx={11} ry={6.5} fill="none" stroke={p.machineB} strokeWidth={2.5} />
      </g>
    </g>
  );
}

function Lamp({ x, y, z, p, seed }: { x: number; y: number; z: number; p: P; seed: number }) {
  const [lx, ly] = S([x, y, z]);
  const [gx, gy] = S([x, y, 0]);
  return (
    <g>
      <ellipse cx={gx} cy={gy} rx={2.4 * U} ry={1.3 * U} fill="url(#pl-pool)">
        <animate attributeName="opacity" values="0.75;1;0.75" dur="3s" begin={`-${seed}s`} repeatCount="indefinite" />
      </ellipse>
      <line x1={lx} y1={0} x2={lx} y2={ly - 14} stroke={p.ink} strokeWidth={1.5} />
      <path d={`M${lx - 18},${ly} L${lx - 8},${ly - 14} L${lx + 8},${ly - 14} L${lx + 18},${ly} Z`} fill={p.machineA} stroke={p.ink} strokeWidth={1.2} strokeLinejoin="round" />
      <ellipse cx={lx} cy={ly} rx={14} ry={4} fill={p.lamp}>
        <Flicker dur={LOOP} seed={seed} low={0.7} />
      </ellipse>
      <circle cx={lx} cy={ly + 2} r={16} fill={p.lamp} opacity={0.3} filter="url(#pl-glow)" />
    </g>
  );
}

function Gauge({ at, p, r = 9, dur = '3s' }: { at: P3; p: P; r?: number; dur?: string }) {
  const [cx, cy] = S(at);
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={p.paper} stroke={p.ink} strokeWidth={1.4} />
      <line x1={cx} y1={cy} x2={cx} y2={cy - r * 0.8} stroke={p.machineB} strokeWidth={1.8} strokeLinecap="round">
        <animateTransform attributeName="transform" type="rotate" values={`-50 ${cx} ${cy};40 ${cx} ${cy};-50 ${cx} ${cy}`} dur={dur} repeatCount="indefinite" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" keyTimes="0;0.5;1" />
      </line>
    </g>
  );
}

export default function PatentLine(p: P) {
  const ink = { stroke: p.ink, strokeWidth: 1.3 };
  const night = parseInt(p.wall.slice(1, 3), 16) < 90;
  const kiosk = { x: 12.7, y: 3.0, w: 2.6, d: 3.2, h: 2.6 };
  const [clockX, clockY] = S([4.6, -1, 3.5]);
  const [jarX, jarY] = S([14.4, 7.0, 0]);
  const [chuteX, chuteY] = S([14.4, 6.45, 1.55]);
  const [popX, popY] = S([14, 4.6, 3.9]);
  const stampKeys = '0;0.53;0.575;0.62;0.8;1';
  const KX = kiosk.x + kiosk.w;
  const signAt = S([KX + 0.01, kiosk.y + kiosk.d - 0.4, 1.8]);

  const coins: ReactNode[] = [0, 1, 2].map((i) => (
    <g key={i}>
      <ellipse cx={chuteX} cy={chuteY} rx={7} ry={4} fill={p.pop} stroke={p.ink} strokeWidth={1.2}>
        <animate attributeName="cy" values={`${chuteY};${jarY - 26}`} dur="1s" begin={`-${i * 0.33}s`} repeatCount="indefinite" calcMode="spline" keySplines="0.5 0 0.9 0.6" keyTimes="0;1" />
        <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.85;1" dur="1s" begin={`-${i * 0.33}s`} repeatCount="indefinite" />
      </ellipse>
    </g>
  ));

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="pl-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(p.wall, night ? -0.25 : 0.25)} />
          <stop offset="1" stopColor={shade(p.wall, night ? -0.05 : -0.05)} />
        </linearGradient>
        <radialGradient id="pl-pool">
          <stop offset="0" stopColor={p.lamp} stopOpacity={night ? 0.5 : 0.4} />
          <stop offset="1" stopColor={p.lamp} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pl-flash">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="0.4" stopColor={p.pop} stopOpacity="0.5" />
          <stop offset="1" stopColor={p.pop} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pl-scan" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.pop} stopOpacity="0.9" />
          <stop offset="1" stopColor={p.pop} stopOpacity="0.15" />
        </linearGradient>
        <filter id="pl-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="pl-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>

      <rect width="1200" height="900" fill="url(#pl-bg)" />
      {/* dot texture */}
      <g fill={p.ink} opacity={0.07}>
        {Array.from({ length: 22 * 16 }, (_, i) => (
          <circle key={i} cx={(i % 22) * 56 + 20} cy={Math.floor(i / 22) * 56 + 20} r={1.6} />
        ))}
      </g>

      <g transform={`translate(${OX} ${OY})`}>
        {/* ── Room: two back walls + floor slab ── */}
        <polygon points={poly([[-1, -1, 0], [15.8, -1, 0], [15.8, -1, WALL], [-1, -1, WALL]])} fill={shade(p.wall, night ? 0.05 : -0.04)} stroke={p.ink} strokeWidth={1.3} />
        <polygon points={poly([[-1, -1, 0], [-1, FY, 0], [-1, FY, WALL], [-1, -1, WALL]])} fill={shade(p.wall, night ? -0.1 : -0.14)} stroke={p.ink} strokeWidth={1.3} />
        {/* skylight shafts */}
        <polygon points={poly([[5, -1, WALL], [7.5, -1, WALL], [10, 5, 0], [7.5, 5, 0]])} fill="#FFFFFF" opacity={night ? 0.04 : 0.22} filter="url(#pl-blur)" />
        <polygon points={poly([[10, -1, WALL], [11.6, -1, WALL], [14.6, 5, 0], [13, 5, 0]])} fill="#FFFFFF" opacity={night ? 0.03 : 0.16} filter="url(#pl-blur)" />
        {/* wall trim + patent posters */}
        <polyline points={poly([[-1, -1, 1.1], [15.8, -1, 1.1]])} stroke={shade(p.wall, -0.25)} strokeWidth={3} fill="none" />
        <polyline points={poly([[-1, -1, 1.1], [-1, FY, 1.1]])} stroke={shade(p.wall, -0.3)} strokeWidth={3} fill="none" />
        {/* window on the left wall */}
        <polygon points={poly([[-0.98, 1.2, 2.2], [-0.98, 4.2, 2.2], [-0.98, 4.2, 4.1], [-0.98, 1.2, 4.1]])} fill={night ? '#3B3170' : '#DDF4FF'} stroke={p.ink} strokeWidth={1.6} />
        <polyline points={poly([[-0.97, 2.7, 2.2], [-0.97, 2.7, 4.1]])} stroke={p.ink} strokeWidth={1.4} />
        <polyline points={poly([[-0.97, 1.2, 3.15], [-0.97, 4.2, 3.15]])} stroke={p.ink} strokeWidth={1.4} />
        <polygon points={poly([[-0.96, 1.5, 2.4], [-0.96, 2.1, 2.4], [-0.96, 2.5, 3.0], [-0.96, 1.9, 3.0]])} fill="#FFFFFF" opacity={0.6} />
        {[
          { a: 7.4, label: 'FIG. 1' },
          { a: 10.2, label: 'FIG. 2' },
        ].map((f) => (
          <g key={f.a}>
            <polygon points={poly([[f.a, -0.98, 2.0], [f.a + 1.8, -0.98, 2.0], [f.a + 1.8, -0.98, 4.2], [f.a, -0.98, 4.2]])} fill={p.paper} stroke={p.ink} strokeWidth={1.4} />
            <polygon points={poly([[f.a + 0.5, -0.97, 2.9], [f.a + 1.3, -0.97, 2.9], [f.a + 1.3, -0.97, 3.8], [f.a + 0.5, -0.97, 3.8]])} fill="none" stroke={p.machineA} strokeWidth={1.6} />
            <polyline points={poly([[f.a + 1.3, -0.97, 3.6], [f.a + 1.6, -0.97, 3.95]])} stroke={p.ink} strokeWidth={1} />
            <g transform={`translate(${S([f.a + 0.2, -0.97, 2.25]).join(' ')}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
              <text fontFamily="'Anton','Bebas Neue',sans-serif" fontSize={13} fill={p.ink}>
                {f.label}
              </text>
            </g>
          </g>
        ))}
        {/* wall clock: one turn per loop */}
        <g transform={`translate(${clockX} ${clockY}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
          <circle r={26} fill={p.paper} stroke={p.ink} strokeWidth={2} />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1={0} y1={-21} x2={0} y2={-17} stroke={p.ink} strokeWidth={1.5} transform={`rotate(${i * 30})`} />
          ))}
          <line x1={0} y1={0} x2={0} y2={-12} stroke={p.ink} strokeWidth={2.5} strokeLinecap="round" transform="rotate(60)" />
          <line x1={0} y1={0} x2={0} y2={-19} stroke={p.machineB} strokeWidth={1.8} strokeLinecap="round">
            <animateTransform attributeName="transform" type="rotate" values="0;360" dur={`${LOOP}s`} repeatCount="indefinite" />
          </line>
        </g>
        {/* pipe along the wall with flow dashes */}
        <polyline points={poly([[-1, -0.7, 4.55], [12.5, -0.7, 4.55], [12.5, -0.7, 2.7]])} stroke={shade(p.machineA, -0.3)} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points={poly([[-1, -0.7, 4.55], [12.5, -0.7, 4.55], [12.5, -0.7, 2.7]])} stroke={p.machineA} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points={poly([[-1, -0.7, 4.55], [12.5, -0.7, 4.55], [12.5, -0.7, 2.7]])} stroke={shade(p.machineA, 0.6)} strokeWidth={2} fill="none" strokeDasharray="6 18">
          <animate attributeName="stroke-dashoffset" values="0;-48" dur="1s" repeatCount="indefinite" />
        </polyline>

        <polygon points={poly([[-1, -1, 0], [15.8, -1, 0], [15.8, FY, 0], [-1, FY, 0]])} fill={p.floor} stroke={p.ink} strokeWidth={1.3} />
        <IsoGrid x={-1} y={-1} w={16} d={8} u={U} color={p.ink} opacity={0.1} />
        <IsoBox x={-1} y={-1} z={-0.4} w={16.8} d={FY + 1} h={0.4} color={shade(p.floor, -0.1)} u={U} top={false} ink={ink} />

        <Lamp x={3} y={3} z={4.3} p={p} seed={1} />
        <Lamp x={10.5} y={3} z={4.3} p={p} seed={2} />

        {/* front-left props: a pallet of napkin boxes and a plant */}
        <IsoBox x={0.2} y={6.3} w={1.6} d={1.1} h={0.15} color={shade(p.kiosk, -0.35)} u={U} ink={ink} />
        <IsoBox x={0.3} y={6.35} z={0.15} w={0.7} d={0.95} h={0.6} color={shade(p.machineB, 0.55)} u={U} ink={ink} />
        <IsoBox x={1.05} y={6.35} z={0.15} w={0.7} d={0.95} h={0.6} color={shade(p.machineA, 0.55)} u={U} ink={ink} />
        <IsoBox x={0.6} y={6.45} z={0.75} w={0.75} d={0.8} h={0.55} color={shade(p.machineB, 0.55)} u={U} ink={ink} />
        <IsoCylinder x={4.6} y={6.9} r={0.35} h={0.55} color={p.machineB} u={U} ink={ink} />
        <g stroke={p.ink} strokeWidth={1.2}>
          {[[-10, -6, 12, -0.15], [9, -9, 13, -0.05], [0, -20, 12, 0.1], [-4, -32, 9, 0.2]].map(([dx, dy, r, k], i) => {
            const [bx, by] = S([4.6, 6.9, 0.6]);
            return <circle key={i} cx={bx + dx} cy={by + dy} r={r} fill={shade(p.pop, k - 0.25)} />;
          })}
        </g>

        {/* soft cast shadows */}
        <polygon points={poly([[5.5, 3.9, 0.01], [8.7, 3.9, 0.01], [9.5, 5.2, 0.01], [6.3, 5.2, 0.01]])} fill={p.ink} opacity={0.14} filter="url(#pl-blur)" />
        <polygon points={poly([[10, 3.9, 0.01], [11.5, 3.9, 0.01], [12.4, 5.6, 0.01], [10.9, 5.6, 0.01]])} fill={p.ink} opacity={0.14} filter="url(#pl-blur)" />

        {/* ── Behind the belt: intake stack, scanner back pillar, plotter body, press column, kiosk ── */}
        <IsoBox x={-0.9} y={4.2} w={1.2} d={1.6} h={0.9} color={shade(p.machineA, 0.3)} u={U} ink={ink} />
        {[0, 1, 2, 3].map((i) => (
          <IsoBox key={i} x={-0.75 + i * 0.03} y={4.4 - i * 0.02} z={0.9 + i * 0.09} w={0.9} d={1.2} h={0.07} color={p.paper} u={U} ink={{ stroke: p.ink, strokeWidth: 0.8 }} />
        ))}

        <IsoBox x={2.6} y={3.5} w={0.45} d={0.45} h={3} color={p.machineA} u={U} ink={ink} />
        <IsoBox x={5.6} y={2.1} w={3} d={1.8} h={2.6} color={p.machineA} u={U} ink={ink} />
        {/* plotter screen showing the drawing */}
        <polygon points={poly([[8.6, 2.35, 1.2], [8.6, 3.65, 1.2], [8.6, 3.65, 2.3], [8.6, 2.35, 2.3]])} fill={shade(p.machineA, 0.75)} stroke={p.ink} strokeWidth={1.2} />
        <polyline points={poly([[8.6, 2.6, 1.5], [8.6, 2.9, 2.05], [8.6, 3.2, 1.6], [8.6, 3.45, 2.0]])} fill="none" stroke={p.machineA} strokeWidth={1.6}>
          <animate attributeName="opacity" values="0.4;1;0.4" dur="1s" repeatCount="indefinite" />
        </polyline>
        <Gauge at={[7.0, 3.9, 1.9]} p={p} />
        <Gauge at={[6.2, 3.9, 1.9]} p={p} dur="2s" />
        <circle cx={S([8.2, 3.9, 0.8])[0]} cy={S([8.2, 3.9, 0.8])[1]} r={4} fill={p.machineB}>
          <animate attributeName="opacity" values="1;1;0.2;0.2;1" keyTimes="0;0.4;0.5;0.9;1" dur="1.5s" repeatCount="indefinite" />
        </circle>

        <IsoBox x={10} y={2} w={1.4} d={1.9} h={4.6} color={p.machineB} u={U} ink={ink} />
        <Gauge at={[10.7, 3.9, 3.4]} p={p} r={11} dur="2s" />
        <polygon points={poly([[11.4, 2.3, 1.4], [11.4, 3.6, 1.4], [11.4, 3.6, 2.6], [11.4, 2.3, 2.6]])} fill={shade(p.machineB, -0.35)} stroke={p.ink} strokeWidth={1} />
        {[0, 1, 2].map((i) => (
          <polyline key={i} points={poly([[11.4, 2.5, 1.7 + i * 0.3], [11.4, 3.4, 1.7 + i * 0.3]])} stroke={shade(p.machineB, 0.4)} strokeWidth={2} />
        ))}

        {/* ── Belt + travelling sheets ── */}
        <Belt p={p} />
        {[0, 1, 2].map((k) => (
          <Item key={k} p={p} k={k} />
        ))}
        {/* license kiosk: drawn after the belt so sheets disappear into its back */}
        <IsoBox x={kiosk.x} y={kiosk.y} w={kiosk.w} d={kiosk.d} h={kiosk.h} color={p.kiosk} u={U} ink={ink} />
        {/* striped awning roof */}
        <polygon points={poly([[kiosk.x - 0.2, kiosk.y - 0.2, kiosk.h + 0.3], [kiosk.x + kiosk.w + 0.2, kiosk.y - 0.2, kiosk.h + 0.3], [kiosk.x + kiosk.w + 0.2, kiosk.y + kiosk.d + 0.3, kiosk.h], [kiosk.x - 0.2, kiosk.y + kiosk.d + 0.3, kiosk.h]])} fill={p.machineB} stroke={p.ink} strokeWidth={1.3} />
        {[0, 1, 2, 3, 4].map((i) => {
          const a = kiosk.x - 0.2 + (i * 2 + 0.5) * ((kiosk.w + 0.4) / 10);
          const b = a + (kiosk.w + 0.4) / 10;
          return <polygon key={i} points={poly([[a, kiosk.y - 0.2, kiosk.h + 0.3], [b, kiosk.y - 0.2, kiosk.h + 0.3], [b, kiosk.y + kiosk.d + 0.3, kiosk.h], [a, kiosk.y + kiosk.d + 0.3, kiosk.h]])} fill={p.paper} opacity={0.85} />;
        })}
        <polygon points={poly([[kiosk.x - 0.2, kiosk.y + kiosk.d + 0.3, kiosk.h], [kiosk.x + kiosk.w + 0.2, kiosk.y + kiosk.d + 0.3, kiosk.h], [kiosk.x + kiosk.w + 0.2, kiosk.y + kiosk.d + 0.3, kiosk.h - 0.22], [kiosk.x - 0.2, kiosk.y + kiosk.d + 0.3, kiosk.h - 0.22]])} fill={shade(p.machineB, -0.25)} stroke={p.ink} strokeWidth={1} />
        {/* sign plate in the right-face plane (the kiosk's big front) */}
        <polygon points={poly([[KX + 0.01, kiosk.y + 0.2, 1.65], [KX + 0.01, kiosk.y + kiosk.d - 0.2, 1.65], [KX + 0.01, kiosk.y + kiosk.d - 0.2, 2.25], [KX + 0.01, kiosk.y + 0.2, 2.25]])} fill={p.ink} />
        <g transform={`translate(${signAt[0]} ${signAt[1]}) matrix(${C30}, -0.5, 0, 1, 0, 0)`}>
          <text x={0} y={0} fontFamily="'Anton','Bebas Neue',sans-serif" fontSize={21} letterSpacing={4} fill={p.pop}>
            {p.sign}
          </text>
        </g>
        {/* service window with a counter: brightens on the payout */}
        <polygon points={poly([[KX + 0.01, kiosk.y + 0.5, 0.55], [KX + 0.01, kiosk.y + 2.3, 0.55], [KX + 0.01, kiosk.y + 2.3, 1.45], [KX + 0.01, kiosk.y + 0.5, 1.45]])} fill={p.lamp} stroke={p.ink} strokeWidth={1.4}>
          <animate attributeName="opacity" values="0.75;0.75;1;0.75;0.75" keyTimes="0;0.5;0.55;0.65;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </polygon>
        <polyline points={poly([[KX + 0.01, kiosk.y + 1.4, 0.55], [KX + 0.01, kiosk.y + 1.4, 1.45]])} stroke={p.ink} strokeWidth={1.4} />
        <IsoBox x={KX} y={kiosk.y + 0.4} z={0.45} w={0.25} d={2.0} h={0.1} color={p.machineB} u={U} ink={ink} />

        {/* ── In front of / above the belt ── */}
        {/* scanner: beam, scan curtain, front pillar */}
        <polygon points={poly([[2.65, 3.95, BELT_Z], [2.95, 3.95, BELT_Z], [2.95, 6.05, BELT_Z], [2.65, 6.05, BELT_Z]])} fill={p.pop} opacity={0.6}>
          <animate attributeName="opacity" values="0.25;0.25;0.9;0.25;0.25" keyTimes="0;0.55;0.6;0.7;1" dur="2s" repeatCount="indefinite" />
        </polygon>
        <polygon points={poly([[2.8, 3.95, 3], [2.8, 6.05, 3], [2.8, 6.05, BELT_Z], [2.8, 3.95, BELT_Z]])} fill="url(#pl-scan)">
          <animate attributeName="opacity" values="0.2;0.2;0.85;0.2;0.2" keyTimes="0;0.55;0.6;0.7;1" dur="2s" repeatCount="indefinite" />
        </polygon>
        <IsoBox x={2.6} y={3.5} z={3} w={0.45} d={3} h={0.5} color={p.machineA} u={U} ink={ink} />
        <IsoBox x={2.6} y={6.05} w={0.45} d={0.45} h={3} color={p.machineA} u={U} ink={ink} />
        <circle cx={S([3.05, 5, 3.3])[0]} cy={S([3.05, 5, 3.3])[1]} r={4.5} fill={p.pop}>
          <animate attributeName="opacity" values="0.3;0.3;1;0.3;0.3" keyTimes="0;0.55;0.6;0.7;1" dur="2s" repeatCount="indefinite" />
        </circle>

        {/* plotter arm + pen head scribbling across the sheet */}
        <IsoBox x={6.8} y={3.9} z={2.3} w={0.5} d={2.1} h={0.3} color={shade(p.machineA, 0.15)} u={U} ink={ink} />
        <g>
          <animateTransform attributeName="transform" type="translate" values={`0 0;${(-C30 * U * 0.8).toFixed(2)} ${(0.5 * U * 0.8).toFixed(2)};${(-C30 * U * 0.2).toFixed(2)} ${(0.5 * U * 0.2).toFixed(2)};${(-C30 * U * 0.9).toFixed(2)} ${(0.5 * U * 0.9).toFixed(2)};0 0`} dur="1s" repeatCount="indefinite" />
          <polyline points={poly([[7.05, 4.4, 1.25], [7.05, 4.4, 1.9]])} stroke={p.ink} strokeWidth={2.5} />
          <IsoBox x={6.85} y={4.2} z={1.9} w={0.4} d={0.4} h={0.45} color={p.machineB} u={U} ink={ink} />
        </g>

        {/* stamp press head: slams once per item (every 2 s) */}
        <IsoBox x={10.1} y={3.9} z={4.0} w={1.2} d={1.8} h={0.5} color={shade(p.machineB, 0.1)} u={U} ink={ink} />
        <g>
          <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;${vz(-1.55)};${vz(-1.55)};0 0;0 0`} keyTimes={stampKeys} dur="2s" repeatCount="indefinite" />
          <polyline points={poly([[10.7, 4.85, 4.0], [10.7, 4.85, 3.2]])} stroke={shade(p.ink, 0.4)} strokeWidth={6} />
          <IsoBox x={10.25} y={4.35} z={2.8} w={0.9} d={1.0} h={0.45} color={p.machineB} u={U} ink={ink} />
        </g>
        {/* impact puff */}
        <ellipse cx={S([10.7, 4.85, BELT_Z])[0]} cy={S([10.7, 4.85, BELT_Z])[1]} rx={18} ry={9} fill="none" stroke={p.paper} strokeWidth={3} opacity={0}>
          <animate attributeName="rx" values="18;18;18;60;60" keyTimes="0;0.57;0.58;0.75;1" dur="2s" repeatCount="indefinite" />
          <animate attributeName="ry" values="9;9;9;28;28" keyTimes="0;0.57;0.58;0.75;1" dur="2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0;0.95;0;0" keyTimes="0;0.57;0.58;0.75;1" dur="2s" repeatCount="indefinite" />
        </ellipse>

        {/* coin chute + jar */}
        <polygon points={poly([[14.2, 6.2, 1.75], [14.6, 6.2, 1.75], [14.6, 6.6, 1.55], [14.2, 6.6, 1.55]])} fill={shade(p.kiosk, -0.3)} stroke={p.ink} strokeWidth={1} />
        {coins}
        <IsoCylinder x={14.4} y={7.0} r={0.5} h={1.1} color={shade(p.pop, 0.55)} u={U} ink={ink} />
        {[0, 1, 2, 3].map((i) => (
          <ellipse key={i} cx={jarX + (i % 2 ? 4 : -3)} cy={jarY - 6 - i * 7} rx={12} ry={5} fill={p.pop} stroke={p.ink} strokeWidth={1} />
        ))}
        <path d={`M${jarX - 14},${jarY - 40} Q ${jarX - 18},${jarY - 20} ${jarX - 12},${jarY - 6}`} stroke="#FFFFFF" strokeWidth={3} fill="none" opacity={0.7} />

        {/* ── The moment: a royalty payout pops over the kiosk at 3 s ── */}
        <circle cx={popX} cy={popY} r={20} fill="url(#pl-flash)" opacity={0}>
          <animate attributeName="r" values="20;20;140;140" keyTimes="0;0.5;0.62;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.5;0.52;0.66;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </circle>
        <circle cx={popX} cy={popY} r={30} fill="none" stroke={p.pop} strokeWidth={4} opacity={0}>
          <animate attributeName="r" values="30;30;30;110;110" keyTimes="0;0.5;0.51;0.65;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.5;0.51;0.65;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </circle>
        <g opacity={0}>
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.5;0.52;0.72;0.78;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values="0 30;0 30;0 0;0 -18;0 -24;0 30" keyTimes="0;0.5;0.54;0.72;0.78;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <g transform={`translate(${popX} ${popY})`}>
            <ellipse rx={30} ry={30} fill={p.pop} stroke={p.ink} strokeWidth={3} />
            <ellipse rx={21} ry={21} fill="none" stroke={p.ink} strokeWidth={1.5} opacity={0.6} />
            <text y={10} textAnchor="middle" fontFamily="'Anton','Bebas Neue',sans-serif" fontSize={28} fill={p.ink}>
              $
            </text>
            <g transform="translate(0 -52)">
              <rect x={-52} y={-18} width={104} height={30} rx={15} fill={p.paper} stroke={p.ink} strokeWidth={2} />
              <text y={4} textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontWeight={700} fontSize={14} fill={p.ink}>
                +$3,850
              </text>
            </g>
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <line key={a} x1={0} y1={-40} x2={0} y2={-48} stroke={p.machineB} strokeWidth={3} strokeLinecap="round" transform={`rotate(${a + 30})`} />
            ))}
          </g>
        </g>
      </g>
    </svg>
  );
}
