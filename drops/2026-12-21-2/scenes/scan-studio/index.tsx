import { z } from 'zod';
import { color, text } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Face, IsoBox, IsoCylinder, IsoGrid, IsoWindow, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Scan Studio',
  description:
    'Landing-page hero for Plinth as a little process machine: a person turns on a yellow plinth inside a sweeping scan ring, a phone on a tripod records, and a conveyor carries each week\'s clay statue to the timeline wall. Once per loop a fresh Week 12 statue drops onto the belt with a pink flash.',
  tags: ['hero', 'isometric', 'landing page', 'fitness', 'animated svg', '3d scan'],
};

// Every SMIL duration divides the 6 s loop (6, 3, 2, 1.5, 1).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  sign: text('Wall sign').default('PLINTH'),
  wall: color('Wall').default('#FFFDF2'),
  floor: color('Floor').default('#F1EBD6'),
  plinth: color('Plinth').default('#FFE45C'),
  accent: color('Body / now').default('#FF5C8A'),
  scan: color('Scan light').default('#5C8AFF'),
  pop: color('Spark').default('#00D1A0'),
  clay: color('Statues').default('#F4EFE4'),
  ink: color('Outline').default('#000000'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  night: { wall: '#1A1A24', floor: '#262633', clay: '#E8E4F2', scan: '#00F0FF', ink: '#05050A' },
  bauhaus: { wall: '#F2EBDD', floor: '#E4D9C4', plinth: '#F2B90F', accent: '#D9381E', scan: '#1D4E9E', pop: '#F2B90F', ink: '#111111' },
  memphis: { wall: '#FFF6E9', floor: '#FFE3D3', plinth: '#00B3A4', accent: '#FF6F91', scan: '#8A7BFF', pop: '#FFC93C', ink: '#1A1A2E' },
  dusk: { wall: '#FFE9D6', floor: '#F4C9B0', plinth: '#FF8E5E', accent: '#E5487A', scan: '#7B2CBF', pop: '#FFD27F', clay: '#FFF4EA', ink: '#2B1B2E' },
};

type P = z.infer<typeof schema>;

const U = 40;
const LOOP = scene.loop;
const OX = 560;
const OY = 300;
const C30 = Math.cos(Math.PI / 6);
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const spline = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;

// Torso half-width by height (0 = neck, 1 = hips): the same V-taper used across the kit.
const PROFILE: [number, number][] = [[0, 0.2], [0.07, 0.22], [0.14, 0.6], [0.24, 0.98], [0.36, 0.96], [0.5, 0.82], [0.64, 0.64], [0.72, 0.62], [0.84, 0.7], [0.94, 0.7], [1, 0.6]];
const halfW = (t: number, waist = 0) => {
  for (let i = 0; i < PROFILE.length - 1; i++) {
    const [a, ra] = PROFILE[i];
    const [b, rb] = PROFILE[i + 1];
    if (t <= b) {
      const u = (t - a) / (b - a);
      const r = ra + (rb - ra) * u * u * (3 - 2 * u);
      // `waist` > 0 widens the middle: earlier weeks carry more around the waist.
      return r + waist * Math.sin(Math.min(1, Math.max(0, (t - 0.35) / 0.6)) * Math.PI);
    }
  }
  return PROFILE[PROFILE.length - 1][1];
};
/** Front-view torso outline in screen px; (cx, top) is the neck, h the height. */
function torsoPath(cx: number, top: number, h: number, waist = 0) {
  const w = h * 0.34;
  const N = 24;
  const side = Array.from({ length: N + 1 }, (_, i) => [halfW(i / N, waist) * w, top + (i / N) * h] as const);
  return `M${side.map(([x, y]) => `${(cx + x).toFixed(1)},${y.toFixed(1)}`).join(' L')} L${side
    .slice()
    .reverse()
    .map(([x, y]) => `${(cx - x).toFixed(1)},${y.toFixed(1)}`)
    .join(' L')} Z`;
}

/** A small clay statue on a yellow plinth block, standing at world (x, y). */
function Statue({ x, y, p, waist = 0 }: { x: number; y: number; p: P; waist?: number }) {
  const [sx, sy] = S([x + 0.5, y + 0.5, 0.55]);
  const ink = { stroke: p.ink, strokeWidth: 1.6 };
  return (
    <g>
      <ellipse cx={sx + 4} cy={sy + 4} rx={30} ry={14} fill={p.ink} opacity={0.15} />
      <IsoBox x={x} y={y} z={0} w={1} d={1} h={0.55} color={p.plinth} u={U} ink={ink} />
      <path d={torsoPath(sx, sy - 64, 62, waist)} fill={p.clay} stroke={p.ink} strokeWidth={2.2} strokeLinejoin="round" />
      {[0.3, 0.55, 0.78].map((t) => {
        const rx = halfW(t, waist) * 62 * 0.34;
        return <ellipse key={t} cx={sx} cy={sy - 64 + t * 62} rx={rx} ry={rx * 0.22} fill="none" stroke={p.ink} strokeWidth={1} opacity={0.35} />;
      })}
    </g>
  );
}

function Sparkle({ x, y, r, c, ink, begin }: { x: number; y: number; r: number; c: string; ink: string; begin: string }) {
  const d = `M${x},${y - r} Q${x},${y} ${x + r},${y} Q${x},${y} ${x},${y + r} Q${x},${y} ${x - r},${y} Q${x},${y} ${x},${y - r} Z`;
  return (
    <path d={d} fill={c} stroke={ink} strokeWidth={1.5} opacity={0}>
      <animate attributeName="opacity" values="0;1;0" dur="2s" begin={begin} repeatCount="indefinite" />
    </path>
  );
}

export default function ScanStudio(p: P) {
  const dark = parseInt(p.wall.slice(1, 3), 16) < 90;
  const ink = { stroke: p.ink, strokeWidth: 1.6 };
  const wallL = shade(p.wall, dark ? 0.06 : -0.06);
  const wallR = shade(p.wall, dark ? -0.1 : -0.14);

  // Figure on the turntable.
  const TT: P3 = [3.6, 6.4, 0];
  const [fx, fy] = S([TT[0], TT[1], 0.5]); // feet
  const figH = 176;
  const ringRx = 1.75 * U * 1.2247;
  const ringRy = 1.75 * U * 0.7071;

  // Conveyor: belt along x, statues travel one slot per loop.
  const BELT_X0 = 6.2;
  const SLOT = 2.2;
  const BELT_Y = 2.6;
  const step = S([SLOT, 0, 0]); // screen delta for one slot along x
  const moment = 0.5; // the drop-in lands halfway through the loop (t = 3 s)

  // Timeline board on the back-right wall (plane y = 0).
  const board = S([6.4, 0, 5.3]);
  const sign = S([0, 10.2, 4.7]);

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <radialGradient id="ss-bg" cx="0.5" cy="0.45" r="0.75">
          <stop offset="0" stopColor={shade(p.wall, dark ? 0.08 : 0)} />
          <stop offset="1" stopColor={shade(p.wall, dark ? -0.35 : -0.1)} />
        </radialGradient>
        <radialGradient id="ss-beam">
          <stop offset="0" stopColor={p.scan} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.scan} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ss-pool">
          <stop offset="0" stopColor={p.scan} stopOpacity="0.35" />
          <stop offset="1" stopColor={p.scan} stopOpacity="0" />
        </radialGradient>
        <filter id="ss-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="ss-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <pattern id="ss-dots" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="11" cy="11" r="1.6" fill={p.ink} opacity={dark ? 0.35 : 0.14} />
        </pattern>
      </defs>

      {/* ── Backdrop: paper with dots ── */}
      <rect width="1200" height="900" fill="url(#ss-bg)" />
      <rect width="1200" height="900" fill="url(#ss-dots)" />

      <g transform={`translate(${OX} ${OY})`}>
        {/* ── Room shell ── */}
        <IsoBox x={0} y={0} z={-0.5} w={14} d={11} h={0.5} color={shade(p.plinth, -0.05)} u={U} top={false} ink={{ stroke: p.ink, strokeWidth: 2.4 }} />
        <Face u={U} fill={p.floor} p={[[0, 0, 0], [14, 0, 0], [14, 11, 0], [0, 11, 0]]} ink={{ stroke: p.ink, strokeWidth: 2.4 }} />
        <IsoGrid x={0} y={0} w={14} d={11} u={U} color={p.ink} opacity={dark ? 0.25 : 0.12} />
        <Face u={U} fill={wallL} p={[[0, 0, 0], [0, 11, 0], [0, 11, 6.2], [0, 0, 6.2]]} ink={{ stroke: p.ink, strokeWidth: 2.4 }} />
        <Face u={U} fill={wallR} p={[[0, 0, 0], [14, 0, 0], [14, 0, 6.2], [0, 0, 6.2]]} ink={{ stroke: p.ink, strokeWidth: 2.4 }} />
        {/* skirting */}
        <Face u={U} fill={p.ink} p={[[0, 0, 0], [14, 0, 0], [14, 0, 0.18], [0, 0, 0.18]]} />
        <Face u={U} fill={p.ink} p={[[0, 0, 0], [0, 11, 0], [0, 11, 0.18], [0, 0, 0.18]]} />

        {/* ── Back-left wall: the brand sign, set in the wall's plane ── */}
        <g transform={`translate(${sign[0]} ${sign[1]}) matrix(${C30}, -0.5, 0, 1, 0, 0)`}>
          <rect x={-10} y={-58} width={230} height={74} fill={p.accent} stroke={p.ink} strokeWidth={3} />
          <text x={105} y={0} textAnchor="middle" textLength={p.sign.length > 6 ? 200 : undefined} lengthAdjust="spacingAndGlyphs" fontFamily="'Archivo Black','Archivo',system-ui,sans-serif" fontSize="46" letterSpacing="-1.5" fill={p.ink}>
            {p.sign}
          </text>
          {/* scan-progress bar under the sign */}
          <rect x={-10} y={28} width={230} height={16} fill={p.wall} stroke={p.ink} strokeWidth={2.5} />
          <rect x={-8} y={30} width={226} height={12} fill={p.scan}>
            <animate attributeName="width" values="0;226;226;0" keyTimes="0;0.85;0.97;1" dur="3s" repeatCount="indefinite" />
          </rect>
        </g>
        {/* wall clock on the back-left wall */}
        {(() => {
          const [cx, cy] = S([0, 9.3, 2.6]);
          return (
            <g transform={`translate(${cx} ${cy}) matrix(${C30}, -0.5, 0, 1, 0, 0)`}>
              <circle r="26" fill={p.wall} stroke={p.ink} strokeWidth="3" />
              <line x1="0" y1="0" x2="0" y2="-16" stroke={p.ink} strokeWidth="3" strokeLinecap="round">
                <animateTransform attributeName="transform" type="rotate" values="0;360" dur="6s" repeatCount="indefinite" />
              </line>
              <line x1="0" y1="0" x2="11" y2="0" stroke={p.ink} strokeWidth="3" strokeLinecap="round" />
            </g>
          );
        })()}

        {/* ── Back-right wall: the timeline board W1 → W12 ── */}
        <g transform={`translate(${board[0]} ${board[1]}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
          <rect x={6} y={6} width={300} height={104} fill={p.ink} />
          <rect x={0} y={0} width={300} height={104} fill={p.wall} stroke={p.ink} strokeWidth={3} />
          {['W1', 'W4', 'W8', 'W12'].map((w, i) => {
            const x0 = 12 + i * 72;
            const last = i === 3;
            return (
              <g key={w}>
                <rect x={x0} y={12} width={60} height={62} fill={last ? p.accent : shade(p.plinth, 0.3)} stroke={p.ink} strokeWidth={2}>
                  {last && <animate attributeName="fill" values={`${p.accent};${p.accent};${p.pop};${p.accent};${p.accent}`} keyTimes={`0;${moment};${moment + 0.03};${moment + 0.12};1`} dur={`${LOOP}s`} repeatCount="indefinite" />}
                </rect>
                <path d={torsoPath(x0 + 30, 18, 50, (3 - i) * 0.12)} fill={last ? p.wall : p.clay} stroke={p.ink} strokeWidth={1.6} />
                <text x={x0 + 30} y={94} textAnchor="middle" fontFamily="'Space Mono',ui-monospace,monospace" fontWeight="700" fontSize="16" fill={p.ink}>
                  {w}
                </text>
              </g>
            );
          })}
        </g>

        {/* ── Phone on a tripod, filming the turntable (screen faces us) ── */}
        {(() => {
          const legs: P3[] = [[0.9, 2.6, 0], [2.4, 2.6, 0], [1.65, 4.3, 0]];
          const head: P3 = [1.65, 3.4, 1.9];
          const [hx, hy] = S(head);
          return (
            <g>
              {legs.map((l, i) => {
                const [lx, ly] = S(l);
                return <line key={i} x1={hx} y1={hy} x2={lx} y2={ly} stroke={p.ink} strokeWidth={4} strokeLinecap="round" />;
              })}
              <IsoBox x={0.85} y={3.3} z={1.9} w={1.6} d={0.2} h={2.9} color={p.ink} u={U} ink={ink} />
              <IsoWindow face="left" plane={3.5} a={1.0} z={2.05} w={1.3} h={2.6} fill={shade(p.scan, -0.55)} u={U} ink={ink} />
              {/* live preview: the torso being scanned, in the screen's plane */}
              {(() => {
                const [sx, sy] = S([1.0, 3.5, 4.65]);
                return (
                  <g transform={`translate(${sx} ${sy}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
                    <path d={torsoPath(26, 14, 70)} fill="none" stroke={p.scan} strokeWidth={2} />
                    <rect x={4} y={14} width={44} height={3} fill={p.scan}>
                      <animate attributeName="y" values="14;84;14" dur="3s" repeatCount="indefinite" {...spline} />
                    </rect>
                    <circle cx={44} cy={6} r={3.5} fill="#FF3B3B">
                      <animate attributeName="opacity" values="1;1;0.15;0.15;1" keyTimes="0;0.45;0.5;0.95;1" dur="1s" repeatCount="indefinite" />
                    </circle>
                  </g>
                );
              })()}
            </g>
          );
        })()}

        {/* ── Conveyor belt carrying weekly statues to the timeline ── */}
        <IsoBox x={BELT_X0 - 0.2} y={BELT_Y - 0.2} z={0} w={SLOT * 3.6 + 0.4} d={1.4} h={0.7} color={shade(p.ink, 0.25)} u={U} ink={ink} />
        <Face u={U} fill={shade(p.ink, 0.15)} p={[[BELT_X0, BELT_Y, 0.71], [BELT_X0 + SLOT * 3.6, BELT_Y, 0.71], [BELT_X0 + SLOT * 3.6, BELT_Y + 1, 0.71], [BELT_X0, BELT_Y + 1, 0.71]]} />
        {/* moving slats on the belt top */}
        <g stroke={p.wall} strokeWidth={2} opacity={0.35}>
          <animateTransform attributeName="transform" type="translate" values={`0 0;${step[0] / 4} ${step[1] / 4}`} dur="1.5s" repeatCount="indefinite" />
          {Array.from({ length: 16 }, (_, i) => {
            const x = BELT_X0 + i * (SLOT / 4);
            return <polyline key={i} points={poly([[x, BELT_Y, 0.72], [x, BELT_Y + 1, 0.72]])} fill="none" />;
          })}
        </g>
        {/* rollers on the front face */}
        {Array.from({ length: 9 }, (_, i) => {
          const [rx, ry] = S([BELT_X0 + i * SLOT * 0.45, BELT_Y + 1.2, 0.35]);
          return (
            <g key={i} transform={`translate(${rx} ${ry})`}>
              <circle r={7} fill={shade(p.ink, 0.45)} stroke={p.ink} strokeWidth={1.5} />
              <line x1={-5} y1={0} x2={5} y2={0} stroke={p.wall} strokeWidth={1.5}>
                <animateTransform attributeName="transform" type="rotate" values="0;360" dur="1s" repeatCount="indefinite" />
              </line>
            </g>
          );
        })}
        {/* Statues: four slots, everything moves one slot per loop. The first
            drops in at the moment; the last falls off into the archive bin. */}
        {[0, 1, 2, 3].map((k) => {
          const base = S([BELT_X0 + k * SLOT, BELT_Y, 0.7]);
          const origin = S([BELT_X0, BELT_Y, 0.7]);
          const dx = base[0] - origin[0];
          const dy = base[1] - origin[1];
          const begin = `-${(((1 - moment) * LOOP) % LOOP).toFixed(2)}s`;
          return (
            <g key={k}>
              <animateTransform attributeName="transform" type="translate" values={`${dx} ${dy};${dx + step[0]} ${dy + step[1]}`} dur={`${LOOP}s`} begin={begin} repeatCount="indefinite" />
              <g>
                {k === 0 && <animateTransform attributeName="transform" type="translate" values="0 -70;0 -70;0 5;0 0;0 0" keyTimes="0;0.001;0.035;0.06;1" dur={`${LOOP}s`} begin={begin} repeatCount="indefinite" />}
                {k === 3 && <animate attributeName="opacity" values="1;1;0" keyTimes="0;0.75;1" dur={`${LOOP}s`} begin={begin} repeatCount="indefinite" />}
                <g transform={`translate(${-S([BELT_X0, BELT_Y, 0])[0] + S([BELT_X0, BELT_Y, 0.7])[0]} ${S([BELT_X0, BELT_Y, 0.7])[1] - S([BELT_X0, BELT_Y, 0])[1]})`}>
                  <Statue x={BELT_X0} y={BELT_Y} p={p} waist={Math.max(0, 0.18 - k * 0.06)} />
                </g>
              </g>
            </g>
          );
        })}
        {/* drop-in burst at the head of the belt */}
        {(() => {
          const [bx, by] = S([BELT_X0 + 0.5, BELT_Y + 0.5, 1.6]);
          const kt = `0;${moment};${moment + 0.02};${moment + 0.14};1`;
          return (
            <g>
              <circle cx={bx} cy={by} r={10} fill="none" stroke={p.accent} strokeWidth={6} opacity={0}>
                <animate attributeName="r" values="10;10;14;90;90" keyTimes={kt} dur={`${LOOP}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={kt} dur={`${LOOP}s`} repeatCount="indefinite" />
              </circle>
              <Sparkle x={bx + 44} y={by - 50} r={14} c={p.pop} ink={p.ink} begin="-1s" />
              <Sparkle x={bx - 40} y={by - 70} r={10} c={p.plinth} ink={p.ink} begin="0s" />
            </g>
          );
        })()}
        {/* archive bin at the end of the belt */}
        <IsoBox x={BELT_X0 + SLOT * 3.6 + 0.4} y={BELT_Y - 0.3} z={0} w={1.4} d={1.6} h={1.1} color={p.accent} u={U} ink={ink} />
        {(() => {
          const [lx, ly] = S([BELT_X0 + SLOT * 3.6 + 1.8, BELT_Y + 0.5, 0.35]);
          return (
            <g transform={`translate(${lx} ${ly}) matrix(${C30}, -0.5, 0, 1, 0, 0)`}>
              <text x={-34} y={0} fontFamily="'Space Mono',ui-monospace,monospace" fontWeight="700" fontSize="13" fill={p.ink}>
                ARCHIVE
              </text>
            </g>
          );
        })()}

        {/* ── Turntable, figure and scan ring ── */}
        <ellipse cx={fx + 10} cy={fy + 18} rx={ringRx * 1.05} ry={ringRy * 1.05} fill="url(#ss-pool)">
          <animate attributeName="opacity" values="0.7;1;0.7" dur="3s" repeatCount="indefinite" />
        </ellipse>
        <IsoCylinder x={TT[0]} y={TT[1]} r={1.5} h={0.5} color={p.plinth} u={U} ink={ink} />
        {/* turntable rim marks turning */}
        <ellipse cx={fx} cy={fy} rx={1.5 * U * 1.2247 * 0.82} ry={1.5 * U * 0.7071 * 0.82} fill="none" stroke={p.ink} strokeWidth={3} strokeDasharray="4 14">
          <animate attributeName="stroke-dashoffset" values="0;-72" dur="2s" repeatCount="indefinite" />
        </ellipse>

        {/* scan ring back half, then the figure, then the front half */}
        {(() => {
          const ringY = (half: 'back' | 'front') =>
            half === 'back'
              ? `M${fx - ringRx},0 A${ringRx},${ringRy} 0 0 1 ${fx + ringRx},0`
              : `M${fx - ringRx},0 A${ringRx},${ringRy} 0 0 0 ${fx + ringRx},0`;
          const motion = <animateTransform attributeName="transform" type="translate" values={`0 ${fy - 8};0 ${fy - figH - 4};0 ${fy - 8}`} dur="3s" repeatCount="indefinite" {...spline} />;
          const flash = <animate attributeName="stroke" values={`${p.scan};${p.scan};${p.accent};${p.scan};${p.scan}`} keyTimes={`0;${moment};${moment + 0.02};${moment + 0.1};1`} dur={`${LOOP}s`} repeatCount="indefinite" />;
          const legW = 13;
          const hipY = fy - 74;
          const shoulderY = fy - figH + 34;
          return (
            <g>
              <g>
                {motion}
                <ellipse cx={fx} cy={0} rx={ringRx} ry={ringRy} fill="url(#ss-beam)" opacity={0.6} />
                <path d={ringY('back')} fill="none" stroke={p.scan} strokeWidth={6} filter="url(#ss-glow)" opacity={0.75}>
                  {flash}
                </path>
              </g>
              {/* The person: legs, torso in the kit profile, arms, head */}
              <ellipse cx={fx} cy={fy} rx={30} ry={10} fill={p.ink} opacity={0.2} />
              <rect x={fx - 20} y={hipY} width={legW} height={74} rx={6} fill={shade(p.ink, 0.25)} stroke={p.ink} strokeWidth={2} />
              <rect x={fx + 7} y={hipY} width={legW} height={74} rx={6} fill={shade(p.ink, 0.25)} stroke={p.ink} strokeWidth={2} />
              <path d={`M${fx - 36},${shoulderY + 4} Q${fx - 50},${shoulderY + 40} ${fx - 44},${shoulderY + 78}`} stroke={p.ink} strokeWidth={13} strokeLinecap="round" fill="none" />
              <path d={`M${fx - 36},${shoulderY + 4} Q${fx - 50},${shoulderY + 40} ${fx - 44},${shoulderY + 78}`} stroke={p.accent} strokeWidth={8} strokeLinecap="round" fill="none" />
              <path d={`M${fx + 36},${shoulderY + 4} Q${fx + 50},${shoulderY + 40} ${fx + 44},${shoulderY + 78}`} stroke={p.ink} strokeWidth={13} strokeLinecap="round" fill="none" />
              <path d={`M${fx + 36},${shoulderY + 4} Q${fx + 50},${shoulderY + 40} ${fx + 44},${shoulderY + 78}`} stroke={p.accent} strokeWidth={8} strokeLinecap="round" fill="none" />
              <path d={torsoPath(fx, shoulderY - 12, 90)} fill={p.accent} stroke={p.ink} strokeWidth={2.4} strokeLinejoin="round" />
              <circle cx={fx} cy={shoulderY - 26} r={17} fill={shade(p.clay, -0.08)} stroke={p.ink} strokeWidth={2.4} />
              <path d={`M${fx - 17},${shoulderY - 30} A17,17 0 0 1 ${fx + 17},${shoulderY - 30} Z`} fill={p.ink} />
              <g>
                {motion}
                <path d={ringY('front')} fill="none" stroke={p.scan} strokeWidth={6} filter="url(#ss-glow)">
                  {flash}
                </path>
              </g>
            </g>
          );
        })()}

        {/* ── Front-left: a dumbbell rack for density ── */}
        <IsoBox x={0.6} y={8.6} z={0} w={1.2} d={2} h={0.9} color={shade(p.ink, 0.3)} u={U} ink={ink} />
        {[9.1, 10.1].map((yy, i) => {
          const [dx, dy] = S([1.2, yy, 1.05]);
          return (
            <g key={i}>
              <line x1={dx - 16} y1={dy - 8} x2={dx + 16} y2={dy + 8} stroke={p.ink} strokeWidth={5} />
              <rect x={dx - 24} y={dy - 20} width={14} height={22} rx={3} fill={i ? p.scan : p.accent} stroke={p.ink} strokeWidth={2} transform={`rotate(28 ${dx - 17} ${dy - 9})`} />
              <rect x={dx + 10} y={dy - 2} width={14} height={22} rx={3} fill={i ? p.scan : p.accent} stroke={p.ink} strokeWidth={2} transform={`rotate(28 ${dx + 17} ${dy + 9})`} />
            </g>
          );
        })}
        {/* workout mat with a kettlebell and a water bottle */}
        <IsoBox x={3.2} y={8.9} z={0} w={4.4} d={1.6} h={0.08} color={shade(p.accent, 0.25)} u={U} ink={ink} />
        {Array.from({ length: 5 }, (_, i) => (
          <polyline key={i} points={poly([[3.5 + i * 0.95, 8.9, 0.09], [3.5 + i * 0.95, 10.5, 0.09]])} stroke={p.ink} strokeWidth={1} opacity={0.25} fill="none" />
        ))}
        {(() => {
          const [kx, ky] = S([4.3, 9.7, 0.08]);
          return (
            <g>
              <path d={`M${kx - 12},${ky - 26} A12,13 0 0 1 ${kx + 12},${ky - 26}`} fill="none" stroke={p.ink} strokeWidth={6} />
              <circle cx={kx} cy={ky - 13} r={16} fill={shade(p.ink, 0.3)} stroke={p.ink} strokeWidth={2} />
              <circle cx={kx - 6} cy={ky - 19} r={4} fill="#ffffff" opacity={0.4} />
            </g>
          );
        })()}
        <IsoCylinder x={6.6} y={9.6} r={0.22} h={0.9} color={p.pop} u={U} ink={ink} />
        {/* softbox light on a stand, front right */}
        {(() => {
          const [bx, by] = S([8.6, 8.4, 0]);
          const [tx, ty] = S([8.6, 8.4, 3.6]);
          return (
            <g>
              <ellipse cx={bx - 60} cy={by - 30} rx={90} ry={40} fill={p.plinth} opacity={0.35} filter="url(#ss-blur)">
                <animate attributeName="opacity" values="0.3;0.42;0.3" dur="2s" repeatCount="indefinite" />
              </ellipse>
              <line x1={bx} y1={by} x2={tx} y2={ty} stroke={p.ink} strokeWidth={4} />
              <line x1={bx - 20} y1={by + 8} x2={bx} y2={by} stroke={p.ink} strokeWidth={4} />
              <line x1={bx + 22} y1={by + 6} x2={bx} y2={by} stroke={p.ink} strokeWidth={4} />
              <g transform={`translate(${tx} ${ty})`}>
                <polygon points="-30,-26 30,-10 30,30 -30,14" fill={p.ink} />
                <polygon points="-24,-18 22,-6 22,24 -24,10" fill={shade(p.plinth, 0.55)}>
                  <animate attributeName="opacity" values="1;0.85;1;1;0.9;1" dur="1.5s" repeatCount="indefinite" />
                </polygon>
              </g>
            </g>
          );
        })()}
      </g>

      {/* ── Flat brutalist data chips, floating beside the scan ── */}
      {[
        { label: 'WAIST −6.1 CM', x: 600, y: 300, dot: p.pop, d: '0s' },
        { label: 'SHOULDERS +2.4', x: 620, y: 356, dot: p.accent, d: '-1.5s' },
      ].map((c, i) => (
        <g key={i}>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -8;0 0" dur="3s" begin={c.d} repeatCount="indefinite" {...spline} />
          <rect x={c.x + 6} y={c.y + 6} width={196} height={40} fill={p.ink} />
          <rect x={c.x} y={c.y} width={196} height={40} fill={dark ? shade(p.wall, 0.12) : '#FFFFFF'} stroke={p.ink} strokeWidth={3} />
          <circle cx={c.x + 20} cy={c.y + 20} r={7} fill={c.dot} stroke={p.ink} strokeWidth={2} />
          <text x={c.x + 36} y={c.y + 26} fontFamily="'Space Mono',ui-monospace,monospace" fontWeight="700" fontSize="16" fill={dark ? '#FFFFFF' : p.ink}>
            {c.label}
          </text>
        </g>
      ))}
      {/* leader line from chip to the figure's waist */}
      <polyline points={`600,320 ${OX + S([3.6, 6.4, 0])[0] + 46},${OY + S([3.6, 6.4, 0.5])[1] - 98}`} fill="none" stroke={p.ink} strokeWidth={2.5} strokeDasharray="6 6">
        <animate attributeName="stroke-dashoffset" values="0;-24" dur="1s" repeatCount="indefinite" />
      </polyline>

      {/* drifting dust motes in the light */}
      {Array.from({ length: 14 }, (_, i) => {
        const x = 200 + rand(i * 3.3) * 800;
        const y = 300 + rand(i * 7.1) * 400;
        const dur = [3, 6, 2][i % 3];
        return (
          <circle key={i} cx={x} cy={y} r={1.5 + rand(i) * 2} fill={p.ink} opacity={0.25}>
            <animate attributeName="cy" values={`${y};${y - 30};${y}`} dur={`${dur}s`} begin={`-${(rand(i * 9) * dur).toFixed(2)}s`} repeatCount="indefinite" />
          </circle>
        );
      })}

      {/* the moment: a pink print-flash over the whole studio */}
      <rect width="1200" height="900" fill={p.accent} opacity="0" style={{ mixBlendMode: 'multiply' }}>
        <animate attributeName="opacity" values="0;0;0.22;0;0" keyTimes={`0;${moment};${moment + 0.01};${moment + 0.06};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
      </rect>
    </svg>
  );
}
