import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, IsoWindow, iso, pts, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Year Press',
  description:
    'Backspin landing hero: a record-pressing workshop. Your plays fall into a hopper, ride a conveyor into the press, and get stamped into this year’s record, which slides into the crate below a shelf of every year before it. Loops seamlessly.',
  tags: ['hero', 'isometric', 'landing page', 'music', 'animated svg', 'process'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1, 0.5 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  sign: text('Wall sign').default('BACKSPIN PRESSING CO.'),
  year: text('This year').default('2026'),
  backdrop: color('Page background').default('#F1E4D3'),
  wall: color('Walls').default('#E9D3B8'),
  floor: color('Floor').default('#D7B994'),
  machine: color('Machine').default('#4F6D58'),
  accent: color('This year / accent').default('#C8553D'),
  pop: color('Labels / lamp').default('#F2A541'),
  vinyl: color('Records').default('#2A1710'),
  ink: color('Outline').default('#3B1F14'),
  skyTop: color('Sky top').default('#F6C58E'),
  skyBottom: color('Sky bottom').default('#FBE7CF'),
  sun: color('Sun / moon').default('#E9743F'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  dusk: { backdrop: '#2B1B2E', wall: '#5A3A52', floor: '#45293F', machine: '#E5487A', accent: '#FF8E5E', pop: '#FFD27F', vinyl: '#120A14', ink: '#1A0E1C', skyTop: '#2B1B2E', skyBottom: '#FF8E5E', sun: '#FFD27F' },
  night: { backdrop: '#141019', wall: '#3A2E3C', floor: '#2A2230', machine: '#4F6D58', accent: '#C8553D', pop: '#F2A541', vinyl: '#0D090C', ink: '#0B080D', skyTop: '#0D0B1A', skyBottom: '#2E2557', sun: '#F3E6C8' },
  riso: { backdrop: '#F4EFE6', wall: '#EAE2D3', floor: '#D9CFBC', machine: '#0078BF', accent: '#FF48B0', pop: '#FFE800', vinyl: '#1F2A6B', ink: '#1F2A6B', skyTop: '#9FD3F2', skyBottom: '#F4EFE6', sun: '#FF48B0' },
  matcha: { backdrop: '#EEF1E6', wall: '#DCE3CC', floor: '#C7D1B1', machine: '#6A8D3A', accent: '#E85D3F', pop: '#C9A227', vinyl: '#1E2A1A', ink: '#1E2A1A', skyTop: '#BFD8C0', skyBottom: '#EEF1E6', sun: '#E85D3F' },
};

type P = z.infer<typeof schema>;

const U = 50;
const OX = 513;
const OY = 312;
const LOOP = scene.loop;
const C30 = Math.cos(Math.PI / 6);
const FX = 13; // floor depth along x
const FY = 9; // floor depth along y
const WALL = 5.4;

const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const ink = (p: P) => ({ stroke: p.ink, strokeWidth: 1.3 });
/** Screen offset for a world-space move. */
const dv = (dx: number, dy: number, dz = 0) => {
  const [a, b] = S([dx, dy, dz]);
  return `${a.toFixed(1)} ${b.toFixed(1)}`;
};
/** Text laid flat on the back-right wall (plane y = const), reading along +x. */
const onRightWall = (x: number, y: number, z: number) => {
  const [a, b] = S([x, y, z]);
  return `matrix(${C30} 0.5 0 1 ${a} ${b})`;
};
/** Text on the back-left wall (plane x = const), reading along -y. */
const onLeftWall = (x: number, y: number, z: number) => {
  const [a, b] = S([x, y, z]);
  return `matrix(${C30} -0.5 0 1 ${a} ${b})`;
};

/** A flat disc lying on a horizontal plane (records on the bed, the chute, the crate). */
function Disc({ x, y, z, r, p, fresh = true }: { x: number; y: number; z: number; r: number; p: P; fresh?: boolean }) {
  const [cx, cy] = S([x, y, z]);
  const rx = r * U * 1.2247;
  const ry = r * U * 0.7071;
  return (
    <g>
      <ellipse cx={cx} cy={cy + 3} rx={rx} ry={ry} fill={shade(p.vinyl, -0.3)} />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={fresh ? p.vinyl : shade(p.wall, 0.35)} stroke={p.ink} strokeWidth={1.2} />
      {fresh && (
        <>
          <ellipse cx={cx} cy={cy} rx={rx * 0.84} ry={ry * 0.84} fill="none" stroke={p.accent} strokeWidth={3} />
          {[0.7, 0.58, 0.48].map((k) => (
            <ellipse key={k} cx={cx} cy={cy} rx={rx * k} ry={ry * k} fill="none" stroke={p.machine} strokeOpacity={0.8} strokeWidth={1.2} />
          ))}
          <ellipse cx={cx} cy={cy} rx={rx * 0.3} ry={ry * 0.3} fill={p.pop} />
          <ellipse cx={cx - rx * 0.4} cy={cy - ry * 0.45} rx={rx * 0.25} ry={ry * 0.12} fill="#FFF3E4" opacity={0.18} />
        </>
      )}
      {!fresh && <ellipse cx={cx} cy={cy} rx={rx * 0.3} ry={ry * 0.3} fill={shade(p.wall, 0.1)} stroke={p.ink} strokeOpacity={0.3} />}
    </g>
  );
}

function Shadow({ x, y, w, d, len = 1.4 }: { x: number; y: number; w: number; d: number; len?: number }) {
  // Light from the window (back-left), so shadows fall toward +x.
  return <polygon points={poly([[x + w, y, 0.01], [x + w + len, y + 0.3, 0.01], [x + w + len, y + d + 0.3, 0.01], [x + w, y + d, 0.01]])} fill="#000" opacity={0.14} filter="url(#yp-blur)" />;
}

function Anim({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export default function YearPress(p: P) {
  const L = ink(p);
  const dark = parseInt(p.wall.slice(1, 3), 16) < 120;

  // --- the press (x 6.6..9.0, y 4.7..7.3) ---
  const bed: P3 = [7.8, 6.0, 1.06];
  const slamY = 1.15 * U; // how far the ram travels
  const slam = { keyTimes: '0;0.44;0.5;0.58;0.7;1', values: `0 0;0 0;0 ${slamY};0 ${slamY};0 0;0 0` };
  const [bx, by] = S(bed);

  // conveyor path for the play tiles: x 2.9 -> 6.5 at y 5.7
  const tileTravel = dv(3.6, 0);

  const sleeves = ['#C8553D', '#4F6D58', '#F2A541', '#8C4A3A', '#6F8F7A', '#D98A4E', '#3B5446'];
  const pastYears = Array.from({ length: 7 }, (_, i) => String(Number(p.year) - 7 + i).slice(-2));

  return (
    <svg viewBox={`0 0 ${scene.width} ${scene.height}`} xmlns="http://www.w3.org/2000/svg" fontFamily={FONTS.mono}>
      <defs>
        <linearGradient id="yp-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id="yp-lamp">
          <stop offset="0" stopColor={p.pop} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.pop} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="yp-page" cx="0.5" cy="0.45" r="0.7">
          <stop offset="0" stopColor={shade(p.backdrop, 0.25)} />
          <stop offset="1" stopColor={p.backdrop} />
        </radialGradient>
        <filter id="yp-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="yp-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <clipPath id="yp-belt">
          <polygon points={poly([[2.6, 5.4, 0.8], [6.6, 5.4, 0.8], [6.6, 6.6, 0.8], [2.6, 6.6, 0.8]])} />
        </clipPath>
        <clipPath id="yp-win">
          <polygon points={poly([[0, 4.9, 1.7], [0, 8.1, 1.7], [0, 8.1, 4.2], [0, 4.9, 4.2]])} />
        </clipPath>
      </defs>

      <rect width={scene.width} height={scene.height} fill="url(#yp-page)" />
      {/* a big soft sun disc behind the room, like the kit's banners */}
      <circle cx={600} cy={430} r={400} fill={shade(p.backdrop, dark ? 0.06 : -0.05)} />

      <g transform={`translate(${OX} ${OY})`}>
        {/* ---------- room shell ---------- */}
        <polygon points={poly([[0, 0, 0], [0, FY, 0], [0, FY, WALL], [0, 0, WALL]])} fill={shade(p.wall, -0.12)} {...L} />
        <polygon points={poly([[0, 0, 0], [FX, 0, 0], [FX, 0, WALL], [0, 0, WALL]])} fill={p.wall} {...L} />
        {/* wainscot bands */}
        <polygon points={poly([[0, 0, 0], [0, FY, 0], [0, FY, 1.1], [0, 0, 1.1]])} fill={shade(p.machine, dark ? -0.2 : 0.25)} opacity={0.7} />
        <polygon points={poly([[0, 0, 0], [FX, 0, 0], [FX, 0, 1.1], [0, 0, 1.1]])} fill={shade(p.machine, dark ? -0.1 : 0.35)} opacity={0.7} />
        <polyline points={poly([[0, FY, 1.1], [0, 0, 1.1], [FX, 0, 1.1]])} fill="none" stroke={p.ink} strokeWidth={1.2} />

        {/* window on the left wall, with sky + sun */}
        <IsoWindow face="right" plane={0} a={4.75} z={1.55} w={3.5} h={2.8} fill={shade(p.wall, -0.45)} u={U} ink={{ stroke: p.ink }} />
        <g clipPath="url(#yp-win)">
          <polygon points={poly([[0, 4.9, 1.7], [0, 8.1, 1.7], [0, 8.1, 4.2], [0, 4.9, 4.2]])} fill="url(#yp-sky)" />
          <g>
            <circle cx={S([0, 6.9, 2.9])[0]} cy={S([0, 6.9, 2.9])[1]} r={30} fill={p.sun} />
            <animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur={`${LOOP}s`} repeatCount="indefinite" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" keyTimes="0;0.5;1" />
          </g>
          {/* a cloud drifting across */}
          <g opacity={0.85}>
            <ellipse cx={S([0, 7.6, 3.6])[0]} cy={S([0, 7.6, 3.6])[1]} rx={26} ry={9} fill="#FFF6EA" />
            <ellipse cx={S([0, 7.6, 3.6])[0] + 14} cy={S([0, 7.6, 3.6])[1] - 6} rx={16} ry={9} fill="#FFF6EA" />
            <animateTransform attributeName="transform" type="translate" values={`0 0;${dv(0, -3.6)}`} dur={`${LOOP}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;0.85;0.85;0" keyTimes="0;0.15;0.8;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          </g>
        </g>
        <polyline points={poly([[0, 6.5, 1.7], [0, 6.5, 4.2]])} stroke={shade(p.wall, -0.45)} strokeWidth={3} />
        <polyline points={poly([[0, 4.9, 2.95], [0, 8.1, 2.95]])} stroke={shade(p.wall, -0.45)} strokeWidth={3} />
        {/* window light spilling onto the floor */}
        <polygon points={poly([[0.05, 4.9, 0.02], [0.05, 8.1, 0.02], [2.6, 8.9, 0.02], [2.6, 5.7, 0.02]])} fill={p.skyBottom} opacity={dark ? 0.12 : 0.35} filter="url(#yp-blur)" />

        {/* sign on the left wall */}
        <g transform={onLeftWall(0, 8.5, 4.78)}>
          <rect x={-6} y={-22} width={p.sign.length * 12.4 + 16} height={30} rx={4} fill={p.vinyl} />
          <text x={8} y={-1} fontSize={15} fontWeight={700} letterSpacing={2.2} fill={p.pop}>
            {p.sign}
          </text>
        </g>
        {/* framed "this year" poster on the left wall */}
        <IsoWindow face="right" plane={0} a={1.1} z={1.6} w={2.4} h={2.2} fill={p.accent} u={U} ink={{ stroke: p.ink, strokeWidth: 1.5 }} />
        <g transform={onLeftWall(0, 3.3, 2.35)}>
          <text x={4} y={0} fontFamily={FONTS.dmserif} fontStyle="italic" fontSize={44} fill="#FFF3E4">
            ’{p.year.slice(-2)}
          </text>
          <text x={6} y={22} fontSize={10} fontWeight={700} letterSpacing={2} fill="#FFF3E4" opacity={0.85}>
            REPLAY
          </text>
        </g>

        {/* framed record plaque on the right wall (drawn in the wall's plane) */}
        <g transform={onRightWall(2.0, 0, 4.7)}>
          <rect x={0} y={0} width={120} height={118} fill={shade(p.floor, -0.45)} stroke={p.ink} strokeWidth={1.5} />
          <rect x={8} y={8} width={104} height={102} fill={p.machine} />
          <circle cx={60} cy={52} r={36} fill={p.vinyl} />
          <circle cx={60} cy={52} r={30} fill="none" stroke={p.pop} strokeWidth={2} />
          <circle cx={60} cy={52} r={22} fill="none" stroke={p.pop} strokeOpacity={0.5} strokeWidth={1} />
          <circle cx={60} cy={52} r={11} fill={p.pop} />
          <text x={60} y={102} textAnchor="middle" fontSize={9} fontWeight={700} letterSpacing={1.4} fill="#FFF3E4">
            1M REPLAYS
          </text>
        </g>
        {/* wall clock: the second hand sweeps once per loop */}
        <g transform={onRightWall(9.4, 0, 4.75)}>
          <circle cx={30} cy={30} r={30} fill="#FFF3E4" stroke={p.ink} strokeWidth={2} />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return <line key={i} x1={30 + Math.sin(a) * 24} y1={30 - Math.cos(a) * 24} x2={30 + Math.sin(a) * 27} y2={30 - Math.cos(a) * 27} stroke={p.ink} strokeWidth={1.5} />;
          })}
          <line x1={30} y1={30} x2={30} y2={14} stroke={p.ink} strokeWidth={3} strokeLinecap="round" transform="rotate(300 30 30)" />
          <line x1={30} y1={30} x2={30} y2={8} stroke={p.accent} strokeWidth={1.6} strokeLinecap="round">
            <animateTransform attributeName="transform" type="rotate" values="0 30 30;360 30 30" dur={`${LOOP}s`} repeatCount="indefinite" />
          </line>
          <circle cx={30} cy={30} r={3} fill={p.accent} />
        </g>

        {/* ---------- shelf of past years on the right wall ---------- */}
        <IsoBox x={6.9} y={0} z={2.05} w={5.6} d={0.75} h={0.14} color={shade(p.floor, -0.25)} u={U} ink={L} />
        {pastYears.map((yy, i) => (
          <g key={yy}>
            <IsoBox x={7.1 + i * 0.62} y={0.06} z={2.19} w={0.18} d={0.62} h={1.15 - (i % 3) * 0.08} color={sleeves[i % sleeves.length]} u={U} ink={L} />
            <g transform={onRightWall(7.1 + i * 0.62 - 0.08, 0, 1.78)}>
              <text fontSize={13} fontWeight={700} fill={p.ink} opacity={0.8}>
                ’{yy}
              </text>
            </g>
          </g>
        ))}
        {/* the empty slot waiting for this year */}
        <polygon points={poly([[11.5, 0.06, 2.19], [11.5, 0.68, 2.19], [11.5, 0.68, 3.35], [11.5, 0.06, 3.35]])} fill="none" stroke={p.accent} strokeWidth={2} strokeDasharray="5 4">
          <animate attributeName="stroke-dashoffset" values="0;-18" dur="1s" repeatCount="indefinite" />
        </polygon>
        <g transform={onRightWall(11.36, 0, 1.78)}>
          <text fontSize={13} fontWeight={700} fill={p.accent}>
            ’{p.year.slice(-2)}
          </text>
        </g>
        {/* little plant on the shelf end */}
        <IsoCylinder x={12.25} y={0.38} z={2.19} r={0.2} h={0.35} color={p.accent} u={U} ink={L} />
        <g>
          {[-14, 0, 12].map((dx, i) => (
            <ellipse key={i} cx={S([12.25, 0.38, 2.6])[0] + dx} cy={S([12.25, 0.38, 2.6])[1] - 8 - (i === 1 ? 6 : 0)} rx={8} ry={14} fill={shade(p.machine, 0.1)} stroke={p.ink} strokeWidth={1} transform={`rotate(${dx * 2} ${S([12.25, 0.38, 2.6])[0] + dx} ${S([12.25, 0.38, 2.6])[1]})`} />
          ))}
        </g>

        {/* ---------- floor ---------- */}
        <polygon points={poly([[0, 0, 0], [FX, 0, 0], [FX, FY, 0], [0, FY, 0]])} fill={p.floor} {...L} />
        {Array.from({ length: FX - 1 }, (_, i) => (
          <polyline key={i} points={poly([[i + 1, 0, 0.005], [i + 1, FY, 0.005]])} stroke={shade(p.floor, -0.12)} strokeWidth={1} />
        ))}
        {/* rug under the press */}
        <polygon points={poly([[5.9, 4.1, 0.01], [10.0, 4.1, 0.01], [10.0, 8.1, 0.01], [5.9, 8.1, 0.01]])} fill={shade(p.accent, dark ? -0.3 : 0.25)} opacity={0.75} />
        <polygon points={poly([[6.2, 4.4, 0.012], [9.7, 4.4, 0.012], [9.7, 7.8, 0.012], [6.2, 7.8, 0.012]])} fill="none" stroke={p.pop} strokeWidth={2} strokeDasharray="8 6" opacity={0.8} />

        <Shadow x={1.1} y={5.1} w={1.5} d={1.6} />
        <Shadow x={6.6} y={4.7} w={2.4} d={2.6} len={2} />
        <Shadow x={11.0} y={5.1} w={1.5} d={1.8} />

        {/* ---------- hopper: plays fall in ---------- */}
        <IsoBox x={1.2} y={5.2} w={1.4} d={1.4} h={1.6} color={shade(p.machine, 0.08)} u={U} ink={L} />
        <IsoBox x={1.0} y={5.0} z={1.6} w={1.8} d={1.8} h={0.7} color={p.machine} u={U} ink={L} />
        <polygon points={poly([[1.15, 5.15, 2.3], [2.65, 5.15, 2.3], [2.65, 6.65, 2.3], [1.15, 6.65, 2.3]])} fill={p.vinyl} {...L} />
        <IsoWindow face="left" plane={6.8} a={1.4} z={0.5} w={0.9} h={0.55} fill={p.pop} u={U} ink={L} />
        {['♪', '♫', '♪', '♫'].map((g, i) => {
          const [nx, ny] = S([1.9 + (i % 2 ? 0.35 : -0.3), 5.9, 4.4]);
          return (
            <text key={i} x={nx} y={ny} fontSize={30} fontFamily="serif" fill={i % 2 ? p.accent : p.ink} textAnchor="middle" opacity={0}>
              {g}
              <animateTransform attributeName="transform" type="translate" values={`0 0;0 ${1.9 * U}`} dur="1.5s" begin={`${-i * 0.375}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.2;0.75;1" dur="1.5s" begin={`${-i * 0.375}s`} repeatCount="indefinite" />
            </text>
          );
        })}

        {/* ---------- conveyor ---------- */}
        <IsoBox x={2.6} y={5.4} w={4.0} d={1.2} h={0.8} color={shade(p.floor, -0.35)} u={U} ink={L} />
        <g clipPath="url(#yp-belt)">
          <polygon points={poly([[2.6, 5.4, 0.8], [6.6, 5.4, 0.8], [6.6, 6.6, 0.8], [2.6, 6.6, 0.8]])} fill={shade(p.vinyl, 0.15)} />
          <g>
            {Array.from({ length: 12 }, (_, i) => (
              <polyline key={i} points={poly([[2.2 + i * 0.4, 5.4, 0.8], [2.2 + i * 0.4, 6.6, 0.8]])} stroke={shade(p.vinyl, 0.4)} strokeWidth={2} />
            ))}
            <animateTransform attributeName="transform" type="translate" values={`0 0;${dv(0.4, 0)}`} dur="0.5s" repeatCount="indefinite" />
          </g>
        </g>
        {/* rollers on the belt's front face */}
        {[3.0, 4.0, 5.0, 6.0].map((x) => {
          const [rx, ry] = S([x, 6.6, 0.4]);
          return (
            <g key={x}>
              <ellipse cx={rx} cy={ry} rx={7} ry={10} fill={shade(p.floor, 0.1)} stroke={p.ink} strokeWidth={1} />
              <line x1={rx} y1={ry - 8} x2={rx} y2={ry + 8} stroke={p.ink} strokeWidth={1.4}>
                <animateTransform attributeName="transform" type="rotate" values={`0 ${rx} ${ry};360 ${rx} ${ry}`} dur="1s" repeatCount="indefinite" />
              </line>
            </g>
          );
        })}
        {/* play tiles riding into the press */}
        {[0, 1, 2].map((i) => (
          <g key={i} opacity={0}>
            <IsoBox x={2.75} y={5.7} z={0.8} w={0.6} d={0.6} h={0.24} color={[p.pop, '#FFF3E4', p.accent][i]} u={U} ink={L} />
            <text x={S([3.05, 6.0, 1.1])[0]} y={S([3.05, 6.0, 1.1])[1]} fontSize={16} fontFamily="serif" textAnchor="middle" fill={p.ink}>
              ♪
            </text>
            <animateTransform attributeName="transform" type="translate" values={`0 0;${tileTravel}`} dur="3s" begin={`${-i}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.08;0.86;1" dur="3s" begin={`${-i}s`} repeatCount="indefinite" />
          </g>
        ))}

        {/* ---------- the press ---------- */}
        <IsoBox x={6.6} y={4.7} w={2.4} d={2.6} h={1.0} color={p.machine} u={U} ink={L} />
        {/* gauge on the front face */}
        {(() => {
          const [gx, gy] = S([7.0, 7.3, 0.55]);
          return (
            <g>
              <ellipse cx={gx + 14} cy={gy} rx={15} ry={17} fill="#FFF3E4" stroke={p.ink} strokeWidth={1.5} />
              <line x1={gx + 14} y1={gy} x2={gx + 14} y2={gy - 12} stroke={p.accent} strokeWidth={2.2} strokeLinecap="round">
                <animateTransform attributeName="transform" type="rotate" values={`-50 ${gx + 14} ${gy};35 ${gx + 14} ${gy};-10 ${gx + 14} ${gy};50 ${gx + 14} ${gy};-50 ${gx + 14} ${gy}`} dur="2s" repeatCount="indefinite" />
              </line>
            </g>
          );
        })()}
        {/* status lights */}
        {[0, 1, 2].map((i) => {
          const [lx, ly] = S([7.9 + i * 0.32, 7.3, 0.6]);
          return (
            <circle key={i} cx={lx} cy={ly} r={4.5} fill={i === 2 ? p.accent : p.pop} stroke={p.ink} strokeWidth={1}>
              <Flicker dur={LOOP / 2} seed={i + 3} low={0.35} />
            </circle>
          );
        })}
        <IsoCylinder x={6.85} y={4.95} z={1.0} r={0.18} h={3.0} color={shade(p.floor, 0.2)} u={U} ink={L} />
        <IsoCylinder x={8.75} y={4.95} z={1.0} r={0.18} h={3.0} color={shade(p.floor, 0.2)} u={U} ink={L} />
        <IsoCylinder x={6.85} y={7.05} z={1.0} r={0.18} h={3.0} color={shade(p.floor, 0.2)} u={U} ink={L} />

        {/* the blank lacquer waiting on the bed; vanishes on the slam */}
        <g>
          <Disc x={bed[0]} y={bed[1]} z={bed[2]} r={0.85} p={p} fresh={false} />
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.02;0.12;0.49;0.5;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </g>
        {/* the pressed record: pops on the slam, slides down the chute into the crate */}
        <g opacity={0}>
          <g>
            <Disc x={bed[0]} y={bed[1]} z={bed[2]} r={0.85} p={p} />
            <animateTransform
              attributeName="transform"
              type="translate"
              values={`0 0;0 0;0 0;${dv(1.6, 0, -0.25)};${dv(3.9, 0, -0.35)};${dv(3.9, 0, -0.7)}`}
              keyTimes="0;0.5;0.62;0.72;0.8;1"
              dur={`${LOOP}s`}
              repeatCount="indefinite"
            />
          </g>
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.5;0.505;0.8;0.84;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </g>

        {/* ram */}
        <g>
          <IsoBox x={7.0} y={5.1} z={2.35} w={1.6} d={1.8} h={0.5} color={shade(p.floor, -0.45)} u={U} ink={L} />
          <IsoCylinder x={7.8} y={6.0} z={2.85} r={0.32} h={1.05} color={shade(p.floor, 0.25)} u={U} ink={L} />
          <animateTransform attributeName="transform" type="translate" {...slam} dur={`${LOOP}s`} repeatCount="indefinite" calcMode="spline" keySplines="0 0 1 1;0.7 0 1 1;0 0 1 1;0.3 0 0.3 1;0 0 1 1" />
        </g>
        {/* crossbeam */}
        <IsoBox x={6.6} y={4.7} z={4.0} w={2.4} d={2.6} h={0.55} color={p.machine} u={U} ink={L} />
        <IsoWindow face="left" plane={7.3} a={6.9} z={4.12} w={1.8} h={0.3} fill={p.vinyl} u={U} ink={L} />
        <g transform={onRightWall(7.05, 7.3, 4.18)}>
          <text fontSize={12} fontWeight={700} letterSpacing={1.5} fill={p.pop} transform="translate(0 0)">
            PRESS · {p.year}
          </text>
        </g>
        <IsoCylinder x={8.75} y={7.05} z={1.0} r={0.18} h={3.0} color={shade(p.floor, 0.2)} u={U} ink={L} />
        {/* steam from the exhaust */}
        <IsoCylinder x={8.6} y={5.0} z={4.55} r={0.12} h={0.45} color={shade(p.floor, -0.2)} u={U} ink={L} />
        {[0, 1].map((i) => {
          const [sx, sy] = S([8.6, 5.0, 5.05]);
          return (
            <circle key={i} cx={sx} cy={sy} r={9} fill="#FFF6EA" opacity={0}>
              <animateTransform attributeName="transform" type="translate" values="0 0;14 -70" dur="3s" begin={`${-i * 1.5}s`} repeatCount="indefinite" />
              <animate attributeName="r" values="7;22" dur="3s" begin={`${-i * 1.5}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0;0.75;0" keyTimes="0;0.2;1" dur="3s" begin={`${-i * 1.5}s`} repeatCount="indefinite" />
            </circle>
          );
        })}

        {/* the moment: a flash and sparks at the bed when the ram lands */}
        <g opacity={0}>
          <ellipse cx={bx} cy={by} rx={110} ry={64} fill={p.pop} filter="url(#yp-glow)" />
          <ellipse cx={bx} cy={by} rx={60} ry={34} fill="#FFF8EC" />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return <line key={i} x1={bx + Math.cos(a) * 70} y1={by + Math.sin(a) * 40} x2={bx + Math.cos(a) * 110} y2={by + Math.sin(a) * 64} stroke={p.accent} strokeWidth={3.5} strokeLinecap="round" />;
          })}
          <animate attributeName="opacity" values="0;0;1;0.4;0;0" keyTimes="0;0.495;0.5;0.53;0.6;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </g>
        {/* "pressed" tag rising */}
        <g opacity={0}>
          <rect x={bx + 70} y={by - 150} width={132} height={34} rx={17} fill={p.accent} stroke={p.ink} strokeWidth={1.5} />
          <text x={bx + 136} y={by - 128} textAnchor="middle" fontSize={15} fontWeight={700} letterSpacing={1.5} fill="#FFF3E4">
            {p.year} ✓
          </text>
          <animateTransform attributeName="transform" type="translate" values="0 10;0 10;0 0;0 -24;0 -24" keyTimes="0;0.5;0.56;0.78;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.5;0.53;0.74;0.8;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </g>

        {/* ---------- chute + crate ---------- */}
        <IsoBox x={9.0} y={5.5} w={2.0} d={1.0} h={0.7} color={shade(p.floor, -0.2)} u={U} ink={L} />
        {[0, 1, 2, 3, 4].map((i) => (
          <IsoBox key={i} x={11.35 + i * 0.22} y={5.35} z={0.2} w={0.08} d={1.3} h={1.15 - (i % 2) * 0.12} color={i % 2 ? p.vinyl : shade(p.vinyl, 0.15)} u={U} ink={{ stroke: p.ink, strokeWidth: 0.8 }} />
        ))}
        <Anim>
          <IsoBox x={11.1} y={5.1} w={1.5} d={1.8} h={0.85} color={shade(p.floor, -0.05)} u={U} ink={L} top={false} />
        </Anim>
        <IsoWindow face="left" plane={6.9} a={11.4} z={0.3} w={0.9} h={0.3} fill={p.pop} u={U} ink={L} />

        {/* stool with headphones, front left */}
        <IsoCylinder x={3.6} y={8.0} r={0.08} h={0.9} color={shade(p.floor, -0.35)} u={U} ink={L} />
        <IsoCylinder x={3.6} y={8.0} z={0.9} r={0.5} h={0.14} color={p.accent} u={U} ink={L} />
        {(() => {
          const [hx, hy] = S([3.6, 8.0, 1.25]);
          return (
            <g>
              <path d={`M${hx - 20} ${hy + 4} Q${hx} ${hy - 28} ${hx + 20} ${hy + 4}`} fill="none" stroke={p.vinyl} strokeWidth={5} strokeLinecap="round" />
              <ellipse cx={hx - 20} cy={hy + 6} rx={7} ry={10} fill={p.pop} stroke={p.ink} strokeWidth={1.2} />
              <ellipse cx={hx + 20} cy={hy + 6} rx={7} ry={10} fill={p.pop} stroke={p.ink} strokeWidth={1.2} />
            </g>
          );
        })()}

        {/* ---------- pendant lamp over the press ---------- */}
        {(() => {
          const [lx, ly] = S([7.8, 6.0, 5.9]);
          return (
            <g>
              <line x1={lx} y1={-OY} x2={lx} y2={ly} stroke={p.ink} strokeWidth={1.5} />
              <ellipse cx={lx} cy={ly + 150} rx={170} ry={90} fill="url(#yp-lamp)">
                <Flicker dur={LOOP} seed={7} low={0.7} />
              </ellipse>
              <path d={`M${lx - 30} ${ly + 26} L${lx - 10} ${ly} L${lx + 10} ${ly} L${lx + 30} ${ly + 26} Z`} fill={p.accent} stroke={p.ink} strokeWidth={1.3} />
              <ellipse cx={lx} cy={ly + 26} rx={30} ry={7} fill={p.pop} stroke={p.ink} strokeWidth={1.2}>
                <Flicker dur={LOOP} seed={7} low={0.7} />
              </ellipse>
            </g>
          );
        })()}
      </g>
    </svg>
  );
}
