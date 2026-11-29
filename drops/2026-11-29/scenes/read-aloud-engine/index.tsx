import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoGrid, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Read-Aloud Engine',
  description:
    "Landing-page hero for Fathom: PDF pages ride a conveyor into a glass reading tank where a scan plane reads them and bubbles rise, a speaker cabinet pulses sonar rings, packets stream down a cable to a phone (the API), and an MP3 tile pops out once per loop. A little jellyfish in headphones drifts overhead.",
  tags: ['fathom', 'hero', 'isometric', 'process', 'audio', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1, 0.5 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  sign: text('Sign').default('FATHOM'),
  waterTop: color('Water top').default('#0B4A5E'),
  waterBottom: color('Water bottom').default('#021B26'),
  deck: color('Deck').default('#0A3445'),
  machine: color('Machine').default('#1B7FA6'),
  glass: color('Tank glass').default('#7FF0D2'),
  glow: color('Glow').default('#2EF2C4'),
  pop: color('Pop').default('#FF7A59'),
  page: color('Pages').default('#EAF7F3'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'reef-dusk': { waterTop: '#5A2E4A', waterBottom: '#2B1B2E', deck: '#45293F', machine: '#E5487A', glass: '#FFC9A8', glow: '#FF8E5E', pop: '#FFD27F' },
  surface: { waterTop: '#BFEFF5', waterBottom: '#6CC6D9', deck: '#E8F4F2', machine: '#1B7FA6', glass: '#B6F5E6', glow: '#14B892', pop: '#FF7A59', page: '#FFFFFF' },
  riso: { waterTop: '#F4EFE6', waterBottom: '#EAE2D3', deck: '#EAE2D3', machine: '#0078BF', glass: '#FFB3DA', glow: '#FF48B0', pop: '#FFE800', page: '#FFFFFF' },
  blueprint: { waterTop: '#134AA8', waterBottom: '#0F3B8C', deck: '#134AA8', machine: '#7FB2FF', glass: '#EAF2FF', glow: '#FFFFFF', pop: '#FFDD00', page: '#EAF2FF' },
};

type P = z.infer<typeof schema>;

const U = 34;
const LOOP = scene.loop;
const OX = 522;
const OY = 190;
const ZOOM = 1.32;
const C30 = Math.cos(Math.PI / 6);
const INK = 'rgba(2,14,20,0.6)';
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const ink = { stroke: INK, strokeWidth: 1.2 };
const smooth = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;
/** Plane matrices: draw flat 2D art (px) onto box faces. */
const leftFace = (x: number, y: number) => `matrix(${C30} 0.5 0 1 ${x} ${y})`; // plane y = const
const rightFace = (x: number, y: number) => `matrix(${-C30} 0.5 0 1 ${x} ${y})`; // plane x = const
const floorPlane = (x: number, y: number) => `matrix(${C30} 0.5 ${-C30} 0.5 ${x} ${y})`; // z = const

/** A flat page lying on the belt, with text lines. */
function BeltPage({ p, begin }: { p: P; begin: number }) {
  const [x0, y0] = S([0.4, 4.45, 0.74]);
  const [x1, y1] = S([4.4, 4.45, 0.74]);
  return (
    <g>
      <animateTransform attributeName="transform" type="translate" values={`0 0;${x1 - x0} ${y1 - y0}`} dur="3s" begin={`${-begin}s`} repeatCount="indefinite" />
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.85;1" dur="3s" begin={`${-begin}s`} repeatCount="indefinite" />
      <polygon points={poly([[0.4, 4.45, 0.74], [1.6, 4.45, 0.74], [1.6, 5.35, 0.74], [0.4, 5.35, 0.74]])} fill={p.page} stroke={INK} strokeWidth="1" />
      <g transform={floorPlane(...S([0.55, 4.55, 0.75]))}>
        <rect x="0" y="0" width="8" height="5" rx="1" fill={p.pop} transform="scale(1.6)" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={2} y={11 + i * 5.2} width={i === 3 ? 18 : 30} height={2.2} rx={1} fill={shade(p.machine, -0.2)} opacity="0.6" />
        ))}
      </g>
    </g>
  );
}

function Bubbles({ p }: { p: P }) {
  const out: ReactNode[] = [];
  for (let i = 0; i < 14; i++) {
    const x = 5.6 + rand(i * 2.7) * 2.8;
    const y = 3.6 + rand(i * 5.3) * 2.8;
    const [bx, by] = S([x, y, 1]);
    const rise = 3.4 * U;
    const dur = [2, 3, 1.5][i % 3];
    const begin = `-${(rand(i * 9.1) * dur).toFixed(2)}s`;
    out.push(
      <circle key={i} cx={bx} cy={by} r={2 + rand(i * 1.7) * 3.5} fill="none" stroke={p.glass} strokeWidth="1.3" opacity="0">
        <animate attributeName="cy" values={`${by};${by - rise}`} dur={`${dur}s`} begin={begin} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;0.9;0.7;0" keyTimes="0;0.15;0.8;1" dur={`${dur}s`} begin={begin} repeatCount="indefinite" />
      </circle>,
    );
  }
  return <g>{out}</g>;
}

function Snow() {
  const out: ReactNode[] = [];
  for (let i = 0; i < 46; i++) {
    const x = rand(i * 3.1) * 1200;
    const y = rand(i * 7.7) * 900;
    const dur = [6, 3][i % 2];
    out.push(
      <circle key={i} cx={x} cy={y} r={0.7 + rand(i * 1.3) * 1.6} fill="#E6FFFA" opacity={0.25 + rand(i * 4.4) * 0.4}>
        <animate attributeName="cy" values={`${y - 30};${y + 30}`} dur={`${dur}s`} begin={`-${(rand(i * 5.9) * dur).toFixed(2)}s`} repeatCount="indefinite" />
      </circle>,
    );
  }
  return <g>{out}</g>;
}

/** Glim, the jellyfish mascot, drifting overhead in tiny headphones. */
function Jelly({ p }: { p: P }) {
  return (
    <g transform="translate(170 150)">
      <animateTransform attributeName="transform" type="translate" values="170 150;180 128;170 150" dur={`${LOOP}s`} repeatCount="indefinite" {...smooth} />
      <circle r="70" fill="url(#ra-jglow)" />
      {[-18, -6, 6, 18].map((x, i) => (
        <path key={x} d={`M${x},10 q6,14 0,28 q-6,14 0,28`} fill="none" stroke={p.glass} strokeWidth="3" strokeLinecap="round" opacity="0.8">
          <animate attributeName="d" values={`M${x},10 q6,14 0,28 q-6,14 0,28;M${x},10 q-6,14 0,28 q6,14 0,28;M${x},10 q6,14 0,28 q-6,14 0,28`} dur="2s" begin={`-${i * 0.3}s`} repeatCount="indefinite" />
        </path>
      ))}
      <path d="M-34,12 C-36,-22 -16,-36 0,-36 C16,-36 36,-22 34,12 C24,18 14,8 6,14 C-2,8 -10,18 -18,12 C-24,18 -30,12 -34,12 Z" fill={p.glass} stroke={INK} strokeWidth="1.5" />
      <ellipse cx="10" cy="-20" rx="9" ry="5" fill="#ffffff" opacity="0.7" />
      <circle cx="-9" cy="-4" r="3" fill="#06303F" />
      <circle cx="9" cy="-4" r="3" fill="#06303F" />
      <path d="M-5,3 Q0,8 5,3" fill="none" stroke="#06303F" strokeWidth="2" strokeLinecap="round" />
      <path d="M-40,-4 A40,40 0 0 1 40,-4" fill="none" stroke="#06303F" strokeWidth="3.5" />
      <rect x="-46" y="-12" width="12" height="20" rx="5" fill={p.pop} stroke={INK} strokeWidth="1.2" />
      <rect x="34" y="-12" width="12" height="20" rx="5" fill={p.pop} stroke={INK} strokeWidth="1.2" />
      {/* music notes drifting off */}
      <g fill={p.glow} opacity="0">
        <animate attributeName="opacity" values="0;1;0" dur="3s" repeatCount="indefinite" />
        <animateTransform attributeName="transform" type="translate" values="0 0;24 -30" dur="3s" repeatCount="indefinite" />
        <circle cx="54" cy="-18" r="4" />
        <rect x="57" y="-36" width="2" height="18" />
      </g>
    </g>
  );
}

/** A kelp frond swaying on the deck. */
function Kelp({ at, p, k }: { at: [number, number]; p: P; k: number }) {
  const [x, y] = S([at[0], at[1], 0]);
  const h = 70 + (k % 2) * 30;
  const a = `M${x},${y} C${x - 10},${y - h * 0.35} ${x + 12},${y - h * 0.65} ${x + 2},${y - h}`;
  const b = `M${x},${y} C${x + 10},${y - h * 0.35} ${x - 8},${y - h * 0.65} ${x + 10},${y - h}`;
  return (
    <path d={a} fill="none" stroke={shade(p.glow, -0.45)} strokeWidth="6" strokeLinecap="round" opacity="0.85">
      <animate attributeName="d" values={`${a};${b};${a}`} dur="3s" begin={`-${k * 0.7}s`} repeatCount="indefinite" {...smooth} />
    </path>
  );
}

/** A small mono label floating over a station. */
function Tag({ at, label, p }: { at: [number, number]; label: string; p: P }) {
  const w = label.length * 7.4 + 16;
  return (
    <g transform={`translate(${at[0]} ${at[1]})`}>
      <animateTransform attributeName="transform" type="translate" values={`${at[0]} ${at[1]};${at[0]} ${at[1] - 4};${at[0]} ${at[1]}`} dur="2s" repeatCount="indefinite" {...smooth} />
      <rect x={-w / 2} y="-11" width={w} height="20" rx="10" fill="#021B26" opacity="0.85" stroke={p.glow} strokeWidth="1" />
      <text x="0" y="3.5" textAnchor="middle" fontFamily="'Space Mono',monospace" fontWeight="700" fontSize="10.5" letterSpacing="1" fill={p.glow}>
        {label}
      </text>
    </g>
  );
}

export default function ReadAloudEngine(p: P) {
  const light = parseInt(p.waterBottom.slice(1, 3), 16) > 140;
  const [woofX, woofY] = S([12.4, 4.5, 2.3]);
  const [tweetX, tweetY] = S([12.4, 4.5, 3.5]);
  const [signX, signY] = S([5.25, 7, 0.28]);
  const [eqX, eqY] = S([7.2, 7, 0.12]);
  const [scrX, scrY] = S([11.35, 8.3, 0.4]);
  const [tileX, tileY] = S([7.6, 8.3, 0.04]);
  const cable = (() => {
    const a = S([9, 6, 0.3]);
    const b = S([10.2, 6, 0.05]);
    const c = S([11.2, 8.6, 0.05]);
    const d = S([11.8, 8.6, 0.4]);
    return `M${a[0]},${a[1]} C${b[0]},${b[1]} ${b[0] + 10},${c[1] - 10} ${c[0]},${c[1]} S${d[0]},${d[1] + 4} ${d[0]},${d[1]}`;
  })();
  const flowPipe = (() => {
    const a = S([8.8, 4, 4.85]);
    const b = S([10.6, 4.4, 4.48]);
    return `M${a[0]},${a[1]} C${a[0]},${a[1] - 40} ${b[0]},${b[1] - 50} ${b[0]},${b[1]}`;
  })();
  const momentKeys = '0;0.52;0.545;0.57;0.6;0.92;1';

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="ra-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.waterTop} />
          <stop offset="1" stopColor={p.waterBottom} />
        </linearGradient>
        <linearGradient id="ra-ray" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E6FFFA" stopOpacity="0.22" />
          <stop offset="1" stopColor="#E6FFFA" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="ra-jglow">
          <stop offset="0" stopColor={p.glow} stopOpacity="0.35" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ra-pool">
          <stop offset="0" stopColor={p.glow} stopOpacity="0.4" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ra-flash">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="0.3" stopColor={p.pop} stopOpacity="0.6" />
          <stop offset="1" stopColor={p.pop} stopOpacity="0" />
        </radialGradient>
        <filter id="ra-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="ra-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>

      {/* ── Water ── */}
      <rect width="1200" height="900" fill="url(#ra-water)" />
      {[
        [180, 120, 0],
        [430, 160, 1.5],
        [760, 130, 0.7],
        [1010, 170, 2.2],
      ].map(([x, w, b], i) => (
        <polygon key={i} points={`${x},0 ${x + w * 0.5},0 ${x + w * 1.6 + 120},900 ${x + w * 0.4 + 120},900`} fill="url(#ra-ray)">
          <animate attributeName="opacity" values="0.4;1;0.4" dur="3s" begin={`-${b}s`} repeatCount="indefinite" />
        </polygon>
      ))}
      <Snow />
      <Jelly p={p} />

      <g transform={`translate(${OX} ${OY}) scale(${ZOOM})`}>
        {/* soft shadow under the deck */}
        <ellipse cx="60" cy="450" rx="430" ry="60" fill="#000" opacity={light ? 0.12 : 0.35} filter="url(#ra-blur)" />
        {/* deck */}
        <IsoBox x={0} y={0} z={-0.7} w={14} d={10} h={0.7} color={p.deck} u={U} ink={ink} />
        <IsoGrid x={0} y={0} w={14} d={10} u={U} color={light ? '#0A3445' : '#E6FFFA'} opacity={0.12} />
        {/* glow pool under the tank */}
        <ellipse cx={S([7, 5, 0])[0]} cy={S([7, 5, 0])[1]} rx="190" ry="100" fill="url(#ra-pool)">
          <animate attributeName="opacity" values="0.7;1;0.7" dur="2s" repeatCount="indefinite" />
        </ellipse>

        {/* kelp at the back corners */}
        <Kelp at={[0.7, 0.8]} p={p} k={0} />
        <Kelp at={[1.6, 0.5]} p={p} k={1} />
        <Kelp at={[13.2, 0.9]} p={p} k={2} />

        {/* ── Conveyor ── */}
        <IsoBox x={0.2} y={4.3} z={0} w={5} d={1.2} h={0.7} color={shade(p.machine, -0.35)} u={U} ink={ink} />
        {Array.from({ length: 9 }, (_, i) => (
          <polyline key={i} points={poly([[0.5 + i * 0.55, 4.3, 0.71], [0.5 + i * 0.55, 5.5, 0.71]])} stroke={INK} strokeWidth="1" opacity="0.5" />
        ))}
        {[0.6, 2.6, 4.4].map((x) => (
          <IsoBox key={x} x={x} y={5.5} z={0} w={0.25} d={0.12} h={0.55} color={shade(p.machine, -0.5)} u={U} ink={ink} />
        ))}
        <BeltPage p={p} begin={0} />
        <BeltPage p={p} begin={1.5} />
        {/* input pile of PDFs waiting at the start of the belt */}
        {[0, 1, 2, 3].map((i) => (
          <polygon key={i} points={poly([[0.5 + i * 0.05, 6.1 - i * 0.04, 0.02 + i * 0.12], [1.9 + i * 0.05, 6.1 - i * 0.04, 0.02 + i * 0.12], [1.9 + i * 0.05, 7.2 - i * 0.04, 0.02 + i * 0.12], [0.5 + i * 0.05, 7.2 - i * 0.04, 0.02 + i * 0.12]])} fill={shade(p.page, -0.04 * (3 - i))} stroke={INK} strokeWidth="1" />
        ))}
        <g transform={floorPlane(...S([0.7, 6.25, 0.4]))}>
          <rect x="0" y="0" width="13" height="8" rx="1.5" fill={p.pop} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x="2" y={13 + i * 6} width={i === 2 ? 20 : 32} height="2.4" rx="1" fill={shade(p.machine, -0.2)} opacity="0.6" />
          ))}
        </g>
        <Tag at={S([1.2, 6.6, 1.3])} label="PDF IN" p={p} />

        {/* output tray of finished MP3s */}
        <IsoBox x={2.2} y={7.6} z={0} w={2.6} d={1.8} h={0.28} color={shade(p.machine, -0.3)} u={U} ink={ink} />
        {[0, 1, 2].map((i) => (
          <IsoBox key={i} x={2.6 + i * 0.7} y={8} z={0.28} w={0.55} d={1} h={0.12 + (2 - i) * 0.1} color={p.pop} u={U} ink={ink} />
        ))}
        <Tag at={S([3.4, 8.6, 1.3])} label="MP3 OUT" p={p} />

        {/* ── Reading tank ── */}
        <IsoBox x={5} y={3} z={0} w={4.2} d={4} h={0.9} color={p.machine} u={U} ink={ink} />
        {/* back walls of the glass */}
        <polygon points={poly([[5.1, 3.1, 0.9], [9.1, 3.1, 0.9], [9.1, 3.1, 4.6], [5.1, 3.1, 4.6]])} fill={p.glass} opacity="0.16" stroke={INK} strokeWidth="1" />
        <polygon points={poly([[5.1, 3.1, 0.9], [5.1, 6.9, 0.9], [5.1, 6.9, 4.6], [5.1, 3.1, 4.6]])} fill={p.glass} opacity="0.22" stroke={INK} strokeWidth="1" />
        {/* water inside */}
        <polygon points={poly([[5.1, 3.1, 0.9], [9.1, 3.1, 0.9], [9.1, 6.9, 0.9], [5.1, 6.9, 0.9]])} fill={shade(p.glass, -0.4)} opacity="0.35" />
        {/* the page being read, standing in the tank */}
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur="3s" repeatCount="indefinite" {...smooth} />
          <polygon points={poly([[6.1, 5, 1.3], [8.1, 5, 1.3], [8.1, 5, 4], [6.1, 5, 4]])} fill={p.page} stroke={INK} strokeWidth="1.1" />
          <g transform={leftFace(...S([6.3, 5, 3.75]))}>
            <rect x="0" y="0" width="22" height="9" rx="2" fill={p.pop} />
            {Array.from({ length: 6 }, (_, i) => (
              <rect key={i} x="0" y={20 + i * 10} width={i === 5 ? 34 : 50 - (i % 2) * 8} height="4" rx="2" fill={shade(p.machine, -0.3)} opacity="0.55">
                <animate attributeName="fill" values={`${shade(p.machine, -0.3)};${p.glow};${shade(p.machine, -0.3)}`} keyTimes="0;0.5;1" dur="3s" begin={`${-3 + i * 0.4}s`} repeatCount="indefinite" />
              </rect>
            ))}
          </g>
        </g>
        <Bubbles p={p} />
        {/* scan plane sweeping up and down */}
        <g filter="url(#ra-glow)">
          <animateTransform attributeName="transform" type="translate" values={`0 0;0 ${-2.9 * U};0 0`} dur="3s" repeatCount="indefinite" {...smooth} />
          <polygon points={poly([[5.2, 3.2, 1.1], [9, 3.2, 1.1], [9, 6.8, 1.1], [5.2, 6.8, 1.1]])} fill={p.glow} opacity="0.18" />
          <polyline points={poly([[5.2, 6.8, 1.1], [9, 6.8, 1.1], [9, 3.2, 1.1]])} fill="none" stroke={p.glow} strokeWidth="2.5" />
        </g>
        {/* front glass faces + rim */}
        <polygon points={poly([[5.1, 6.9, 0.9], [9.1, 6.9, 0.9], [9.1, 6.9, 4.6], [5.1, 6.9, 4.6]])} fill={p.glass} opacity="0.14" stroke={INK} strokeWidth="1.2" />
        <polygon points={poly([[9.1, 3.1, 0.9], [9.1, 6.9, 0.9], [9.1, 6.9, 4.6], [9.1, 3.1, 4.6]])} fill={p.glass} opacity="0.2" stroke={INK} strokeWidth="1.2" />
        <polyline points={poly([[5.4, 6.9, 4.2], [5.4, 6.9, 1.6]])} stroke="#ffffff" strokeWidth="4" opacity="0.35" strokeLinecap="round" />
        <polyline points={poly([[9.1, 3.5, 4.2], [9.1, 3.5, 2.8]])} stroke="#ffffff" strokeWidth="3" opacity="0.3" strokeLinecap="round" />
        <polygon points={poly([[5.1, 3.1, 4.6], [9.1, 3.1, 4.6], [9.1, 6.9, 4.6], [5.1, 6.9, 4.6]])} fill="none" stroke={shade(p.machine, 0.3)} strokeWidth="3" />
        {/* lid with an intake slot */}
        <IsoBox x={4.9} y={2.9} z={4.6} w={4.4} d={4.2} h={0.25} color={shade(p.machine, -0.1)} u={U} ink={ink} />
        <polygon points={poly([[5.6, 4.5, 4.86], [6.8, 4.5, 4.86], [6.8, 5.5, 4.86], [5.6, 5.5, 4.86]])} fill={shade(p.machine, -0.6)} />
        <circle cx={S([8.6, 3.4, 4.9])[0]} cy={S([8.6, 3.4, 4.9])[1]} r="5" fill={p.pop} filter="url(#ra-glow)">
          <animate attributeName="opacity" values="1;1;0.2;0.2;1" keyTimes="0;0.4;0.5;0.9;1" dur="1s" repeatCount="indefinite" />
        </circle>
        {/* base front: sign + EQ meter */}
        <g transform={leftFace(signX, signY)}>
          <rect x="0" y="-26" width="74" height="22" rx="4" fill={shade(p.machine, -0.55)} />
          <text x="8" y="-10" fontFamily="'Unbounded','Sora',system-ui,sans-serif" fontWeight="900" fontSize="12" letterSpacing="1" fill={p.glow} filter="url(#ra-glow)">
            {p.sign}
            <Flicker dur={LOOP} seed={3} low={0.5} />
          </text>
        </g>
        <g transform={leftFace(eqX, eqY)}>
          <rect x="0" y="-26" width="58" height="22" rx="4" fill={shade(p.machine, -0.55)} />
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x={5 + i * 6.4} y="-8" width="3.6" height="4" fill={i > 5 ? p.pop : p.glow}>
              <animate attributeName="height" values={`4;${8 + rand(i) * 10};3;${6 + rand(i + 9) * 12};4`} dur="1s" begin={`-${(i * 0.13).toFixed(2)}s`} repeatCount="indefinite" />
              <animate attributeName="y" values={`-8;${-4 - 8 - rand(i) * 10};-7;${-4 - 6 - rand(i + 9) * 12};-8`} dur="1s" begin={`-${(i * 0.13).toFixed(2)}s`} repeatCount="indefinite" />
            </rect>
          ))}
        </g>

        {/* ── Cable to the phone, packets streaming ── */}
        <path d={cable} fill="none" stroke={shade(p.machine, -0.55)} strokeWidth="5" strokeLinecap="round" />
        <path d={cable} fill="none" stroke={p.glow} strokeWidth="1.5" strokeDasharray="2 10" opacity="0.6" />
        {[0, 0.5].map((b) => (
          <circle key={b} r="4.5" fill={p.glow} filter="url(#ra-glow)">
            <animateMotion dur="1s" begin={`-${b}s`} repeatCount="indefinite" path={cable} />
          </circle>
        ))}

        {/* ── Speaker cabinet ── */}
        <IsoBox x={10.2} y={3} z={0} w={2.2} d={3} h={4.3} color={shade(p.machine, -0.15)} u={U} ink={ink} />
        <IsoBox x={10.1} y={2.9} z={4.3} w={2.4} d={3.2} h={0.18} color={shade(p.machine, -0.4)} u={U} ink={ink} />
        {/* sonar rings leave the woofer in the cabinet's face plane */}
        <g transform={rightFace(woofX, woofY)}>
          {[0, 1, 2].map((k) => (
            <circle key={k} r="30" fill="none" stroke={p.glow} strokeWidth="2.5" opacity="0">
              <animate attributeName="r" values="30;150" dur="1.5s" begin={`-${k * 0.5}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.8;0" dur="1.5s" begin={`-${k * 0.5}s`} repeatCount="indefinite" />
            </circle>
          ))}
          <circle r="34" fill={shade(p.machine, -0.6)} stroke={INK} strokeWidth="1.2" />
          <circle r="25" fill={shade(p.machine, -0.3)}>
            <animate attributeName="r" values="25;28;25" dur="0.5s" repeatCount="indefinite" />
          </circle>
          <circle r="8" fill={p.glow} filter="url(#ra-glow)" />
        </g>
        <g transform={rightFace(tweetX, tweetY)}>
          <circle r="13" fill={shade(p.machine, -0.6)} stroke={INK} strokeWidth="1" />
          <circle r="6" fill={p.page} />
        </g>
        {/* flow pipe from the tank lid to the cabinet */}
        <path d={flowPipe} fill="none" stroke={shade(p.machine, -0.5)} strokeWidth="7" strokeLinecap="round" />
        <path d={flowPipe} fill="none" stroke={p.glow} strokeWidth="2.5" strokeDasharray="6 12" strokeLinecap="round">
          <animate attributeName="stroke-dashoffset" values="36;0" dur="0.5s" repeatCount="indefinite" />
        </path>
        <Kelp at={[13.3, 9.3]} p={p} k={3} />
        {/* status light on top */}
        <circle cx={S([11.3, 3.4, 4.6])[0]} cy={S([11.3, 3.4, 4.6])[1]} r="5" fill={p.glow} filter="url(#ra-glow)">
          <animate attributeName="opacity" values="0.3;1;0.3" dur="0.5s" repeatCount="indefinite" />
        </circle>

        {/* ── Phone (the API client) ── */}
        <IsoBox x={11.2} y={8} z={0} w={1.7} d={0.3} h={2.9} color={shade(p.machine, -0.5)} u={U} ink={ink} />
        <g transform={leftFace(scrX, scrY)}>
          <rect x="0" y={-2.5 * U} width={1.3 * U * 0.866 / C30} height={2.3 * U} rx="5" fill={light ? '#06303F' : '#021B26'} transform={`translate(0 ${-0.1 * U})`} />
          {Array.from({ length: 9 }, (_, i) => {
            const h = 6 + rand(i * 3.3) * 22;
            return (
              <rect key={i} x={6 + i * 4.4} y={-1.5 * U - h / 2} width="2.6" height={h} rx="1.3" fill={i < 4 ? p.glow : shade(p.glow, -0.4)}>
                <animate attributeName="height" values={`${h};${h * 0.4};${h}`} dur="0.5s" begin={`-${(i * 0.07).toFixed(2)}s`} repeatCount="indefinite" />
              </rect>
            );
          })}
          <circle cx={24} cy={-0.62 * U} r="8" fill={p.pop} />
          <path d={`M21,${-0.62 * U - 4} L28,${-0.62 * U} L21,${-0.62 * U + 4} Z`} fill={p.page} />
        </g>

        {/* ── The moment: an MP3 tile pops out in front of the tank ── */}
        <circle cx={tileX} cy={tileY} r="80" fill="url(#ra-flash)" opacity="0">
          <animate attributeName="opacity" values="0;0;1;0.2;0;0;0" keyTimes={momentKeys} dur={`${LOOP}s`} repeatCount="indefinite" />
        </circle>
        <g transform={`translate(${tileX} ${tileY})`}>
          <g>
            <animateTransform attributeName="transform" type="scale" values="0;0;1.25;0.95;1;1;0" keyTimes={momentKeys} dur={`${LOOP}s`} repeatCount="indefinite" />
            <g transform={floorPlane(0, 0)}>
              <rect x="-26" y="-26" width="52" height="52" rx="9" fill={p.pop} stroke={INK} strokeWidth="1.2" />
              <text x="0" y="5" textAnchor="middle" fontFamily="'Unbounded','Sora',system-ui,sans-serif" fontWeight="900" fontSize="14" fill={light ? '#021B26' : '#06303F'}>
                MP3
              </text>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
