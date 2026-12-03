import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, IsoWindow, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Agent Guest House',
  description:
    'Landing-page hero for Hashmark: your site as a black-and-gold house on a floating platform, linked by light bridges to the pads where AI agent drones hover. Gold .md cards travel out to each agent, the roof dish pings, the visit board ticks, and a new agent docks with a flash. Loops seamlessly.',
  tags: ['hero', 'isometric', 'agents', 'network', 'markdown', 'animated svg'],
};

// Every SMIL dur divides this loop (6, 3, 2, 1.5, 1, 0.5 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  site: text('Site name').default('yoursite.com'),
  visits: text('Visits before the new agent').default('12,034'),
  visitsAfter: text('Visits after').default('12,035'),
  skyTop: color('Sky top').default('#0D0D0F'),
  skyBottom: color('Sky bottom').default('#221D15'),
  platform: color('Platforms').default('#2A2A30'),
  house: color('House').default('#1C1C20'),
  gold: color('Gold').default('#C9A45C'),
  glow: color('Window light').default('#E8D9B5'),
  html: color('HTML blocks').default('#6E6A62'),
  drone: color('Agent drones').default('#F3EDE2'),
  label: color('Labels').default('#F3EDE2'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  dusk: { skyTop: '#2B1B2E', skyBottom: '#B5553F', platform: '#45293F', house: '#2B1B2E', gold: '#FFB36B', glow: '#FFD27F', html: '#8A5A6E' },
  daylight: { skyTop: '#DCE4E8', skyBottom: '#F5F5F0', platform: '#CFCFC9', house: '#1A1A1A', gold: '#E3000F', glow: '#FFF4CC', html: '#9A9A95', drone: '#FFFFFF', label: '#F5F5F0' },
  acid: { skyTop: '#050505', skyBottom: '#14051A', platform: '#1F1F1F', house: '#0B0B0B', gold: '#C6FF00', glow: '#00F0FF', html: '#FF00E5', drone: '#F0FFE0' },
  ultraviolet: { skyTop: '#12001F', skyBottom: '#2A0047', platform: '#2E1048', house: '#1A0030', gold: '#FFD600', glow: '#FF2E88', html: '#7A4FA0', drone: '#FBEFFF', label: '#FBEFFF' },
};

type P = z.infer<typeof schema>;

const U = 40;
const LOOP = scene.loop;
const OX = 600;
const OY = 310;
const C30 = Math.cos(Math.PI / 6);
const INK = 'rgba(0,0,0,0.55)';
const MOMENT = 0.555; // fraction of the loop where the new agent docks
const ease = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;

// World coordinates; the whole world group is translated to (OX, OY).
const S = (p: P3): [number, number] => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);

interface PadDef {
  x: number;
  y: number;
  name: string;
  /** bridge from the main platform edge (a) to the pad edge (b) */
  a: P3;
  b: P3;
  beacon: string;
  late?: boolean;
}

const PADS: PadDef[] = [
  { x: -6.5, y: 1, name: 'GPTBot', a: [0, 2.5, 0], b: [-3.5, 2.5, 0], beacon: '#7CF2C8' },
  { x: 1, y: -6.5, name: 'ClaudeBot', a: [2.5, 0, 0], b: [2.5, -3.5, 0], beacon: '#FF9A6B' },
  { x: 1, y: 11.5, name: 'PerplexityBot', a: [2.5, 8, 0], b: [2.5, 11.5, 0], beacon: '#7FB2FF' },
  { x: 11.5, y: 1, name: 'Applebot', a: [8, 2.5, 0], b: [11.5, 2.5, 0], beacon: '#E8D9B5', late: true },
];
const padCenter = (d: PadDef): P3 => [d.x + 1.5, d.y + 1.5, 0];

/** Floating slab with a gold edge inlay and a soft shadow far below. */
function Slab({ x, y, w, d, p }: { x: number; y: number; w: number; d: number; p: P }) {
  const [cx, cy] = S([x + w / 2, y + d / 2, 0]);
  return (
    <g>
      <ellipse cx={cx} cy={cy + 150} rx={w * U * 0.75} ry={d * U * 0.28} fill="#000" opacity="0.35" filter="url(#gh-blur)" />
      <IsoBox x={x} y={y} z={-0.7} w={w} d={d} h={0.7} color={p.platform} u={U} ink={{ stroke: INK }} />
      <polygon points={poly([[x + 0.25, y + 0.25, 0.01], [x + w - 0.25, y + 0.25, 0.01], [x + w - 0.25, y + d - 0.25, 0.01], [x + 0.25, y + d - 0.25, 0.01]])} fill="none" stroke={p.gold} strokeWidth="1.2" opacity="0.55" />
      {/* underside taper */}
      <polygon points={poly([[x, y + d, -0.7], [x + w, y + d, -0.7], [x + w / 2 + 0.4, y + d / 2 + 0.4, -2.2]])} fill={shade(p.platform, -0.5)} stroke={INK} strokeWidth="1" />
      <polygon points={poly([[x + w, y, -0.7], [x + w, y + d, -0.7], [x + w / 2 + 0.4, y + d / 2 + 0.4, -2.2]])} fill={shade(p.platform, -0.35)} stroke={INK} strokeWidth="1" />
    </g>
  );
}

/** A light bridge in the ground plane, with a pulse running along it. */
function Bridge({ d, p, i }: { d: PadDef; p: P; i: number }) {
  const [ax, ay] = S([d.a[0], d.a[1], 0.03]);
  const [bx, by] = S([d.b[0], d.b[1], 0.03]);
  const late = d.late;
  return (
    <g opacity={late ? 0 : 1}>
      {late && <animate attributeName="opacity" values="0;0;1;1;0" keyTimes={`0;${MOMENT - 0.02};${MOMENT};0.9;0.96`} dur={`${LOOP}s`} repeatCount="indefinite" />}
      <line x1={ax} y1={ay} x2={bx} y2={by} stroke={p.gold} strokeWidth="9" opacity="0.14" strokeLinecap="round" />
      <line x1={ax} y1={ay} x2={bx} y2={by} stroke={p.gold} strokeWidth="1.6" strokeDasharray="5 7" opacity="0.85">
        <animate attributeName="stroke-dashoffset" values="24;0" dur="1s" begin={`-${i * 0.25}s`} repeatCount="indefinite" />
      </line>
    </g>
  );
}

/** Gold .md card that travels from the house along a bridge and up into the drone. */
function Card({ d, p, i }: { d: PadDef; p: P; i: number }) {
  const [hx, hy] = S([d.a[0], d.a[1], 0.08]);
  const [bx, by] = S([d.b[0], d.b[1], 0.08]);
  const c = padCenter(d);
  const [px, py] = S([c[0], c[1], 0.08]);
  const [ux, uy] = S([c[0], c[1], 2.2]);
  const shape = poly([[-0.45, -0.32, 0], [0.45, -0.32, 0], [0.45, 0.32, 0], [-0.45, 0.32, 0]]);
  const begin = d.late ? `${(MOMENT * LOOP + 0.2).toFixed(2)}s` : `-${(i * 0.9).toFixed(2)}s`;
  const vis = d.late ? '0;0;1;1;0' : '0;1;1;0';
  const vkt = d.late ? '0;0.05;0.1;0.85;1' : '0;0.08;0.8;1';
  return (
    <g opacity="0">
      <animateMotion dur="3s" begin={begin} repeatCount="indefinite" path={`M${hx},${hy} L${bx},${by} L${px},${py} L${ux},${uy}`} keyPoints="0;0.62;1" keyTimes="0;0.7;1" calcMode="linear" />
      <animate attributeName="opacity" values={vis} keyTimes={vkt} dur="3s" begin={begin} repeatCount="indefinite" />
      <polygon points={shape} fill={p.gold} stroke={shade(p.gold, -0.5)} strokeWidth="1" />
      <text x="0" y="3.5" textAnchor="middle" fontFamily={FONTS.spacemono} fontWeight="700" fontSize="10" fill={shade(p.gold, -0.7)} transform={`matrix(${C30}, 0.5, ${-C30}, 0.5, 0, 0)`}>
        .md
      </text>
    </g>
  );
}

/** Agent drone hovering over its pad: body, spinning rotors, beacon, a downlight and a name chip. */
function Drone({ d, p, i }: { d: PadDef; p: P; i: number }) {
  const c = padCenter(d);
  const [x, y] = S([c[0], c[1], 2.4]);
  const [gx, gy] = S([c[0], c[1], 0.02]);
  const rotor = (dx: number, k: number) => (
    <ellipse key={k} cx={x + dx} cy={y - 13} rx="15" ry="3.5" fill={p.drone} opacity="0.5">
      <animate attributeName="rx" values="15;4;15" dur="0.5s" begin={`-${(k * 0.12 + i * 0.07).toFixed(2)}s`} repeatCount="indefinite" />
    </ellipse>
  );
  const body = (
    <g>
      {/* downlight onto the pad */}
      <polygon points={`${x - 9},${y + 8} ${x + 9},${y + 8} ${gx + 30},${gy} ${gx - 30},${gy}`} fill="url(#gh-cone)" opacity="0.55">
        <animate attributeName="opacity" values="0.35;0.65;0.35" dur="2s" begin={`-${i * 0.5}s`} repeatCount="indefinite" />
      </polygon>
      <line x1={x - 22} y1={y - 10} x2={x + 22} y2={y - 10} stroke={shade(p.drone, -0.5)} strokeWidth="2.5" />
      {rotor(-22, 0)}
      {rotor(22, 1)}
      <ellipse cx={x} cy={y} rx="20" ry="12" fill={p.drone} stroke={INK} strokeWidth="1.2" />
      <ellipse cx={x - 5} cy={y - 4} rx="8" ry="3.5" fill="#FFFFFF" opacity="0.6" />
      <rect x={x - 11} y={y - 1} width="22" height="6" rx="3" fill={shade(p.house, -0.2)} />
      <circle cx={x - 5} cy={y + 2} r="1.8" fill={d.beacon}>
        <animate attributeName="opacity" values="1;0.2;1" dur="1.5s" begin={`-${i * 0.4}s`} repeatCount="indefinite" />
      </circle>
      <circle cx={x + 5} cy={y + 2} r="1.8" fill={d.beacon}>
        <animate attributeName="opacity" values="1;0.2;1" dur="1.5s" begin={`-${i * 0.4 + 0.2}s`} repeatCount="indefinite" />
      </circle>
      <circle cx={x} cy={y + 13} r="3" fill={d.beacon} filter="url(#gh-glow)">
        <animate attributeName="opacity" values="1;1;0.2;1" keyTimes="0;0.6;0.7;1" dur="1s" begin={`-${i * 0.3}s`} repeatCount="indefinite" />
      </circle>
      {/* name chip */}
      <g>
        <rect x={x - d.name.length * 4.2 - 14} y={y - 56} width={d.name.length * 8.4 + 28} height="24" rx="12" fill={shade(p.house, -0.1)} stroke={p.gold} strokeOpacity="0.6" />
        <circle cx={x - d.name.length * 4.2 - 4} cy={y - 44} r="3" fill={d.beacon} />
        <text x={x + 5} y={y - 39.5} textAnchor="middle" fontFamily={FONTS.spacemono} fontSize="13" fill={p.label}>
          {d.name}
        </text>
      </g>
    </g>
  );
  if (d.late) {
    // The moment: flies in from the sky, docks on the beat with a flash, leaves before the loop restarts.
    return (
      <g opacity="0">
        <animate attributeName="opacity" values="0;0;1;1;1;0" keyTimes={`0;0.38;0.42;0.88;0.97;1`} dur={`${LOOP}s`} repeatCount="indefinite" />
        <animateTransform
          attributeName="transform"
          type="translate"
          values="240 -420;240 -420;0 0;0 0;220 -380;220 -380"
          keyTimes={`0;0.38;${MOMENT};0.86;0.99;1`}
          calcMode="spline"
          keySplines="0 0 1 1;0.2 0.8 0.3 1;0 0 1 1;0.6 0 0.9 0.4;0 0 1 1"
          dur={`${LOOP}s`}
          repeatCount="indefinite"
        />
        {body}
      </g>
    );
  }
  return (
    <g>
      <animateTransform attributeName="transform" type="translate" values="0 0;0 -7;0 0" dur="3s" begin={`-${i * 1.1}s`} repeatCount="indefinite" {...ease} />
      {body}
    </g>
  );
}

function Pad({ d, p }: { d: PadDef; p: P }) {
  const c = padCenter(d);
  const [cx, cy] = S([c[0], c[1], 0.02]);
  return (
    <g>
      <Slab x={d.x} y={d.y} w={3} d={3} p={p} />
      {/* landing ring */}
      <ellipse cx={cx} cy={cy} rx={1.0 * U * 1.22} ry={1.0 * U * 0.7} fill="none" stroke={p.gold} strokeWidth="1.5" opacity="0.7" />
      <ellipse cx={cx} cy={cy} rx={0.55 * U * 1.22} ry={0.55 * U * 0.7} fill={d.beacon} opacity="0.18" />
    </g>
  );
}

function Stars() {
  const out: ReactNode[] = [];
  for (let i = 0; i < 60; i++) {
    const dur = [2, 3, 6][i % 3];
    out.push(
      <circle key={i} cx={rand(i * 3.1) * 1200} cy={rand(i * 7.7) * 520} r={0.6 + rand(i * 1.3) * 1.4} fill={i % 5 === 0 ? '#E8D9B5' : '#FFFFFF'}>
        <animate attributeName="opacity" values="0.15;0.9;0.15" dur={`${dur}s`} begin={`-${(rand(i * 5.9) * dur).toFixed(2)}s`} repeatCount="indefinite" />
      </circle>,
    );
  }
  return <g>{out}</g>;
}

export default function AgentGuestHouse(p: P) {
  const dark = !/^#[c-fC-F]/.test(p.skyBottom) || /^#[0-7]/.test(p.skyTop);
  const lit = p.glow;
  const late = PADS[3];
  const [lx, ly] = S([late.x + 1.5, late.y + 1.5, 0.02]);
  const [dishX, dishY] = S([4.25, 3.5, 4.35]);
  const signAt = S([2.2, 5.5, 2.15]);
  const boardAt = S([0.5, 6.57, 1.05]);

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="gh-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id="gh-halo">
          <stop offset="0" stopColor={p.gold} stopOpacity="0.32" />
          <stop offset="1" stopColor={p.gold} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="gh-cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lit} stopOpacity="0.7" />
          <stop offset="1" stopColor={lit} stopOpacity="0.05" />
        </linearGradient>
        <filter id="gh-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="gh-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>

      {/* ── Sky ── */}
      <rect width="1200" height="900" fill="url(#gh-sky)" />
      {dark && <Stars />}
      <circle cx="600" cy="430" r="520" fill="url(#gh-halo)">
        <animate attributeName="r" values="500;560;500" dur={`${LOOP}s`} repeatCount="indefinite" {...ease} />
      </circle>
      {/* drifting mist bands */}
      {[0, 1].map((k) => (
        <ellipse key={k} cx={300 + k * 600} cy={760 - k * 520} rx="360" ry="26" fill={p.glow} opacity={dark ? 0.03 : 0.15} filter="url(#gh-blur)">
          <animate attributeName="cx" values={`${300 + k * 600};${360 + k * 600};${300 + k * 600}`} dur={`${LOOP}s`} repeatCount="indefinite" {...ease} />
        </ellipse>
      ))}

      <g transform={`translate(${OX} ${OY})`}>
      {/* ── Back pads (behind the main platform) ── */}
      <Pad d={PADS[0]} p={p} />
      <Pad d={PADS[1]} p={p} />
      <Bridge d={PADS[0]} p={p} i={0} />
      <Bridge d={PADS[1]} p={p} i={1} />

      {/* ── Main platform ── */}
      <Slab x={0} y={0} w={8} d={8} p={p} />
      {/* soft light pooling around the house */}
      <ellipse cx={S([4, 4, 0])[0]} cy={S([4, 4, 0])[1]} rx="190" ry="100" fill={lit} opacity="0.1" filter="url(#gh-blur)" />

      {/* HTML clutter: pewter </> blocks that stay home */}
      {([[0.6, 0.7, 0], [1.5, 0.7, 0], [0.6, 1.6, 0], [1.05, 1.15, 0.75]] as P3[]).map(([x, y, z], k) => {
        const [tx, ty] = S([x + 0.4, y + 0.8, z + 0.35]);
        return (
          <g key={k}>
            <IsoBox x={x} y={y} z={z} w={0.8} d={0.8} h={0.75} color={p.html} u={U} ink={{ stroke: INK }} />
            <text x="0" y="0" textAnchor="middle" fontFamily={FONTS.spacemono} fontSize="10" fontWeight="700" fill={shade(p.html, 0.55)} transform={`translate(${tx} ${ty}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
              {'</>'}
            </text>
          </g>
        );
      })}

      {/* ── The house: your site ── */}
      {/* cast shadow */}
      <polygon points={poly([[2, 5.5, 0.02], [6.5, 5.5, 0.02], [7.3, 7.4, 0.02], [2.8, 7.4, 0.02]])} fill="#000" opacity="0.3" filter="url(#gh-blur)" />
      <IsoBox x={2} y={1.5} w={4.5} d={4} h={2.8} color={p.house} u={U} ink={{ stroke: INK }} />
      {/* gold plinth + cornice */}
      <IsoBox x={1.95} y={1.45} w={4.6} d={4.1} h={0.18} color={shade(p.gold, -0.2)} u={U} top={false} ink={{ stroke: INK }} />
      <IsoBox x={1.85} y={1.35} z={2.8} w={4.8} d={4.3} h={0.22} color={p.gold} u={U} ink={{ stroke: INK }} />
      <IsoBox x={2.3} y={1.8} z={3.02} w={3.9} d={3.4} h={0.5} color={shade(p.house, 0.08)} u={U} ink={{ stroke: INK }} />
      {/* windows on the left face (y = 5.5) and right face (x = 6.5) */}
      {[4.2, 5.4].map((a, k) => (
        <g key={`l${k}`}>
          <IsoWindow face="left" plane={5.5} a={a} z={0.7} w={0.75} h={1.2} fill={shade(p.gold, -0.4)} u={U} />
          <IsoWindow face="left" plane={5.5} a={a + 0.08} z={0.78} w={0.59} h={1.04} fill={lit} u={U} ink={{ strokeWidth: 0 }}>
            <Flicker dur={LOOP} seed={k + 2} low={0.6} />
          </IsoWindow>
        </g>
      ))}
      {[2.1, 3.1, 4.1].map((a, k) => (
        <g key={`r${k}`}>
          <IsoWindow face="right" plane={6.5} a={a} z={0.7} w={0.7} h={1.2} fill={shade(p.gold, -0.4)} u={U} />
          <IsoWindow face="right" plane={6.5} a={a + 0.08} z={0.78} w={0.54} h={1.04} fill={shade(lit, -0.12)} u={U} ink={{ strokeWidth: 0 }}>
            <Flicker dur={LOOP} seed={k + 7} low={0.55} />
          </IsoWindow>
        </g>
      ))}
      {/* door + light spill */}
      <polygon points={poly([[2.6, 5.5, 0.02], [3.6, 5.5, 0.02], [3.9, 7.0, 0.02], [2.4, 7.0, 0.02]])} fill={lit} opacity="0.22" filter="url(#gh-blur)" />
      <IsoWindow face="left" plane={5.5} a={2.6} z={0} w={1} h={1.75} fill={shade(p.gold, -0.35)} u={U} />
      <IsoWindow face="left" plane={5.5} a={2.7} z={0} w={0.8} h={1.6} fill={lit} u={U} ink={{ strokeWidth: 0 }}>
        <animate attributeName="opacity" values="0.7;1;0.7" dur="3s" repeatCount="indefinite" />
      </IsoWindow>
      {/* gold # sign + site name on the left face, between door top and cornice */}
      <g transform={`translate(${signAt[0]} ${signAt[1]}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
        <text x="0" y="0" fontFamily={FONTS.climate} fontSize="26" fill={p.gold} filter="url(#gh-glow)">
          #
          <animate attributeName="opacity" values="1;1;0.4;1;0.5;1;1" keyTimes="0;0.7;0.71;0.73;0.74;0.76;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </text>
        <text x="30" y="-3" fontFamily={FONTS.spacemono} fontWeight="700" fontSize="11" letterSpacing="1.5" fill={p.label} opacity="0.9">
          {p.site}
        </text>
      </g>

      {/* roof dish pinging for visitors */}
      <IsoCylinder x={4.25} y={3.5} z={3.52} r={0.1} h={0.75} color={shade(p.house, 0.3)} u={U} ink={{ stroke: INK }} />
      <ellipse cx={dishX} cy={dishY - 4} rx="20" ry="9" fill={p.gold} stroke={INK} strokeWidth="1.2" />
      <circle cx={dishX} cy={dishY - 10} r="3.5" fill={lit} filter="url(#gh-glow)" />
      {[0, 1].map((k) => (
        <ellipse key={k} cx={dishX} cy={dishY - 6} rx="20" ry="10" fill="none" stroke={p.gold} strokeWidth="1.6">
          <animate attributeName="rx" values="20;170" dur="2s" begin={`-${k}s`} repeatCount="indefinite" />
          <animate attributeName="ry" values="10;85" dur="2s" begin={`-${k}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.8;0" dur="2s" begin={`-${k}s`} repeatCount="indefinite" />
        </ellipse>
      ))}

      {/* visit board standing in front-right, in the left-face plane */}
      <IsoBox x={0.3} y={6.45} z={0.35} w={2.0} d={0.12} h={1.2} color={shade(p.house, 0.05)} u={U} ink={{ stroke: INK }} />
      <IsoCylinder x={0.5} y={6.51} r={0.05} h={0.4} color={p.gold} u={U} />
      <IsoCylinder x={2.1} y={6.51} r={0.05} h={0.4} color={p.gold} u={U} />
      <g transform={`translate(${boardAt[0]} ${boardAt[1]}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
        <text x="0" y="-16" fontFamily={FONTS.spacemono} fontSize="7" letterSpacing="1.4" fill={p.gold}>
          AGENT VISITS TODAY
        </text>
        <text x="0" y="2" fontFamily={FONTS.spacemono} fontWeight="700" fontSize="15" fill={p.label}>
          {p.visits}
          <animate attributeName="opacity" values="1;1;0;0" keyTimes={`0;${MOMENT};${MOMENT + 0.001};1`} calcMode="discrete" dur={`${LOOP}s`} repeatCount="indefinite" />
        </text>
        <text x="0" y="2" fontFamily={FONTS.spacemono} fontWeight="700" fontSize="15" fill={p.gold} opacity="0">
          {p.visitsAfter}
          <animate attributeName="opacity" values="0;1;1" keyTimes={`0;${MOMENT};1`} calcMode="discrete" dur={`${LOOP}s`} repeatCount="indefinite" />
        </text>
      </g>

      {/* ── Front bridges and pads ── */}
      <Bridge d={PADS[2]} p={p} i={2} />
      <Bridge d={PADS[3]} p={p} i={3} />
      <Pad d={PADS[2]} p={p} />
      <Pad d={PADS[3]} p={p} />

      {/* cards travelling to each agent */}
      {PADS.slice(0, 3).map((d, i) => (
        <Card key={d.name} d={d} p={p} i={i} />
      ))}

      {/* drones, back to front */}
      <Drone d={PADS[0]} p={p} i={0} />
      <Drone d={PADS[1]} p={p} i={1} />
      <Drone d={PADS[2]} p={p} i={2} />
      <Drone d={PADS[3]} p={p} i={3} />

      {/* ── The moment: new agent docks — flash, ring, +1 ── */}
      <g>
        <circle cx={lx} cy={ly - 40} r="60" fill={p.gold} opacity="0" filter="url(#gh-blur)">
          <animate attributeName="opacity" values="0;0;0.9;0;0" keyTimes={`0;${MOMENT - 0.005};${MOMENT + 0.01};${MOMENT + 0.08};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
        </circle>
        <ellipse cx={lx} cy={ly} rx="30" ry="17" fill="none" stroke={p.gold} strokeWidth="2" opacity="0">
          <animate attributeName="rx" values="30;30;150;150" keyTimes={`0;${MOMENT};${MOMENT + 0.12};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
          <animate attributeName="ry" values="17;17;85;85" keyTimes={`0;${MOMENT};${MOMENT + 0.12};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0;0.9;0;0" keyTimes={`0;${MOMENT - 0.001};${MOMENT};${MOMENT + 0.12};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
        </ellipse>
        <text x={lx + 44} y={ly - 120} fontFamily={FONTS.climate} fontSize="30" fill={p.gold} opacity="0" filter="url(#gh-glow)">
          +1
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${MOMENT};${MOMENT + 0.02};${MOMENT + 0.15};${MOMENT + 0.22};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
          <animate attributeName="y" values={`${ly - 100};${ly - 100};${ly - 140};${ly - 140}`} keyTimes={`0;${MOMENT};${MOMENT + 0.22};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
        </text>
      </g>
      </g>
    </svg>
  );
}
