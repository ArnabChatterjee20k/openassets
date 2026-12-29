import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text, toggle } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, iso, mix, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Eating the List',
  description:
    'Landing-page hero for a daily planner: today’s list is an ice pop the size of a building, standing in its own melt. One person ticks the last row from a ladder, one spoons away the top, one floats, one has already finished. Loops seamlessly.',
  tags: ['hero', 'isometric', 'productivity', 'to-do', 'ice pop', 'empty state', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  task1: text('Task 1').default('Call dentist'),
  task2: text('Task 2').default('Send invoice'),
  task3: text('Task 3').default('Run 5 km'),
  sky: color('Sky').default('#FFEDE1'),
  skyLow: color('Low sky').default('#FFD0BC'),
  sun: color('Sun').default('#FFB627'),
  pop: color('Pop').default('#FF4F6D'),
  rows: color('Rows').default('#FFF3E8'),
  tick: color('Ticks').default('#FFC43D'),
  stick: color('Sticks').default('#EFC08A'),
  floor: color('Terrace').default('#FFE3D0'),
  accent: color('Parasol and clock').default('#7B2CBF'),
  ink: color('Line').default('#3D0E2A'),
  night: toggle('Night (stars and lamp light)').default(false),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'near-midnight': { night: true, sky: '#23103F', skyLow: '#5B2A6E', sun: '#FFE3B0', floor: '#8A5C92', pop: '#FF5C78', accent: '#FFB627', stick: '#D9A873', ink: '#160724' },
  dusk: { sky: '#FF9E7A', skyLow: '#FF6F78', sun: '#FFE08A', floor: '#FFC7A6', pop: '#8B3FD0', tick: '#FFD23F', accent: '#2C7A8C', ink: '#2B0B2B' },
  matcha: { task1: 'Water ferns', task2: 'Ring Mum', task3: 'Bake bread', sky: '#EEF1E6', skyLow: '#D3E2BC', sun: '#F2C14E', floor: '#F6F0DC', pop: '#E85D3F', accent: '#3F7A4B', ink: '#1E2A1A' },
  frost: { sky: '#E9EEF1', skyLow: '#BFD6E1', sun: '#FFFFFF', floor: '#F7FAFB', pop: '#3E93BC', tick: '#FFD27F', accent: '#E4572E', stick: '#E3BE92', ink: '#17242E' },
};

type P = z.infer<typeof schema>;

const U = 58;
const LOOP = scene.loop;
const OX = 555;
const OY = 346;
const C30 = Math.cos(Math.PI / 6);
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const swing = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;
/** Local axes on a wall that faces down-left (y = const), origin at `p`. */
const wall = (p: P3) => `translate(${S(p).map((n) => n.toFixed(2)).join(' ')}) matrix(${C30.toFixed(4)},0.5,0,1,0,0)`;
/** Local axes flat on the ground, origin at `p`: a circle drawn here lies down. */
const ground = (p: P3) => `translate(${S(p).map((n) => n.toFixed(2)).join(' ')}) scale(1.2247 0.7071)`;

// The kit's boxes are lit from the right. This set is lit from the left, so the list faces the light.
function Box({ x, y, z: zz = 0, w, d, h, c, ink }: { x: number; y: number; z?: number; w: number; d: number; h: number; c: string; ink: string }) {
  const X = x + w;
  const Y = y + d;
  const Z = zz + h;
  const line = { stroke: ink, strokeWidth: 1.6, strokeLinejoin: 'round' as const };
  return (
    <g>
      <polygon points={poly([[x, Y, zz], [X, Y, zz], [X, Y, Z], [x, Y, Z]])} fill={shade(c, -0.05)} {...line} />
      <polygon points={poly([[X, y, zz], [X, Y, zz], [X, Y, Z], [X, y, Z]])} fill={shade(c, -0.24)} {...line} />
      <polygon points={poly([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]])} fill={shade(c, 0.22)} {...line} />
    </g>
  );
}

// ---- The pop -----------------------------------------------------------------
const X0 = 2.4;
const X1 = 8;
const Z0 = 1.35;
const YF = 3.4; // front face
const YB = 1.9; // back face
const R = (X1 - X0) / 2;
const MID = (X0 + X1) / 2;
const TOP = 8.5;

/** Outline in (x, z), clockwise from the bottom left, with a scalloped bite from the right shoulder. */
const OUTLINE: [number, number][] = (() => {
  const raw: [number, number][] = [];
  const arc = (cx: number, cz: number, r: number, a0: number, a1: number, n: number) => {
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      raw.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
    }
  };
  arc(X0 + 0.55, Z0 + 0.55, 0.55, -Math.PI / 2, -Math.PI, 6);
  arc(MID, TOP - R, R, Math.PI, 0, 60);
  arc(X1 - 0.55, Z0 + 0.55, 0.55, 0, -Math.PI / 2, 6);
  const [bx, bz, br] = [8.05, 8.35, 2.05];
  const hit = raw.map(([x, zz]) => Math.hypot(x - bx, zz - bz) < br);
  const a = hit.indexOf(true);
  const b = hit.lastIndexOf(true);
  const ang = ([x, zz]: [number, number]) => Math.atan2(zz - bz, x - bx);
  const a0 = ang(raw[a]);
  let a1 = ang(raw[b]);
  if (a1 < a0) a1 += Math.PI * 2;
  const cut = Array.from({ length: 41 }, (_, i): [number, number] => {
    const t = i / 40;
    const r = br + 0.24 * Math.abs(Math.sin(t * 4 * Math.PI));
    const k = mix(a0, a1, t);
    return [bx + Math.cos(k) * r, bz + Math.sin(k) * r];
  });
  return [...raw.slice(0, a), ...cut, ...raw.slice(b + 1)];
})();
const BITTEN = (x: number, zz: number) => Math.hypot(x - 8.05, zz - 8.35) < 2.34;
const FACE = poly(OUTLINE.map(([x, zz]): P3 => [x, YF, zz]));

/** The sides of the slab that can be seen: every edge that turns up or right. */
function PopSides({ p }: { p: P }) {
  const quads = OUTLINE.map((q, i) => {
    const n = OUTLINE[(i + 1) % OUTLINE.length];
    const [dx, dz] = [n[0] - q[0], n[1] - q[1]];
    const len = Math.hypot(dx, dz) || 1;
    // Clockwise outline: the outward normal is (-dz, dx) turned to point away from the body.
    return { q, n, nx: -dz / len, nz: dx / len };
  }).filter((e) => e.nx + e.nz > 0.02);
  return (
    <g>
      {quads
        .sort((a, b) => a.q[0] + a.q[1] - b.q[0] - b.q[1])
        .map(({ q, n, nx, nz }, i) => {
          const inBite = BITTEN((q[0] + n[0]) / 2, (q[1] + n[1]) / 2);
          const light = nz * 0.3 - Math.max(0, nx) * 0.24;
          const fill = shade(inBite ? shade(p.pop, 0.62) : p.pop, Math.max(-0.3, Math.min(0.4, light)));
          return <polygon key={i} points={poly([[q[0], YF, q[1]], [n[0], YF, n[1]], [n[0], YB, n[1]], [q[0], YB, q[1]]])} fill={fill} stroke={fill} strokeWidth="1" strokeLinejoin="round" />;
        })}
      {/* Back rim */}
      <polyline points={poly(quads.map(({ q }): P3 => [q[0], YB, q[1]]).sort((a, b) => OUTLINE.findIndex((o) => o[0] === a[0] && o[1] === a[2]) - OUTLINE.findIndex((o) => o[0] === b[0] && o[1] === b[2])))} fill="none" stroke={p.ink} strokeWidth="2" strokeLinejoin="round" />
    </g>
  );
}

const ROWS = [5.55, 4.2, 2.85];
const RING_X = 3.25;

function Rows({ p }: { p: P }) {
  const tasks = [p.task1, p.task2, p.task3];
  return (
    <g>
      {ROWS.map((zz, i) => {
        const size = Math.min(37, 400 / Math.max(6, tasks[i].length));
        const tick = 'M-13 -1 L-2 12 L27 -22';
        return (
          <g key={zz} transform={wall([RING_X, YF, zz])}>
            <circle r="21" fill={shade(p.pop, -0.22)} stroke={p.rows} strokeWidth="6.5" />
            <text x="40" y={size * 0.35} fontFamily={FONTS.familjen} fontWeight="700" fontSize={size} letterSpacing="-0.01em" fill={p.rows}>
              {tasks[i]}
            </text>
            {i < 2 ? (
              <path d={tick} fill="none" stroke={p.tick} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              // The moment: the last tick is painted, holds, and washes off before the loop restarts.
              <path d={tick} pathLength={1} fill="none" stroke={p.tick} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="0 2">
                <animate attributeName="stroke-dasharray" values="0 2;0 2;1 2;1 2;0 2;0 2" keyTimes="0;0.47;0.54;0.93;0.95;1" dur={`${LOOP}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.465;0.475;0.9;0.95;1" dur={`${LOOP}s`} repeatCount="indefinite" />
              </path>
            )}
          </g>
        );
      })}
      {/* Sparks off the finished tick */}
      <g transform={wall([RING_X, YF, ROWS[2]])}>
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2 + 0.3;
          return (
            <line key={i} x1={Math.cos(a) * 36} y1={Math.sin(a) * 36} x2={Math.cos(a) * 58} y2={Math.sin(a) * 58} stroke={i % 2 ? p.tick : p.rows} strokeWidth="7" strokeLinecap="round" opacity="0">
              <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.535;0.545;0.58;0.62;1" dur={`${LOOP}s`} repeatCount="indefinite" />
              <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;${(Math.cos(a) * 26).toFixed(1)} ${(Math.sin(a) * 26).toFixed(1)};${(Math.cos(a) * 26).toFixed(1)} ${(Math.sin(a) * 26).toFixed(1)}`} keyTimes="0;0.535;0.62;1" dur={`${LOOP}s`} repeatCount="indefinite" />
            </line>
          );
        })}
      </g>
    </g>
  );
}

// ---- People --------------------------------------------------------------------
interface Look {
  shirt: string;
  legs: string;
  skin: string;
  hair: string;
}
const HEAD = -63;

/** Standing figure, about 74 px tall; feet at the origin. Arms go in as children, over the body. */
function Figure({ look, ink, back = false, children }: { look: Look; ink: string; back?: boolean; children?: ReactNode }) {
  const o = { stroke: ink, strokeWidth: 1.8, strokeLinejoin: 'round' as const };
  return (
    <g>
      <path d="M-9 -26 L-9 -3 Q-9 1 -4 1 L-1 1 L-1 -20 L1 -20 L1 1 L4 1 Q9 1 9 -3 L9 -26 Z" fill={look.legs} {...o} />
      <path d="M-12 -24 L-12 -42 Q-12 -52 0 -52 Q12 -52 12 -42 L12 -24 Z" fill={look.shirt} {...o} />
      <circle cy={HEAD} r="11" fill={look.skin} {...o} />
      {back ? <path d={`M-11.5 ${HEAD + 3} A11.5 11.5 0 1 1 11.5 ${HEAD + 3} Q6 ${HEAD + 10} 0 ${HEAD + 10} Q-6 ${HEAD + 10} -11.5 ${HEAD + 3} Z`} fill={look.hair} {...o} /> : <path d={`M-11.5 ${HEAD} A11.5 11.5 0 0 1 11.5 ${HEAD - 1} Q3 ${HEAD - 3} 0 ${HEAD - 7} Q-4 ${HEAD - 1} -11.5 ${HEAD} Z`} fill={look.hair} {...o} />}
      {children}
    </g>
  );
}

/** A limb: outlined thick stroke. */
const Limb = ({ d, c, ink, w = 7 }: { d: string; c: string; ink: string; w?: number }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={ink} strokeWidth={w + 3.4} />
    <path d={d} stroke={c} strokeWidth={w} />
  </g>
);

function Drip({ x, y, z: zz, p, dur, begin, fall, plane = 'front' }: { x: number; y: number; z: number; p: P; dur: number; begin: number; fall: number; plane?: 'front' | 'edge' }) {
  const [sx, sy] = S([x, y, zz]);
  const c = plane === 'front' ? p.pop : shade(p.pop, -0.12);
  const len = 26 + rand(x * 3.3) * 22;
  const b = `-${begin}s`;
  return (
    <g>
      <path d={`M${sx - 8} ${sy - 7} L${sx - 8} ${sy + len - 8} A8 8 0 0 0 ${sx + 8} ${sy + len - 8} L${sx + 8} ${sy - 2}`} fill={c} stroke={p.ink} strokeWidth="1.8" />
      <g opacity="0">
        <path d={`M${sx} ${sy + len - 8} q7 10 7 15 a7 7 0 0 1 -14 0 q0 -5 7 -15 Z`} fill={c} stroke={p.ink} strokeWidth="1.8" />
        <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.05;0.42;0.44;1" dur={`${dur}s`} begin={b} repeatCount="indefinite" />
        <animateTransform attributeName="transform" type="translate" values={`0 0;0 4;0 ${fall};0 ${fall}`} keyTimes="0;0.16;0.43;1" calcMode="spline" keySplines="0.4 0 1 1;0.55 0 0.9 0.6;0 0 1 1" dur={`${dur}s`} begin={b} repeatCount="indefinite" />
      </g>
    </g>
  );
}

function Ripple({ x, y, p, dur, begin }: { x: number; y: number; p: P; dur: number; begin: number }) {
  return (
    <g transform={ground([x, y, 0.02])}>
      {[0, 0.12].map((lag) => (
        <circle key={lag} r="4" fill="none" stroke={shade(p.pop, 0.5)} strokeWidth="3.4" opacity="0">
          <animate attributeName="r" values="3;3;44;44" keyTimes={`0;${0.43 + lag};${0.85 + lag * 0.9};1`} dur={`${dur}s`} begin={`-${begin}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0;0.9;0;0" keyTimes={`0;${0.42 + lag};${0.45 + lag};${0.84 + lag};1`} dur={`${dur}s`} begin={`-${begin}s`} repeatCount="indefinite" />
        </circle>
      ))}
    </g>
  );
}

/** Lopsided melt pool on the ground, as a smooth closed curve. */
function poolPath(cx: number, cy: number, rx: number, ry: number, k = 1) {
  const n = 14;
  const ring = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const wob = 1 + 0.13 * Math.sin(a * 3 + 0.6) + 0.07 * Math.sin(a * 5 + 2);
    return S([cx + Math.cos(a) * rx * wob * k, cy + Math.sin(a) * ry * wob * k, 0]);
  });
  const at = (i: number) => ring[(i + n) % n];
  let d = `M${at(0)[0].toFixed(1)} ${at(0)[1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + 'Z';
}

function Cloud({ x, y, s, p, drift, dur }: { x: number; y: number; s: number; p: P; drift: number; dur: number }) {
  return (
    <g>
      <animateTransform attributeName="transform" type="translate" values={`0 0;${drift} 0;0 0`} dur={`${dur}s`} repeatCount="indefinite" {...swing} />
      <path transform={`translate(${x} ${y}) scale(${s})`} d="M-92 24 a24 24 0 0 1 4 -47 a38 38 0 0 1 70 -16 a30 30 0 0 1 50 14 a25 25 0 0 1 52 12 a19 19 0 0 1 2 37 Z" fill={p.night ? shade(p.skyLow, 0.12) : shade(p.sky, 0.6)} opacity={p.night ? 0.55 : 0.95} />
    </g>
  );
}

const W = 10;
const D = 8;

export default function EatingTheList(p: P) {
  const ink = p.ink;
  const o = { stroke: ink, strokeWidth: 1.8, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  const lit = '#FFD98A';
  const people: Record<string, Look> = {
    painter: { shirt: p.tick, legs: shade(p.accent, -0.1), skin: '#C98A62', hair: '#2E1A1E' },
    spooner: { shirt: p.accent, legs: '#FFF3E8', skin: '#F2C3A0', hair: '#D9682F' },
    floater: { shirt: p.accent, legs: p.accent, skin: '#8A5A3E', hair: '#2A1713' },
    reader: { shirt: '#FFF3E8', legs: p.pop, skin: '#F2C3A0', hair: '#4A2A24' },
  };
  const [spx, spy] = S([4.75, 2.6, 8.42]);
  const [ldx, ldy] = S([2.62, YF + 0.42, 1.62]);
  const [fx, fy] = S([6.9, 6.1, 0]);
  const [dx, dy] = S([1.5, 6.5, 0]);
  const [px, py] = S([0.7, 5.6, 0]);
  const [cx, cy] = S([0.75, 2.6, 0]);
  const [jx, jy] = S([9.1, 1.6, 0]);
  const jr = 0.72;

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="el-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.sky} />
          <stop offset="1" stopColor={p.skyLow} />
        </linearGradient>
        <radialGradient id="el-lamp">
          <stop offset="0" stopColor={lit} stopOpacity="0.75" />
          <stop offset="1" stopColor={lit} stopOpacity="0" />
        </radialGradient>
        <filter id="el-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <filter id="el-wide" x="-50%" y="-80%" width="200%" height="260%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
        <clipPath id="el-face">
          <polygon points={FACE} />
        </clipPath>
        <clipPath id="el-pool">
          <path d={poolPath(5.6, 5.15, 3.5, 2.3)} />
        </clipPath>
      </defs>

      {/* ── Sky ── */}
      <rect width="1200" height="900" fill="url(#el-sky)" />
      {p.night &&
        Array.from({ length: 60 }, (_, i) => {
          const dur = [2, 3, 6][i % 3];
          return (
            <circle key={i} cx={rand(i * 3.1) * 1200} cy={rand(i * 7.7) * 620} r={0.9 + rand(i * 1.3) * 1.8} fill="#FFF3E0">
              <animate attributeName="opacity" values="0.2;1;0.2" dur={`${dur}s`} begin={`-${(rand(i * 5.9) * dur).toFixed(2)}s`} repeatCount="indefinite" />
            </circle>
          );
        })}
      {/* Paper sun: eighteen rays, so a 20° turn per loop is seamless */}
      <g transform="translate(872 246)">
        {!p.night && (
          <g>
            <animateTransform attributeName="transform" type="rotate" values="0;20" dur={`${LOOP}s`} repeatCount="indefinite" />
            {Array.from({ length: 18 }, (_, i) => (
              <path key={i} d="M-19 -172 L0 -222 L19 -172 Z" fill={p.sun} transform={`rotate(${i * 20})`} />
            ))}
          </g>
        )}
        <circle r={p.night ? 104 : 176} fill={p.sun} />
        <circle r={p.night ? 80 : 134} fill={shade(p.sun, p.night ? 0.4 : 0.3)} opacity="0.7" />
      </g>
      <Cloud x={1040} y={378} s={0.9} p={p} drift={-34} dur={6} />
      <Cloud x={205} y={170} s={1.15} p={p} drift={42} dur={6} />
      <Cloud x={90} y={330} s={0.62} p={p} drift={-24} dur={3} />
      {!p.night && (
        <g fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <animateMotion dur={`${LOOP}s`} repeatCount="indefinite" path="M-60 250 C240 130 520 40 1290 90" />
          {[[0, 0], [-40, 20], [-30, -18]].map(([bx, by], i) => (
            <path key={i} transform={`translate(${bx} ${by})`} d="M-11 -5 Q-4 -8 0 0 Q4 -8 11 -5">
              <animate attributeName="d" values="M-11 -5 Q-4 -8 0 0 Q4 -8 11 -5;M-11 5 Q-5 -1 0 0 Q5 -1 11 5;M-11 -5 Q-4 -8 0 0 Q4 -8 11 -5" dur="1s" begin={`-${i * 0.3}s`} repeatCount="indefinite" />
            </path>
          ))}
        </g>
      )}

      <g transform={`translate(${OX} ${OY}) scale(0.9)`}>
        {/* ── Terrace ── */}
        <ellipse cx={S([W / 2, D / 2, 0])[0]} cy={S([W, D, 0])[1] - 60} rx="430" ry="84" fill={shade(p.skyLow, -0.45)} opacity="0.35" filter="url(#el-wide)" />
        <Box x={0} y={0} z={-0.75} w={W} d={D} h={0.55} c={shade(p.accent, p.night ? -0.25 : 0.05)} ink={ink} />
        <Box x={0} y={0} z={-0.2} w={W} d={D} h={0.2} c={p.floor} ink={ink} />
        {/* Chequered tiles */}
        {Array.from({ length: W * D }, (_, i) => {
          const x = i % W;
          const y = Math.floor(i / W);
          return (x + y) % 2 ? <polygon key={i} points={poly([[x, y, 0], [x + 1, y, 0], [x + 1, y + 1, 0], [x, y + 1, 0]])} fill={shade(p.floor, p.night ? -0.14 : -0.055)} /> : null;
        })}
        <polygon points={poly([[0, 0, 0], [W, 0, 0], [W, D, 0], [0, D, 0]])} fill="none" {...o} />
        {/* Soft shadow of the pop, thrown right and back */}
        <polygon points={poly([[3, YF, 0], [X1, YF, 0], [W, 2.5, 0], [W, 0.2, 0], [6.4, 0.2, 0]])} fill={ink} opacity="0.2" filter="url(#el-blur)" />

        {/* ── Jar of kept sticks, back right ── */}
        <ellipse cx={jx + 14} cy={jy + 4} rx={jr * U * 1.4} ry={jr * U * 0.8} fill={ink} opacity="0.25" filter="url(#el-blur)" />
        {(() => {
          const rx = jr * U * 1.2247;
          const ry = jr * U * 0.7071;
          const h = 112;
          return (
            <g>
              <ellipse cx={jx} cy={jy} rx={rx} ry={ry} fill={shade(p.sky, p.night ? 0.2 : 0.5)} {...o} />
              {[[-26, -8, -9], [-6, -14, 4], [20, -10, 13], [-16, 6, -17], [8, 8, -3], [30, 4, 20]].map(([sx, sy, r], i) => (
                <g key={i} transform={`translate(${jx + sx * 0.75} ${jy + sy}) rotate(${r})`}>
                  {i === 4 && <animateTransform attributeName="transform" type="translate" additive="sum" values="0 0;0 -16;0 0" dur="3s" repeatCount="indefinite" {...swing} />}
                  <rect x="-9" y={-150 - rand(i * 2.3) * 22} width="18" height={150 + rand(i * 2.3) * 22} rx="9" fill={i === 4 ? p.tick : shade(p.stick, (i % 3) * 0.1 - 0.05)} {...o} />
                </g>
              ))}
              <path d={`M${jx - rx} ${jy} V${jy - h} A${rx} ${ry} 0 0 0 ${jx + rx} ${jy - h} V${jy} A${rx} ${ry} 0 0 1 ${jx - rx} ${jy} Z`} fill="#FFFFFF" opacity={p.night ? 0.2 : 0.42} />
              <path d={`M${jx - rx} ${jy} V${jy - h} M${jx + rx} ${jy - h} V${jy} A${rx} ${ry} 0 0 1 ${jx - rx} ${jy}`} fill="none" {...o} />
              <ellipse cx={jx} cy={jy - h} rx={rx} ry={ry} fill="none" stroke={ink} strokeWidth="1.8" />
              <path d={`M${jx - rx - 3} ${jy - h} A${rx + 3} ${ry + 2} 0 0 0 ${jx + rx + 3} ${jy - h}`} fill="none" stroke={ink} strokeWidth="9" strokeLinecap="round" />
              <path d={`M${jx - rx - 3} ${jy - h} A${rx + 3} ${ry + 2} 0 0 0 ${jx + rx + 3} ${jy - h}`} fill="none" stroke={shade(p.sky, 0.6)} strokeWidth="5.4" strokeLinecap="round" />
              <path d={`M${jx - rx + 14} ${jy - h + 34} V${jy - 26}`} stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" opacity="0.8" />
            </g>
          );
        })()}

        {/* ── Clock, back left ── */}
        <ellipse cx={cx + 10} cy={cy + 2} rx="34" ry="16" fill={ink} opacity="0.25" filter="url(#el-blur)" />
        <Box x={0.5} y={2.35} w={0.5} d={0.5} h={0.3} c={p.accent} ink={ink} />
        <path d={`M${cx} ${cy - 16} V${cy - 150}`} stroke={ink} strokeWidth="12" />
        <path d={`M${cx} ${cy - 16} V${cy - 150}`} stroke={p.accent} strokeWidth="8.5" />
        <g transform={`translate(${cx} ${cy - 186})`}>
          {p.night && <circle r="96" fill="url(#el-lamp)"><Flicker dur={3} seed={4} low={0.8} /></circle>}
          <circle cx="7" cy="3" r="42" fill={shade(p.accent, -0.35)} {...o} />
          <circle r="42" fill={p.accent} {...o} />
          <circle r="32" fill={p.night ? '#FFF0C9' : '#FFF8F0'} {...o} />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="0" y1="-27" x2="0" y2={i % 3 ? -25 : -22} stroke={ink} strokeWidth="2.6" strokeLinecap="round" transform={`rotate(${i * 30})`} />
          ))}
          <line x1="0" y1="4" x2="0" y2="-15" stroke={ink} strokeWidth="4.4" strokeLinecap="round" transform="rotate(-6)" />
          <g>
            <animateTransform attributeName="transform" type="rotate" values="-60;300" dur={`${LOOP}s`} repeatCount="indefinite" />
            <line x1="0" y1="5" x2="0" y2="-23" stroke={p.pop} strokeWidth="3.4" strokeLinecap="round" />
          </g>
          <circle r="3.6" fill={ink} />
        </g>

        {/* ── Melt pool ── */}
        <path d={poolPath(5.6, 5.15, 3.5, 2.3)} fill={shade(p.pop, -0.3)} transform="translate(0 5)" {...o} />
        <path d={poolPath(5.6, 5.15, 3.5, 2.3)} fill={p.pop} {...o} />
        <g clipPath="url(#el-pool)">
          <path d={poolPath(5.75, 5.3, 3.5, 2.3, 0.8)} fill={shade(p.pop, 0.16)} />
          {/* The pop’s reflection */}
          <path d={`M${S([3.3, 3.6, 0]).join(' ')} L${S([7.7, 3.6, 0]).join(' ')} L${S([8.6, 5, 0]).join(' ')} L${S([4.6, 5.3, 0]).join(' ')} Z`} fill={shade(p.pop, -0.2)} opacity="0.5" filter="url(#el-blur)" />
          {[[4.2, 6.2, 60], [7.9, 4.8, 44], [5.4, 6.9, 40], [3.3, 5, 34]].map(([x, y, w], i) => {
            const [sx, sy] = S([x, y, 0]);
            return (
              <path key={i} d={`M${sx - w / 2} ${sy} q${w / 4} -7 ${w / 2} 0 t${w / 2} 0`} fill="none" stroke={shade(p.pop, 0.55)} strokeWidth="4" strokeLinecap="round" opacity="0.85">
                <animateTransform attributeName="transform" type="translate" values="0 0;10 2;0 0" dur={`${i % 2 ? 3 : 2}s`} begin={`-${i * 0.6}s`} repeatCount="indefinite" {...swing} />
              </path>
            );
          })}
        </g>
        <Ripple x={3.3} y={3.95} p={p} dur={2} begin={0.3} />
        <Ripple x={7.35} y={3.95} p={p} dur={3} begin={1.4} />

        {/* ── The pop ── */}
        <Box x={MID - 0.55} y={2.35} z={-0.02} w={1.1} d={0.6} h={Z0 + 0.3} c={p.stick} ink={ink} />
        <path d={`M${S([MID - 0.2, 2.95, 0.1]).join(' ')} L${S([MID - 0.2, 2.95, 1.2]).join(' ')} M${S([MID + 0.15, 2.95, 0.3]).join(' ')} L${S([MID + 0.15, 2.95, 1.3]).join(' ')}`} stroke={shade(p.stick, -0.3)} strokeWidth="2" strokeLinecap="round" />
        <path d={`M${S([MID - 0.75, 3.0, 0]).join(' ')} q20 14 56 24 q30 2 34 10`} fill="none" stroke={shade(p.pop, 0.5)} strokeWidth="3.4" strokeLinecap="round" opacity="0.8" />
        <PopSides p={p} />

        {/* Spooner, sat on the crown and working along the bite */}
        <g transform={`translate(${spx} ${spy})`}>
          <g transform="translate(-6 24)">
            <Figure look={people.spooner} ink={ink}>
              <g>
                <animateTransform attributeName="transform" type="rotate" values="-7 6 -40;13 6 -40;-7 6 -40" dur="1.5s" repeatCount="indefinite" {...swing} />
                {/* A dessert spoon as long as they are */}
                <path d="M-6 -66 L62 -14" stroke={ink} strokeWidth="9" strokeLinecap="round" />
                <path d="M-6 -66 L62 -14" stroke={shade(p.sky, 0.55)} strokeWidth="5.6" strokeLinecap="round" />
                <ellipse cx="74" cy="-5" rx="19" ry="12" transform="rotate(37 74 -5)" fill={shade(p.sky, 0.55)} {...o} />
                <ellipse cx="75" cy="-7" rx="13" ry="7.5" transform="rotate(37 75 -7)" fill={shade(p.pop, 0.45)} stroke={ink} strokeWidth="1.4" />
                <Limb d="M-9 -44 Q-14 -54 1 -60" c={people.spooner.shirt} ink={ink} />
                <Limb d="M9 -44 Q20 -44 27 -41" c={people.spooner.shirt} ink={ink} />
              </g>
            </Figure>
          </g>
          {/* Chips of ice */}
          {[0, 1, 2].map((i) => (
            <rect key={i} x="82" y="14" width={9 - i} height={8 - i} rx="2" fill={shade(p.pop, 0.45)} stroke={ink} strokeWidth="1.3" opacity="0">
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.7;1" dur="1.5s" begin={`-${i * 0.12 + 0.6}s`} repeatCount="indefinite" />
              <animateTransform attributeName="transform" type="translate" values={`0 0;${18 + i * 12} ${-20 - i * 14};${34 + i * 20} ${34 - i * 10}`} keyTimes="0;0.4;1" dur="1.5s" begin={`-${i * 0.12 + 0.6}s`} repeatCount="indefinite" />
            </rect>
          ))}
        </g>

        {/* Front face, drips and the list */}
        <Drip x={3.3} y={YF} z={Z0} p={p} dur={2} begin={0.3} fall={48} />
        <Drip x={4.15} y={YF} z={Z0} p={p} dur={3} begin={2.2} fall={40} />
        <Drip x={7.35} y={YF} z={Z0} p={p} dur={3} begin={1.4} fall={44} />
        <polygon points={FACE} fill={p.pop} {...o} strokeWidth="2.2" />
        <g clipPath="url(#el-face)">
          <polygon points={poly([[X1 - 0.75, YF, 0], [X1, YF, 0], [X1, YF, 9], [X1 - 0.75, YF, 9]])} fill={shade(p.pop, -0.14)} opacity="0.7" />
          <polygon points={poly([[X0, YF, Z0], [X1, YF, Z0], [X1, YF, Z0 + 0.45], [X0, YF, Z0 + 0.45]])} fill={shade(p.pop, -0.14)} opacity="0.7" />
          <path
            d={`M${Array.from({ length: 16 }, (_, i) => {
              const a = Math.PI + 0.02 - (i / 15) * 0.98;
              return S([MID + Math.cos(a) * (R - 0.5), YF, TOP - R + Math.sin(a) * (R - 0.5)]).map((n) => n.toFixed(1)).join(' ');
            }).join('L')}`}
            fill="none"
            stroke={shade(p.pop, 0.42)}
            strokeWidth="15"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Pale rim where the bite meets the face */}
          <polyline points={poly(OUTLINE.filter(([x, zz]) => BITTEN(x, zz)).map(([x, zz]): P3 => [x, YF, zz]))} fill="none" stroke={shade(p.pop, 0.62)} strokeWidth="14" strokeLinejoin="round" />
        </g>
        <polyline points={poly(OUTLINE.filter(([x, zz]) => BITTEN(x, zz)).map(([x, zz]): P3 => [x, YF, zz]))} fill="none" {...o} />
        <Rows p={p} />

        {/* ── Ladder and painter ── */}
        {(() => {
          const a = 2.28;
          const w = 0.7;
          const at = (x: number, t: number): P3 => [x, mix(YF + 1.15, YF + 0.04, t), mix(0, 3.9, t)];
          const rail = (x: number) => `M${S(at(x, 0)).join(' ')} L${S(at(x, 1)).join(' ')}`;
          const rungs = Array.from({ length: 8 }, (_, i) => `M${S(at(a, (i + 0.7) / 8.4)).join(' ')} L${S(at(a + w, (i + 0.7) / 8.4)).join(' ')}`).join(' ');
          return (
            <g fill="none" strokeLinecap="round">
              <path d={`${rungs} ${rail(a)} ${rail(a + w)}`} stroke={ink} strokeWidth="8.6" />
              <path d={`${rungs} ${rail(a)} ${rail(a + w)}`} stroke={p.stick} strokeWidth="5.2" />
            </g>
          );
        })()}
        <g transform={`translate(${ldx} ${ldy + 6})`}>
          <Limb d="M-9 -44 Q-20 -36 -15 -26" c={people.painter.shirt} ink={ink} />
          <Figure look={people.painter} ink={ink} back>
            <g>
              <animateTransform attributeName="transform" type="rotate" values="0 9 -44;0 9 -44;16 9 -44;-14 9 -44;0 9 -44;0 9 -44" keyTimes="0;0.44;0.49;0.545;0.62;1" dur={`${LOOP}s`} repeatCount="indefinite" />
              <path d="M27 -50 L44 -60" stroke={ink} strokeWidth="7" strokeLinecap="round" />
              <path d="M27 -50 L44 -60" stroke={p.stick} strokeWidth="4" strokeLinecap="round" />
              <path d="M41 -65 L48 -54 L57 -61 Q54 -68 48 -69 Z" fill={p.tick} {...o} />
              <Limb d="M9 -44 Q18 -42 28 -51" c={people.painter.shirt} ink={ink} />
            </g>
          </Figure>
        </g>
        {/* Paint tin at the foot of the ladder */}
        {(() => {
          const [tx, ty] = S([3.35, 4.75, 0]);
          return (
            <g transform={`translate(${tx - 74} ${ty - 28})`}>
              <path d="M-15 -24 V0 A15 7 0 0 0 15 0 V-24" fill={shade(p.sky, 0.4)} {...o} />
              <path d="M-15 -16 V-8 A15 7 0 0 0 15 -8 V-16 A15 7 0 0 1 -15 -16 Z" fill={p.accent} />
              <ellipse cy="-24" rx="15" ry="7" fill={p.tick} {...o} />
            </g>
          );
        })()}

        {/* ── Floater ── */}
        <g transform={`translate(${fx} ${fy})`}>
          <animateTransform attributeName="transform" type="translate" additive="sum" values="0 0;13 -5;0 0" dur="6s" repeatCount="indefinite" {...swing} />
          <ellipse cx="2" cy="13" rx="62" ry="27" fill={shade(p.pop, -0.35)} opacity="0.55" />
          <g>
            <animateTransform attributeName="transform" type="rotate" values="-2.5;2.5;-2.5" dur="3s" repeatCount="indefinite" {...swing} />
            <ellipse rx="58" ry="28" fill="#FFF6EC" {...o} />
            {[20, 80, 140, 200, 260, 320].map((a) => {
              const t = (a * Math.PI) / 180;
              const u = ((a + 28) * Math.PI) / 180;
              const q = (k: number, r: number) => `${(Math.cos(k) * 58 * r).toFixed(1)} ${(Math.sin(k) * 28 * r).toFixed(1)}`;
              return <path key={a} d={`M${q(t, 0.98)} L${q(u, 0.98)} L${q(u, 0.5)} L${q(t, 0.5)} Z`} fill={p.accent} />;
            })}
            <ellipse rx="29" ry="13" cy="1" fill={shade(p.pop, 0.1)} {...o} />
            <Limb d="M8 4 Q34 -14 50 6" c={people.floater.skin} ink={ink} w={8} />
            <Limb d="M4 9 Q28 2 38 20" c={people.floater.skin} ink={ink} w={8} />
            <path d="M-26 -6 Q-22 -24 -4 -20 L14 -4 Q8 12 -8 11 Z" fill={people.floater.shirt} {...o} />
            <Limb d="M-20 -8 Q-44 -4 -52 -16" c={people.floater.skin} ink={ink} w={6.5} />
            <circle cx="-25" cy="-30" r="12" fill={people.floater.skin} {...o} />
            <path d="M-37 -30 A12.5 12.5 0 0 1 -15 -38 Q-24 -34 -28 -27 Q-32 -20 -37 -30 Z" fill={people.floater.hair} {...o} />
            <path d="M-25 -31 h11" stroke={ink} strokeWidth="6" strokeLinecap="round" />
            <Limb d="M-4 -12 Q4 -28 -8 -34" c={people.floater.skin} ink={ink} w={6.5} />
          </g>
        </g>

        {/* ── Deck chair and parasol, front left ── */}
        <ellipse cx={px + 50} cy={py + 40} rx="118" ry="50" fill={ink} opacity="0.17" filter="url(#el-blur)" />
        <g transform={`translate(${dx} ${dy})`}>
          {/* frame */}
          <path d="M-46 20 L30 -8 M-30 -52 L16 26 M-46 20 L-52 -2" stroke={ink} strokeWidth="8" strokeLinecap="round" />
          <path d="M-46 20 L30 -8 M-30 -52 L16 26 M-46 20 L-52 -2" stroke={p.stick} strokeWidth="4.8" strokeLinecap="round" />
          <path d="M-48 -64 L-24 -74 Q-8 -20 42 -18 L26 2 Q-26 0 -48 -64 Z" fill={p.accent} {...o} />
          <path d="M-40 -67.5 L-32 -70.5 Q-14 -12 37 -11 L32 -5 Q-20 -6 -40 -67.5 Z" fill="#FFF3E8" />
          {/* reader */}
          <Limb d="M8 -24 Q34 -42 46 -18 L62 -12" c={people.reader.legs} ink={ink} w={9} />
          <path d="M-32 -54 Q-26 -66 -14 -58 L12 -26 Q4 -14 -8 -18 Q-26 -30 -32 -54 Z" fill={people.reader.shirt} {...o} />
          <circle cx="-30" cy="-70" r="12" fill={people.reader.skin} {...o} />
          <path d="M-42 -68 A12.5 12.5 0 0 1 -20 -78 Q-30 -76 -32 -66 Q-36 -58 -42 -68 Z" fill={people.reader.hair} {...o} />
          <g>
            <animateTransform attributeName="transform" type="rotate" values="0 0 -50;-4 0 -50;0 0 -50" dur="3s" repeatCount="indefinite" {...swing} />
            <path d="M-2 -66 L14 -72 L20 -48 L4 -42 Z" fill={p.pop} {...o} />
            <path d="M14 -72 L28 -68 L34 -45 L20 -48 Z" fill="#FFF8F0" {...o} />
            <Limb d="M-18 -50 Q-8 -40 6 -50" c={people.reader.shirt} ink={ink} w={6.5} />
          </g>
        </g>
        <g transform={`translate(${px} ${py})`}>
          <path d="M0 8 L16 -176" stroke={ink} strokeWidth="8.5" strokeLinecap="round" />
          <path d="M0 8 L16 -176" stroke={p.stick} strokeWidth="5" strokeLinecap="round" />
          <g transform="translate(16 -178)">
            <animateTransform attributeName="transform" type="rotate" additive="sum" values="-1.6;1.6;-1.6" dur="3s" repeatCount="indefinite" {...swing} />
            {/* Canopy in six gores with a scalloped hem */}
            {Array.from({ length: 6 }, (_, i) => {
              const x = (k: number) => -96 + k * 32;
              const y = (k: number) => 30 + Math.sin((k / 6) * Math.PI) * 20;
              return <path key={i} d={`M0 -34 Q${x(i) * 0.86} ${-22} ${x(i)} ${y(i)} q16 ${10} 32 ${y(i + 1) - y(i)} Q${x(i + 1) * 0.86} -22 0 -34 Z`} fill={i % 2 ? '#FFF6EC' : p.accent} {...o} />;
            })}
            <circle cy="-37" r="5" fill={p.tick} {...o} />
          </g>
        </g>

        {/* Melt running off the front edge of the terrace */}
        {[[3.1, 0.55], [3.75, 0.9], [4.35, 0.4]].map(([x, len], i) => {
          const [sx, sy] = S([x, D, 0]);
          return <path key={i} d={`M${sx - 13} ${sy - 9} V${sy + len * U} a13 13 0 0 0 26 0 V${sy + 6} Z`} fill={shade(p.pop, -0.06)} {...o} />;
        })}
        <path d={`M${S([2.7, 7.1, 0]).join(' ')} Q${S([3.4, 6.7, 0]).join(' ')} ${S([4.6, 7.2, 0]).join(' ')} L${S([4.68, D, 0]).join(' ')} L${S([2.82, D, 0]).join(' ')} Z`} fill={p.pop} />
        <Drip x={3.75} y={D} z={-0.86} p={p} dur={3} begin={0.8} fall={120} plane="edge" />

        {p.night && (
          <g>
            <ellipse cx={S([1.6, 4.2, 0])[0]} cy={S([1.6, 4.2, 0])[1]} rx="170" ry="90" fill="url(#el-lamp)" opacity="0.5" />
          </g>
        )}
      </g>
    </svg>
  );
}
