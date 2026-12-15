import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, IsoGrid, IsoWindow, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Polish Line',
  description:
    'Landing-page hero for a release tool: raw code blocks leave a terminal hopper on a conveyor, get buffed to chrome under a spinning polishing wheel, stamped with a version tag and dropped into the registry crate, while gears turn, the console fills its progress bar and the ship beacon flashes. Loops seamlessly.',
  tags: ['hero', 'isometric', 'developer', 'pipeline', 'machine', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1, 0.5 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  sign: text('Gantry sign').default('v2.0'),
  wallTop: color('Wall top').default('#EEF0F4'),
  wallBottom: color('Wall bottom').default('#C3C8D1'),
  floor: color('Floor').default('#B8C0CC'),
  machine: color('Machine').default('#2A2F3D'),
  metal: color('Chrome').default('#E4E7EC'),
  raw: color('Raw code').default('#8A90A0'),
  accent: color('Accent').default('#3D5AFE'),
  pop: color('Pop').default('#FF3DB4'),
  screen: color('Screen').default('#0E1120'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  night: { wallTop: '#0B0D14', wallBottom: '#1C2030', floor: '#3A4050', machine: '#1A1D27', metal: '#C9CED8', raw: '#5E6474', accent: '#5C78FF' },
  dusk: { wallTop: '#E9E3F5', wallBottom: '#F49CBB', floor: '#C9B8DC', machine: '#231942', accent: '#5E4AE3', pop: '#FF4F6D', screen: '#1E1638' },
  blueprint: { wallTop: '#134AA8', wallBottom: '#0F3B8C', floor: '#2F64C4', machine: '#0B2B66', metal: '#EAF2FF', raw: '#7FB2FF', accent: '#FFDD00', pop: '#FFFFFF', screen: '#071E4A' },
  brutal: { wallTop: '#FFFDF2', wallBottom: '#FFE45C', floor: '#F2E9C9', machine: '#111111', metal: '#FFFFFF', raw: '#B9B39A', accent: '#5C8AFF', pop: '#FF5C8A', screen: '#111111' },
};

type P = z.infer<typeof schema>;

const U = 44;
const LOOP = scene.loop;
const OX = 520;
const OY = 225;
const C30 = Math.cos(Math.PI / 6);
const INK = 'rgba(12,14,24,0.6)';
const ink = { stroke: INK };
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const spline = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;

// Conveyor: blocks ride from the hopper (x0) to the crate (x1) along y = BY on the belt top (BZ).
const X0 = 3.3;
const X1 = 12.3;
const BY = 5;
const BZ = 1.15;
const at = (f: number) => X0 + (X1 - X0) * f;
const BUFF = 0.25; // fraction of the run where the wheel polishes
const STAMP = 0.5; // fraction where the press stamps (lands every 2 s for 3 blocks)

/** Matrix placing local 2D units (x along world +x, y down = -z) on a left face (plane y = const). */
const leftFace = (p: P3, k = U) => {
  const [sx, sy] = S(p);
  return `matrix(${C30 * k} ${0.5 * k} 0 ${k} ${sx} ${sy})`;
};
/** Local x runs along world -y on a right face (plane x = const), so text reads left to right. */
const rightFace = (p: P3, k = U) => {
  const [sx, sy] = S(p);
  return `matrix(${C30 * k} ${-0.5 * k} 0 ${k} ${sx} ${sy})`;
};

function Shadow({ x, y, w, d, h }: { x: number; y: number; w: number; d: number; h: number }) {
  const l = h * 0.45;
  return <polygon points={poly([[x, y + d, 0.01], [x + w, y + d, 0.01], [x + w + l * 0.5, y + d + l, 0.01], [x + l * 0.5, y + d + l, 0.01]])} fill="#0A0C18" opacity="0.18" filter="url(#pl-blur)" />;
}

/** A gear drawn in a left-face plane, spinning. */
function Gear({ c, r, teeth, dur, dir, fill }: { c: P3; r: number; teeth: number; dur: number; dir: 1 | -1; fill: string }) {
  const d: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 ? r * 0.78 : r;
    d.push(`${(Math.cos(a) * rr).toFixed(3)},${(Math.sin(a) * rr).toFixed(3)}`);
  }
  return (
    <g transform={leftFace(c)}>
      <g>
        <animateTransform attributeName="transform" type="rotate" from="0" to={`${dir * 360}`} dur={`${dur}s`} repeatCount="indefinite" />
        <polygon points={d.join(' ')} fill={fill} stroke={INK} strokeWidth={1.2 / U} strokeLinejoin="round" />
        <circle r={r * 0.3} fill={shade(fill, -0.4)} />
        <circle r={r * 0.1} fill={shade(fill, 0.4)} />
      </g>
    </g>
  );
}

/** One code block riding the belt: raw → polished → tagged, fading in at the hopper and out into the crate. */
function Block({ i, p }: { i: number; p: P }) {
  const begin = `-${(i * 2).toFixed(1)}s`;
  const [ax, ay] = S([X0, BY - 0.4, BZ]);
  const [bx, by] = S([X1, BY - 0.4, BZ]);
  const box = (c: string) => <IsoBox x={0} y={0} z={0} w={0.8} d={0.8} h={0.55} color={c} u={U} ink={ink} />;
  const show = (from: number) => ({ attributeName: 'opacity', values: '0;0;1;1', keyTimes: `0;${from};${from + 0.005};1`, dur: `${LOOP}s`, begin, repeatCount: 'indefinite', calcMode: 'discrete' as const });
  return (
    <g opacity="0">
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.04;0.95;1" dur={`${LOOP}s`} begin={begin} repeatCount="indefinite" />
      <animateMotion path={`M${ax},${ay} L${bx},${by}`} dur={`${LOOP}s`} begin={begin} repeatCount="indefinite" />
      {box(p.raw)}
      {/* raw code: little dashes of syntax on the top */}
      <g opacity="0.6">
        {[0, 1, 2].map((k) => (
          <polyline key={k} points={poly([[0.15, 0.2 + k * 0.2, 0.56], [0.15 + 0.25 + rand(i * 3 + k) * 0.35, 0.2 + k * 0.2, 0.56]])} stroke={shade(p.raw, -0.45)} strokeWidth="2" strokeLinecap="round" />
        ))}
      </g>
      <g opacity="0">
        <animate {...show(BUFF + 0.02)} />
        {box(p.metal)}
        <polygon points={poly([[0.8, 0.1, 0.5], [0.8, 0.35, 0.5], [0.8, 0.35, 0.05], [0.8, 0.1, 0.05]])} fill="#ffffff" opacity="0.7" />
        <polygon points={poly([[0.1, 0.1, 0.55], [0.4, 0.1, 0.55], [0.4, 0.7, 0.55], [0.1, 0.7, 0.55]])} fill="#ffffff" opacity="0.45" />
      </g>
      <g opacity="0">
        <animate {...show(STAMP + 0.01)} />
        <IsoWindow face="left" plane={0.8} a={0.18} z={0.14} w={0.46} h={0.28} fill={p.accent} u={U} ink={ink} />
        <IsoWindow face="right" plane={0.8} a={0.2} z={0.14} w={0.4} h={0.28} fill={shade(p.accent, -0.2)} u={U} ink={ink} />
      </g>
    </g>
  );
}

function Stars({ p }: { p: P }) {
  const out: ReactNode[] = [];
  for (let i = 0; i < 14; i++) {
    const x = 60 + rand(i * 3.1) * 1080;
    const y = 40 + rand(i * 7.7) * 220;
    const s = 5 + rand(i * 1.3) * 9;
    const dur = [2, 3, 6][i % 3];
    out.push(
      <path key={i} d={`M${x},${y - s} Q${x},${y} ${x + s},${y} Q${x},${y} ${x},${y + s} Q${x},${y} ${x - s},${y} Q${x},${y} ${x},${y - s}Z`} fill={i % 4 === 0 ? p.pop : '#FFFFFF'}>
        <animate attributeName="opacity" values="0.15;1;0.15" dur={`${dur}s`} begin={`-${(rand(i * 5.9) * dur).toFixed(2)}s`} repeatCount="indefinite" />
      </path>,
    );
  }
  return <g>{out}</g>;
}

function Orb({ x, y, r, dur, delay }: { x: number; y: number; r: number; dur: number; delay: number }) {
  return (
    <g>
      <animateTransform attributeName="transform" type="translate" values={`0 0;0 ${-r * 0.5};0 0`} dur={`${dur}s`} begin={`-${delay}s`} repeatCount="indefinite" {...spline} />
      <ellipse cx={x} cy={y + r * 2.4} rx={r * 0.8} ry={r * 0.18} fill="#0A0C18" opacity="0.08" />
      <circle cx={x} cy={y} r={r} fill="url(#pl-orb)" stroke="rgba(16,18,25,0.25)" strokeWidth="1" />
      <ellipse cx={x - r * 0.35} cy={y - r * 0.4} rx={r * 0.32} ry={r * 0.18} fill="#ffffff" opacity="0.9" transform={`rotate(-30 ${x - r * 0.35} ${y - r * 0.4})`} />
    </g>
  );
}

export default function PolishLine(p: P) {
  const dark = parseInt(p.wallTop.slice(1, 3), 16) < 0x60;
  const L = `${LOOP}s`;

  // Belt top quad and moving cleats.
  const beltTop = poly([[X0 - 0.3, BY - 0.6, BZ], [X1 + 0.2, BY - 0.6, BZ], [X1 + 0.2, BY + 0.6, BZ], [X0 - 0.3, BY + 0.6, BZ]]);
  const speed = (X1 - X0) / LOOP; // world units per second
  const step = speed * 0.5; // cleat spacing: one cleat per 0.5 s
  const [stx, sty] = [step * C30 * U, step * 0.5 * U];

  // Buffing wheel centre (in the belt's mid plane) and stamp position.
  const WX = at(BUFF) + 0.4;
  const SX = at(STAMP) + 0.4;
  const [sparkX, sparkY] = S([WX, BY + 0.4, BZ + 0.6]);
  const [flashX, flashY] = S([SX, BY, BZ + 0.6]);
  const [beaconX, beaconY] = S([13.2, 2, 5.05]);
  const moment = { values: '0;0;1;0.2;0.9;0;0', keyTimes: '0;0.54;0.55;0.57;0.59;0.63;1', dur: L, repeatCount: 'indefinite' } as const;

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="pl-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.wallTop} />
          <stop offset="1" stopColor={p.wallBottom} />
        </linearGradient>
        <radialGradient id="pl-glow">
          <stop offset="0" stopColor={p.accent} stopOpacity="0.35" />
          <stop offset="1" stopColor={p.accent} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pl-pink">
          <stop offset="0" stopColor={p.pop} stopOpacity="0.28" />
          <stop offset="1" stopColor={p.pop} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pl-orb" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.45" stopColor="#C9CED8" />
          <stop offset="0.7" stopColor="#7D8596" />
          <stop offset="1" stopColor="#E6E9EE" />
        </radialGradient>
        <linearGradient id="pl-chrome" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.5" stopColor={shade(p.metal, -0.25)} />
          <stop offset="1" stopColor="#F4F5F8" />
        </linearGradient>
        <filter id="pl-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="pl-glowf" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <clipPath id="pl-belt">
          <polygon points={beltTop} />
        </clipPath>
      </defs>

      {/* ── Studio wall ── */}
      <rect width="1200" height="900" fill="url(#pl-wall)" />
      <g opacity={dark ? 0.12 : 0.18} stroke={dark ? '#ffffff' : '#101219'} strokeWidth="1">
        {Array.from({ length: 13 }, (_, i) => (
          <line key={i} x1={i * 100} y1="0" x2={i * 100} y2="900" />
        ))}
      </g>
      <ellipse cx="600" cy="460" rx="560" ry="380" fill="url(#pl-glow)">
        <animate attributeName="rx" values="560;600;560" dur={L} repeatCount="indefinite" {...spline} />
      </ellipse>
      <ellipse cx="980" cy="180" rx="320" ry="240" fill="url(#pl-pink)" />
      <Stars p={p} />
      <Orb x={150} y={210} r={34} dur={3} delay={0} />
      <Orb x={1070} y={330} r={22} dur={3} delay={1.2} />
      <Orb x={240} y={380} r={14} dur={2} delay={0.5} />

      <g transform={`translate(${OX} ${OY})`}>
        {/* ── Floor plinth ── */}
        <IsoBox x={0} y={0} z={-0.7} w={15} d={10} h={0.7} color={shade(p.floor, -0.1)} u={U} ink={ink} />
        <IsoGrid x={0} y={0} w={15} d={10} u={U} color={shade(p.floor, -0.5)} opacity={0.25} />
        {/* safety stripe along the conveyor */}
        <polygon points={poly([[X0 - 0.3, BY + 1.3, 0.01], [X1 + 0.2, BY + 1.3, 0.01], [X1 + 0.2, BY + 1.5, 0.01], [X0 - 0.3, BY + 1.5, 0.01]])} fill={p.accent} opacity="0.55" />

        <Shadow x={1} y={3.6} w={2} d={2.8} h={3.4} />
        <Shadow x={12} y={0.6} w={2.2} d={2.8} h={4.2} />
        <Shadow x={X0} y={BY - 0.6} w={X1 - X0} d={1.2} h={1.2} />
        <Shadow x={8.6} y={7.4} w={2.4} d={1.2} h={1.6} />

        {/* ── Back pipe from hopper to the press ── */}
        <polyline points={poly([[2, 3.6, 3.0], [2, 3.0, 3.0], [SX, 3.0, 3.0], [SX, 3.0, 4.6]])} stroke={shade(p.metal, -0.35)} strokeWidth="9" fill="none" strokeLinejoin="round" />
        <polyline points={poly([[2, 3.6, 3.0], [2, 3.0, 3.0], [SX, 3.0, 3.0], [SX, 3.0, 4.6]])} stroke={p.metal} strokeWidth="4" fill="none" strokeLinejoin="round" />
        <polyline points={poly([[2, 3.0, 3.0], [SX, 3.0, 3.0]])} stroke={p.accent} strokeWidth="2" strokeDasharray="4 14" fill="none">
          <animate attributeName="stroke-dashoffset" values="0;-18" dur="0.5s" repeatCount="indefinite" />
        </polyline>

        {/* ── Registry shelf (back right) ── */}
        {[[12, 0.6], [14, 0.6], [12, 3.2]].map(([x, y], k) => (
          <IsoBox key={k} x={x} y={y} z={0} w={0.16} d={0.16} h={4.4} color={p.machine} u={U} ink={ink} />
        ))}
        {[0.1, 1.5, 2.9, 4.3].map((z, k) => (
          <IsoBox key={k} x={12} y={0.6} z={z} w={2.16} d={2.76} h={0.12} color={p.metal} u={U} ink={ink} />
        ))}
        {[
          [12.2, 0.9, 0.22],
          [13.1, 1.9, 0.22],
          [12.3, 2.1, 1.62],
          [13.2, 0.8, 1.62],
          [12.4, 1.2, 3.02],
          [13.2, 2.2, 3.02],
        ].map(([x, y, z], k) => (
          <g key={k}>
            <IsoBox x={x} y={y} z={z} w={0.75} d={0.75} h={0.65} color={k % 3 === 1 ? shade(p.metal, -0.08) : p.metal} u={U} ink={ink} />
            <polyline points={poly([[x + 0.3, y + 0.75, z], [x + 0.3, y + 0.75, z + 0.65], [x + 0.3, y, z + 0.65]])} stroke={p.accent} strokeWidth="3" fill="none" />
          </g>
        ))}
        <IsoBox x={14} y={3.2} z={0} w={0.16} d={0.16} h={4.4} color={p.machine} u={U} ink={ink} />
        {/* ship beacon on top: flashes once per loop */}
        <IsoCylinder x={13.2} y={2} z={4.42} r={0.28} h={0.18} color={p.machine} u={U} ink={ink} />
        <circle cx={beaconX} cy={beaconY - 6} r="9" fill={p.pop} stroke={INK} strokeWidth="1.2" filter="url(#pl-glowf)" />
        <ellipse cx={beaconX} cy={beaconY - 6} rx="10" ry="5" fill="none" stroke={p.pop} strokeWidth="3" opacity="0">
          <animate attributeName="opacity" values="0;0;0.9;0;0" keyTimes="0;0.545;0.55;0.68;1" dur={L} repeatCount="indefinite" />
          <animate attributeName="rx" values="10;10;14;90;90" keyTimes="0;0.545;0.55;0.68;1" dur={L} repeatCount="indefinite" />
          <animate attributeName="ry" values="5;5;7;45;45" keyTimes="0;0.545;0.55;0.68;1" dur={L} repeatCount="indefinite" />
        </ellipse>
        <circle cx={beaconX} cy={beaconY - 6} r="40" fill={p.pop} opacity="0" filter="url(#pl-blur)">
          <animate attributeName="opacity" {...moment} />
        </circle>

        {/* ── Back gantry posts (buffer + press) ── */}
        <IsoBox x={WX - 0.15} y={BY - 1.2} z={0} w={0.3} d={0.3} h={3.9} color={p.machine} u={U} ink={ink} />
        <IsoBox x={SX - 0.2} y={BY - 1.25} z={0} w={0.4} d={0.4} h={4.4} color={p.machine} u={U} ink={ink} />

        {/* ── Terminal hopper ── */}
        <IsoBox x={1} y={3.6} z={0} w={2.2} d={2.8} h={3.5} color={p.machine} u={U} ink={ink} />
        <IsoBox x={0.85} y={3.45} z={3.5} w={2.5} d={3.1} h={0.35} color={p.metal} u={U} ink={ink} />
        {/* exit slot */}
        <IsoWindow face="right" plane={3.2} a={BY - 0.55} z={BZ - 0.05} w={1.1} h={0.75} fill="#05060B" u={U} ink={ink} />
        {/* screen with prompt + blinking cursor, in the left face */}
        <IsoWindow face="left" plane={6.4} a={1.2} z={1.75} w={1.8} h={1.35} fill={shade(p.machine, 0.25)} u={U} ink={ink} />
        <IsoWindow face="left" plane={6.4} a={1.3} z={1.85} w={1.6} h={1.15} fill={p.screen} u={U} ink={ink} />
        <g transform={leftFace([1.45, 6.4, 2.75])}>
          <polyline points="0,0 0.22,0.16 0,0.32" fill="none" stroke={p.accent} strokeWidth={0.07} strokeLinecap="round" strokeLinejoin="round" />
          <rect x="0.34" y="0.26" width="0.3" height="0.06" fill={p.accent} />
          <rect x="0.72" y="0.02" width="0.14" height="0.3" fill={p.pop}>
            <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.5;0.51;1" dur="1s" repeatCount="indefinite" calcMode="discrete" />
          </rect>
          <rect x="0" y="0.5" width="1.2" height="0.05" fill="#5B6274" />
          <rect x="0" y="0.62" width="0.8" height="0.05" fill="#5B6274" />
        </g>
        <Gear c={[1.6, 6.4, 0.9]} r={0.45} teeth={10} dur={2} dir={1} fill={p.metal} />
        <Gear c={[2.45, 6.4, 0.65]} r={0.3} teeth={8} dur={1.5} dir={-1} fill={shade(p.metal, -0.15)} />

        {/* ── Conveyor ── */}
        {[X0 + 0.3, at(0.5), X1 - 0.3].map((x, k) => (
          <IsoBox key={k} x={x} y={BY + 0.35} z={0} w={0.2} d={0.2} h={BZ - 0.2} color={p.machine} u={U} ink={ink} />
        ))}
        <IsoBox x={X0 - 0.3} y={BY - 0.6} z={BZ - 0.25} w={X1 - X0 + 0.5} d={1.2} h={0.25} color={shade(p.machine, 0.2)} u={U} ink={ink} top={false} />
        <polygon points={beltTop} fill={shade(p.machine, 0.35)} stroke={INK} strokeWidth="1.2" />
        <g clipPath="url(#pl-belt)">
          <g>
            <animateTransform attributeName="transform" type="translate" from="0 0" to={`${stx} ${sty}`} dur="0.5s" repeatCount="indefinite" />
            {Array.from({ length: Math.ceil((X1 - X0) / step) + 3 }, (_, k) => {
              const x = X0 - 0.3 - step + k * step;
              return <polyline key={k} points={poly([[x, BY - 0.6, BZ], [x, BY + 0.6, BZ]])} stroke={shade(p.machine, 0.05)} strokeWidth="2" />;
            })}
          </g>
        </g>
        {/* rollers' end caps on the front edge */}
        {Array.from({ length: 10 }, (_, k) => {
          const [cx, cy] = S([X0 + k * ((X1 - X0) / 9), BY + 0.6, BZ - 0.12]);
          return (
            <g key={k} transform={`translate(${cx} ${cy})`}>
              <ellipse rx="4.5" ry="5.5" fill={p.metal} stroke={INK} strokeWidth="1" />
              <line x1="-3" y1="0" x2="3" y2="0" stroke={INK} strokeWidth="1">
                <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="1s" repeatCount="indefinite" />
              </line>
            </g>
          );
        })}

        {/* ── Blocks on the belt ── */}
        {[0, 1, 2].map((i) => (
          <Block key={i} i={i} p={p} />
        ))}

        {/* ── Polishing wheel (spins in the belt's plane) ── */}
        <g transform={leftFace([WX, BY, BZ + 1.45])}>
          <circle r="0.85" fill={shade(p.metal, -0.1)} stroke={INK} strokeWidth={1.2 / U} />
          <circle r="0.72" fill="url(#pl-chrome)" />
          <g>
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="0.5s" repeatCount="indefinite" />
            {Array.from({ length: 12 }, (_, k) => {
              const a = (k / 12) * Math.PI * 2;
              return <line key={k} x1={Math.cos(a) * 0.25} y1={Math.sin(a) * 0.25} x2={Math.cos(a) * 0.7} y2={Math.sin(a) * 0.7} stroke={shade(p.metal, -0.4)} strokeWidth={0.035} />;
            })}
          </g>
          <circle r="0.22" fill={p.machine} />
          <circle r="0.08" fill={p.accent} />
        </g>
        {/* the arm holding it */}
        <polyline points={poly([[WX, BY - 1.05, 3.9], [WX, BY, 3.9], [WX, BY, BZ + 1.45]])} stroke={p.machine} strokeWidth="7" fill="none" strokeLinejoin="round" />
        {/* sparks where wheel meets block */}
        <g transform={`translate(${sparkX} ${sparkY})`}>
          {Array.from({ length: 7 }, (_, k) => {
            const a = -0.3 - (k / 6) * 2.4;
            const len = 14 + rand(k * 2.1) * 18;
            return (
              <line key={k} x1="0" y1="0" x2={Math.cos(a) * len} y2={Math.sin(a) * len * 0.8} stroke={k % 2 ? p.pop : '#FFFFFF'} strokeWidth="2.2" strokeLinecap="round" opacity="0">
                <animate attributeName="opacity" values="0;1;0" dur="0.5s" begin={`-${(rand(k * 4.3) * 0.5).toFixed(2)}s`} repeatCount="indefinite" />
              </line>
            );
          })}
        </g>

        {/* ── Version press ── */}
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 24;0 24;0 0;0 0" keyTimes="0;0.38;0.48;0.54;0.66;1" dur="2s" repeatCount="indefinite" />
          <IsoBox x={SX - 0.08} y={BY - 0.08} z={2.2} w={0.16} d={0.16} h={1.9} color={p.metal} u={U} ink={ink} />
          <IsoBox x={SX - 0.55} y={BY - 0.55} z={1.85} w={1.1} d={1.1} h={0.45} color={p.accent} u={U} ink={ink} />
        </g>
        <circle cx={flashX} cy={flashY} r="34" fill="#FFFFFF" opacity="0" filter="url(#pl-blur)">
          <animate attributeName="opacity" values="0;0;0.95;0;0" keyTimes="0;0.47;0.5;0.62;1" dur="2s" repeatCount="indefinite" />
        </circle>

        {/* ── Front posts + gantry beams ── */}
        <IsoBox x={WX - 0.15} y={BY - 1.2} z={3.9} w={0.3} d={1.35} h={0.3} color={p.machine} u={U} ink={ink} />
        <IsoBox x={SX - 0.2} y={BY + 0.85} z={0} w={0.4} d={0.4} h={4.4} color={p.machine} u={U} ink={ink} />
        <IsoBox x={SX - 0.25} y={BY - 1.3} z={4.4} w={0.5} d={2.6} h={0.75} color={p.metal} u={U} ink={ink} />
        <g transform={rightFace([SX + 0.25, BY + 1.15, 4.97])}>
          <text x="0.32" y="0.1" fontFamily="'Space Mono', ui-monospace, monospace" fontWeight="700" fontSize="0.5" fill={p.machine} letterSpacing="0.02">
            {p.sign}
          </text>
        </g>
        <circle cx={S([SX + 0.25, BY + 1.3, 4.78])[0]} cy={S([SX + 0.25, BY + 1.3, 4.78])[1]} r="4" fill={p.pop}>
          <Flicker dur={2} seed={3} low={0.3} />
        </circle>

        {/* ── Crate at the end of the line ── */}
        <IsoBox x={X1 - 0.1} y={BY - 0.85} z={0} w={1.6} d={1.7} h={1.1} color={p.metal} u={U} ink={ink} top={false} />
        <polygon points={poly([[X1 - 0.1, BY - 0.85, 1.1], [X1 + 1.5, BY - 0.85, 1.1], [X1 + 1.5, BY + 0.85, 1.1], [X1 - 0.1, BY + 0.85, 1.1]])} fill={shade(p.machine, 0.15)} stroke={INK} strokeWidth="1.2" />
        <polyline points={poly([[X1 + 0.7, BY + 0.85, 0], [X1 + 0.7, BY + 0.85, 1.1]])} stroke={p.accent} strokeWidth="5" />
        <g transform={leftFace([X1 + 0.05, BY + 0.85, 0.75])}>
          <text x="0" y="0" fontFamily="'Space Mono', ui-monospace, monospace" fontWeight="700" fontSize="0.32" fill={p.machine}>
            REGISTRY
          </text>
        </g>

        {/* ── Floor decal: the command, painted on the floor ── */}
        <g transform={(() => {
          const [fx, fy] = S([3.4, 9.2, 0.01]);
          return `matrix(${C30 * U} ${0.5 * U} ${-C30 * U} ${0.5 * U} ${fx} ${fy})`;
        })()}>
          <text x="0" y="0" fontFamily="'Space Mono', ui-monospace, monospace" fontWeight="700" fontSize="0.62" fill={p.accent} opacity="0.55">
            ❯ burnish release
          </text>
        </g>

        {/* ── Raw code waiting by the hopper ── */}
        <IsoBox x={0.8} y={7.6} z={0} w={1.6} d={1.2} h={0.2} color={shade(p.floor, -0.35)} u={U} ink={ink} />
        {[
          [0.85, 7.65, 0.2],
          [1.6, 7.65, 0.2],
          [1.2, 7.7, 0.75],
        ].map(([x, y, z], k) => (
          <IsoBox key={k} x={x} y={y} z={z} w={0.7} d={0.7} h={0.55} color={p.raw} u={U} ink={ink} />
        ))}

        {/* ── Pallet of shipped releases (front right) ── */}
        <IsoBox x={12.4} y={7.4} z={0} w={1.8} d={1.4} h={0.2} color={shade(p.floor, -0.35)} u={U} ink={ink} />
        {[
          [12.5, 7.5, 0.2],
          [13.35, 7.5, 0.2],
          [12.9, 7.6, 0.85],
        ].map(([x, y, z], k) => (
          <g key={k}>
            <IsoBox x={x} y={y} z={z} w={0.75} d={0.75} h={0.65} color={p.metal} u={U} ink={ink} />
            <polyline points={poly([[x + 0.3, y + 0.75, z], [x + 0.3, y + 0.75, z + 0.65], [x + 0.3, y, z + 0.65]])} stroke={p.accent} strokeWidth="3" fill="none" />
          </g>
        ))}

        {/* ── Operator console (front) ── */}
        <IsoBox x={8.6} y={7.4} z={0} w={2.4} d={1.2} h={1.05} color={p.metal} u={U} ink={ink} />
        <IsoBox x={9.3} y={7.6} z={1.05} w={1.4} d={0.2} h={1.0} color={p.machine} u={U} ink={ink} />
        <IsoWindow face="left" plane={7.8} a={9.4} z={1.15} w={1.2} h={0.8} fill={p.screen} u={U} ink={ink} />
        <g transform={leftFace([9.5, 7.8, 1.75])}>
          <rect x="0" y="0" width="1.0" height="0.12" fill="#3A4050" />
          <rect x="0" y="0" width="0" height="0.12" fill={p.accent}>
            <animate attributeName="width" values="0;1.0;1.0;0" keyTimes="0;0.54;0.95;1" dur={L} repeatCount="indefinite" />
          </rect>
          <rect x="0" y="0.26" width="0.6" height="0.07" fill="#5B6274" />
          <rect x="0" y="0.4" width="0.8" height="0.07" fill="#5B6274" />
        </g>
        <IsoCylinder x={8.95} y={8.1} z={1.05} r={0.17} h={0.32} color="#FFFFFF" u={U} ink={ink} />
        {[0, 1].map((k) => {
          const [cx, cy] = S([8.95, 8.1, 1.45]);
          return (
            <path key={k} d={`M${cx - 3 + k * 6},${cy} q-6,-10 0,-20 q6,-10 0,-20`} fill="none" stroke={dark ? '#ffffff' : '#7D8596'} strokeWidth="2" strokeLinecap="round" opacity="0">
              <animate attributeName="opacity" values="0;0.7;0" dur="3s" begin={`-${k * 1.5}s`} repeatCount="indefinite" />
              <animateTransform attributeName="transform" type="translate" values="0 6;0 -10" dur="3s" begin={`-${k * 1.5}s`} repeatCount="indefinite" />
            </path>
          );
        })}
        {/* status lamp on the console */}
        <IsoCylinder x={10.7} y={8.2} z={1.05} r={0.12} h={0.25} color={p.machine} u={U} ink={ink} />
        <circle cx={S([10.7, 8.2, 1.42])[0]} cy={S([10.7, 8.2, 1.42])[1]} r="5.5" fill={p.accent} filter="url(#pl-glowf)">
          <animate attributeName="opacity" values="1;0.25;1" dur="1s" repeatCount="indefinite" />
        </circle>
      </g>

      {/* the moment: a soft flash over the whole line when a release ships */}
      <rect width="1200" height="900" fill={p.pop} opacity="0">
        <animate attributeName="opacity" values="0;0;0.1;0.02;0.07;0;0" keyTimes="0;0.54;0.55;0.57;0.59;0.63;1" dur={L} repeatCount="indefinite" />
      </rect>
    </svg>
  );
}
