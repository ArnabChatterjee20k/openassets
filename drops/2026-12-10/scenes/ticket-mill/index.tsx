import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Face, Flicker, IsoBox, IsoCylinder, IsoGrid, IsoWindow, iso, pts, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Ticket Mill',
  description:
    "Landing-page hero for Chasen as a little isometric workshop. Support tickets drop out of an inbox hopper onto a conveyor and pass under a scanning arch. A splitter sends the code half up a pipe to a PR tower, where a git branch grows and merges with a flash, and folds the other half into an envelope for the mailbox, whose flag pops up. Gears turn, lamps hum and tea steams on the operator's desk. Loops seamlessly.",
  tags: ['hero', 'isometric', 'machine', 'support', 'pull request', 'animated svg'],
};

// Every SMIL duration divides the loop (8, 4, 2, 1, 0.5 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 8 };

export const schema = z.object({
  sign: text('Wall sign').default('CHASEN TICKET MILL'),
  backdrop: color('Backdrop').default('#E3E8D6'),
  wall: color('Walls').default('#EEF1E6'),
  floor: color('Floor').default('#D2DABD'),
  machine: color('Machines').default('#F6F4EA'),
  belt: color('Conveyor').default('#33452B'),
  accent: color('Matcha accent').default('#6A8D3A'),
  accent2: color('Gold accent').default('#C9A227'),
  pop: color('Hanko red').default('#E85D3F'),
  paper: color('Tickets').default('#FFFDF5'),
  sky: color('Window sky').default('#BFE0E8'),
  glow: color('Lamp light').default('#FFE8A3'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  dusk: { backdrop: '#E9D2BE', wall: '#F2E3D3', floor: '#D9C3A8', sky: '#F29E6B', glow: '#FFD27F' },
  night: { backdrop: '#121B14', wall: '#2B3826', floor: '#223020', machine: '#DCE3CC', belt: '#151F12', sky: '#14233A', glow: '#FFD27F', paper: '#F4F1E4' },
  nordic: { backdrop: '#DCE4E9', wall: '#E9EEF1', floor: '#C9D4DB', machine: '#F8FAFB', belt: '#17242E', accent: '#2F6F8F', accent2: '#A7C4D4', pop: '#E4572E', sky: '#CFE6F2' },
  'mid-century': { backdrop: '#EBDDC6', wall: '#F4E9D8', floor: '#E0C9A6', machine: '#FFF8EC', belt: '#2E2A24', accent: '#D96C3D', accent2: '#2C7873', pop: '#E9B44C', sky: '#9BD1CC' },
};

type P = z.infer<typeof schema>;

const U = 44;
const LOOP = scene.loop;
const OX = 562;
const OY = 350;
const C30 = Math.cos(Math.PI / 6);
const INK = 'rgba(24,34,20,0.78)';
const ink = { stroke: INK, strokeWidth: 1.3 };

const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const at = (p: P3) => S(p).map((v) => v.toFixed(1)).join(',');
/** Plane y = const (faces the viewer's left): local x along world x, local y down. */
const planeY = (p: P3) => {
  const [x, y] = S(p);
  return `translate(${x.toFixed(1)} ${y.toFixed(1)}) matrix(${C30} 0.5 0 1 0 0)`;
};
/** Plane x = const (faces right): local x along world −y, local y down. */
const planeX = (p: P3) => {
  const [x, y] = S(p);
  return `translate(${x.toFixed(1)} ${y.toFixed(1)}) matrix(${C30} -0.5 0 1 0 0)`;
};
const spline = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;

/** A flat ticket lying on a surface, centred on (0,0) in screen space. */
const ticketPts = (() => {
  const c: P3[] = [[-0.42, -0.3, 0], [0.42, -0.3, 0], [0.42, 0.3, 0], [-0.42, 0.3, 0]];
  return pts(c, U);
})();

function Gear({ r, teeth, fill, dur, reverse }: { r: number; teeth: number; fill: string; dur: number; reverse?: boolean }) {
  const d: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 ? r * 0.8 : r;
    const a2 = a + Math.PI / (teeth * 2);
    d.push(`${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`, `${(Math.cos(a2) * rr).toFixed(1)},${(Math.sin(a2) * rr).toFixed(1)}`);
  }
  return (
    <g>
      <animateTransform attributeName="transform" type="rotate" values={reverse ? '360;0' : '0;360'} dur={`${dur}s`} repeatCount="indefinite" />
      <polygon points={d.join(' ')} fill={fill} stroke={INK} strokeWidth={1.2} strokeLinejoin="round" />
      <circle r={r * 0.3} fill={shade(fill, -0.3)} stroke={INK} strokeWidth={1.2} />
    </g>
  );
}

function Shadow({ ps, o = 0.22 }: { ps: P3[]; o?: number }) {
  return <polygon points={poly(ps)} fill="#0b1208" opacity={o} filter="url(#tm-blur)" />;
}

export default function TicketMill(p: P) {
  const night = parseInt(p.wall.slice(1, 3), 16) < 0x80;
  const moment = '0;0;1;0.2;0';
  const momentT = '0;0.72;0.75;0.8;1';

  // Belt path (on top of the conveyor) and outputs.
  const beltA = S([2.5, 4.1, 0.86]);
  const beltB = S([6.45, 4.1, 0.86]);
  const pipe: P3[] = [[7.1, 4.1, 1.9], [7.1, 4.1, 3.1], [8.9, 4.1, 3.1], [8.9, 2.55, 3.1]];
  const pipeD = 'M' + pipe.map(at).join(' L');
  const chuteA = S([7.0, 5.0, 0.56]);
  const chuteB = S([7.0, 7.25, 0.56]);
  const towerTop = S([9.9, 1.4, 4.4]);

  const tickets: ReactNode[] = [0, 1].map((k) => (
    <g key={k} opacity="0">
      <animateMotion
        dur="4s"
        begin={`${-k * 2}s`}
        repeatCount="indefinite"
        path={`M${beltA[0]},${beltA[1]} L${beltB[0]},${beltB[1]}`}
        keyPoints="0;0.42;0.42;1"
        keyTimes="0;0.35;0.55;1"
        calcMode="linear"
      />
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.06;0.94;1" dur="4s" begin={`${-k * 2}s`} repeatCount="indefinite" />
      <polygon points={ticketPts} fill={p.paper} stroke={INK} strokeWidth={1.2} />
      <polyline points={pts([[-0.2, -0.08, 0], [0.12, -0.08, 0]], U)} stroke={p.accent} strokeWidth={2.5} />
      <polyline points={pts([[-0.2, 0.06, 0], [0.05, 0.06, 0]], U)} stroke={INK} strokeWidth={1.5} />
      <circle cx={S([0.22, 0, 0])[0]} cy={S([0.22, 0, 0])[1]} r={3} fill={p.pop} />
    </g>
  ));

  const codeCards: ReactNode[] = [0, 1].map((k) => (
    <g key={k} opacity="0">
      <animateMotion dur="4s" begin={`${-k * 2}s`} repeatCount="indefinite" path={pipeD} keyPoints="0;0;1;1" keyTimes="0;0.02;0.4;1" calcMode="linear" />
      <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.03;0.36;0.4;1" dur="4s" begin={`${-k * 2}s`} repeatCount="indefinite" />
      <rect x={-9} y={-7} width={18} height={14} rx={3} fill={p.accent} stroke={INK} strokeWidth={1.2} />
      <path d="M-4,-2 L-1,1 L-4,4 M1,4 H5" stroke={p.paper} strokeWidth={1.6} fill="none" />
    </g>
  ));

  const envelopes: ReactNode[] = [0, 1].map((k) => (
    <g key={k} opacity="0">
      <animateMotion dur="4s" begin={`${-k * 2}s`} repeatCount="indefinite" path={`M${chuteA[0]},${chuteA[1]} L${chuteB[0]},${chuteB[1]}`} keyPoints="0;0;1;1" keyTimes="0;0.04;0.45;1" calcMode="linear" />
      <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.05;0.42;0.46;1" dur="4s" begin={`${-k * 2}s`} repeatCount="indefinite" />
      <polygon points={pts([[-0.26, -0.18, 0], [0.26, -0.18, 0], [0.26, 0.18, 0], [-0.26, 0.18, 0]], U)} fill={p.paper} stroke={INK} strokeWidth={1.2} />
      <polyline points={pts([[-0.26, -0.18, 0], [0, 0.02, 0], [0.26, -0.18, 0]], U)} fill="none" stroke={INK} strokeWidth={1} />
    </g>
  ));

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="tm-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(p.backdrop, 0.25)} />
          <stop offset="1" stopColor={p.backdrop} />
        </linearGradient>
        <linearGradient id="tm-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(p.sky, -0.12)} />
          <stop offset="1" stopColor={shade(p.sky, 0.35)} />
        </linearGradient>
        <radialGradient id="tm-pool">
          <stop offset="0" stopColor={p.glow} stopOpacity={night ? 0.6 : 0.45} />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="tm-flash">
          <stop offset="0" stopColor={p.glow} stopOpacity="0.95" />
          <stop offset="0.4" stopColor={p.accent2} stopOpacity="0.45" />
          <stop offset="1" stopColor={p.accent} stopOpacity="0" />
        </radialGradient>
        <filter id="tm-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="tm-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <clipPath id="tm-window">
          <polygon points={poly([[1.6, 0, 2.3], [5.8, 0, 2.3], [5.8, 0, 5.3], [1.6, 0, 5.3]])} />
        </clipPath>
        <clipPath id="tm-belt">
          <polygon points={poly([[2.4, 3.6, 0.8], [6.4, 3.6, 0.8], [6.4, 4.6, 0.8], [2.4, 4.6, 0.8]])} />
        </clipPath>
      </defs>

      <rect width="1200" height="900" fill="url(#tm-bg)" />
      {/* soft dot grid in the backdrop */}
      <g opacity={night ? 0.12 : 0.18}>
        {Array.from({ length: 26 }, (_, i) =>
          Array.from({ length: 19 }, (_, j) => <circle key={`${i}-${j}`} cx={24 + i * 46} cy={24 + j * 46} r={1.4} fill={night ? '#EAF2DC' : '#1E2A1A'} />),
        )}
      </g>

      <g transform={`translate(${OX} ${OY})`}>
        {/* ── room shell: slab, floor, two walls ── */}
        <IsoBox x={0} y={0} z={-0.6} w={12} d={10} h={0.6} color={shade(p.floor, -0.25)} u={U} top={false} ink={ink} />
        <Face u={U} ink={ink} fill={p.floor} p={[[0, 0, 0], [12, 0, 0], [12, 10, 0], [0, 10, 0]]} />
        <IsoGrid x={0} y={0} w={12} d={10} u={U} color={shade(p.floor, -0.35)} opacity={0.35} />
        <Face u={U} ink={ink} fill={shade(p.wall, -0.1)} p={[[0, 0, 0], [0, 10, 0], [0, 10, 7], [0, 0, 7]]} />
        <Face u={U} ink={ink} fill={p.wall} p={[[0, 0, 0], [12, 0, 0], [12, 0, 7], [0, 0, 7]]} />
        {/* wall trims: skirting + top cap */}
        <Face u={U} ink={ink} fill={shade(p.wall, -0.25)} p={[[0, 0.01, 0], [12, 0.01, 0], [12, 0.01, 0.35], [0, 0.01, 0.35]]} />
        <Face u={U} ink={ink} fill={shade(p.wall, -0.32)} p={[[0.01, 0, 0], [0.01, 10, 0], [0.01, 10, 0.35], [0.01, 0, 0.35]]} />
        <Face u={U} ink={ink} fill={shade(p.wall, 0.15)} p={[[0, 0, 7], [12, 0, 7], [12, -0.3, 7], [-0.3, -0.3, 7], [-0.3, 10, 7], [0, 10, 7]]} />

        {/* window with sky, drifting cloud and sun */}
        <IsoWindow face="left" plane={0} a={1.45} z={2.15} w={4.5} h={3.3} fill={shade(p.wall, -0.45)} u={U} ink={ink} />
        <g clipPath="url(#tm-window)">
          <polygon points={poly([[1.6, 0, 2.3], [5.8, 0, 2.3], [5.8, 0, 5.3], [1.6, 0, 5.3]])} fill="url(#tm-sky)" />
          <circle cx={S([4.9, 0, 4.4])[0]} cy={S([4.9, 0, 4.4])[1]} r={22} fill={night ? '#F4EFD8' : shade(p.glow, 0.3)} />
          <g opacity={night ? 0.35 : 0.9}>
            <animateTransform attributeName="transform" type="translate" values={`-60 -30;${180} ${90}`} dur={`${LOOP}s`} repeatCount="indefinite" />
            <ellipse cx={S([2.2, 0, 3.6])[0]} cy={S([2.2, 0, 3.6])[1]} rx={30} ry={11} fill="#ffffff" />
            <ellipse cx={S([2.2, 0, 3.6])[0] + 16} cy={S([2.2, 0, 3.6])[1] - 7} rx={18} ry={10} fill="#ffffff" />
          </g>
        </g>
        <polyline points={poly([[3.7, 0.01, 2.3], [3.7, 0.01, 5.3]])} stroke={shade(p.wall, -0.45)} strokeWidth={4} />
        <polyline points={poly([[1.6, 0.01, 3.8], [5.8, 0.01, 3.8]])} stroke={shade(p.wall, -0.45)} strokeWidth={4} />
        <IsoWindow face="left" plane={0.12} a={1.3} z={1.95} w={4.8} h={0.2} fill={shade(p.wall, 0.2)} u={U} ink={ink} />

        {/* wall sign */}
        <IsoWindow face="left" plane={0.02} a={1.0} z={5.75} w={7.4} h={0.8} fill={p.belt} u={U} ink={ink} />
        <g transform={planeY([1.25, 0.03, 5.98])}>
          <text x={0} y={0} fontFamily={FONTS.dela} fontSize={p.sign.length > 18 ? 13 : 16} letterSpacing={1} fill={p.paper} textLength={Math.min(p.sign.length * 15.5, 6.5 * U)} lengthAdjust="spacingAndGlyphs">
            {p.sign}
          </text>
        </g>
        <circle cx={S([8.1, 0.03, 6.15])[0]} cy={S([8.1, 0.03, 6.15])[1]} r={5} fill={p.pop} filter="url(#tm-glow)">
          <animate attributeName="opacity" values="1;0.25;1" dur="1s" repeatCount="indefinite" />
        </circle>

        {/* clock on the left wall: the minute hand runs a full lap per loop */}
        <g transform={planeX([0.02, 6.4, 5.3])}>
          <circle r={30} fill={p.machine} stroke={INK} strokeWidth={2.5} />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1={Math.cos((i / 12) * Math.PI * 2) * 22} y1={Math.sin((i / 12) * Math.PI * 2) * 22} x2={Math.cos((i / 12) * Math.PI * 2) * 26} y2={Math.sin((i / 12) * Math.PI * 2) * 26} stroke={INK} strokeWidth={2} />
          ))}
          <g>
            <animateTransform attributeName="transform" type="rotate" values="0;360" dur={`${LOOP}s`} repeatCount="indefinite" />
            <line x1={0} y1={0} x2={0} y2={-22} stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
          </g>
          <g transform="rotate(120)">
            <line x1={0} y1={0} x2={0} y2={-14} stroke={p.pop} strokeWidth={3.5} strokeLinecap="round" />
          </g>
          <circle r={3} fill={INK} />
        </g>
        {/* kanban board of ticket cards on the left wall */}
        <IsoWindow face="right" plane={0.02} a={1.2} z={2.4} w={3.4} h={2.2} fill={shade(p.machine, -0.05)} u={U} ink={ink} />
        {[0, 1, 2].map((c) =>
          [0, 1, 2].map((r) =>
            c + r < 4 ? (
              <IsoWindow key={`${c}${r}`} face="right" plane={0.03} a={1.45 + c * 1.05} z={3.95 - r * 0.6} w={0.8} h={0.42} fill={[p.paper, p.accent2, p.accent][(c + r) % 3]} u={U} ink={{ stroke: INK, strokeWidth: 1 }} />
            ) : null,
          ),
        )}

        {/* ── floor shadows (window light from the back-left) ── */}
        <Shadow ps={[[0.4, 5, 0], [2.4, 5, 0], [3.2, 6.4, 0], [1.2, 6.4, 0]]} />
        <Shadow ps={[[8.6, 2.5, 0], [11.2, 2.5, 0], [12, 4.6, 0], [9.4, 4.6, 0]]} />
        <Shadow ps={[[6.4, 4.9, 0], [7.8, 4.9, 0], [8.4, 5.8, 0], [7, 5.8, 0]]} o={0.18} />
        <ellipse cx={S([3.3, 4.1, 0])[0]} cy={S([3.3, 4.1, 0])[1]} rx={110} ry={56} fill="url(#tm-pool)">
          <Flicker dur={LOOP} seed={3} low={0.75} />
        </ellipse>
        <ellipse cx={S([5.8, 6.6, 0])[0]} cy={S([5.8, 6.6, 0])[1]} rx={110} ry={56} fill="url(#tm-pool)">
          <Flicker dur={LOOP} seed={8} low={0.8} />
        </ellipse>

        {/* ── PR tower (back right) ── */}
        <IsoBox x={8.6} y={0.3} w={2.6} d={2.2} h={4.4} color={p.machine} u={U} ink={ink} />
        <IsoBox x={8.5} y={0.2} w={2.8} d={2.4} h={0.35} color={shade(p.machine, -0.2)} u={U} ink={ink} top={false} />
        <IsoBox x={9.2} y={0.9} z={4.4} w={1.4} d={1.0} h={0.45} color={p.accent} u={U} ink={ink} />
        {/* screen */}
        <IsoWindow face="left" plane={2.5} a={8.85} z={1.4} w={2.1} h={2.6} fill={shade(p.belt, -0.2)} u={U} ink={ink} />
        <g transform={planeY([8.85, 2.51, 4.0])}>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={8} y={10 + i * 11} height={5} rx={2} width={0} fill={i === 1 ? p.pop : i === 3 ? p.accent2 : p.accent}>
              <animate attributeName="width" values={`0;0;${[52, 36, 60, 30][i]};${[52, 36, 60, 30][i]};0`} keyTimes={`0;${0.1 + i * 0.08};${0.2 + i * 0.08};0.94;1`} dur={`${LOOP}s`} repeatCount="indefinite" />
            </rect>
          ))}
          {/* git branch that grows, then merges at the moment */}
          <g stroke={p.paper} strokeWidth={3} fill="none" strokeLinecap="round">
            <line x1={16} y1={98} x2={16} y2={62} />
            <path d="M16,92 C16,80 40,84 40,72 C40,64 16,66 16,62" strokeDasharray="70" strokeDashoffset="70">
              <animate attributeName="stroke-dashoffset" values="70;70;0;0;70" keyTimes="0;0.45;0.74;0.95;1" dur={`${LOOP}s`} repeatCount="indefinite" />
            </path>
          </g>
          <circle cx={16} cy={98} r={4.5} fill={p.paper} />
          <circle cx={16} cy={60} r={6} fill={p.accent}>
            <animate attributeName="r" values={moment.replace(/1/g, '9').replace(/0\.2/g, '7').replace(/0(?![.])/g, '6')} keyTimes={momentT} dur={`${LOOP}s`} repeatCount="indefinite" />
          </circle>
          <text x={34} y={100} fontFamily={FONTS.chakra} fontWeight={700} fontSize={10} fill={p.paper} letterSpacing={1}>
            PR #1193
          </text>
        </g>
        {/* status LEDs on the right face */}
        {[0, 1, 2].map((i) => {
          const [x, y] = S([11.21, 1.9 - i * 0.55, 3.6]);
          return (
            <circle key={i} cx={x} cy={y} r={5} fill={[p.accent, p.accent2, p.pop][i]} stroke={INK} strokeWidth={1}>
              <animate attributeName="opacity" values="1;0.3;1" dur={`${[1, 2, 0.5][i]}s`} repeatCount="indefinite" />
            </circle>
          );
        })}
        {/* vents */}
        {[0, 1, 2, 3].map((i) => (
          <polyline key={i} points={poly([[11.21, 2.1, 1.0 + i * 0.25], [11.21, 0.7, 1.0 + i * 0.25]])} stroke={shade(p.machine, -0.4)} strokeWidth={2} />
        ))}
        {/* antenna + the merge flash */}
        <line x1={towerTop[0]} y1={towerTop[1] - 18} x2={towerTop[0]} y2={towerTop[1] - 62} stroke={INK} strokeWidth={2.5} />
        <circle cx={towerTop[0]} cy={towerTop[1] - 64} r={5} fill={p.pop} filter="url(#tm-glow)">
          <animate attributeName="opacity" values="1;1;0.2;0.2;1" keyTimes="0;0.4;0.5;0.9;1" dur="1s" repeatCount="indefinite" />
        </circle>
        <circle cx={towerTop[0]} cy={towerTop[1] - 30} r={10} fill="url(#tm-flash)" opacity="0">
          <animate attributeName="r" values="10;10;150;170;10" keyTimes="0;0.74;0.8;0.86;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values={moment} keyTimes={momentT} dur={`${LOOP}s`} repeatCount="indefinite" />
        </circle>
        <ellipse cx={towerTop[0]} cy={towerTop[1] - 30} rx={20} ry={10} fill="none" stroke={p.accent} strokeWidth={3} opacity="0">
          <animate attributeName="rx" values="20;20;190;20" keyTimes="0;0.75;0.9;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <animate attributeName="ry" values="10;10;95;10" keyTimes="0;0.75;0.9;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0;0.9;0;0" keyTimes="0;0.749;0.75;0.9;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </ellipse>
        {/* the moment: a MERGED chip pops above the tower, then settles away */}
        <g transform={`translate(${towerTop[0] + 6} ${towerTop[1] - 96})`}>
          <g>
            <animateTransform attributeName="transform" type="scale" values="0;0;1.9;1.5;1.5;0" keyTimes="0;0.72;0.75;0.78;0.95;1" dur={`${LOOP}s`} repeatCount="indefinite" />
            <rect x={-52} y={-17} width={104} height={34} rx={8} fill={p.belt} stroke={INK} strokeWidth={1.5} />
            <rect x={-52} y={-17} width={104} height={34} rx={8} fill="none" stroke={p.accent2} strokeWidth={2} transform="translate(4 4)" />
            <text x={0} y={6} textAnchor="middle" fontFamily={FONTS.chakra} fontWeight={700} fontSize={16} letterSpacing={2} fill={p.paper}>
              MERGED ✓
            </text>
          </g>
        </g>
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2;
          const [cx, cy] = [towerTop[0], towerTop[1] - 40];
          return (
            <line key={i} x1={cx} y1={cy} x2={cx} y2={cy} stroke={i % 2 ? p.accent2 : p.pop} strokeWidth={4} strokeLinecap="round" opacity="0">
              <animate attributeName="x1" values={`${cx};${cx};${cx + Math.cos(a) * 60};${cx + Math.cos(a) * 110}`} keyTimes="0;0.72;0.75;1" dur={`${LOOP}s`} repeatCount="indefinite" />
              <animate attributeName="y1" values={`${cy};${cy};${cy + Math.sin(a) * 30};${cy + Math.sin(a) * 55}`} keyTimes="0;0.72;0.75;1" dur={`${LOOP}s`} repeatCount="indefinite" />
              <animate attributeName="x2" values={`${cx};${cx};${cx + Math.cos(a) * 85};${cx + Math.cos(a) * 120}`} keyTimes="0;0.72;0.75;1" dur={`${LOOP}s`} repeatCount="indefinite" />
              <animate attributeName="y2" values={`${cy};${cy};${cy + Math.sin(a) * 42};${cy + Math.sin(a) * 60}`} keyTimes="0;0.72;0.75;1" dur={`${LOOP}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.72;0.75;0.86;1" dur={`${LOOP}s`} repeatCount="indefinite" />
            </line>
          );
        })}

        {/* ── inbox hopper (against the left wall) ── */}
        <IsoBox x={0.4} y={3.0} w={2.0} d={2.0} h={3.0} color={p.machine} u={U} ink={ink} />
        <IsoBox x={0.15} y={2.75} z={3.0} w={2.5} d={2.5} h={0.9} color={p.accent} u={U} ink={ink} />
        {/* tickets peeking out of the hopper mouth, jostling */}
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <animateTransform attributeName="transform" type="translate" values={`0 0;0 ${-4 - i * 2};0 0`} dur={`${[1, 2, 1][i]}s`} begin={`${-i * 0.3}s`} repeatCount="indefinite" {...spline} />
            <polygon points={poly([[0.6 + i * 0.55, 3.3 + i * 0.3, 3.9], [1.1 + i * 0.55, 3.2 + i * 0.3, 3.9], [1.2 + i * 0.55, 3.2 + i * 0.3, 4.6], [0.7 + i * 0.55, 3.3 + i * 0.3, 4.6]])} fill={p.paper} stroke={INK} strokeWidth={1.2} />
          </g>
        ))}
        <IsoWindow face="left" plane={5.26} a={0.6} z={3.25} w={1.6} h={0.45} fill={p.belt} u={U} ink={ink} />
        <g transform={planeY([0.75, 5.27, 3.33])}>
          <text x={0} y={0} fontFamily={FONTS.chakra} fontWeight={700} fontSize={13} letterSpacing={3} fill={p.paper} transform="translate(0 -2)">
            INBOX
          </text>
        </g>
        <IsoWindow face="right" plane={2.41} a={3.6} z={0.8} w={1.0} h={0.8} fill={p.belt} u={U} ink={ink} />
        {/* gauge on the hopper */}
        <g transform={planeY([1.4, 5.01, 1.9])}>
          <circle r={14} fill={p.paper} stroke={INK} strokeWidth={2} />
          <g>
            <animateTransform attributeName="transform" type="rotate" values="-60;50;-60" dur="2s" repeatCount="indefinite" {...spline} />
            <line x1={0} y1={0} x2={0} y2={-10} stroke={p.pop} strokeWidth={2.5} strokeLinecap="round" />
          </g>
        </g>

        {/* pendant lamps */}
        {[[3.3, 4.1], [5.8, 6.6]].map(([lx, ly], i) => {
          const top = S([lx, ly, 7.6]);
          const sh = S([lx, ly, 4.6]);
          return (
            <g key={i}>
              <line x1={top[0]} y1={top[1] - 200} x2={sh[0]} y2={sh[1]} stroke={INK} strokeWidth={1.5} />
              <path d={`M${sh[0] - 16},${sh[1] + 16} L${sh[0] - 6},${sh[1]} L${sh[0] + 6},${sh[1]} L${sh[0] + 16},${sh[1] + 16} Z`} fill={p.accent} stroke={INK} strokeWidth={1.2} />
              <ellipse cx={sh[0]} cy={sh[1] + 17} rx={9} ry={4} fill={p.glow} filter="url(#tm-glow)">
                <Flicker dur={LOOP} seed={i + 11} low={0.6} />
              </ellipse>
            </g>
          );
        })}

        {/* ── conveyor ── */}
        <IsoBox x={2.4} y={3.6} w={4.0} d={1.0} h={0.8} color={p.belt} u={U} ink={ink} />
        <g clipPath="url(#tm-belt)">
          <g>
            <animateTransform attributeName="transform" type="translate" values={`0 0;${(0.5 * C30 * U).toFixed(2)} ${(0.25 * U).toFixed(2)}`} dur="0.5s" repeatCount="indefinite" />
            {Array.from({ length: 11 }, (_, i) => (
              <polyline key={i} points={poly([[1.9 + i * 0.5, 3.6, 0.8], [1.9 + i * 0.5, 4.6, 0.8]])} stroke={shade(p.belt, 0.25)} strokeWidth={2} />
            ))}
          </g>
        </g>
        {/* rollers on the front face */}
        {Array.from({ length: 7 }, (_, i) => {
          const [x, y] = S([2.8 + i * 0.6, 4.6, 0.4]);
          return (
            <g key={i} transform={`translate(${x} ${y}) matrix(${C30} 0.5 0 1 0 0)`}>
              <circle r={7} fill={shade(p.belt, 0.15)} stroke={INK} strokeWidth={1} />
              <g>
                <animateTransform attributeName="transform" type="rotate" values="0;360" dur="1s" repeatCount="indefinite" />
                <line x1={-5} y1={0} x2={5} y2={0} stroke={shade(p.belt, 0.5)} strokeWidth={1.5} />
              </g>
            </g>
          );
        })}
        {/* reading arch: back pillar */}
        <IsoBox x={4.0} y={3.25} w={0.8} d={0.3} h={2.7} color={p.machine} u={U} ink={ink} />

        {tickets}

        {/* scanning light sheet */}
        <Face u={U} ink={{ strokeWidth: 0 }} fill={p.accent2} opacity={0.3} p={[[4.4, 3.55, 0.82], [4.4, 4.65, 0.82], [4.4, 4.65, 2.7], [4.4, 3.55, 2.7]]}>
          <animate attributeName="opacity" values="0.12;0.45;0.12" dur="1s" repeatCount="indefinite" />
        </Face>
        <polyline points={poly([[4.4, 3.6, 0.83], [4.4, 4.6, 0.83]])} stroke={p.accent2} strokeWidth={3} filter="url(#tm-glow)" />
        {/* front pillar + beam */}
        <IsoBox x={4.0} y={4.6} w={0.8} d={0.3} h={2.7} color={p.machine} u={U} ink={ink} />
        <IsoBox x={3.9} y={3.2} z={2.7} w={1.0} d={1.75} h={0.5} color={p.accent} u={U} ink={ink} />
        <g transform={planeY([4.0, 4.96, 2.86])}>
          <text x={2} y={0} fontFamily={FONTS.chakra} fontWeight={700} fontSize={9} letterSpacing={1.5} fill={p.paper}>
            READ
          </text>
        </g>
        <circle cx={S([4.4, 4.1, 3.3])[0]} cy={S([4.4, 4.1, 3.3])[1]} r={5} fill={p.accent2} stroke={INK} strokeWidth={1} filter="url(#tm-glow)">
          <animate attributeName="opacity" values="1;0.3;1;1" keyTimes="0;0.1;0.2;1" dur="2s" repeatCount="indefinite" />
        </circle>

        {/* ── splitter ── */}
        <IsoBox x={6.4} y={3.3} w={1.4} d={1.6} h={1.9} color={p.machine} u={U} ink={ink} />
        <IsoBox x={6.55} y={3.45} z={1.9} w={1.1} d={1.3} h={0.25} color={p.accent2} u={U} ink={ink} />
        <g transform={planeY([6.75, 4.91, 1.15])}>
          <Gear r={13} teeth={9} fill={p.accent2} dur={4} />
        </g>
        <g transform={planeY([7.35, 4.91, 1.45])}>
          <Gear r={9} teeth={7} fill={p.accent} dur={2} reverse />
        </g>
        <IsoWindow face="right" plane={7.81} a={3.7} z={0.3} w={0.8} h={1.2} fill={shade(p.machine, -0.25)} u={U} ink={ink} />
        <polyline points={poly([[7.81, 4.1, 0.4], [7.81, 4.1, 1.4]])} stroke={p.pop} strokeWidth={2.5} />

        {/* pipe up to the tower */}
        <path d={pipeD} fill="none" stroke={INK} strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" />
        <path d={pipeD} fill="none" stroke={shade(p.machine, -0.08)} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
        <path d={pipeD} fill="none" stroke="#ffffff" strokeOpacity={0.6} strokeWidth={2.5} strokeLinejoin="round" transform="translate(-2 -2)" />
        {codeCards}

        {/* mail chute */}
        <IsoBox x={6.6} y={4.9} w={0.8} d={2.4} h={0.5} color={p.belt} u={U} ink={ink} />
        {envelopes}

        {/* ── mailbox ── */}
        <Shadow ps={[[6.4, 8.3, 0], [7.6, 8.3, 0], [8.2, 9.3, 0], [7, 9.3, 0]]} />
        <IsoBox x={6.6} y={7.3} w={0.8} d={0.8} h={0.7} color={shade(p.belt, 0.1)} u={U} ink={ink} />
        <IsoBox x={6.3} y={7.2} z={0.7} w={1.4} d={1.1} h={1.0} color={p.accent} u={U} ink={ink} />
        <IsoBox x={6.25} y={7.15} z={1.7} w={1.5} d={1.2} h={0.18} color={shade(p.accent, -0.15)} u={U} ink={ink} />
        <IsoWindow face="left" plane={8.31} a={6.55} z={1.25} w={0.9} h={0.14} fill={p.belt} u={U} ink={ink} />
        <g transform={planeX([7.71, 7.55, 1.2])}>
          <line x1={0} y1={0} x2={0} y2={0} stroke={INK} />
          <g>
            <animateTransform attributeName="transform" type="rotate" values="90;90;0;0;90" keyTimes="0;0.72;0.75;0.95;1" dur={`${LOOP}s`} repeatCount="indefinite" />
            <rect x={-2} y={-30} width={4} height={30} fill={INK} />
            <rect x={-2} y={-30} width={18} height={12} fill={p.pop} stroke={INK} strokeWidth={1.2} />
          </g>
          <circle r={3.5} fill={INK} />
        </g>

        {/* ── operator desk (front left) ── */}
        <Shadow ps={[[1.0, 8.4, 0], [3.6, 8.4, 0], [4.2, 9.5, 0], [1.6, 9.5, 0]]} />
        {[[1.1, 7.1], [3.4, 7.1], [1.1, 8.25], [3.4, 8.25]].map(([lx, ly], i) => (
          <IsoBox key={i} x={lx} y={ly} w={0.12} d={0.12} h={1.1} color={shade(p.belt, 0.2)} u={U} ink={ink} />
        ))}
        <IsoBox x={1.0} y={7.0} z={1.1} w={2.6} d={1.4} h={0.15} color={shade(p.accent2, 0.35)} u={U} ink={ink} />
        {/* monitor showing the reply being drafted */}
        <IsoBox x={1.6} y={7.3} z={1.25} w={0.2} d={0.2} h={0.35} color={INK.startsWith('rgba') ? shade(p.belt, 0.1) : p.belt} u={U} ink={ink} />
        <IsoBox x={1.2} y={7.35} z={1.55} w={1.2} d={0.1} h={0.85} color={shade(p.belt, 0.1)} u={U} ink={ink} />
        <IsoWindow face="left" plane={7.46} a={1.27} z={1.62} w={1.06} h={0.7} fill={p.paper} u={U} ink={{ strokeWidth: 0 }} />
        <g transform={planeY([1.32, 7.47, 2.2])}>
          {[0, 1, 2].map((i) => (
            <rect key={i} x={2} y={i * 7} height={3.5} rx={1.5} width={0} fill={i === 0 ? p.accent : INK}>
              <animate attributeName="width" values={`0;0;${[22, 34, 26][i]};${[22, 34, 26][i]};0`} keyTimes={`0;${0.2 + i * 0.1};${0.3 + i * 0.1};0.95;1`} dur={`${LOOP}s`} repeatCount="indefinite" />
            </rect>
          ))}
        </g>
        {/* tea bowl with steam */}
        <IsoCylinder x={3.05} y={7.85} z={1.25} r={0.2} h={0.22} color={p.accent} u={U} ink={ink} />
        {[0, 1].map((i) => {
          const [sx, sy] = S([3.05 + i * 0.08, 7.85, 1.6]);
          return (
            <path key={i} d={`M${sx},${sy} c-6,-8 6,-14 0,-22 c-6,-8 6,-14 0,-22`} fill="none" stroke={night ? '#ffffff' : shade(p.wall, 0.4)} strokeWidth={2.5} strokeLinecap="round" opacity="0">
              <animate attributeName="opacity" values="0;0.85;0" dur="2s" begin={`${-i}s`} repeatCount="indefinite" />
              <animateTransform attributeName="transform" type="translate" values="0 6;0 -10" dur="2s" begin={`${-i}s`} repeatCount="indefinite" />
            </path>
          );
        })}
        {/* stool */}
        <IsoCylinder x={2.4} y={9.2} r={0.35} h={0.7} color={p.accent2} u={U} ink={ink} />

        {/* potted plant (front, by the mailbox) */}
        <IsoCylinder x={9.6} y={8.4} r={0.45} h={0.7} color={p.pop} u={U} ink={ink} />
        <g>
          <animateTransform attributeName="transform" type="rotate" values={`-2 ${S([9.6, 8.4, 0.8]).join(' ')};2 ${S([9.6, 8.4, 0.8]).join(' ')};-2 ${S([9.6, 8.4, 0.8]).join(' ')}`} dur="4s" repeatCount="indefinite" {...spline} />
          <IsoCylinder x={9.6} y={8.4} z={0.7} r={0.62} h={0.05} color={p.accent} u={U} ink={ink} cone={{ h: 1.5, color: p.accent }} />
          <IsoCylinder x={9.6} y={8.4} z={1.5} r={0.45} h={0.05} color={shade(p.accent, 0.15)} u={U} ink={ink} cone={{ h: 1.2, color: shade(p.accent, 0.15) }} />
        </g>
      </g>

      {/* faint vignette */}
      <rect width="1200" height="900" fill="url(#tm-bg)" opacity="0" />
    </svg>
  );
}
