import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { IsoBox, IsoCylinder, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Prompt to Premiere',
  description:
    'Landing-page hero for an AI animation studio: on a seabed workbench, prompt cards drop into a hopper and ride a conveyor past Script, Storyboard and Voice stations, each worked by one arm of a giant glowing octopus, then come out on a screen playing the finished cartoon. Bubbles rise, kelp sways, light shafts drift; the screen flashes PREMIERE once a loop.',
  tags: ['hero', 'isometric', 'process', 'ai agent', 'animation', 'underwater', 'animated svg'],
};

// Every SMIL duration divides this loop (8, 4, 2, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 8 };

export const schema = z.object({
  sign: text('Belt sign').default('PROMPT → PREMIERE'),
  screenText: text('Screen flash').default('PREMIERE'),
  waterTop: color('Water top').default('#0B4A5E'),
  waterBottom: color('Water bottom').default('#021B26'),
  sand: color('Seabed').default('#2B5E68'),
  machine: color('Machines').default('#0E3F52'),
  trim: color('Trim').default('#E6FFFA'),
  glow: color('Bioluminescence').default('#2EF2C4'),
  octopus: color('Octopus').default('#2C8FBF'),
  pop: color('Pop').default('#FF7A59'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'reef-dusk': { waterTop: '#5B2A4E', waterBottom: '#1E0F24', sand: '#7A4A52', machine: '#45293F', glow: '#FFD27F', octopus: '#FF8E5E', pop: '#2EF2C4' },
  sunlit: { waterTop: '#7FD8E6', waterBottom: '#1C7C99', sand: '#E8D5A8', machine: '#F3F7F6', trim: '#123845', glow: '#FF7A59', octopus: '#FF8A6B', pop: '#1B7FA6' },
  'ink-gold': { waterTop: '#1C1C20', waterBottom: '#0D0D0F', sand: '#3A3833', machine: '#26262B', trim: '#F3EDE2', glow: '#C9A45C', octopus: '#6E6A62', pop: '#E8D9B5' },
  ultraviolet: { waterTop: '#2A0B4A', waterBottom: '#12001F', sand: '#3D1A5C', machine: '#24003D', glow: '#B026FF', octopus: '#FF2E88', pop: '#FFD600' },
};

type P = z.infer<typeof schema>;

const U = 44;
const OX = 590;
const OY = 268;
const LOOP = scene.loop;
const C30 = Math.cos(Math.PI / 6);
const INK = 'rgba(2,12,18,0.6)';
/** World → screen, relative to the world group (which is translated to OX, OY). */
const S = (p: P3): [number, number] => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const ink = { stroke: INK, strokeWidth: 1.2 };
const ease2 = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;

/** A matrix that maps local pixels onto a left face (plane y = const, a runs along +x). */
const leftFace = (o: [number, number]) => `matrix(${C30} 0.5 0 1 ${o[0]} ${o[1]})`;
/** …and onto a right face (plane x = const, a runs along −y so text reads left to right). */
const rightFace = (o: [number, number]) => `matrix(${C30} -0.5 0 1 ${o[0]} ${o[1]})`;

function Bubble({ x, y, r, dur, begin, rise, p }: { x: number; y: number; r: number; dur: number; begin: number; rise: number; p: P }) {
  return (
    <circle cx={x} cy={y} r={r} fill={p.glow} fillOpacity="0.08" stroke={p.trim} strokeOpacity="0.55" strokeWidth="1.2">
      <animate attributeName="cy" values={`${y};${y - rise}`} dur={`${dur}s`} begin={`-${begin}s`} repeatCount="indefinite" />
      <animate attributeName="cx" values={`${x};${x + 6};${x - 4};${x}`} dur={`${dur}s`} begin={`-${begin}s`} repeatCount="indefinite" />
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.8;1" dur={`${dur}s`} begin={`-${begin}s`} repeatCount="indefinite" />
    </circle>
  );
}

function Kelp({ x, y, h, p, k }: { x: number; y: number; h: number; p: P; k: number }) {
  const c = shade(p.waterBottom, 0.18);
  const d = `M${x},${y} C${x - 18},${y - h * 0.3} ${x + 22},${y - h * 0.6} ${x},${y - h}`;
  return (
    <g>
      <animateTransform attributeName="transform" type="rotate" values={`-3 ${x} ${y};3 ${x} ${y};-3 ${x} ${y}`} dur="4s" begin={`-${k}s`} repeatCount="indefinite" {...ease2} />
      <path d={d} stroke={c} strokeWidth="9" fill="none" strokeLinecap="round" />
      {[0.25, 0.45, 0.65, 0.85].map((t, i) => (
        <ellipse key={i} cx={x + (i % 2 ? 12 : -12)} cy={y - h * t} rx="14" ry="5" fill={c} transform={`rotate(${i % 2 ? -30 : 30} ${x + (i % 2 ? 12 : -12)} ${y - h * t})`} />
      ))}
    </g>
  );
}

/** A prompt card riding the belt; its three stamps light as it passes each station. */
function Card({ begin, p }: { begin: number; p: P }) {
  const a = S([1.4, 7.25, 1.06]);
  const b = S([12.1, 7.25, 1.06]);
  const card = pts([[-0.62, -0.45, 0], [0.62, -0.45, 0], [0.62, 0.45, 0], [-0.62, 0.45, 0]], U);
  const line = (y0: number, x1: number) => pts([[-0.45, y0, 0], [x1, y0, 0]], U);
  const stamps = [0.2, 0.5, 0.78];
  const dot = (i: number) => {
    const [dx, dy] = iso([-0.3 + i * 0.3, 0.28, 0], U);
    return { dx, dy };
  };
  return (
    <g>
      <animateMotion path={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} dur="4s" begin={`-${begin}s`} repeatCount="indefinite" />
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.05;0.94;1" dur="4s" begin={`-${begin}s`} repeatCount="indefinite" />
      <polygon points={card} fill={p.trim} stroke={INK} strokeWidth="1" />
      <polyline points={line(-0.22, 0.4)} stroke={shade(p.machine, 0.1)} strokeWidth="2" fill="none" strokeLinecap="round" />
      <polyline points={line(0, 0.15)} stroke={shade(p.machine, 0.1)} strokeWidth="2" fill="none" strokeLinecap="round" />
      {stamps.map((t, i) => {
        const { dx, dy } = dot(i);
        return (
          <ellipse key={i} cx={dx} cy={dy} rx="4" ry="2.4" fill={shade(p.trim, -0.25)}>
            <animate attributeName="fill" values={`${shade(p.trim, -0.25)};${shade(p.trim, -0.25)};${p.glow};${p.glow}`} keyTimes={`0;${t};${t + 0.02};1`} dur="4s" begin={`-${begin}s`} repeatCount="indefinite" />
          </ellipse>
        );
      })}
    </g>
  );
}

export default function PromptToPremiere(p: P) {
  const out: ReactNode[] = [];
  void out;

  // key points
  const head: [number, number] = [-10, -96];
  const script = S([3.1, 4.2, 1.8]);
  const board = S([6.6, 3.6, 3.0]);
  const voice = S([9.9, 4.2, 2.6]);
  const flashKT = '0;0.74;0.75;0.78;0.8;0.86;1';
  const flashV = '0;0;1;0.3;0.9;0;0';

  // the screen: right face of the output box (plane x = 14), y 4.9..8.1, z 1.1..4.1
  const scrO = S([14.01, 8.1, 4.1]);
  const scrW = 3.2 * U * 1; // along the face
  const scrH = 3.0 * U;

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="ptp-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.waterTop} />
          <stop offset="1" stopColor={p.waterBottom} />
        </linearGradient>
        <linearGradient id="ptp-shaft" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.16" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="ptp-glow">
          <stop offset="0" stopColor={p.glow} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ptp-screen" cx="0.5" cy="0.35" r="0.8">
          <stop offset="0" stopColor={shade(p.waterTop, 0.25)} />
          <stop offset="1" stopColor={p.waterBottom} />
        </radialGradient>
        <filter id="ptp-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <filter id="ptp-bloom" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* ── water, light, far life ── */}
      <rect width="1200" height="900" fill="url(#ptp-water)" />
      {[
        [160, 90, 6],
        [420, 140, 3],
        [760, 110, 5],
        [1010, 70, 2],
      ].map(([x, w, k], i) => (
        <polygon key={i} points={`${x},-20 ${x + w},-20 ${x + w * 3.2 + 140},900 ${x + 140},900`} fill="url(#ptp-shaft)">
          <animate attributeName="opacity" values="0.4;1;0.4" dur="8s" begin={`-${k}s`} repeatCount="indefinite" {...ease2} />
        </polygon>
      ))}
      {/* marine snow */}
      {Array.from({ length: 50 }, (_, i) => {
        const x = rand(i * 3.7) * 1200;
        const y = rand(i * 8.3) * 900;
        const dur = [4, 8][i % 2];
        return (
          <circle key={i} cx={x} cy={y} r={0.8 + rand(i * 1.9) * 1.6} fill={p.trim} opacity={0.15 + rand(i) * 0.35}>
            <animate attributeName="cy" values={`${y - 30};${y + 30}`} dur={`${dur}s`} begin={`-${(rand(i * 5) * dur).toFixed(2)}s`} repeatCount="indefinite" />
          </circle>
        );
      })}
      {/* a school of small fish crossing above */}
      <g opacity="0.7">
        <animateMotion dur="8s" repeatCount="indefinite" path="M-120,120 C200,60 600,150 1320,70" />
        {Array.from({ length: 7 }, (_, i) => {
          const fx = (i % 3) * 22 - (i > 3 ? 12 : 0);
          const fy = Math.floor(i / 3) * 14 + (i % 2) * 5;
          return (
            <g key={i} transform={`translate(${fx} ${fy})`}>
              <ellipse rx="8" ry="3.4" fill={shade(p.waterTop, -0.35)} />
              <path d="M-7,0 l-6,-4 l0,8 z" fill={shade(p.waterTop, -0.35)} />
            </g>
          );
        })}
      </g>
      <Kelp x={90} y={900} h={420} p={p} k={0} />
      <Kelp x={150} y={920} h={300} p={p} k={1.5} />
      <Kelp x={1110} y={910} h={460} p={p} k={2.5} />
      <Kelp x={1170} y={900} h={280} p={p} k={0.8} />

      {/* ── the world: everything below is in iso space around (OX, OY) ── */}
      <g transform={`translate(${OX} ${OY})`}>
      {/* ── seabed workbench ── */}
      <ellipse cx={120} cy={560} rx="560" ry="90" fill="#000000" opacity="0.28" filter="url(#ptp-blur)" />
      <IsoBox x={0} y={0} z={-1.3} w={14} d={10} h={1.3} color={shade(p.sand, -0.15)} u={U} ink={ink} top={false} />
      <polygon points={poly([[0, 0, 0], [14, 0, 0], [14, 10, 0], [0, 10, 0]])} fill={p.sand} stroke={INK} strokeWidth="1.2" />
      {/* sand ripples */}
      <g stroke={shade(p.sand, 0.12)} strokeWidth="1.2" fill="none" opacity="0.7">
        {Array.from({ length: 9 }, (_, i) => (
          <polyline key={i} points={poly([[0.4, 0.6 + i * 1.05, 0.01], [3, 0.4 + i * 1.05, 0.01], [6, 0.75 + i * 1.05, 0.01], [9, 0.45 + i * 1.05, 0.01], [13.6, 0.7 + i * 1.05, 0.01]])} />
        ))}
      </g>
      {/* strata on the slab sides */}
      <polyline points={poly([[0, 10, -0.6], [14, 10, -0.6]])} stroke={shade(p.sand, -0.35)} strokeWidth="1.2" fill="none" />
      <polyline points={poly([[14, 0, -0.6], [14, 10, -0.6]])} stroke={shade(p.sand, -0.35)} strokeWidth="1.2" fill="none" />

      {/* ── Ottie, the agent, rising behind the line ── */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -8;0 0" dur="4s" repeatCount="indefinite" {...ease2} />
        <ellipse cx={head[0]} cy={head[1] + 10} rx="200" ry="170" fill="url(#ptp-glow)" opacity="0.55" />
        {/* back arms curling in the water */}
        {[-1, 1].map((s) => (
          <path key={s} d={`M${head[0] + s * 70},${head[1] + 60} C${head[0] + s * 170},${head[1] + 40} ${head[0] + s * 210},${head[1] - 60} ${head[0] + s * 160},${head[1] - 90}`} stroke={shade(p.octopus, -0.25)} strokeWidth="22" fill="none" strokeLinecap="round">
            <animate
              attributeName="d"
              dur="4s"
              begin={s > 0 ? '-2s' : '0s'}
              repeatCount="indefinite"
              {...ease2}
              values={[
                `M${head[0] + s * 70},${head[1] + 60} C${head[0] + s * 170},${head[1] + 40} ${head[0] + s * 210},${head[1] - 60} ${head[0] + s * 160},${head[1] - 90}`,
                `M${head[0] + s * 70},${head[1] + 60} C${head[0] + s * 180},${head[1] + 60} ${head[0] + s * 230},${head[1] - 30} ${head[0] + s * 200},${head[1] - 80}`,
                `M${head[0] + s * 70},${head[1] + 60} C${head[0] + s * 170},${head[1] + 40} ${head[0] + s * 210},${head[1] - 60} ${head[0] + s * 160},${head[1] - 90}`,
              ].join(';')}
            />
          </path>
        ))}
        {/* mantle */}
        <ellipse cx={head[0]} cy={head[1]} rx="92" ry="104" fill={p.octopus} stroke={INK} strokeWidth="1.6" />
        <ellipse cx={head[0] - 30} cy={head[1] - 52} rx="30" ry="18" fill="#ffffff" opacity="0.16" />
        {/* photophores, pulsing in sequence */}
        {[-48, -24, 0, 24, 48].map((dx, i) => (
          <circle key={i} cx={head[0] + dx} cy={head[1] - 40 + Math.abs(dx) * 0.35} r={i === 2 ? 8 : 6} fill={p.glow} filter="url(#ptp-bloom)">
            <animate attributeName="opacity" values="0.45;1;0.45" dur="2s" begin={`-${(2 - i * 0.25).toFixed(2)}s`} repeatCount="indefinite" />
          </circle>
        ))}
        {/* eyes, blinking */}
        {[-1, 1].map((s) => (
          <g key={s}>
            <ellipse cx={head[0] + s * 32} cy={head[1] + 16} rx="20" ry="23" fill="#F2FFFC" stroke={INK} strokeWidth="1.2">
              <animate attributeName="ry" values="23;23;2;23;23" keyTimes="0;0.6;0.63;0.66;1" dur="4s" repeatCount="indefinite" />
            </ellipse>
            <circle cx={head[0] + s * 28} cy={head[1] + 22} r="10" fill="#04202A">
              <animate attributeName="r" values="10;10;0;10;10" keyTimes="0;0.6;0.63;0.66;1" dur="4s" repeatCount="indefinite" />
            </circle>
          </g>
        ))}
      </g>

      {/* ── stations (back row) ── */}
      {/* Script: a typewriter, paper feeding up */}
      <IsoBox x={2} y={3.4} w={2.4} d={1.8} h={1.0} color={p.machine} u={U} ink={ink} />
      <IsoBox x={2.2} y={3.6} z={1} w={2} d={0.9} h={0.45} color={shade(p.machine, 0.15)} u={U} ink={ink} />
      <g>
        <polygon points={poly([[2.5, 3.9, 1.45], [3.9, 3.9, 1.45], [3.9, 3.9, 2.6], [2.5, 3.9, 2.6]])} fill={p.trim} stroke={INK} strokeWidth="1">
          <animate attributeName="points" dur="2s" repeatCount="indefinite" values={[2.1, 2.9, 2.1].map((z) => poly([[2.5, 3.9, 1.45], [3.9, 3.9, 1.45], [3.9, 3.9, z], [2.5, 3.9, z]])).join(';')} {...ease2} />
        </polygon>
        {[1.75, 1.95, 2.15].map((z, i) => (
          <polyline key={i} points={poly([[2.7, 3.9, z], [3.6 - i * 0.2, 3.9, z]])} stroke={shade(p.machine, 0.2)} strokeWidth="1.6" fill="none" />
        ))}
      </g>
      {/* keys */}
      {Array.from({ length: 8 }, (_, i) => {
        const [kx, ky] = S([2.35 + (i % 4) * 0.5, 4.7 + Math.floor(i / 4) * 0.35, 1.02]);
        return (
          <ellipse key={i} cx={kx} cy={ky} rx="5" ry="3" fill={p.trim} opacity="0.85">
            <animate attributeName="cy" values={`${ky};${ky};${ky + 2};${ky}`} keyTimes="0;0.5;0.55;1" dur="1s" begin={`-${(i * 0.37) % 1}s`} repeatCount="indefinite" />
          </ellipse>
        );
      })}

      {/* Storyboard: an easel board whose four panels light in turn */}
      <IsoBox x={5.3} y={3.4} w={3.0} d={0.3} h={0.25} color={shade(p.machine, -0.1)} u={U} ink={ink} />
      <IsoBox x={5.4} y={3.4} w={2.8} d={0.2} h={3.2} color={p.machine} u={U} ink={ink} />
      {[0, 1, 2, 3].map((i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const x0 = 5.6 + col * 1.3;
        const z0 = 0.5 + (1 - row) * 1.4;
        const pp = poly([[x0, 3.61, z0], [x0 + 1.1, 3.61, z0], [x0 + 1.1, 3.61, z0 + 1.15], [x0, 3.61, z0 + 1.15]]);
        const t = i / 4;
        return (
          <g key={i}>
            <polygon points={pp} fill={shade(p.machine, 0.25)} stroke={INK} strokeWidth="1" />
            <polygon points={pp} fill={p.glow} opacity="0.15">
              <animate attributeName="opacity" values={`0.15;0.15;0.85;0.5;0.15`} keyTimes={`0;${t.toFixed(2)};${(t + 0.05).toFixed(2)};${(t + 0.2).toFixed(2)};1`} dur="4s" repeatCount="indefinite" />
            </polygon>
            {/* a tiny doodle in each panel */}
            <circle cx={S([x0 + 0.55, 3.62, z0 + 0.6])[0]} cy={S([x0 + 0.55, 3.62, z0 + 0.6])[1]} r="6" fill="none" stroke={p.trim} strokeWidth="1.6" opacity="0.8" />
          </g>
        );
      })}

      {/* Voice: a studio mic with sound rings */}
      <IsoCylinder x={9.9} y={4.2} r={0.55} h={0.18} color={shade(p.machine, -0.05)} u={U} ink={ink} />
      <IsoCylinder x={9.9} y={4.2} z={0.18} r={0.07} h={1.6} color={shade(p.trim, -0.5)} u={U} ink={ink} />
      <g>
        <rect x={voice[0] - 14} y={voice[1] - 30} width="28" height="44" rx="14" fill={p.trim} stroke={INK} strokeWidth="1.2" />
        <g stroke={shade(p.trim, -0.35)} strokeWidth="1.2">
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={voice[0] - 9} y1={voice[1] - 20 + i * 8} x2={voice[0] + 9} y2={voice[1] - 20 + i * 8} />
          ))}
        </g>
        <circle cx={voice[0] + 16} cy={voice[1] - 28} r="4" fill={p.pop}>
          <animate attributeName="opacity" values="1;0.2;1" dur="1s" repeatCount="indefinite" />
        </circle>
        {[0, 1, 2].map((i) => (
          <ellipse key={i} cx={voice[0]} cy={voice[1] - 8} rx="20" ry="20" fill="none" stroke={p.glow} strokeWidth="2">
            <animate attributeName="rx" values="20;70" dur="2s" begin={`-${(i * 0.66).toFixed(2)}s`} repeatCount="indefinite" />
            <animate attributeName="ry" values="20;70" dur="2s" begin={`-${(i * 0.66).toFixed(2)}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.8;0" dur="2s" begin={`-${(i * 0.66).toFixed(2)}s`} repeatCount="indefinite" />
          </ellipse>
        ))}
      </g>

      {/* ── Ottie's working arms, one to each station ── */}
      {[
        { to: [script[0] + 10, script[1] - 30], k: 0 },
        { to: [board[0] - 10, board[1] - 60], k: 1.3 },
        { to: [voice[0] - 24, voice[1] - 40], k: 2.6 },
      ].map(({ to, k }, i) => {
        const root: [number, number] = [head[0] - 40 + i * 40, head[1] + 86];
        const mid = (dy: number) => `M${root[0]},${root[1]} C${root[0] + (to[0] - root[0]) * 0.2},${root[1] + 80 + dy} ${to[0] - 40 + i * 30},${to[1] - 90 - dy} ${to[0]},${to[1]}`;
        return (
          <g key={i}>
            <path d={mid(0)} stroke={p.octopus} strokeWidth="20" fill="none" strokeLinecap="round">
              <animate attributeName="d" values={`${mid(0)};${mid(26)};${mid(0)}`} dur="2s" begin={`-${k}s`} repeatCount="indefinite" {...ease2} />
            </path>
            <path d={mid(0)} stroke={shade(p.octopus, 0.25)} strokeWidth="5" fill="none" strokeLinecap="round" strokeDasharray="0.1 18" opacity="0.9">
              <animate attributeName="d" values={`${mid(0)};${mid(26)};${mid(0)}`} dur="2s" begin={`-${k}s`} repeatCount="indefinite" {...ease2} />
            </path>
            <circle cx={to[0]} cy={to[1]} r="9" fill={p.octopus} stroke={INK} strokeWidth="1" />
          </g>
        );
      })}

      {/* ── hopper at the start of the line ── */}
      <IsoBox x={0.2} y={6.2} w={1.6} d={2.1} h={1.3} color={p.machine} u={U} ink={ink} />
      <polygon points={poly([[-0.1, 5.9, 2.4], [2.1, 5.9, 2.4], [2.1, 8.6, 2.4], [-0.1, 8.6, 2.4]])} fill={shade(p.machine, -0.35)} stroke={INK} strokeWidth="1.2" />
      <polygon points={poly([[-0.1, 8.6, 2.4], [2.1, 8.6, 2.4], [1.8, 8.3, 1.3], [0.2, 8.3, 1.3]])} fill={shade(p.machine, -0.2)} stroke={INK} strokeWidth="1.2" />
      <polygon points={poly([[2.1, 5.9, 2.4], [2.1, 8.6, 2.4], [1.8, 8.3, 1.3], [1.8, 6.2, 1.3]])} fill={shade(p.machine, -0.05)} stroke={INK} strokeWidth="1.2" />
      {/* hopper mouth: a dark opening with a glowing rim and a little intake label */}
      <polygon points={poly([[0.2, 6.2, 2.41], [1.8, 6.2, 2.41], [1.8, 8.3, 2.41], [0.2, 8.3, 2.41]])} fill={shade(p.waterBottom, -0.3)} stroke={p.glow} strokeWidth="1.6" strokeOpacity="0.8" />
      <g transform={leftFace(S([0.15, 8.6, 1.85]))}>
        <text x="0" y="0" fontFamily="'JetBrains Mono', ui-monospace, monospace" fontSize="11" letterSpacing="2" fill={p.trim} opacity="0.85">
          PROMPTS IN
        </text>
      </g>
      {/* a prompt card dropping in from above */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 -120;0 -120;0 0;0 0" keyTimes="0;0.1;0.4;1" dur="2s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.15;0.38;0.42;1" dur="2s" repeatCount="indefinite" />
        <polygon points={poly([[0.4, 6.8, 2.5], [1.6, 6.8, 2.5], [1.6, 7.7, 2.5], [0.4, 7.7, 2.5]])} fill={p.trim} stroke={INK} strokeWidth="1" />
      </g>

      {/* ── conveyor ── */}
      <IsoBox x={1.8} y={6.5} w={10.2} d={1.5} h={0.9} color={shade(p.machine, -0.1)} u={U} ink={ink} />
      <polygon points={poly([[1.8, 6.6, 1.0], [12, 6.6, 1.0], [12, 7.9, 1.0], [1.8, 7.9, 1.0]])} fill={shade(p.machine, -0.45)} stroke={INK} strokeWidth="1" />
      {/* belt slats, travelling */}
      <g stroke={shade(p.machine, 0.12)} strokeWidth="2">
        {Array.from({ length: 21 }, (_, i) => {
          const x = 1.9 + i * 0.5;
          const [a0, b0] = S([x, 6.65, 1.01]);
          const [a1, b1] = S([x, 7.85, 1.01]);
          const [dx, dy] = iso([0.5, 0, 0], U);
          return (
            <line key={i} x1={a0} y1={b0} x2={a1} y2={b1}>
              <animateTransform attributeName="transform" type="translate" values={`0 0;${dx} ${dy}`} dur="1s" repeatCount="indefinite" />
            </line>
          );
        })}
      </g>
      {/* belt sign on the front face */}
      <g transform={leftFace(S([3.2, 8.0, 0.28]))}>
        <text x="0" y="0" fontFamily="'JetBrains Mono', ui-monospace, monospace" fontSize="15" letterSpacing="4" fill={p.trim} opacity="0.9">
          {p.sign}
        </text>
      </g>
      {/* station lamps along the belt, blinking as cards pass */}
      {[3.5, 6.8, 9.9].map((x, i) => {
        const [lx, ly] = S([x, 6.5, 1.0]);
        return (
          <g key={i}>
            <line x1={lx} y1={ly} x2={lx} y2={ly - 36} stroke={shade(p.trim, -0.4)} strokeWidth="2.5" />
            <circle cx={lx} cy={ly - 40} r="6" fill={p.glow} filter="url(#ptp-bloom)">
              <animate attributeName="opacity" values="0.35;1;0.35" dur="2s" begin={`-${(2 - i * 0.6).toFixed(2)}s`} repeatCount="indefinite" />
            </circle>
          </g>
        );
      })}
      <Card begin={0} p={p} />
      <Card begin={2} p={p} />

      {/* ── output screen ── */}
      <IsoBox x={12} y={4.6} w={2} d={3.8} h={4.6} color={p.machine} u={U} ink={ink} />
      <polygon points={poly([[14.005, 4.8, 0.9], [14.005, 8.2, 0.9], [14.005, 8.2, 4.3], [14.005, 4.8, 4.3]])} fill={shade(p.machine, -0.45)} stroke={INK} strokeWidth="1.2" />
      <g transform={rightFace(scrO)}>
        <rect x="0" y="0" width={scrW} height={scrH} fill="url(#ptp-screen)" />
        {/* the cartoon playing: moon, sea, lighthouse with sweeping beam, bobbing octopus */}
        <circle cx={scrW * 0.8} cy={scrH * 0.22} r="10" fill="#FFF3D6" />
        <polygon points={`${scrW * 0.3},${scrH * 0.42} ${scrW},${scrH * 0.2} ${scrW},${scrH * 0.55}`} fill={p.glow} opacity="0.35">
          <animate attributeName="opacity" values="0.1;0.5;0.1" dur="2s" repeatCount="indefinite" />
        </polygon>
        <rect x={scrW * 0.24} y={scrH * 0.38} width="12" height={scrH * 0.38} fill={p.trim} />
        <rect x={scrW * 0.24} y={scrH * 0.5} width="12" height="7" fill={p.pop} />
        <rect x={scrW * 0.22} y={scrH * 0.34} width="17" height="9" fill={p.glow} />
        <path d={`M0,${scrH * 0.76} Q${scrW * 0.25},${scrH * 0.7} ${scrW * 0.5},${scrH * 0.76} T${scrW},${scrH * 0.76} L${scrW},${scrH} L0,${scrH} Z`} fill={shade(p.waterTop, 0.1)} />
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -8;0 0" dur="1s" repeatCount="indefinite" {...ease2} />
          <ellipse cx={scrW * 0.66} cy={scrH * 0.66} rx="13" ry="12" fill={p.octopus} />
          <circle cx={scrW * 0.66 - 4} cy={scrH * 0.66} r="2.2" fill="#04202A" />
          <circle cx={scrW * 0.66 + 4} cy={scrH * 0.66} r="2.2" fill="#04202A" />
        </g>
        {/* playhead */}
        <rect x="8" y={scrH - 10} width={scrW - 16} height="3" rx="1.5" fill="#ffffff" opacity="0.25" />
        <rect x="8" y={scrH - 10} width="0" height="3" rx="1.5" fill={p.glow}>
          <animate attributeName="width" values={`0;${scrW - 16}`} dur="8s" repeatCount="indefinite" />
        </rect>
        {/* the moment: PREMIERE flash */}
        <rect x="0" y="0" width={scrW} height={scrH} fill={shade(p.glow, 0.55)} opacity="0">
          <animate attributeName="opacity" values={flashV} keyTimes={flashKT} dur={`${LOOP}s`} repeatCount="indefinite" />
        </rect>
        <text x={scrW / 2} y={scrH * 0.55} textAnchor="middle" fontFamily="'DM Serif Display', Georgia, serif" fontSize="30" fill={p.waterBottom} opacity="0">
          {p.screenText}
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.75;0.76;0.86;0.9;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </text>
      </g>
      {/* screen glow onto the sand + REC light on the cabinet */}
      <polygon points={poly([[14, 4.8, 0.02], [14, 8.2, 0.02], [15.6, 8.6, 0.02], [15.6, 4.4, 0.02]])} fill={p.glow} opacity="0.12" filter="url(#ptp-blur)" />
      <circle cx={S([14, 4.95, 4.45])[0]} cy={S([14, 4.95, 4.45])[1]} r="4" fill={p.pop} filter="url(#ptp-bloom)">
        <animate attributeName="opacity" values="1;0.2;1" dur="1s" repeatCount="indefinite" />
      </circle>
      {/* bubble burst from the screen at the moment */}
      {Array.from({ length: 12 }, (_, i) => {
        const [sx, sy] = S([14.2, 6.5, 2.6]);
        const ang = -Math.PI / 2 + (rand(i * 2.7) - 0.5) * 2.2;
        const d = 80 + rand(i * 4.1) * 120;
        return (
          <circle key={i} cx={sx} cy={sy} r={4 + rand(i) * 7} fill={p.glow} fillOpacity="0.15" stroke={p.trim} strokeWidth="1.2" opacity="0">
            <animate attributeName="cx" values={`${sx};${sx};${sx + Math.cos(ang) * d}`} keyTimes="0;0.75;1" dur={`${LOOP}s`} repeatCount="indefinite" />
            <animate attributeName="cy" values={`${sy};${sy};${sy + Math.sin(ang) * d - 60}`} keyTimes="0;0.75;1" dur={`${LOOP}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;0;1;0" keyTimes="0;0.75;0.8;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          </circle>
        );
      })}

      {/* ── foreground: coral, rocks, vents ── */}
      {[
        [1.0, 9.2],
        [5.5, 9.4],
        [11.5, 9.3],
      ].map(([x, y], i) => {
        const [cx, cy] = S([x, y, 0]);
        return (
          <g key={i}>
            <ellipse cx={cx} cy={cy} rx="30" ry="12" fill={shade(p.sand, -0.3)} stroke={INK} strokeWidth="1" />
            {[-14, 0, 14].map((dx, j) => (
              <path key={j} d={`M${cx + dx},${cy - 4} q${dx * 0.4},-20 ${dx * 0.2 + (j - 1) * 6},-${30 + j * 8}`} stroke={i === 1 ? p.pop : shade(p.glow, -0.2)} strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.9">
                <animateTransform attributeName="transform" type="rotate" values={`-4 ${cx} ${cy};4 ${cx} ${cy};-4 ${cx} ${cy}`} dur="4s" begin={`-${i + j * 0.3}s`} repeatCount="indefinite" {...ease2} />
              </path>
            ))}
          </g>
        );
      })}
      {/* bubbles rising from the machines */}
      {[
        [S([3, 4.3, 1.5]), 0],
        [S([12.8, 5.5, 4.6]), 1.3],
        [S([1, 7, 2.5]), 2.1],
        [S([7, 9.5, 0.2]), 0.7],
      ].map(([pt, k], i) =>
        [0, 1, 2].map((j) => <Bubble key={`${i}-${j}`} x={(pt as [number, number])[0] + j * 6 - 6} y={(pt as [number, number])[1]} r={3 + j * 2} dur={4} begin={((k as number) + j * 1.3) % 4} rise={260} p={p} />),
      )}
      </g>
    </svg>
  );
}
