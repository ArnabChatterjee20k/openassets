import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoGrid, IsoWindow, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Ticket to PR Line',
  description:
    'Millrun landing hero: an isometric software factory floor. Tickets drop into a hopper, ride a green belt past a Spec arm, a Build press and a Test scanner, and roll out as orange crates; cogs turn, gauges twitch, the status board counts merges, and once a loop the scanner flashes green and a "✓ merged" tag pops.',
  tags: ['hero', 'isometric', 'factory', 'pipeline', 'animated svg', 'process'],
};

// Every SMIL duration divides this loop (6, 3, 1.5 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  board: text('Status board title').default('LINE 1 · MILLRUN'),
  tag: text('Moment tag').default('✓ merged'),
  skyTop: color('Background top').default('#FFF8E1'),
  skyBottom: color('Background bottom').default('#FFE9A8'),
  rays: color('Sunburst').default('#FFDF7E'),
  floor: color('Floor').default('#F3E3B8'),
  walls: color('Walls + machines').default('#FFF3D6'),
  belt: color('Belt').default('#2BB24C'),
  crate: color('Crates').default('#FF7A00'),
  glow: color('Lamps + screens').default('#FFD23F'),
  pop: color('Pop').default('#FF3D7F'),
  ink: color('Ink').default('#1C2B1A'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  dusk: { skyTop: '#2B1B2E', skyBottom: '#FF8E5E', rays: '#FFB27F', floor: '#C9A48A', walls: '#FFE9D6', crate: '#FF5E3A', glow: '#FFD27F', pop: '#E5487A', ink: '#2B1B2E' },
  'night-shift': { skyTop: '#0A140F', skyBottom: '#18291F', rays: '#24402E', floor: '#3A5242', walls: '#DCE8CF', belt: '#B5E550', crate: '#FF9F43', glow: '#FFE08A', pop: '#FF3D7F', ink: '#0B1510' },
  bauhaus: { skyTop: '#F2EBDD', skyBottom: '#E4D9C4', rays: '#EADFC6', floor: '#D9CDB4', walls: '#FBF7EE', belt: '#1D4E9E', crate: '#D9381E', glow: '#F2B90F', pop: '#F2B90F', ink: '#111111' },
  mint: { skyTop: '#EEF1E6', skyBottom: '#DCE3CC', rays: '#E3EAD2', floor: '#CFD9BA', walls: '#FFFDF5', belt: '#6A8D3A', crate: '#E85D3F', glow: '#C9A227', pop: '#E85D3F', board: 'TEAM SAGE · LINE 2' },
};

type P = z.infer<typeof schema>;

const U = 34;
const LOOP = scene.loop;
const OX = 489;
const OY = 262;
const ZOOM = 1.25; // the whole floor is drawn at U and scaled up to fill the canvas
const C30 = Math.cos(Math.PI / 6);
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const spline = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;

// The line
const BELT_Y0 = 5.5;
const BELT_Y1 = 6.5;
const BELT_Z = 0.8;
const X_START = 1.5;
const X_END = 14.6;
const SPAN = X_END - X_START;
const ITEMS = 4;
const STEP = LOOP / ITEMS; // 1.5 s between items
const X_SPEC = 4.25;
const X_BUILD = 7.5;
const X_TEST = 11;
/** keyTime (0..1 of a 1.5 s cycle) at which some item passes x. */
const passKT = (x: number) => ((((x - X_START) / SPAN) * LOOP) % STEP) / STEP;
const fr = (x: number) => (x - X_START) / SPAN; // fraction of an item's journey
const MOMENT = fr(X_TEST); // the moment: item 0 passes the scanner

const r2 = (n: number) => n.toFixed(3);

/** A text/graphic group laid into a left-facing wall plane (y = const). */
const leftPlane = (p: P3) => {
  const [x, y] = S(p);
  return `translate(${x} ${y}) matrix(${C30}, 0.5, 0, 1, 0, 0)`;
};

function Gear({ r, teeth, fill, ink }: { r: number; teeth: number; fill: string; ink: string }) {
  const d: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const st = (Math.PI * 2) / teeth;
    const P = (rr: number, b: number) => `${(Math.cos(b) * rr).toFixed(1)},${(Math.sin(b) * rr).toFixed(1)}`;
    d.push(`${i ? 'L' : 'M'}${P(r * 0.78, a - st * 0.3)} L${P(r, a - st * 0.18)} L${P(r, a + st * 0.18)} L${P(r * 0.78, a + st * 0.3)}`);
  }
  return (
    <g>
      <path d={d.join(' ') + 'Z'} fill={fill} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
      <circle r={r * 0.28} fill={shade(fill, 0.4)} stroke={ink} strokeWidth="2" />
    </g>
  );
}

/** One item riding the line: a paper ticket that becomes a crate at the Build press. */
function Item({ k, p }: { k: number; p: P }) {
  const [sx, sy] = S([X_START, 6, BELT_Z]);
  const [ex, ey] = S([X_END, 6, BELT_Z]);
  const begin = `-${(k * STEP).toFixed(2)}s`;
  const swap = fr(X_BUILD);
  const ink = { stroke: p.ink, strokeWidth: 1.6 };
  const ticket = poly([[-0.4, -0.32, 0.02], [0.4, -0.32, 0.02], [0.4, 0.32, 0.02], [-0.4, 0.32, 0.02]]);
  return (
    <g>
      <animateMotion dur={`${LOOP}s`} begin={begin} repeatCount="indefinite" path={`M${sx},${sy} L${ex},${ey}`} />
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.04;0.95;1" dur={`${LOOP}s`} begin={begin} repeatCount="indefinite" />
      {/* paper ticket */}
      <g>
        <animate attributeName="opacity" values="1;1;0;0" keyTimes={`0;${r2(swap - 0.01)};${r2(swap + 0.005)};1`} dur={`${LOOP}s`} begin={begin} repeatCount="indefinite" />
        <polygon points={ticket} fill="#FFFDF4" {...ink} strokeLinejoin="round" />
        {[-0.15, 0, 0.15].map((yy, i) => (
          <polyline key={i} points={poly([[-0.28, yy, 0.03], [0.22 - i * 0.1, yy, 0.03]])} stroke={p.ink} strokeWidth="1.4" opacity="0.6" fill="none" />
        ))}
      </g>
      {/* crate */}
      <g opacity="0">
        <animate attributeName="opacity" values="0;0;1;1" keyTimes={`0;${r2(swap - 0.005)};${r2(swap + 0.01)};1`} dur={`${LOOP}s`} begin={begin} repeatCount="indefinite" />
        <IsoBox x={-0.4} y={-0.4} w={0.8} d={0.8} h={0.7} color={p.crate} u={U} ink={ink} />
        <polygon points={poly([[-0.08, -0.4, 0.7], [0.08, -0.4, 0.7], [0.08, 0.4, 0.7], [-0.08, 0.4, 0.7]])} fill={p.walls} stroke={p.ink} strokeWidth="1.2" />
        <polygon points={poly([[-0.08, 0.4, 0], [0.08, 0.4, 0], [0.08, 0.4, 0.7], [-0.08, 0.4, 0.7]])} fill={shade(p.walls, -0.2)} stroke={p.ink} strokeWidth="1.2" />
      </g>
    </g>
  );
}

function Clouds({ p }: { p: P }) {
  const cloud = (x: number, y: number, s: number, k: number) => (
    <g key={k} transform={`translate(${x} ${y}) scale(${s})`}>
      <animateTransform attributeName="transform" type="translate" additive="sum" values="0 0;26 0;0 0" dur={`${LOOP}s`} begin={`-${k * 1.5}s`} repeatCount="indefinite" {...spline} />
      <g fill={shade(p.skyTop, 0.5)} stroke={p.ink} strokeWidth="1.5" strokeOpacity="0.35">
        <ellipse cx="0" cy="10" rx="70" ry="18" />
        <circle cx="-30" cy="0" r="24" />
        <circle cx="6" cy="-10" r="32" />
        <circle cx="40" cy="2" r="22" />
      </g>
    </g>
  );
  return <g opacity="0.85">{[cloud(150, 130, 1, 0), cloud(1010, 90, 0.8, 1), cloud(1080, 640, 0.6, 2)]}</g>;
}

export default function TicketToPrLine(p: P) {
  const INK = p.ink;
  const ink = { stroke: INK, strokeWidth: 1.6 };
  const night = /^#[0-3]/.test(p.skyTop);
  const dur = `${LOOP}s`;
  const kBuild = passKT(X_BUILD);
  const kSpec = passKT(X_SPEC);
  const kTest = passKT(X_TEST);

  // Board counter toggles at the moment
  const boardAt = (p3: P3) => leftPlane(p3);

  const rays: ReactNode[] = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const b = a + (Math.PI * 2) / 48;
    rays.push(<polygon key={i} points={`0,0 ${Math.cos(a) * 900},${Math.sin(a) * 900} ${Math.cos(b) * 900},${Math.sin(b) * 900}`} />);
  }

  const [tagX, tagY] = S([X_TEST, 6, 3.7]);
  const [hopX, hopY] = S([X_START, 6, 3]);

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="tp-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id="tp-rays-mask-g">
          <stop offset="0.1" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="tp-rays-mask">
          <circle cx="600" cy="380" r="640" fill="url(#tp-rays-mask-g)" />
        </mask>
        <radialGradient id="tp-pool">
          <stop offset="0" stopColor={p.glow} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="tp-flash">
          <stop offset="0" stopColor={p.belt} stopOpacity="0.8" />
          <stop offset="1" stopColor={p.belt} stopOpacity="0" />
        </radialGradient>
        <filter id="tp-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <filter id="tp-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* ── Background: warm gradient, turning sunburst, clouds ── */}
      <rect width="1200" height="900" fill="url(#tp-sky)" />
      <g mask="url(#tp-rays-mask)">
        <g transform="translate(600 380)" fill={p.rays} opacity={night ? 0.6 : 0.9}>
          <g>
            <animateTransform attributeName="transform" type="rotate" values="0;15" dur={dur} repeatCount="indefinite" />
            {rays}
          </g>
        </g>
      </g>
      {night &&
        Array.from({ length: 50 }, (_, i) => (
          <circle key={i} cx={rand(i * 3.3) * 1200} cy={rand(i * 5.1) * 380} r={0.7 + rand(i * 1.7) * 1.4} fill="#FFFFFF">
            <animate attributeName="opacity" values="0.2;1;0.2" dur={`${[1.5, 3, 6][i % 3]}s`} begin={`-${(rand(i * 9.1) * 3).toFixed(2)}s`} repeatCount="indefinite" />
          </circle>
        ))}
      <Clouds p={p} />

      {/* platform shadow */}
      <ellipse cx="610" cy="862" rx="520" ry="40" fill={INK} opacity="0.18" filter="url(#tp-blur)" />

      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur={dur} repeatCount="indefinite" {...spline} />
        <g transform={`translate(${OX} ${OY}) scale(${ZOOM})`}>
          {/* ── Platform ── */}
          <IsoBox x={0} y={0} z={-0.7} w={16} d={10} h={0.7} color={shade(p.floor, -0.15)} u={U} ink={ink} />
          <IsoGrid x={0} y={0} w={16} d={10} u={U} color={INK} opacity={0.12} />
          {/* painted safety lanes */}
          {[4.9, 7.3].map((yy) => (
            <polyline key={yy} points={poly([[0.6, yy, 0.01], [15.4, yy, 0.01]])} stroke={p.glow} strokeWidth="4" strokeDasharray="14 10" fill="none" />
          ))}

          {/* ── Back wall with board, pipes, cogs, gauge ── */}
          <IsoBox x={0.4} y={0.4} w={15.2} d={0.6} h={4.4} color={p.walls} u={U} ink={ink} />
          {/* the wall's front face, re-lit so it stays warm instead of the box's dark-side grey */}
          <IsoWindow face="left" plane={1.002} a={0.4} z={0} w={15.2} h={4.4} fill={shade(p.walls, -0.06)} u={U} ink={ink} />
          {/* wainscot band */}
          <IsoWindow face="left" plane={1.005} a={0.4} z={0} w={15.2} h={0.9} fill={shade(p.walls, -0.12)} u={U} ink={ink} />
          {/* status board */}
          <IsoWindow face="left" plane={1.01} a={2.4} z={1.5} w={6.4} h={2.5} fill={INK} u={U} ink={ink} />
          <g transform={boardAt([2.75, 1.02, 3.55])}>
            <text x="0" y="0" fontFamily="'Outfit',system-ui,sans-serif" fontWeight="800" fontSize="15" letterSpacing="2" fill={p.glow}>
              {p.board}
            </text>
          </g>
          <g transform={boardAt([2.75, 1.02, 2.55])}>
            <text x="0" y="0" fontFamily="'Fraunces',Georgia,serif" fontWeight="900" fontSize="38" fill={p.walls}>
              142
              <animate attributeName="opacity" values="1;1;0;0" keyTimes={`0;${r2(MOMENT)};${r2(MOMENT + 0.001)};1`} dur={dur} repeatCount="indefinite" />
            </text>
            <text x="0" y="0" fontFamily="'Fraunces',Georgia,serif" fontWeight="900" fontSize="38" fill={p.belt} opacity="0">
              143
              <animate attributeName="opacity" values="0;0;1;1" keyTimes={`0;${r2(MOMENT)};${r2(MOMENT + 0.001)};1`} dur={dur} repeatCount="indefinite" />
            </text>
            <text x="84" y="-4" fontFamily="'Caveat',cursive" fontWeight="700" fontSize="22" fill={p.walls} opacity="0.85">
              PRs merged today
            </text>
          </g>
          {/* station lamps on the board */}
          {['SPEC', 'BUILD', 'TEST', 'SHIP'].map((s, i) => (
            <g key={s} transform={boardAt([3.0 + i * 1.5, 1.02, 1.85])}>
              <circle cx="0" cy="0" r="6" fill={i === 3 ? p.belt : p.glow} filter="url(#tp-glow)">
                <Flicker dur={LOOP} seed={i + 2} low={0.35} />
              </circle>
              <text x="11" y="5" fontFamily="'Outfit',system-ui,sans-serif" fontWeight="800" fontSize="11" fill={p.walls} opacity="0.8">
                {s}
              </text>
            </g>
          ))}
          {/* pipes along the wall, dropping to the scanner */}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <polyline points={poly([[9.4, 1.08, 3.7], [15.2, 1.08, 3.7]])} stroke={INK} strokeWidth="11" />
            <polyline points={poly([[9.4, 1.08, 3.7], [15.2, 1.08, 3.7]])} stroke={p.crate} strokeWidth="7" />
            <polyline points={poly([[11, 1.08, 3.7], [11, 1.08, 2.9], [11, 4.6, 2.9]])} stroke={INK} strokeWidth="11" />
            <polyline points={poly([[11, 1.08, 3.7], [11, 1.08, 2.9], [11, 4.6, 2.9]])} stroke={p.crate} strokeWidth="7" />
            {[10, 12.5, 14.4].map((x) => (
              <polyline key={x} points={poly([[x, 1.09, 3.55], [x, 1.09, 3.85]])} stroke={INK} strokeWidth="4" />
            ))}
          </g>
          {/* steam puffs from a vent at the pipe end */}
          {[0, 1, 2].map((k) => {
            const [vx, vy] = S([15.2, 1.08, 3.9]);
            return (
              <circle key={k} cx={vx} cy={vy} r="6" fill="#FFFFFF" opacity="0">
                <animate attributeName="cy" values={`${vy};${vy - 70}`} dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
                <animate attributeName="cx" values={`${vx};${vx + 18}`} dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
                <animate attributeName="r" values="5;16" dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.75;0" dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
              </circle>
            );
          })}
          {/* cogs turning in the wall plane */}
          <g transform={leftPlane([12.3, 1.02, 2.0])}>
            <g>
              <animateTransform attributeName="transform" type="rotate" values="0;360" dur="6s" repeatCount="indefinite" />
              <Gear r={30} teeth={8} fill={p.belt} ink={INK} />
            </g>
          </g>
          <g transform={leftPlane([13.95, 1.02, 2.55])}>
            <g>
              <animateTransform attributeName="transform" type="rotate" values="0;-360" dur="3s" repeatCount="indefinite" />
              <Gear r={18} teeth={6} fill={p.glow} ink={INK} />
            </g>
          </g>
          {/* gauge */}
          <g transform={leftPlane([10.0, 1.02, 2.1])}>
            <circle r="17" fill={p.walls} stroke={INK} strokeWidth="2.5" />
            <path d="M -12 4 A 13 13 0 0 1 12 4" fill="none" stroke={p.pop} strokeWidth="3" />
            <line x1="0" y1="0" x2="0" y2="-12" stroke={INK} strokeWidth="2.5" strokeLinecap="round">
              <animateTransform attributeName="transform" type="rotate" values="-50;30;-10;45;-50" dur="1.5s" repeatCount="indefinite" />
            </line>
            <circle r="3" fill={INK} />
          </g>

          {/* ── Stations behind the belt ── */}
          {/* Spec desk + arm */}
          <IsoBox x={3.5} y={3.5} w={1.6} d={1.4} h={1.3} color={p.walls} u={U} ink={ink} />
          <IsoWindow face="left" plane={4.9} a={3.7} z={0.5} w={1.2} h={0.6} fill={p.glow} u={U} ink={ink}>
            <Flicker dur={LOOP} seed={7} low={0.7} />
          </IsoWindow>
          <IsoBox x={4.1} y={4.0} z={1.3} w={0.35} d={0.35} h={1.4} color={shade(p.walls, -0.08)} u={U} ink={ink} />
          {(() => {
            const [jx, jy] = S([4.27, 4.17, 2.7]);
            const [tx, ty] = S([4.27, 6, 1.75]);
            return (
              <g>
                <animateTransform attributeName="transform" type="rotate" values={`0 ${jx} ${jy};0 ${jx} ${jy};-9 ${jx} ${jy};0 ${jx} ${jy}`} keyTimes={`0;${r2(kSpec - 0.12)};${r2(kSpec)};1`} dur={`${STEP}s`} repeatCount="indefinite" />
                <line x1={jx} y1={jy} x2={tx} y2={ty - 10} stroke={INK} strokeWidth="10" strokeLinecap="round" />
                <line x1={jx} y1={jy} x2={tx} y2={ty - 10} stroke={p.walls} strokeWidth="6" strokeLinecap="round" />
                <circle cx={jx} cy={jy} r="8" fill={p.crate} stroke={INK} strokeWidth="2" />
                <path d={`M${tx - 5},${ty - 14} L${tx + 5},${ty - 14} L${tx},${ty} Z`} fill={p.pop} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
              </g>
            );
          })()}

          {/* Build press: back post */}
          <IsoBox x={7.1} y={4.5} w={0.8} d={0.45} h={3.4} color={p.walls} u={U} ink={ink} />
          {/* Test scanner: back pillar */}
          <IsoBox x={10.6} y={4.7} w={0.8} d={0.45} h={2.8} color={p.walls} u={U} ink={ink} />

          {/* Hopper legs (behind) */}
          {[[0.9, 5.4], [2.1, 5.4]].map(([x, y]) => (
            <polyline key={`${x}${y}`} points={poly([[x, y, 0], [x, y, 2.4]])} stroke={INK} strokeWidth="4" />
          ))}

          {/* ── Belt ── */}
          <IsoBox x={0.6} y={BELT_Y0} w={14.6} d={BELT_Y1 - BELT_Y0} h={BELT_Z} color={p.belt} u={U} ink={ink} />
          <polyline points={poly([[0.7, 6, BELT_Z + 0.01], [15.1, 6, BELT_Z + 0.01]])} stroke={INK} strokeOpacity="0.45" strokeWidth="5" strokeLinecap="round" strokeDasharray="2 16" fill="none">
            <animate attributeName="stroke-dashoffset" values="0;-18" dur="0.5s" repeatCount="indefinite" />
          </polyline>
          {[1.5, 5.5, 9.5, 13.5].map((x) => (
            <IsoBox key={x} x={x} y={BELT_Y1 - 0.05} w={0.25} d={0.15} h={BELT_Z} color={INK} u={U} />
          ))}

          {/* ── Items riding the line ── */}
          {Array.from({ length: ITEMS }, (_, k) => (
            <Item key={k} k={k} p={p} />
          ))}

          {/* Hopper funnel over the belt start, tickets dropping in */}
          {[0, 1].map((k) => (
            <g key={k} opacity="0">
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.75;1" dur={`${STEP * 2}s`} begin={`-${k * STEP}s`} repeatCount="indefinite" />
              <animateTransform attributeName="transform" type="translate" values={`0 -90;0 0`} dur={`${STEP * 2}s`} begin={`-${k * STEP}s`} repeatCount="indefinite" />
              <g transform={`translate(${hopX} ${hopY - 20}) rotate(${k ? 14 : -10})`}>
                <rect x="-14" y="-10" width="28" height="20" rx="2" fill="#FFFDF4" stroke={INK} strokeWidth="1.6" />
                <line x1="-8" y1="-3" x2="8" y2="-3" stroke={INK} strokeWidth="1.4" opacity="0.6" />
                <line x1="-8" y1="3" x2="4" y2="3" stroke={INK} strokeWidth="1.4" opacity="0.6" />
              </g>
            </g>
          ))}
          <polygon points={poly([[0.8, 6.7, 3], [2.2, 6.7, 3], [1.7, 6.2, 1.7], [1.3, 6.2, 1.7]])} fill={shade(p.crate, -0.25)} {...ink} strokeLinejoin="round" />
          <polygon points={poly([[2.2, 5.3, 3], [2.2, 6.7, 3], [1.7, 6.2, 1.7], [1.7, 5.8, 1.7]])} fill={shade(p.crate, -0.1)} {...ink} strokeLinejoin="round" />
          <polygon points={poly([[0.8, 5.3, 3.02], [2.2, 5.3, 3.02], [2.2, 6.7, 3.02], [0.8, 6.7, 3.02]])} fill="none" stroke={INK} strokeWidth="2.2" />
          {[[0.9, 6.6], [2.1, 6.6]].map(([x, y]) => (
            <polyline key={`f${x}`} points={poly([[x, y, 0], [x, y, 2.75]])} stroke={INK} strokeWidth="4" />
          ))}

          {/* Build press: ram (slams once per item), front post, beam */}
          <g>
            <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;0 ${U * 1.25};0 ${U * 1.25};0 0`} keyTimes={`0;${r2(kBuild - 0.08)};${r2(kBuild)};${r2(kBuild + 0.05)};1`} dur={`${STEP}s`} repeatCount="indefinite" />
            <polyline points={poly([[7.5, 6, 3.4], [7.5, 6, 2.9]])} stroke={INK} strokeWidth="8" />
            <IsoBox x={7.05} y={5.55} z={2.3} w={0.9} d={0.9} h={0.6} color={INK} u={U} ink={ink} />
            <polygon points={poly([[7.05, 6.45, 2.32], [7.95, 6.45, 2.32], [7.95, 6.45, 2.42], [7.05, 6.45, 2.42]])} fill={p.pop} />
          </g>
          <IsoBox x={7.1} y={7.05} w={0.8} d={0.45} h={3.4} color={p.walls} u={U} ink={ink} />
          <IsoBox x={6.95} y={4.4} z={3.4} w={1.1} d={3.2} h={0.55} color={p.crate} u={U} ink={ink} />
          <g transform={leftPlane([7.05, 7.61, 3.52])}>
            <text x="0" y="0" fontFamily="'Outfit',system-ui,sans-serif" fontWeight="800" fontSize="12" letterSpacing="1.5" fill={p.walls}>
              BUILD
            </text>
          </g>

          {/* Test scanner: beam between pillars, front pillar, lintel */}
          <polygon points={poly([[X_TEST, 5.15, BELT_Z], [X_TEST, 6.95, BELT_Z], [X_TEST, 6.95, 2.8], [X_TEST, 5.15, 2.8]])} fill={p.belt} opacity="0.18">
            <animate attributeName="opacity" values="0.12;0.12;0.5;0.12" keyTimes={`0;${r2(kTest - 0.06)};${r2(kTest)};1`} dur={`${STEP}s`} repeatCount="indefinite" />
          </polygon>
          <polyline points={poly([[X_TEST, 5.15, 2.6], [X_TEST, 6.95, 2.6]])} stroke={p.belt} strokeWidth="3" filter="url(#tp-glow)">
            <animateTransform attributeName="transform" type="translate" values={`0 0;0 ${U * 1.7};0 0`} dur={`${STEP}s`} repeatCount="indefinite" />
          </polyline>
          <IsoBox x={10.6} y={6.95} w={0.8} d={0.45} h={2.8} color={p.walls} u={U} ink={ink} />
          <IsoBox x={10.45} y={4.6} z={2.8} w={1.1} d={2.9} h={0.55} color={p.belt} u={U} ink={ink} />
          <g transform={leftPlane([10.6, 7.51, 2.93])}>
            <text x="0" y="0" fontFamily="'Outfit',system-ui,sans-serif" fontWeight="800" fontSize="12" letterSpacing="1.5" fill={p.walls}>
              TEST
            </text>
          </g>
          {/* status lamp on the scanner */}
          {(() => {
            const [lx, ly] = S([11, 6.05, 3.55]);
            return (
              <g>
                <line x1={lx} y1={ly + 6} x2={lx} y2={ly - 6} stroke={INK} strokeWidth="3" />
                <circle cx={lx} cy={ly - 10} r="7" fill={p.pop} stroke={INK} strokeWidth="1.6" filter="url(#tp-glow)">
                  <animate attributeName="fill" values={`${p.pop};${p.pop};${p.belt};${p.belt};${p.pop}`} keyTimes={`0;${r2(MOMENT)};${r2(MOMENT + 0.01)};${r2(MOMENT + 0.2)};1`} dur={dur} repeatCount="indefinite" />
                </circle>
              </g>
            );
          })()}

          {/* ── Front: shipped crates on a cart, Rivet, plant ── */}
          {(() => {
            const cx = 12.6;
            const cy = 8.0;
            return (
              <g>
                <ellipse cx={S([cx + 1, cy + 1, 0])[0] - 20} cy={S([cx + 1, cy + 1, 0])[1] + 10} rx="70" ry="22" fill={INK} opacity="0.18" filter="url(#tp-blur)" />
                <IsoBox x={cx} y={cy} z={0.25} w={2.2} d={1.5} h={0.25} color={shade(p.walls, -0.15)} u={U} ink={ink} />
                {[[cx + 0.3, cy + 1.5], [cx + 1.9, cy + 1.5]].map(([x, y]) => {
                  const [wx, wy] = S([x, y, 0.14]);
                  return <circle key={x} cx={wx} cy={wy} r="7" fill={INK} />;
                })}
                <IsoBox x={cx + 0.15} y={cy + 0.15} z={0.5} w={0.9} d={0.9} h={0.8} color={p.crate} u={U} ink={ink} />
                <IsoBox x={cx + 1.15} y={cy + 0.25} z={0.5} w={0.9} d={0.9} h={0.8} color={p.crate} u={U} ink={ink} />
                <IsoBox x={cx + 0.6} y={cy + 0.2} z={1.3} w={0.9} d={0.9} h={0.8} color={p.crate} u={U} ink={ink} />
                {/* check stamp on the top crate */}
                {(() => {
                  const [sx2, sy2] = S([cx + 1.05, cy + 1.1, 1.7]);
                  return (
                    <g transform={`translate(${sx2} ${sy2}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
                      <circle r="9" fill={p.belt} stroke={INK} strokeWidth="1.6" />
                      <path d="M-4 0 L-1 3 L4 -3" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                  );
                })()}
              </g>
            );
          })()}
          {/* Rivet the foreman, bobbing beside the cart */}
          {(() => {
            const [rx, ry] = S([10.6, 8.9, 0]);
            return (
              <g>
                <ellipse cx={rx} cy={ry} rx="18" ry="7" fill={INK} opacity="0.2" />
                <g>
                  <animateTransform attributeName="transform" type="translate" values="0 0;0 -5;0 0" dur="1.5s" repeatCount="indefinite" {...spline} />
                  <rect x={rx - 16} y={ry - 44} width="32" height="40" rx="14" fill={p.crate} stroke={INK} strokeWidth="2" />
                  <rect x={rx - 10} y={ry - 36} width="20" height="14" rx="6" fill="#FFF8E1" stroke={INK} strokeWidth="1.6" />
                  <circle cx={rx - 4} cy={ry - 29} r="1.8" fill={INK} />
                  <circle cx={rx + 4} cy={ry - 29} r="1.8" fill={INK} />
                  <path d={`M${rx - 18},${ry - 43} Q${rx},${ry - 64} ${rx + 18},${ry - 43} Z`} fill={p.glow} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
                  <g>
                    <animateTransform attributeName="transform" type="rotate" values={`0 ${rx + 14} ${ry - 30};-30 ${rx + 14} ${ry - 30};0 ${rx + 14} ${ry - 30}`} dur="1.5s" repeatCount="indefinite" {...spline} />
                    <line x1={rx + 14} y1={ry - 30} x2={rx + 28} y2={ry - 46} stroke={INK} strokeWidth="5" strokeLinecap="round" />
                  </g>
                </g>
              </g>
            );
          })()}
          {/* potted plant + lamp pool at the front-left */}
          {(() => {
            const [px, py] = S([2.2, 8.6, 0]);
            return (
              <g>
                <ellipse cx={px} cy={py - 4} rx="70" ry="30" fill="url(#tp-pool)" />
                <path d={`M${px - 13},${py - 22} L${px + 13},${py - 22} L${px + 10},${py} L${px - 10},${py} Z`} fill={p.crate} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
                {[-30, 0, 30].map((a, i) => (
                  <ellipse key={a} cx={px + a * 0.35} cy={py - 36 - (i === 1 ? 6 : 0)} rx="7" ry="17" transform={`rotate(${a} ${px} ${py - 22})`} fill={shade(p.belt, -0.1)} stroke={INK} strokeWidth="1.6" />
                ))}
              </g>
            );
          })()}

          {/* ── The moment: scanner flashes green, "✓ merged" tag pops ── */}
          <ellipse cx={S([X_TEST, 6, 1.8])[0]} cy={S([X_TEST, 6, 1.8])[1]} rx="130" ry="100" fill="url(#tp-flash)" opacity="0">
            <animate attributeName="opacity" values="0;0;1;0.2;0.8;0;0" keyTimes={`0;${r2(MOMENT)};${r2(MOMENT + 0.01)};${r2(MOMENT + 0.03)};${r2(MOMENT + 0.05)};${r2(MOMENT + 0.12)};1`} dur={dur} repeatCount="indefinite" />
          </ellipse>
          <g transform={`translate(${tagX} ${tagY})`}>
            <g opacity="0">
              <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${r2(MOMENT)};${r2(MOMENT + 0.02)};${r2(MOMENT + 0.2)};${r2(MOMENT + 0.25)};1`} dur={dur} repeatCount="indefinite" />
              <animateTransform attributeName="transform" type="translate" values="0 16;0 16;0 -4;0 0;0 -14;0 -14" keyTimes={`0;${r2(MOMENT)};${r2(MOMENT + 0.03)};${r2(MOMENT + 0.05)};${r2(MOMENT + 0.25)};1`} dur={dur} repeatCount="indefinite" />
              <rect x="-62" y="-22" width="124" height="40" rx="20" fill={INK} transform="translate(4 4)" />
              <rect x="-62" y="-22" width="124" height="40" rx="20" fill="#FFFDF4" stroke={INK} strokeWidth="2.5" />
              <text x="0" y="6" textAnchor="middle" fontFamily="'Outfit',system-ui,sans-serif" fontWeight="800" fontSize="19" fill={INK}>
                {p.tag}
              </text>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
