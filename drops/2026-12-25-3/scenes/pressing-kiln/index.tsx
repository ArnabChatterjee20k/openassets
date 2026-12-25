import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text, toggle } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, IsoWindow, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'The Pressing Kiln',
  description:
    'Landing-page scene for a single release: a tape machine plays the song into lumps of clay, a brick kiln fires them, and finished records roll out and hop into a crate of sleeves. Loops seamlessly.',
  tags: ['music', 'vinyl', 'record', 'kiln', 'pottery', 'factory', 'hero', 'isometric', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1, 0.5 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  sign: text('Painted sign').default('Kiln'),
  signLine: text('Line under the sign').default('pressed 29 January'),
  background: color('Background').default('#E9D3B8'),
  wall: color('Walls').default('#F4E7D6'),
  floor: color('Floor tiles').default('#D9A27E'),
  brick: color('Kiln brick').default('#C8553D'),
  machine: color('Tape machine').default('#4F6D58'),
  record: color('Records').default('#C8553D'),
  sleeve: color('Sleeves').default('#5E8069'),
  glow: color('Fire').default('#FFB648'),
  wood: color('Wood').default('#A8714A'),
  skyTop: color('Sky top').default('#9CC4C2'),
  skyBottom: color('Sky bottom').default('#FBE3BC'),
  line: color('Outline').default('#3B1F14'),
  night: toggle('Night (stars, lamp light)').default(false),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'night-shift': {
    background: '#1C1220', wall: '#5A4152', floor: '#6E4648', brick: '#C4513A', machine: '#4C7A6A', record: '#E0694D', sleeve: '#6FA08A', glow: '#FFB648', wood: '#7A4E3A', skyTop: '#140F2A', skyBottom: '#4A3560', line: '#120A14', night: true,
  },
  dusk: { background: '#F2B28C', wall: '#FFD9BE', floor: '#C97B6B', brick: '#A63D4F', machine: '#7B3F61', record: '#FF8E5E', sleeve: '#E5487A', glow: '#FFD27F', wood: '#8C4B3F', skyTop: '#7A3B6B', skyBottom: '#FF9A62', line: '#3A1630' },
  matcha: { background: '#DDE5CB', wall: '#F5F6EA', floor: '#B9C592', brick: '#C9A227', machine: '#6A8D3A', record: '#6A8D3A', sleeve: '#E85D3F', glow: '#FFD25A', wood: '#9A7B4A', skyTop: '#A8D0D6', skyBottom: '#F3F2D4', line: '#26331C', signLine: 'pressed on green wax' },
  riso: { background: '#F4EFE6', wall: '#FFFBF0', floor: '#8FC1E3', brick: '#FF48B0', machine: '#0078BF', record: '#FF48B0', sleeve: '#FFE800', glow: '#FFE800', wood: '#5AA0CF', skyTop: '#0078BF', skyBottom: '#BFE3F5', line: '#1F2A6B', sign: 'Doorbell', signLine: 'pressed 5 February' },
};

type P = z.infer<typeof schema>;

const U = 43;
const LOOP = scene.loop;
const OX = 510;
const OY = 318;
const C30 = Math.cos(Math.PI / 6);
const FX = 15; // floor size
const FY = 9.5;
const WALL = 6.1;

const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const n2 = (n: number) => n.toFixed(2);
/** Screen offset for moving `d` world units along x. */
const alongX = (d: number) => `${n2(d * C30 * U)} ${n2(d * 0.5 * U)}`;
const LEFT = `matrix(${C30}, 0.5, 0, 1, 0, 0)`; // plane y = const, text reads left to right
const RIGHT = `matrix(${-C30}, 0.5, 0, 1, 0, 0)`; // plane x = const

const spline = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;

// The line: tape machine → belt → kiln → belt → crate. All on the same axis.
const YC = 4.9;
const BY = [4.15, 5.65] as const;
const BZ = 0.95;
const EX = { x: 0.6, w: 2.5, y: 3.65, d: 2.5, h: 3 };
const KX = [6.5, 9.7] as const;
const KR = 1.95;
const KZ = 1.35;
const CRATE = { x: 13, y: 4.0, w: 1.55, d: 1.8 };
const STEP = 1.3; // spacing between things on the belts, one step per 2 s

const arch = (x: number, r: number, z: number, from = 0, to = Math.PI, n = 18): P3[] =>
  Array.from({ length: n + 1 }, (_, i): P3 => {
    const a = from + ((to - from) * i) / n;
    return [x, YC + Math.cos(a) * r, z + Math.sin(a) * r];
  });

function Blur({ p, points, o = 0.28 }: { p: P; points: string; o?: number }) {
  return <polygon points={points} fill={p.line} opacity={o} filter="url(#pk-blur)" />;
}

/** A vase silhouette standing at a world point; `h` in world units. */
function Vase({ at, h, c, p, kind = 0 }: { at: P3; h: number; c: string; p: P; kind?: number }) {
  const [x, y] = S(at);
  const k = h * U;
  const shapes: [number, number][][] = [
    [[0.18, 1], [0.13, 0.9], [0.12, 0.78], [0.3, 0.58], [0.36, 0.38], [0.26, 0.12], [0.18, 0]],
    [[0.24, 1], [0.2, 0.92], [0.36, 0.7], [0.42, 0.45], [0.34, 0.16], [0.24, 0]],
    [[0.1, 1], [0.08, 0.7], [0.1, 0.55], [0.32, 0.34], [0.32, 0.14], [0.2, 0]],
  ];
  const s = shapes[kind % 3];
  const at2 = (q: [number, number], side: number) => `${n2(x + side * q[0] * k)},${n2(y - q[1] * k)}`;
  const curve = (list: string[]) => list.map((q, i) => (i ? `L${q}` : q)).join(' ');
  const [lip] = s;
  return (
    <g strokeLinejoin="round">
      <ellipse cx={x} cy={y} rx={0.3 * k} ry={0.12 * k} fill={p.line} opacity="0.25" />
      <path d={`M${curve(s.map((q) => at2(q, -1)))} Q${n2(x)},${n2(y + 0.1 * k)} ${curve([...s].reverse().map((q) => at2(q, 1)))} Z`} fill={c} stroke={p.line} strokeWidth="1.3" />
      <path d={`M${curve(s.map((q) => at2([q[0] * 0.25, q[1]], 1)))} L${curve([...s].reverse().map((q) => at2(q, 1)))} Z`} fill={shade(c, -0.22)} opacity="0.7" />
      <path d={`M${at2([s[2][0] * 0.55, s[2][1] - 0.12], -1)} L${at2([s[3][0] * 0.62, s[3][1]], -1)}`} stroke={shade(c, 0.5)} strokeWidth="2.6" strokeLinecap="round" fill="none" opacity="0.8" />
      <ellipse cx={x} cy={y - k} rx={lip[0] * k} ry={lip[0] * k * 0.38} fill={shade(c, -0.5)} stroke={p.line} strokeWidth="1.1" />
    </g>
  );
}

/** A record lying flat, centred on the origin. */
function Flat({ r, c, p, id }: { r: number; c: string; p: P; id?: string }) {
  const rx = r * U * 1.2247;
  const ry = r * U * 0.7071;
  return (
    <g id={id}>
      <ellipse cx="0" cy="4" rx={rx} ry={ry} fill={shade(c, -0.45)} stroke={p.line} strokeWidth="1.2" />
      <ellipse cx="0" cy="0" rx={rx} ry={ry} fill={c} stroke={p.line} strokeWidth="1.2" />
      {[0.86, 0.73, 0.6].map((k) => (
        <ellipse key={k} cx="0" cy="0" rx={rx * k} ry={ry * k} fill="none" stroke={shade(c, -0.28)} strokeWidth="1.1" />
      ))}
      <path d={`M${-rx * 0.8},${-ry * 0.32} A${rx * 0.86},${ry * 0.86} 0 0 1 ${-rx * 0.1},${-ry * 0.84}`} stroke={shade(c, 0.5)} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.75" />
      <ellipse cx="0" cy="0" rx={rx * 0.36} ry={ry * 0.36} fill={p.glow} stroke={p.line} strokeWidth="0.9" />
      <ellipse cx="0" cy="0" rx={rx * 0.06} ry={ry * 0.07} fill={p.line} />
    </g>
  );
}

function Belt({ x0, x1, p, id }: { x0: number; x1: number; p: P; id: string }) {
  const steel = shade(p.line, 0.32);
  const top = poly([[x0, BY[0], BZ], [x1, BY[0], BZ], [x1, BY[1], BZ], [x0, BY[1], BZ]]);
  const n = Math.ceil((x1 - x0) / (STEP / 4)) + 5;
  return (
    <g>
      <Blur p={p} points={poly([[x0, BY[1] - 0.2, 0], [x1, BY[1] - 0.2, 0], [x1, BY[1] + 0.7, 0], [x0, BY[1] + 0.7, 0]])} />
      {[x0 + 0.35, x1 - 0.45].map((x) => (
        <g key={x}>
          <IsoBox x={x} y={BY[0] + 0.1} w={0.16} d={0.16} h={BZ - 0.25} color={steel} u={U} ink={{ stroke: p.line }} />
          <IsoBox x={x} y={BY[1] - 0.26} w={0.16} d={0.16} h={BZ - 0.25} color={steel} u={U} ink={{ stroke: p.line }} />
        </g>
      ))}
      <IsoBox x={x0} y={BY[0]} z={BZ - 0.3} w={x1 - x0} d={BY[1] - BY[0]} h={0.3} color={steel} u={U} ink={{ stroke: p.line }} />
      <clipPath id={`${id}-top`}>
        <polygon points={top} />
      </clipPath>
      <polygon points={top} fill={shade(p.line, 0.2)} stroke={p.line} strokeWidth="1.2" />
      <g clipPath={`url(#${id}-top)`}>
        <g stroke={shade(p.line, 0.42)} strokeWidth="1.6">
          <animateTransform attributeName="transform" type="translate" values={`0 0;${alongX(STEP / 4)}`} dur="0.5s" repeatCount="indefinite" />
          {Array.from({ length: n }, (_, i) => {
            const [a, b] = S([x0 + (i - 2) * (STEP / 4), BY[0], BZ]);
            const [c, d] = S([x0 + (i - 2) * (STEP / 4), BY[1], BZ]);
            return <line key={i} x1={n2(a)} y1={n2(b)} x2={n2(c)} y2={n2(d)} />;
          })}
        </g>
      </g>
      {/* Rollers along the near side */}
      {Array.from({ length: Math.floor((x1 - x0) / 0.5) }, (_, i) => {
        const [a, b] = S([x0 + 0.28 + i * 0.5, BY[1], BZ - 0.15]);
        return <circle key={i} cx={n2(a)} cy={n2(b)} r="3.6" fill={shade(p.line, 0.62)} stroke={p.line} strokeWidth="1" />;
      })}
    </g>
  );
}

/** One slot on a belt: its contents drift one step in 2 s, then the next slot takes over. */
function Slot({ x, children }: { x: number; children: ReactNode }) {
  const [a, b] = S([x, YC, BZ + 0.05]);
  return (
    <g transform={`translate(${n2(a)} ${n2(b)})`}>
      <g>
        <animateTransform attributeName="transform" type="translate" values={`0 0;${alongX(STEP)}`} dur="2s" repeatCount="indefinite" />
        {children}
      </g>
    </g>
  );
}

function Room({ p }: { p: P }) {
  const wallL = shade(p.wall, p.night ? -0.24 : -0.1);
  const tile = shade(p.floor, -0.17);
  const win = { y: 2.1, w: 4.2, z: 2.2, h: 2.9 };
  const winPts = poly([[0, win.y, win.z], [0, win.y + win.w, win.z], [0, win.y + win.w, win.z + win.h], [0, win.y, win.z + win.h]]);
  const [sx, sy] = S([0, 3.4, 4.2]);
  const roof = (y: number, w: number, h: number, c: string, k: number) => (
    <g key={k}>
      <polygon points={poly([[0, y, win.z], [0, y + w, win.z], [0, y + w, win.z + h], [0, y + w / 2, win.z + h + 0.28], [0, y, win.z + h]])} fill={c} />
      <polygon points={poly([[0, y + w * 0.3, win.z + h * 0.45], [0, y + w * 0.5, win.z + h * 0.45], [0, y + w * 0.5, win.z + h * 0.75], [0, y + w * 0.3, win.z + h * 0.75]])} fill={p.glow} opacity={p.night ? 0.95 : 0.4}>
        {p.night && <Flicker dur={LOOP} seed={k + 40} low={0.5} />}
      </polygon>
    </g>
  );
  const shelf = (x: number, w: number, zz: number) => (
    <g>
      <polygon points={poly([[x, 0.02, zz - 0.2], [x + w, 0.02, zz - 0.2], [x + w, 0.02, zz - 0.85], [x + 0.2, 0.02, zz - 0.85]])} fill={p.line} opacity="0.14" filter="url(#pk-blur)" />
      <IsoBox x={x} y={0} z={zz - 0.16} w={w} d={0.75} h={0.16} color={p.wood} u={U} ink={{ stroke: p.line }} />
    </g>
  );
  const signAt = S([8.45, 0.02, 3.5]);
  return (
    <g>
      {/* Slab */}
      <polygon points={poly([[0, FY + 0.6, -1], [FX, FY + 0.6, -1], [FX + 0.6, FY, -1], [FX + 0.6, 0.6, -1]])} fill={p.line} opacity="0.3" filter="url(#pk-soft)" />
      <IsoBox x={0} y={0} z={-0.45} w={FX} d={FY} h={0.45} color={shade(p.floor, -0.12)} u={U} ink={{ stroke: p.line }} />
      <polygon points={poly([[0, 0, 0], [FX, 0, 0], [FX, FY, 0], [0, FY, 0]])} fill={p.floor} stroke={p.line} strokeWidth="1.2" />
      {/* Checker of slightly darker tiles, plus grout */}
      {Array.from({ length: 15 * 10 }, (_, k) => {
        const i = k % 15, j = Math.floor(k / 15);
        if (rand(k * 3.7) > 0.3) return null;
        return <polygon key={k} points={poly([[i, j * 0.95, 0], [i + 1, j * 0.95, 0], [i + 1, (j + 1) * 0.95, 0], [i, (j + 1) * 0.95, 0]])} fill={rand(k) > 0.5 ? shade(p.floor, -0.08) : shade(p.floor, 0.12)} />;
      })}
      <g stroke={tile} strokeWidth="1" opacity="0.8">
        {Array.from({ length: 16 }, (_, i) => <polyline key={i} points={poly([[i, 0, 0], [i, FY, 0]])} fill="none" />)}
        {Array.from({ length: 11 }, (_, i) => <polyline key={i} points={poly([[0, i * 0.95, 0], [FX, i * 0.95, 0]])} fill="none" />)}
      </g>

      {/* Walls: right-hand run (y = 0) and window wall (x = 0) */}
      <polygon points={poly([[0, 0, 0], [FX, 0, 0], [FX, 0, WALL], [0, 0, WALL]])} fill={wallL} stroke={p.line} strokeWidth="1.3" strokeLinejoin="round" />
      <polygon points={poly([[0, 0, 0], [0, FY, 0], [0, FY, WALL], [0, 0, WALL]])} fill={p.wall} stroke={p.line} strokeWidth="1.3" strokeLinejoin="round" />
      {/* Glazed tile dado */}
      <polygon points={poly([[0, 0, 0], [FX, 0, 0], [FX, 0, 1.15], [0, 0, 1.15]])} fill={shade(p.machine, p.night ? -0.2 : 0.3)} stroke={p.line} strokeWidth="1" />
      <polygon points={poly([[0, 0, 0], [0, FY, 0], [0, FY, 1.15], [0, 0, 1.15]])} fill={shade(p.machine, p.night ? -0.05 : 0.42)} stroke={p.line} strokeWidth="1" />
      <g stroke={p.line} strokeWidth="0.8" opacity="0.28">
        {Array.from({ length: 29 }, (_, i) => <polyline key={i} points={poly([[(i + 1) * 0.5, 0, 0], [(i + 1) * 0.5, 0, 1.15]])} />)}
        {Array.from({ length: 18 }, (_, i) => <polyline key={i} points={poly([[0, (i + 1) * 0.5, 0], [0, (i + 1) * 0.5, 1.15]])} />)}
        <polyline points={poly([[FX, 0, 0.58], [0, 0, 0.58], [0, FY, 0.58]])} fill="none" />
      </g>
      {/* Wall top edges catch light */}
      <polyline points={poly([[0, FY, WALL], [0, 0, WALL], [FX, 0, WALL]])} fill="none" stroke={shade(p.wall, 0.6)} strokeWidth="5" strokeLinejoin="round" />
      <polyline points={poly([[0, FY, WALL], [0, 0, WALL], [FX, 0, WALL]])} fill="none" stroke={p.line} strokeWidth="1.2" transform="translate(0 -3)" />

      {/* Window over the roofs */}
      <clipPath id="pk-win">
        <polygon points={winPts} />
      </clipPath>
      <polygon points={winPts} fill="url(#pk-sky)" />
      <g clipPath="url(#pk-win)">
        <circle cx={sx} cy={sy} r="58" fill={p.night ? '#FFF1D0' : p.glow} opacity="0.25" />
        <circle cx={sx} cy={sy} r="25" fill={p.night ? '#FFF1D0' : shade(p.glow, 0.45)} />
        {p.night &&
          Array.from({ length: 16 }, (_, i) => {
            const [a, b] = S([0, win.y + rand(i * 2.1) * win.w, win.z + 1.2 + rand(i * 5.3) * 1.7]);
            return (
              <circle key={i} cx={a} cy={b} r={0.9 + rand(i) * 1.2} fill="#FFFFFF">
                <animate attributeName="opacity" values="0.2;1;0.2" dur={`${[2, 3][i % 2]}s`} begin={`-${n2(rand(i * 7) * 3)}s`} repeatCount="indefinite" />
              </circle>
            );
          })}
        <g fill="#FFFFFF" opacity={p.night ? 0.16 : 0.75}>
          <animateTransform attributeName="transform" type="translate" values="-240 138;150 -87" dur={`${LOOP}s`} repeatCount="indefinite" />
          <ellipse cx={sx} cy={sy - 22} rx="34" ry="8" />
          <ellipse cx={sx + 12} cy={sy - 30} rx="18" ry="9" />
        </g>
        {[[1.9, 1.5, 0.7, -0.05], [3.1, 1.3, 1.1, -0.2], [4.2, 1.4, 0.75, -0.1], [5.3, 1.3, 1.0, -0.28]].map(([y, w, h, t], k) => roof(y, w, h, shade(p.night ? shade(p.brick, -0.55) : p.brick, p.night ? t : t + 0.32), k))}
      </g>
      <g stroke={p.wood} fill="none" strokeLinejoin="round">
        <polygon points={winPts} strokeWidth="9" />
        <polyline points={poly([[0, win.y + win.w / 2, win.z], [0, win.y + win.w / 2, win.z + win.h]])} strokeWidth="5" />
        <polyline points={poly([[0, win.y, win.z + win.h * 0.62], [0, win.y + win.w, win.z + win.h * 0.62]])} strokeWidth="5" />
      </g>
      <polygon points={winPts} fill="none" stroke={p.line} strokeWidth="1" />
      <IsoBox x={0} y={win.y - 0.2} z={win.z - 0.24} w={0.4} d={win.w + 0.4} h={0.16} color={p.wood} u={U} ink={{ stroke: p.line }} />
      <Vase at={[0.2, 5.6, win.z - 0.08]} h={0.75} c={p.sleeve} p={p} kind={1} />
      <Vase at={[0.2, 4.95, win.z - 0.08]} h={0.95} c={p.glow} p={p} kind={2} />
      {/* Window light on the floor */}
      <polygon points={poly([[1, 2.2, 0.01], [1, 6.4, 0.01], [5.6, 7.9, 0.01], [5.6, 3.7, 0.01]])} fill={p.night ? '#BFD0FF' : '#FFF6DC'} opacity={p.night ? 0.12 : 0.4} filter="url(#pk-blur)">
        <animate attributeName="opacity" values={p.night ? '0.1;0.14;0.1' : '0.34;0.46;0.34'} dur={`${LOOP}s`} repeatCount="indefinite" />
      </polygon>
      {/* Framed sleeve beside the window */}
      <IsoWindow face="right" plane={0.02} a={7.1} z={2.7} w={1.7} h={1.95} fill={p.wood} u={U} ink={{ stroke: p.line }} />
      <IsoWindow face="right" plane={0.03} a={7.25} z={2.85} w={1.4} h={1.65} fill={shade(p.record, 0.05)} u={U} ink={{ stroke: p.line }} />
      <g transform={`translate(${S([0.04, 7.95, 3.68]).map(n2).join(' ')}) ${RIGHT}`}>
        <circle r="24" fill={shade(p.record, -0.35)} />
        <circle r="16" fill="none" stroke={shade(p.record, 0.1)} strokeWidth="1.4" />
        <circle r="8" fill={p.glow} />
      </g>

      {/* Shelves of finished pots and spare records */}
      {shelf(1.2, 6, 4.3)}
      {shelf(1.2, 6, 2.55)}
      {([[1.8, 1.0, p.brick, 0], [2.7, 0.75, p.sleeve, 1], [3.55, 1.15, p.glow, 2], [4.5, 0.85, p.machine, 1], [5.4, 1.1, p.record, 0], [6.4, 0.8, shade(p.wall, -0.12), 1]] as [number, number, string, number][]).map(([x, h, c, k]) => (
        <Vase key={x} at={[x, 0.4, 4.3]} h={h} c={c} p={p} kind={k} />
      ))}
      {/* Row of sleeves, spines out, on the lower shelf */}
      {Array.from({ length: 13 }, (_, i) => (
        <IsoBox key={i} x={1.45 + i * 0.2} y={0.08} z={2.55} w={0.16} d={0.55} h={0.92 + rand(i * 3) * 0.1} color={[p.sleeve, p.brick, p.glow, shade(p.wall, -0.1), p.machine][Math.floor(rand(i * 9.1) * 5)]} u={U} ink={{ stroke: p.line }} />
      ))}
      <Vase at={[4.8, 0.4, 2.55]} h={0.9} c={p.brick} p={p} kind={1} />
      <Vase at={[5.7, 0.4, 2.55]} h={1.1} c={shade(p.wall, -0.06)} p={p} kind={0} />
      <Vase at={[6.55, 0.4, 2.55]} h={0.7} c={p.sleeve} p={p} kind={1} />

      {/* Painted sign with a chase of bulbs */}
      <g transform={`translate(${signAt.map(n2).join(' ')}) ${LEFT}`}>
        <rect x="-14" y="-98" width="248" height="142" rx="12" fill={p.brick} stroke={p.line} strokeWidth="1.6" />
        <rect x="-5" y="-89" width="230" height="124" rx="7" fill="none" stroke={shade(p.wall, 0.3)} strokeWidth="1.6" opacity="0.7" />
        <text x="110" y={p.sign.length > 6 ? -10 : 0} textAnchor="middle" fontFamily="'Fraunces',Georgia,serif" fontWeight="900" fontSize={Math.min(96, 420 / Math.max(3, p.sign.length))} letterSpacing="-2.5" fill={p.night ? '#FFF3E0' : shade(p.wall, 0.4)}>
          {p.sign}
        </text>
        <text x="110" y="26" textAnchor="middle" fontFamily="'Outfit',system-ui,sans-serif" fontWeight="600" fontSize="20" fill={p.night ? '#FFF3E0' : shade(p.wall, 0.4)}>
          {p.signLine}
        </text>
        {Array.from({ length: 24 }, (_, i) => {
          const at: [number, number] = i < 9 ? [-14 + i * 31, -98] : i < 12 ? [234, -98 + (i - 8) * 35.5] : i < 21 ? [234 - (i - 12) * 31, 44] : [-14, 44 - (i - 20) * 35.5];
          return (
            <circle key={i} cx={at[0]} cy={at[1]} r="4.6" fill={p.glow} stroke={p.line} strokeWidth="1">
              <animate attributeName="fill" values={`${shade(p.glow, 0.55)};${shade(p.glow, -0.35)};${shade(p.glow, -0.35)};${shade(p.glow, 0.55)}`} keyTimes="0;0.34;0.67;1" dur="1.5s" begin={`-${n2((i % 3) * 0.5)}s`} repeatCount="indefinite" />
            </circle>
          );
        })}
      </g>
    </g>
  );
}

function TapeMachine({ p }: { p: P }) {
  const { x, y, w, d, h } = EX;
  const face = y + d;
  const reel = (a: number, k: number) => (
    <g transform={`translate(${S([a, face, 2.2]).map(n2).join(' ')}) ${LEFT}`}>
      <circle r="23.5" fill={shade(p.wall, 0.1)} stroke={p.line} strokeWidth="1.3" />
      <circle r={k ? 14 : 19} fill={shade(p.line, 0.22)} />
      <g>
        <animateTransform attributeName="transform" type="rotate" values="0;360" dur={k ? '1.5s' : '2s'} repeatCount="indefinite" />
        {[0, 120, 240].map((r) => (
          <path key={r} transform={`rotate(${r})`} d="M-3.4,-5 L-6,-19 A20,20 0 0 1 6,-19 L3.4,-5 Z" fill={p.wall} stroke={p.line} strokeWidth="0.9" />
        ))}
        <circle r="6" fill={p.glow} stroke={p.line} strokeWidth="1" />
      </g>
    </g>
  );
  const [lx, ly] = S([x + w, YC, BZ]);
  return (
    <g>
      <Blur p={p} points={poly([[x, face, 0], [x + w, face, 0], [x + w + 0.4, face + 1, 0], [x + 0.3, face + 1, 0]])} />
      <IsoBox x={x} y={y} z={0} w={w} d={d} h={h} color={p.machine} u={U} ink={{ stroke: p.line }} />
      <IsoBox x={x - 0.05} y={y - 0.05} z={0} w={w + 0.1} d={d + 0.1} h={0.25} color={shade(p.machine, -0.35)} u={U} ink={{ stroke: p.line }} top={false} />
      {/* Transport panel */}
      <IsoWindow face="left" plane={face} a={x + 0.12} z={1.5} w={w - 0.24} h={1.36} fill={shade(p.machine, 0.22)} u={U} ink={{ stroke: p.line }} />
      <polyline points={poly([[x + 0.64, face, 1.66], [x + 1.25, face, 1.6], [x + 1.86, face, 1.66]])} stroke={p.line} strokeWidth="2" fill="none" />
      <IsoWindow face="left" plane={face} a={x + 1.08} z={1.54} w={0.34} h={0.2} fill={p.line} u={U} />
      {reel(x + 0.68, 0)}
      {reel(x + 1.82, 1)}
      {/* Level meter: the song, on its way into the clay */}
      <IsoWindow face="left" plane={face} a={x + 0.2} z={0.42} w={w - 0.4} h={0.86} fill={shade(p.line, 0.08)} u={U} ink={{ stroke: p.line }} />
      <g transform={`translate(${S([x + 0.2, face, 0.85]).map(n2).join(' ')}) ${LEFT}`}>
        {Array.from({ length: 12 }, (_, i) => {
          const v = (k: number) => 2.5 + rand(i * 3.1 + k * 7.7) * 11;
          const list = [v(0), v(1), v(2), v(3), 15.5, v(5), v(0)];
          return (
            <rect key={i} x={5.5 + i * 6.8} width="4" rx="2" y={-v(0)} height={v(0) * 2} fill={i % 5 === 3 ? p.brick : p.glow}>
              <animate attributeName="height" values={list.map((q) => n2(q * 2)).join(';')} dur={i % 2 ? '1.5s' : '1s'} repeatCount="indefinite" />
              <animate attributeName="y" values={list.map((q) => n2(-q)).join(';')} dur={i % 2 ? '1.5s' : '1s'} repeatCount="indefinite" />
            </rect>
          );
        })}
      </g>
      {/* Outlet toward the belt, status lamp above it */}
      <IsoWindow face="right" plane={x + w} a={BY[0] + 0.05} z={BZ} w={1.4} h={0.62} fill={shade(p.line, -0.2)} u={U} ink={{ stroke: p.line }} />
      <IsoWindow face="right" plane={x + w} a={BY[0] - 0.1} z={BZ + 0.66} w={1.7} h={0.14} fill={shade(p.machine, -0.4)} u={U} ink={{ stroke: p.line }} />
      <circle cx={lx} cy={ly - 1.45 * U} r="6" fill={p.glow} stroke={p.line} strokeWidth="1.1">
        <animate attributeName="fill" values={`${shade(p.glow, 0.5)};${shade(p.glow, -0.5)};${shade(p.glow, 0.5)}`} dur="2s" repeatCount="indefinite" />
      </circle>
      {/* Hopper of raw clay on the roof */}
      <IsoBox x={x + 0.45} y={y + 0.5} z={h} w={1.6} d={1.5} h={0.5} color={p.wood} u={U} ink={{ stroke: p.line }} />
      {[[0.9, 0.9, 17], [1.5, 1.0, 15], [1.25, 1.45, 18]].map(([a, b, r], i) => {
        const [cx, cy] = S([x + a, y + b, h + 0.62]);
        return <ellipse key={i} cx={cx} cy={cy} rx={r} ry={r * 0.72} fill={shade(p.floor, i === 2 ? 0.05 : -0.12)} stroke={p.line} strokeWidth="1.2" />;
      })}
    </g>
  );
}

function Kiln({ p }: { p: P }) {
  const [x0, x1] = KX;
  const front = YC + KR;
  const N = 14;
  const strip = (a: number) => [YC - Math.cos(a) * KR, KZ + Math.sin(a) * KR] as const;
  const mouth: P3[] = [[x1, BY[1] + 0.08, BZ - 0.02], [x1, BY[1] + 0.08, 1.55], ...arch(x1, 0.83, 1.55), [x1, BY[0] - 0.08, BZ - 0.02]];
  const flareTimes = '0;0.5;0.53;0.57;0.66;0.8;1';
  const ringBricks = Array.from({ length: 11 }, (_, i) => (i / 11) * Math.PI);
  return (
    <g>
      <Blur p={p} o={0.34} points={poly([[x0, front, 0], [x1, front, 0], [x1 + 0.5, front + 1.3, 0], [x0 + 0.5, front + 1.3, 0]])} />
      {/* Long side below the vault */}
      <polygon points={poly([[x0, front, 0], [x1, front, 0], [x1, front, KZ], [x0, front, KZ]])} fill={shade(p.brick, -0.34)} stroke={p.line} strokeWidth="1.2" />
      {/* Barrel vault, strip by strip from the far side over the top */}
      {Array.from({ length: N }, (_, i) => {
        const [ya, za] = strip((i / N) * Math.PI);
        const [yb, zb] = strip(((i + 1) / N) * Math.PI);
        const t = i / (N - 1);
        const lit = t < 0.45 ? 0.02 + t * 0.3 : 0.155 - (t - 0.45) * 0.86;
        const c = shade(p.brick, lit);
        return <polygon key={i} points={poly([[x0, ya, za], [x1, ya, za], [x1, yb, zb], [x0, yb, zb]])} fill={c} stroke={c} strokeWidth="1" />;
      })}
      {/* Brick courses on the vault and the side */}
      <g stroke={shade(p.brick, -0.5)} strokeWidth="1" opacity="0.55" fill="none">
        {Array.from({ length: 10 }, (_, i) => {
          const [y, zz] = strip((0.34 + (i / 10) * 0.66) * Math.PI);
          const [y2, z2] = strip((0.34 + ((i + 1) / 10) * 0.66) * Math.PI);
          return (
            <g key={i}>
              <polyline points={poly([[x0, y, zz], [x1, y, zz]])} />
              {Array.from({ length: 6 }, (_, j) => {
                const x = x0 + 0.27 + j * 0.54 + (i % 2) * 0.27;
                return x < x1 ? <polyline key={j} points={poly([[x, y, zz], [x, y2, z2]])} /> : null;
              })}
            </g>
          );
        })}
        {[0.27, 0.54, 0.81, 1.08].map((zz, i) => (
          <g key={zz}>
            <polyline points={poly([[x0, front, zz], [x1, front, zz]])} />
            {Array.from({ length: 6 }, (_, j) => {
              const x = x0 + 0.27 + j * 0.54 + (i % 2) * 0.27;
              return x < x1 ? <polyline key={j} points={poly([[x, front, zz], [x, front, zz + 0.27]])} /> : null;
            })}
          </g>
        ))}
      </g>
      {/* Iron bands */}
      {[x0 + 0.5, x1 - 0.55].map((x) => (
        <g key={x}>
          <polyline points={poly([...Array.from({ length: 19 }, (_, i): P3 => { const [y, zz] = strip((0.2 + (i / 18) * 0.8) * Math.PI); return [x, y, zz]; }), [x, front, 0]])} fill="none" stroke={p.line} strokeWidth="8" />
          <polyline points={poly([...Array.from({ length: 19 }, (_, i): P3 => { const [y, zz] = strip((0.2 + (i / 18) * 0.8) * Math.PI); return [x, y, zz]; }), [x, front, 0]])} fill="none" stroke={shade(p.line, 0.35)} strokeWidth="5" />
        </g>
      ))}
      {/* Firebox window in the long side */}
      <IsoWindow face="left" plane={front} a={7.45} z={0.3} w={1.2} h={0.7} fill={shade(p.line, 0.15)} u={U} ink={{ stroke: p.line }} />
      <IsoWindow face="left" plane={front} a={7.55} z={0.38} w={1.0} h={0.54} fill={p.glow} u={U} ink={{ strokeWidth: 0 }}>
        <Flicker dur={1.5} seed={5} low={0.68} />
      </IsoWindow>
      {[7.75, 8.0, 8.25].map((x) => (
        <polyline key={x} points={poly([[x, front, 0.34], [x, front, 0.95]])} stroke={p.line} strokeWidth="2.6" />
      ))}
      {/* Front face and mouth */}
      <polygon points={poly([[x1, front, 0], ...arch(x1, KR, KZ), [x1, YC - KR, 0]])} fill={shade(p.brick, 0.06)} stroke={p.line} strokeWidth="1.4" strokeLinejoin="round" />
      <g stroke={shade(p.brick, -0.35)} strokeWidth="1" opacity="0.6">
        {Array.from({ length: 11 }, (_, i) => {
          const zz = 0.28 * (i + 1);
          const half = zz <= KZ ? KR : Math.sqrt(Math.max(0, KR * KR - (zz - KZ) ** 2));
          return <polyline key={i} points={poly([[x1, YC + half, zz], [x1, YC - half, zz]])} fill="none" />;
        })}
      </g>
      <polygon points={poly([[x1, BY[1] + 0.3, BZ - 0.02], [x1, BY[1] + 0.3, 1.55], ...arch(x1, 1.08, 1.55), [x1, BY[0] - 0.3, BZ - 0.02]])} fill={shade(p.wall, p.night ? -0.25 : -0.12)} stroke={p.line} strokeWidth="1.2" />
      {ringBricks.map((a) => (
        <polyline key={a} points={poly([[x1, YC + Math.cos(a) * 0.83, 1.55 + Math.sin(a) * 0.83], [x1, YC + Math.cos(a) * 1.08, 1.55 + Math.sin(a) * 1.08]])} stroke={p.line} strokeWidth="1" opacity="0.6" />
      ))}
      <polygon points={poly(mouth)} fill="url(#pk-fire)" stroke={p.line} strokeWidth="1.3" />
      <polygon points={poly(mouth)} fill={shade(p.glow, 0.75)} opacity="0.1">
        <animate attributeName="opacity" values="0.1;0.15;1;0.75;0.9;0.12;0.1" keyTimes={flareTimes} dur={`${LOOP}s`} repeatCount="indefinite" />
      </polygon>
      {/* Dial on the face: temperature creeps up, then drops after the flare */}
      <g transform={`translate(${S([x1, YC, 3.0]).map(n2).join(' ')}) ${RIGHT}`}>
        <circle r="10" fill={p.wall} stroke={p.line} strokeWidth="1.4" />
        <line x1="0" y1="0" x2="0" y2="-7.5" stroke={p.brick} strokeWidth="2" strokeLinecap="round">
          <animateTransform attributeName="transform" type="rotate" values="-70;85;-70" keyTimes="0;0.55;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </line>
      </g>
    </g>
  );
}

function Chimney({ p }: { p: P }) {
  const x = 7.6;
  const [tx, ty] = S([x, YC, 6.35]);
  return (
    <g>
      <IsoCylinder x={x} y={YC} z={KZ + KR - 0.12} r={0.5} h={0.35} color={shade(p.brick, -0.15)} u={U} ink={{ stroke: p.line }} />
      <IsoCylinder x={x} y={YC} z={KZ + KR + 0.2} r={0.3} h={2.75} color={shade(p.line, 0.36)} u={U} ink={{ stroke: p.line }} />
      <IsoCylinder x={x} y={YC} z={4.6} r={0.35} h={0.16} color={shade(p.line, 0.5)} u={U} ink={{ stroke: p.line }} />
      <IsoCylinder x={x} y={YC} z={6.2} r={0.4} h={0.18} color={shade(p.line, 0.5)} u={U} ink={{ stroke: p.line }} />
      {Array.from({ length: 6 }, (_, k) => (
        <circle key={k} cx={tx} cy={ty} r="8" fill={p.night ? '#B9A6BE' : '#FFFFFF'} opacity="0">
          <animate attributeName="cy" values={`${n2(ty)};${n2(ty - 120)}`} dur="3s" begin={`-${k * 0.5}s`} repeatCount="indefinite" />
          <animate attributeName="cx" values={`${n2(tx)};${n2(tx + 10)};${n2(tx + 52)}`} dur="3s" begin={`-${k * 0.5}s`} repeatCount="indefinite" />
          <animate attributeName="r" values="7;22" dur="3s" begin={`-${k * 0.5}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0.8;0.5;0" dur="3s" begin={`-${k * 0.5}s`} repeatCount="indefinite" />
        </circle>
      ))}
      {/* A note goes up with the smoke */}
      {[0, 1].map((k) => (
        <g key={k} opacity="0">
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.7;1" dur="3s" begin={`-${k * 1.5}s`} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values={`${n2(tx - 6)} ${n2(ty - 8)};${n2(tx - 34 + k * 20)} ${n2(ty - 60)};${n2(tx - 14 + k * 24)} ${n2(ty - 122)}`} dur="3s" begin={`-${k * 1.5}s`} repeatCount="indefinite" />
          <path d="M0,0 V-24 L17,-29 V-5" fill="none" stroke={p.night ? p.glow : p.line} strokeWidth="3.4" strokeLinejoin="round" />
          <ellipse cx="-5" cy="1" rx="6.4" ry="4.8" transform="rotate(-18 -5 1)" fill={p.night ? p.glow : p.line} />
          <ellipse cx="12" cy="-4" rx="6.4" ry="4.8" transform="rotate(-18 12 -4)" fill={p.night ? p.glow : p.line} />
        </g>
      ))}
    </g>
  );
}

/** The cover pot, on a sleeve facing right. */
function CoverPot({ x, p }: { x: number; p: P }) {
  const bars = [0.52, 0.3, 0.3, 0.62, 0.9, 1, 0.9, 0.7, 0.48];
  return (
    <g transform={`translate(${S([x, YC, 1.72]).map(n2).join(' ')}) ${RIGHT}`}>
      {bars.map((w, i) => (
        <rect key={i} x={-w * 17} y={-19 + i * 5} width={w * 34} height="3.4" rx="1.7" fill={i === 5 ? p.glow : shade(p.wall, 0.35)} />
      ))}
    </g>
  );
}

function Crate({ p, children }: { p: P; children: ReactNode }) {
  const { x, y, w, d } = CRATE;
  const X = x + w, Y = y + d;
  const colors = [shade(p.wall, -0.1), p.brick, p.sleeve, p.glow, p.sleeve];
  return (
    <g>
      <Blur p={p} points={poly([[x, Y, 0], [X, Y, 0], [X + 0.3, Y + 0.7, 0], [x + 0.2, Y + 0.7, 0]])} />
      <polygon points={poly([[x, y, 0.1], [X, y, 0.1], [X, y, 1], [x, y, 1]])} fill={shade(p.wood, -0.5)} stroke={p.line} strokeWidth="1" />
      <polygon points={poly([[x, y, 0.1], [x, Y, 0.1], [x, Y, 1], [x, y, 1]])} fill={shade(p.wood, -0.4)} stroke={p.line} strokeWidth="1" />
      {children}
      {colors.map((c, i) => (
        <IsoBox key={i} x={x + 0.5 + i * 0.19} y={y + 0.12} z={0.12} w={0.12} d={d - 0.24} h={2.05 + (i % 2) * 0.06} color={c} u={U} ink={{ stroke: p.line }} />
      ))}
      <CoverPot x={x + 0.5 + 4 * 0.19 + 0.13} p={p} />
      {/* Slatted front */}
      {[0, 0.36, 0.72].map((zz) => (
        <g key={zz}>
          <polygon points={poly([[x, Y, zz], [X, Y, zz], [X, Y, zz + 0.29], [x, Y, zz + 0.29]])} fill={shade(p.wood, -0.26)} stroke={p.line} strokeWidth="1.1" />
          <polygon points={poly([[X, y, zz], [X, Y, zz], [X, Y, zz + 0.29], [X, y, zz + 0.29]])} fill={shade(p.wood, 0.04)} stroke={p.line} strokeWidth="1.1" />
        </g>
      ))}
    </g>
  );
}

/** Studio cat, asleep where the floor is warm. */
function Cat({ p }: { p: P }) {
  const [x, y] = S([8.7, 8.25, 0]);
  const c = shade(p.glow, -0.12);
  return (
    <g stroke={p.line} strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx={x} cy={y + 2} rx="50" ry="19" fill={shade(p.brick, 0.3)} />
      <ellipse cx={x} cy={y - 1} rx="42" ry="15" fill={shade(p.brick, 0.48)} />
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -1.6;0 0" dur="3s" repeatCount="indefinite" {...spline} />
        <path d={`M${x - 30},${y - 2} C${x - 34},${y - 28} ${x - 6},${y - 34} ${x + 12},${y - 27} C${x + 30},${y - 20} ${x + 32},${y - 2} ${x + 22},${y + 2} L${x - 22},${y + 2} Z`} fill={c} />
        <path d={`M${x - 14},${y - 28} l3,9 M${x - 3},${y - 30} l2,9 M${x + 8},${y - 28} l1,8`} stroke={shade(c, -0.4)} strokeWidth="3" fill="none" />
        <path d={`M${x - 42},${y - 24} l-1,-13 l10,6 l8,0 l9,-7 l0,14 C${x - 14},${y - 8} ${x - 24},${y - 4} ${x - 31},${y - 5} C${x - 42},${y - 6} ${x - 45},${y - 15} ${x - 42},${y - 24} Z`} fill={c} />
        <path d={`M${x - 38},${y - 17} q3,3 6,0 M${x - 26},${y - 17} q3,3 6,0`} fill="none" />
        <circle cx={x - 29} cy={y - 12} r="1.3" fill={p.line} />
      </g>
      <path fill="none" stroke={p.line} strokeWidth="9.5">
        <animate attributeName="d" dur="3s" repeatCount="indefinite" values={`M${x + 24},${y - 3} Q${x + 36},${y + 8} ${x + 8},${y + 9};M${x + 24},${y - 3} Q${x + 44},${y + 4} ${x + 22},${y + 12};M${x + 24},${y - 3} Q${x + 36},${y + 8} ${x + 8},${y + 9}`} />
      </path>
      <path fill="none" stroke={c} strokeWidth="6.6" d={`M${x + 24},${y - 3} Q${x + 36},${y + 8} ${x + 8},${y + 9}`}>
        <animate attributeName="d" dur="3s" repeatCount="indefinite" values={`M${x + 24},${y - 3} Q${x + 36},${y + 8} ${x + 8},${y + 9};M${x + 24},${y - 3} Q${x + 44},${y + 4} ${x + 22},${y + 12};M${x + 24},${y - 3} Q${x + 36},${y + 8} ${x + 8},${y + 9}`} />
      </path>
    </g>
  );
}

function OliveTree({ x, y, p }: { x: number; y: number; p: P }) {
  const [a, b] = S([x, y, 0.95]);
  return (
    <g>
      <ellipse cx={a} cy={b + 0.95 * U} rx="44" ry="20" fill={p.line} opacity="0.25" filter="url(#pk-blur)" />
      <IsoCylinder x={x} y={y} r={0.5} h={0.95} color={p.brick} u={U} ink={{ stroke: p.line }} />
      <IsoCylinder x={x} y={y} z={0.8} r={0.57} h={0.2} color={shade(p.brick, 0.1)} u={U} ink={{ stroke: p.line }} />
      <g>
        <animateTransform attributeName="transform" type="rotate" values={`-1.2 ${n2(a)} ${n2(b)};1.2 ${n2(a)} ${n2(b)};-1.2 ${n2(a)} ${n2(b)}`} dur="6s" repeatCount="indefinite" {...spline} />
        <path d={`M${a},${b} C${a - 4},${b - 40} ${a + 6},${b - 62} ${a},${b - 98} M${a + 1},${b - 52} L${a + 25},${b - 84} M${a},${b - 60} L${a - 24},${b - 88}`} stroke={shade(p.wood, -0.35)} strokeWidth="5.5" fill="none" strokeLinecap="round" />
        {Array.from({ length: 34 }, (_, i) => {
          const t = rand(i * 2.9) * Math.PI * 2;
          const r = Math.sqrt(rand(i * 7.3)) * 46;
          const cx = a + Math.cos(t) * r;
          const cy = b - 104 + Math.sin(t) * r * 0.78;
          return <ellipse key={i} cx={n2(cx)} cy={n2(cy)} rx="13" ry="5.4" transform={`rotate(${Math.round(rand(i * 4.1) * 160 - 80)} ${n2(cx)} ${n2(cy)})`} fill={shade(p.machine, [-0.15, 0.12, 0.34][i % 3])} stroke={p.line} strokeWidth="0.9" />;
        })}
      </g>
    </g>
  );
}

function Parcel({ x, y, zz = 0, w, d, h, p }: { x: number; y: number; zz?: number; w: number; d: number; h: number; p: P }) {
  const c = shade(p.wood, 0.36);
  return (
    <g>
      <IsoBox x={x} y={y} z={zz} w={w} d={d} h={h} color={c} u={U} ink={{ stroke: p.line }} />
      <polygon points={poly([[x + w * 0.42, y, zz + h], [x + w * 0.58, y, zz + h], [x + w * 0.58, y + d, zz + h], [x + w * 0.42, y + d, zz + h]])} fill={shade(p.glow, 0.25)} />
      <polygon points={poly([[x + w * 0.42, y + d, zz + h], [x + w * 0.58, y + d, zz + h], [x + w * 0.58, y + d, zz + h * 0.62], [x + w * 0.42, y + d, zz + h * 0.62]])} fill={shade(p.glow, -0.05)} />
      <g transform={`translate(${S([x + w, y + d * 0.5, zz + h * 0.48]).map(n2).join(' ')}) ${RIGHT}`}>
        <circle r={h * 14} fill={p.record} stroke={p.line} strokeWidth="1" />
        <circle r={h * 5} fill={p.glow} />
      </g>
    </g>
  );
}

export default function PressingKiln(p: P) {
  const inClip = [
    poly([[EX.x + EX.w, BY[0], BZ], [EX.x + EX.w, BY[1], BZ], [EX.x + EX.w, BY[1], BZ + 0.6], [EX.x + EX.w, BY[0], BZ + 0.6]]),
    poly([[EX.x + EX.w, BY[0] - 0.1, BZ + 0.7], [KX[0] + 0.5, BY[0] - 0.1, BZ + 0.7], [KX[0] + 0.5, BY[1] + 0.2, BZ - 0.2], [EX.x + EX.w, BY[1] + 0.2, BZ - 0.2]]),
  ];
  const outClip = [
    poly([[KX[1], BY[1] + 0.08, BZ - 0.02], [KX[1], BY[1] + 0.08, 1.55], ...arch(KX[1], 0.83, 1.55), [KX[1], BY[0] - 0.08, BZ - 0.02]]),
    poly([[KX[1], BY[0] - 0.2, BZ + 0.3], [13.4, BY[0] - 0.2, BZ + 0.3], [13.4, BY[1] + 0.4, BZ - 0.4], [KX[1], BY[1] + 0.4, BZ - 0.4]]),
  ];
  const [mx, my] = S([KX[1], YC, 1.4]);
  const hop0 = S([8.75 + STEP * 3, YC, BZ + 0.05]);
  const hop1 = S([CRATE.x + 0.24, YC, 0.5]);
  const lumpC = shade(p.floor, -0.12);
  const flareTimes = '0;0.5;0.53;0.57;0.66;0.8;1';

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <radialGradient id="pk-bg" cx="0.48" cy="0.45" r="0.75">
          <stop offset="0" stopColor={shade(p.background, p.night ? 0.14 : 0.4)} />
          <stop offset="1" stopColor={p.background} />
        </radialGradient>
        <linearGradient id="pk-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <linearGradient id="pk-fire" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(p.brick, -0.45)} />
          <stop offset="0.45" stopColor={p.glow} />
          <stop offset="1" stopColor={shade(p.glow, 0.6)} />
        </linearGradient>
        <radialGradient id="pk-pool">
          <stop offset="0" stopColor={p.glow} stopOpacity="0.85" />
          <stop offset="0.45" stopColor={p.glow} stopOpacity="0.3" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <filter id="pk-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="pk-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
        <clipPath id="pk-in">{inClip.map((q, i) => <polygon key={i} points={q} />)}</clipPath>
        <clipPath id="pk-out">{outClip.map((q, i) => <polygon key={i} points={q} />)}</clipPath>
      </defs>

      <rect width="1200" height="900" fill="url(#pk-bg)" />
      <g transform={`translate(${OX} ${OY})`}>
        <Room p={p} />
        <OliveTree x={14.2} y={2.5} p={p} />

        {/* Clay in */}
        <TapeMachine p={p} />
        <Belt x0={EX.x + EX.w} x1={KX[0] + 0.6} p={p} id="pk-b1" />
        <g clipPath="url(#pk-in)">
          {[0, 1, 2].map((i) => (
            <Slot key={i} x={2.45 + i * STEP}>
              <ellipse cx="0" cy="3" rx="27" ry="14" fill={p.line} opacity="0.35" />
              <path d="M-24,0 C-25,-15 -12,-23 1,-22 C16,-22 25,-13 24,0 A24,12 0 0 1 -24,0 Z" fill={lumpC} stroke={p.line} strokeWidth="1.3" />
              {/* The song's rings, thumbed in */}
              <path d="M-21,-7 A21,9 0 0 0 21,-7 M-16,-14 A16,6 0 0 0 17,-14" fill="none" stroke={shade(lumpC, -0.35)} strokeWidth="1.5" />
              <path d="M-12,-17 Q-6,-20 1,-19" stroke={shade(lumpC, 0.5)} strokeWidth="2.6" strokeLinecap="round" fill="none" />
            </Slot>
          ))}
        </g>

        <Kiln p={p} />
        <Chimney p={p} />

        {/* Firelight on the floor in front of the mouth */}
        <ellipse cx={mx + 74} cy={my + 92} rx="200" ry="96" fill="url(#pk-pool)" opacity="0.55">
          <animate attributeName="opacity" values="0.5;0.6;1;0.85;0.95;0.55;0.5" keyTimes={flareTimes} dur={`${LOOP}s`} repeatCount="indefinite" />
        </ellipse>

        {/* Records out */}
        <Belt x0={KX[1]} x1={13} p={p} id="pk-b2" />
        <g clipPath="url(#pk-out)">
          {[0, 1, 2].map((i) => (
            <Slot key={i} x={8.75 + i * STEP}>
              <Flat r={0.56} c={p.record} p={p} />
              {/* Still glowing when it leaves the fire, cool by the end */}
              <ellipse cx="0" cy="0" rx={0.56 * U * 1.2247} ry={0.56 * U * 0.7071} fill={shade(p.glow, 0.35)} opacity={[0.95, 0.62, 0.2][i]}>
                <animate attributeName="opacity" values={['0.95;0.62', '0.62;0.2', '0.2;0'][i]} dur="2s" repeatCount="indefinite" />
              </ellipse>
            </Slot>
          ))}
        </g>
        {/* Glow bloom on the mouth and sparks */}
        <circle cx={mx} cy={my - 14} r="92" fill="url(#pk-pool)" opacity="0.4">
          <animate attributeName="opacity" values="0.35;0.45;1;0.8;0.95;0.4;0.35" keyTimes={flareTimes} dur={`${LOOP}s`} repeatCount="indefinite" />
          <animate attributeName="r" values="88;92;150;128;140;94;88" keyTimes={flareTimes} dur={`${LOOP}s`} repeatCount="indefinite" />
        </circle>
        {Array.from({ length: 12 }, (_, i) => {
          const a = -0.15 - rand(i * 3.3) * 1.5;
          const r = 60 + rand(i * 8.1) * 80;
          const x = mx + (rand(i * 2.2) - 0.5) * 34;
          const y = my - 6 + (rand(i * 6.2) - 0.5) * 24;
          return (
            <circle key={i} cx={n2(x)} cy={n2(y)} r="2.6" fill={i % 3 ? shade(p.glow, 0.4) : p.brick} opacity="0">
              <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${i < 9 ? 0.52 : 0.1};${i < 9 ? 0.56 : 0.14};${i < 9 ? 0.72 : 0.3};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
              <animate attributeName="cx" values={`${n2(x)};${n2(x)};${n2(x + Math.cos(a) * r)};${n2(x + Math.cos(a) * r)}`} keyTimes={`0;${i < 9 ? 0.52 : 0.1};${i < 9 ? 0.72 : 0.3};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
              <animate attributeName="cy" values={`${n2(y)};${n2(y)};${n2(y + Math.sin(a) * r)};${n2(y + Math.sin(a) * r)}`} keyTimes={`0;${i < 9 ? 0.52 : 0.1};${i < 9 ? 0.72 : 0.3};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
            </circle>
          );
        })}

        <Crate p={p}>
          {/* Off the belt, over the edge, in behind the sleeves */}
          <g>
            <animateMotion dur="2s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines="0.35 0 0.7 1" path={`M${n2(hop0[0])},${n2(hop0[1])} C${n2(hop0[0] + 10)},${n2(hop0[1] - 96)} ${n2(hop1[0] + 4)},${n2(hop1[1] - 150)} ${n2(hop1[0])},${n2(hop1[1])}`} />
            <Flat r={0.56} c={p.record} p={p} />
          </g>
        </Crate>

        {/* Front of the room */}
        <Blur p={p} points={poly([[2.2, 9.1, 0], [5, 9.1, 0], [5.3, 9.5, 0], [2.5, 9.5, 0]])} />
        <Parcel x={2.2} y={7.5} w={1.5} d={1.5} h={0.85} p={p} />
        <Parcel x={3.95} y={7.7} w={1.3} d={1.3} h={0.7} p={p} />
        <Parcel x={2.45} y={7.65} zz={0.85} w={1.15} d={1.15} h={0.6} p={p} />
        <Cat p={p} />
        <Vase at={[11.5, 7.6, 0]} h={1.75} c={p.sleeve} p={p} kind={0} />
        <Vase at={[12.7, 7.9, 0]} h={1.2} c={p.glow} p={p} kind={1} />
        <Vase at={[11.9, 8.7, 0]} h={0.95} c={shade(p.wall, -0.05)} p={p} kind={2} />
      </g>
    </svg>
  );
}
