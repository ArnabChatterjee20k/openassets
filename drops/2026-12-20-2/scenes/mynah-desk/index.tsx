import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { IsoBox, IsoCylinder, IsoGrid, iso, pts, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Mynah Desk',
  description:
    'Landing-page hero: an isometric laptop on a gridded desk mat, run by Mynah, the red avatar floating beside it. He talks, sound rings pulse into the screen, the cursor drags a meeting to Friday, a mail window slides in and sends with a paper-plane pop, and the desk calendar gets stamped. Loops seamlessly.',
  tags: ['hero', 'isometric', 'landing page', 'voice', 'mac', 'animated svg'],
};

// Every SMIL duration divides this loop (8, 4, 2, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 8 };

export const schema = z.object({
  caption: text('Caption').default('Nº 01 — Say it. Mynah does it.'),
  background: color('Background').default('#F5F5F0'),
  disc: color('Backdrop disc').default('#E6E6E1'),
  desk: color('Desk mat').default('#D9D9D3'),
  laptop: color('Laptop').default('#C9CAC6'),
  screen: color('Screen').default('#F2F2EC'),
  ink: color('Ink').default('#0A0A0A'),
  accent: color('Mynah red').default('#E3000F'),
  grid: color('Grid lines').default('#8C8C88'),
  mug: color('Mug').default('#0A0A0A'),
  plant: color('Plant').default('#3F7A52'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  night: { background: '#111110', disc: '#1D1D1B', desk: '#2A2A27', laptop: '#5A5B58', screen: '#E9E9E2', ink: '#050505', grid: '#55554F', mug: '#E3000F', plant: '#2F6B45' },
  bauhaus: { background: '#F2EBDD', disc: '#E4D9C4', desk: '#D9C9A8', laptop: '#BDB7AA', screen: '#FAF5EA', ink: '#111111', accent: '#1D4E9E', grid: '#A8936C', mug: '#D9381E', plant: '#4F6D58' },
  blueprint: { background: '#0F3B8C', disc: '#134AA8', desk: '#1B56B8', laptop: '#7FB2FF', screen: '#EAF2FF', ink: '#061A44', accent: '#FFDD00', grid: '#7FB2FF', mug: '#FFFFFF', plant: '#7FB2FF' },
  dusk: { background: '#2B1B2E', disc: '#45293F', desk: '#5A3A4F', laptop: '#B8A2B0', screen: '#FFE9D6', ink: '#1A0E1C', accent: '#FF8E5E', grid: '#8A6479', mug: '#E5487A', plant: '#4E8A5B' },
};

type P = z.infer<typeof schema>;

const U = 46;
const LOOP = scene.loop;
const OX = 520;
const OY = 268;
const C30 = Math.cos(Math.PI / 6);
const D = `${LOOP}s`;
const rep = { repeatCount: 'indefinite' } as const;

/** World → screen, relative to the world group (which is translated by OX, OY). */
const S = (p: P3): [number, number] => iso(p, U);
const poly = (ps: P3[]) =>
  ps
    .map((q) => S(q))
    .map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`)
    .join(' ');

/** Transform for drawing flat 2D content on a plane y = const (a "left" face), origin at world point o. */
const leftFace = (o: P3) => {
  const [x, y] = S(o);
  return `matrix(${C30},0.5,0,1,${x.toFixed(1)},${y.toFixed(1)})`;
};

/** Times (s) → keyTimes string over the loop. */
const kt = (...ts: number[]) => ts.map((t) => (t / LOOP).toFixed(4)).join(';');

function Shadow({ ps, o = 0.18 }: { ps: P3[]; o?: number }) {
  return <polygon points={poly(ps)} fill="#000" opacity={o} filter="url(#md-blur)" />;
}

/** The laptop's screen content, in local px (a → right, b → down), 280 × 188. */
function ScreenUI({ p }: { p: P }) {
  const ink = p.ink;
  const line = { stroke: ink, strokeWidth: 1.4, fill: 'none' } as const;
  // Calendar window grid.
  const cx = 18, cy = 26, cw = 140, ch = 98;
  const day = (i: number) => cx + 8 + i * 26;
  return (
    <g>
      <rect x={0} y={0} width={280} height={188} fill={p.screen} />
      {Array.from({ length: 8 }, (_, i) => (
        <line key={i} x1={i * 40} y1={12} x2={i * 40} y2={188} stroke={p.grid} strokeOpacity={0.25} strokeWidth={0.8} />
      ))}
      {/* menu bar with Mynah's red dot */}
      <rect x={0} y={0} width={280} height={12} fill={ink} />
      <circle cx={8} cy={6} r={2} fill={p.screen} opacity={0.7} />
      <rect x={16} y={4} width={22} height={4} rx={1} fill={p.screen} opacity={0.5} />
      <rect x={44} y={4} width={16} height={4} rx={1} fill={p.screen} opacity={0.35} />
      <circle cx={266} cy={6} r={3.4} fill={p.accent}>
        <animate attributeName="r" values="3.4;4.4;3.4" dur="1s" {...rep} />
      </circle>
      <text x={252} y={9} textAnchor="end" fontFamily={FONTS.pressstart} fontSize={5} fill={p.screen}>
        9:41
      </text>

      {/* Calendar window */}
      <g>
        <rect x={cx + 4} y={cy + 4} width={cw} height={ch} rx={5} fill={ink} />
        <rect x={cx} y={cy} width={cw} height={ch} rx={5} fill="#FCFCF8" stroke={ink} strokeWidth={1.4} />
        <line x1={cx} y1={cy + 12} x2={cx + cw} y2={cy + 12} stroke={ink} strokeWidth={1.2} />
        <circle cx={cx + 7} cy={cy + 6} r={2.2} fill={p.accent} />
        <circle cx={cx + 14} cy={cy + 6} r={2.2} {...line} strokeWidth={1} />
        <text x={cx + 26} y={cy + 8.5} fontFamily={FONTS.pressstart} fontSize={5} fill={ink}>
          CALENDAR
        </text>
        {['M', 'T', 'W', 'T', 'F'].map((d, i) => (
          <g key={i}>
            <text x={day(i) + 10} y={cy + 22} textAnchor="middle" fontFamily={FONTS.pressstart} fontSize={4.5} fill={ink}>
              {d}
            </text>
            <line x1={day(i) - 2} y1={cy + 26} x2={day(i) - 2} y2={cy + ch - 4} stroke={p.grid} strokeOpacity={0.6} strokeWidth={0.7} />
          </g>
        ))}
        <rect x={day(0)} y={cy + 32} width={22} height={14} rx={2} fill={p.disc} stroke={ink} strokeWidth={0.9} />
        <rect x={day(1)} y={cy + 52} width={22} height={10} rx={2} fill={p.disc} stroke={ink} strokeWidth={0.9} />
        <rect x={day(3)} y={cy + 30} width={22} height={20} rx={2} fill={p.disc} stroke={ink} strokeWidth={0.9} />
        {/* ghost slot on Wednesday, visible after the move */}
        <rect x={day(2)} y={cy + 66} width={22} height={18} rx={2} fill="none" stroke={ink} strokeWidth={0.9} strokeDasharray="2 2" opacity={0}>
          <animate attributeName="opacity" values="0;0;0.6;0.6;0" keyTimes={kt(0, 2.6, 2.7, 7.6, 8)} dur={D} {...rep} />
        </rect>
        {/* the meeting: dragged from Wed to Fri by the cursor */}
        <rect x={day(2)} y={cy + 66} width={22} height={18} rx={2} fill={p.accent} stroke={ink} strokeWidth={1}>
          <animate attributeName="x" values={`${day(2)};${day(2)};${day(4)};${day(4)};${day(2)}`} keyTimes={kt(0, 2.2, 3.1, 7.6, 8)} calcMode="spline" keySplines="0 0 1 1;0.6 0 0.2 1;0 0 1 1;0.6 0 0.4 1" dur={D} {...rep} />
        </rect>
      </g>

      {/* Mail window: slides in from the right */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="160 0;160 0;0 0;0 0;160 0" keyTimes={kt(0, 3.6, 4.2, 7.4, 8)} calcMode="spline" keySplines="0 0 1 1;0.16 1 0.3 1;0 0 1 1;0.7 0 0.84 0" dur={D} {...rep} />
        <animate attributeName="opacity" values="0;0;1;1;0" keyTimes={kt(0, 3.6, 3.8, 7.5, 8)} dur={D} {...rep} />
        <rect x={138 + 4} y={70 + 4} width={124} height={96} rx={5} fill={ink} />
        <rect x={138} y={70} width={124} height={96} rx={5} fill="#FCFCF8" stroke={ink} strokeWidth={1.4} />
        <line x1={138} y1={82} x2={262} y2={82} stroke={ink} strokeWidth={1.2} />
        <circle cx={145} cy={76} r={2.2} fill={p.accent} />
        <text x={156} y={78.5} fontFamily={FONTS.pressstart} fontSize={5} fill={ink}>
          MAIL · TO DANA
        </text>
        {[92, 102, 112, 122].map((y, i) => (
          <rect key={y} x={146} y={y} width={[96, 104, 80, 60][i]} height={4} rx={2} fill={p.grid} opacity={0.55} />
        ))}
        <rect x={146} y={132} width={34} height={22} rx={3} fill={p.disc} stroke={ink} strokeWidth={0.9} />
        <text x={163} y={146} textAnchor="middle" fontFamily={FONTS.pressstart} fontSize={4.5} fill={ink}>
          DECK
        </text>
        {/* send button flashes on the click */}
        <rect x={214} y={138} width={40} height={18} rx={4} fill={ink}>
          <animate attributeName="fill" values={`${ink};${ink};${p.accent};${ink};${ink}`} keyTimes={kt(0, 5.5, 5.6, 6.2, 8)} dur={D} {...rep} />
        </rect>
        <text x={234} y={149.5} textAnchor="middle" fontFamily={FONTS.pressstart} fontSize={5} fill={p.screen}>
          SEND
        </text>
      </g>

      {/* "Sent" toast */}
      <g opacity={0}>
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={kt(0, 5.6, 5.75, 6.9, 7.2, 8)} dur={D} {...rep} />
        <rect x={86} y={160} width={108} height={18} rx={9} fill={ink} />
        <circle cx={98} cy={169} r={4} fill={p.accent} />
        <text x={106} y={171.5} fontFamily={FONTS.pressstart} fontSize={5} fill={p.screen}>
          SENT · FRI 15:00
        </text>
      </g>

      {/* the cursor, driven by Mynah: grab the meeting, drag it, then hit Send */}
      <g>
        <animateMotion
          dur={D}
          {...rep}
          keyPoints="0;0.32;0.32;0.5;0.5;0.86;0.86;1"
          keyTimes={kt(0, 2, 2.2, 3.1, 3.9, 5.4, 6.6, 8)}
          calcMode="spline"
          keySplines="0.45 0 0.2 1;0 0 1 1;0.6 0 0.2 1;0 0 1 1;0.45 0 0.2 1;0 0 1 1;0.45 0 0.4 1"
          path={`M230,40 L${day(2) + 12},${cy + 74} L${day(4) + 12},${cy + 74} L234,148 L230,40`}
        />
        <path d="M0,0 L0,13 L3.5,10 L6,15.5 L8.5,14.5 L6,9 L10.5,9 Z" fill="#FCFCF8" stroke={ink} strokeWidth={1.2} strokeLinejoin="round" />
        {/* click ripples at grab and at send */}
        <circle r={2} fill="none" stroke={p.accent} strokeWidth={1.5} opacity={0}>
          <animate attributeName="r" values="2;2;12;2;2;12;2" keyTimes={kt(0, 2.15, 2.5, 2.51, 5.5, 5.85, 8)} dur={D} {...rep} />
          <animate attributeName="opacity" values="0;1;0;0;1;0;0" keyTimes={kt(0, 2.15, 2.5, 2.51, 5.5, 5.85, 8)} dur={D} {...rep} />
        </circle>
      </g>
    </g>
  );
}

/** Mynah: a 2D sprite floating beside the laptop. */
function Mynah({ p, x, y }: { p: P; x: number; y: number }) {
  const ink = p.ink;
  return (
    <g transform={`translate(${x} ${y})`}>
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -12;0 0" dur="4s" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" keyTimes="0;0.5;1" {...rep} />
        {/* sound rings toward the screen (to his left) */}
        {[0, 1, 2].map((i) => (
          <path key={i} d="M-70,-30 A40,40 0 0 0 -70,30" fill="none" stroke={p.accent} strokeWidth={4} strokeLinecap="round" opacity={0}>
            <animateTransform attributeName="transform" type="translate" values="0 0;-70 0" dur="2s" begin={`${-i * 0.66}s`} {...rep} />
            <animate attributeName="opacity" values="0;0.9;0" dur="2s" begin={`${-i * 0.66}s`} {...rep} />
          </path>
        ))}
        {/* crest */}
        <path d="M-6,-58 C-10,-78 -22,-86 -32,-88" fill="none" stroke={ink} strokeWidth={5} strokeLinecap="round" />
        <path d="M6,-58 C8,-80 18,-90 30,-92" fill="none" stroke={ink} strokeWidth={5} strokeLinecap="round" />
        <circle r={60} fill={p.accent} stroke={ink} strokeWidth={3} />
        <ellipse cx={-18} cy={-26} rx={22} ry={12} fill="#ffffff" opacity={0.25} transform="rotate(-25 -18 -26)" />
        {/* pixel eyes with a blink */}
        <g>
          <animateTransform attributeName="transform" type="scale" values="1 1;1 1;1 0.1;1 1;1 1" keyTimes="0;0.7;0.74;0.78;1" dur="4s" {...rep} />
          <rect x={-40} y={-24} width={28} height={28} rx={5} fill="#FCFCF8" stroke={ink} strokeWidth={3} />
          <rect x={-2} y={-24} width={28} height={28} rx={5} fill="#FCFCF8" stroke={ink} strokeWidth={3} />
          <rect x={-36} y={-17} width={10} height={13} rx={2} fill={ink} />
          <rect x={2} y={-17} width={10} height={13} rx={2} fill={ink} />
        </g>
        {/* beak, chattering, pointed at the screen */}
        <path d="M-30,10 L-62,18 L-28,24 Z" fill={ink} />
        <path d="M-28,26 L-54,28 L-26,34 Z" fill={ink}>
          <animateTransform attributeName="transform" type="rotate" values="0 -26 26;14 -26 26;0 -26 26;10 -26 26;0 -26 26" dur="1s" {...rep} />
        </path>
        {/* voice bars underneath */}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const h = [10, 22, 34, 44, 30, 18, 12][i];
          const vals = [h, h * 0.35, h * 1.15, h * 0.6, h].map((v) => v.toFixed(1)).join(';');
          return (
            <rect key={i} x={-34 + i * 10} y={92} width={6} height={h} rx={2} fill={i === 3 ? p.accent : ink}>
              <animate attributeName="height" values={vals} dur="1s" begin={`${-i * 0.13}s`} {...rep} />
              <animate attributeName="y" values={[h, h * 0.35, h * 1.15, h * 0.6, h].map((v) => (92 - v / 2).toFixed(1)).join(';')} dur="1s" begin={`${-i * 0.13}s`} {...rep} />
            </rect>
          );
        })}
      </g>
    </g>
  );
}

function Plant({ p }: { p: P }) {
  const [bx, by] = S([1.6, 1.4, 1.3]);
  const leaf = (rot: number, len: number, k: number) => (
    <g key={k} transform={`translate(${bx} ${by}) rotate(${rot})`}>
      <g>
        <animateTransform attributeName="transform" type="rotate" values={`0;${k % 2 ? 3 : -3};0`} dur="4s" begin={`${-k * 0.5}s`} calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" keyTimes="0;0.5;1" {...rep} />
        <path d={`M0,0 C${len * 0.3},-${len * 0.35} ${len * 0.8},-${len * 0.3} ${len},0 C${len * 0.7},${len * 0.15} ${len * 0.3},${len * 0.12} 0,0 Z`} fill={k % 2 ? p.plant : shade(p.plant, 0.15)} stroke={p.ink} strokeWidth={1.4} strokeLinejoin="round" />
      </g>
    </g>
  );
  return (
    <g>
      <Shadow ps={[[1, 0.8, 0], [2.2, 0.8, 0], [3.6, 2.2, 0], [2.4, 2.2, 0]]} />
      <IsoCylinder x={1.6} y={1.4} r={0.6} h={1.3} color={p.accent === '#E3000F' ? '#EDEDE7' : shade(p.disc, 0.2)} u={U} ink={{ stroke: p.ink, strokeWidth: 1.4 }} />
      {[-150, -120, -95, -70, -40, -20].map((r, i) => leaf(r, [70, 86, 96, 92, 80, 64][i], i))}
    </g>
  );
}

function Mug({ p }: { p: P }) {
  const [tx, ty] = S([11.6, 6.4, 1.1]);
  const steam = (dx: number, k: number) => (
    <path key={k} d={`M${tx + dx},${ty - 6} c-8,-14 8,-22 0,-36 c-8,-14 8,-22 0,-34`} fill="none" stroke={p.grid} strokeWidth={3} strokeLinecap="round" opacity={0}>
      <animateTransform attributeName="transform" type="translate" values="0 6;0 -18" dur="2s" begin={`${-k}s`} {...rep} />
      <animate attributeName="opacity" values="0;0.7;0" dur="2s" begin={`${-k}s`} {...rep} />
    </path>
  );
  return (
    <g>
      <Shadow ps={[[11, 5.8, 0], [12.2, 5.8, 0], [13.4, 7, 0], [12.2, 7, 0]]} />
      {/* handle on the right */}
      <path d={`M${tx + 0.62 * U * 1.15},${ty + 10} c20,0 20,28 0,30`} fill="none" stroke={p.ink} strokeWidth={8} />
      <path d={`M${tx + 0.62 * U * 1.15},${ty + 10} c20,0 20,28 0,30`} fill="none" stroke={p.mug} strokeWidth={4.5} />
      <IsoCylinder x={11.6} y={6.4} r={0.62} h={1.1} color={p.mug} u={U} ink={{ stroke: p.ink, strokeWidth: 1.4 }} />
      <ellipse cx={tx} cy={ty} rx={0.62 * U * 1.0} ry={0.62 * U * 0.56} fill="#3B2415" />
      {steam(-8, 0)}
      {steam(8, 1)}
    </g>
  );
}

/** Desk calendar card at the front-left: gets a red check stamp at the moment. */
function DeskCalendar({ p }: { p: P }) {
  const [fx, fy] = S([0.9, 4.6, 1.8]);
  return (
    <g>
      <Shadow ps={[[0.9, 4.3, 0], [2.7, 4.3, 0], [3.6, 5.6, 0], [1.8, 5.6, 0]]} />
      <IsoBox x={0.9} y={4.3} w={1.8} d={0.3} h={1.8} color="#FCFCF8" u={U} ink={{ stroke: p.ink, strokeWidth: 1.4 }} />
      <g transform={`matrix(${C30},0.5,0,1,${fx.toFixed(1)},${fy.toFixed(1)})`}>
        <rect x={0} y={0} width={72} height={16} fill={p.ink} />
        <text x={36} y={11} textAnchor="middle" fontFamily={FONTS.pressstart} fontSize={7} fill="#FCFCF8">
          DEC
        </text>
        <text x={36} y={50} textAnchor="middle" fontFamily={FONTS.pressstart} fontSize={22} fill={p.ink}>
          20
        </text>
        {/* the stamp */}
        <g transform="translate(54 50)">
          <g transform="scale(0)">
            <animateTransform attributeName="transform" type="scale" values="0;0;1.4;1;1;0;0" keyTimes={kt(0, 5.7, 5.9, 6.1, 7.5, 7.8, 8)} dur={D} {...rep} />
            <circle r={13} fill={p.accent} stroke={p.ink} strokeWidth={1.5} />
            <path d="M-6,0 L-1.5,5 L7,-5" fill="none" stroke="#FCFCF8" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      </g>
    </g>
  );
}

function Notebook({ p }: { p: P }) {
  return (
    <g>
      <Shadow ps={[[1.2, 7, 0], [4, 7, 0], [4.8, 9.6, 0], [2, 9.6, 0]]} o={0.14} />
      <IsoBox x={1.2} y={6.8} w={2.6} d={2.6} h={0.16} color={p.accent} u={U} ink={{ stroke: p.ink, strokeWidth: 1.4 }} />
      <polygon points={poly([[1.35, 6.95, 0.17], [3.65, 6.95, 0.17], [3.65, 9.25, 0.17], [1.35, 9.25, 0.17]])} fill="#FCFCF8" stroke={p.ink} strokeWidth={1.2} />
      {[7.5, 7.9, 8.3, 8.7].map((y, i) => (
        <polyline key={y} points={poly([[1.6, y, 0.18], [i === 3 ? 2.6 : 3.4, y, 0.18]])} stroke={p.grid} strokeWidth={1.4} fill="none" />
      ))}
      {/* pen */}
      <polygon points={poly([[3.2, 7.2, 0.3], [3.4, 7.2, 0.3], [4.6, 9.6, 0.3], [4.4, 9.6, 0.3]])} fill={p.ink} stroke={p.ink} strokeWidth={2} strokeLinejoin="round" />
    </g>
  );
}

function Phone({ p }: { p: P }) {
  return (
    <g>
      <Shadow ps={[[11.2, 1.6, 0], [12.6, 1.6, 0], [13.2, 4.2, 0], [11.8, 4.2, 0]]} o={0.14} />
      <IsoBox x={11.2} y={1.4} w={1.3} d={2.5} h={0.14} color={p.ink} u={U} ink={{ stroke: p.ink, strokeWidth: 1.2 }} />
      <polygon points={poly([[11.3, 1.5, 0.15], [12.4, 1.5, 0.15], [12.4, 3.8, 0.15], [11.3, 3.8, 0.15]])} fill={shade(p.ink, 0.2)} />
      {/* notification glow */}
      <polygon points={poly([[11.4, 1.8, 0.16], [12.3, 1.8, 0.16], [12.3, 2.3, 0.16], [11.4, 2.3, 0.16]])} fill={p.accent} opacity={0}>
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={kt(0, 5.7, 5.8, 6.8, 7, 8)} dur={D} {...rep} />
      </polygon>
    </g>
  );
}

function PaperPlane({ p, from }: { p: P; from: [number, number] }) {
  return (
    <g opacity={0}>
      <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={kt(0, 5.6, 5.7, 6.7, 7, 8)} dur={D} {...rep} />
      <animateMotion dur={D} {...rep} keyPoints="0;0;1;1" keyTimes={kt(0, 5.6, 7, 8)} calcMode="spline" keySplines="0 0 1 1;0.3 0 0.6 1;0 0 1 1" rotate="auto" path={`M${from[0]},${from[1]} C${from[0] - 40},${from[1] - 120} ${from[0] - 200},${from[1] - 150} ${from[0] - 420},${from[1] - 190}`} />
      <path d="M-16,-10 L18,0 L-16,10 L-10,0 Z" fill="#FCFCF8" stroke={p.ink} strokeWidth={2} strokeLinejoin="round" />
      <path d="M-10,0 L18,0" stroke={p.ink} strokeWidth={1.4} />
    </g>
  );
}

export default function MynahDesk(p: P) {
  const dark = (() => {
    const n = parseInt(p.background.slice(1), 16);
    return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
  })();
  const inkLine = { stroke: p.ink, strokeWidth: 1.4 };
  const vlines: ReactNode[] = [];
  for (let i = 0; i <= 12; i++) vlines.push(<line key={i} x1={60 + i * 90} y1={0} x2={60 + i * 90} y2={900} stroke={p.grid} strokeOpacity={dark ? 0.25 : 0.3} strokeWidth={1} />);

  // Laptop geometry.
  const L = { x: 3, y: 2.5, w: 7, d: 5 };
  const scrTop = 5.0;
  const screenOrigin: P3 = [L.x + 0.25, L.y, scrTop - 0.2];
  const [planeX, planeY] = S([L.x + 5.6, L.y, 4.4]);

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <filter id="md-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <filter id="md-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
        <clipPath id="md-screen">
          <rect x="0" y="0" width="280" height="188" />
        </clipPath>
        <radialGradient id="md-shadow">
          <stop offset="0" stopColor="#000" stopOpacity="0.28" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ── Swiss backdrop: paper, 12-col hairlines, a big disc ── */}
      <rect width="1200" height="900" fill={p.background} />
      {vlines}
      <circle cx="600" cy="450" r="380" fill={p.disc} />
      <line x1="0" y1="96" x2="1200" y2="96" stroke={p.grid} strokeOpacity={0.5} />
      <circle cx="74" cy="62" r="8" fill={p.accent} />
      <text x="96" y="70" fontFamily={FONTS.pressstart} fontSize={16} fill={dark ? p.screen : p.ink}>
        {p.caption}
      </text>
      <text x="1140" y="70" textAnchor="end" fontFamily={FONTS.pressstart} fontSize={12} fill={dark ? p.screen : p.ink} opacity={0.6}>
        MYNAH.APP
      </text>

      {/* ── World (everything iso lives in one group so kit shapes and ours share an origin) ── */}
      <g transform={`translate(${OX} ${OY})`}>
      {/* ── Desk mat (slab) ── */}
      <Shadow ps={[[0.6, 0.6, -0.6], [14.6, 0.6, -0.6], [14.6, 10.6, -0.6], [0.6, 10.6, -0.6]]} o={0.2} />
      <IsoBox x={0} y={0} z={-0.6} w={14} d={10} h={0.6} color={p.desk} u={U} ink={inkLine} />
      <IsoGrid x={0} y={0} w={14} d={10} u={U} color={p.ink} opacity={0.14} />
      {/* mat edge ruler ticks */}
      {Array.from({ length: 28 }, (_, i) => {
        const a = S([i * 0.5, 10, 0]);
        const b = S([i * 0.5, 10, i % 2 ? -0.12 : -0.25]);
        return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={p.ink} strokeOpacity={0.5} strokeWidth={1} />;
      })}

      <Plant p={p} />
      <Phone p={p} />

      {/* ── Laptop ── */}
      <Shadow ps={[[L.x + 0.3, L.y + 0.3, 0], [L.x + L.w + 0.6, L.y + 0.3, 0], [L.x + L.w + 1.2, L.y + L.d + 0.6, 0], [L.x + 0.6, L.y + L.d + 0.6, 0]]} o={0.22} />
      {/* screen light spilling onto the desk */}
      <polygon points={poly([[L.x + 0.5, L.y + 0.6, 0.31], [L.x + L.w - 0.5, L.y + 0.6, 0.31], [L.x + L.w, L.y + 3.4, 0.31], [L.x, L.y + 3.4, 0.31]])} fill={p.screen} opacity={dark ? 0.22 : 0.0} filter="url(#md-glow)" />
      <IsoBox x={L.x} y={L.y} w={L.w} d={L.d} h={0.3} color={p.laptop} u={U} ink={inkLine} />
      {/* keyboard: rows of keys on the deck */}
      {Array.from({ length: 5 }, (_, r) =>
        Array.from({ length: 12 }, (_, c) => {
          const x = L.x + 0.45 + c * 0.51;
          const y = L.y + 0.4 + r * 0.42;
          const w = r === 4 && c >= 3 && c <= 8 ? 0 : 0.4;
          if (!w) return null;
          return <polygon key={`${r}-${c}`} points={poly([[x, y, 0.31], [x + w, y, 0.31], [x + w, y + 0.32, 0.31], [x, y + 0.32, 0.31]])} fill={shade(p.laptop, -0.35)} />;
        }),
      )}
      {/* space bar + trackpad */}
      <polygon points={poly([[L.x + 0.45 + 3 * 0.51, L.y + 0.4 + 4 * 0.42, 0.31], [L.x + 0.45 + 8 * 0.51 + 0.4, L.y + 0.4 + 4 * 0.42, 0.31], [L.x + 0.45 + 8 * 0.51 + 0.4, L.y + 0.72 + 4 * 0.42, 0.31], [L.x + 0.45 + 3 * 0.51, L.y + 0.72 + 4 * 0.42, 0.31]])} fill={shade(p.laptop, -0.35)} />
      <polygon points={poly([[L.x + 2.2, L.y + 2.9, 0.31], [L.x + 4.8, L.y + 2.9, 0.31], [L.x + 4.8, L.y + 4.6, 0.31], [L.x + 2.2, L.y + 4.6, 0.31]])} fill={shade(p.laptop, 0.1)} stroke={shade(p.laptop, -0.3)} strokeWidth={1} />
      {/* screen lid: a thin slab standing on the back edge */}
      <IsoBox x={L.x} y={L.y - 0.22} z={0.3} w={L.w} d={0.22} h={scrTop - 0.3 + 0.05} color={shade(p.laptop, -0.1)} u={U} ink={inkLine} />
      <polygon points={poly([[L.x + 0.12, L.y, 0.42], [L.x + L.w - 0.12, L.y, 0.42], [L.x + L.w - 0.12, L.y, scrTop - 0.1], [L.x + 0.12, L.y, scrTop - 0.1]])} fill={p.ink} />
      <g transform={leftFace(screenOrigin)}>
        <g transform={`scale(${(((L.w - 0.5) * U) / 280).toFixed(4)} ${(((scrTop - 0.75) * U) / 188).toFixed(4)})`} clipPath="url(#md-screen)">
          <ScreenUI p={p} />
        </g>
      </g>
      {/* screen flash on send */}
      <polygon points={poly([[L.x + 0.25, L.y, 0.55], [L.x + L.w - 0.25, L.y, 0.55], [L.x + L.w - 0.25, L.y, scrTop - 0.2], [L.x + 0.25, L.y, scrTop - 0.2]])} fill="#ffffff" opacity={0}>
        <animate attributeName="opacity" values="0;0;0.45;0;0" keyTimes={kt(0, 5.55, 5.65, 6, 8)} dur={D} {...rep} />
      </polygon>

      <DeskCalendar p={p} />
      <Notebook p={p} />
      <Mug p={p} />

      {/* ── Mynah, floating to the right of the screen ── */}
      <ellipse cx={S([12.4, 4.2, 0])[0]} cy={S([12.4, 4.2, 0])[1]} rx={56} ry={22} fill="url(#md-shadow)">
        <animate attributeName="rx" values="56;46;56" dur="4s" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" keyTimes="0;0.5;1" {...rep} />
      </ellipse>
      <Mynah p={p} x={S([12.4, 4.2, 0])[0] + 10} y={250 - OY} />

      <PaperPlane p={p} from={[planeX, planeY]} />
      </g>

      {/* window light flicker on the phone/plant side keeps the poster alive */}
    </svg>
  );
}
