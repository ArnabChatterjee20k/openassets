import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, IsoGrid, IsoWindow, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Prompt Express',
  description:
    'Landing-page hero for Reelway: on an isometric plaza, a train of film-frame cars leaves the chat-bubble Prompt terminal, rides an elevated line past the Script and Voice signals and pulls into the Premiere cinema, whose screen flashes on and starts playing. Loops seamlessly.',
  tags: ['hero', 'isometric', 'landing page', 'train', 'animated svg', 'video'],
};

// Every SMIL dur divides this loop: 8, 4, 2, 1, 0.5 s.
export const scene: SceneConfig = { width: 1200, height: 900, loop: 8 };

export const schema = z.object({
  startSign: text('Start terminal sign').default('PROMPT'),
  endSign: text('Cinema marquee').default('PREMIERE'),
  stop1: text('Signal 1').default('SCRIPT'),
  stop2: text('Signal 2').default('VOICE'),
  skyTop: color('Sky top').default('#FFD98A'),
  skyBottom: color('Sky bottom').default('#FFF8E1'),
  grass: color('Grass').default('#8FD16A'),
  plaza: color('Plaza').default('#FFE9A8'),
  walls: color('Walls').default('#FFF8E1'),
  terminal: color('Chat terminal').default('#2BB24C'),
  cinema: color('Cinema').default('#FF7A00'),
  train: color('Train').default('#FFF8E1'),
  pop: color('Marquee / pop').default('#FF3D7F'),
  ink: color('Ink').default('#1C2B1A'),
  glow: color('Lamp light').default('#FFE066'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  dusk: { skyTop: '#7B2CBF', skyBottom: '#FF9A62', grass: '#6DAE5A', plaza: '#F7D79A', glow: '#FFD36B' },
  night: { skyTop: '#0B1424', skyBottom: '#28385A', grass: '#2F6B44', plaza: '#8C8A70', walls: '#D9D4C0', terminal: '#1F8A3A', cinema: '#E2620A', glow: '#FFD84D' },
  lime: { terminal: '#FF7A00', cinema: '#2BB24C', pop: '#FF7A00', skyTop: '#C8F0A0', skyBottom: '#F4FFE8' },
  bauhaus: { skyTop: '#E4D9C4', skyBottom: '#F2EBDD', grass: '#C9BFA6', plaza: '#F2EBDD', walls: '#F2EBDD', terminal: '#1D4E9E', cinema: '#D9381E', pop: '#F2B90F', ink: '#111111', train: '#F2EBDD' },
};

type P = z.infer<typeof schema>;

const U = 44;
const OX = 520;
const OY = 214;
const LOOP = scene.loop;
const C30 = Math.cos(Math.PI / 6);
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const spline = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;

// Track runs along +x at this y band and deck height.
const TY0 = 5.5;
const TY1 = 6.5;
const DECK = 2.3;
// Train timing: leaves at 5% of the loop, fully inside the cinema at 55%. The moment is the arrival.
const ARRIVE = 0.55;
const TRAVEL = 14.6;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 110;
};

/** Convex hull (monotone chain) of screen points, for clipping the train to the open track. */
function hull(points: [number, number][]) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: [number, number][] = [];
  for (const q of p) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop();
    lower.push(q);
  }
  const upper: [number, number][] = [];
  for (const q of [...p].reverse()) {
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop();
    upper.push(q);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)].map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

/** Text lying in a left-facing wall (plane y = const), baseline at world point `at`. */
function WallText({ at, children, size, fill, weight = 900, spacing = 2 }: { at: P3; children: ReactNode; size: number; fill: string; weight?: number; spacing?: number }) {
  const [x, y] = S(at);
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
      <text x="0" y="0" fontFamily="'Big Shoulders Display', 'Oswald', sans-serif" fontWeight={weight} fontSize={size} letterSpacing={spacing} fill={fill} textAnchor="middle">
        {children}
      </text>
    </g>
  );
}

/** Soft cast shadow toward +y (sun is up-right). */
function Shadow({ x, y, w, d, h }: { x: number; y: number; w: number; d: number; h: number }) {
  const l = h * 0.45;
  return <polygon points={poly([[x, y + d, 0.02], [x + w, y + d, 0.02], [x + w + l * 0.3, y + d + l, 0.02], [x + l * 0.3, y + d + l, 0.02]])} fill="#3A2A10" opacity="0.18" filter="url(#pe-blur)" />;
}

/** A small citrus tree: trunk, round canopy, a few oranges. */
function CitrusTree({ x, y, p, s = 1, k }: { x: number; y: number; p: P; s?: number; k: number }) {
  const [cx, cy] = S([x, y, 0]);
  const top = cy - 1.7 * U * s;
  return (
    <g>
      <ellipse cx={cx - 10} cy={cy + 6} rx={30 * s} ry={12 * s} fill="#3A2A10" opacity="0.18" filter="url(#pe-blur)" />
      <IsoCylinder x={x} y={y} r={0.09 * s} h={1.1 * s} color="#8A5A3A" u={U} ink={{ stroke: p.ink, strokeWidth: 1 }} />
      <circle cx={cx} cy={top} r={30 * s} fill={shade(p.grass, -0.18)} stroke={p.ink} strokeWidth="1.3" />
      <circle cx={cx - 9 * s} cy={top - 9 * s} r={15 * s} fill={shade(p.grass, 0.12)} opacity="0.8" />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={cx + (rand(k * 9 + i) - 0.5) * 38 * s} cy={top + (rand(k * 5 + i * 3) - 0.4) * 34 * s} r={4.2 * s} fill={i === 3 ? p.glow : p.cinema} stroke={p.ink} strokeWidth="0.8" />
      ))}
    </g>
  );
}

function Lamp({ x, y, p, seed }: { x: number; y: number; p: P; seed: number }) {
  const [gx, gy] = S([x, y, 0]);
  const [hx, hy] = S([x, y, 1.9]);
  return (
    <g>
      <ellipse cx={gx} cy={gy} rx={1.3 * U} ry={0.7 * U} fill="url(#pe-pool)" />
      <IsoCylinder x={x} y={y} r={0.05} h={1.8} color={p.ink} u={U} ink={{ stroke: p.ink, strokeWidth: 0.8 }} />
      <circle cx={hx} cy={hy} r="10" fill={p.glow} opacity="0.45" filter="url(#pe-glow)" />
      <circle cx={hx} cy={hy} r="6" fill={p.glow} stroke={p.ink} strokeWidth="1.2">
        <Flicker dur={LOOP} seed={seed} low={0.6} />
      </circle>
    </g>
  );
}

/** Signal post with a station plate; its light turns green as the train passes. */
function Signal({ x, label, p, at }: { x: number; label: string; p: P; at: number }) {
  const y = 5.05;
  const [hx, hy] = S([x, y, 3.9]);
  const t0 = Math.max(0.09, at - 0.03).toFixed(3);
  const t1 = at.toFixed(3);
  return (
    <g>
      <IsoCylinder x={x} y={y} r={0.06} h={3.7} color={p.ink} u={U} ink={{ stroke: p.ink, strokeWidth: 0.8 }} />
      <IsoWindow face="left" plane={y + 0.06} a={x - 1} z={3.0} w={2} h={0.55} fill={p.ink} u={U} ink={{ stroke: p.ink, strokeWidth: 1 }} />
      <WallText at={[x, y + 0.07, 3.13]} size={15} fill={p.walls} spacing={3}>
        {label}
      </WallText>
      <rect x={hx - 8} y={hy - 22} width="16" height="30" rx="5" fill={p.ink} />
      <circle cx={hx} cy={hy - 13} r="5" fill="#FF4D4D">
        <animate attributeName="opacity" values="1;1;0.15;0.15;1" keyTimes={`0;${t0};${t1};0.96;1`} dur={`${LOOP}s`} repeatCount="indefinite" />
      </circle>
      <circle cx={hx} cy={hy - 1} r="5" fill="#5CFF7A">
        <animate attributeName="opacity" values="0.15;0.15;1;1;0.15" keyTimes={`0;${t0};${t1};0.96;1`} dur={`${LOOP}s`} repeatCount="indefinite" />
      </circle>
    </g>
  );
}

/** One film-frame car: a box with sprocket holes and a coloured frame on its visible side. */
function Car({ x0, p, frameColor, loco }: { x0: number; p: P; frameColor: string; loco?: boolean }) {
  const len = 1.8;
  const y0 = TY0 + 0.1;
  const y1 = TY1 - 0.1;
  const z0 = DECK + 0.08;
  const h = 1.15;
  const ink = { stroke: p.ink, strokeWidth: 1.2 };
  return (
    <g>
      <IsoBox x={x0} y={y0} z={z0} w={len} d={y1 - y0} h={h} color={loco ? p.cinema : p.train} u={U} ink={ink} />
      {loco ? (
        <>
          <IsoWindow face="left" plane={y1} a={x0 + 0.25} z={z0 + 0.45} w={0.9} h={0.5} fill={p.skyBottom} u={U} ink={ink} />
          <IsoWindow face="right" plane={x0 + len} a={y0 + 0.2} z={z0 + 0.55} w={y1 - y0 - 0.4} h={0.4} fill={shade(p.skyBottom, -0.05)} u={U} ink={ink} />
          {(() => {
            const [lx, ly] = S([x0 + len, (y0 + y1) / 2, z0 + 0.25]);
            return <circle cx={lx} cy={ly} r="5" fill={p.glow} stroke={p.ink} strokeWidth="1" filter="url(#pe-glow)" />;
          })()}
          <IsoWindow face="left" plane={y1} a={x0} z={z0 + 0.12} w={len} h={0.16} fill={p.ink} u={U} ink={{ strokeWidth: 0 }} />
        </>
      ) : (
        <>
          <IsoWindow face="left" plane={y1} a={x0 + 0.22} z={z0 + 0.28} w={len - 0.44} h={0.6} fill={frameColor} u={U} ink={ink} />
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <IsoWindow face="left" plane={y1} a={x0 + 0.16 + i * 0.33} z={z0 + 0.95} w={0.16} h={0.1} fill={p.ink} u={U} ink={{ strokeWidth: 0 }} />
              <IsoWindow face="left" plane={y1} a={x0 + 0.16 + i * 0.33} z={z0 + 0.08} w={0.16} h={0.1} fill={p.ink} u={U} ink={{ strokeWidth: 0 }} />
            </g>
          ))}
        </>
      )}
    </g>
  );
}

function Stars() {
  return (
    <g>
      {Array.from({ length: 60 }, (_, i) => {
        const dur = [2, 4, 8][i % 3];
        return (
          <circle key={i} cx={rand(i * 3.1) * 1200} cy={rand(i * 7.7) * 380} r={0.6 + rand(i * 1.3) * 1.4} fill="#ffffff">
            <animate attributeName="opacity" values="0.2;1;0.2" dur={`${dur}s`} begin={`-${(rand(i * 5.9) * dur).toFixed(2)}s`} repeatCount="indefinite" />
          </circle>
        );
      })}
    </g>
  );
}

function Cloud({ x, y, s, fill, dur, k }: { x: number; y: number; s: number; fill: string; dur: number; k: number }) {
  return (
    <g opacity="0.92">
      <animateTransform attributeName="transform" type="translate" values={`0 0;${40 + k * 20} ${-4 + k * 3};0 0`} dur={`${dur}s`} repeatCount="indefinite" {...spline} />
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <ellipse cx="0" cy="18" rx="78" ry="16" fill={fill} />
        <circle cx="-38" cy="6" r="24" fill={fill} />
        <circle cx="0" cy="-6" r="34" fill={fill} />
        <circle cx="40" cy="6" r="24" fill={fill} />
      </g>
    </g>
  );
}

export default function PromptExpress(p: P) {
  const night = isDark(p.skyTop);
  const ink = { stroke: p.ink, strokeWidth: 1.2 };
  const dx = TRAVEL * C30 * U;
  const dy = TRAVEL * 0.5 * U;
  const clip = hull(
    ([3.2, 11.5] as number[]).flatMap((x) => [TY0 - 0.05, TY1 + 0.05].flatMap((y) => [DECK, DECK + 1.5].map((z) => S([x, y, z])))),
  );
  const flash = `0;0;1;0.15;0.8;0;0`;
  const flashT = `0;${ARRIVE - 0.01};${ARRIVE};${ARRIVE + 0.015};${ARRIVE + 0.03};${ARRIVE + 0.07};1`;
  const playOn = `0;0;1;1;0`;
  const playT = `0;${ARRIVE};${ARRIVE + 0.02};0.96;1`;

  // Cinema screen in the left wall (plane y = 8.5), local px: 3 world units wide, 2.6 tall.
  const scrW = 3 * U;
  const scrH = 2.6 * U;
  const [sx, sy] = S([12, 8.5, 4.3]);
  const [rx, ry] = S([13.5, 8.5, 6.55]); // roof reel centre
  const [bx, by] = S([1.6, 6, 5.1]); // chat billboard base
  const [tsx, tsy] = S([12.4, 10.2, 0.9]); // turnstile hub
  const [pcx, pcy] = S([14.6, 10.4, 1.1]); // popcorn cart top

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="pe-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id="pe-halo">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.6" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pe-pool">
          <stop offset="0" stopColor={p.glow} stopOpacity={night ? 0.55 : 0.3} />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pe-screen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.plaza} />
          <stop offset="1" stopColor="#FFC870" />
        </linearGradient>
        <filter id="pe-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="pe-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="pe-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
        <clipPath id="pe-track">
          <polygon points={clip} />
        </clipPath>
        <clipPath id="pe-scr">
          <rect width={scrW} height={scrH} />
        </clipPath>
      </defs>

      {/* ── Sky ── */}
      <rect width="1200" height="900" fill="url(#pe-sky)" />
      {night && <Stars />}
      <g transform="translate(1040 130)">
        <circle r="150" fill="url(#pe-halo)" opacity={night ? 0.4 : 0.9} />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0;360" dur={`${LOOP}s`} repeatCount="indefinite" />
          {!night &&
            Array.from({ length: 12 }, (_, i) => <rect key={i} x="-5" y="-96" width="10" height="28" rx="5" fill={p.cinema} opacity="0.5" transform={`rotate(${i * 30})`} />)}
        </g>
        <circle r="56" fill={night ? '#FFF3D6' : p.cinema} />
        {!night && <circle r="56" fill="none" stroke={p.glow} strokeWidth="6" strokeDasharray="4 10" opacity="0.7" />}
      </g>
      <Cloud x={230} y={130} s={1} fill={night ? '#3A4A6A' : '#FFFFFF'} dur={8} k={0} />
      <Cloud x={720} y={80} s={0.7} fill={night ? '#34445F' : '#FFFDF2'} dur={8} k={1} />
      {/* a paper plane (a sent message) crossing the sky */}
      <g>
        <animateMotion dur={`${LOOP}s`} repeatCount="indefinite" path="M -60 250 C 250 170 520 210 760 150 S 1100 90 1280 120" rotate="auto" />
        <path d="M -14 -8 L 16 0 L -14 8 L -8 0 Z" fill={p.walls} stroke={p.ink} strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M -8 0 L 16 0" stroke={p.ink} strokeWidth="1" />
      </g>

      <g transform={`translate(${OX} ${OY})`}>
        {/* ── Ground slab ── */}
        <ellipse cx={S([8, 6, 0])[0]} cy={S([8, 6, 0])[1] + 60} rx="520" ry="150" fill="#3A2A10" opacity="0.14" filter="url(#pe-soft)" />
        <IsoBox x={0} y={0} z={-0.7} w={16} d={12} h={0.7} color={shade(p.grass, -0.2)} u={U} top={false} ink={ink} />
        <polygon points={poly([[0, 0, 0], [16, 0, 0], [16, 12, 0], [0, 12, 0]])} fill={p.grass} stroke={p.ink} strokeWidth="1.2" />
        <IsoGrid x={0} y={0} w={16} d={12} u={U} color={p.ink} opacity={0.07} />
        {/* plaza and paths */}
        <polygon points={poly([[0.5, 8.6, 0.01], [16, 8.6, 0.01], [16, 11.2, 0.01], [0.5, 11.2, 0.01]])} fill={p.plaza} stroke={shade(p.plaza, -0.25)} strokeWidth="1" />
        {Array.from({ length: 15 }, (_, i) => (
          <polyline key={i} points={poly([[1 + i, 8.6, 0.02], [1 + i, 11.2, 0.02]])} stroke={shade(p.plaza, -0.18)} strokeWidth="1" fill="none" />
        ))}
        <polygon points={poly([[5.2, 6.6, 0.01], [6.4, 6.6, 0.01], [6.4, 8.6, 0.01], [5.2, 8.6, 0.01]])} fill={p.plaza} stroke={shade(p.plaza, -0.25)} strokeWidth="1" />
        {/* back trees */}
        <CitrusTree x={6.5} y={1.6} p={p} s={0.85} k={1} />
        <CitrusTree x={9.6} y={1.2} p={p} s={0.95} k={2} />
        <CitrusTree x={4.6} y={2.4} p={p} s={0.7} k={3} />

        <Shadow x={0} y={3.8} w={3.2} d={4.4} h={4.2} />
        <Shadow x={11.5} y={3.5} w={4} d={5} h={5} />

        {/* ── Chat terminal (start) ── */}
        <IsoBox x={0} y={3.8} w={3.2} d={4.4} h={4.2} color={p.terminal} u={U} ink={ink} />
        <IsoBox x={-0.1} y={3.7} z={4.2} w={3.4} d={4.6} h={0.3} color={shade(p.terminal, -0.25)} u={U} ink={ink} />
        {/* portal the train comes out of */}
        <IsoWindow face="right" plane={3.2} a={TY0 - 0.15} z={DECK - 0.1} w={TY1 - TY0 + 0.3} h={1.6} fill={shade(p.ink, 0.1)} u={U} ink={ink} />
        <IsoWindow face="right" plane={3.21} a={TY0 - 0.3} z={DECK + 1.5} w={TY1 - TY0 + 0.6} h={0.25} fill={p.walls} u={U} ink={ink} />
        {[4.2, 7.2].map((a, i) => (
          <IsoWindow key={a} face="right" plane={3.2} a={a} z={2.6} w={0.6} h={0.9} fill={p.glow} u={U} ink={ink}>
            <Flicker dur={LOOP} seed={i + 2} low={0.7} />
          </IsoWindow>
        ))}
        {/* sign band + door on the front wall */}
        <IsoWindow face="left" plane={8.2} a={0.15} z={3.1} w={2.9} h={0.75} fill={p.ink} u={U} ink={ink} />
        <WallText at={[1.6, 8.21, 3.27]} size={21} fill={p.walls} spacing={4}>
          {p.startSign}
        </WallText>
        <IsoWindow face="left" plane={8.2} a={1.0} z={0} w={1.2} h={1.9} fill={shade(p.terminal, -0.45)} u={U} ink={ink} />
        <IsoWindow face="left" plane={8.2} a={1.1} z={0.1} w={1.0} h={1.6} fill={p.glow} u={U} ink={ink}>
          <animate attributeName="opacity" values="0.65;0.9;0.65" dur="2s" repeatCount="indefinite" />
        </IsoWindow>
        <polygon points={poly([[1.0, 8.2, 0.02], [2.2, 8.2, 0.02], [2.5, 9.3, 0.02], [0.7, 9.3, 0.02]])} fill={p.glow} opacity={night ? 0.4 : 0.2} filter="url(#pe-blur)" />
        {/* chat-bubble billboard with typing dots */}
        <g>
          <line x1={bx - 26} y1={by + 4} x2={bx - 26} y2={by - 36} stroke={p.ink} strokeWidth="3" />
          <line x1={bx + 26} y1={by + 14} x2={bx + 26} y2={by - 26} stroke={p.ink} strokeWidth="3" />
          <g transform={`translate(${bx} ${by - 88})`}>
            <path d="M -74 -38 H 74 Q 88 -38 88 -24 V 22 Q 88 36 74 36 H -30 L -52 56 L -46 36 H -74 Q -88 36 -88 22 V -24 Q -88 -38 -74 -38 Z" fill={p.walls} stroke={p.ink} strokeWidth="3" strokeLinejoin="round" />
            {[-30, 0, 30].map((x, i) => (
              <circle key={x} cx={x} cy="0" r="9" fill={i === 1 ? p.cinema : p.terminal}>
                <animate attributeName="cy" values="0;-9;0;0" keyTimes="0;0.2;0.4;1" dur="1s" begin={`${-1 + i * 0.15}s`} repeatCount="indefinite" />
              </circle>
            ))}
          </g>
        </g>

        {/* ── Signals behind the track ── */}
        <Signal x={6.2} label={p.stop1} p={p} at={0.22} />
        <Signal x={8.7} label={p.stop2} p={p} at={0.36} />

        {/* ── Viaduct ── */}
        {[4.4, 6.8, 9.2].map((x) => (
          <IsoBox key={x} x={x} y={TY0 + 0.25} w={0.5} d={0.5} h={DECK - 0.3} color={shade(p.walls, -0.12)} u={U} ink={ink} />
        ))}
        <IsoBox x={3.2} y={TY0} z={DECK - 0.3} w={8.3} d={TY1 - TY0} h={0.3} color={shade(p.walls, -0.06)} u={U} ink={ink} />
        <polyline points={poly([[3.2, TY0 + 0.3, DECK + 0.01], [11.5, TY0 + 0.3, DECK + 0.01]])} stroke={p.ink} strokeWidth="2" fill="none" opacity="0.6" />
        <polyline points={poly([[3.2, TY1 - 0.3, DECK + 0.01], [11.5, TY1 - 0.3, DECK + 0.01]])} stroke={p.ink} strokeWidth="2" fill="none" opacity="0.6" />
        {Array.from({ length: 16 }, (_, i) => (
          <polyline key={i} points={poly([[3.5 + i * 0.5, TY0 + 0.15, DECK + 0.005], [3.5 + i * 0.5, TY1 - 0.15, DECK + 0.005]])} stroke={p.ink} strokeWidth="1" opacity="0.3" fill="none" />
        ))}
        {/* deck stripe in the line colour */}
        <IsoWindow face="left" plane={TY1} a={3.2} z={DECK - 0.22} w={8.3} h={0.12} fill={p.cinema} u={U} ink={{ strokeWidth: 0 }} />

        {/* ── Train (clipped to the open track) ── */}
        <g clipPath="url(#pe-track)">
          <g>
            <animateTransform
              attributeName="transform"
              type="translate"
              values={`0 0;0 0;${dx.toFixed(1)} ${dy.toFixed(1)};${dx.toFixed(1)} ${dy.toFixed(1)}`}
              keyTimes={`0;0.05;${ARRIVE};1`}
              calcMode="spline"
              keySplines="0 0 1 1;0.35 0 0.55 1;0 0 1 1"
              dur={`${LOOP}s`}
              repeatCount="indefinite"
            />
            <Car x0={-2.9} p={p} frameColor={p.pop} />
            <Car x0={-0.9} p={p} frameColor={p.terminal} />
            <Car x0={1.1} p={p} frameColor={p.cinema} loco />
          </g>
        </g>

        {/* lamps + bench in front of the track */}
        <Lamp x={4.6} y={7.6} p={p} seed={4} />
        <Lamp x={8.6} y={7.6} p={p} seed={7} />
        <IsoBox x={6.8} y={7.7} w={1.2} d={0.4} h={0.4} color={p.cinema} u={U} ink={ink} />
        <IsoBox x={6.8} y={7.62} z={0.4} w={1.2} d={0.1} h={0.4} color={p.cinema} u={U} ink={ink} />

        {/* ── Premiere cinema (end) ── */}
        <IsoBox x={11.5} y={3.5} w={4} d={5} h={5} color={p.cinema} u={U} ink={ink} />
        <IsoBox x={11.4} y={3.4} z={5} w={4.2} d={5.2} h={0.3} color={shade(p.cinema, -0.3)} u={U} ink={ink} />
        {[4.3, 5.6, 6.9].map((a, i) => (
          <IsoWindow key={a} face="right" plane={15.5} a={a} z={3.2} w={0.7} h={1} fill={p.glow} u={U} ink={ink}>
            <Flicker dur={LOOP} seed={i + 11} low={0.65} />
          </IsoWindow>
        ))}
        {/* screen frame */}
        <IsoWindow face="left" plane={8.5} a={11.8} z={1.5} w={3.4} h={3.0} fill={p.ink} u={U} ink={ink} />
        {/* the screen itself, in the wall plane */}
        <g transform={`translate(${sx.toFixed(1)} ${sy.toFixed(1)}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
          <g clipPath="url(#pe-scr)">
            <rect width={scrW} height={scrH} fill={shade(p.ink, 0.12)} />
            {/* waiting: a play button */}
            <g opacity="1">
              <animate attributeName="opacity" values="1;1;0;0;1" keyTimes={playT} dur={`${LOOP}s`} repeatCount="indefinite" />
              <circle cx={scrW / 2} cy={scrH / 2} r="20" fill={p.pop} />
              <path d={`M${scrW / 2 - 6} ${scrH / 2 - 10} L${scrW / 2 - 6} ${scrH / 2 + 10} L${scrW / 2 + 11} ${scrH / 2}Z`} fill={p.walls} />
            </g>
            {/* playing: the generated video */}
            <g opacity="0">
              <animate attributeName="opacity" values={playOn} keyTimes={playT} dur={`${LOOP}s`} repeatCount="indefinite" />
              <rect width={scrW} height={scrH} fill="url(#pe-screen)" />
              <circle cx={scrW * 0.68} cy={scrH * 0.95} r="17" fill={p.cinema}>
                <animate attributeName="cy" values={`${scrH * 0.95};${scrH * 0.95};${scrH * 0.38};${scrH * 0.38}`} keyTimes={`0;${ARRIVE};0.9;1`} dur={`${LOOP}s`} repeatCount="indefinite" />
              </circle>
              <path d={`M0 ${scrH * 0.72} Q ${scrW * 0.3} ${scrH * 0.52} ${scrW * 0.55} ${scrH * 0.68} T ${scrW} ${scrH * 0.62} V ${scrH} H 0 Z`} fill={p.terminal} />
              <rect x={scrW * 0.15} y={scrH * 0.8} width={scrW * 0.7} height="9" rx="3" fill={p.ink} opacity="0.85" />
              <rect x={scrW * 0.2} y={scrH * 0.8 + 3} width={scrW * 0.6} height="3" rx="1.5" fill={p.walls} />
            </g>
            {/* the flash */}
            <rect width={scrW} height={scrH} fill="#FFFFFF" opacity="0">
              <animate attributeName="opacity" values={flash} keyTimes={flashT} dur={`${LOOP}s`} repeatCount="indefinite" />
            </rect>
          </g>
        </g>
        {/* light thrown from the screen onto the plaza */}
        <polygon points={poly([[11.9, 8.5, 0.02], [15.1, 8.5, 0.02], [15.8, 10.8, 0.02], [11.4, 10.8, 0.02]])} fill={p.glow} opacity="0" filter="url(#pe-blur)">
          <animate attributeName="opacity" values={`0;0;${night ? 0.5 : 0.3};${night ? 0.5 : 0.3};0`} keyTimes={playT} dur={`${LOOP}s`} repeatCount="indefinite" />
        </polygon>
        {/* marquee */}
        <IsoWindow face="left" plane={8.52} a={11.7} z={4.5} w={3.6} h={0.5} fill={p.pop} u={U} ink={ink} />
        <WallText at={[13.5, 8.53, 4.6]} size={20} fill={p.walls} spacing={4}>
          {p.endSign}
        </WallText>
        {Array.from({ length: 10 }, (_, i) => {
          const [lx, ly] = S([11.85 + i * 0.36, 8.53, 4.5]);
          return (
            <circle key={i} cx={lx} cy={ly} r="2.6" fill={p.glow}>
              <animate attributeName="opacity" values="1;0.3;1" dur="0.5s" begin={`${-(i % 2) * 0.25}s`} repeatCount="indefinite" />
            </circle>
          );
        })}
        {/* the arrival pop: rays bursting round the marquee */}
        {(() => {
          const [mx, my] = S([13.5, 8.5, 4.75]);
          return (
            <g transform={`translate(${mx} ${my})`} opacity="0">
              <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${ARRIVE};${ARRIVE + 0.01};${ARRIVE + 0.12};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
              <g>
                <animateTransform attributeName="transform" type="scale" values="0.6;0.6;1.5;1.5" keyTimes={`0;${ARRIVE};${ARRIVE + 0.12};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
                {Array.from({ length: 10 }, (_, i) => (
                  <rect key={i} x="-3" y="-118" width="6" height="30" rx="3" fill={i % 2 ? p.pop : p.glow} stroke={p.ink} strokeWidth="1" transform={`rotate(${i * 36 + 18})`} />
                ))}
              </g>
            </g>
          );
        })()}
        {/* spinning film reel on the roof, in the wall plane */}
        <line x1={rx - 30} y1={ry + 52} x2={rx - 18} y2={ry + 20} stroke={p.ink} strokeWidth="3" />
        <line x1={rx + 30} y1={ry + 84} x2={rx + 18} y2={ry + 30} stroke={p.ink} strokeWidth="3" />
        <g transform={`translate(${rx.toFixed(1)} ${ry.toFixed(1)}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
          <g>
            <animateTransform attributeName="transform" type="rotate" values="0;360" dur="4s" repeatCount="indefinite" />
            <circle r="40" fill={p.walls} stroke={p.ink} strokeWidth="3" />
            {[0, 72, 144, 216, 288].map((a) => (
              <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 22} cy={Math.sin((a * Math.PI) / 180) * 22} r="9" fill={p.cinema} stroke={p.ink} strokeWidth="2" />
            ))}
            <circle r="6" fill={p.ink} />
          </g>
        </g>

        {/* ── Front plaza: turnstile, popcorn cart, trees ── */}
        <IsoBox x={12.1} y={10} w={0.25} d={0.4} h={0.9} color={shade(p.walls, -0.1)} u={U} ink={ink} />
        <g transform={`translate(${tsx} ${tsy}) scale(1 0.5)`}>
          <g>
            <animateTransform attributeName="transform" type="rotate" values="0;360" dur="2s" repeatCount="indefinite" />
            {[0, 120, 240].map((a) => (
              <line key={a} x1="0" y1="0" x2="22" y2="0" stroke={p.ink} strokeWidth="4" strokeLinecap="round" transform={`rotate(${a})`} />
            ))}
          </g>
        </g>
        <IsoBox x={14} y={10} w={1.1} d={0.8} h={1.1} color={p.pop} u={U} ink={ink} />
        <IsoWindow face="left" plane={10.8} a={14.1} z={0.35} w={0.9} h={0.35} fill={p.walls} u={U} ink={ink} />
        {Array.from({ length: 6 }, (_, i) => (
          <circle key={i} cx={pcx - 14 + (i % 3) * 12} cy={pcy} r="4" fill="#FFF6D8" stroke={p.ink} strokeWidth="0.8">
            <animate attributeName="cy" values={`${pcy};${pcy - 26 - (i % 3) * 6};${pcy}`} dur="1s" begin={`${-(i * 0.17).toFixed(2)}s`} repeatCount="indefinite" />
          </circle>
        ))}
        <CitrusTree x={1.6} y={10.4} p={p} s={1.05} k={4} />
        <CitrusTree x={8.2} y={10.6} p={p} s={0.9} k={5} />
        <CitrusTree x={10.2} y={11.2} p={p} s={0.75} k={6} />
      </g>
    </svg>
  );
}
