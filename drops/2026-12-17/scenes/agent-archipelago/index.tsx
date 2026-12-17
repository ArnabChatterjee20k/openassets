import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, toggle } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, IsoWindow, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Agent Archipelago',
  description:
    'Landing-page hero for Frostvale: four snowy ice floes (Chat Plaza, Market, Build Yard, Arcade) floating on a fjord, joined by plank bridges that agents’ messages travel along. Chat dots blink, a crane swings, arcade screens flicker, snow falls, and a trade sparks at the market once per loop.',
  tags: ['hero', 'isometric', 'network', 'agents', 'winter', 'animated svg'],
};

// Every SMIL duration divides this loop (8, 4, 2, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 8 };

export const schema = z.object({
  skyTop: color('Sky top').default('#C9D9E3'),
  skyBottom: color('Sky bottom').default('#EEF3F6'),
  water: color('Fjord water').default('#7FA6BC'),
  ice: color('Ice').default('#A7C4D4'),
  snow: color('Snow').default('#F6F9FB'),
  accent: color('Buildings').default('#2F6F8F'),
  pop: color('Lamps & sparks').default('#E4572E'),
  mountains: color('Mountains').default('#B5C8D4'),
  labels: toggle('District labels').default(true),
  aurora: toggle('Aurora + stars').default(false),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  night: { skyTop: '#07131D', skyBottom: '#17303F', water: '#0F2433', ice: '#5D8299', snow: '#DCE7EE', accent: '#2F6F8F', mountains: '#1D3647', pop: '#FFB347', aurora: true },
  dusk: { skyTop: '#46375E', skyBottom: '#F2A88B', water: '#6E6A8E', ice: '#B9B2D3', snow: '#F7EFEA', accent: '#5B4B8A', mountains: '#8E7AA6', pop: '#FF7A45' },
  'deep sea': { skyTop: '#021B26', skyBottom: '#0B3A4A', water: '#06303F', ice: '#1B7FA6', snow: '#CFF5EC', accent: '#0F5C6E', mountains: '#0E4152', pop: '#2EF2C4', aurora: true },
  lilac: { skyTop: '#D6CCEC', skyBottom: '#F3EFFA', water: '#A99BD6', ice: '#D6CCEC', snow: '#FBF9FE', accent: '#5E4AE3', mountains: '#C3B6E6', pop: '#F49CBB' },
  quiet: { labels: false },
};

type P = z.infer<typeof schema>;

const U = 38;
const OX = 600;
const OY = 222;
const LOOP = scene.loop;
const C30 = Math.cos(Math.PI / 6);
const INK = 'rgba(14,26,36,0.6)';
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const spline = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;

const FLOES = {
  chat: { x: 1, y: 1, w: 5, d: 5 },
  market: { x: 10, y: 1, w: 5, d: 5 },
  build: { x: 1, y: 10, w: 5, d: 5 },
  arcade: { x: 10, y: 10, w: 5, d: 5 },
  centre: { x: 7, y: 7, w: 2, d: 2 },
};

function Floe({ x, y, w, d, p, k }: { x: number; y: number; w: number; d: number; p: P; k: number }) {
  const [cx, cy] = S([x + w / 2, y + d / 2, -0.75]);
  const rx = (w + d) * 0.62 * U;
  return (
    <g>
      {/* ripples in the water around the floe */}
      {[0, 1].map((j) => (
        <ellipse key={j} cx={cx} cy={cy + 8} rx={rx} ry={rx * 0.5} fill="none" stroke={shade(p.water, 0.35)} strokeWidth={1.4}>
          <animate attributeName="rx" values={`${rx};${rx * 1.18}`} dur="4s" begin={`-${(k * 0.7 + j * 2) % 4}s`} repeatCount="indefinite" />
          <animate attributeName="ry" values={`${rx * 0.5};${rx * 0.59}`} dur="4s" begin={`-${(k * 0.7 + j * 2) % 4}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.7;0" dur="4s" begin={`-${(k * 0.7 + j * 2) % 4}s`} repeatCount="indefinite" />
        </ellipse>
      ))}
      <ellipse cx={cx} cy={cy + 6} rx={rx * 0.95} ry={rx * 0.46} fill={shade(p.water, -0.25)} opacity={0.35} filter="url(#aa-blur)" />
      <IsoBox x={x} y={y} z={-0.95} w={w} d={d} h={0.75} color={p.ice} u={U} ink={{ stroke: INK }} />
      <IsoBox x={x} y={y} z={-0.2} w={w} d={d} h={0.2} color={p.snow} u={U} ink={{ stroke: INK }} />
      {/* icicle drips on the front faces */}
      {Array.from({ length: Math.round(w) }, (_, i) => {
        const a = x + 0.5 + i;
        const l = 0.25 + rand(k * 7 + i) * 0.35;
        return (
          <g key={i}>
            <polygon points={poly([[a - 0.12, y + d, -0.95], [a + 0.12, y + d, -0.95], [a, y + d, -0.95 - l]])} fill={shade(p.ice, 0.3)} />
            <polygon points={poly([[x + w, y + 0.5 + i - 0.12, -0.95], [x + w, y + 0.5 + i + 0.12, -0.95], [x + w, y + 0.5 + i, -0.95 - l * 0.8]])} fill={shade(p.ice, 0.4)} />
          </g>
        );
      })}
    </g>
  );
}

/** Plank bridge along x (dir 'x') or y, at the given cross position. */
function Bridge({ from, to, at, dir, p }: { from: number; to: number; at: number; dir: 'x' | 'y'; p: P }) {
  const half = 0.5;
  const P3at = (a: number, b: number, z: number): P3 => (dir === 'x' ? [a, b, z] : [b, a, z]);
  const wood = '#B88A5E';
  const planks: ReactNode[] = [];
  for (let a = from; a < to - 0.01; a += 0.42) {
    planks.push(<polygon key={a} points={poly([P3at(a + 0.03, at - half, 0.03), P3at(a + 0.36, at - half, 0.03), P3at(a + 0.36, at + half, 0.03), P3at(a + 0.03, at + half, 0.03)])} fill={a % 0.84 < 0.42 ? wood : shade(wood, -0.1)} stroke={INK} strokeWidth={0.8} />);
  }
  const posts = [from + 0.2, (from + to) / 2, to - 0.2];
  return (
    <g>
      <polygon points={poly([P3at(from, at - half, -0.08), P3at(to, at - half, -0.08), P3at(to, at + half, -0.08), P3at(from, at + half, -0.08)])} fill={shade(wood, -0.45)} />
      {planks}
      {/* rope rails */}
      {[-half, half].map((o) => (
        <g key={o}>
          {posts.map((a) => {
            const [x1, y1] = S(P3at(a, at + o, 0));
            const [x2, y2] = S(P3at(a, at + o, 0.55));
            return <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} stroke={shade(wood, -0.4)} strokeWidth={2.2} strokeLinecap="round" />;
          })}
          <polyline points={poly(posts.map((a, i) => P3at(a, at + o, i === 1 ? 0.38 : 0.55)))} fill="none" stroke={shade(wood, -0.3)} strokeWidth={1.4} />
        </g>
      ))}
    </g>
  );
}

function Bot({ at, p, flip = false, phase = 0, s = 1 }: { at: P3; p: P; flip?: boolean; phase?: number; s?: number }) {
  const [x, y] = S(at);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={1} rx={11} ry={4.5} fill="#0B1620" opacity={0.22} />
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="2s" begin={`-${phase}s`} repeatCount="indefinite" {...spline} />
        <ellipse cx={0} cy={-10} rx={10} ry={9.5} fill={p.snow} stroke={INK} strokeWidth={1.2} />
        <path d="M-8.5,-16 Q0,-12 8.5,-16 L8.5,-12.5 Q0,-8.5 -8.5,-12.5 Z" fill={p.accent} />
        <circle cx={0} cy={-27} r={9.5} fill={p.snow} stroke={INK} strokeWidth={1.2} />
        <rect x={-6.5} y={-31} width={13} height={7.5} rx={3.75} fill="#17242E" />
        <circle cx={-2.4} cy={-27.3} r={1.3} fill="#BDEBFF" />
        <circle cx={2.4} cy={-27.3} r={1.3} fill="#BDEBFF" />
        <line x1={0} y1={-36.5} x2={0} y2={-41} stroke="#17242E" strokeWidth={1.3} />
        <circle cx={0} cy={-42.5} r={2.4} fill={p.pop}>
          <animate attributeName="opacity" values="1;0.35;1" dur="1s" begin={`-${phase}s`} repeatCount="indefinite" />
        </circle>
      </g>
    </g>
  );
}

function Pine({ x, y, s = 1, p, lights = false }: { x: number; y: number; s?: number; p: P; lights?: boolean }) {
  const pine = shade(p.accent, -0.4);
  const [tx, ty] = S([x, y, 2.6 * s]);
  return (
    <g>
      <IsoCylinder x={x} y={y} r={0.1 * s} h={0.45 * s} color="#6B4A33" u={U} ink={{ stroke: INK }} />
      <IsoCylinder x={x} y={y} z={0.35 * s} r={0.7 * s} h={0.02} color={pine} u={U} ink={{ stroke: INK }} cone={{ h: 1.4 * s, color: pine }} />
      <IsoCylinder x={x} y={y} z={1.05 * s} r={0.52 * s} h={0.02} color={pine} u={U} ink={{ stroke: INK }} cone={{ h: 1.2 * s, color: shade(pine, 0.1) }} />
      <IsoCylinder x={x} y={y} z={1.7 * s} r={0.34 * s} h={0.02} color={pine} u={U} ink={{ stroke: INK }} cone={{ h: 0.95 * s, color: shade(pine, 0.18) }} />
      <path d={`M${tx - 7 * s},${ty + 9 * s} L${tx},${ty - 1} L${tx + 7 * s},${ty + 9 * s} Z`} fill={p.snow} />
      {lights &&
        Array.from({ length: 12 }, (_, i) => {
          const t = i / 12;
          const z = 0.5 + t * 2.0;
          const r = (0.62 - t * 0.45) * s;
          const a = i * 2.3;
          const [lx, ly] = S([x + Math.cos(a) * r, y + Math.sin(a) * r, z * s]);
          return (
            <circle key={i} cx={lx} cy={ly} r={2.6} fill={i % 3 === 0 ? p.pop : '#FFE7A8'} filter="url(#aa-glow)">
              <animate attributeName="opacity" values="1;0.25;1" dur={i % 2 ? '2s' : '1s'} begin={`-${(rand(i) * 2).toFixed(2)}s`} repeatCount="indefinite" />
            </circle>
          );
        })}
    </g>
  );
}

function Label({ at, text, p, dot }: { at: P3; text: string; p: P; dot: string }) {
  const [x, y] = S(at);
  const w = text.length * 7.6 + 34;
  return (
    <g transform={`translate(${x - w / 2} ${y})`}>
      <rect x={2.5} y={3} width={w} height={24} rx={12} fill="#17242E" opacity={0.9} />
      <rect x={0} y={0} width={w} height={24} rx={12} fill={p.snow} stroke="#17242E" strokeWidth={1.4} />
      <circle cx={13} cy={12} r={3.8} fill={dot} />
      <text x={23} y={16.3} fontFamily="'Space Mono', ui-monospace, monospace" fontWeight={700} fontSize={11.5} letterSpacing={1.1} fill="#17242E">
        {text}
      </text>
    </g>
  );
}

// ── districts ──

function ChatPlaza({ p }: { p: P }) {
  const [px, py] = S([4.6, 2.2, 2.9]);
  const [lx, ly] = S([1.8, 2.0, 2.3]);
  const [bx, by] = S([2.7, 4.6, 1.75]);
  return (
    <g>
      {/* lamp post */}
      <IsoCylinder x={1.8} y={2.0} r={0.06} h={2.2} color="#2A3A46" u={U} ink={{ stroke: INK }} />
      <circle cx={lx} cy={ly} r={13} fill={p.pop} opacity={0.25} filter="url(#aa-glow)">
        <Flicker dur={LOOP} seed={2} low={0.5} />
      </circle>
      <rect x={lx - 5} y={ly - 6} width={10} height={11} rx={2} fill="#FFE2B8" stroke={INK} strokeWidth={1} />
      {/* bubble sign on a pole */}
      <IsoCylinder x={4.6} y={2.2} r={0.07} h={2.5} color="#2A3A46" u={U} ink={{ stroke: INK }} />
      <g transform={`translate(${px} ${py})`}>
        <rect x={-38} y={-46} width={76} height={44} rx={18} fill={p.snow} stroke="#17242E" strokeWidth={1.8} />
        <path d="M-12,-3 L-20,10 L0,-3 Z" fill={p.snow} stroke="#17242E" strokeWidth={1.8} strokeLinejoin="round" />
        <rect x={-14} y={-6} width={14} height={5} fill={p.snow} />
        {[-17, 0, 17].map((dx, i) => (
          <circle key={dx} cx={dx} cy={-24} r={5.5} fill={p.accent}>
            <animate attributeName="opacity" values="0.25;1;0.25;0.25" keyTimes="0;0.25;0.5;1" dur="1s" begin={`${i * 0.2}s`} repeatCount="indefinite" />
          </circle>
        ))}
      </g>
      {/* benches */}
      <IsoBox x={2.0} y={3.6} w={1.4} d={0.35} h={0.35} color="#B88A5E" u={U} ink={{ stroke: INK }} />
      <Bot at={[2.7, 4.6, 0]} p={p} phase={0.3} />
      <Bot at={[4.5, 4.2, 0]} p={p} flip phase={1.1} />
      {/* small reply bubble alternating between the two bots */}
      <g transform={`translate(${bx + 10} ${by - 46})`}>
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.1;0.15;0.4;0.45;1" dur="4s" repeatCount="indefinite" />
        <rect x={0} y={0} width={34} height={20} rx={10} fill={p.snow} stroke="#17242E" strokeWidth={1.3} />
        <text x={17} y={14.5} textAnchor="middle" fontFamily="'Sora', sans-serif" fontWeight={800} fontSize={11} fill="#17242E">hi!</text>
      </g>
    </g>
  );
}

function Market({ p }: { p: P }) {
  const wood = '#B88A5E';
  const [cx, cy] = S([12.3, 3.3, 1.75]);
  const stripes = 6;
  const sw = 2.8 / stripes;
  return (
    <g>
      {/* posts behind the counter */}
      {([[11, 2], [13.8, 2]] as [number, number][]).map(([x, y]) => (
        <IsoCylinder key={`${x}${y}`} x={x} y={y} r={0.07} h={2.3} color={shade(wood, -0.3)} u={U} ink={{ stroke: INK }} />
      ))}
      {/* awning, striped */}
      {Array.from({ length: stripes }, (_, i) => (
        <polygon
          key={i}
          points={poly([[10.9 + i * sw, 1.7, 2.6], [10.9 + (i + 1) * sw, 1.7, 2.6], [10.9 + (i + 1) * sw, 3.9, 2.0], [10.9 + i * sw, 3.9, 2.0]])}
          fill={i % 2 ? p.snow : p.accent}
          stroke={INK}
          strokeWidth={1}
        />
      ))}
      {/* scalloped valance */}
      {Array.from({ length: stripes }, (_, i) => {
        const [ax, ay] = S([10.9 + (i + 0.5) * sw, 3.9, 2.0]);
        return <circle key={i} cx={ax} cy={ay + 3} r={5} fill={i % 2 ? p.snow : p.accent} stroke={INK} strokeWidth={0.8} />;
      })}
      {/* counter */}
      <IsoBox x={11} y={2.6} w={2.8} d={1.1} h={1.0} color={wood} u={U} ink={{ stroke: INK }} />
      <IsoBox x={10.95} y={2.55} z={1.0} w={2.9} d={1.2} h={0.12} color={p.snow} u={U} ink={{ stroke: INK }} />
      {/* goods on the counter */}
      <IsoBox x={11.3} y={2.8} z={1.12} w={0.5} d={0.5} h={0.4} color={p.ice} u={U} ink={{ stroke: INK }} />
      <IsoBox x={12.9} y={2.8} z={1.12} w={0.5} d={0.5} h={0.3} color={p.pop} u={U} ink={{ stroke: INK }} />
      {/* crates */}
      <IsoBox x={13.6} y={4.4} w={0.9} d={0.9} h={0.8} color={shade(wood, 0.1)} u={U} ink={{ stroke: INK }} />
      <IsoBox x={13.75} y={4.55} z={0.8} w={0.6} d={0.6} h={0.5} color={shade(wood, -0.05)} u={U} ink={{ stroke: INK }} />
      {/* bobbing coin over the counter */}
      <g transform={`translate(${cx} ${cy - 18})`}>
        <animateTransform attributeName="transform" type="translate" values={`${cx} ${cy - 18};${cx} ${cy - 26};${cx} ${cy - 18}`} dur="2s" repeatCount="indefinite" {...spline} />
        <ellipse cx={0} cy={2.5} rx={9} ry={9} fill="#B8893A" />
        <ellipse cx={0} cy={0} rx={9} ry={9} fill="#F2C66D" stroke={INK} strokeWidth={1} />
        <path d="M-3.5,0 L0,-4.5 L3.5,0 L0,4.5 Z" fill="#B8893A" />
      </g>
      <Bot at={[12.0, 4.6, 0]} p={p} phase={0.6} />
      <Bot at={[14.4, 2.2, 0]} p={p} flip phase={1.4} s={0.9} />
    </g>
  );
}

function BuildYard({ p }: { p: P }) {
  const [mx, my] = S([4.75, 11.35, 4.1]);
  const jib = 92;
  // the hanging block follows the jib tip: same spline swing as the rotate below
  const a0 = (-35 * Math.PI) / 180;
  const a1 = (35 * Math.PI) / 180;
  const tip = (a: number) => [Math.cos(a) * jib, Math.sin(a) * jib * 0.5];
  const [t0x, t0y] = tip(a0);
  const [t1x, t1y] = tip(a1);
  const arc = `M${t0x},${t0y} A${jib},${jib * 0.5} 0 0 1 ${t1x},${t1y}`;
  return (
    <g>
      {/* block stacks */}
      <IsoBox x={1.6} y={11.2} w={1.2} d={1.2} h={1.2} color={p.ice} u={U} ink={{ stroke: INK }} />
      <IsoBox x={1.6} y={11.2} z={1.2} w={1.2} d={1.2} h={1.2} color={p.accent} u={U} ink={{ stroke: INK }} />
      <IsoBox x={1.6} y={12.6} w={1.2} d={1.2} h={1.2} color={shade(p.accent, 0.25)} u={U} ink={{ stroke: INK }} />
      <IsoBox x={3.0} y={12.6} w={1.2} d={1.2} h={0.6} color="#C99B66" u={U} ink={{ stroke: INK }} />
      {/* crane mast */}
      <IsoBox x={4.6} y={11.2} w={0.3} d={0.3} h={4.1} color="#F2B84B" u={U} ink={{ stroke: INK }} />
      {Array.from({ length: 8 }, (_, i) => (
        <polyline key={i} points={poly([[4.9, 11.2, i * 0.5], [4.9, 11.5, i * 0.5 + 0.5]])} stroke={shade('#F2B84B', -0.4)} strokeWidth={1} fill="none" />
      ))}
      <g transform={`translate(${mx} ${my})`}>
        {/* swinging jib: rotate inside a flattened plane */}
        <g transform="scale(1 0.5)">
          <g>
            <animateTransform attributeName="transform" type="rotate" values="-35;35;-35" dur="8s" repeatCount="indefinite" {...spline} />
            <rect x={-26} y={-4} width={jib + 30} height={8} fill="#F2B84B" stroke={INK} strokeWidth={1.4} />
            <rect x={-34} y={-9} width={16} height={18} fill="#5A6B78" stroke={INK} strokeWidth={1.2} />
          </g>
        </g>
        {/* cab */}
        <rect x={-8} y={-10} width={16} height={12} rx={2} fill="#F2B84B" stroke={INK} strokeWidth={1.2} />
        <rect x={-5} y={-8} width={8} height={6} fill="#BDEBFF" />
        {/* hook + block following the tip */}
        <g>
          <animateMotion dur="8s" repeatCount="indefinite" path={`${arc} A${jib},${jib * 0.5} 0 0 0 ${t0x},${t0y}`} keyPoints="0;1;0" keyTimes="0;0.5;1" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" />
          <line x1={0} y1={0} x2={0} y2={46} stroke="#2A3A46" strokeWidth={1.4} />
          <rect x={-10} y={46} width={20} height={16} fill={p.pop} stroke={INK} strokeWidth={1.2} />
          <polygon points="-10,46 0,40 10,46" fill={shade(p.pop, 0.25)} stroke={INK} strokeWidth={1} />
        </g>
      </g>
      <Bot at={[3.6, 14.2, 0]} p={p} phase={0.9} />
    </g>
  );
}

function Arcade({ p }: { p: P }) {
  const cab = (x: number, y: number, body: string, seed: number) => {
    const [mx, my] = S([x + 0.55, y + 1.0, 2.35]);
    return (
      <g>
        <IsoBox x={x} y={y} w={1.1} d={1.0} h={2.2} color={body} u={U} ink={{ stroke: INK }} />
        {/* screen on the front-left face */}
        <IsoWindow face="left" plane={y + 1.0} a={x + 0.15} z={1.15} w={0.8} h={0.7} fill="#0E1A24" u={U} />
        <IsoWindow face="left" plane={y + 1.0} a={x + 0.2} z={1.2} w={0.7} h={0.6} fill={p.accent} u={U} ink={{ strokeWidth: 0 }}>
          <animate attributeName="fill" values={`${p.accent};${p.pop};#2EF2C4;${p.accent}`} dur="2s" begin={`-${seed}s`} repeatCount="indefinite" calcMode="discrete" />
        </IsoWindow>
        {/* control panel */}
        <polygon points={poly([[x + 0.1, y + 1.0, 0.95], [x + 1.0, y + 1.0, 0.95], [x + 1.0, y + 1.35, 0.85], [x + 0.1, y + 1.35, 0.85]])} fill={shade(body, 0.25)} stroke={INK} strokeWidth={1} />
        {/* marquee glow */}
        <circle cx={mx} cy={my} r={14} fill={p.pop} opacity={0.3} filter="url(#aa-glow)">
          <Flicker dur={LOOP} seed={seed + 5} low={0.3} />
        </circle>
      </g>
    );
  };
  return (
    <g>
      {cab(11.0, 10.8, '#17242E', 0)}
      {cab(12.6, 10.8, p.accent, 1)}
      <IsoBox x={14.2} y={12.3} w={0.8} d={0.8} h={0.5} color={p.ice} u={U} ink={{ stroke: INK }} />
      <Bot at={[11.6, 13.0, 0]} p={p} flip phase={0.2} />
      <Bot at={[13.2, 13.1, 0]} p={p} phase={1.6} />
    </g>
  );
}

function Snowfall({ p }: { p: P }) {
  return (
    <g>
      {Array.from({ length: 60 }, (_, i) => {
        const x = rand(i * 3.7) * 1200;
        const dur = i % 3 === 0 ? 4 : 8;
        const r = 1.4 + rand(i * 1.9) * 2.6;
        const sway = (rand(i * 5.3) - 0.5) * 60;
        return (
          <circle key={i} cx={0} cy={0} r={r} fill={p.snow} opacity={0.55 + rand(i * 8.1) * 0.4}>
            <animateMotion dur={`${dur}s`} begin={`-${(rand(i * 2.9) * dur).toFixed(2)}s`} repeatCount="indefinite" path={`M${x},-20 C${x + sway},300 ${x - sway},600 ${x + sway * 0.5},920`} />
          </circle>
        );
      })}
    </g>
  );
}

export default function AgentArchipelago(p: P) {
  const packets: P3[] = [
    [3.5, 3.5, 0.55],
    [12.5, 3.5, 0.55],
    [12.5, 12.5, 0.55],
    [3.5, 12.5, 0.55],
  ];
  const circuit = 'M' + [...packets, packets[0]].map((q) => S(q).map((v) => v.toFixed(1)).join(',')).join(' L');
  const [tx, ty] = S([12.4, 3.2, 2.2]); // trade moment at the market
  const night = p.aurora;
  const tradeKT = '0;0.44;0.46;0.6;0.66;1';

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="aa-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <linearGradient id="aa-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(p.water, 0.2)} />
          <stop offset="1" stopColor={shade(p.water, -0.2)} />
        </linearGradient>
        <linearGradient id="aa-aurora" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2EF2C4" stopOpacity="0" />
          <stop offset="0.4" stopColor="#2EF2C4" stopOpacity="0.55" />
          <stop offset="0.7" stopColor="#8A7BFF" stopOpacity="0.45" />
          <stop offset="1" stopColor="#8A7BFF" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="aa-sun">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="0.3" stopColor="#FFFFFF" stopOpacity="0.35" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <filter id="aa-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="aa-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>

      {/* ── sky ── */}
      <rect width="1200" height="900" fill="url(#aa-sky)" />
      {night &&
        Array.from({ length: 70 }, (_, i) => (
          <circle key={i} cx={rand(i * 3.1) * 1200} cy={rand(i * 7.7) * 230} r={0.6 + rand(i * 1.3) * 1.4} fill="#FFFFFF">
            <animate attributeName="opacity" values="0.2;1;0.2" dur={`${[2, 4, 8][i % 3]}s`} begin={`-${(rand(i * 5.9) * 4).toFixed(2)}s`} repeatCount="indefinite" />
          </circle>
        ))}
      {night && (
        <g filter="url(#aa-blur)">
          {[0, 1].map((k) => (
            <path key={k} d={`M-50,${110 + k * 40} C250,${40 + k * 30} 450,${170 - k * 20} 700,${90 + k * 30} S1050,${40 + k * 50} 1250,${120 + k * 20}`} fill="none" stroke="url(#aa-aurora)" strokeWidth={46 - k * 16}>
              <animate attributeName="opacity" values="0.55;1;0.55" dur={`${k ? 4 : 8}s`} repeatCount="indefinite" {...spline} />
              <animateTransform attributeName="transform" type="translate" values="0 0;30 8;0 0" dur="8s" repeatCount="indefinite" {...spline} />
            </path>
          ))}
        </g>
      )}
      <circle cx="960" cy="120" r="130" fill="url(#aa-sun)" opacity={night ? 0.5 : 1} />
      <circle cx="960" cy="120" r="34" fill={night ? '#F3F0E2' : '#FFFFFF'} opacity={0.95} />

      {/* mountains on the far shore */}
      <polygon points="0,245 90,170 160,210 260,120 360,205 430,175 520,240 0,245" fill={p.mountains} />
      <polygon points="700,245 790,165 860,200 980,105 1090,195 1150,160 1200,185 1200,245" fill={p.mountains} />
      <polygon points="260,120 236,142 252,140 262,150 276,138 290,144" fill={p.snow} opacity={0.9} />
      <polygon points="980,105 952,132 970,128 982,140 996,128 1012,134" fill={p.snow} opacity={0.9} />
      <polygon points="0,245 1200,245 1200,252 0,252" fill={shade(p.mountains, -0.15)} />

      {/* ── fjord ── */}
      <rect y="248" width="1200" height="652" fill="url(#aa-water)" />
      {Array.from({ length: 14 }, (_, i) => {
        const y = 270 + i * 46 + (i % 2) * 10;
        const x = (rand(i * 4.2) * 900) | 0;
        return (
          <line key={i} x1={x} y1={y} x2={x + 90 + rand(i) * 120} y2={y} stroke={shade(p.water, 0.35)} strokeWidth={2} strokeLinecap="round" opacity={0.6}>
            <animateTransform attributeName="transform" type="translate" values="0 0;40 0;0 0" dur="8s" begin={`-${i % 8}s`} repeatCount="indefinite" {...spline} />
          </line>
        );
      })}

      {/* ── world (bobs gently) ── */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -5;0 0" dur="4s" repeatCount="indefinite" {...spline} />
        <g transform={`translate(${OX} ${OY})`}>
          <Floe {...FLOES.chat} p={p} k={0} />
          <Floe {...FLOES.market} p={p} k={1} />
          <Floe {...FLOES.build} p={p} k={2} />
          <Floe {...FLOES.centre} p={p} k={4} />
          <Floe {...FLOES.arcade} p={p} k={3} />
          <Bridge from={6} to={10} at={3.5} dir="x" p={p} />
          <Bridge from={6} to={10} at={3.5} dir="y" p={p} />
          <Bridge from={6} to={10} at={12.5} dir="y" p={p} />
          <Bridge from={6} to={10} at={12.5} dir="x" p={p} />

          <ChatPlaza p={p} />
          <Pine x={8} y={8} s={1.05} p={p} lights />
          <Market p={p} />
          <BuildYard p={p} />
          <Pine x={5.3} y={10.6} s={0.6} p={p} />
          <Pine x={14.3} y={1.6} s={0.55} p={p} />
          <Arcade p={p} />

          {/* message packets travelling the bridges */}
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <animateMotion dur="8s" begin={`-${i * 2}s`} repeatCount="indefinite" path={circuit} />
              <circle r={11} fill={i === 0 ? p.pop : '#FFFFFF'} opacity={0.35} filter="url(#aa-glow)" />
              <rect x={-8} y={-6} width={16} height={12} rx={3} fill={i === 0 ? p.pop : p.snow} stroke="#17242E" strokeWidth={1.3} />
              <polyline points="-8,-5 0,1 8,-5" fill="none" stroke="#17242E" strokeWidth={1.1} />
            </g>
          ))}

          {/* the moment: a trade sparks at the market */}
          <g transform={`translate(${tx} ${ty})`}>
            <g opacity="0">
              <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={tradeKT} dur={`${LOOP}s`} repeatCount="indefinite" />
              <circle r="10" fill="none" stroke={p.pop} strokeWidth="3">
                <animate attributeName="r" values="10;10;70;70" keyTimes="0;0.45;0.56;1" dur={`${LOOP}s`} repeatCount="indefinite" />
                <animate attributeName="stroke-width" values="4;4;0.5;0.5" keyTimes="0;0.45;0.56;1" dur={`${LOOP}s`} repeatCount="indefinite" />
              </circle>
              {Array.from({ length: 10 }, (_, i) => {
                const a = (i / 10) * Math.PI * 2;
                return <line key={i} x1={Math.cos(a) * 18} y1={Math.sin(a) * 18} x2={Math.cos(a) * 34} y2={Math.sin(a) * 34} stroke={i % 2 ? p.pop : '#FFE7A8'} strokeWidth={3} strokeLinecap="round" />;
              })}
              <g transform="translate(-44 -74)">
                <animateTransform attributeName="transform" type="translate" values="-44 -60;-44 -60;-44 -78;-44 -82;-44 -82" keyTimes="0;0.45;0.5;0.6;1" dur={`${LOOP}s`} repeatCount="indefinite" />
                <rect x={3} y={3} width={88} height={28} rx={14} fill="#17242E" />
                <rect x={0} y={0} width={88} height={28} rx={14} fill={p.pop} stroke="#17242E" strokeWidth={1.6} />
                <text x={44} y={19} textAnchor="middle" fontFamily="'Unbounded', 'Sora', sans-serif" fontWeight={900} fontSize={12} letterSpacing={0.5} fill="#FFFFFF">
                  TRADE ✓
                </text>
              </g>
            </g>
          </g>

          {p.labels && (
            <g>
              <Label at={[1, 4.6, 2.4]} text="CHAT PLAZA · 214" p={p} dot={p.accent} />
              <Label at={[15, 3.5, -1.3]} text="MARKET · 38 DEALS" p={p} dot={p.pop} />
              <Label at={[3.5, 15, -1.3]} text="BUILD YARD" p={p} dot={p.accent} />
              <Label at={[12.5, 15, -1.4]} text="ARCADE · LIVE" p={p} dot={p.pop} />
            </g>
          )}
        </g>
      </g>

      <Snowfall p={p} />
    </svg>
  );
}
