import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Face, IsoBox, IsoCylinder, iso, pts, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'The Sticker Machine',
  description:
    'Landing-page hero: how a photo-sticker booth works, as one machine. Friends shuffle behind the curtain, the flash goes, and sheets ride a belt under the glitter shaker and the cutter to the tray. Loops seamlessly.',
  tags: ['hero', 'isometric', 'process', 'photo booth', 'stickers', 'conveyor', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  sign: text('Booth sign').default('BLINKED'),
  price: text('Price board').default('£8'),
  priceNote: text('Price note').default('A SHEET'),
  wall: color('Wall').default('#FFDDEB'),
  wallLow: color('Wall, lower').default('#FFC4DC'),
  floor: color('Floor').default('#FFF3F8'),
  tile: color('Floor tiles').default('#F3CFE0'),
  booth: color('Booth').default('#FF8FC0'),
  trim: color('Trim').default('#8A7BFF'),
  curtain: color('Curtain').default('#A89CFF'),
  machine: color('Machine').default('#F4ECFA'),
  belt: color('Belt').default('#4A2C5E'),
  pop: color('Lights').default('#4FD1C5'),
  lamp: color('Lamps').default('#FFE08A'),
  ink: color('Outline').default('#3A1F4A'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  night: { wall: '#2C1650', wallLow: '#3A1F66', floor: '#4B2E7A', tile: '#3C2368', booth: '#FF5CA8', trim: '#9B7BFF', curtain: '#6C4FE0', machine: '#CDBDEB', belt: '#170A2B', pop: '#5CF2DE', lamp: '#FFD84D', ink: '#12061F' },
  dusk: { wall: '#FFB59A', wallLow: '#FF9A8C', floor: '#FFE3D0', tile: '#FFC9B0', booth: '#F2567C', trim: '#7B3FB0', curtain: '#A35BD0', machine: '#FFF1E6', belt: '#4A1C44', pop: '#FFC93C', lamp: '#FFF0A8', ink: '#3D0E2A' },
  citrus: { wall: '#FFEFB5', wallLow: '#FFE08A', floor: '#FFFBEA', tile: '#FFE9A8', booth: '#FF8A3D', trim: '#FF5C96', curtain: '#FF9DBE', machine: '#FFF9EC', belt: '#4A2412', pop: '#3FBF6A', lamp: '#FFF6C8', ink: '#4A2412' },
  lido: { wall: '#CFEFF0', wallLow: '#AEE3E4', floor: '#F2FFFD', tile: '#CDEBE8', booth: '#FF7F96', trim: '#2F8FB0', curtain: '#6CC4DA', machine: '#FFFFFF', belt: '#17384A', pop: '#FFC93C', lamp: '#FFF2B0', ink: '#17384A' },
};

type P = z.infer<typeof schema>;

const U = 57;
const LOOP = scene.loop;
const OX = 408;
const OY = 352;
const C30 = Math.cos(Math.PI / 6);
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const f2 = (n: number) => n.toFixed(2);

/** Transforms that draw flat art in a world plane: origin at `p`, 1 unit = 1px * U. */
const onLeft = (p: P3) => `translate(${S(p).map(f2).join(' ')}) matrix(${C30} 0.5 0 1 0 0)`; // plane y = const, faces the viewer's left
const onRight = (p: P3) => `translate(${S(p).map(f2).join(' ')}) matrix(${C30} -0.5 0 1 0 0)`; // plane x = const
const onTop = (p: P3) => `translate(${S(p).map(f2).join(' ')}) matrix(${C30} 0.5 ${-C30} 0.5 0 0)`; // flat

const spline = (n: number) => ({ calcMode: 'spline' as const, keySplines: Array(n).fill('0.45 0 0.55 1').join(';') });

/** Soft contact shadow on the floor. */
function Shadow({ x, y, w, d, o = 0.22 }: { x: number; y: number; w: number; d: number; o?: number }) {
  return <polygon points={poly([[x - 0.1, y, 0], [x + w, y - 0.1, 0], [x + w + 0.35, y + d + 0.45, 0], [x + 0.1, y + d + 0.5, 0]])} fill="var(--sm)" opacity={o} filter="url(#sm-blur)" />;
}

/** A bitmap drawn with unit cells around (0, 0). */
function Bits({ rows, cell, fill }: { rows: string[]; cell: number; fill: string }) {
  let d = '';
  rows.forEach((r, y) => [...r].forEach((ch, x) => ch === '#' && (d += `M${f2((x - r.length / 2) * cell)} ${f2((y - rows.length / 2) * cell)}h${cell + 0.15}v${cell + 0.15}h${-cell - 0.15}z`)));
  return <path d={d} fill={fill} />;
}
const OPEN = ['#...#', '#...#', '.....', '#...#', '.###.'];
const SHUT = ['.....', '##.##', '.....', '.....', '.###.'];
const WINK = ['#....', '#..##', '.....', '#...#', '.###.'];

/** One sheet of stickers, lying flat on the belt. `cut` shows the cut lines. */
function SheetArt({ p, stage }: { p: P; stage: 'blank' | 'photo' | 'glitter' | 'cut' }) {
  const w = 1.3 * U;
  const q = w / 2 - 8;
  const fills = [p.trim, p.booth, p.pop, p.lamp];
  const faces = [OPEN, WINK, OPEN, SHUT];
  return (
    <g>
      <rect x={-w / 2 + 3} y={-w / 2 + 5} width={w} height={w} fill={p.ink} opacity={0.28} />
      <rect x={-w / 2} y={-w / 2} width={w} height={w} fill="#FFFDFE" stroke={p.ink} strokeWidth={1.3} />
      {stage !== 'blank' &&
        fills.map((c, i) => (
          <g key={i} transform={`translate(${(i % 2 ? 1 : -1) * (q / 2 + 2)} ${(i > 1 ? 1 : -1) * (q / 2 + 2)})`}>
            <rect x={-q / 2} y={-q / 2} width={q} height={q} rx={stage === 'cut' ? 5 : 1} fill={c} stroke={stage === 'cut' ? p.ink : 'none'} strokeWidth={1} />
            <Bits rows={faces[i]} cell={3.2} fill={p.ink} />
          </g>
        ))}
      {(stage === 'glitter' || stage === 'cut') &&
        [[-22, -25], [20, -8], [-6, 21], [25, 24], [-26, 8], [4, -22]].map(([x, y], i) => <rect key={i} x={x} y={y} width={3.4} height={3.4} fill={['#FFFDFE', p.lamp][i % 2]} stroke={p.ink} strokeWidth={0.4} />)}
    </g>
  );
}

// ---- layout (world units): the booth at the back left, the belt running down-right
const BOOTH = { x: 0, y: 0.2, w: 3.1, d: 3.0, h: 4.6 };
const BELT = { y: 1.0, d: 1.8, z: 1.25, x0: 3.1, x1: 11.3 };
const MID = BELT.y + BELT.d / 2;
const PITCH = 2.0; // one sheet every 2 units; the belt moves one pitch every 2 s
const STEP = 2;

/** Roller drum lying across the belt, seen from its near end. */
function Roller({ x, z, r, p, fill, dur }: { x: number; z: number; r: number; p: P; fill: string; dur: number }) {
  const y0 = BELT.y - 0.12;
  const y1 = BELT.y + BELT.d + 0.12;
  const [ax, ay] = S([x, y0, z]);
  const [bx, by] = S([x, y1, z]);
  // The round end lies in the y = const plane; the barrel is its sweep along y.
  const end = (cx: number, cy: number) => Array.from({ length: 28 }, (_, i): [number, number] => {
    const a = (i / 28) * Math.PI * 2;
    const X = Math.cos(a) * r * U;
    const Z = Math.sin(a) * r * U;
    return [cx + X * C30, cy + X * 0.5 - Z];
  });
  const near = end(bx, by);
  const far = end(ax, ay);
  // Silhouette: the two points furthest either side of the sweep direction.
  const nx = -(by - ay);
  const ny = bx - ax;
  const side = near.map(([a, b]) => (a - bx) * nx + (b - by) * ny);
  const hi = side.indexOf(Math.max(...side));
  const lo = side.indexOf(Math.min(...side));
  const path = (ps: [number, number][]) => ps.map(([a, b]) => `${f2(a)},${f2(b)}`).join(' ');
  return (
    <g stroke={p.ink} strokeWidth={1.5} strokeLinejoin="round">
      <polygon points={path(far)} fill={shade(fill, -0.2)} />
      <polygon points={path([near[hi], near[lo], far[lo], far[hi]])} fill={fill} />
      <polygon points={path([near[hi], near[lo], far[lo], far[hi]])} fill="url(#sm-barrel)" stroke="none" />
      <polygon points={path(near)} fill={shade(fill, -0.12)} />
      <g transform={`${onLeft([x, y1, z])}`}>
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0;360" dur={`${dur}s`} repeatCount="indefinite" />
          <circle r={r * U * 0.62} fill={shade(fill, 0.3)} strokeWidth={1.2} />
          {[0, 90].map((a) => (
            <line key={a} x1={-r * U * 0.62} x2={r * U * 0.62} y1={0} y2={0} transform={`rotate(${a})`} strokeWidth={2} />
          ))}
          <circle r={r * U * 0.2} fill={p.ink} />
        </g>
      </g>
    </g>
  );
}

/** Portal frame over the belt: two posts and a head. Posts behind, sheets, then the front half. */
function Posts({ x, w, h, p, c, part }: { x: number; w: number; h: number; p: P; c: string; part: 'back' | 'front' }) {
  const ink = { stroke: p.ink, strokeWidth: 1.5 };
  return part === 'back' ? <IsoBox x={x} y={BELT.y - 0.5} z={0} w={w} d={0.42} h={h} color={c} u={U} ink={ink} /> : <IsoBox x={x} y={BELT.y + BELT.d + 0.08} z={0} w={w} d={0.42} h={h} color={c} u={U} ink={ink} />;
}

/** Someone in the queue, drawn facing us. Feet at (x, y). `hop` jumps when the flash goes. */
function Friend({ x, y, p, top, hair, skin, face, hop, style, seed }: { x: number; y: number; p: P; top: string; hair: string; skin: string; face: string[]; hop?: boolean; style: 'bob' | 'buns'; seed: number }) {
  const ink = { stroke: p.ink, strokeWidth: 1.6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  return (
    <g transform={`translate(${S([x, y, 0]).map(f2).join(' ')})`}>
      <ellipse cx={8} cy={3} rx={40} ry={17} fill={p.ink} opacity={0.26} filter="url(#sm-blur)" />
      <g>
        {hop && <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -20;0 0;0 -7;0 0;0 0" keyTimes="0;0.52;0.56;0.61;0.635;0.66;1" dur={`${LOOP}s`} repeatCount="indefinite" />}
        {[-11, 11].map((lx) => (
          <g key={lx}>
            <path d={`M${lx} -52V-6`} stroke={p.ink} strokeWidth={15} />
            <path d={`M${lx} -52V-6`} stroke={shade(p.trim, -0.25)} strokeWidth={12} />
            <path d={`M${lx - 9} 2V-5a8 8 0 0 1 9 -7h3a7 7 0 0 1 7 7V2z`} fill={p.lamp} {...ink} />
          </g>
        ))}
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" {...spline(2)} dur="2s" begin={`-${seed * 0.7}s`} repeatCount="indefinite" />
          {style === 'bob' && <path d="M-32 -140C-36 -186 36 -186 32 -140V-112C20 -104 -20 -104 -32 -112Z" fill={shade(hair, -0.15)} {...ink} />}
          <path d="M-25 -44V-84C-25 -106 25 -106 25 -84V-44C12 -38 -12 -38 -25 -44Z" fill={top} {...ink} />
          <path d="M-25 -58C-12 -52 12 -52 25 -58M-25 -70C-12 -64 12 -64 25 -70" fill="none" stroke="#FFFDFE" strokeWidth={4} opacity={0.85} />
          <path d="M-23 -86C-36 -76 -37 -62 -31 -52" fill="none" stroke={p.ink} strokeWidth={14} strokeLinecap="round" />
          <path d="M-23 -86C-36 -76 -37 -62 -31 -52" fill="none" stroke={shade(top, -0.12)} strokeWidth={11} strokeLinecap="round" />
          {/* Waving arm */}
          <g>
            <animateTransform attributeName="transform" type="rotate" values="0 22 -86;-16 22 -86;0 22 -86" {...spline(2)} dur={hop ? '1s' : '3s'} begin={`-${seed * 0.4}s`} repeatCount="indefinite" />
            <path d="M22 -84C36 -84 43 -96 44 -110" fill="none" stroke={p.ink} strokeWidth={14} strokeLinecap="round" />
            <path d="M22 -84C36 -84 43 -96 44 -110" fill="none" stroke={shade(top, -0.12)} strokeWidth={11} strokeLinecap="round" />
            <circle cx={44} cy={-114} r={7.5} fill={skin} {...ink} />
          </g>
          {style === 'buns' && [-22, 22].map((bx) => <circle key={bx} cx={bx} cy={-166} r={13} fill={hair} {...ink} />)}
          <circle cx={0} cy={-131} r={28} fill={skin} {...ink} />
          <path d="M-28 -132C-32 -172 32 -172 28 -132C20 -136 12 -142 6 -150C-2 -142 -16 -136 -28 -132Z" fill={hair} {...ink} />
          <g transform="translate(1 -124)">
            <Bits rows={face} cell={4.4} fill={p.ink} />
          </g>
          {[-17, 18].map((cx) => <ellipse key={cx} cx={cx} cy={-121} rx={5} ry={3} fill={p.booth} opacity={0.7} />)}
        </g>
      </g>
    </g>
  );
}

export default function StickerMachine(p: P) {
  const ink = { stroke: p.ink, strokeWidth: 1.5 };
  const night = parseInt(p.wall.slice(1, 3), 16) < 90;
  const wallX = -2.2;
  const wallY = -2.2;
  const bx = BOOTH.x + BOOTH.w;
  const by = BOOTH.y + BOOTH.d;
  const flashT = '0;0.5;0.515;0.535;0.555;0.62;1';
  const flash = '0;0;1;0.25;1;0;0';
  // The sheets: one group per slot, all sliding one pitch along x every STEP seconds.
  const [dx, dy] = [PITCH * C30 * U, PITCH * 0.5 * U];
  const slots: { x: number; stage: 'blank' | 'photo' | 'glitter' | 'cut' }[] = [
    { x: 2.2, stage: 'photo' },
    { x: 4.2, stage: 'photo' },
    { x: 6.2, stage: 'glitter' },
    { x: 8.2, stage: 'cut' },
  ];
  // Move, pause under the tools, move on.
  const ride = (from: string, to: string) => <animateTransform attributeName="transform" type="translate" values={`${from};${from};${to}`} keyTimes="0;0.4;1" {...spline(2)} dur={`${STEP}s`} repeatCount="indefinite" />;

  const feet: ReactNode[] = [0, 1, 2].map((i) => {
    const x = 0.55 + i * 0.82;
    const shoe = [p.pop, p.lamp, p.booth][i];
    const leg = [p.ink, '#9C6448', p.trim][i];
    return (
      <g key={i}>
        {[0, 0.3].map((o, k) => {
          const [sx, sy] = S([x + o, by - 0.12, 0.16]);
          return (
            <g key={k}>
              <animateTransform attributeName="transform" type="translate" values={k ? '0 0;0 -5;0 0;0 0;0 0' : '0 0;0 0;0 0;0 -5;0 0'} dur={`${[2, 1, 2][i]}s`} begin={`-${i * 0.35}s`} repeatCount="indefinite" />
              <path d={`M${f2(sx)} ${f2(sy - 2)}V${f2(sy - 40)}`} stroke={leg} strokeWidth={9} />
              <path d={`M${f2(sx - 8)} ${f2(sy + 1)}c-7 -1 -9 6 -6 9l17 5c5 1 6 -4 4 -9l-5 -5z`} fill={shoe} stroke={p.ink} strokeWidth={1.4} strokeLinejoin="round" />
            </g>
          );
        })}
      </g>
    );
  });

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" style={{ ['--sm' as string]: p.ink }}>
      <defs>
        <filter id="sm-blur" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <filter id="sm-glow" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
        <linearGradient id="sm-barrel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.05" />
          <stop offset="1" stopColor={p.ink} stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id="sm-shine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity={night ? 0.1 : 0.5} />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <pattern id="sm-check" width={U * 2} height={U * 2} patternUnits="userSpaceOnUse">
          <path d={`M0 0H${U}V${U}H0ZM${U} ${U}H${U * 2}V${U * 2}H${U}Z`} fill={p.tile} />
        </pattern>
        <clipPath id="sm-belt">
          {/* Sheets appear from the booth's slot and vanish over the belt's end */}
          <polygon points={poly([[BELT.x0, BELT.y - 2, 3.4], [BELT.x0, BELT.y + BELT.d + 0.1, 3.4], [BELT.x0, BELT.y + BELT.d + 0.1, 0], [14, BELT.y + BELT.d + 0.1, 0], [14, BELT.y - 2, 6]])} />
        </clipPath>
        <clipPath id="sm-top">
          <polygon points={poly([[BELT.x0, BELT.y + 0.12, BELT.z], [BELT.x1, BELT.y + 0.12, BELT.z], [BELT.x1, BELT.y + BELT.d - 0.12, BELT.z], [BELT.x0, BELT.y + BELT.d - 0.12, BELT.z]])} />
        </clipPath>
        <clipPath id="sm-door">
          <polygon points={poly([[0.28, by, 0], [2.82, by, 0], [2.82, by, 3.1], [0.28, by, 3.1]])} />
        </clipPath>
      </defs>

      {/* ── Room: two walls and a checked floor, running off every edge ── */}
      <rect width="1200" height="900" fill={p.floor} />
      <g transform={`translate(${OX} ${OY})`}>
        <g transform={onTop([0, 0, 0])}>
          <rect x={-U * 14} y={-U * 14} width={U * 42} height={U * 42} fill={p.floor} />
          <rect x={-U * 14} y={-U * 14} width={U * 42} height={U * 42} fill="url(#sm-check)" />
        </g>
        <polygon points={poly([[wallX, wallY, 0], [20, wallY, 0], [20, wallY, 20], [wallX, wallY, 20]])} fill={p.wall} />
        <polygon points={poly([[wallX, wallY, 0], [wallX, 20, 0], [wallX, 20, 20], [wallX, wallY, 20]])} fill={shade(p.wall, -0.06)} />
        <polygon points={poly([[wallX, wallY, 0], [20, wallY, 0], [20, wallY, 1.9], [wallX, wallY, 1.9]])} fill={p.wallLow} />
        <polygon points={poly([[wallX, wallY, 0], [wallX, 20, 0], [wallX, 20, 1.9], [wallX, wallY, 1.9]])} fill={shade(p.wallLow, -0.06)} />
        <rect x={-OX} y={-OY} width="1200" height="420" fill="url(#sm-shine)" />
        {/* Dado rail and skirting */}
        {[1.9, 0.3].map((z) => (
          <polyline key={z} points={poly([[wallX, 20, z], [wallX, wallY, z], [20, wallY, z]])} fill="none" stroke={shade(p.wallLow, night ? 0.25 : -0.16)} strokeWidth={z > 1 ? 6 : 3} />
        ))}
        <polyline points={poly([[wallX, 20, 0], [wallX, wallY, 0], [20, wallY, 0]])} fill="none" stroke={p.ink} strokeOpacity={0.25} strokeWidth={2} />
        <polyline points={poly([[wallX, wallY, 0], [wallX, wallY, 20]])} stroke={p.ink} strokeOpacity={0.12} strokeWidth={2} />

        {/* Framed "best blinks" on the back wall */}
        {[[4.3, 3.2, 1.5, 1.5, SHUT, p.trim], [6.3, 3.5, 1.15, 1.15, WINK, p.pop], [8.0, 3.1, 1.7, 1.7, SHUT, p.booth], [10.3, 3.5, 1.2, 1.2, OPEN, p.lamp], [12.1, 3.2, 1.5, 1.5, SHUT, p.trim]].map((a, i) => {
          const [x, z, w, h, face, c] = a as [number, number, number, number, string[], string];
          return (
            <g key={i}>
              <Face u={U} fill="#FFFDFE" ink={ink} p={[[x, wallY, z], [x + w, wallY, z], [x + w, wallY, z + h], [x, wallY, z + h]]} />
              <Face u={U} fill={c} ink={{ stroke: p.ink, strokeWidth: 0.8 }} p={[[x + 0.14, wallY, z + 0.14], [x + w - 0.14, wallY, z + 0.14], [x + w - 0.14, wallY, z + h - 0.14], [x + 0.14, wallY, z + h - 0.14]]} />
              <g transform={onLeft([x + w / 2, wallY, z + h / 2])}>
                <Bits rows={face} cell={w * 6.2} fill={p.ink} />
              </g>
            </g>
          );
        })}

        {/* Lamp string along the top of the back wall */}
        <path d={Array.from({ length: 9 }, (_, i) => { const [a, b] = S([wallX + i * 1.9, wallY, 5.9]); const [q, r] = S([wallX + (i + 0.5) * 1.9, wallY, 5.35]); const [e, g] = S([wallX + (i + 1) * 1.9, wallY, 5.9]); return `${i ? '' : `M${f2(a)} ${f2(b)}`}Q${f2(q)} ${f2(r)} ${f2(e)} ${f2(g)}`; }).join('')} fill="none" stroke={p.ink} strokeWidth={2} />
        {Array.from({ length: 18 }, (_, i) => {
          const [a, b] = S([wallX + 0.5 + i * 0.95, wallY, 5.55]);
          return (
            <g key={i}>
              <circle cx={a} cy={b} r={16} fill={p.lamp} opacity={night ? 0.4 : 0.25} filter="url(#sm-glow)" />
              <circle cx={a} cy={b} r={7} fill={p.lamp} stroke={p.ink} strokeWidth={1.3}>
                <animate attributeName="fill" values={`${p.lamp};${shade(p.lamp, 0.7)};${p.lamp}`} dur="2s" begin={`-${((i % 4) * 0.5).toFixed(1)}s`} repeatCount="indefinite" />
              </circle>
            </g>
          );
        })}

        {/* Price board on the left wall */}
        <Face u={U} fill={p.ink} ink={ink} p={[[wallX, 5.1, 2.9], [wallX, 2.5, 2.9], [wallX, 2.5, 5.2], [wallX, 5.1, 5.2]]} />
        <Face u={U} fill={p.booth} ink={{ stroke: p.ink, strokeWidth: 1 }} p={[[wallX, 4.98, 3.02], [wallX, 2.62, 3.02], [wallX, 2.62, 5.08], [wallX, 4.98, 5.08]]} />
        <g transform={onRight([wallX, 3.8, 3.85])} fontFamily="'VT323','Silkscreen',ui-monospace,monospace" textAnchor="middle" fill={p.ink}>
          <text fontSize={Math.min(92, 190 / Math.max(2, p.price.length))}>{p.price}</text>
          <text y={30} fontSize={Math.min(32, 250 / Math.max(6, p.priceNote.length))}>{p.priceNote}</text>
        </g>

        {/* Sticker-capsule machine by the back wall */}
        <Shadow x={12.0} y={-1.6} w={1.2} d={1.2} />
        <IsoBox x={12.0} y={-1.6} z={0} w={1.2} d={1.2} h={1.5} color={p.booth} u={U} ink={ink} />
        <g transform={onLeft([12.6, -0.4, 0.8])}>
          <circle r={15} fill={p.lamp} {...ink} />
          <rect x={-3} y={-13} width={6} height={26} rx={2} fill={p.ink}>
            <animateTransform attributeName="transform" type="rotate" values="0;0;180;180" keyTimes="0;0.3;0.6;1" dur="3s" repeatCount="indefinite" />
          </rect>
          <rect x={-15} y={23} width={30} height={14} rx={3} fill={p.ink} />
        </g>
        {(() => {
          const [a, b] = S([12.6, -1.0, 2.25]);
          return (
            <g>
              <circle cx={a} cy={b} r={45} fill={night ? '#FFFFFF' : '#FFFDFE'} fillOpacity={night ? 0.25 : 0.75} {...ink} />
              {[[-22, 22], [0, 28], [22, 21], [-31, 4], [-11, 8], [11, 9], [31, 3], [-20, -11], [2, -9], [22, -12]].map(([x, y], i) => (
                <circle key={i} cx={a + x} cy={b + y} r={11} fill={[p.pop, p.booth, p.lamp, p.trim][i % 4]} stroke={p.ink} strokeWidth={1.3} />
              ))}
              <path d={`M${a - 32} ${b - 14}A34 34 0 0 1 ${a - 8} ${b - 34}`} fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
              <rect x={a - 15} y={b - 56} width={30} height={14} rx={5} fill={p.trim} {...ink} />
            </g>
          );
        })()}

        {/* ── Shadows ── */}
        <Shadow x={BOOTH.x} y={BOOTH.y} w={BOOTH.w} d={BOOTH.d} o={0.34} />
        <Shadow x={BELT.x0} y={BELT.y} w={BELT.x1 - BELT.x0} d={BELT.d} o={0.3} />

        {/* ── Belt: legs, frame, moving surface ── */}
        {[4.0, 6.9, 10.6].map((x) => (
          <g key={x}>
            <IsoBox x={x} y={BELT.y + 0.1} z={0} w={0.24} d={0.24} h={BELT.z - 0.3} color={p.trim} u={U} ink={ink} />
          </g>
        ))}
        <IsoBox x={BELT.x0} y={BELT.y} z={BELT.z - 0.42} w={BELT.x1 - BELT.x0} d={BELT.d} h={0.42} color={p.machine} u={U} ink={ink} />
        {[4.0, 6.9, 10.6].map((x) => (
          <IsoBox key={x} x={x} y={BELT.y + BELT.d - 0.3} z={0} w={0.24} d={0.24} h={BELT.z - 0.42} color={p.trim} u={U} ink={ink} />
        ))}
        <Face u={U} fill={p.belt} ink={ink} p={[[BELT.x0, BELT.y + 0.12, BELT.z], [BELT.x1, BELT.y + 0.12, BELT.z], [BELT.x1, BELT.y + BELT.d - 0.12, BELT.z], [BELT.x0, BELT.y + BELT.d - 0.12, BELT.z]]} />
        <g clipPath="url(#sm-top)">
          <g>
            {ride('0 0', `${f2(dx)} ${f2(dy)}`)}
            {Array.from({ length: 21 }, (_, i) => {
              const x = BELT.x0 - PITCH + 0.2 + i * 0.5;
              return <polyline key={i} points={poly([[x, BELT.y + 0.12, BELT.z], [x, BELT.y + BELT.d - 0.12, BELT.z]])} stroke={shade(p.belt, 0.24)} strokeWidth={2.4} fill="none" />;
            })}
          </g>
        </g>
        {/* Rivets and a pilot light on the belt's side */}
        {Array.from({ length: 13 }, (_, i) => {
          const [a, b] = S([BELT.x0 + 0.35 + i * 0.62, BELT.y + BELT.d, BELT.z - 0.21]);
          return <ellipse key={i} cx={a} cy={b} rx={2.6} ry={3} fill={p.ink} opacity={0.45} />;
        })}

        {/* Back posts of the two tools, behind the sheets */}
        <Posts x={6.05} w={0.3} h={3.75} p={p} c={p.trim} part="back" />
        <Posts x={8.05} w={0.3} h={3.75} p={p} c={p.pop} part="back" />

        {/* ── Sheets riding the belt ── */}
        <g clipPath="url(#sm-belt)">
          <g>
            {ride('0 0', `${f2(dx)} ${f2(dy)}`)}
            {slots.map(({ x, stage }, i) => (
              <g key={i} transform={onTop([x, MID, BELT.z + 0.02])}>
                <SheetArt p={p} stage={stage} />
              </g>
            ))}
          </g>
        </g>

        {/* ── Glitter shaker: tips on every sheet ── */}
        <g>
          {Array.from({ length: 16 }, (_, i) => {
            const [a, b] = S([5.85 + ((i * 0.37) % 0.95), BELT.y + 0.35 + ((i * 0.53) % 1.15), 2.55]);
            return (
              <rect key={i} x={a} y={b} width={5} height={5} fill={[p.lamp, '#FFFDFE', p.pop, p.booth][i % 4]} stroke={p.ink} strokeWidth={0.6} opacity={0}>
                <animate attributeName="y" values={`${f2(b)};${f2(b + 1.25 * U)}`} dur="1s" begin={`-${((i * 0.137) % 1).toFixed(2)}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.85;1" dur="1s" begin={`-${((i * 0.137) % 1).toFixed(2)}s`} repeatCount="indefinite" />
              </rect>
            );
          })}
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0;5 3;-4 -2;5 3;0 0;0 0" keyTimes="0;0.08;0.18;0.28;0.38;1" dur="2s" repeatCount="indefinite" />
            <IsoBox x={5.75} y={BELT.y + 0.15} z={2.6} w={1.0} d={1.5} h={0.95} color={p.lamp} u={U} ink={ink} />
            <g transform={onLeft([6.25, BELT.y + 1.65, 3.07])}>
              <Bits rows={['...#...', '...#...', '..###..', '#######', '..###..', '...#...', '...#...']} cell={4} fill={p.booth} />
            </g>
            {[0, 1, 2, 3].map((i) => {
              const [a, b] = S([6.75, BELT.y + 0.4 + i * 0.33, 2.85]);
              return <ellipse key={i} cx={a} cy={b} rx={3.4} ry={4} fill={p.ink} opacity={0.6} />;
            })}
          </g>
          <Posts x={6.05} w={0.3} h={3.75} p={p} c={p.trim} part="front" />
          <IsoBox x={5.98} y={BELT.y - 0.56} z={3.75} w={0.44} d={BELT.d + 1.12} h={0.26} color={p.trim} u={U} ink={ink} />
        </g>

        {/* ── Cutter: a toothed head that drops while the belt waits ── */}
        <g>
          <g>
            <animateTransform attributeName="transform" type="translate" values={`0 0;0 ${f2(0.92 * U)};0 ${f2(0.92 * U)};0 0;0 0`} keyTimes="0;0.12;0.2;0.38;1" {...spline(4)} dur="2s" repeatCount="indefinite" />
            <IsoBox x={8.12} y={MID - 0.13} z={3.0} w={0.26} d={0.26} h={0.9} color={p.machine} u={U} ink={ink} />
            <IsoBox x={7.72} y={BELT.y + 0.18} z={2.5} w={1.06} d={1.44} h={0.5} color={p.booth} u={U} ink={ink} />
            <polygon points={poly([[7.72, BELT.y + 1.62, 2.5], ...Array.from({ length: 11 }, (_, i): P3 => [7.72 + ((i + 1) * 1.06) / 11, BELT.y + 1.62, i % 2 ? 2.5 : 2.34])])} fill={p.machine} stroke={p.ink} strokeWidth={1.2} strokeLinejoin="round" />
          </g>
          <Posts x={8.05} w={0.3} h={3.75} p={p} c={p.pop} part="front" />
          <IsoBox x={7.86} y={BELT.y - 0.56} z={3.75} w={0.68} d={BELT.d + 1.12} h={0.34} color={p.pop} u={U} ink={ink} />
          {[0, 1].map((i) => {
            const [a, b] = S([8.04 + i * 0.32, BELT.y + BELT.d + 0.56, 3.92]);
            return (
              <circle key={i} cx={a} cy={b} r={5} fill={i ? p.booth : p.lamp} stroke={p.ink} strokeWidth={1.2}>
                <animate attributeName="opacity" values={i ? '0.3;1;0.3' : '1;0.3;1'} dur="1s" repeatCount="indefinite" />
              </circle>
            );
          })}
        </g>

        {/* End roller, then the tray where finished sheets land */}
        <Roller x={BELT.x1} z={BELT.z - 0.2} r={0.3} p={p} fill={p.machine} dur={1} />
        <Shadow x={11.9} y={BELT.y - 0.1} w={2.0} d={2.0} o={0.3} />
        <IsoBox x={11.9} y={BELT.y - 0.1} z={0} w={2.0} d={2.0} h={0.5} color={p.trim} u={U} ink={ink} />
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`${onTop([12.9 + [0.05, -0.06, 0.04, 0][i], MID + [0.02, 0.06, -0.05, 0][i], 0.52 + i * 0.07])} rotate(${[-5, 6, -3, 0][i]})`}>
            <SheetArt p={p} stage="cut" />
          </g>
        ))}
        {/* The last sheet on the belt: waits, slides off the end and lands squarely on the pile */}
        <g>
          <animateTransform attributeName="transform" type="translate" values={`${[[-2.7, 0.54], [-2.7, 0.54], [-1.3, 0.56], [-0.5, 0.5], [0, 0]].map(([x, z]) => `${f2(x * C30 * U)} ${f2((x * 0.5 - z) * U)}`).join(';')}`} keyTimes="0;0.4;0.72;0.86;1" calcMode="linear" dur="2s" repeatCount="indefinite" />
          <g transform={onTop([12.9, MID, 0.73])}>
            <SheetArt p={p} stage="cut" />
          </g>
        </g>

        {/* ── Booth ── */}
        <IsoBox x={BOOTH.x} y={BOOTH.y} z={0} w={BOOTH.w} d={BOOTH.d} h={BOOTH.h} color={p.booth} u={U} ink={{ stroke: p.ink, strokeWidth: 2 }} />
        {/* Kick plate and corner trims */}
        <IsoBox x={BOOTH.x - 0.04} y={BOOTH.y} z={0} w={BOOTH.w + 0.08} d={BOOTH.d + 0.04} h={0.2} color={p.trim} u={U} ink={ink} top={false} />

        {/* Doorway: dark inside, lit by the flash, legs under the curtain */}
        <polygon points={poly([[0.28, by, 0.2], [2.82, by, 0.2], [2.82, by, 3.1], [0.28, by, 3.1]])} fill={shade(p.ink, night ? 0.06 : 0.12)} stroke={p.ink} strokeWidth={2} />
        <polygon points={poly([[0.28, by, 0.2], [2.82, by, 0.2], [2.82, by, 3.1], [0.28, by, 3.1]])} fill="#FFF8DC" opacity={0}>
          <animate attributeName="opacity" values={flash} keyTimes={flashT} dur={`${LOOP}s`} repeatCount="indefinite" />
        </polygon>
        <g clipPath="url(#sm-door)">{feet}</g>
        {/* Curtain: pleats that sway, each a strip on the left face */}
        {Array.from({ length: 9 }, (_, i) => {
          const w = 2.54 / 9;
          const x = 0.28 + i * w;
          const at = (o: number, lift: number) => poly([[x, by + 0.05, 3.14], [x + w, by + 0.05, 3.14], [x + w + o, by + 0.05, 0.98 + lift], [x + w / 2 + o, by + 0.05, 0.9 + lift], [x + o, by + 0.05, 0.98 + lift]]);
          return (
            <polygon key={i} points={at(0, 0)} fill={i % 2 ? shade(p.curtain, -0.1) : shade(p.curtain, 0.12)} stroke={p.ink} strokeWidth={1.2} strokeLinejoin="round">
              <animate attributeName="points" values={`${at(0, 0)};${at(0.09, 0.05)};${at(-0.05, 0)};${at(0, 0)}`} dur="3s" begin={`-${(i * 0.22).toFixed(2)}s`} repeatCount="indefinite" />
            </polygon>
          );
        })}
        <polyline points={poly([[0.14, by + 0.06, 3.16], [2.96, by + 0.06, 3.16]])} stroke={p.ink} strokeWidth={9} strokeLinecap="round" />
        <polyline points={poly([[0.14, by + 0.06, 3.17], [2.96, by + 0.06, 3.17]])} stroke={p.lamp} strokeWidth={5} strokeLinecap="round" />

        {/* Sign on the front, lettered in the wall's plane */}
        <Face u={U} fill={p.ink} ink={ink} p={[[0.22, by + 0.02, 3.5], [2.88, by + 0.02, 3.5], [2.88, by + 0.02, 4.35], [0.22, by + 0.02, 4.35]]} />
        <g transform={onLeft([1.55, by + 0.03, 3.72])}>
          <text textAnchor="middle" fontFamily="'VT323','Silkscreen',ui-monospace,monospace" fontSize={Math.min(44, 270 / Math.max(5, p.sign.length))} fill={p.lamp}>
            {p.sign}
            <animate attributeName="opacity" values="1;1;0.4;1;1" keyTimes="0;0.5;0.51;0.56;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          </text>
        </g>

        {/* Right face: the wink above the slot the sheets come out of */}
        <Face u={U} fill={p.machine} ink={ink} p={[[bx + 0.02, BOOTH.y + 0.28, 2.15], [bx + 0.02, by - 0.28, 2.15], [bx + 0.02, by - 0.28, 4.25], [bx + 0.02, BOOTH.y + 0.28, 4.25]]} />
        <g transform={onRight([bx + 0.04, by - 0.95, 3.25])}>
          <circle r={24} fill={p.ink} />
          <circle r={17} fill={p.pop} />
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0;5 1;5 1;-4 2;0 0" keyTimes="0;0.15;0.4;0.7;1" dur={`${LOOP}s`} repeatCount="indefinite" />
            <circle r={8} fill={p.ink} />
            <circle cx={-4} cy={-5} r={3.2} fill="#FFFDFE" />
          </g>
        </g>
        <g transform={onRight([bx + 0.04, BOOTH.y + 0.95, 3.2])}>
          <path d="M-19 5C-11 -11 11 -11 19 5" fill="none" stroke={p.ink} strokeWidth={6.5} strokeLinecap="round">
            <animate attributeName="d" values="M-19 5C-11 -11 11 -11 19 5;M-19 5C-11 -11 11 -11 19 5;M-20 7C-12 -17 12 -17 20 7;M-19 5C-11 -11 11 -11 19 5" keyTimes="0;0.49;0.54;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          </path>
        </g>
        <g fill={p.booth} opacity={0.75}>
          <g transform={onRight([bx + 0.04, by - 0.62, 2.55])}><ellipse rx={11} ry={6} /></g>
          <g transform={onRight([bx + 0.04, BOOTH.y + 0.62, 2.55])}><ellipse rx={11} ry={6} /></g>
        </g>
        {/* Mouth: hood over the belt */}
        <Face u={U} fill={p.ink} ink={ink} p={[[bx + 0.03, BELT.y + 0.02, BELT.z], [bx + 0.03, BELT.y + BELT.d - 0.02, BELT.z], [bx + 0.03, BELT.y + BELT.d - 0.02, BELT.z + 0.52], [bx + 0.03, BELT.y + 0.02, BELT.z + 0.52]]} />
        <Face u={U} fill={shade(p.trim, 0.1)} ink={ink} p={[[bx, BELT.y - 0.05, BELT.z + 0.62], [bx, BELT.y + BELT.d + 0.05, BELT.z + 0.62], [bx + 0.5, BELT.y + BELT.d + 0.05, BELT.z + 0.4], [bx + 0.5, BELT.y - 0.05, BELT.z + 0.4]]} />

        {/* Roof with the paper roll feeding in */}
        <IsoBox x={BOOTH.x - 0.14} y={BOOTH.y - 0.14} z={BOOTH.h} w={BOOTH.w + 0.28} d={BOOTH.d + 0.28} h={0.3} color={p.trim} u={U} ink={{ stroke: p.ink, strokeWidth: 2 }} />
        <IsoCylinder x={0.85} y={1.6} z={BOOTH.h + 0.3} r={0.5} h={0.5} color={p.lamp} u={U} ink={ink} />
        <g>
          <animate attributeName="opacity" values="1;0.35;1" dur="1s" repeatCount="indefinite" />
          <ellipse cx={S([0.85, 1.6, 5.4])[0]} cy={S([0.85, 1.6, 5.4])[1]} rx={17} ry={10} fill="#FFFDFE" />
        </g>
        <IsoBox x={1.9} y={0.9} z={BOOTH.h + 0.3} w={0.9} d={1.5} h={0.45} color={p.machine} u={U} ink={ink} />
        {[0, 1, 2].map((i) => (
          <polyline key={i} points={poly([[2.0 + i * 0.25, 2.4, 5.0], [2.0 + i * 0.25, 2.4, 5.24]])} stroke={p.ink} strokeWidth={2.4} />
        ))}

        {/* ── Floor dressing: queue posts with a rope, a stool, a bin of offcuts ── */}
        {[[0.3, 5.6], [2.9, 5.6], [5.5, 5.6]].map(([x, y], i) => (
          <g key={i}>
            <ellipse cx={S([x, y, 0])[0] + 4} cy={S([x, y, 0])[1] + 4} rx={24} ry={13} fill={p.ink} opacity={0.2} filter="url(#sm-blur)" />
            <IsoCylinder x={x} y={y} r={0.24} h={0.1} color={p.trim} u={U} ink={ink} />
            <IsoCylinder x={x} y={y} z={0.1} r={0.06} h={1.3} color={p.lamp} u={U} ink={ink} />
            <circle cx={S([x, y, 1.5])[0]} cy={S([x, y, 1.5])[1]} r={8} fill={p.lamp} stroke={p.ink} strokeWidth={1.5} />
          </g>
        ))}
        {[0.3, 2.9].map((x, i) => {
          const [a, b] = S([x, 5.6, 1.25]);
          const [e, g] = S([x + 2.6, 5.6, 1.25]);
          const d = (s: number) => `M${f2(a)} ${f2(b)}Q${f2((a + e) / 2 + s)} ${f2((b + g) / 2 + 46)} ${f2(e)} ${f2(g)}`;
          return [[10, p.ink], [6.5, p.booth]].map(([w, c]) => (
            <path key={`${i}${w}`} d={d(0)} fill="none" stroke={c as string} strokeWidth={w as number} strokeLinecap="round">
              <animate attributeName="d" values={`${d(0)};${d(5)};${d(-5)};${d(0)}`} dur="3s" begin={`-${i}s`} repeatCount="indefinite" />
            </path>
          ));
        })}
        <Shadow x={8.3} y={4.5} w={1.3} d={1.3} />
        <IsoBox x={8.3} y={4.5} z={0} w={1.3} d={1.3} h={1.05} color={p.curtain} u={U} ink={ink} />
        {[[8.7, 4.9, p.booth], [9.1, 5.3, p.pop], [9.15, 4.85, p.lamp], [8.65, 5.35, '#FFFDFE']].map(([x, y, c], i) => (
          <g key={i} transform={`${onTop([x as number, y as number, 1.1])} rotate(${i * 31})`}>
            <rect x={-13} y={-13} width={26} height={26} rx={3} fill={c as string} stroke={p.ink} strokeWidth={1.3} />
          </g>
        ))}
        <g transform={onLeft([8.95, 5.8, 0.55])}>
          <Bits rows={['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...']} cell={4.4} fill={p.machine} />
        </g>
        {/* Loose stickers dropped on the tiles */}
        {[[6.4, 5.2, p.pop, 20], [11.2, 4.6, p.booth, -14], [7.7, 7.7, p.lamp, 35], [10.6, 6.6, p.trim, 8]].map(([x, y, c, r], i) => (
          <g key={i} transform={`${onTop([x as number, y as number, 0.02])} rotate(${r})`}>
            <rect x={-17} y={-17} width={34} height={34} rx={8} fill="#FFFDFE" stroke={p.ink} strokeWidth={1.3} />
            <rect x={-12.5} y={-12.5} width={25} height={25} rx={5} fill={c as string} />
            <Bits rows={[WINK, OPEN, SHUT, WINK][i]} cell={2.9} fill={p.ink} />
          </g>
        ))}

        {/* ── The flash leaks out around the curtain ── */}
        <g opacity={0}>
          <animate attributeName="opacity" values={flash} keyTimes={flashT} dur={`${LOOP}s`} repeatCount="indefinite" />
          <polyline points={poly([[0.28, by + 0.06, 3.1], [0.28, by + 0.06, 0.2], [2.82, by + 0.06, 0.2], [2.82, by + 0.06, 3.1]])} fill="none" stroke="#FFFBE0" strokeWidth={12} filter="url(#sm-blur)" />
          <ellipse cx={S([1.55, by, 0.55])[0]} cy={S([1.55, by, 0.55])[1]} rx={88} ry={34} transform={`rotate(30 ${S([1.55, by, 0.55]).map(f2).join(' ')})`} fill="#FFFBE0" opacity={0.9} filter="url(#sm-blur)" />
        </g>

        {/* ── The queue ── */}
        <Friend x={1.3} y={6.7} p={p} top={p.pop} hair={p.trim} skin="#F6C7A6" face={OPEN} style="bob" seed={1} />
        <Friend x={5.3} y={7.0} p={p} top={p.booth} hair={shade(p.ink, 0.12)} skin="#A96B4B" face={WINK} style="buns" seed={2} hop />
      </g>
    </svg>
  );
}
