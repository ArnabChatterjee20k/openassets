import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { IsoBox, IsoCylinder, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Team Week Board',
  description:
    "Landing-page hero for Overlap: a giant isometric week calendar printed in riso inks. Teammates stand by their rows, time-off blocks sit in their days, a new request drops into place, a paper plane takes off on holiday, time-zone clocks tick, and a birthday cake pops with confetti on Friday.",
  tags: ['hero', 'isometric', 'calendar', 'team', 'animated svg', 'riso'],
};

// Every SMIL duration divides this loop (8, 4, 2, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 8 };

export const schema = z.object({
  digest: text('Slack digest').default('3 people out this week'),
  paper: color('Paper').default('#F4EFE6'),
  board: color('Board').default('#EAE2D3'),
  ink: color('Ink').default('#1F2A6B'),
  inkA: color('Ink A').default('#FF48B0'),
  inkB: color('Ink B').default('#0078BF'),
  pop: color('Pop').default('#FFE800'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  night: { paper: '#141A3F', board: '#2A3270', ink: '#0B0F2A', inkA: '#FF5DBA', inkB: '#3AA0FF', pop: '#FFE800' },
  bauhaus: { paper: '#F2EBDD', board: '#E4D9C4', ink: '#111111', inkA: '#D9381E', inkB: '#1D4E9E', pop: '#F2B90F' },
  memphis: { paper: '#FFF6E9', board: '#FFE3D3', ink: '#1A1A2E', inkA: '#FF6F91', inkB: '#00B3A4', pop: '#FFC93C', digest: 'Marcus’s birthday is Friday' },
  dusk: { paper: '#2B1B2E', board: '#45293F', ink: '#120A14', inkA: '#FF8E5E', inkB: '#E5487A', pop: '#FFD27F' },
};

type P = z.infer<typeof schema>;

const U = 48;
const LOOP = scene.loop;
const OX = 620;
const OY = 318;
const C30 = Math.cos(Math.PI / 6);
const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri'];

const S = (p: P3) => {
  const [x, y] = iso(p, U);
  return [x + OX, y + OY] as const;
};
const poly = (ps: P3[]) =>
  ps
    .map((p) => S(p))
    .map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`)
    .join(' ');

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 110;
};

/** Shift an IsoBox into screen space at the scene origin. */
function Box(props: Parameters<typeof IsoBox>[0]) {
  return (
    <g transform={`translate(${OX} ${OY})`}>
      <IsoBox {...props} />
    </g>
  );
}

const spline = (n: number) => ({ calcMode: 'spline' as const, keySplines: Array.from({ length: n }, () => '0.45 0 0.55 1').join(';') });

/** A teammate: a little pawn figure on the avatar strip that bobs. */
function Teammate({ y, c, ink, k }: { y: number; c: string; ink: string; k: number }) {
  const [hx, hy] = S([-1, y, 1.45]);
  const [gx, gy] = S([-1, y, 0]);
  return (
    <g>
      <ellipse cx={gx} cy={gy} rx={22} ry={11} fill={ink} opacity={0.18} />
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur="2s" begin={`-${(k * 0.5).toFixed(1)}s`} repeatCount="indefinite" {...spline(2)} keyTimes="0;0.5;1" />
        <g transform={`translate(${OX} ${OY})`}>
          <IsoCylinder x={-1} y={y} r={0.38} h={0.95} color={c} u={U} ink={{ stroke: ink, strokeWidth: 1.6 }} />
        </g>
        <circle cx={hx} cy={hy} r={13} fill={shade(c, 0.25)} stroke={ink} strokeWidth={1.6} />
        <circle cx={hx - 4} cy={hy - 4} r={3.5} fill="#ffffff" opacity={0.6} />
      </g>
    </g>
  );
}

/** Time-off block on the board: a raised ink slab spanning whole days. */
function Block({ row, from, to, c, ink, h = 0.32 }: { row: number; from: number; to: number; c: string; ink: string; h?: number }) {
  return <Box x={from * 2 + 0.15} y={row * 2 + 0.45} w={(to - from + 1) * 2 - 0.3} d={1.1} h={h} color={c} u={U} ink={{ stroke: ink, strokeWidth: 1.4 }} />;
}

/** A front-facing clock badge with a ticking hand. */
function Clock({ x, y, r, label, dur, p, k }: { x: number; y: number; r: number; label: string; dur: number; p: P; k: number }) {
  const dark = isDark(p.paper);
  return (
    <g>
      <animateTransform attributeName="transform" type="translate" values="0 0;0 -8;0 0" dur="4s" begin={`-${k}s`} repeatCount="indefinite" {...spline(2)} keyTimes="0;0.5;1" />
      <circle cx={x + 5} cy={y + 5} r={r} fill={p.ink} />
      <circle cx={x} cy={y} r={r} fill={dark ? shade(p.board, 0.1) : '#FBF7EF'} stroke={p.ink} strokeWidth={3} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={x + Math.cos(a) * r * 0.78} y1={y + Math.sin(a) * r * 0.78} x2={x + Math.cos(a) * r * 0.9} y2={y + Math.sin(a) * r * 0.9} stroke={p.ink} strokeWidth={i % 3 ? 1.5 : 3} />;
      })}
      <line x1={x} y1={y} x2={x} y2={y - r * 0.5} stroke={p.ink} strokeWidth={4} strokeLinecap="round" transform={`rotate(${k * 97} ${x} ${y})`}>
        <animateTransform attributeName="transform" type="rotate" from={`${k * 97} ${x} ${y}`} to={`${k * 97 + 360} ${x} ${y}`} dur={`${dur * 4}s`} repeatCount="indefinite" />
      </line>
      <line x1={x} y1={y} x2={x} y2={y - r * 0.72} stroke={p.inkA} strokeWidth={2.5} strokeLinecap="round">
        <animateTransform attributeName="transform" type="rotate" from={`0 ${x} ${y}`} to={`360 ${x} ${y}`} dur={`${dur}s`} repeatCount="indefinite" />
      </line>
      <circle cx={x} cy={y} r={4} fill={p.ink} />
      <text x={x} y={y + r + 26} textAnchor="middle" fontFamily={FONTS.majormono} fontSize={17} fill={dark ? '#F4EFE6' : p.ink}>
        {label}
      </text>
    </g>
  );
}

export default function TeamWeekBoard(p: P) {
  const dark = isDark(p.paper);
  const line = dark ? '#F4EFE6' : p.ink;
  const ink = p.ink;
  const blend = dark ? 'screen' : 'multiply';
  const violet = dark ? '#B07CFF' : '#5A3A8E';
  const people = [p.inkA, p.inkB, p.pop, shade(p.inkA, 0.35)];

  // The moment: the birthday cake pops at 60% of the loop.
  const popAt = 0.55;
  const kt = (a: number, b: number) => `0;${a};${b};1`;

  // Board edges (world): x -2..10 (avatar strip + 5 days × 2), y 0..8 (4 rows × 2).
  const header = S([0, 0, 1.7]);
  const cake = S([9, 3, 0.32]);

  const confetti: ReactNode[] = [];
  for (let i = 0; i < 16; i++) {
    const a = rand(i * 2.7) * Math.PI * 2;
    const d = 60 + rand(i * 5.3) * 90;
    const c = [p.inkA, p.inkB, p.pop][i % 3];
    const tx = Math.cos(a) * d;
    const ty = Math.sin(a) * d * 0.7 - 50;
    confetti.push(
      <rect key={i} x={cake[0] - 4} y={cake[1] - 70} width={8} height={i % 2 ? 8 : 4} rx={2} fill={c} opacity={0}>
        <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;${tx.toFixed(0)} ${ty.toFixed(0)};${tx.toFixed(0)} ${(ty + 70).toFixed(0)};0 0`} keyTimes={`0;${popAt};${popAt + 0.06};${popAt + 0.3};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${popAt};${popAt + 0.02};${popAt + 0.3};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
      </rect>,
    );
  }

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <pattern id="wb-dots" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="9" cy="9" r="1.8" fill={line} opacity={dark ? 0.14 : 0.1} />
        </pattern>
        <pattern id="wb-screen" width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="3.5" cy="3.5" r="1.3" fill="#000000" opacity="0.14" />
        </pattern>
        <filter id="wb-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <filter id="wb-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* ── Paper + riso blobs ── */}
      <rect width="1200" height="900" fill={p.paper} />
      <g style={{ mixBlendMode: blend }}>
        <circle cx="980" cy="250" r="230" fill={p.inkA} opacity={dark ? 0.35 : 0.5}>
          <animate attributeName="cx" values="980;1000;980" dur="8s" repeatCount="indefinite" {...spline(2)} keyTimes="0;0.5;1" />
        </circle>
        <circle cx="210" cy="660" r="250" fill={p.inkB} opacity={dark ? 0.35 : 0.45}>
          <animate attributeName="cy" values="660;636;660" dur="8s" repeatCount="indefinite" {...spline(2)} keyTimes="0;0.5;1" />
        </circle>
        <circle cx="980" cy="250" r="230" fill="url(#wb-screen)" />
        <circle cx="210" cy="660" r="250" fill="url(#wb-screen)" />
      </g>
      <rect width="1200" height="900" fill="url(#wb-dots)" />

      {/* Sparkles */}
      {[
        [130, 320, 0],
        [1090, 520, 1],
        [520, 120, 2],
        [1040, 760, 3],
      ].map(([x, y, k]) => (
        <path key={k} d={`M${x},${y - 14} Q${x + 2},${y - 2} ${x + 14},${y} Q${x + 2},${y + 2} ${x},${y + 14} Q${x - 2},${y + 2} ${x - 14},${y} Q${x - 2},${y - 2} ${x},${y - 14}Z`} fill={k % 2 ? p.pop : p.inkA} stroke={ink} strokeWidth={1.5}>
          <animate attributeName="opacity" values="0.2;1;0.2" dur="2s" begin={`-${k * 0.5}s`} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="rotate" values={`0 ${x} ${y};90 ${x} ${y}`} dur="4s" begin={`-${k}s`} repeatCount="indefinite" />
        </path>
      ))}

      {/* ── The board ── */}
      {/* cast shadow */}
      <polygon points={poly([[-2, 8, -0.6], [10, 8, -0.6], [11.5, 9.6, -0.6], [-0.5, 9.6, -0.6]])} fill={ink} opacity={0.22} filter="url(#wb-blur)" />
      {/* slab with a hard misregistered pink under-pass */}
      <g transform="translate(10 8)" opacity={0.9} style={{ mixBlendMode: blend }}>
        <Box x={-2} y={0} z={-0.6} w={12} d={8} h={0.6} color={p.inkA} u={U} top={false} ink={{ strokeWidth: 0 }} />
      </g>
      <Box x={-2} y={0} z={-0.6} w={12} d={8} h={0.6} color={p.board} u={U} ink={{ stroke: ink, strokeWidth: 2 }} />
      {/* avatar strip tint */}
      <polygon points={poly([[-2, 0, 0], [0, 0, 0], [0, 8, 0], [-2, 8, 0]])} fill={shade(p.board, -0.06)} stroke={ink} strokeWidth={1.4} />
      {/* today column (Wed) highlight */}
      <polygon points={poly([[4, 0, 0], [6, 0, 0], [6, 8, 0], [4, 8, 0]])} fill={p.pop} opacity={0.55} style={{ mixBlendMode: blend }}>
        <animate attributeName="opacity" values="0.4;0.65;0.4" dur="2s" repeatCount="indefinite" />
      </polygon>
      {/* grid lines */}
      <g stroke={ink} strokeWidth={1.2} opacity={0.35}>
        {[2, 4, 6, 8].map((x) => (
          <polyline key={`c${x}`} points={poly([[x, 0, 0], [x, 8, 0]])} fill="none" />
        ))}
        {[2, 4, 6].map((y) => (
          <polyline key={`r${y}`} points={poly([[-2, y, 0], [10, y, 0]])} fill="none" />
        ))}
      </g>

      {/* Header rail with day labels on its front face */}
      <Box x={0} y={-0.5} z={0} w={10} d={0.5} h={1.7} color={dark ? p.board : '#FBF7EF'} u={U} ink={{ stroke: ink, strokeWidth: 2 }} />
      <polygon points={poly([[0, 0, 1.2], [10, 0, 1.2], [10, 0, 1.7], [0, 0, 1.7]])} fill={p.inkA} stroke={ink} strokeWidth={1.5} />
      {/* today's label gets a highlighter swipe */}
      <polygon points={poly([[4.2, 0, 0.2], [5.8, 0, 0.2], [5.8, 0, 0.85], [4.2, 0, 0.85]])} fill={p.pop} stroke={ink} strokeWidth={1.2} />
      {DAYS.map((d, i) => {
        const [tx, ty] = S([i * 2 + 0.55, 0, 0.35]);
        return (
          <g key={d} transform={`translate(${tx} ${ty}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
            <text x="0" y="0" fontFamily={FONTS.majormono} fontSize={26} fill={dark && i !== 2 ? '#F4EFE6' : '#1F2A6B'}>
              {d}
            </text>
          </g>
        );
      })}
      <g transform={`translate(${header[0] + 8} ${header[1] + 10}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
        <text x="0" y="0" fontFamily={FONTS.majormono} fontSize={15} fill="#FBF7EF">
          week 52 · overlap
        </text>
      </g>

      {/* ── Rows, back to front ── */}
      {/* row 0: Priya — Wed–Fri, Lisbon */}
      <Teammate y={1} c={people[0]} ink={ink} k={0} />
      <Block row={0} from={2} to={4} c={p.inkA} ink={ink} />
      {/* row 1: Marcus — Mon–Tue offsite; birthday on Fri */}
      <Teammate y={3} c={people[1]} ink={ink} k={1} />
      <Block row={1} from={0} to={1} c={p.inkB} ink={ink} />
      {/* row 2: Jun — Tue–Thu parental leave, overprinting Ana's Wed–Thu half-days */}
      <Teammate y={5} c={people[2]} ink={ink} k={2} />
      <Block row={2} from={1} to={3} c={p.inkB} ink={ink} />
      <Box x={4.15} y={4.85} z={0.32} w={3.7} d={0.6} h={0.2} color={p.inkA} u={U} ink={{ stroke: ink, strokeWidth: 1.2 }} />
      <Box x={4.15} y={4.85} z={0.52} w={3.7} d={0.3} h={0.02} color={violet} u={U} ink={{ strokeWidth: 0 }} />
      {/* row 3: Ana — a new sick-day request drops into Monday */}
      <Teammate y={7} c={people[3]} ink={ink} k={3} />
      <polygon points={poly([[0.15, 6.45, 0.01], [3.85, 6.45, 0.01], [3.85, 7.55, 0.01], [0.15, 7.55, 0.01]])} fill="none" stroke={ink} strokeWidth={2} strokeDasharray="7 6" opacity={0.7}>
        <animate attributeName="stroke-dashoffset" values="0;-26" dur="1s" repeatCount="indefinite" />
      </polygon>
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 -56;0 -56;0 0;0 -8;0 0;0 0;0 -56" keyTimes="0;0.18;0.26;0.29;0.32;0.86;0.96" dur={`${LOOP}s`} repeatCount="indefinite" />
        <Block row={3} from={0} to={1} c={p.inkA} ink={ink} h={0.36} />
      </g>

      {/* ── Birthday cake on Friday (row 1): the moment ── */}
      <g transform={`translate(${cake[0]} ${cake[1] + 14})`}>
        <g>
          <animateTransform
            attributeName="transform"
            type="scale"
            values="1;1;1.25;0.92;1;1"
            keyTimes={`0;${popAt - 0.01};${popAt + 0.03};${popAt + 0.06};${popAt + 0.1};1`}
            dur={`${LOOP}s`}
            repeatCount="indefinite"
          />
          <g transform={`translate(${OX - cake[0]} ${OY - cake[1] - 14})`}>
            <IsoCylinder x={9} y={3} z={0} r={0.7} h={0.55} color={dark ? '#F4EFE6' : '#FBF7EF'} u={U} ink={{ stroke: ink, strokeWidth: 1.6 }} />
            <IsoCylinder x={9} y={3} z={0.55} r={0.48} h={0.45} color={p.inkA} u={U} ink={{ stroke: ink, strokeWidth: 1.6 }} />
            <IsoCylinder x={9} y={3} z={1} r={0.06} h={0.5} color={p.pop} u={U} ink={{ stroke: ink, strokeWidth: 1.2 }} />
          </g>
        </g>
      </g>
      {(() => {
        const [fx, fy] = S([9, 3, 1.68]);
        return (
          <g>
            <ellipse cx={fx} cy={fy} rx="6" ry="10" fill={p.pop} stroke={ink} strokeWidth={1.4} filter="url(#wb-glow)">
              <animate attributeName="ry" values="10;12;9;11;10" dur="1s" repeatCount="indefinite" />
            </ellipse>
            {/* pop ring */}
            <ellipse cx={fx} cy={fy + 30} rx="20" ry="10" fill="none" stroke={p.pop} strokeWidth="4" opacity="0">
              <animate attributeName="rx" values="20;20;150;150" keyTimes={kt(popAt, popAt + 0.12)} dur={`${LOOP}s`} repeatCount="indefinite" />
              <animate attributeName="ry" values="10;10;75;75" keyTimes={kt(popAt, popAt + 0.12)} dur={`${LOOP}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0;0.95;0;0" keyTimes={kt(popAt, popAt + 0.12)} dur={`${LOOP}s`} repeatCount="indefinite" />
            </ellipse>
          </g>
        );
      })()}
      {confetti}

      {/* ── Paper plane taking off from Priya's holiday ── */}
      <g>
        <animateMotion dur={`${LOOP}s`} repeatCount="indefinite" rotate="auto" path={`M${S([8, 1, 0.5]).join(',')} C 900,180 1120,300 1060,420 S 760,470 760,300 S 860,140 ${S([8, 1, 0.5]).join(',')}`} />
        <g transform="scale(1.3)">
          <path d="M18,0 L-14,-12 L-6,0 Z" fill="#FBF7EF" stroke={ink} strokeWidth={1.6} strokeLinejoin="round" />
          <path d="M18,0 L-14,10 L-6,0 Z" fill={p.inkB} stroke={ink} strokeWidth={1.6} strokeLinejoin="round" />
        </g>
      </g>

      {/* ── Time-zone clocks ── */}
      <Clock x={170} y={170} r={40} label="sf 09:00" dur={4} p={p} k={0} />
      <Clock x={300} y={115} r={34} label="ldn 17:00" dur={2} p={p} k={1} />
      <Clock x={420} y={185} r={30} label="tyo 02:00" dur={1} p={p} k={2} />

      {/* ── Slack digest bubble ── */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur="4s" repeatCount="indefinite" {...spline(2)} keyTimes="0;0.5;1" />
        <rect x={786} y={726} width={376} height={78} rx={20} fill={ink} />
        <rect x={780} y={720} width={376} height={78} rx={20} fill={dark ? shade(p.board, 0.1) : '#FBF7EF'} stroke={ink} strokeWidth={3} />
        <path d={`M830,722 L846,692 L860,722`} fill={dark ? shade(p.board, 0.1) : '#FBF7EF'} stroke={ink} strokeWidth={3} strokeLinejoin="round" />
        <rect x={800} y={740} width={38} height={38} rx={10} fill={p.inkA} />
        <text x={819} y={767} textAnchor="middle" fontFamily={FONTS.syne} fontWeight={800} fontSize={22} fill="#FBF7EF">
          o
        </text>
        <text x={852} y={752} fontFamily={FONTS.majormono} fontSize={13} fill={line} opacity={0.75}>
          #general · mon 9:00
        </text>
        <text x={852} y={778} fontFamily={FONTS.bricolage} fontWeight={700} fontSize={20} fill={line}>
          {p.digest}
        </text>
        <circle cx={1146} cy={726} r={9} fill={p.inkA} stroke={ink} strokeWidth={2}>
          <animate attributeName="r" values="9;11;9" dur="1s" repeatCount="indefinite" />
        </circle>
      </g>
    </svg>
  );
}
