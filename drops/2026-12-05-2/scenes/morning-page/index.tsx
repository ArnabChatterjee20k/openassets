import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, toggle } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Morning Page',
  description:
    'Landing-page hero for Recto: an isometric desk at dawn with one big sheet whose lines write themselves under a bobbing pencil, a flickering lamp, a steaming mug, a swaying plant and yesterday’s pages. Once a loop the finished note folds into a paper plane and flies off. Loops seamlessly.',
  tags: ['hero', 'isometric', 'still life', 'desk', 'notes', 'animated svg'],
};

// Every SMIL duration divides this loop (8, 4, 2, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 8 };

export const schema = z.object({
  wallTop: color('Wall top').default('#F8D9C9'),
  wallBottom: color('Wall bottom').default('#F4EFE6'),
  floor: color('Floor').default('#E2D6C2'),
  desk: color('Desk').default('#C98F5E'),
  paper: color('Paper').default('#FBF8F2'),
  ink: color('Ink').default('#1F2A6B'),
  accent: color('Accent (pink)').default('#FF48B0'),
  accent2: color('Overprint (blue)').default('#0078BF'),
  pop: color('Highlighter').default('#FFE800'),
  lamp: color('Lamp light').default('#FFD36B'),
  plane: toggle('Paper plane moment').default(true),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  night: { wallTop: '#141A3A', wallBottom: '#2A2F5C', floor: '#1B1F3D', desk: '#7A5238', lamp: '#FFC24A', accent2: '#3D7DD8' },
  riso: { wallTop: '#FF9ED2', wallBottom: '#F4EFE6', desk: '#F2B8D6', floor: '#EAE2D3', lamp: '#FFE800' },
  mint: { wallTop: '#CFE9DC', wallBottom: '#EEF1E6', floor: '#DCE3CC', desk: '#B98A5E', accent: '#E85D3F', accent2: '#2C7873', pop: '#E9B44C' },
  'ink & gold': { wallTop: '#0D0D0F', wallBottom: '#1C1C20', floor: '#141416', desk: '#3A2E22', paper: '#F3EDE2', ink: '#1C1C20', accent: '#C9A45C', accent2: '#6E6A62', pop: '#E8D9B5', lamp: '#E8C77A' },
};

type P = z.infer<typeof schema>;

const U = 64;
const K = U / 56; // scale for the few hand-placed pixel offsets
const OX = 520;
const OY = 318;
const LOOP = scene.loop;
const DESK_Z = 3.4;
const INK = 'rgba(31,22,40,0.55)';
// Everything isometric is drawn inside <g transform="translate(OX OY)">, so
// S() and the kit's Iso* helpers share one coordinate space.
const S = (p: P3): [number, number] => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const ink = { stroke: INK, strokeWidth: 1.2 };

// The sheet on the desk
const SX0 = 2.2, SX1 = 7.0, SY0 = 1.5, SY1 = 5.9, Z = DESK_Z + 0.02;
const LINES: { y: number; to: number }[] = [
  { y: 2.3, to: 4.6 },
  { y: 2.95, to: 6.3 },
  { y: 3.6, to: 5.9 },
  { y: 4.25, to: 6.2 },
];
const WRITE_Y = 4.9;
const WRITE_FROM = 2.8;
const WRITE_TO = 5.6;
// Writing happens between these fractions of the loop.
const W0 = 0.05, W1 = 0.5;

const spline = (n: number) => Array.from({ length: n }, () => '0.45 0 0.55 1').join(';');

function Legs({ p }: { p: P }) {
  const legs: [number, number][] = [[0.3, 0.3], [9.3, 0.3], [0.3, 6.3], [9.3, 6.3]];
  return (
    <g>
      {legs.map(([x, y], i) => (
        <IsoBox key={i} x={x} y={y} w={0.4} d={0.4} h={DESK_Z} color={shade(p.desk, -0.15)} u={U} ink={ink} />
      ))}
      {/* stretcher between the back legs */}
      <IsoBox x={0.5} y={0.4} z={0.6} w={9} d={0.2} h={0.25} color={shade(p.desk, -0.25)} u={U} ink={ink} />
    </g>
  );
}

function PageStack({ p }: { p: P }) {
  const out: ReactNode[] = [];
  for (let i = 0; i < 5; i++) {
    const dx = (rand(i * 2.3) - 0.5) * 0.25;
    out.push(<IsoBox key={i} x={0.5 + dx} y={0.7 + dx * 0.6} z={DESK_Z + i * 0.08} w={2.2} d={1.7} h={0.08} color={i % 2 ? p.paper : shade(p.paper, -0.04)} u={U} ink={{ stroke: INK, strokeWidth: 0.8 }} />);
  }
  const zt = DESK_Z + 0.4 + 0.01;
  return (
    <g>
      {out}
      {/* lines on the top sheet + a sticky note */}
      {[1.1, 1.45, 1.8].map((y, i) => (
        <polyline key={i} points={poly([[0.8, y, zt], [0.8 + [1.4, 1.1, 1.6][i], y, zt]])} stroke={p.ink} strokeOpacity={0.35} strokeWidth={3} strokeLinecap="round" fill="none" />
      ))}
      <polygon points={poly([[1.7, 1.55, zt + 0.01], [2.6, 1.6, zt + 0.01], [2.55, 2.45, zt + 0.01], [1.65, 2.4, zt + 0.01]])} fill={p.pop} stroke={INK} strokeWidth={0.8} />
    </g>
  );
}

function Sheet({ p }: { p: P }) {
  const ear = 0.7;
  const sheet = poly([[SX0, SY0, Z], [SX1 - ear, SY0, Z], [SX1, SY0 + ear, Z], [SX1, SY1, Z], [SX0, SY1, Z]]);
  const under = poly([[SX0 - 0.25, SY0 + 0.15, Z - 0.01], [SX1 - ear - 0.25, SY0 + 0.15, Z - 0.01], [SX1 - 0.25, SY0 + ear + 0.15, Z - 0.01], [SX1 - 0.25, SY1 + 0.15, Z - 0.01], [SX0 - 0.25, SY1 + 0.15, Z - 0.01]]);
  const len = WRITE_TO - WRITE_FROM;
  const pxLen = len * U * 1.0; // a run along x is exactly U on screen
  return (
    <g>
      {/* soft shadow + misregistered blue under-print */}
      <polygon points={poly([[SX0 + 0.1, SY0 + 0.25, DESK_Z], [SX1 + 0.1, SY0 + 0.25, DESK_Z], [SX1 + 0.1, SY1 + 0.25, DESK_Z], [SX0 + 0.1, SY1 + 0.25, DESK_Z]])} fill="#2A1A10" opacity={0.18} filter="url(#mp-blur)" />
      <polygon points={under} fill={p.accent2} opacity={0.85} style={{ mixBlendMode: 'multiply' }} />
      <polygon points={sheet} fill={p.paper} stroke={INK} strokeWidth={1} />
      <polygon points={poly([[SX1 - ear, SY0, Z], [SX1 - ear, SY0 + ear, Z], [SX1, SY0 + ear, Z]])} fill={shade(p.paper, -0.1)} stroke={INK} strokeWidth={0.8} />
      {/* faint rules */}
      {[2.3, 2.95, 3.6, 4.25, 4.9, 5.55].map((y, i) => (
        <polyline key={i} points={poly([[SX0 + 0.4, y + 0.08, Z], [SX1 - 0.4, y + 0.08, Z]])} stroke={p.accent2} strokeOpacity={0.18} strokeWidth={1.2} fill="none" />
      ))}
      {/* highlighter behind line 2 */}
      <polygon points={poly([[2.6, 2.95 - 0.3, Z], [6.45, 2.95 - 0.3, Z], [6.45, 2.95 + 0.12, Z], [2.6, 2.95 + 0.12, Z]])} fill={p.pop} opacity={0.9} style={{ mixBlendMode: 'multiply' }} />
      {LINES.map((l, i) => (
        <polyline key={i} points={poly([[2.8, l.y, Z], [l.to, l.y, Z]])} stroke={i === 0 ? p.accent : p.ink} strokeWidth={i === 0 ? 7 : 5} strokeLinecap="round" fill="none" />
      ))}
      {/* the line being written right now */}
      <polyline points={poly([[WRITE_FROM, WRITE_Y, Z], [WRITE_TO, WRITE_Y, Z]])} stroke={p.ink} strokeWidth={5} strokeLinecap="round" fill="none" strokeDasharray={`${pxLen} ${pxLen}`}>
        <animate attributeName="stroke-dashoffset" values={`${pxLen};${pxLen};0;0;${pxLen}`} keyTimes={`0;${W0};${W1};0.96;1`} dur={`${LOOP}s`} repeatCount="indefinite" />
      </polyline>
      {/* blinking caret at the end of the last finished line */}
      <polyline points={poly([[6.38, 4.25 - 0.38, Z], [6.38, 4.25 + 0.06, Z]])} stroke={p.accent} strokeWidth={5} strokeLinecap="round">
        <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.5;0.5;1" dur="1s" repeatCount="indefinite" />
      </polyline>
    </g>
  );
}

/** Pencil held at an angle; its tip rides the line being written. */
function Pencil({ p }: { p: P }) {
  const [tx, ty] = S([WRITE_FROM, WRITE_Y, Z]);
  const [ex, ey] = S([WRITE_TO, WRITE_Y, Z]);
  const dx = ex - tx, dy = ey - ty;
  // pencil body in local coords: tip at (0,0), pointing up-right
  const L = 190 * K, R = 9 * K;
  const a = (-62 * Math.PI) / 180;
  const ux = Math.cos(a), uy = Math.sin(a);
  const nx = -uy, ny = ux;
  const at = (s: number, o: number) => `${(ux * s + nx * o).toFixed(1)},${(uy * s + ny * o).toFixed(1)}`;
  const kt = `0;${W0};${W1};0.6;0.96;1`;
  return (
    <g>
      <g>
        <animateTransform attributeName="transform" type="translate" values={`0,0;0,0;${dx},${dy};${dx},${dy - 30};0,-30;0,0`} keyTimes={kt} dur={`${LOOP}s`} repeatCount="indefinite" calcMode="spline" keySplines={spline(5)} />
        <g transform={`translate(${tx} ${ty})`}>
          {/* little scribble wiggle while writing */}
          <g>
            <animateTransform attributeName="transform" type="translate" values="0,0;0,-4;0,0" dur="0.25s" repeatCount="indefinite" />
            <polygon points={[at(0, 0), at(26, -R), at(26, R)].join(' ')} fill="#EBCB9E" stroke={INK} strokeWidth={1} />
            <polygon points={[at(0, 0), at(8, -3), at(8, 3)].join(' ')} fill="#2B2B33" />
            <polygon points={[at(26, -R), at(L - 34, -R), at(L - 34, R), at(26, R)].join(' ')} fill={p.accent2} stroke={INK} strokeWidth={1} />
            <polygon points={[at(26, -R * 0.2), at(L - 34, -R * 0.2), at(L - 34, R * 0.35), at(26, R * 0.35)].join(' ')} fill={shade(p.accent2, 0.25)} />
            <polygon points={[at(L - 34, -R - 0.5), at(L - 18, -R - 0.5), at(L - 18, R + 0.5), at(L - 34, R + 0.5)].join(' ')} fill="#C9CCD3" stroke={INK} strokeWidth={1} />
            <polygon points={[at(L - 18, -R), at(L - 4, -R), at(L, -R * 0.4), at(L, R * 0.4), at(L - 4, R), at(L - 18, R)].join(' ')} fill={p.accent} stroke={INK} strokeWidth={1} />
          </g>
        </g>
      </g>
    </g>
  );
}

function Lamp({ p }: { p: P }) {
  const [bx, by] = S([8.7, 1.1, DESK_Z + 0.25]);
  const elbow: [number, number] = [bx + 30 * K, by - 170 * K];
  const head: [number, number] = [bx - 90 * K, by - 230 * K];
  const [gx, gy] = S([6.0, 3.0, Z]);
  return (
    <g>
      {/* light pooling on the page */}
      <ellipse cx={gx} cy={gy} rx={210} ry={118} fill="url(#mp-pool)">
        <Flicker dur={LOOP} seed={3} low={0.75} />
      </ellipse>
      <polygon points={`${head[0] - 34},${head[1] + 22} ${head[0] + 30},${head[1] + 34} ${gx + 170},${gy + 40} ${gx - 190},${gy - 20}`} fill="url(#mp-cone)" opacity={0.5}>
        <Flicker dur={LOOP} seed={3} low={0.6} />
      </polygon>
      <IsoCylinder x={8.7} y={1.1} z={DESK_Z} r={0.65} h={0.25} color="#2F3554" u={U} ink={ink} />
      <polyline points={`${bx},${by} ${elbow[0]},${elbow[1]} ${head[0]},${head[1]}`} stroke="#2F3554" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx={elbow[0]} cy={elbow[1]} r={7} fill={p.accent} stroke={INK} />
      {/* shade: a tilted cone */}
      <path d={`M${head[0] - 10},${head[1] - 16} L${head[0] + 22},${head[1] - 4} L${head[0] + 34},${head[1] + 34} L${head[0] - 36},${head[1] + 20} Z`} fill={p.accent} stroke={INK} strokeWidth={1.2} />
      <ellipse cx={head[0] - 1} cy={head[1] + 27} rx={36} ry={9} transform={`rotate(10 ${head[0]} ${head[1] + 27})`} fill={p.lamp} filter="url(#mp-glow)">
        <Flicker dur={LOOP} seed={3} low={0.7} />
      </ellipse>
    </g>
  );
}

function Mug({ p, night }: { p: P; night: boolean }) {
  const steam = night ? p.paper : shade(p.wallBottom, -0.3);
  const x = 8.3, y = 5.1;
  const [cx, cy] = S([x, y, DESK_Z + 1.1]);
  const [hx, hy] = S([x + 0.45, y - 0.45, DESK_Z + 0.55]);
  return (
    <g>
      <ellipse cx={S([x + 0.3, y + 0.3, DESK_Z])[0]} cy={S([x + 0.3, y + 0.3, DESK_Z])[1]} rx={44} ry={20} fill="#2A1A10" opacity={0.2} filter="url(#mp-blur)" />
      <ellipse cx={hx + 18} cy={hy} rx={15} ry={20} fill="none" stroke={shade(p.accent2, -0.15)} strokeWidth={8} />
      <IsoCylinder x={x} y={y} z={DESK_Z} r={0.6} h={1.1} color={p.accent2} u={U} ink={ink} />
      <ellipse cx={cx} cy={cy} rx={0.6 * U * 1.12} ry={0.6 * U * 0.62} fill="#6B3E2E" />
      {/* steam */}
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${cx - 14 + i * 14},${cy - 6} c-10,-16 10,-26 0,-42 c-8,-14 8,-22 2,-36`} stroke={steam} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0}>
          <animate attributeName="opacity" values="0;0.85;0" dur="4s" begin={`-${(i * 1.33).toFixed(2)}s`} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values="0,6;0,-22" dur="4s" begin={`-${(i * 1.33).toFixed(2)}s`} repeatCount="indefinite" />
        </path>
      ))}
      {/* heart on the mug, in the left-face plane */}
      <path d="M0,4 C-6,-3 -12,2 0,12 C12,2 6,-3 0,4 Z" transform={`matrix(1,0.5,0,1,${S([x - 0.1, y + 0.6, DESK_Z + 0.55])[0]},${S([x - 0.1, y + 0.6, DESK_Z + 0.55])[1] - 8})`} fill={p.accent} />
    </g>
  );
}

function Plant({ p }: { p: P }) {
  const x = 1.2, y = 5.6;
  const [tx, ty] = S([x, y, DESK_Z + 0.9]);
  const leaves = [
    { a: -60, l: 70, c: '#3E8A5E' },
    { a: -100, l: 92, c: '#2F7A50' },
    { a: -135, l: 74, c: '#4C9C6A' },
    { a: -30, l: 60, c: '#56A876' },
    { a: -165, l: 56, c: '#3E8A5E' },
  ];
  return (
    <g>
      <ellipse cx={S([x + 0.3, y + 0.3, DESK_Z])[0]} cy={S([x + 0.3, y + 0.3, DESK_Z])[1]} rx={40} ry={18} fill="#2A1A10" opacity={0.2} filter="url(#mp-blur)" />
      <g>
        <animateTransform attributeName="transform" type="rotate" values={`-3 ${tx} ${ty};3 ${tx} ${ty};-3 ${tx} ${ty}`} dur="4s" repeatCount="indefinite" calcMode="spline" keySplines={spline(2)} />
        {leaves.map((lf, i) => {
          const r = (lf.a * Math.PI) / 180;
          const ex = tx + Math.cos(r) * lf.l, ey = ty + Math.sin(r) * lf.l;
          const mx = (tx + ex) / 2, my = (ty + ey) / 2;
          const nx = -Math.sin(r) * 16, ny = Math.cos(r) * 16;
          return <path key={i} d={`M${tx},${ty} Q${mx + nx},${my + ny} ${ex},${ey} Q${mx - nx},${my - ny} ${tx},${ty} Z`} fill={lf.c} stroke={INK} strokeWidth={1} />;
        })}
      </g>
      <IsoCylinder x={x} y={y} z={DESK_Z} r={0.5} h={0.9} color={p.accent} u={U} ink={ink} />
    </g>
  );
}

function Bin({ p }: { p: P }) {
  const x = 11.9, y = 3.2;
  const [tx, ty] = S([x, y, 1.7]);
  const balls: [number, number, number][] = [[-14, -6, 15], [10, -10, 13], [0, -20, 12]];
  return (
    <g>
      <ellipse cx={S([x + 0.4, y + 0.4, 0])[0]} cy={S([x + 0.4, y + 0.4, 0])[1]} rx={46} ry={20} fill="#2A1A10" opacity={0.2} filter="url(#mp-blur)" />
      {balls.map(([dx, dy, r], i) => (
        <g key={i}>
          <circle cx={tx + dx} cy={ty + dy} r={r} fill={p.paper} stroke={INK} strokeWidth={1} />
          <path d={`M${tx + dx - r * 0.6},${ty + dy - r * 0.1} l${r * 0.4},${r * 0.3} l${r * 0.3},-${r * 0.5} l${r * 0.4},${r * 0.4}`} stroke={INK} strokeWidth={0.8} fill="none" />
        </g>
      ))}
      <IsoCylinder x={x} y={y} r={0.75} h={1.6} color={shade(p.desk, -0.05)} u={U} ink={ink} />
      {/* rim bands */}
      {[0.4, 1.2].map((z, i) => {
        const [cx, cy] = S([x, y, z]);
        return <path key={i} d={`M${cx - 0.75 * U * 1.2247},${cy} A${0.75 * U * 1.2247},${0.75 * U * 0.7071} 0 0 0 ${cx + 0.75 * U * 1.2247},${cy}`} stroke={p.accent} strokeWidth={4} fill="none" />;
      })}
    </g>
  );
}

function Sparkles({ p, night }: { p: P; night: boolean }) {
  const out: ReactNode[] = [];
  for (let i = 0; i < 26; i++) {
    const dur = [2, 4, 8][i % 3];
    const x = 40 + rand(i * 3.3) * 1120;
    const y = 30 + rand(i * 7.1) * 300;
    out.push(
      <circle key={i} cx={x} cy={y} r={1.5 + rand(i * 1.7) * 2.5} fill={night ? '#FFFFFF' : i % 2 ? p.accent : p.accent2} opacity={0.2}>
        <animate attributeName="opacity" values="0.1;0.75;0.1" dur={`${dur}s`} begin={`-${(rand(i * 5.9) * dur).toFixed(2)}s`} repeatCount="indefinite" />
      </circle>,
    );
  }
  return <g>{out}</g>;
}

export default function MorningPage(p: P) {
  const night = parseInt(p.wallTop.slice(1, 3), 16) < 0x60;
  const [px, py] = S([4.6, 3.6, Z]);
  // The moment: a paper plane lifts off the page and loops out of frame top-left.
  const planePath = `M${px},${py} C${px + 120},${py - 160} ${px - 40},${py - 330} ${px - 240},${py - 300} S${px - 520},${py - 420} ${px - 720},${py - 560}`;
  const pk = '0;0.6;0.86;1';

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="mp-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.wallTop} />
          <stop offset="1" stopColor={p.wallBottom} />
        </linearGradient>
        <radialGradient id="mp-pool">
          <stop offset="0" stopColor={p.lamp} stopOpacity={night ? 0.7 : 0.45} />
          <stop offset="1" stopColor={p.lamp} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="mp-cone" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor={p.lamp} stopOpacity={night ? 0.8 : 0.5} />
          <stop offset="1" stopColor={p.lamp} stopOpacity="0" />
        </linearGradient>
        <pattern id="mp-dots" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="11" cy="11" r="2" fill={p.accent2} opacity={night ? 0.3 : 0.18} />
        </pattern>
        <filter id="mp-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <filter id="mp-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* ── wall: gradient, halftone, a big riso print of two overprinted discs ── */}
      <rect width="1200" height="900" fill="url(#mp-wall)" />
      <rect width="1200" height="300" fill="url(#mp-dots)" />
      <g style={{ mixBlendMode: night ? 'screen' : 'multiply' }}>
        <circle cx="930" cy="150" r="104" fill={p.accent} opacity="0.9">
          <animateTransform attributeName="transform" type="translate" values="0,0;0,-8;0,0" dur="8s" repeatCount="indefinite" calcMode="spline" keySplines={spline(2)} />
        </circle>
        <circle cx="1005" cy="200" r="78" fill={p.accent2} opacity="0.85" />
      </g>
      <Sparkles p={p} night={night} />

      {/* ── floor ── */}
      {/* floor meets the wall just behind the back legs */}
      <rect y="300" width="1200" height="600" fill={p.floor} />
      <rect y="300" width="1200" height="8" fill={shade(p.floor, -0.12)} />
      <rect y="308" width="1200" height="40" fill={shade(p.floor, -0.06)} opacity="0.5" />
      <g transform={`translate(${OX} ${OY})`}>

      {/* ── rug: a striped riso mat under the desk ── */}
      <polygon points={poly([[-0.8, -0.4, 0], [10.4, -0.4, 0], [10.4, 7.2, 0], [-0.8, 7.2, 0]])} fill={p.accent2} opacity={night ? 0.55 : 0.8} stroke={INK} strokeWidth={1} />
      {[0.2, 0.75, 6.05, 6.6].map((y, i) => (
        <polygon key={i} points={poly([[-0.8, y, 0.01], [10.4, y, 0.01], [10.4, y + 0.28, 0.01], [-0.8, y + 0.28, 0.01]])} fill={i % 2 ? p.pop : p.accent} opacity={0.85} />
      ))}
      <ellipse cx={S([5, 3.5, 0])[0]} cy={S([5, 3.5, 0])[1] + 10} rx={420} ry={110} fill="#2A1A10" opacity="0.2" filter="url(#mp-blur)" />

      {/* ── desk ── */}
      <Legs p={p} />
      <IsoBox x={0} y={0} z={DESK_Z - 0.4} w={10} d={7} h={0.4} color={p.desk} u={U} ink={ink} />
      {/* top edge highlight */}
      <polyline points={poly([[0, 7, DESK_Z], [10, 7, DESK_Z], [10, 0, DESK_Z]])} stroke={shade(p.desk, 0.35)} strokeWidth={2} fill="none" />

      {/* ── objects, back to front ── */}
      <Sheet p={p} />
      <PageStack p={p} />
      <Lamp p={p} />
      <Plant p={p} />
      <Mug p={p} night={night} />
      <Pencil p={p} />

      {/* ── wastepaper bin with crumpled drafts, right of the desk ── */}
      <Bin p={p} />

      {/* ── the moment: paper plane ── */}
      {p.plane && (
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.6;0.62;0.82;0.86;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <animateMotion path={planePath} keyPoints="0;0;1;1" keyTimes={pk} calcMode="linear" dur={`${LOOP}s`} repeatCount="indefinite" rotate="auto" />
          <g transform="scale(2.3)">
            <polygon points="22,0 -16,-14 -8,0" fill={p.paper} stroke={INK} strokeWidth={1} />
            <polygon points="22,0 -16,12 -8,0" fill={shade(p.paper, -0.12)} stroke={INK} strokeWidth={1} />
            <polygon points="22,0 -10,4 -8,0" fill={shade(p.paper, -0.25)} />
          </g>
        </g>
      )}
      {/* lift-off puff on the page, as the plane leaves */}
      {p.plane && (
        <circle cx={px} cy={py} r="10" fill="none" stroke={p.accent} strokeWidth="4" opacity="0">
          <animate attributeName="r" values="10;10;70;70" keyTimes="0;0.6;0.7;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0;0.9;0;0" keyTimes="0;0.6;0.61;0.7;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </circle>
      )}
      </g>
    </svg>
  );
}
