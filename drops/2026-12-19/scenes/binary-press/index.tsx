import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoGrid, iso, pts, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Binary Press',
  description:
    'Landing-page hero for Punt: C, C++, Rust and JS source tiles ride a conveyor into a stamping press that slams down and pops out one glowing binary, which a little punt ferries across a canal to a bare-metal server rack. No containers anywhere. Loops in 4 s.',
  tags: ['hero', 'isometric', 'process', 'deploy', 'animated svg', 'riso'],
};

// Every SMIL dur divides the loop: 4, 2, 1, 0.5 s.
export const scene: SceneConfig = { width: 1200, height: 900, loop: 4 };

export const schema = z.object({
  sign: text('Press sign').default('PUNT'),
  paper: color('Background').default('#F4EFE6'),
  floor: color('Floor').default('#EAE2D3'),
  machine: color('Press').default('#FF48B0'),
  belt: color('Conveyor').default('#0078BF'),
  rack: color('Server racks').default('#3B4A9E'),
  water: color('Canal').default('#5DB4E8'),
  glow: color('Binary + LEDs').default('#FFE800'),
  ink: color('Outline').default('#1F2A6B'),
  sun: color('Halftone sun').default('#FF48B0'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  night: { paper: '#141B45', floor: '#2A3470', machine: '#FF48B0', belt: '#0078BF', rack: '#0E1433', water: '#1D3F8A', glow: '#FFE800', ink: '#070B24', sun: '#0078BF' },
  dusk: { paper: '#FFD9C2', floor: '#F2C6A8', machine: '#E8457A', belt: '#7A4FB8', rack: '#3A2458', water: '#8C7FD6', glow: '#FFE14D', ink: '#3A1A3A', sun: '#FF7A59' },
  blueprint: { paper: '#0F3B8C', floor: '#134AA8', machine: '#7FB2FF', belt: '#EAF2FF', rack: '#0A2A66', water: '#2E6CD1', glow: '#FFDD00', ink: '#06214F', sun: '#7FB2FF', sign: 'BUILD' },
  'mono riso': { paper: '#F4EFE6', floor: '#EFE8DB', machine: '#0078BF', belt: '#0078BF', rack: '#1F2A6B', water: '#7DBDEB', glow: '#FF48B0', ink: '#1F2A6B', sun: '#0078BF' },
};

type P = z.infer<typeof schema>;

const U = 46;
const RX = 12.4; // server racks stand back on the far bank so the canal stays visible
const LOOP = scene.loop;
const OX = 452;
const OY = 318;
const C30 = Math.cos(Math.PI / 6);
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
/** Screen offset for a world move along +x. */
const dX = (n: number) => [n * C30 * U, n * 0.5 * U] as const;
const kt = (...v: number[]) => v.map((t) => (t / LOOP).toFixed(4)).join(';');

/** Text lying on a box's left face (plane y = const), anchored at world point p. */
function LeftText({ p, size, fill, children }: { p: P3; size: number; fill: string; children: ReactNode }) {
  const [x, y] = S(p);
  return (
    <text transform={`matrix(${C30} 0.5 0 1 ${x} ${y})`} fontFamily={FONTS.silkscreen} fontWeight={700} fontSize={size} fill={fill} textAnchor="middle" letterSpacing="1">
      {children}
    </text>
  );
}

/** Text lying flat on a top face at world point p. */
function TopText({ p, size, fill, children }: { p: P3; size: number; fill: string; children: ReactNode }) {
  const [x, y] = S(p);
  return (
    <text transform={`matrix(${C30} 0.5 ${-C30} 0.5 ${x} ${y})`} fontFamily={FONTS.silkscreen} fontWeight={700} fontSize={size} fill={fill} textAnchor="middle" dominantBaseline="central">
      {children}
    </text>
  );
}

const TILES = [
  { label: 'C', c: 'machine' },
  { label: 'C++', c: 'glow' },
  { label: 'RS', c: 'belt' },
  { label: 'JS', c: 'floor' },
] as const;

export default function BinaryPress(p: P) {
  const ink = { stroke: p.ink, strokeWidth: 1.4 };
  const dark = parseInt(p.paper.slice(1, 3), 16) < 90;
  const SLAM = 1.4; // the moment: the ram hits at t = 1.4 s
  const [bx, by] = dX(4.3);
  const [fx, fy] = dX(0.8);

  // Block path in screen space: press mouth → boat deck → across the canal → up into rack 2.
  const b0 = S([7.4, 2.35, 0.9]);
  const b1 = S([9.05, 2.35, 0.05]);
  const b2 = S([9.85, 2.35, 0.05]);
  const b3 = S([RX + 0.8, 3.9, 1.7]);
  const rel = (q: [number, number]) => `${(q[0] - b0[0]).toFixed(1)} ${(q[1] - b0[1]).toFixed(1)}`;

  return (
    <svg viewBox={`0 0 ${scene.width} ${scene.height}`} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="bp-dots" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="7" cy="7" r="3.6" fill={p.sun} />
        </pattern>
        <pattern id="bp-dots2" width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="6" cy="6" r="2.6" fill={p.belt} />
        </pattern>
        <pattern id="bp-paper" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="11" cy="11" r="1.1" fill={p.ink} opacity="0.12" />
        </pattern>
        <radialGradient id="bp-fade">
          <stop offset="0.35" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="bp-sunmask">
          <circle cx="880" cy="230" r="230" fill="url(#bp-fade)" />
        </mask>
        <mask id="bp-sunmask2">
          <circle cx="250" cy="720" r="220" fill="url(#bp-fade)" />
        </mask>
        <filter id="bp-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="bp-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>

      {/* paper + halftone riso "sun" plates, slightly off-register */}
      <rect width={scene.width} height={scene.height} fill={p.paper} />
      <rect width={scene.width} height={scene.height} fill="url(#bp-paper)" />
      <g style={{ mixBlendMode: dark ? 'screen' : 'multiply' }} opacity={dark ? 0.45 : 0.75}>
        <rect width={scene.width} height={scene.height} fill="url(#bp-dots)" mask="url(#bp-sunmask)" />
        <rect width={scene.width} height={scene.height} fill="url(#bp-dots2)" mask="url(#bp-sunmask2)" />
      </g>
      <circle cx="896" cy="224" r="118" fill={p.sun} opacity={dark ? 0.55 : 0.85} style={{ mixBlendMode: dark ? 'screen' : 'multiply' }}>
        <animate attributeName="r" values="118;124;118" dur="4s" repeatCount="indefinite" />
      </circle>
      <circle cx="908" cy="236" r="118" fill="none" stroke={p.belt} strokeWidth="4" opacity="0.7" />

      {/* drifting riso clouds */}
      {[
        { x: 150, y: 150, s: 1, d: -0 },
        { x: 640, y: 96, s: 0.7, d: -2 },
      ].map((c, i) => (
        <g key={i} opacity={dark ? 0.35 : 0.9}>
          <animateTransform attributeName="transform" type="translate" values={`0 0;${24 * c.s} 0;0 0`} dur="4s" begin={`${c.d}s`} repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" />
          <g transform={`translate(${c.x} ${c.y}) scale(${c.s})`} fill={dark ? p.floor : '#FFFFFF'} stroke={p.ink} strokeWidth="2">
            <path d="M0 40 a26 26 0 0 1 22 -34 a34 34 0 0 1 62 4 a24 24 0 0 1 36 30 Z" />
          </g>
        </g>
      ))}

      <g transform={`translate(${OX} ${OY})`}>
        {/* ground slabs and canal */}
        <ellipse cx={S([7, 3.2, -0.6])[0]} cy={S([7, 3.2, -0.6])[1] + 40} rx={430} ry={70} fill={p.ink} opacity="0.12" filter="url(#bp-blur)" />
        <IsoBox x={0} y={0} z={-0.6} w={8.4} d={6.4} h={0.6} color={p.floor} u={U} ink={ink} />
        <IsoGrid x={0} y={0} w={8} d={6} u={U} color={p.ink} opacity={0.12} />
        <polygon points={poly([[8.4, 0, -0.38], [10.6, 0, -0.38], [10.6, 6.4, -0.38], [8.4, 6.4, -0.38]])} fill={p.water} stroke={p.ink} strokeWidth="1.4" />
        {[0.9, 2.4, 3.9, 5.4].map((yy, i) => (
          <polyline key={i} points={poly([[8.7, yy, -0.37], [9.2, yy + 0.3, -0.37], [9.7, yy, -0.37], [10.2, yy + 0.3, -0.37]])} fill="none" stroke={shade(p.water, 0.5)} strokeWidth="2" strokeLinecap="round">
            <animateTransform attributeName="transform" type="translate" values={`0 0;${-C30 * U * 0.5} ${0.25 * U};0 0`} dur="2s" begin={`${-i * 0.5}s`} repeatCount="indefinite" />
          </polyline>
        ))}

        {/* conveyor */}
        <IsoBox x={0.5} y={2.0} w={4.8} d={1.1} h={0.85} color={p.belt} u={U} ink={ink} />
        {[1, 2, 3, 4, 5].map((xx) => {
          const [cx, cy] = S([xx, 3.1, 0.42]);
          return <ellipse key={xx} cx={cx} cy={cy} rx="6" ry="9" fill={shade(p.belt, -0.5)} stroke={p.ink} strokeWidth="1" />;
        })}
        <polyline points={poly([[0.6, 2.55, 0.86], [5.2, 2.55, 0.86]])} stroke={shade(p.belt, 0.45)} strokeWidth="3" strokeDasharray="8 10" fill="none">
          <animate attributeName="stroke-dashoffset" values="0;-36" dur="0.5s" repeatCount="indefinite" />
        </polyline>

        {/* source tiles riding into the press */}
        {TILES.map((t, i) => {
          const c = p[t.c];
          return (
            <g key={t.label}>
              <animateTransform attributeName="transform" type="translate" values={`0 0;${bx} ${by}`} dur="4s" begin={`${-i}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.06;0.9;0.97" dur="4s" begin={`${-i}s`} repeatCount="indefinite" />
              <IsoBox x={0.7} y={2.2} z={0.86} w={0.72} d={0.72} h={0.36} color={c} u={U} ink={ink} />
              <TopText p={[1.06, 2.56, 1.22]} size={t.label.length > 2 ? 11 : 14} fill={p.ink}>
                {t.label}
              </TopText>
            </g>
          );
        })}

        {/* the press: base, back pillars, ram, front pillars, head */}
        <IsoBox x={5.2} y={1.4} w={2.3} d={2.2} h={0.9} color={shade(p.machine, -0.1)} u={U} ink={ink} />
        <IsoBox x={5.25} y={1.45} w={0.4} d={0.4} z={0.9} h={3.4} color={p.machine} u={U} ink={ink} />
        <IsoBox x={7.05} y={1.45} w={0.4} d={0.4} z={0.9} h={3.4} color={p.machine} u={U} ink={ink} />
        <IsoBox x={5.25} y={3.15} w={0.4} d={0.4} z={0.9} h={3.4} color={p.machine} u={U} ink={ink} />
        <g>
          <animateTransform
            attributeName="transform"
            type="translate"
            values={`0 0;0 0;0 ${1.25 * U};0 ${1.25 * U};0 0;0 0`}
            keyTimes={kt(0, SLAM - 0.25, SLAM, SLAM + 0.2, SLAM + 1.1, LOOP)}
            calcMode="spline"
            keySplines="0 0 1 1;0.7 0 0.9 0.4;0 0 1 1;0.4 0 0.2 1;0 0 1 1"
            dur="4s"
            repeatCount="indefinite"
          />
          <IsoCylinderRam p={p} ink={ink} />
          <IsoBox x={5.7} y={1.9} z={2.2} w={1.3} d={1.2} h={0.5} color={shade(p.machine, 0.1)} u={U} ink={ink} />
        </g>
        <IsoBox x={7.05} y={3.15} w={0.4} d={0.4} z={0.9} h={3.4} color={p.machine} u={U} ink={ink} />
        <IsoBox x={5.1} y={1.3} z={4.3} w={2.5} d={2.4} h={0.9} color={p.machine} u={U} ink={ink} />
        {/* sign on the head's left face */}
        <polygon points={poly([[5.4, 3.7, 4.45], [7.3, 3.7, 4.45], [7.3, 3.7, 5.05], [5.4, 3.7, 5.05]])} fill={p.paper} stroke={p.ink} strokeWidth="1.4" />
        <LeftText p={[6.35, 3.7, 4.56]} size={22} fill={p.ink}>
          {p.sign}
        </LeftText>
        {/* gauge on the base's right face with a jittering needle */}
        {(() => {
          const [gx, gy] = S([7.5, 2.5, 0.45]);
          return (
            <g transform={`translate(${gx} ${gy})`}>
              <ellipse rx="11" ry="14" fill={p.paper} stroke={p.ink} strokeWidth="1.6" transform="skewY(-30)" />
              <line x1="0" y1="0" x2="0" y2="-10" stroke={p.ink} strokeWidth="2" strokeLinecap="round">
                <animateTransform attributeName="transform" type="rotate" values="-50;40;10;60;-50" keyTimes={kt(0, SLAM, SLAM + 0.3, 2.6, 4)} dur="4s" repeatCount="indefinite" />
              </line>
            </g>
          );
        })()}
        {/* exhaust puffs from the head */}
        {[0, 1].map((i) => {
          const [vx, vy] = S([5.6, 1.7, 5.2]);
          return (
            <circle key={i} cx={vx} cy={vy} r="9" fill={dark ? p.floor : '#FFFFFF'} stroke={p.ink} strokeWidth="1.4">
              <animate attributeName="cy" values={`${vy};${vy - 70}`} dur="2s" begin={`${-i}s`} repeatCount="indefinite" />
              <animate attributeName="r" values="6;16" dur="2s" begin={`${-i}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0;1;0" dur="2s" begin={`${-i}s`} repeatCount="indefinite" />
            </circle>
          );
        })}

        {/* the punt: shuttles across the canal */}
        <g>
          <animateTransform
            attributeName="transform"
            type="translate"
            values={`0 0;0 0;${fx} ${fy};${fx} ${fy};0 0`}
            keyTimes={kt(0, 2.2, 3.0, 3.3, 4)}
            calcMode="spline"
            keySplines="0 0 1 1;0.45 0 0.3 1;0 0 1 1;0.45 0 0.3 1"
            dur="4s"
            repeatCount="indefinite"
          />
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="1s" repeatCount="indefinite" additive="sum" />
            <polygon points={poly([[8.6, 1.7, -0.36], [9.6, 1.7, -0.36], [9.6, 3.0, -0.36], [8.6, 3.0, -0.36]])} fill={p.ink} opacity="0.25" />
            <polygon points={poly([[8.6, 3.0, -0.3], [9.6, 3.0, -0.3], [9.75, 3.0, 0.02], [8.45, 3.0, 0.02]])} fill={shade(p.machine, -0.2)} stroke={p.ink} strokeWidth="1.4" strokeLinejoin="round" />
            <polygon points={poly([[9.6, 1.7, -0.3], [9.6, 3.0, -0.3], [9.75, 3.0, 0.02], [9.75, 1.55, 0.02]])} fill={shade(p.machine, -0.05)} stroke={p.ink} strokeWidth="1.4" strokeLinejoin="round" />
            <polygon points={poly([[8.45, 1.55, 0.02], [9.75, 1.55, 0.02], [9.75, 3.0, 0.02], [8.45, 3.0, 0.02]])} fill={shade(p.machine, 0.25)} stroke={p.ink} strokeWidth="1.4" strokeLinejoin="round" />
            {/* pole */}
            <line x1={S([8.7, 2.9, 0])[0]} y1={S([8.7, 2.9, 0])[1]} x2={S([8.7, 2.9, 2.6])[0] + 18} y2={S([8.7, 2.9, 2.6])[1]} stroke={p.ink} strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>

        {/* the binary block: pops out of the press, rides the punt, rises into rack 2 */}
        <g>
          <animateTransform
            attributeName="transform"
            type="translate"
            values={`0 0;0 0;${rel(b1)};${rel(b1)};${rel(b2)};${rel(b2)};${rel(b3)};${rel(b3)}`}
            keyTimes={kt(0, SLAM + 0.2, 2.1, 2.2, 3.0, 3.05, 3.4, 4)}
            calcMode="spline"
            keySplines="0 0 1 1;0.3 0 0.2 1;0 0 1 1;0.45 0 0.3 1;0 0 1 1;0.5 0 0.3 1;0 0 1 1"
            dur="4s"
            repeatCount="indefinite"
          />
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={kt(0, SLAM + 0.15, SLAM + 0.25, 3.2, 3.4, 4)} dur="4s" repeatCount="indefinite" />
          <circle cx={b0[0]} cy={b0[1] - 16} r="26" fill={p.glow} opacity="0.55" filter="url(#bp-glow)" />
          <g transform={`translate(${b0[0]} ${b0[1]})`}>
            <IsoBox x={-0.3} y={-0.3} z={0} w={0.6} d={0.6} h={0.55} color={p.glow} u={U} ink={ink} />
            <TopText p={[0, 0, 0.55]} size={11} fill={p.ink}>
              01
            </TopText>
          </g>
        </g>

        {/* far bank with the bare-metal racks */}
        <IsoBox x={10.6} y={-1.8} z={-0.6} w={3.8} d={8.2} h={0.6} color={p.floor} u={U} ink={ink} />
        {/* mooring post where the punt docks */}
        <IsoBox x={10.75} y={2.1} w={0.3} d={0.3} h={0.7} color={p.rack} u={U} ink={ink} />
        {[-1.4, 0.45, 2.3].map((ry, r) => (
          <g key={r}>
            <polygon points={poly([[RX, ry + 1.5, 0.01], [RX + 1.6, ry + 1.5, 0.01], [RX + 1.9, ry + 2.3, 0.01], [RX + 0.3, ry + 2.3, 0.01]])} fill={p.ink} opacity="0.18" filter="url(#bp-blur)" />
            <IsoBox x={RX} y={ry} w={1.6} d={1.5} h={3.3} color={p.rack} u={U} ink={ink} />
            {/* blade slots on the left face, each with an LED */}
            {[0, 1, 2, 3, 4, 5].map((k) => {
              const z0 = 0.35 + k * 0.48;
              return (
                <g key={k}>
                  <polygon points={poly([[RX + 0.15, ry + 1.5, z0], [RX + 1.45, ry + 1.5, z0], [RX + 1.45, ry + 1.5, z0 + 0.32], [RX + 0.15, ry + 1.5, z0 + 0.32]])} fill={shade(p.rack, -0.45)} stroke={p.ink} strokeWidth="0.8" />
                  <circle cx={S([RX + 1.25, ry + 1.5, z0 + 0.16])[0]} cy={S([RX + 1.25, ry + 1.5, z0 + 0.16])[1]} r="3.2" fill={k % 3 === 1 ? p.machine : p.glow}>
                    <Flicker dur={k % 2 ? 2 : 1} seed={r * 7 + k} low={0.25} />
                  </circle>
                </g>
              );
            })}
            {/* landing flash on the front rack when the binary arrives */}
            {r === 2 && (
              <polygon points={poly([[RX, ry + 1.5, 0], [RX + 1.6, ry + 1.5, 0], [RX + 1.6, ry + 1.5, 3.3], [RX, ry + 1.5, 3.3]])} fill={p.glow} style={{ mixBlendMode: 'screen' }}>
                <animate attributeName="opacity" values="0;0;0.75;0;0" keyTimes={kt(0, 3.3, 3.4, 3.8, 4)} dur="4s" repeatCount="indefinite" />
              </polygon>
            )}
            <LeftText p={[RX + 0.55, ry + 1.5, 3.4]} size={11} fill={dark ? p.glow : p.ink}>
              {['fra-1', 'iad-1', 'sin-1'][r]}
            </LeftText>
          </g>
        ))}

        {/* the slam: flash + ring at the press mouth */}
        {(() => {
          const [mx, my] = S([6.35, 2.5, 1.0]);
          return (
            <g>
              <circle cx={mx} cy={my} r="60" fill={p.glow} filter="url(#bp-glow)" opacity="0">
                <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={kt(0, SLAM - 0.02, SLAM + 0.04, SLAM + 0.5, 4)} dur="4s" repeatCount="indefinite" />
              </circle>
              <ellipse cx={mx} cy={my} rx="40" ry="23" fill="none" stroke={p.ink} strokeWidth="3" opacity="0">
                <animate attributeName="rx" values="40;40;150;150" keyTimes={kt(0, SLAM, SLAM + 0.5, 4)} dur="4s" repeatCount="indefinite" />
                <animate attributeName="ry" values="23;23;86;86" keyTimes={kt(0, SLAM, SLAM + 0.5, 4)} dur="4s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0;0;0.9;0;0" keyTimes={kt(0, SLAM - 0.01, SLAM + 0.02, SLAM + 0.5, 4)} dur="4s" repeatCount="indefinite" />
              </ellipse>
            </g>
          );
        })()}
      </g>

      {/* caption strip */}
      <g transform="translate(60 830)">
        <rect x="0" y="-26" width="360" height="40" fill={p.glow} stroke={p.ink} strokeWidth="2" />
        <text x="16" y="1" fontFamily={FONTS.mono} fontWeight={700} fontSize="20" fill={p.ink}>
          $ punt deploy ./server
        </text>
        <rect x="300" y="-16" width="13" height="22" fill={p.ink}>
          <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.5;0.5;1" dur="1s" repeatCount="indefinite" />
        </rect>
      </g>
    </svg>
  );
}

/** The ram's piston rod: a pale cylinder from the head down to the ram block. */
function IsoCylinderRam({ p, ink }: { p: P; ink: { stroke: string; strokeWidth: number } }) {
  const [x, top] = S([6.35, 2.5, 4.3]);
  const bottom = S([6.35, 2.5, 2.7])[1];
  return <rect x={x - 9} y={top} width="18" height={bottom - top} fill={shade(p.floor, -0.1)} stroke={ink.stroke} strokeWidth={ink.strokeWidth} />;
}
