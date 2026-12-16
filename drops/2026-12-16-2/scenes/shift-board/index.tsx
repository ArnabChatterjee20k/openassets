import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { IsoBox, IsoCylinder, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Shift Board',
  description:
    'Landing-page hero for Ensemble: a giant isometric kanban board on a lemon plinth where little robot teammates carry cards from Inbox to On it to Done. A card drops from the intake chute, a rubber stamp slams DONE with a burst, toasts bob and status lights blink. Loops seamlessly.',
  tags: ['hero', 'isometric', 'kanban', 'ai agents', 'animated svg', 'neo-brutalist'],
};

// Every SMIL duration divides this loop (8, 4, 2, 1, 0.5 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 8 };

export const schema = z.object({
  inbox: text('Column 1').default('Inbox'),
  doing: text('Column 2').default('On it'),
  done: text('Column 3').default('Done'),
  toast1: text('Toast 1').default('Iris closed ticket #4821'),
  toast2: text('Toast 2').default('Vera filed 3 receipts'),
  toast3: text('Toast 3').default('Otto booked a demo · Thu'),
  background: color().default('#FFFDF2'),
  dots: color('Dot grid').default('#000000'),
  plinth: color('Plinth').default('#FFE45C'),
  board: color('Board').default('#FFFFFF'),
  ink: color('Ink').default('#000000'),
  shadow: color('Hard shadow').default('#000000'),
  accent: color().default('#FF5C8A'),
  accent2: color('Second accent').default('#5C8AFF'),
  pop: color('Status light').default('#00D1A0'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'night-shift': { background: '#17142A', dots: '#8C84C9', plinth: '#5C8AFF', board: '#F4F1FF', shadow: '#05040C', accent: '#FF5C8A', accent2: '#FFE45C', pop: '#00F0B0' },
  riso: { background: '#F4EFE6', dots: '#1F2A6B', plinth: '#FFE800', board: '#FBF8F2', ink: '#1F2A6B', shadow: '#1F2A6B', accent: '#FF48B0', accent2: '#0078BF', pop: '#00A95C' },
  bauhaus: { background: '#F2EBDD', dots: '#111111', plinth: '#F2B90F', board: '#FBF7EE', ink: '#111111', shadow: '#111111', accent: '#D9381E', accent2: '#1D4E9E', pop: '#1D4E9E' },
  'ink-gold': { background: '#0D0D0F', dots: '#6E6A62', plinth: '#C9A45C', board: '#F3EDE2', ink: '#0D0D0F', shadow: '#000000', accent: '#C9A45C', accent2: '#6E6A62', pop: '#E8D9B5' },
};

type P = z.infer<typeof schema>;

const U = 40;
const LOOP = scene.loop;
const OX = 514;
const OY = 226;
const C30 = Math.cos(Math.PI / 6);
const SW = 2.4; // outline weight

const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const f2 = (n: number) => n.toFixed(1);

// Board layout (world units). Lanes run along y; cards sit in rows.
const BW = 15;
const BD = 10;
const BH = 0.6;
const TOP = BH;
const LANES = [0.5, 5.4, 10.3]; // lane x starts, each 4.2 wide
const LANE_W = 4.2;
const CARD_W = 3.4;
const CARD_D = 1.3;
const CARD_H = 0.12;
const ROW_SLOT = 2.0;
const WALK_Y = 3.95;
const cx = (lane: number) => LANES[lane] + LANE_W / 2;

// The story timeline is offset so the stamp's slam lands just past mid-loop
// and the poster frame (t = 0) catches a bot mid-carry.
const anim = { repeatCount: 'indefinite', dur: `${LOOP}s`, begin: '-2.2s' } as const;

/** Text lying flat on the board's top plane, running along +x. */
function TopText({ x, y, z = TOP, size, fill, weight = 700, family = FONTS.familjen, spacing = 0, rotate = 0, children }: { x: number; y: number; z?: number; size: number; fill: string; weight?: number; family?: string; spacing?: number; rotate?: number; children: ReactNode }) {
  const [sx, sy] = S([x, y, z]);
  return (
    <g transform={`translate(${f2(sx)} ${f2(sy)}) matrix(${C30} 0.5 ${-C30} 0.5 0 0) rotate(${rotate})`}>
      <text x="0" y="0" fontFamily={family} fontWeight={weight} fontSize={size} letterSpacing={spacing} fill={fill}>
        {children}
      </text>
    </g>
  );
}

/** A task card lying on a lane. `kind` picks its top decoration. */
function Card({ x, y, p, stripe, progress, check }: { x: number; y: number; p: P; stripe: string; progress?: { from: number; to: number; seed: number }; check?: boolean }) {
  const z = TOP + CARD_H;
  const [ax, ay] = S([x + CARD_W - 0.45, y + 0.62, z]);
  return (
    <g>
      <IsoBox x={x} y={y} z={TOP} w={CARD_W} d={CARD_D} h={CARD_H} color={p.board} u={U} ink={{ stroke: p.ink, strokeWidth: 1.8 }} />
      <polygon points={poly([[x, y, z], [x + 0.32, y, z], [x + 0.32, y + CARD_D, z], [x, y + CARD_D, z]])} fill={stripe} stroke={p.ink} strokeWidth="1.4" strokeLinejoin="round" />
      <polyline points={poly([[x + 0.6, y + 0.38, z], [x + 2.5, y + 0.38, z]])} stroke={p.ink} strokeWidth="3" strokeLinecap="round" />
      <polyline points={poly([[x + 0.6, y + 0.78, z], [x + 1.9, y + 0.78, z]])} stroke={shade(p.ink, 0.6)} strokeWidth="2.4" strokeLinecap="round" opacity="0.6" />
      {progress && (
        <g>
          <polyline points={poly([[x + 0.6, y + 1.08, z], [x + 2.5, y + 1.08, z]])} stroke={shade(p.ink, 0.85)} strokeWidth="3.4" strokeLinecap="round" />
          <polyline points={poly([[x + 0.6, y + 1.08, z], [x + 2.5, y + 1.08, z]])} stroke={p.pop} strokeWidth="3.4" strokeLinecap="round" pathLength={100} strokeDasharray="100 100">
            <animate attributeName="stroke-dashoffset" values={`${100 - progress.from};${100 - progress.to};${100 - progress.from}`} keyTimes="0;0.85;1" dur={`${progress.seed}s`} repeatCount="indefinite" />
          </polyline>
        </g>
      )}
      {check ? (
        <g transform={`translate(${f2(ax)} ${f2(ay)})`}>
          <ellipse rx="10" ry="6" fill={p.pop} stroke={p.ink} strokeWidth="1.6" />
          <path d="M-4.5 0 L-1 2.5 L5 -2.5" stroke={p.ink} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : (
        <ellipse cx={ax} cy={ay} rx="8" ry="4.8" fill={stripe} stroke={p.ink} strokeWidth="1.6" />
      )}
    </g>
  );
}

/** Dashed drop-zone outline on a lane. */
function Slot({ x, y, p }: { x: number; y: number; p: P }) {
  return <polygon points={poly([[x, y, TOP], [x + CARD_W, y, TOP], [x + CARD_W, y + CARD_D, TOP], [x, y + CARD_D, TOP]])} fill="none" stroke={p.ink} strokeWidth="1.6" strokeDasharray="6 5" opacity="0.45" />;
}

/** Card drawn relative to a local origin (for carried / dropped cards). */
function LooseCard({ p, stripe, dx = 0, dy = 0, dz = 0 }: { p: P; stripe: string; dx?: number; dy?: number; dz?: number }) {
  const x = dx - CARD_W / 2;
  const y = dy - CARD_D / 2;
  const z = dz + CARD_H;
  return (
    <g>
      <IsoBox x={x} y={y} z={dz} w={CARD_W} d={CARD_D} h={CARD_H} color={p.board} u={U} ink={{ stroke: p.ink, strokeWidth: 1.8 }} />
      <polygon points={poly([[x, y, z], [x + 0.32, y, z], [x + 0.32, y + CARD_D, z], [x, y + CARD_D, z]])} fill={stripe} stroke={p.ink} strokeWidth="1.4" />
      <polyline points={poly([[x + 0.6, y + 0.38, z], [x + 2.5, y + 0.38, z]])} stroke={p.ink} strokeWidth="3" strokeLinecap="round" />
      <polyline points={poly([[x + 0.6, y + 0.78, z], [x + 1.9, y + 0.78, z]])} stroke={p.ink} strokeWidth="2.4" strokeLinecap="round" opacity="0.35" />
    </g>
  );
}

/** A little robot teammate, feet at the local origin. */
function Bot({ p, body, carry, carryVis, seed }: { p: P; body: string; carry?: string; carryVis?: { values: string; keyTimes: string }; seed: number }) {
  return (
    <g transform="scale(1.45)">
      <ellipse cx="0" cy="2" rx="20" ry="8" fill={p.shadow} opacity="0.25" />
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -4;0 0" dur="0.5s" begin={`-${seed * 0.25}s`} repeatCount="indefinite" />
        {/* legs */}
        <rect x="-10" y="-12" width="7" height="13" rx="3" fill={p.ink} />
        <rect x="3" y="-12" width="7" height="13" rx="3" fill={p.ink} />
        {/* body */}
        <rect x="-15" y="-36" width="30" height="26" rx="8" fill={body} stroke={p.ink} strokeWidth={SW} />
        <circle cx="0" cy="-23" r="4" fill={p.board} stroke={p.ink} strokeWidth="1.8" />
        {/* arms up, holding whatever is overhead */}
        <path d="M-15 -30 L-24 -46 L-22 -72" stroke={p.ink} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M15 -30 L24 -46 L22 -72" stroke={p.ink} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {/* head */}
        <rect x="-17" y="-64" width="34" height="27" rx="9" fill={p.board} stroke={p.ink} strokeWidth={SW} />
        <rect x="-12" y="-58" width="24" height="14" rx="6" fill={p.ink} />
        <g fill={p.pop}>
          <rect x="-8" y="-54" width="5" height="6" rx="2.5">
            <animate attributeName="height" values="6;6;1;6;6" keyTimes="0;0.6;0.65;0.7;1" dur="4s" begin={`-${seed}s`} repeatCount="indefinite" />
          </rect>
          <rect x="3" y="-54" width="5" height="6" rx="2.5">
            <animate attributeName="height" values="6;6;1;6;6" keyTimes="0;0.6;0.65;0.7;1" dur="4s" begin={`-${seed}s`} repeatCount="indefinite" />
          </rect>
        </g>
        <line x1="0" y1="-64" x2="0" y2="-72" stroke={p.ink} strokeWidth="2.5" />
        <circle cx="0" cy="-74" r="4" fill={body} stroke={p.ink} strokeWidth="1.8">
          <animate attributeName="fill" values={`${body};${p.pop};${body}`} dur="1s" begin={`-${seed * 0.5}s`} repeatCount="indefinite" />
        </circle>
        {carry && carryVis && (
          <g opacity="0" transform="translate(0 -66) scale(0.72)">
            <animate attributeName="opacity" values={carryVis.values} keyTimes={carryVis.keyTimes} calcMode="discrete" {...anim} />
            <LooseCard p={p} stripe={carry} />
          </g>
        )}
      </g>
    </g>
  );
}

function Sparkle({ x, y, r, fill, ink, begin }: { x: number; y: number; r: number; fill: string; ink: string; begin: number }) {
  const k = r * 0.28;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0,${-r} Q${k},${-k} ${r},0 Q${k},${k} 0,${r} Q${-k},${k} ${-r},0 Q${-k},${-k} 0,${-r} Z`} fill={fill} stroke={ink} strokeWidth="2" strokeLinejoin="round">
        <animateTransform attributeName="transform" type="scale" values="1;0.55;1" dur="2s" begin={`-${begin}s`} repeatCount="indefinite" />
      </path>
    </g>
  );
}

/** Brutalist notification toast with a hard offset shadow; bobs gently. */
function Toast({ x, y, w, title, sub, dot, p, begin }: { x: number; y: number; w: number; title: string; sub: string; dot: string; p: P; begin: number }) {
  if (!title) return null;
  return (
    <g>
      <animateTransform attributeName="transform" type="translate" values="0 0;0 -8;0 0" dur="4s" begin={`-${begin}s`} repeatCount="indefinite" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" keyTimes="0;0.5;1" />
      <rect x={x + 7} y={y + 7} width={w} height="62" rx="12" fill={p.shadow} />
      <rect x={x} y={y} width={w} height="62" rx="12" fill={p.board} stroke={p.ink} strokeWidth={SW} />
      <circle cx={x + 30} cy={y + 31} r="15" fill={dot} stroke={p.ink} strokeWidth="2" />
      <path d={`M${x + 23},${y + 31} l5,5 l9,-10`} stroke={p.ink} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <text x={x + 56} y={y + 29} fontFamily={FONTS.familjen} fontWeight={700} fontSize="17" fill={p.ink === p.board ? '#000' : p.ink}>
        {title}
      </text>
      <text x={x + 56} y={y + 48} fontFamily={FONTS.familjen} fontWeight={500} fontSize="13" fill={p.ink} opacity="0.6">
        {sub}
      </text>
    </g>
  );
}

function burst(cx0: number, cy0: number, R: number, r: number, n: number) {
  return Array.from({ length: n * 2 }, (_, i) => {
    const a = -Math.PI / 2 + (i / (n * 2)) * Math.PI * 2;
    const k = i % 2 ? r : R;
    return `${f2(cx0 + Math.cos(a) * k)},${f2(cy0 + Math.sin(a) * k * 0.6)}`;
  }).join(' ');
}

export default function ShiftBoard(p: P) {
  const laneFill = [shade(p.plinth, 0.55), shade(p.accent2, 0.75), shade(p.pop, 0.75)];
  const stripes = [p.accent, p.accent2, p.plinth, p.pop];
  const [g0x, g0y] = S([cx(0), WALK_Y, TOP]);
  const [g1x, g1y] = S([cx(1), WALK_Y, TOP]);
  const [g2x, g2y] = S([cx(2), WALK_Y, TOP]);
  const doneSlot: P3 = [cx(2), ROW_SLOT + CARD_D / 2, TOP + CARD_H];
  const [dsx, dsy] = S(doneSlot);
  const lightOn = p.background !== '#FFFDF2';

  // Timeline (fractions of the loop): card drops 0–0.1; bot A carries it
  // Inbox → On it 0.15–0.42 and drops at 0.45; bot B picks it up at 0.55,
  // carries it to Done by 0.78; the stamp slams at 0.815 (the moment);
  // the stamped card is filed away 0.92–1.
  const kt = (a: number[]) => a.map((n) => n.toFixed(3)).join(';');

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <pattern id="sb-dots" width="26" height="26" patternUnits="userSpaceOnUse">
          <circle cx="13" cy="13" r="1.6" fill={p.dots} opacity="0.22" />
        </pattern>
        <filter id="sb-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* ── Backdrop: paper, dot grid, flat poster shapes ── */}
      <rect width="1200" height="900" fill={p.background} />
      <rect width="1200" height="900" fill="url(#sb-dots)" />
      <circle cx="1000" cy="200" r="150" fill={p.shadow} transform="translate(14 14)" />
      <circle cx="1000" cy="200" r="150" fill={p.accent} stroke={p.ink} strokeWidth="3" />
      {/* spinning automation cog on the sun */}
      <g transform="translate(1000 200)">
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0;360" {...anim} />
          {Array.from({ length: 10 }, (_, i) => (
            <rect key={i} x="-11" y="-86" width="22" height="26" rx="4" fill={p.board} stroke={p.ink} strokeWidth={SW} transform={`rotate(${i * 36})`} />
          ))}
          <circle r="66" fill={p.board} stroke={p.ink} strokeWidth={SW} />
          <circle r="26" fill={p.accent} stroke={p.ink} strokeWidth={SW} />
        </g>
      </g>
      <rect x="70" y="250" width="150" height="150" fill={p.shadow} transform="translate(12 12) rotate(-10 145 325)" />
      <rect x="70" y="250" width="150" height="150" fill={p.accent2} stroke={p.ink} strokeWidth="3" transform="rotate(-10 145 325)" />
      <Sparkle x={300} y={210} r={20} fill={p.plinth} ink={p.ink} begin={0} />
      <Sparkle x={1120} y={420} r={16} fill={p.pop} ink={p.ink} begin={0.7} />
      <Sparkle x={760} y={90} r={14} fill={p.board} ink={p.ink} begin={1.3} />

      <Toast x={40} y={96} w={330} title={p.toast1} sub="Support · just now" dot={p.pop} p={p} begin={0} />

      <g transform={`translate(${OX} ${OY})`}>
        {/* ── Plinth with a hard offset shadow ── */}
        <polygon points={poly([[-0.8, -0.8, -1.2], [15.8, -0.8, -1.2], [15.8, 10.8, -1.2], [-0.8, 10.8, -1.2]])} fill={p.shadow} transform="translate(18 18)" />
        <polygon points={poly([[15.8, -0.8, -1.2], [15.8, 10.8, -1.2], [15.8, 10.8, 0], [-0.8, 10.8, 0], [-0.8, 10.8, -1.2]])} fill={p.shadow} transform="translate(18 18)" />
        <IsoBox x={-0.8} y={-0.8} z={-1.2} w={16.6} d={11.6} h={1.2} color={p.plinth} u={U} ink={{ stroke: p.ink, strokeWidth: SW }} />
        {/* plinth front label */}
        {(() => {
          const [lx, ly] = S([0.4, 10.8, -0.88]);
          return (
            <g transform={`translate(${f2(lx)} ${f2(ly)}) matrix(${C30} 0.5 0 1 0 0)`}>
              <text x="0" y="0" fontFamily={FONTS.italiana} fontSize="22" letterSpacing="5" fill={p.ink}>
                ENSEMBLE · SHIFT BOARD
              </text>
            </g>
          );
        })()}
        {/* ── The board ── */}
        <IsoBox x={0} y={0} w={BW} d={BD} h={BH} color={p.board} u={U} ink={{ stroke: p.ink, strokeWidth: SW }} />
        {/* lanes */}
        {LANES.map((lx, i) => (
          <polygon key={i} points={poly([[lx, 1.5, TOP], [lx + LANE_W, 1.5, TOP], [lx + LANE_W, 9.5, TOP], [lx, 9.5, TOP]])} fill={laneFill[i]} stroke={p.ink} strokeWidth="1.8" strokeLinejoin="round" />
        ))}
        {/* column headers: tab signs standing on the board's back edge */}
        {[p.inbox, p.doing, p.done].map((label, i) => {
          const lx = LANES[i];
          const counts = ['12', '3', '128'];
          const plane = 0.42;
          const [tx, ty] = S([lx + 0.95, plane, TOP + 0.55]);
          const [cx0, cy0] = S([lx + 3.8, plane, TOP + 1.15]);
          const [dx, dy] = S([lx + 0.55, plane, TOP + 0.85]);
          return (
            <g key={i}>
              <IsoBox x={lx + 0.2} y={0.2} z={TOP} w={3.8} d={0.22} h={1.6} color={p.board} u={U} ink={{ stroke: p.ink, strokeWidth: SW }} />
              <IsoBox x={lx + 0.2} y={0.2} z={TOP + 1.6} w={3.8} d={0.22} h={0.3} color={[p.plinth, p.accent2, p.pop][i]} u={U} ink={{ stroke: p.ink, strokeWidth: SW }} />
              <ellipse cx={dx} cy={dy} rx="7" ry="9" fill={i === 1 ? p.accent : p.pop} stroke={p.ink} strokeWidth="1.8">
                <animate attributeName="opacity" values="1;0.25;1" dur={i === 1 ? '1s' : '2s'} begin={`-${i * 0.4}s`} repeatCount="indefinite" />
              </ellipse>
              <g transform={`translate(${f2(tx)} ${f2(ty)}) matrix(${C30} 0.5 0 1 0 0)`}>
                <text fontFamily={FONTS.bodoni} fontStyle="italic" fontWeight={900} fontSize="34" fill={p.ink === p.board ? '#000' : p.ink}>
                  {label}
                </text>
              </g>
              <g transform={`translate(${f2(cx0)} ${f2(cy0)}) matrix(${C30} 0.5 0 1 0 0)`}>
                <text fontFamily={FONTS.familjen} fontWeight={700} fontSize="17" textAnchor="end" fill={p.ink} opacity="0.55">
                  {counts[i]}
                </text>
              </g>
            </g>
          );
        })}
        {/* toolbar dots on the board's right face */}
        {[0, 1, 2].map((i) => {
          const [tx, ty] = S([BW, 0.6 + i * 0.6, 0.3]);
          return <ellipse key={i} cx={tx} cy={ty} rx="4" ry="5.5" fill={[p.accent, p.plinth, p.pop][i]} stroke={p.ink} strokeWidth="1.4" />;
        })}

        {/* row-slot drop zones */}
        {LANES.map((lx, i) => (
          <Slot key={i} x={lx + 0.4} y={ROW_SLOT} p={p} />
        ))}

        {/* incoming card: falls out of the chute into Inbox */}
        <g opacity="0">
          <animate attributeName="opacity" values="1;0" keyTimes="0;0.15" calcMode="discrete" {...anim} />
          <animateTransform attributeName="transform" type="translate" values="0 -440;0 -440;0 0;0 -12;0 0;0 0" keyTimes={kt([0, 0.02, 0.08, 0.1, 0.12, 1])} {...anim} />
          <Card x={LANES[0] + 0.4} y={ROW_SLOT} p={p} stripe={p.accent} />
        </g>
        {/* hand-off card on On it */}
        <g opacity="0">
          <animate attributeName="opacity" values="0;1;0" keyTimes={kt([0, 0.45, 0.55])} calcMode="discrete" {...anim} />
          <Card x={LANES[1] + 0.4} y={ROW_SLOT} p={p} stripe={p.accent} />
        </g>
        {/* the moment: impact burst + shock ring behind the stamped card */}
        <g opacity="0" transform={`translate(${f2(dsx)} ${f2(dsy)})`}>
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={kt([0, 0.814, 0.815, 0.9, 1])} {...anim} />
          <polygon points={burst(0, 0, 200, 136, 16)} fill={p.plinth} stroke={p.ink} strokeWidth={SW} strokeLinejoin="round">
            <animateTransform attributeName="transform" type="scale" values="0.5;0.5;1.1;1.1" keyTimes={kt([0, 0.815, 0.87, 1])} {...anim} />
          </polygon>
        </g>
        <ellipse cx={dsx} cy={dsy} rx="60" ry="35" fill="none" stroke={p.ink} strokeWidth="3" opacity="0">
          <animate attributeName="opacity" values="0;0;0.9;0;0" keyTimes={kt([0, 0.814, 0.815, 0.9, 1])} {...anim} />
          <animate attributeName="rx" values="60;60;210;210" keyTimes={kt([0, 0.815, 0.9, 1])} {...anim} />
          <animate attributeName="ry" values="35;35;120;120" keyTimes={kt([0, 0.815, 0.9, 1])} {...anim} />
        </ellipse>
        {/* finished card on Done, stamped, then filed away */}
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={kt([0, 0.779, 0.78, 0.92, 0.99, 1])} {...anim} />
          <animateTransform attributeName="transform" type="translate" values="0 0;0 0;-30 -18;-30 -18" keyTimes={kt([0, 0.92, 0.99, 1])} {...anim} />
          <Card x={LANES[2] + 0.4} y={ROW_SLOT} p={p} stripe={p.accent} />
          <g opacity="0">
            <animate attributeName="opacity" values="0;1" keyTimes={kt([0, 0.815])} calcMode="discrete" {...anim} />
            <TopText x={LANES[2] + 1.05} y={ROW_SLOT + 1.05} z={TOP + CARD_H} size={34} fill={p.accent} family={FONTS.bodoni} weight={900} rotate={-8}>
              <tspan fontStyle="italic">Done.</tspan>
            </TopText>
          </g>
        </g>

        {/* ── Intake chute over Inbox ── */}
        <IsoCylinder x={cx(0)} y={ROW_SLOT + CARD_D / 2} z={5.6} r={1.45} h={14} color={p.accent2} u={U} ink={{ stroke: p.ink, strokeWidth: SW }} />
        <IsoCylinder x={cx(0)} y={ROW_SLOT + CARD_D / 2} z={5.3} r={1.7} h={0.55} color={shade(p.accent2, -0.1)} u={U} ink={{ stroke: p.ink, strokeWidth: SW }} />
        {(() => {
          const [mx, my] = S([cx(0), ROW_SLOT + CARD_D / 2, 5.3]);
          return <ellipse cx={mx} cy={my} rx={1.7 * U * 1.2247 * 0.82} ry={1.7 * U * 0.7071 * 0.82} fill={p.shadow} opacity="0.75" />;
        })()}

        {/* ── Rubber stamp over Done ── */}
        <g>
          <animateTransform attributeName="transform" type="translate" values="159 12;159 12;0 -150;0 0;0 6;0 0;0 -120;159 12;159 12" keyTimes={kt([0, 0.74, 0.795, 0.815, 0.825, 0.85, 0.88, 0.95, 1])} {...anim} />
          <IsoBox x={doneSlot[0] - 1.35} y={doneSlot[1] - 0.55} z={TOP + CARD_H} w={2.7} d={1.1} h={0.18} color={p.accent} u={U} ink={{ stroke: p.ink, strokeWidth: 1.8 }} />
          <IsoBox x={doneSlot[0] - 1.45} y={doneSlot[1] - 0.65} z={TOP + CARD_H + 0.18} w={2.9} d={1.3} h={0.7} color={p.board} u={U} ink={{ stroke: p.ink, strokeWidth: SW }} />
          <IsoCylinder x={doneSlot[0]} y={doneSlot[1]} z={TOP + CARD_H + 0.88} r={0.32} h={1.5} color={p.accent2} u={U} ink={{ stroke: p.ink, strokeWidth: SW }} />
          {(() => {
            const [kx, ky] = S([doneSlot[0], doneSlot[1], TOP + CARD_H + 2.6]);
            return <ellipse cx={kx} cy={ky} rx="28" ry="21" fill={p.plinth} stroke={p.ink} strokeWidth={SW} />;
          })()}
        </g>

        {/* ── Bots on the walkway ── */}
        <g>
          <animateMotion path={`M${f2(g0x)},${f2(g0y)} L${f2(g1x)},${f2(g1y)}`} keyPoints="0;0;1;1;0;0" keyTimes={kt([0, 0.15, 0.42, 0.47, 0.75, 1])} calcMode="linear" {...anim} />
          <Bot p={p} body={p.accent} carry={p.accent} carryVis={{ values: '0;1;0', keyTimes: kt([0, 0.15, 0.45]) }} seed={0} />
        </g>
        <g>
          <animateMotion
            path={`M${f2(g1x)},${f2(g1y)} L${f2(g2x)},${f2(g2y)}`}
            keyPoints={kt([0.3, 0.3, 0, 0, 1, 1, 0.3])}
            keyTimes={kt([0, 0.5, 0.55, 0.56, 0.78, 0.86, 1])}
            calcMode="linear"
            {...anim}
          />
          <Bot p={p} body={p.accent2} carry={p.accent} carryVis={{ values: '0;1;0', keyTimes: kt([0, 0.55, 0.78]) }} seed={1.3} />
        </g>

        {/* ── Rows of cards in front of the walkway ── */}
        {[4.6, 6.2, 7.8].map((y, r) => (
          <g key={y}>
            <Card x={LANES[0] + 0.4} y={y} p={p} stripe={stripes[(r + 1) % 4]} />
            {r < 2 ? <Card x={LANES[1] + 0.4} y={y} p={p} stripe={stripes[(r + 2) % 4]} progress={{ from: 20 + r * 25, to: 80 + r * 10, seed: r ? 4 : 8 }} /> : <Slot x={LANES[1] + 0.4} y={y} p={p} />}
            <Card x={LANES[2] + 0.4} y={y} p={p} stripe={stripes[r % 4]} check />
          </g>
        ))}

        {/* ── Charging dock at the board's front corner ── */}
        <IsoBox x={13.4} y={10.9} z={-1.2} w={1.6} d={1.2} h={0.9} color={p.board} u={U} ink={{ stroke: p.ink, strokeWidth: SW }} />
        {(() => {
          const [lx, ly] = S([14.2, 12.1, -0.75]);
          return (
            <ellipse cx={lx} cy={ly} rx="9" ry="6" fill={p.pop} stroke={p.ink} strokeWidth="1.6" filter={lightOn ? 'url(#sb-glow)' : undefined}>
              <animate attributeName="opacity" values="0.35;1;0.35" dur="2s" repeatCount="indefinite" />
            </ellipse>
          );
        })()}
      </g>

      {/* ── Foreground: coffee mug + toasts ── */}
      <g transform="translate(150 640)">
        <ellipse cx="0" cy="0" rx="56" ry="32" fill={p.shadow} transform="translate(12 10)" />
        <IsoCylinder x={0} y={0} z={0} r={1.3} h={2.1} color={p.accent} u={35} ink={{ stroke: p.ink, strokeWidth: SW }} />
        <path d="M54 -18 C84 -18 84 28 50 22" stroke={p.ink} strokeWidth="9" fill="none" strokeLinecap="round" />
        <path d="M54 -18 C84 -18 84 28 50 22" stroke={p.accent} strokeWidth="4" fill="none" strokeLinecap="round" />
        <ellipse cx="0" cy="-73" rx="46" ry="26" fill={shade(p.accent, -0.55)} opacity="0.85" />
        {[0, 1, 2].map((k) => (
          <path key={k} d={`M${-16 + k * 16},-84 c-10,-14 10,-22 0,-40`} stroke={p.ink} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0">
            <animate attributeName="opacity" values="0;0.7;0" dur="2s" begin={`-${(k * 0.66).toFixed(2)}s`} repeatCount="indefinite" />
            <animateTransform attributeName="transform" type="translate" values="0 6;0 -18" dur="2s" begin={`-${(k * 0.66).toFixed(2)}s`} repeatCount="indefinite" />
          </path>
        ))}
      </g>
      <Toast x={840} y={790} w={320} title={p.toast2} sub="Accounts · 2 min ago" dot={p.plinth} p={p} begin={1.5} />
      <Toast x={40} y={780} w={340} title={p.toast3} sub="Sales inbox · 2:30 pm" dot={p.accent2} p={p} begin={3} />
      {/* tiny floating confetti specks */}
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={640 + rand(i * 3.3) * 520} y={40 + rand(i * 7.1) * 120} width="10" height="10" fill={[p.accent, p.accent2, p.pop, p.plinth][i % 4]} stroke={p.ink} strokeWidth="1.6" transform={`rotate(${Math.round(rand(i) * 90)} ${640 + rand(i * 3.3) * 520} ${40 + rand(i * 7.1) * 120})`}>
          <animate attributeName="y" values={`${f2(40 + rand(i * 7.1) * 120)};${f2(52 + rand(i * 7.1) * 120)};${f2(40 + rand(i * 7.1) * 120)}`} dur={i % 2 ? '4s' : '2s'} repeatCount="indefinite" />
        </rect>
      ))}
    </svg>
  );
}
