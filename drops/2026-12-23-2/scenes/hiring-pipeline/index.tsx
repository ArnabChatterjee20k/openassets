import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text, toggle } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, IsoWindow, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Hiring Pipeline',
  description:
    'Careers-page hero: an isometric hiring machine. Paper-plane applications fly into the hopper, CV cards ride a conveyor through the interview booth, a press stamps each one with the citrus seal, and the hire drops into the welcome tray beside a fresh desk. Loops seamlessly.',
  tags: ['hero', 'isometric', 'hiring', 'careers', 'process', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  sign: text('Wall sign').default('POMELO · NOW HIRING'),
  booth: text('Booth sign').default('INTERVIEW'),
  welcome: text('Welcome bubble').default('Welcome aboard!'),
  backdrop: color('Backdrop').default('#FFF8E1'),
  wall: color('Wall').default('#FFE9A8'),
  floor: color('Floor').default('#F6D98A'),
  skyTop: color('Window sky').default('#8FD3F4'),
  skyBottom: color('Window horizon').default('#FFF1C9'),
  machine: color('Machine').default('#FFF8E1'),
  belt: color('Belt').default('#2E3B2C'),
  accent: color('Citrus').default('#FF7A00'),
  accent2: color('Leaf').default('#2BB24C'),
  pop: color('Pop').default('#FF3D7F'),
  paper: color('CV cards').default('#FFFFFF'),
  ink: color('Ink').default('#1C2B1A'),
  night: toggle('After hours (lamps on)').default(false),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  dusk: { backdrop: '#FFE3C9', wall: '#FFC9A3', floor: '#F2A97E', skyTop: '#6B4A8C', skyBottom: '#FF9A62', machine: '#FFF1E6', night: true },
  night: { backdrop: '#13201A', wall: '#24382C', floor: '#2E4536', skyTop: '#0B1630', skyBottom: '#28406B', machine: '#E8EFE6', belt: '#141C14', paper: '#F4F7F1', ink: '#0B120C', night: true },
  memphis: { backdrop: '#FFF6E9', wall: '#FFE3D3', floor: '#FFC2B0', skyTop: '#7FD8D0', skyBottom: '#FFF6E9', accent: '#FF6F91', accent2: '#00B3A4', pop: '#FFC93C', ink: '#1A1A2E', belt: '#2A2A40' },
  matcha: { backdrop: '#EEF1E6', wall: '#DCE3CC', floor: '#C5D1AE', skyTop: '#A9CFE0', skyBottom: '#EEF1E6', accent: '#E85D3F', accent2: '#6A8D3A', pop: '#C9A227', ink: '#1E2A1A', belt: '#33402E' },
};

type P = z.infer<typeof schema>;

const U = 42;
const LOOP = scene.loop;
const OX = 470;
const OY = 312;
const C30 = Math.cos(Math.PI / 6);
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const spline = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;

// Conveyor geometry (world units).
const BELT = { x0: 0.6, x1: 13, y0: 4, y1: 5.4, z: 1.2 };
const LANE = 4.7;
const CARD_Z = BELT.z + 0.05;
const STAMP_X = 10.1;
const TRAY: P3 = [13.75, 4.75, 0.55];
// Card timing (fractions of a card's 6 s life): ride the belt until BELT_SHARE,
// hop into the tray by LAND, then fade.
const BELT_SHARE = 0.82;
const LAND = 0.9;
const CARD_X0 = BELT.x0 + 0.3;
const CARD_X1 = BELT.x1 - 0.1;
const ARRIVE = ((STAMP_X - CARD_X0) / (CARD_X1 - CARD_X0)) * BELT_SHARE; // at the press
const mod = (v: number) => ((v % LOOP) + LOOP) % LOOP;
/** Begin offsets chosen so each card is under the press at t = 1, 3, 5 s (the press's contact beats). */
const CARD_BEGINS = [1, 3, 5].map((t) => -mod(ARRIVE * LOOP - t));
/** The loop's "moment": one card lands in the welcome tray (fraction of the loop). */
const MOMENT = mod(LAND * LOOP + CARD_BEGINS[2]) / LOOP;

function Card({ p, begin, path, beltFrac, seed }: { p: P; begin: number; path: string; beltFrac: number; seed: number }) {
  const w = 0.46;
  const d = 0.36;
  const top = poly([[-w, -d, 0], [w, -d, 0], [w, d, 0], [-w, d, 0]]);
  const side = poly([[-w, d, 0], [w, d, 0], [w, d, -0.06], [-w, d, -0.06]]);
  const side2 = poly([[w, -d, 0], [w, d, 0], [w, d, -0.06], [w, -d, -0.06]]);
  const [ax, ay] = S([-0.22, -0.02, 0]);
  const line = (y: number, l: number) => poly([[0.02, y, 0], [0.02 + l, y, 0]]);
  const [sx, sy] = S([0.2, 0.12, 0]);
  const b = `${begin.toFixed(3)}s`;
  const hue = [p.accent2, p.pop, p.accent][seed % 3];
  return (
    <g opacity="0">
      <animateMotion dur={`${LOOP}s`} begin={b} repeatCount="indefinite" path={path} keyPoints={`0;${beltFrac.toFixed(4)};1;1`} keyTimes={`0;${BELT_SHARE};${LAND};1`} calcMode="linear" />
      <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.03;0.92;0.97;1" dur={`${LOOP}s`} begin={b} repeatCount="indefinite" />
      <polygon points={side} fill={shade(p.paper, -0.25)} stroke={p.ink} strokeWidth="1.2" strokeLinejoin="round" />
      <polygon points={side2} fill={shade(p.paper, -0.12)} stroke={p.ink} strokeWidth="1.2" strokeLinejoin="round" />
      <polygon points={top} fill={p.paper} stroke={p.ink} strokeWidth="1.4" strokeLinejoin="round" />
      <ellipse cx={ax} cy={ay} rx={0.15 * U * 1.22} ry={0.15 * U * 0.7} fill={hue} stroke={p.ink} strokeWidth="1" />
      <polyline points={line(-0.16, 0.36)} stroke={p.ink} strokeWidth="2.2" strokeLinecap="round" />
      <polyline points={line(-0.02, 0.26)} stroke={shade(p.ink, 0.5)} strokeWidth="1.6" strokeLinecap="round" />
      {/* the seal appears once the press has stamped it */}
      <g opacity="0">
        <animate attributeName="opacity" values="0;0;1;1" keyTimes={`0;${ARRIVE.toFixed(3)};${(ARRIVE + 0.01).toFixed(3)};1`} dur={`${LOOP}s`} begin={b} repeatCount="indefinite" />
        <ellipse cx={sx} cy={sy} rx={0.16 * U * 1.22} ry={0.16 * U * 0.7} fill={p.accent} stroke={p.ink} strokeWidth="1" />
        <ellipse cx={sx} cy={sy} rx={0.08 * U * 1.22} ry={0.08 * U * 0.7} fill="none" stroke={p.paper} strokeWidth="1.2" />
      </g>
    </g>
  );
}

function Gear({ cx, cy, r, teeth, dur, reverse, fill, ink }: { cx: number; cy: number; r: number; teeth: number; dur: number; reverse?: boolean; fill: string; ink: string }) {
  const d = Array.from({ length: teeth * 2 }, (_, i) => {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 ? r : r * 1.22;
    const a2 = a + Math.PI / (teeth * 2);
    return `${i ? 'L' : 'M'}${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)} L${(Math.cos(a2) * rr).toFixed(1)},${(Math.sin(a2) * rr).toFixed(1)}`;
  }).join(' ');
  return (
    <g transform={`translate(${cx} ${cy}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
      <g>
        <animateTransform attributeName="transform" type="rotate" values={reverse ? '360;0' : '0;360'} dur={`${dur}s`} repeatCount="indefinite" />
        <path d={`${d} Z`} fill={fill} stroke={ink} strokeWidth="1.2" strokeLinejoin="round" />
        <circle r={r * 0.35} fill={shade(fill, -0.3)} stroke={ink} strokeWidth="1" />
      </g>
    </g>
  );
}

function PaperPlane({ p, begin, path }: { p: P; begin: string; path: string }) {
  return (
    <g opacity="0">
      <animateMotion dur="3s" begin={begin} repeatCount="indefinite" path={path} rotate="auto" />
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.08;0.85;1" dur="3s" begin={begin} repeatCount="indefinite" />
      <polygon points="18,0 -14,-12 -6,2" fill={p.paper} stroke={p.ink} strokeWidth="1.4" strokeLinejoin="round" />
      <polygon points="18,0 -6,2 -10,11" fill={shade(p.paper, -0.2)} stroke={p.ink} strokeWidth="1.4" strokeLinejoin="round" />
    </g>
  );
}

function Plant({ x, y, z = 0, s = 1, p }: { x: number; y: number; z?: number; s?: number; p: P }) {
  const [cx, cy] = S([x, y, z + 0.55 * s]);
  return (
    <g>
      <IsoCylinder x={x} y={y} z={z} r={0.28 * s} h={0.55 * s} color={p.accent} u={U} ink={{ stroke: p.ink }} />
      <g>
        <animateTransform attributeName="transform" type="rotate" values={`-3 ${cx} ${cy};3 ${cx} ${cy};-3 ${cx} ${cy}`} dur="3s" repeatCount="indefinite" {...spline} />
        {[-50, -15, 20, 55].map((a, i) => (
          <ellipse key={i} cx={cx + Math.sin((a * Math.PI) / 180) * 14 * s} cy={cy - 16 * s} rx={6 * s} ry={17 * s} transform={`rotate(${a} ${cx + Math.sin((a * Math.PI) / 180) * 14 * s} ${cy - 16 * s})`} fill={i % 2 ? p.accent2 : shade(p.accent2, -0.2)} stroke={p.ink} strokeWidth="1.1" />
        ))}
      </g>
    </g>
  );
}

export default function HiringPipeline(p: P) {
  const INK = { stroke: p.ink, strokeWidth: 1.3 };
  const dark = parseInt(p.wall.slice(1, 3), 16) < 90;
  const ROOM = { x: 16, y: 9, h: 6.6 };

  // Card path: along the belt lane, then a short hop into the tray.
  const a = S([CARD_X0, LANE, CARD_Z]);
  const b2 = S([CARD_X1, LANE, CARD_Z]);
  const c = S(TRAY);
  const hop = S([(BELT.x1 + TRAY[0]) / 2, LANE, CARD_Z + 0.5]);
  const cardPath = `M${a[0].toFixed(1)},${a[1].toFixed(1)} L${b2[0].toFixed(1)},${b2[1].toFixed(1)} Q${hop[0].toFixed(1)},${hop[1].toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)}`;
  // keyPoints are fractions of path length: measure the straight run and the hop curve.
  const L1 = Math.hypot(b2[0] - a[0], b2[1] - a[1]);
  let L2 = 0;
  for (let i = 0, prev = b2; i < 24; i++) {
    const t = (i + 1) / 24;
    const pt: [number, number] = [(1 - t) ** 2 * b2[0] + 2 * (1 - t) * t * hop[0] + t * t * c[0], (1 - t) ** 2 * b2[1] + 2 * (1 - t) * t * hop[1] + t * t * c[1]];
    L2 += Math.hypot(pt[0] - prev[0], pt[1] - prev[1]);
    prev = pt;
  }
  const beltFrac = L1 / (L1 + L2);

  // Press timing on a 2 s cycle: contact at 0.5 of the cycle (t = 1, 3, 5).
  const pressKT = '0;0.36;0.47;0.55;0.68;1';
  const pressV = (dy: number) => `0 0;0 0;0 ${dy};0 ${dy};0 0;0 0`;
  const drop = 0.55 * U;

  const hopperMouth = S([1.5, 4.7, 4.3]);
  const planeA = `M-260,-120 C-120,-200 ${hopperMouth[0] - 120},${hopperMouth[1] - 150} ${hopperMouth[0]},${hopperMouth[1] - 6}`;
  const planeB = `M-120,-260 C40,-240 ${hopperMouth[0] + 110},${hopperMouth[1] - 170} ${hopperMouth[0] + 4},${hopperMouth[1] - 4}`;

  const m = MOMENT.toFixed(3);
  const m2 = Math.min(0.99, MOMENT + 0.02).toFixed(3);
  const m3 = Math.min(0.995, MOMENT + 0.2).toFixed(3);
  const [trayX, trayY] = S(TRAY);
  const [chairX, chairY] = S([14.6, 7.8, 2.6]);

  const boothText = S([5.05, 6.12, 3.18]);
  const [clockX, clockY] = S([0.02, 6.6, 4.4]);
  const [gaugeX, gaugeY] = S([1.6, 5.82, 2.85]);
  const [roofX, roofY] = S([6.5, 4.7, 3.6]);

  const sparks: ReactNode[] = Array.from({ length: 16 }, (_, i) => {
    const ang = -Math.PI / 2 + (rand(i * 3.3) - 0.5) * 2.4;
    const dist = 50 + rand(i * 7.1) * 70;
    const dx = Math.cos(ang) * dist;
    const dy = Math.sin(ang) * dist;
    const col = [p.accent, p.accent2, p.pop][i % 3];
    return (
      <g key={i} opacity="0">
        <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;${dx.toFixed(1)} ${dy.toFixed(1)};${(dx * 1.2).toFixed(1)} ${(dy + 50).toFixed(1)};${(dx * 1.2).toFixed(1)} ${(dy + 50).toFixed(1)}`} keyTimes={`0;${m};${m2};${m3};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${m};${m2};${m3};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
        <rect x={trayX - 3} y={trayY - 14} width={i % 2 ? 7 : 5} height={i % 2 ? 4 : 7} rx="1" fill={col} stroke={p.ink} strokeWidth="0.8" transform={`rotate(${i * 37} ${trayX} ${trayY - 12})`} />
      </g>
    );
  });

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="hp-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id="hp-bg" cx="0.5" cy="0.45" r="0.7">
          <stop offset="0" stopColor={shade(p.backdrop, dark ? 0.08 : 0.4)} />
          <stop offset="1" stopColor={p.backdrop} />
        </radialGradient>
        <radialGradient id="hp-pool">
          <stop offset="0" stopColor="#FFE7A0" stopOpacity="0.7" />
          <stop offset="1" stopColor="#FFE7A0" stopOpacity="0" />
        </radialGradient>
        <filter id="hp-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <filter id="hp-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <clipPath id="hp-win1">
          <polygon points={poly([[3, 0.03, 2.2], [6.2, 0.03, 2.2], [6.2, 0.03, 4.6], [3, 0.03, 4.6]])} />
        </clipPath>
      </defs>

      {/* ── Backdrop: paper with a soft lift and a big citrus sun ── */}
      <rect width="1200" height="900" fill="url(#hp-bg)" />
      <circle cx="1060" cy="150" r="120" fill={dark ? '#FFF3D6' : p.accent} opacity={dark ? 0.08 : 0.18} />
      <circle cx="1060" cy="150" r="80" fill={dark ? '#FFF3D6' : p.accent} opacity={dark ? 0.6 : 0.25}>
        <animate attributeName="r" values="80;88;80" dur={`${LOOP}s`} repeatCount="indefinite" {...spline} />
      </circle>
      {Array.from({ length: 24 }, (_, i) => (
        <circle key={i} cx={60 + rand(i * 2.1) * 1080} cy={40 + rand(i * 5.3) * 820} r={2 + rand(i * 1.7) * 2.5} fill={[p.accent, p.accent2, p.pop][i % 3]} opacity="0.5">
          <animate attributeName="opacity" values="0.15;0.6;0.15" dur={`${[2, 3, 6][i % 3]}s`} begin={`-${(rand(i * 9.1) * 3).toFixed(2)}s`} repeatCount="indefinite" />
        </circle>
      ))}

      <g transform={`translate(${OX} ${OY})`}>
        {/* ── Room shell: floor slab, two walls ── */}
        <polygon points={poly([[0, ROOM.y, -0.5], [ROOM.x, ROOM.y, -0.5], [ROOM.x, ROOM.y, 0], [0, ROOM.y, 0]])} fill={shade(p.floor, -0.35)} stroke={p.ink} strokeWidth="1.3" />
        <polygon points={poly([[ROOM.x, 0, -0.5], [ROOM.x, ROOM.y, -0.5], [ROOM.x, ROOM.y, 0], [ROOM.x, 0, 0]])} fill={shade(p.floor, -0.2)} stroke={p.ink} strokeWidth="1.3" />
        <polygon points={poly([[0, 0, 0], [0, 0, ROOM.h], [0, ROOM.y, ROOM.h], [0, ROOM.y, 0]])} fill={shade(p.wall, -0.12)} stroke={p.ink} strokeWidth="1.3" />
        <polygon points={poly([[0, 0, 0], [ROOM.x, 0, 0], [ROOM.x, 0, ROOM.h], [0, 0, ROOM.h]])} fill={p.wall} stroke={p.ink} strokeWidth="1.3" />
        {/* wall caps */}
        <polygon points={poly([[-0.3, -0.3, ROOM.h], [ROOM.x, -0.3, ROOM.h], [ROOM.x, 0, ROOM.h], [0, 0, ROOM.h], [0, ROOM.y, ROOM.h], [-0.3, ROOM.y, ROOM.h]])} fill={shade(p.wall, 0.3)} stroke={p.ink} strokeWidth="1.3" />
        <polygon points={poly([[0, 0, 0.01], [ROOM.x, 0, 0.01], [ROOM.x, ROOM.y, 0.01], [0, ROOM.y, 0.01]])} fill={p.floor} stroke={p.ink} strokeWidth="1.3" />
        {/* floor boards */}
        <g stroke={shade(p.floor, -0.18)} strokeWidth="1">
          {Array.from({ length: 8 }, (_, i) => (
            <polyline key={i} points={poly([[0, i + 1, 0.02], [ROOM.x, i + 1, 0.02]])} fill="none" />
          ))}
        </g>
        {/* skirting */}
        <polygon points={poly([[0, 0, 0], [ROOM.x, 0, 0], [ROOM.x, 0, 0.3], [0, 0, 0.3]])} fill={shade(p.wall, -0.25)} />
        <polygon points={poly([[0, 0, 0], [0, ROOM.y, 0], [0, ROOM.y, 0.3], [0, 0, 0.3]])} fill={shade(p.wall, -0.35)} />

        {/* window with drifting clouds */}
        <IsoWindow face="left" plane={0.02} a={2.85} z={2.05} w={3.5} h={2.7} fill={shade(p.wall, -0.45)} u={U} ink={INK} />
        <IsoWindow face="left" plane={0.03} a={3} z={2.2} w={3.2} h={2.4} fill="url(#hp-sky)" u={U} ink={{ strokeWidth: 0 }} />
        <g clipPath="url(#hp-win1)">
          {[0, 1].map((k) => {
            const [cx, cy] = S([3.4 + k * 1.7, 0.03, 3.9 - k * 0.6]);
            return (
              <g key={k}>
                <animateTransform attributeName="transform" type="translate" values={`${-40 + k * 20} ${-20 + k * 10};${80 + k * 20} ${40 + k * 10};${-40 + k * 20} ${-20 + k * 10}`} dur={`${LOOP}s`} repeatCount="indefinite" {...spline} />
                <ellipse cx={cx} cy={cy} rx="26" ry="9" fill="#FFFFFF" opacity={dark ? 0.35 : 0.9} />
                <ellipse cx={cx + 10} cy={cy - 6} rx="14" ry="8" fill="#FFFFFF" opacity={dark ? 0.35 : 0.9} />
              </g>
            );
          })}
        </g>
        <polyline points={poly([[4.6, 0.04, 2.2], [4.6, 0.04, 4.6]])} stroke={shade(p.wall, -0.45)} strokeWidth="3" />
        <polyline points={poly([[3, 0.04, 3.4], [6.2, 0.04, 3.4]])} stroke={shade(p.wall, -0.45)} strokeWidth="3" />
        <IsoWindow face="left" plane={0.25} a={2.7} z={1.9} w={3.8} h={0.14} fill={shade(p.wall, 0.35)} u={U} ink={INK} />

        {/* wall sign plate + lettering in the wall's plane */}
        <IsoWindow face="left" plane={0.02} a={7.4} z={4.9} w={7.6} h={1.05} fill={p.ink} u={U} ink={INK} />
        <g transform={`translate(${S([7.75, 0.02, 5.22])[0]} ${S([7.75, 0.02, 5.22])[1]}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
          <text x="0" y="0" fontFamily={FONTS.spacemono} fontWeight="700" fontSize={U * 0.52} textLength={U * 6.2} lengthAdjust="spacingAndGlyphs" fill={p.wall}>
            {p.sign}
          </text>
        </g>
        <g transform={`translate(${S([14.5, 0.02, 5.42])[0]} ${S([14.5, 0.02, 5.42])[1]}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
          <circle r="7" fill={p.accent2}>
            <animate attributeName="opacity" values="1;0.25;1" dur="1s" repeatCount="indefinite" />
          </circle>
        </g>

        {/* poster: role list on the wall */}
        <IsoWindow face="left" plane={0.02} a={11.6} z={1.6} w={2.2} h={2.8} fill={p.paper} u={U} ink={INK} />
        {[0, 1, 2, 3].map((i) => (
          <polyline key={i} points={poly([[11.9, 0.03, 3.9 - i * 0.6], [11.9 + (i % 2 ? 1.2 : 1.6), 0.03, 3.9 - i * 0.6]])} stroke={i === 0 ? p.accent : shade(p.ink, 0.4)} strokeWidth={i === 0 ? 5 : 3} strokeLinecap="round" />
        ))}

        {/* clock on the left wall */}
        <g transform={`translate(${clockX} ${clockY}) matrix(${-C30}, 0.5, 0, 1, 0, 0)`}>
          <circle r="26" fill={p.paper} stroke={p.ink} strokeWidth="2" />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1={Math.cos((i / 12) * Math.PI * 2) * 20} y1={Math.sin((i / 12) * Math.PI * 2) * 20} x2={Math.cos((i / 12) * Math.PI * 2) * 23} y2={Math.sin((i / 12) * Math.PI * 2) * 23} stroke={p.ink} strokeWidth="1.5" />
          ))}
          <line x1="0" y1="0" x2="0" y2="-12" stroke={p.ink} strokeWidth="3" strokeLinecap="round" transform="rotate(60)" />
          <g>
            <animateTransform attributeName="transform" type="rotate" values="0;360" dur={`${LOOP}s`} repeatCount="indefinite" />
            <line x1="0" y1="3" x2="0" y2="-19" stroke={p.accent} strokeWidth="2" strokeLinecap="round" />
          </g>
          <circle r="2.5" fill={p.ink} />
        </g>

        {/* soft cast shadows on the floor */}
        <g fill={p.ink} opacity="0.18" filter="url(#hp-blur)">
          <polygon points={poly([[BELT.x0, BELT.y1, 0.02], [BELT.x1, BELT.y1, 0.02], [BELT.x1 + 0.4, BELT.y1 + 1, 0.02], [BELT.x0 + 0.4, BELT.y1 + 1, 0.02]])} />
          <polygon points={poly([[4.8, 6.1, 0.02], [8.2, 6.1, 0.02], [8.8, 7.6, 0.02], [5.4, 7.6, 0.02]])} />
          <polygon points={poly([[13.3, 7.8, 0.02], [15.6, 7.8, 0.02], [15.9, 8.7, 0.02], [13.6, 8.7, 0.02]])} />
        </g>

        {/* ── Gearbox behind the press (gears turn on its front face) ── */}
        <IsoBox x={10.9} y={2.2} w={1.8} d={1.2} h={2.8} color={p.machine} u={U} ink={INK} />
        <Gear cx={S([11.4, 3.41, 2.3])[0]} cy={S([11.4, 3.41, 2.3])[1]} r={13} teeth={9} dur={3} fill={p.accent} ink={p.ink} />
        <Gear cx={S([12.15, 3.41, 1.75])[0]} cy={S([12.15, 3.41, 1.75])[1]} r={9} teeth={7} dur={2} reverse fill={p.accent2} ink={p.ink} />
        <circle cx={S([12.3, 3.41, 2.6])[0]} cy={S([12.3, 3.41, 2.6])[1]} r="4" fill={p.pop} stroke={p.ink} strokeWidth="1" filter="url(#hp-glow)">
          <animate attributeName="opacity" values="1;1;0.2;1" keyTimes="0;0.45;0.5;1" dur="2s" repeatCount="indefinite" />
        </circle>
        {/* press post */}
        <IsoBox x={9.65} y={2.7} w={0.55} d={0.55} h={4.5} color={shade(p.machine, -0.05)} u={U} ink={INK} />

        {/* booth back pillars */}
        <IsoBox x={5} y={3.5} w={0.35} d={0.35} h={3} color={p.accent2} u={U} ink={INK} />
        <IsoBox x={7.7} y={3.5} w={0.35} d={0.35} h={3} color={p.accent2} u={U} ink={INK} />
        <IsoBox x={4.8} y={3.3} z={3} w={3.45} d={0.5} h={0.6} color={shade(p.accent2, -0.1)} u={U} ink={INK} />
        {/* booth back panel + two interviewers behind the belt */}
        <polygon points={poly([[5.35, 3.55, 1.2], [7.7, 3.55, 1.2], [7.7, 3.55, 3], [5.35, 3.55, 3]])} fill={shade(p.accent2, 0.55)} stroke={p.ink} strokeWidth="1.2" />
        {[5.95, 7.1].map((x, k) => {
          const [hx, hy] = S([x, 3.75, 2.25]);
          const [bx, by] = S([x, 3.75, 1.3]);
          return (
            <g key={k}>
              <animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="1.5s" begin={`-${k * 0.75}s`} repeatCount="indefinite" {...spline} />
              <path d={`M${bx - 15},${by} C${bx - 15},${by - 30} ${bx + 15},${by - 30} ${bx + 15},${by} Z`} fill={k ? p.pop : p.accent} stroke={p.ink} strokeWidth="1.3" />
              <circle cx={hx} cy={hy} r="10" fill="#F2C9A0" stroke={p.ink} strokeWidth="1.3" />
              <path d={`M${hx - 10},${hy - 2} C${hx - 9},${hy - 14} ${hx + 9},${hy - 14} ${hx + 10},${hy - 2} C${hx + 4},${hy - 7} ${hx - 4},${hy - 7} ${hx - 10},${hy - 2} Z`} fill={k ? '#3B2A1E' : '#1C2B1A'} />
            </g>
          );
        })}

        {/* ── Conveyor ── */}
        {[1.4, 4.2, 9, 12.2].map((x) => (
          <g key={x}>
            <IsoBox x={x} y={BELT.y0 + 0.15} w={0.3} d={0.3} h={BELT.z - 0.3} color={shade(p.belt, 0.35)} u={U} ink={INK} />
            <IsoBox x={x} y={BELT.y1 - 0.45} w={0.3} d={0.3} h={BELT.z - 0.3} color={shade(p.belt, 0.35)} u={U} ink={INK} />
          </g>
        ))}
        <IsoBox x={BELT.x0} y={BELT.y0} z={BELT.z - 0.35} w={BELT.x1 - BELT.x0} d={BELT.y1 - BELT.y0} h={0.35} color={p.machine} u={U} ink={INK} />
        <polygon points={poly([[BELT.x0 + 0.1, BELT.y0 + 0.12, BELT.z + 0.005], [BELT.x1 - 0.1, BELT.y0 + 0.12, BELT.z + 0.005], [BELT.x1 - 0.1, BELT.y1 - 0.12, BELT.z + 0.005], [BELT.x0 + 0.1, BELT.y1 - 0.12, BELT.z + 0.005]])} fill={p.belt} stroke={p.ink} strokeWidth="1" />
        {/* moving belt ribs */}
        <polyline points={poly([[BELT.x0 + 0.1, LANE, BELT.z + 0.01], [BELT.x1 - 0.1, LANE, BELT.z + 0.01]])} stroke={shade(p.belt, 0.25)} strokeWidth="22" strokeDasharray="3 15" fill="none" opacity="0.6">
          <animate attributeName="stroke-dashoffset" values="0;-18" dur="1s" repeatCount="indefinite" />
        </polyline>
        {/* chevrons on the front rail */}
        <polyline points={poly([[BELT.x0 + 0.2, BELT.y1, BELT.z - 0.17], [BELT.x1 - 0.2, BELT.y1, BELT.z - 0.17]])} stroke={p.accent} strokeWidth="4" strokeDasharray="10 10" fill="none">
          <animate attributeName="stroke-dashoffset" values="0;-20" dur="1s" repeatCount="indefinite" />
        </polyline>

        {/* interview light pool on the belt */}
        <ellipse cx={S([6.5, LANE, BELT.z])[0]} cy={S([6.5, LANE, BELT.z])[1]} rx="62" ry="26" fill="url(#hp-pool)">
          <Flicker dur={LOOP} seed={4} low={0.6} />
        </ellipse>

        {/* ── CV cards ── */}
        {CARD_BEGINS.map((bg, i) => (
          <Card key={i} p={p} begin={bg} path={cardPath} beltFrac={beltFrac} seed={i} />
        ))}

        {/* ── Hopper (applications in) ── */}
        <IsoBox x={0.95} y={4.2} z={1.3} w={1.1} d={1.0} h={0.9} color={shade(p.machine, -0.04)} u={U} ink={INK} />
        <polygon points={poly([[0.95, 5.2, 2.2], [2.05, 5.2, 2.2], [2.6, 5.8, 3.9], [0.4, 5.8, 3.9]])} fill={shade(p.accent, -0.15)} stroke={p.ink} strokeWidth="1.3" strokeLinejoin="round" />
        <polygon points={poly([[2.05, 4.2, 2.2], [2.05, 5.2, 2.2], [2.6, 5.8, 3.9], [2.6, 3.6, 3.9]])} fill={p.accent} stroke={p.ink} strokeWidth="1.3" strokeLinejoin="round" />
        <polygon points={poly([[0.4, 3.6, 3.9], [2.6, 3.6, 3.9], [2.6, 5.8, 3.9], [0.4, 5.8, 3.9]])} fill={shade(p.accent, 0.2)} stroke={p.ink} strokeWidth="1.3" />
        <polygon points={poly([[0.6, 3.8, 3.91], [2.4, 3.8, 3.91], [2.4, 5.6, 3.91], [0.6, 5.6, 3.91]])} fill={shade(p.accent, -0.55)} stroke={p.ink} strokeWidth="1" />
        {/* applications peeking out of the hopper */}
        {[0, 1, 2].map((k) => {
          const [hx, hy] = S([1.1 + k * 0.5, 4.5 + k * 0.25, 3.95]);
          return (
            <g key={k}>
              <animateTransform attributeName="transform" type="translate" values="0 0;0 -4;0 0" dur="1.5s" begin={`-${k * 0.5}s`} repeatCount="indefinite" />
              <rect x={hx - 9} y={hy - 18} width="18" height="20" rx="2" fill={p.paper} stroke={p.ink} strokeWidth="1.1" transform={`rotate(${-12 + k * 12} ${hx} ${hy})`} />
            </g>
          );
        })}
        {/* gauge on the hopper face */}
        <g transform={`translate(${gaugeX} ${gaugeY}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
          <circle r="11" fill={p.paper} stroke={p.ink} strokeWidth="1.5" />
          <g>
            <animateTransform attributeName="transform" type="rotate" values="-50;35;-10;50;-50" dur="2s" repeatCount="indefinite" />
            <line x1="0" y1="0" x2="0" y2="-8" stroke={p.pop} strokeWidth="2" strokeLinecap="round" />
          </g>
        </g>

        {/* ── Press head (stamps the citrus seal) ── */}
        <IsoBox x={9.6} y={3.1} z={4.2} w={1.05} d={2.1} h={0.5} color={p.machine} u={U} ink={INK} />
        <IsoCylinder x={STAMP_X} y={LANE} z={2.0} r={0.09} h={2.2} color="#B9BDB4" u={U} ink={INK} />
        <g>
          <animateTransform attributeName="transform" type="translate" values={pressV(drop)} keyTimes={pressKT} dur="2s" repeatCount="indefinite" calcMode="spline" keySplines="0 0 1 1;0.7 0 0.84 0;0 0 1 1;0.16 1 0.3 1;0 0 1 1" />
          <IsoCylinder x={STAMP_X} y={LANE} z={1.85} r={0.42} h={0.5} color={p.accent} u={U} ink={INK} />
          <IsoCylinder x={STAMP_X} y={LANE} z={2.35} r={0.24} h={0.18} color={p.machine} u={U} ink={INK} />
        </g>
        {/* stamp ring burst on contact */}
        <ellipse cx={S([STAMP_X, LANE, CARD_Z])[0]} cy={S([STAMP_X, LANE, CARD_Z])[1]} rx="20" ry="10" fill="none" stroke={p.accent} strokeWidth="3" opacity="0">
          <animate attributeName="rx" values="20;20;20;70;70" keyTimes="0;0.5;0.52;0.75;1" dur="2s" repeatCount="indefinite" />
          <animate attributeName="ry" values="10;10;10;35;35" keyTimes="0;0.5;0.52;0.75;1" dur="2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.5;0.52;0.75;1" dur="2s" repeatCount="indefinite" />
        </ellipse>

        {/* ── Booth front pillars + roof ── */}
        <IsoBox x={5} y={5.55} w={0.35} d={0.35} h={3} color={p.accent2} u={U} ink={INK} />
        <IsoBox x={7.7} y={5.55} w={0.35} d={0.35} h={3} color={p.accent2} u={U} ink={INK} />
        {/* open beam frame so the interview inside stays visible */}
        <IsoBox x={4.8} y={3.3} z={3} w={0.5} d={2.8} h={0.6} color={p.accent2} u={U} ink={INK} />
        <IsoBox x={7.75} y={3.3} z={3} w={0.5} d={2.8} h={0.6} color={p.accent2} u={U} ink={INK} />
        <IsoBox x={4.8} y={5.5} z={3} w={3.45} d={0.6} h={0.6} color={p.accent2} u={U} ink={INK} />
        <IsoWindow face="left" plane={6.11} a={5.0} z={3.08} w={3.05} h={0.44} fill={p.paper} u={U} ink={INK} />
        <g transform={`translate(${boothText[0]} ${boothText[1]}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
          <text x="10" y="0" fontFamily={FONTS.spacemono} fontWeight="700" fontSize="13" letterSpacing="2.5" fill={p.ink}>
            {p.booth}
          </text>
        </g>
        {/* two chat bubbles taking turns */}
        {[0, 1].map((k) => {
          const bx = roofX - 30 + k * 52;
          const by = roofY - 30 - k * 10;
          return (
            <g key={k}>
              <animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur="1.5s" begin={`-${k * 0.75}s`} repeatCount="indefinite" />
              <g opacity={k ? 1 : 0.9}>
                <animate attributeName="opacity" values={k ? '0.35;1;1;0.35' : '1;0.35;0.35;1'} keyTimes="0;0.1;0.5;0.6" dur="3s" repeatCount="indefinite" />
                <rect x={bx - 24} y={by - 16} width="48" height="30" rx="12" fill={k ? p.paper : p.accent} stroke={p.ink} strokeWidth="1.5" />
                <polygon points={`${bx + (k ? 10 : -10)},${by + 13} ${bx + (k ? 18 : -18)},${by + 24} ${bx + (k ? 2 : -2)},${by + 13}`} fill={k ? p.paper : p.accent} stroke={p.ink} strokeWidth="1.5" strokeLinejoin="round" />
                {[-10, 0, 10].map((dx, j) => (
                  <circle key={j} cx={bx + dx} cy={by - 1} r="3" fill={k ? p.ink : p.paper}>
                    <animate attributeName="cy" values={`${by - 1};${by - 5};${by - 1}`} dur="1s" begin={`-${j * 0.15}s`} repeatCount="indefinite" />
                  </circle>
                ))}
              </g>
            </g>
          );
        })}

        {/* ── Welcome tray ── */}
        <IsoBox x={13.2} y={4.1} w={1.3} d={1.4} h={0.55} color={p.accent2} u={U} ink={INK} />
        <polygon points={poly([[13.32, 4.22, 0.56], [14.38, 4.22, 0.56], [14.38, 5.38, 0.56], [13.32, 5.38, 0.56]])} fill={shade(p.accent2, -0.5)} />
        <polygon points={poly([[13.45, 4.45, 0.57], [14.2, 4.45, 0.57], [14.2, 5.05, 0.57], [13.45, 5.05, 0.57]])} fill={p.paper} stroke={p.ink} strokeWidth="1" />
        <ellipse cx={S([13.95, 4.85, 0.58])[0]} cy={S([13.95, 4.85, 0.58])[1]} rx="5" ry="3" fill={p.accent} />

        {/* ── New hire's desk: lamp, laptop, plant, chair ── */}
        <IsoBox x={14.5} y={7.15} z={0} w={0.5} d={0.6} h={0.85} color={p.accent} u={U} ink={INK} />
        <IsoBox x={14.5} y={7.15} z={0.85} w={0.6} d={0.6} h={0.12} color={shade(p.accent, -0.1)} u={U} ink={INK} />
        <IsoBox x={15.0} y={7.15} z={0.85} w={0.12} d={0.6} h={0.8} color={shade(p.accent, -0.1)} u={U} ink={INK} />
        {[[13.3, 6.1], [15.4, 6.1], [13.3, 6.95], [15.4, 6.95]].map(([x, y], i) => (
          <IsoBox key={i} x={x} y={y} w={0.15} d={0.15} h={1.3} color={shade(p.machine, -0.3)} u={U} ink={INK} />
        ))}
        <IsoBox x={13.2} y={6} z={1.3} w={2.45} d={1.25} h={0.15} color={p.machine} u={U} ink={INK} />
        <IsoBox x={13.6} y={6.3} z={1.45} w={0.95} d={0.7} h={0.05} color="#B9BDB4" u={U} ink={INK} />
        <polygon points={poly([[13.6, 6.3, 1.5], [14.55, 6.3, 1.5], [14.55, 6.3, 2.15], [13.6, 6.3, 2.15]])} fill={shade(p.belt, 0.1)} stroke={p.ink} strokeWidth="1.2" />
        <polygon points={poly([[13.7, 6.29, 1.6], [14.45, 6.29, 1.6], [14.45, 6.29, 2.05], [13.7, 6.29, 2.05]])} fill={p.accent2} opacity="0.85">
          <animate attributeName="opacity" values="0.6;0.95;0.6" dur="2s" repeatCount="indefinite" />
        </polygon>
        <Plant x={15.2} y={6.45} z={1.45} s={0.7} p={p} />

        {/* welcome bubble: the moment */}
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${m};${m2};${Math.min(0.99, MOMENT + 0.22).toFixed(3)};${Math.min(0.995, MOMENT + 0.26).toFixed(3)};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values="0 16;0 16;0 0;0 0;0 -6;0 -6" keyTimes={`0;${m};${m2};${Math.min(0.99, MOMENT + 0.22).toFixed(3)};${Math.min(0.995, MOMENT + 0.26).toFixed(3)};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
          <rect x={chairX - 86} y={chairY - 70} width="172" height="40" rx="20" fill={p.pop} stroke={p.ink} strokeWidth="2" />
          <polygon points={`${chairX - 8},${chairY - 31} ${chairX + 4},${chairY - 16} ${chairX + 10},${chairY - 31}`} fill={p.pop} stroke={p.ink} strokeWidth="2" strokeLinejoin="round" />
          <text x={chairX} y={chairY - 44} textAnchor="middle" fontFamily={FONTS.syne} fontWeight="700" fontSize="17" fill="#FFF8F0">
            {p.welcome}
          </text>
        </g>
        {/* tray flash + confetti on landing */}
        <ellipse cx={trayX} cy={trayY} rx="60" ry="30" fill="#FFFFFF" opacity="0" filter="url(#hp-blur)">
          <animate attributeName="opacity" values="0;0;0.9;0;0" keyTimes={`0;${m};${m2};${Math.min(0.995, MOMENT + 0.1).toFixed(3)};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
        </ellipse>
        {sparks}

        {/* front plant on the floor */}
        <Plant x={1.2} y={8.1} s={1.2} p={p} />

        {/* paper-plane applications flying in */}
        <PaperPlane p={p} begin="0s" path={planeA} />
        <PaperPlane p={p} begin="-1.5s" path={planeB} />

        {/* after-hours lamp light */}
        {p.night && (
          <g>
            <ellipse cx={S([14.4, 6.6, 1.45])[0]} cy={S([14.4, 6.6, 1.45])[1]} rx="80" ry="36" fill="url(#hp-pool)">
              <Flicker dur={LOOP} seed={9} low={0.75} />
            </ellipse>
            <ellipse cx={S([6.5, 4.7, 0])[0]} cy={S([6.5, 4.7, 0])[1] + 40} rx="140" ry="50" fill="url(#hp-pool)" opacity="0.6" />
          </g>
        )}
      </g>
    </svg>
  );
}
