import type { ReactNode } from 'react';
import { z } from 'zod';
import { color } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Face, IsoBox, IsoCylinder, IsoGrid, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Seal Line',
  description:
    'Landing-page hero for Sigil: an isometric notarisation line. Documents ride a conveyor through an ID-scanner arch, past a robotic pen arm that signs them, under a seal press that slams down with a chartreuse flash, onto a stack of sealed files beside a spinning globe beacon. Loops seamlessly.',
  tags: ['hero', 'isometric', 'process', 'notary', 'animated svg', 'landing page'],
};

// Every SMIL duration divides 6 s (6, 3, 1.5, 0.75, 0.5).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  skyTop: color('Backdrop top').default('#0A1618'),
  skyBottom: color('Backdrop bottom').default('#16302F'),
  floor: color('Platform').default('#1E3A39'),
  machine: color('Machines').default('#D9E6E1'),
  trim: color('Machine trim').default('#2C5552'),
  belt: color('Belt').default('#203234'),
  paper: color('Paper').default('#F4FAF7'),
  glow: color('Seal / signal').default('#D4FF3A'),
  scan: color('Scan light').default('#3FA7A0'),
  pop: color('Warning lights').default('#FF5A36'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  day: { skyTop: '#DCE6EA', skyBottom: '#F3F6F4', floor: '#B9CBC8', machine: '#FFFFFF', trim: '#2F6F8F', belt: '#3C4A52', glow: '#9BD400', scan: '#2F6F8F' },
  blueprint: { skyTop: '#0B2E6E', skyBottom: '#134AA8', floor: '#1D56B5', machine: '#EAF2FF', trim: '#0F3B8C', belt: '#0B2E6E', glow: '#FFDD00', scan: '#7FB2FF' },
  'ink-gold': { skyTop: '#0A0A0C', skyBottom: '#1C1C20', floor: '#26262B', machine: '#F3EDE2', trim: '#6E6A62', belt: '#141417', paper: '#FBF7EE', glow: '#C9A45C', scan: '#E8D9B5', pop: '#E8D9B5' },
  dusk: { skyTop: '#2B1B2E', skyBottom: '#6B3550', floor: '#45293F', machine: '#FFE9D6', trim: '#8C2F4C', belt: '#2B1B2E', glow: '#FFD27F', scan: '#FF8E5E', pop: '#E5487A' },
};

type P = z.infer<typeof schema>;

const U = 44;
const OX = 410;
const OY = 255;
const DEPTH = 6.8; // platform depth (y)
const LOOP = scene.loop;
const C30 = Math.cos(Math.PI / 6);
const INK = 'rgba(6,14,16,0.6)';
const ink = { stroke: INK, strokeWidth: 1.2 };

const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const dur = (s: number) => `${s}s`;
/** Screen offset for a move of `dx` world units along +x. */
const alongX = (dx: number) => `${(dx * C30 * U).toFixed(2)} ${(dx * 0.5 * U).toFixed(2)}`;

// Conveyor and the paper journey.
const BELT = { x: 1.8, y: 3, w: 12.4, d: 2, h: 0.8 };
const TOP = BELT.h + 0.02;
// Chosen so the paper centre (2.5 + TRAVEL·f) is under the press at f = AT_PRESS (x 10.8),
// the pen at AT_PEN (x 7.6) and the scanner at AT_SCAN (x ≈ 4.6).
const TRAVEL = 12.26;
const PAPERS = 4;
const GAP = LOOP / PAPERS; // 1.5 s between papers
// Local progress (0..1 of LOOP) when a paper's centre is under each station.
const AT_SCAN = 0.177;
const AT_PEN = 0.419;
const AT_PRESS = 0.677;

function Shadow({ x, y, w, d, h }: { x: number; y: number; w: number; d: number; h: number }) {
  const l = h * 0.45;
  return <polygon points={poly([[x, y + d, 0.01], [x + w, y + d, 0.01], [x + w + l * 0.4, y + d + l, 0.01], [x + l * 0.4, y + d + l, 0.01]])} fill="#000" opacity="0.3" filter="url(#sl-blur)" />;
}

/** One document riding the belt: scanned, signed, sealed, then dropped on the stack. */
function Paper({ k, p }: { k: number; p: P }) {
  const x0 = BELT.x + 0.1;
  const y0 = 3.3;
  const W = 1.2;
  const D = 1.4;
  const z = TOP;
  const begin = `-${(k * GAP).toFixed(2)}s`;
  const common = { dur: dur(LOOP), begin, repeatCount: 'indefinite' as const };
  const show = (at: number) => <animate attributeName="opacity" values="0;0;1;1" keyTimes={`0;${at};${(at + 0.02).toFixed(3)};1`} {...common} />;
  // Signature squiggle on the paper plane.
  const sig: P3[] = Array.from({ length: 14 }, (_, i) => [x0 + 0.78 + Math.sin(i * 1.7) * 0.07, y0 + 0.22 + i * 0.065, z + 0.005]);
  const [sx, sy] = S([x0 + 0.3, y0 + 1.05, z]);
  return (
    <g>
      <animateTransform attributeName="transform" type="translate" values={`0 0;${alongX(TRAVEL)}`} {...common} />
      <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.03;0.93;0.97;1" {...common} />
      <polygon points={poly([[x0, y0, z], [x0 + W, y0, z], [x0 + W, y0 + D, z], [x0, y0 + D, z]])} fill={p.paper} stroke={INK} strokeWidth="1" />
      {/* text lines */}
      {[0.18, 0.32, 0.46, 0.6].map((a, i) => (
        <polyline key={a} points={poly([[x0 + a, y0 + 0.2, z], [x0 + a, y0 + 0.2 + [1, 0.8, 0.95, 0.6][i], z]])} stroke={shade(p.paper, -0.35)} strokeWidth="2" fill="none" />
      ))}
      {/* scan highlight while under the arch */}
      <polygon points={poly([[x0, y0, z], [x0 + W, y0, z], [x0 + W, y0 + D, z], [x0, y0 + D, z]])} fill={p.scan} opacity="0">
        <animate attributeName="opacity" values="0;0;0.55;0;0" keyTimes={`0;${AT_SCAN - 0.04};${AT_SCAN};${AT_SCAN + 0.05};1`} {...common} />
      </polygon>
      {/* signature appears as the pen lifts */}
      <polyline points={poly(sig)} stroke="#16302F" strokeWidth="2" fill="none" strokeLinejoin="round" opacity="0">
        {show(AT_PEN + 0.02)}
      </polyline>
      {/* seal appears on the slam */}
      <g opacity="0">
        {show(AT_PRESS)}
        <ellipse cx={sx} cy={sy} rx={0.24 * U * 1.22} ry={0.24 * U * 0.7} fill={p.glow} stroke={INK} strokeWidth="1" />
        <ellipse cx={sx} cy={sy} rx={0.12 * U * 1.22} ry={0.12 * U * 0.7} fill="none" stroke="#16302F" strokeWidth="1.4" />
      </g>
    </g>
  );
}

function Stars({ p }: { p: P }) {
  const out: ReactNode[] = [];
  for (let i = 0; i < 46; i++) {
    const d = [1.5, 3, 6][i % 3];
    out.push(
      <rect key={i} x={rand(i * 3.3) * 1200} y={rand(i * 5.1) * 420} width="2" height="2" fill={p.scan}>
        <animate attributeName="opacity" values="0.1;0.8;0.1" dur={dur(d)} begin={`-${(rand(i * 9.7) * d).toFixed(2)}s`} repeatCount="indefinite" />
      </rect>,
    );
  }
  return <g>{out}</g>;
}

export default function SealLine(p: P) {
  // Station anchors on screen (relative to the platform origin).
  const [pressX, pressY] = S([10.8, 4, TOP]);
  const [penBaseX, penBaseY] = S([7.6, 1.1, 1.5]);
  const [elbowX, elbowY] = S([7.6, 2.6, 3.4]);
  const [penTipX, penTipY] = S([7.6, 4.1, TOP + 0.75]);
  const [globeX, globeY] = S([15.3, 1.4, 3.3]);
  const [rodTopX, rodTopY] = S([10.8, 4, 3.9]);
  const pressDrop = 1.15 * U;
  const slamTimes = `0;0.64;${(0.708).toFixed(3)};0.76;1`;
  const flashT = AT_PRESS; // the k = 0 paper's slam is the big moment
  const brackets = [
    [80, 80, 1, 1],
    [1120, 80, -1, 1],
    [80, 820, 1, -1],
    [1120, 820, -1, -1],
  ];

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="sl-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id="sl-halo">
          <stop offset="0" stopColor={p.scan} stopOpacity="0.35" />
          <stop offset="1" stopColor={p.scan} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sl-flash">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="0.3" stopColor={p.glow} stopOpacity="0.6" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <filter id="sl-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="sl-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <clipPath id="sl-belt">
          <polygon points={poly([[BELT.x, BELT.y, TOP], [BELT.x + BELT.w, BELT.y, TOP], [BELT.x + BELT.w, BELT.y + BELT.d, TOP], [BELT.x, BELT.y + BELT.d, TOP]])} />
        </clipPath>
      </defs>

      {/* ── Backdrop: storm sky, signal grid, HUD frame ── */}
      <rect width="1200" height="900" fill="url(#sl-sky)" />
      <Stars p={p} />
      <circle cx="640" cy="470" r="520" fill="url(#sl-halo)">
        <animate attributeName="r" values="500;540;500" dur={dur(LOOP)} repeatCount="indefinite" />
      </circle>
      <g stroke={p.scan} strokeOpacity="0.12" strokeDasharray="2 10">
        {Array.from({ length: 9 }, (_, i) => (
          <line key={i} x1={i * 150} y1="0" x2={i * 150} y2="900" />
        ))}
      </g>
      {brackets.map(([x, y, sx, sy], i) => (
        <path key={i} d={`M${x},${y + sy * 44} L${x},${y} L${x + sx * 44},${y}`} fill="none" stroke={p.glow} strokeWidth="4" opacity="0.75" />
      ))}
      <text x="80" y="58" fontFamily="'Major Mono Display', monospace" fontSize="16" letterSpacing="4" fill={p.glow} opacity="0.8">
        sigil · seal line 04
      </text>
      <g>
        <text x="1120" y="58" textAnchor="end" fontFamily="'Major Mono Display', monospace" fontSize="16" letterSpacing="4" fill={p.pop}>
          ● rec
        </text>
        <animate attributeName="opacity" values="1;1;0.2;0.2" keyTimes="0;0.5;0.5;1" calcMode="discrete" dur="1.5s" repeatCount="indefinite" />
      </g>

      <g transform={`translate(${OX} ${OY})`}>
        {/* ── Platform ── */}
        <IsoBox x={0} y={0} z={-0.7} w={17} d={DEPTH} h={0.7} color={p.floor} u={U} ink={ink} />
        <IsoGrid x={0} y={0} w={17} d={6} u={U} color={p.scan} opacity={0.18} />
        {/* hazard stripe along the front edge */}
        <g stroke={p.glow} strokeWidth="3" opacity="0.6">
          {Array.from({ length: 17 }, (_, i) => (
            <polyline key={i} points={poly([[i + 0.2, DEPTH, -0.1], [i + 0.6, DEPTH, -0.5]])} fill="none" />
          ))}
        </g>
        {/* walkway: floor lights chase toward the output */}
        <polygon points={poly([[0.2, 6.05, 0.01], [16.8, 6.05, 0.01], [16.8, 6.6, 0.01], [0.2, 6.6, 0.01]])} fill={shade(p.floor, -0.25)} />
        {Array.from({ length: 11 }, (_, i) => {
          const [lx, ly] = S([0.9 + i * 1.5, 6.32, 0.02]);
          return (
            <ellipse key={i} cx={lx} cy={ly} rx="9" ry="5" fill={p.scan} filter="url(#sl-glow)">
              <animate attributeName="opacity" values="0.25;1;0.25;0.25" keyTimes="0;0.15;0.4;1" dur="1.5s" begin={`${(i * 0.136 - 1.5).toFixed(2)}s`} repeatCount="indefinite" />
            </ellipse>
          );
        })}
        {/* crates of incoming files, front-left */}
        <Shadow x={0.4} y={4.6} w={1.3} d={1} h={0.9} />
        <IsoBox x={0.4} y={4.6} w={1.3} d={1} h={0.9} color={p.trim} u={U} ink={ink} />
        <IsoBox x={0.55} y={4.75} z={0.9} w={1} d={0.7} h={0.5} color={shade(p.machine, -0.1)} u={U} ink={ink} />
        <polyline points={poly([[0.75, 5.45, 1.15], [1.35, 5.45, 1.15]])} stroke={p.glow} strokeWidth="3" fill="none" />

        {/* ── Back row: scanner back pillar, pen-arm base, press back post, globe beacon ── */}
        <Shadow x={4.2} y={2.2} w={0.5} d={0.5} h={3} />
        <IsoBox x={4.2} y={2.2} w={0.5} d={0.5} h={3} color={p.machine} u={U} ink={ink} />
        <Shadow x={7.1} y={0.6} w={1} d={1} h={1.5} />
        <IsoCylinder x={7.6} y={1.1} r={0.55} h={1.5} color={p.trim} u={U} ink={ink} />
        <IsoBox x={10.55} y={2.2} w={0.5} d={0.5} h={4.2} color={p.machine} u={U} ink={ink} />
        <IsoCylinder x={15.3} y={1.4} r={0.12} h={2.6} color={p.machine} u={U} ink={ink} />
        {/* globe: spinning meridian + orbiting dot */}
        <g filter="url(#sl-glow)">
          <circle cx={globeX} cy={globeY} r="30" fill={shade(p.scan, -0.35)} stroke={p.scan} strokeWidth="2" />
          <ellipse cx={globeX} cy={globeY} rx="30" ry="10" fill="none" stroke={p.scan} strokeWidth="1.2" />
          <ellipse cx={globeX} cy={globeY} rx="30" ry="30" fill="none" stroke={p.glow} strokeWidth="1.6">
            <animate attributeName="rx" values="30;0;30" dur="3s" repeatCount="indefinite" />
          </ellipse>
          <ellipse cx={globeX} cy={globeY} rx="0" ry="30" fill="none" stroke={p.scan} strokeWidth="1.2">
            <animate attributeName="rx" values="0;30;0" dur="3s" repeatCount="indefinite" />
          </ellipse>
          <g>
            <animateTransform attributeName="transform" type="rotate" values={`0 ${globeX} ${globeY};360 ${globeX} ${globeY}`} dur="3s" repeatCount="indefinite" />
            <circle cx={globeX + 44} cy={globeY} r="4" fill={p.glow} />
          </g>
          <circle cx={globeX} cy={globeY} r="46" fill="none" stroke={p.scan} strokeWidth="1" strokeDasharray="3 6" opacity="0.6" />
        </g>

        {/* ── Input hopper: a stack of unsigned papers ── */}
        <Shadow x={0.3} y={3} w={1.4} d={2} h={1.2} />
        <IsoBox x={0.3} y={3} w={1.4} d={2} h={0.9} color={p.trim} u={U} ink={ink} />
        {[0, 1, 2, 3].map((i) => (
          <IsoBox key={i} x={0.4 + i * 0.02} y={3.3} z={0.9 + i * 0.08} w={1.2} d={1.4} h={0.07} color={p.paper} u={U} ink={{ stroke: INK, strokeWidth: 0.6 }} />
        ))}

        {/* ── Conveyor ── */}
        <Shadow x={BELT.x} y={BELT.y} w={BELT.w} d={BELT.d} h={1.2} />
        <IsoBox x={BELT.x} y={BELT.y} w={BELT.w} d={BELT.d} h={BELT.h} color={p.machine} u={U} ink={ink} />
        <Face u={U} ink={ink} fill={p.belt} p={[[BELT.x, BELT.y, TOP], [BELT.x + BELT.w, BELT.y, TOP], [BELT.x + BELT.w, BELT.y + BELT.d, TOP], [BELT.x, BELT.y + BELT.d, TOP]]} />
        <g clipPath="url(#sl-belt)">
          <g stroke={shade(p.belt, 0.25)} strokeWidth="2">
            <animateTransform attributeName="transform" type="translate" values={`0 0;${alongX(0.5)}`} dur="0.5s" repeatCount="indefinite" />
            {Array.from({ length: 27 }, (_, i) => (
              <polyline key={i} points={poly([[BELT.x - 0.5 + i * 0.5, BELT.y, TOP], [BELT.x - 0.5 + i * 0.5, BELT.y + BELT.d, TOP]])} fill="none" />
            ))}
          </g>
        </g>
        {/* front-face trim stripe + rollers */}
        <polyline points={poly([[BELT.x, BELT.y + BELT.d, 0.45], [BELT.x + BELT.w, BELT.y + BELT.d, 0.45]])} stroke={p.trim} strokeWidth="5" fill="none" />
        {Array.from({ length: 12 }, (_, i) => {
          const [rx, ry] = S([BELT.x + 0.6 + i * 1.02, BELT.y + BELT.d, 0.45]);
          return (
            <g key={i} transform={`translate(${rx} ${ry})`}>
              <circle r="6" fill={shade(p.machine, -0.4)} stroke={INK} />
              <line x1="-5" y1="0" x2="5" y2="0" stroke={p.machine} strokeWidth="1.5">
                <animateTransform attributeName="transform" type="rotate" values="0;360" dur="0.75s" repeatCount="indefinite" />
              </line>
            </g>
          );
        })}

        {/* ── Papers on the belt ── */}
        {Array.from({ length: PAPERS }, (_, k) => (
          <Paper key={k} k={k} p={p} />
        ))}

        {/* ── Scanner arch: light sheet + front pillar + header ── */}
        <polygon points={poly([[4.45, 2.6, TOP], [4.45, 5.4, TOP], [4.45, 5.4, 2.9], [4.45, 2.6, 2.9]])} fill={p.scan} opacity="0.18">
          <animate attributeName="opacity" values="0.12;0.12;0.5;0.12;0.12" keyTimes="0;0.62;0.708;0.8;1" dur="1.5s" repeatCount="indefinite" />
        </polygon>
        <polyline points={poly([[4.45, 2.6, 1.2], [4.45, 5.4, 1.2]])} stroke={p.glow} strokeWidth="2.5" fill="none" filter="url(#sl-glow)">
          <animateTransform attributeName="transform" type="translate" values={`0 0;0 ${-1.6 * U};0 0`} dur="0.75s" repeatCount="indefinite" />
        </polyline>
        <IsoBox x={4.2} y={5.3} w={0.5} d={0.5} h={3} color={p.machine} u={U} ink={ink} />
        <IsoBox x={4.1} y={2.1} z={3} w={0.7} d={3.8} h={0.55} color={p.trim} u={U} ink={ink} />
        {[0, 1, 2].map((i) => {
          const [lx, ly] = S([4.8, 3.2 + i * 0.8, 3.28]);
          return (
            <circle key={i} cx={lx} cy={ly} r="3.5" fill={i === 1 ? p.pop : p.glow}>
              <animate attributeName="opacity" values="1;0.25;1" dur="0.75s" begin={`-${i * 0.25}s`} repeatCount="indefinite" />
            </circle>
          );
        })}

        {/* ── Pen arm: shoulder → elbow → pen, dips once per paper ── */}
        <g>
          <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;-4 ${0.5 * U};6 ${0.5 * U};0 0;0 0`} keyTimes="0;0.56;0.64;0.74;0.84;1" dur="1.5s" repeatCount="indefinite" />
          <line x1={elbowX} y1={elbowY} x2={penTipX} y2={penTipY - 20} stroke={INK} strokeWidth="14" strokeLinecap="round" />
          <line x1={elbowX} y1={elbowY} x2={penTipX} y2={penTipY - 20} stroke={p.machine} strokeWidth="10" strokeLinecap="round" />
          <path d={`M${penTipX - 6},${penTipY - 22} L${penTipX + 6},${penTipY - 22} L${penTipX},${penTipY} Z`} fill={p.glow} stroke={INK} strokeWidth="1" />
          <circle cx={penTipX} cy={penTipY} r="5" fill={p.glow} filter="url(#sl-glow)">
            <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.6;0.64;0.74;0.78;1" dur="1.5s" repeatCount="indefinite" />
          </circle>
        </g>
        <line x1={penBaseX} y1={penBaseY} x2={elbowX} y2={elbowY} stroke={INK} strokeWidth="18" strokeLinecap="round" />
        <line x1={penBaseX} y1={penBaseY} x2={elbowX} y2={elbowY} stroke={p.machine} strokeWidth="14" strokeLinecap="round" />
        <circle cx={elbowX} cy={elbowY} r="11" fill={p.trim} stroke={INK} strokeWidth="1.2" />
        <circle cx={penBaseX} cy={penBaseY} r="12" fill={p.trim} stroke={INK} strokeWidth="1.2" />

        {/* ── Seal press: rod, head, glow pad; slams once per paper ── */}
        <ellipse cx={pressX} cy={pressY} rx={0.9 * U} ry={0.5 * U} fill={p.glow} opacity="0" filter="url(#sl-blur)">
          <animate attributeName="opacity" values="0;0;0.7;0;0" keyTimes={slamTimes} dur="1.5s" repeatCount="indefinite" />
        </ellipse>
        <line x1={rodTopX} y1={rodTopY} x2={rodTopX} y2={rodTopY + 0.9 * U} stroke={shade(p.machine, -0.45)} strokeWidth="8">
          <animate attributeName="y2" values={`${rodTopY + 0.9 * U};${rodTopY + 0.9 * U};${rodTopY + 0.9 * U + pressDrop};${rodTopY + 0.9 * U + pressDrop};${rodTopY + 0.9 * U}`} keyTimes={slamTimes} dur="1.5s" repeatCount="indefinite" />
        </line>
        <g>
          <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;0 ${pressDrop};0 ${pressDrop};0 0`} keyTimes={slamTimes} dur="1.5s" repeatCount="indefinite" />
          <IsoBox x={10.2} y={3.3} z={2.05} w={1.2} d={1.4} h={0.12} color={p.glow} u={U} ink={ink} />
          <IsoBox x={10.25} y={3.35} z={2.17} w={1.1} d={1.3} h={0.55} color={p.trim} u={U} ink={ink} />
          <IsoCylinder x={10.8} y={4} z={2.72} r={0.3} h={0.25} color={p.machine} u={U} ink={ink} />
        </g>
        <IsoBox x={10.55} y={5.3} w={0.5} d={0.5} h={4.2} color={p.machine} u={U} ink={ink} />
        <IsoBox x={10.35} y={2.1} z={4.2} w={0.9} d={3.8} h={0.6} color={p.trim} u={U} ink={ink} />
        <IsoBox x={10.45} y={3.5} z={4.8} w={0.7} d={1} h={0.35} color={p.machine} u={U} ink={ink} />
        {(() => {
          const [wx, wy] = S([11.1, 3.0, 4.95]);
          return (
            <circle cx={wx} cy={wy} r="5" fill={p.pop} filter="url(#sl-glow)">
              <animate attributeName="opacity" values="0.2;0.2;1;0.2;0.2" keyTimes={slamTimes} dur="1.5s" repeatCount="indefinite" />
            </circle>
          );
        })()}

        {/* ── Output: pallet + stack of sealed files ── */}
        <Shadow x={14.6} y={3} w={1.8} d={2} h={1.2} />
        <IsoBox x={14.6} y={3} w={1.8} d={2} h={0.35} color={p.trim} u={U} ink={ink} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <IsoBox key={i} x={14.9 + (i % 2) * 0.04} y={3.3} z={0.35 + i * 0.1} w={1.2} d={1.4} h={0.09} color={p.paper} u={U} ink={{ stroke: INK, strokeWidth: 0.6 }} />
        ))}
        {(() => {
          const [sx, sy] = S([15.2, 4.35, 0.96]);
          return <ellipse cx={sx} cy={sy} rx={0.24 * U * 1.22} ry={0.24 * U * 0.7} fill={p.glow} stroke={INK} strokeWidth="1" />;
        })()}
        {/* counter readout above the stack */}
        {(() => {
          const [tx, ty] = S([13.2, 1.2, 3.4]);
          return (
            <g>
              <rect x={tx - 58} y={ty - 22} width="116" height="34" fill={p.belt} stroke={p.glow} strokeWidth="1.5" />
              <text x={tx} y={ty + 2} textAnchor="middle" fontFamily="'Major Mono Display', monospace" fontSize="15" letterSpacing="2" fill={p.glow}>
                sealed ✓
              </text>
              <animateTransform attributeName="transform" type="translate" values="0 0;0 -5;0 0" dur="3s" repeatCount="indefinite" />
            </g>
          );
        })()}

        {/* ── The moment: big seal flash + shockwave on one slam per loop ── */}
        <ellipse cx={pressX} cy={pressY} rx="150" ry="90" fill="url(#sl-flash)" opacity="0">
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${(flashT - 0.005).toFixed(3)};${(flashT + 0.01).toFixed(3)};${(flashT + 0.08).toFixed(3)};1`} dur={dur(LOOP)} repeatCount="indefinite" />
        </ellipse>
        <ellipse cx={pressX} cy={pressY} rx="40" ry="23" fill="none" stroke={p.glow} strokeWidth="3" opacity="0">
          <animate attributeName="rx" values="40;40;220;220" keyTimes={`0;${flashT.toFixed(3)};${(flashT + 0.12).toFixed(3)};1`} dur={dur(LOOP)} repeatCount="indefinite" />
          <animate attributeName="ry" values="23;23;127;127" keyTimes={`0;${flashT.toFixed(3)};${(flashT + 0.12).toFixed(3)};1`} dur={dur(LOOP)} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0;0.9;0;0" keyTimes={`0;${(flashT - 0.001).toFixed(3)};${flashT.toFixed(3)};${(flashT + 0.12).toFixed(3)};1`} dur={dur(LOOP)} repeatCount="indefinite" />
        </ellipse>
      </g>

      {/* Data packets drifting up from the globe */}
      {[0, 1, 2].map((i) => {
        const gx = OX + globeX;
        const gy = OY + globeY;
        return (
          <circle key={i} cx={gx + (i - 1) * 14} cy={gy} r="4" fill={p.glow} opacity="0">
            <animate attributeName="cy" values={`${gy - 50};${gy - 200}`} dur="3s" begin={`-${i}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;0.9;0" dur="3s" begin={`-${i}s`} repeatCount="indefinite" />
          </circle>
        );
      })}
    </svg>
  );
}
