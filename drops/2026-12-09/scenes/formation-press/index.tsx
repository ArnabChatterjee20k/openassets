import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Formation Press',
  description:
    'Landing-page hero for Stampwell: blank formation papers ride a conveyor into a C-frame press that slams an acid seal onto each one with a flash, and the stamped certificates stack up on the out-tray. Gear, gauge, steam, status lamp and a slowly turning seal. Loops seamlessly.',
  tags: ['hero', 'isometric', 'machine', 'incorporation', 'animated svg', 'process'],
};

// Every SMIL duration divides the loop: 4, 2, 1 s.
export const scene: SceneConfig = { width: 1200, height: 900, loop: 4 };

export const schema = z.object({
  sign: text('Press sign').default('stampwell'),
  bgTop: color('Background top').default('#0B0B0B'),
  bgBottom: color('Background bottom').default('#1E1A22'),
  floor: color('Floor').default('#1A1A1A'),
  machine: color('Machine body').default('#E9EDE0'),
  trim: color('Machine trim').default('#FF00E5'),
  ink: color('Stamp ink').default('#C6FF00'),
  paper: color('Paper').default('#F0FFE0'),
  pop: color('Pop').default('#00F0FF'),
  belt: color('Conveyor belt').default('#2B2B2B'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  riso: { bgTop: '#F4EFE6', bgBottom: '#EAE2D3', floor: '#E2D8C6', machine: '#FFFFFF', trim: '#0078BF', ink: '#FF48B0', paper: '#FFFFFF', pop: '#FFE800', belt: '#1F2A6B' },
  notary: { bgTop: '#0D0D0F', bgBottom: '#1C1C20', floor: '#16161A', machine: '#2A2A2E', trim: '#C9A45C', ink: '#E3173E', paper: '#F3EDE2', pop: '#E8D9B5', belt: '#0F0F12' },
  ultraviolet: { bgTop: '#12001F', bgBottom: '#24003D', floor: '#1C0030', machine: '#FBEFFF', trim: '#FF2E88', ink: '#FFD600', paper: '#FBEFFF', pop: '#B026FF', belt: '#2E0A4A' },
  swiss: { bgTop: '#F5F5F0', bgBottom: '#E6E6E1', floor: '#DCDCD6', machine: '#FFFFFF', trim: '#0A0A0A', ink: '#E3000F', paper: '#FFFFFF', pop: '#E3000F', belt: '#0A0A0A' },
};

type P = z.infer<typeof schema>;

const U = 48;
const OX = 525;
const OY = 300;
const C30 = Math.cos(Math.PI / 6);
const INK = 'rgba(6,6,8,0.7)';
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const ink = { stroke: INK, strokeWidth: 1.3 };

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

// Conveyor & press geometry (world units)
const BELT = { x0: 0.4, x1: 11, y0: 4, y1: 6, z: 1.4 };
const RAM = { x: 6.9, y: 4.25, w: 1.5, d: 1.5 };
const SHEET = { w: 1.3, d: 1.1 };
const SHEET_X0 = 0.7; // where sheets appear
const UNDER_RAM = RAM.x + (RAM.w - SHEET.w) / 2;
const STACK_X = 11.6;
const shift = (dx: number) => `${(dx * C30 * U).toFixed(1)} ${(dx * 0.5 * U).toFixed(1)}`;

/** A sheet riding the belt: in → under the ram (stamped at the hit) → out-tray. One 4 s trip. */
function Sheet({ p, begin }: { p: P; begin: number }) {
  const y = BELT.y0 + (BELT.y1 - BELT.y0 - SHEET.d) / 2;
  const z = BELT.z + 0.04;
  const x = SHEET_X0;
  const top = poly([[x, y, z], [x + SHEET.w, y, z], [x + SHEET.w, y + SHEET.d, z], [x, y + SHEET.d, z]]);
  const line = (k: number, len: number) => poly([[x + 0.2, y + 0.25 + k * 0.2, z], [x + 0.2 + len, y + 0.25 + k * 0.2, z]]);
  const [scx, scy] = S([x + SHEET.w * 0.62, y + SHEET.d * 0.6, z]);
  const b = `${begin}s`;
  return (
    <g>
      <animateTransform attributeName="transform" type="translate" dur="4s" begin={b} repeatCount="indefinite" keyTimes="0;0.2;0.3;0.55;0.62;1" values={`0 0;${shift(UNDER_RAM - x)};${shift(UNDER_RAM - x)};${shift(STACK_X - x)};${shift(STACK_X - x)};${shift(STACK_X - x)}`} calcMode="spline" keySplines="0.45 0 0.55 1;0 0 1 1;0.45 0 0.55 1;0 0 1 1;0 0 1 1" />
      <animate attributeName="opacity" dur="4s" begin={b} repeatCount="indefinite" keyTimes="0;0.04;0.56;0.62;1" values="0;1;1;0;0" />
      <polygon points={top} fill={p.paper} {...ink} />
      <polyline points={line(0, 0.6)} stroke={shade(p.paper, -0.5)} strokeWidth={1.4} fill="none" />
      <polyline points={line(1, 0.45)} stroke={shade(p.paper, -0.5)} strokeWidth={1.4} fill="none" />
      {/* the seal appears at the moment of the hit */}
      <g opacity={0}>
        <animate attributeName="opacity" dur="4s" begin={b} repeatCount="indefinite" calcMode="discrete" keyTimes="0;0.25;0.62" values="0;1;0" />
        <ellipse cx={scx} cy={scy} rx={0.36 * U * 1.22} ry={0.36 * U * 0.71} fill="none" stroke={p.ink} strokeWidth={4} />
        <ellipse cx={scx} cy={scy} rx={0.22 * U * 1.22} ry={0.22 * U * 0.71} fill={p.ink} opacity={0.85} />
      </g>
    </g>
  );
}

/** A gear drawn in the left face plane (plane y = const), spinning. */
function Gear({ at, r, teeth, fill, dur, reverse }: { at: P3; r: number; teeth: number; fill: string; dur: number; reverse?: boolean }) {
  const [x, y] = S(at);
  const d: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a0 = (i / (teeth * 2)) * Math.PI * 2;
    const a1 = ((i + 1) / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 ? r * 0.8 : r;
    d.push(`${i === 0 ? 'M' : 'L'}${(Math.cos(a0) * rr).toFixed(1)},${(Math.sin(a0) * rr).toFixed(1)} L${(Math.cos(a1) * rr).toFixed(1)},${(Math.sin(a1) * rr).toFixed(1)}`);
  }
  return (
    <g transform={`matrix(${C30} 0.5 0 1 ${x} ${y})`}>
      <g>
        <animateTransform attributeName="transform" type="rotate" from="0" to={reverse ? -360 : 360} dur={`${dur}s`} repeatCount="indefinite" />
        <path d={`${d.join(' ')} Z`} fill={fill} stroke={INK} strokeWidth={1.3} strokeLinejoin="round" />
        <circle r={r * 0.32} fill={shade(fill, -0.35)} stroke={INK} strokeWidth={1.2} />
        <circle r={r * 0.1} fill={INK} />
      </g>
    </g>
  );
}

/** Pressure gauge on the right face plane (plane x = const), needle swinging with each hit. */
function Gauge({ at, r, p }: { at: P3; r: number; p: P }) {
  const [x, y] = S(at);
  return (
    <g transform={`matrix(${C30} -0.5 0 1 ${x} ${y})`}>
      <circle r={r + 3} fill={shade(p.machine, -0.45)} stroke={INK} strokeWidth={1.3} />
      <circle r={r} fill={p.paper} />
      {Array.from({ length: 9 }, (_, i) => {
        const a = (-210 + i * 30) * (Math.PI / 180);
        return <line key={i} x1={Math.cos(a) * r * 0.72} y1={Math.sin(a) * r * 0.72} x2={Math.cos(a) * r * 0.9} y2={Math.sin(a) * r * 0.9} stroke={i > 6 ? p.trim : INK} strokeWidth={i > 6 ? 2.4 : 1.4} />;
      })}
      <g>
        <animateTransform attributeName="transform" type="rotate" dur="2s" repeatCount="indefinite" keyTimes="0;0.4;0.5;0.7;1" values="-150;-120;20;-60;-150" calcMode="spline" keySplines="0.4 0 0.6 1;0.2 0 0.1 1;0.4 0 0.6 1;0.4 0 0.6 1" />
        <line x1={0} y1={0} x2={r * 0.78} y2={0} stroke={p.trim} strokeWidth={2.6} strokeLinecap="round" />
      </g>
      <circle r={2.6} fill={INK} />
    </g>
  );
}

function Steam({ at, p, dark }: { at: P3; p: P; dark: boolean }) {
  const [x, y] = S(at);
  return (
    <g>
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={x} cy={y} r={6} fill={dark ? '#ffffff' : shade(p.bgBottom, -0.25)} opacity={0}>
          <animate attributeName="cy" values={`${y};${y - 90}`} dur="2s" begin={`-${(i * 0.66).toFixed(2)}s`} repeatCount="indefinite" />
          <animate attributeName="cx" values={`${x};${x + 26}`} dur="2s" begin={`-${(i * 0.66).toFixed(2)}s`} repeatCount="indefinite" />
          <animate attributeName="r" values="6;22" dur="2s" begin={`-${(i * 0.66).toFixed(2)}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0.35;0" dur="2s" begin={`-${(i * 0.66).toFixed(2)}s`} repeatCount="indefinite" />
        </circle>
      ))}
    </g>
  );
}

/** Soft cast shadow on the floor, away from the key light (up-left). */
function Shadow({ x, y, w, d, h }: { x: number; y: number; w: number; d: number; h: number }) {
  const l = h * 0.35;
  return <polygon points={poly([[x, y, 0.01], [x + w + l, y, 0.01], [x + w + l, y + d + l * 0.6, 0.01], [x, y + d + l * 0.6, 0.01]])} fill="#000" opacity={0.35} filter="url(#fp-blur)" />;
}

function Seal({ cx, cy, r, color: c, id }: { cx: number; cy: number; r: number; color: string; id: string }) {
  return (
    <g>
      <defs>
        <path id={`${id}-arc`} d={`M${cx},${cy} m-${r * 0.82},0 a${r * 0.82},${r * 0.82} 0 1,1 ${r * 1.64},0 a${r * 0.82},${r * 0.82} 0 1,1 -${r * 1.64},0`} />
      </defs>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={c} strokeWidth={r * 0.03} />
      <circle cx={cx} cy={cy} r={r * 0.65} fill="none" stroke={c} strokeWidth={r * 0.015} />
      <text fill={c} style={{ fontFamily: FONTS.majormono, fontSize: r * 0.17, letterSpacing: r * 0.02 }}>
        <textPath href={`#${id}-arc`}>stampwell · filed · approved · stampwell · filed · approved ·</textPath>
      </text>
      <path d={`M${cx - r * 0.3} ${cy - r * 0.02} l${r * 0.2} ${r * 0.2} l${r * 0.42} ${r * -0.44}`} fill="none" stroke={c} strokeWidth={r * 0.1} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

export default function FormationPress(p: P) {
  const dark = isDark(p.bgTop);
  const body = p.machine;
  const legs: ReactNode[] = [];
  for (const lx of [1.0, 5.2, 9.6]) {
    for (const ly of [BELT.y0 + 0.15, BELT.y1 - 0.45]) legs.push(<IsoBox key={`${lx}-${ly}`} x={lx} y={ly} w={0.3} d={0.3} h={BELT.z - 0.5} color={shade(p.belt, 0.25)} u={U} ink={ink} />);
  }
  // Ram travel: down 1.55 units at 0.5 of each 2 s cycle.
  const drop = 1.55 * U;
  const ramZ = BELT.z + 0.05 + 1.55; // raised bottom
  const [hitX, hitY] = S([RAM.x + RAM.w / 2, RAM.y + RAM.d / 2, BELT.z + 0.05]);

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${scene.width} ${scene.height}`}>
      <defs>
        <linearGradient id="fp-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.bgTop} />
          <stop offset="1" stopColor={p.bgBottom} />
        </linearGradient>
        <radialGradient id="fp-glow">
          <stop offset="0" stopColor={p.ink} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.ink} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="fp-glow2">
          <stop offset="0" stopColor={p.trim} stopOpacity="0.4" />
          <stop offset="1" stopColor={p.trim} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="fp-flash">
          <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="0.3" stopColor={p.ink} stopOpacity="0.8" />
          <stop offset="1" stopColor={p.ink} stopOpacity="0" />
        </radialGradient>
        <pattern id="fp-dots" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.2" fill={dark ? '#ffffff' : '#000000'} opacity={dark ? 0.09 : 0.12} />
        </pattern>
        <filter id="fp-blur" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="fp-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>

      {/* backdrop: gradient wall, dot grid, coloured glows, a giant seal turning slowly */}
      <rect width={scene.width} height={scene.height} fill="url(#fp-bg)" />
      <rect width={scene.width} height={scene.height} fill="url(#fp-dots)" />
      <circle cx={760} cy={300} r={420} fill="url(#fp-glow)" opacity={dark ? 0.55 : 0.4} />
      <circle cx={200} cy={820} r={420} fill="url(#fp-glow2)" opacity={0.7} />
      <g opacity={dark ? 0.1 : 0.14}>
        <g>
          {/* sways rather than spins, so the 4 s loop is seamless */}
          <animateTransform attributeName="transform" type="rotate" values="-8 830 250;8 830 250;-8 830 250" dur="4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" />
          <Seal cx={830} cy={250} r={210} color={p.ink} id="fp-bgseal" />
        </g>
      </g>

      <g transform={`translate(${OX} ${OY})`}>
        {/* floor platform */}
        <polygon points={poly([[-0.8, 1.6, -0.35], [14, 1.6, -0.35], [14, 8.2, -0.35], [-0.8, 8.2, -0.35]])} fill={shade(p.floor, -0.3)} transform="translate(0 14)" opacity={0.8} />
        <IsoBox x={-0.8} y={1.6} z={-0.35} w={14.8} d={6.6} h={0.35} color={p.floor} u={U} ink={ink} />
        {/* floor safety stripes around the press */}
        {Array.from({ length: 7 }, (_, i) => (
          <polygon key={i} points={poly([[6.2 + i * 0.42, 6.6, 0.01], [6.42 + i * 0.42, 6.6, 0.01], [6.32 + i * 0.42, 7.1, 0.01], [6.1 + i * 0.42, 7.1, 0.01]])} fill={p.ink} opacity={0.8} />
        ))}

        {/* shadows */}
        <Shadow x={6.4} y={1.9} w={2.4} d={1.4} h={7.4} />
        <Shadow x={BELT.x0} y={BELT.y0} w={BELT.x1 - BELT.x0} d={BELT.y1 - BELT.y0} h={1.6} />
        <Shadow x={11.3} y={4.1} w={1.8} d={1.8} h={2} />

        {/* press column (back) */}
        <IsoBox x={6.4} y={1.9} w={2.4} d={1.4} h={7.4} color={body} u={U} ink={ink} />
        {/* trim band on the column's left face */}
        <polygon points={poly([[6.4, 3.3, 0.6], [8.8, 3.3, 0.6], [8.8, 3.3, 1.0], [6.4, 3.3, 1.0]])} fill={p.trim} {...ink} />
        <Gear at={[7.05, 3.3, 3.2]} r={30} teeth={10} fill={shade(body, -0.2)} dur={4} />
        <Gear at={[7.95, 3.3, 2.35]} r={20} teeth={8} fill={p.trim} dur={2} reverse />
        <Gauge at={[8.8, 2.6, 4.6]} r={22} p={p} />
        {/* pipe + steam from the column top */}
        <IsoCylinder x={6.9} y={2.3} z={7.4} r={0.18} h={0.9} color={shade(body, -0.25)} u={U} ink={ink} />
        <Steam at={[6.9, 2.3, 8.4]} p={p} dark={dark} />

        {/* conveyor: legs, frame, belt with moving tread */}
        {legs}
        <IsoBox x={BELT.x0} y={BELT.y0} z={BELT.z - 0.5} w={BELT.x1 - BELT.x0} d={BELT.y1 - BELT.y0} h={0.5} color={p.belt} u={U} ink={ink} />
        {Array.from({ length: 13 }, (_, i) => {
          const x = BELT.x0 + 0.4 + i * 0.8;
          return (
            <polyline key={i} points={poly([[x, BELT.y0 + 0.05, BELT.z + 0.01], [x, BELT.y1 - 0.05, BELT.z + 0.01]])} stroke={shade(p.belt, 0.35)} strokeWidth={2} fill="none">
              <animateTransform attributeName="transform" type="translate" values={`0 0;${shift(0.8)}`} dur="1s" repeatCount="indefinite" />
            </polyline>
          );
        })}
        {/* side rail with trim */}
        <polygon points={poly([[BELT.x0, BELT.y1, BELT.z - 0.12], [BELT.x1, BELT.y1, BELT.z - 0.12], [BELT.x1, BELT.y1, BELT.z - 0.24], [BELT.x0, BELT.y1, BELT.z - 0.24]])} fill={p.trim} opacity={0.9} />

        {/* in-hopper of blank forms at the start */}
        <IsoBox x={-0.4} y={3.8} z={BELT.z} w={1.1} d={2.4} h={1.3} color={shade(body, -0.08)} u={U} ink={ink} />
        {[0, 1, 2, 3].map((k) => (
          <polygon key={k} points={poly([[-0.25, 4.3, BELT.z + 1.3 + k * 0.07], [0.6, 4.3, BELT.z + 1.3 + k * 0.07], [0.6, 5.7, BELT.z + 1.3 + k * 0.07], [-0.25, 5.7, BELT.z + 1.3 + k * 0.07]])} fill={p.paper} {...ink} strokeWidth={0.8} />
        ))}
        <text transform={`matrix(${C30} 0.5 0 1 ${S([-0.25, 6.2, BELT.z + 0.45]).join(' ')})`} style={{ fontFamily: FONTS.majormono, fontSize: 15, letterSpacing: 2 }} fill={INK}>
          in
        </text>

        {/* sheets riding the belt, one under the ram on each hit */}
        <Sheet p={p} begin={0} />
        <Sheet p={p} begin={-2} />

        {/* the ram: shaft + head + inked face, pumping every 2 s */}
        <g>
          <animateTransform attributeName="transform" type="translate" dur="2s" repeatCount="indefinite" keyTimes="0;0.4;0.5;0.62;1" values={`0 0;0 -6;0 ${drop};0 ${drop * 0.9};0 0`} calcMode="spline" keySplines="0.4 0 0.6 1;0.7 0 0.9 0.6;0.2 0.8 0.3 1;0.45 0 0.55 1" />
          <IsoBox x={RAM.x + 0.5} y={RAM.y + 0.5} z={ramZ + 0.5} w={0.5} d={0.5} h={3.6} color={shade(body, -0.3)} u={U} ink={ink} />
          <IsoBox x={RAM.x} y={RAM.y} z={ramZ + 0.12} w={RAM.w} d={RAM.d} h={0.55} color={body} u={U} ink={ink} />
          <IsoBox x={RAM.x + 0.08} y={RAM.y + 0.08} z={ramZ} w={RAM.w - 0.16} d={RAM.d - 0.16} h={0.12} color={p.ink} u={U} ink={ink} />
        </g>

        {/* the arm over the belt, with the sign and the status lamp */}
        <IsoBox x={6.4} y={3.3} z={6.1} w={2.4} d={3.0} h={1.3} color={body} u={U} ink={ink} />
        <polygon points={poly([[6.48, 6.3, 6.28], [8.72, 6.3, 6.28], [8.72, 6.3, 7.22], [6.48, 6.3, 7.22]])} fill={p.trim} {...ink} />
        <text
          transform={`matrix(${C30} 0.5 0 1 ${S([7.6, 6.3, 6.6]).join(' ')})`}
          textAnchor="middle"
          style={{ fontFamily: FONTS.majormono, fontSize: Math.min(17, 190 / Math.max(6, p.sign.length * 1.05)), letterSpacing: 1 }}
          fill={isDark(p.trim) ? p.paper : '#0B0B0B'}
        >
          {p.sign.slice(0, 14)}
        </text>
        {/* arm's right face: two indicator lights */}
        {[3.8, 4.4].map((yy, i) => {
          const [lx, ly] = S([8.8, yy, 6.75]);
          return (
            <circle key={i} cx={lx} cy={ly} r={5} fill={i ? p.pop : p.ink} stroke={INK} strokeWidth={1}>
              <Flicker dur={i ? 2 : 4} seed={i + 3} low={0.3} />
            </circle>
          );
        })}
        {/* status lamp on top */}
        <IsoCylinder x={7.6} y={4.8} z={7.4} r={0.3} h={0.15} color={shade(body, -0.35)} u={U} ink={ink} />
        <IsoCylinder x={7.6} y={4.8} z={7.55} r={0.22} h={0.4} color={p.ink} u={U} ink={ink} />
        <circle cx={S([7.6, 4.8, 7.8])[0]} cy={S([7.6, 4.8, 7.8])[1]} r={34} fill={p.ink} opacity={0.4} filter="url(#fp-soft)">
          <animate attributeName="opacity" values="0.15;0.15;0.75;0.2;0.15" keyTimes="0;0.45;0.5;0.7;1" dur="2s" repeatCount="indefinite" />
        </circle>

        {/* out-tray with the growing stack of stamped certificates */}
        <IsoBox x={11.3} y={4.1} w={1.8} d={1.8} h={BELT.z - 0.5} color={p.trim} u={U} ink={ink} />
        {Array.from({ length: 8 }, (_, k) => {
          const j = (rand(k * 3.3) - 0.5) * 0.12;
          return <IsoBox key={k} x={11.55 + j} y={4.35 - j} z={BELT.z - 0.5 + k * 0.09} w={SHEET.w} d={SHEET.d} h={0.09} color={k % 2 ? p.paper : shade(p.paper, -0.08)} u={U} ink={{ stroke: INK, strokeWidth: 0.8 }} />;
        })}
        {(() => {
          const [cx, cy] = S([11.55 + SHEET.w * 0.62, 4.35 + SHEET.d * 0.6, BELT.z - 0.5 + 8 * 0.09]);
          return <ellipse cx={cx} cy={cy} rx={0.36 * U * 1.22} ry={0.36 * U * 0.71} fill="none" stroke={p.ink} strokeWidth={4} />;
        })()}
        {/* the pop: a certificate springs off the stack once per loop with sparks */}
        {(() => {
          const [cx, cy] = S([12.2, 4.9, BELT.z + 0.4]);
          return (
            <g>
              <g opacity={0}>
                <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.6;0.62;0.82;0.9;1" dur="4s" repeatCount="indefinite" />
                <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -70;0 -56;0 -60;0 -60" keyTimes="0;0.6;0.7;0.78;0.9;1" dur="4s" repeatCount="indefinite" calcMode="spline" keySplines="0 0 1 1;0.2 0.9 0.3 1;0.4 0 0.6 1;0.4 0 0.6 1;0 0 1 1" />
                <g transform={`translate(${cx} ${cy}) rotate(-8)`}>
                  <rect x={-34} y={-24} width={68} height={48} rx={3} fill={p.paper} stroke={INK} strokeWidth={1.3} />
                  <rect x={-28} y={-18} width={56} height={36} rx={2} fill="none" stroke={shade(p.paper, -0.45)} strokeWidth={1} strokeDasharray="2 2" />
                  <circle cx={14} cy={6} r={10} fill="none" stroke={p.ink} strokeWidth={3} />
                  <path d="M9 6 l4 4 l7 -8" fill="none" stroke={p.ink} strokeWidth={2.4} strokeLinecap="round" />
                  <line x1={-22} y1={-8} x2={2} y2={-8} stroke={INK} strokeWidth={1.4} />
                  <line x1={-22} y1={0} x2={-4} y2={0} stroke={INK} strokeWidth={1.4} />
                </g>
              </g>
              {Array.from({ length: 6 }, (_, i) => {
                const a = (-150 + i * 24) * (Math.PI / 180);
                return (
                  <line key={i} x1={cx + Math.cos(a) * 46} y1={cy - 60 + Math.sin(a) * 46} x2={cx + Math.cos(a) * 64} y2={cy - 60 + Math.sin(a) * 64} stroke={i % 2 ? p.pop : p.ink} strokeWidth={3} strokeLinecap="round" opacity={0}>
                    <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.66;0.7;0.8;1" dur="4s" repeatCount="indefinite" />
                  </line>
                );
              })}
            </g>
          );
        })()}

        {/* impact flash + ink sparks under the ram on every hit */}
        <circle cx={hitX} cy={hitY} r={80} fill="url(#fp-flash)" opacity={0} style={{ mixBlendMode: dark ? 'screen' : 'multiply' }}>
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.49;0.51;0.65;1" dur="2s" repeatCount="indefinite" />
          <animate attributeName="r" values="40;40;120;150;40" keyTimes="0;0.49;0.51;0.65;1" dur="2s" repeatCount="indefinite" />
        </circle>
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2 + 0.3;
          const dx = Math.cos(a) * (50 + rand(i) * 30);
          const dy = Math.sin(a) * (26 + rand(i * 3) * 16);
          return (
            <circle key={i} cx={hitX} cy={hitY} r={3 + rand(i * 7) * 3} fill={i % 3 ? p.ink : p.trim} opacity={0}>
              <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.5;0.52;0.7;1" dur="2s" repeatCount="indefinite" />
              <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;${(dx * 0.4).toFixed(1)} ${(dy * 0.4).toFixed(1)};${dx.toFixed(1)} ${dy.toFixed(1)};0 0`} keyTimes="0;0.5;0.53;0.7;1" dur="2s" repeatCount="indefinite" />
            </circle>
          );
        })}
      </g>

      {/* drifting paper confetti in the air */}
      {Array.from({ length: 14 }, (_, i) => {
        const x = 80 + rand(i * 5.3) * 1040;
        const y0 = 80 + rand(i * 2.1) * 700;
        const dur = [4, 2, 4, 4][i % 4];
        return (
          <rect key={i} x={x} y={y0} width={6} height={4} fill={i % 3 === 0 ? p.trim : i % 3 === 1 ? p.ink : p.pop} opacity={0.6}>
            <animateTransform attributeName="transform" type="translate" values={`0 0;${(rand(i) * 30 - 15).toFixed(1)} -40;0 0`} dur={`${dur}s`} begin={`-${(rand(i * 9) * dur).toFixed(2)}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.15;0.7;0.15" dur={`${dur}s`} begin={`-${(rand(i * 9) * dur).toFixed(2)}s`} repeatCount="indefinite" />
          </rect>
        );
      })}
    </svg>
  );
}
