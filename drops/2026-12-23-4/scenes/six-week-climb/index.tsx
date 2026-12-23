import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, font, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Face, Flicker, IsoBox, IsoCylinder, displayFace, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Six-Week Climb',
  description:
    'Course landing-page hero: a grey cube hops up six terraces, one per week of the syllabus, getting rounder and shinier until it lands as a chrome star, puts on the graduation cap and sets off confetti. The course monitor counts the weeks. Loops seamlessly.',
  tags: ['hero', 'isometric', 'online course', 'education', 'progress', 'graduation', 'animated svg'],
};

// Every SMIL duration divides this loop (10, 5, 2.5, 2, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 10 };

export const schema = z.object({
  weeks: text('Six weeks (comma separated)').default('Shapes, Materials, Light, Camera, Motion, Render'),
  counter: text('Monitor label').default('Week'),
  finish: text('Monitor at the end').default('Done!'),
  poster: text('Poster').default('Softbody'),
  type: font('Lettering').default('fredoka'),
  backdrop: color('Backdrop').default('#C9CED8'),
  glow: color('Backdrop glow').default('#F7F8FB'),
  stone: color('Terraces').default('#E6E9F0'),
  floor: color('Courtyard').default('#B8C0CC'),
  accent: color('Accent').default('#3D5AFE'),
  pop: color('Spark').default('#FF3DB4'),
  grey: color('Starting cube').default('#A9B0BE'),
  lamp: color('Warm light').default('#FFE9B8'),
  ink: color('Outline').default('#101219'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'late-night-study': { backdrop: '#14162B', glow: '#3B4684', stone: '#8E9AC4', floor: '#4C5788', grey: '#C3C8D1', lamp: '#FFD98A', accent: '#4F6BFF', ink: '#0A0B16' },
  'clay-club': { weeks: 'Blocking, Forms, Faces, Clay, Posing, Turntable', poster: 'Clay Club', backdrop: '#D9CBEF', glow: '#FBF7FF', stone: '#F3ECFB', floor: '#C2AEE3', accent: '#5E4AE3', pop: '#2EC4B6', grey: '#B5A9C9', ink: '#231942' },
  'food-renders': { weeks: 'Peel, Pulp, Glaze, Droplets, Light, Packshot', counter: 'Lesson', poster: 'Juicy', backdrop: '#FFD98C', glow: '#FFF8E3', stone: '#FFF1D6', floor: '#F5B95A', accent: '#FF6A00', pop: '#2FA84F', grey: '#C9B79A', ink: '#3A1B00' },
  'night-class': { weeks: 'Loops, Beat sync, Lasers, Haze, Mapping, Showtime', counter: 'Night', finish: 'Live!', poster: 'Night Class', type: 'unbounded', backdrop: '#16061F', glow: '#6A1AA0', stone: '#7A3FA8', floor: '#3C1559', accent: '#B026FF', pop: '#FFD600', grey: '#B79CC9', lamp: '#FF9BEA', ink: '#0D0214' },
};

type P = z.infer<typeof schema>;

const U = 46;
const OX = 636;
const OY = 262;
const LOOP = scene.loop;
const C30 = Math.cos(Math.PI / 6);
const RISE = 0.8;
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const n2 = (v: number) => v.toFixed(2);

/** Local 2D drawing (x right, y down) on a plane: left is y = const, right is x = const, floor is z = const. */
const plane = (kind: 'left' | 'right' | 'floor', p: P3) => {
  const [x, y] = S(p);
  const m = kind === 'left' ? [C30, 0.5, 0, 1] : kind === 'right' ? [C30, -0.5, 0, 1] : [C30, 0.5, -C30, 0.5];
  return `matrix(${m.map((v) => v.toFixed(4)).join(' ')} ${n2(x)} ${n2(y)})`;
};

// ---- Terraces: three along the left side, the corner, then two to the right. ----
const STEPS = [
  { x: 0, y: 9, w: 3, d: 3 },
  { x: 0, y: 6, w: 3, d: 3 },
  { x: 0, y: 3, w: 3, d: 3 },
  { x: 0, y: 0, w: 3, d: 3 },
  { x: 3, y: 0, w: 3, d: 3 },
  { x: 6, y: 0, w: 3.5, d: 3 },
].map((s, i) => ({ ...s, h: RISE * (i + 1) }));

/** Where the traveller stands on each terrace. */
const STAND: [number, number][] = [
  S([2.15, 10.3, STEPS[0].h]),
  S([2.15, 7.3, STEPS[1].h]),
  S([2.15, 4.3, STEPS[2].h]),
  S([1.9, 1.95, STEPS[3].h]),
  S([4.1, 2.15, STEPS[4].h]),
  S([7.7, 1.75, STEPS[5].h + 0.5]),
];

// ---- Timeline, as fractions of the loop -----------------------------------------
const LAND = [0, 0.13, 0.22, 0.31, 0.4, 0.49];
const AIR = 0.058;
const BURST = 0.525;
const LEAVE = 0.9;
const BACK = 0.93;

type Key = [t: number, v: string];
const kv = (ks: Key[]) => ({ keyTimes: ks.map((k) => k[0].toFixed(4)).join(';'), values: ks.map((k) => k[1]).join(';'), dur: `${LOOP}s`, repeatCount: 'indefinite' as const });

const pathKeys = (): Key[] => {
  const at = ([x, y]: [number, number], up = 0) => `${n2(x)} ${n2(y - up)}`;
  const ks: Key[] = [[0, at(STAND[0])]];
  for (let i = 1; i < 6; i++) {
    const [a, b] = [STAND[i - 1], STAND[i]];
    ks.push([LAND[i] - AIR, at(a)]);
    for (let k = 1; k < 8; k++) {
      const t = k / 8;
      ks.push([LAND[i] - AIR + AIR * t, at([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], 4 * 74 * t * (1 - t))]);
    }
    ks.push([LAND[i], at(b)]);
  }
  ks.push([LEAVE, at(STAND[5])], [BACK, at(STAND[5], 46)], [BACK + 0.001, at(STAND[0], 190)], [0.975, at(STAND[0])], [0.985, at(STAND[0], 12)], [1, at(STAND[0])]);
  return ks;
};
const squashKeys = (): Key[] => {
  const ks: Key[] = [[0, '1 1']];
  for (let i = 1; i < 6; i++) {
    const t = LAND[i];
    ks.push([t - AIR - 0.012, '1 1'], [t - AIR, '1.16 0.8'], [t - AIR + 0.012, '0.9 1.14'], [t - 0.008, '0.95 1.08'], [t + 0.004, '1.2 0.78'], [t + 0.011, '0.95 1.06'], [t + 0.017, '1 1']);
  }
  ks.push([LEAVE, '1 1'], [LEAVE + 0.008, '1.15 0.8'], [BACK, '0 0'], [BACK + 0.001, '0 0'], [0.945, '0.9 1.12'], [0.972, '0.95 1.08'], [0.979, '1.2 0.78'], [0.99, '0.97 1.04'], [1, '1 1']);
  return ks;
};
/** Visible only between two moments. */
const Only = ({ from, to }: { from: number; to: number }) => {
  const ks: Key[] = from === 0 ? [[0, '1'], [to, '0'], ...(to < BACK ? ([[BACK + 0.0005, '1']] as Key[]) : [])] : [[0, '0'], [from, '1'], ...(to < 1 ? ([[to, '0']] as Key[]) : [])];
  return <animate attributeName="opacity" calcMode="discrete" {...kv(ks)} />;
};

// ---- The traveller ------------------------------------------------------------------
const blob = (r: number, wobble: number, points: number, cy: number, turn = 0) => {
  const n = 80;
  return `M${Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const k = r * (1 + wobble * Math.cos(points * (a + Math.PI / 2)));
    return `${n2(Math.cos(a + turn) * k)},${n2(cy + Math.sin(a + turn) * k)}`;
  }).join(' L')} Z`;
};

function Cube({ p, s, soft }: { p: P; s: number; soft: number }) {
  const h = s / 2;
  const f = (ps: P3[]) => poly(ps);
  const lines: ReactNode[] = [];
  for (let i = 1; i < 4; i++) {
    const a = -h + (s * i) / 4;
    lines.push(<polyline key={i} points={f([[a, -h, s], [a, h, s], [a, h, 0]])} />, <polyline key={`b${i}`} points={f([[-h, a, s], [h, a, s], [h, a, 0]])} />, <polyline key={`c${i}`} points={f([[-h, h, (s * i) / 4], [h, h, (s * i) / 4], [h, -h, (s * i) / 4]])} />);
  }
  const r = { strokeWidth: soft, strokeLinejoin: 'round' as const };
  const [L, R, T] = [shade(p.grey, -0.3), shade(p.grey, -0.05), shade(p.grey, 0.4)];
  return (
    <g>
      <polygon points={f([[-h, -h, s], [h, -h, s], [h, -h, 0], [h, h, 0], [-h, h, 0], [-h, h, s]])} fill={p.ink} stroke={p.ink} strokeWidth={soft + 4.5} strokeLinejoin="round" />
      <polygon points={f([[-h, h, 0], [h, h, 0], [h, h, s], [-h, h, s]])} fill={L} stroke={L} {...r} />
      <polygon points={f([[h, -h, 0], [h, h, 0], [h, h, s], [h, -h, s]])} fill={R} stroke={R} {...r} />
      <polygon points={f([[-h, -h, s], [h, -h, s], [h, h, s], [-h, h, s]])} fill={T} stroke={T} {...r} />
      <g fill="none" stroke={p.ink} strokeWidth={1.3} opacity={0.75}>{lines}</g>
    </g>
  );
}

function Traveller({ p }: { p: P }) {
  const swap = (i: number) => LAND[i] - AIR / 2;
  const ball = blob(27, 0, 1, -28);
  const star = blob(33, 0.3, 5, -36, 0.12);
  return (
    <g>
      <g>
        <Only from={0} to={swap(1)} />
        <Cube p={p} s={0.86} soft={1} />
      </g>
      <g opacity={0}>
        <Only from={swap(1)} to={swap(2)} />
        <g transform="translate(0 -4)"><Cube p={{ ...p, grey: shade(p.accent, 0.5) }} s={0.68} soft={12} /></g>
      </g>
      <g opacity={0}>
        <Only from={swap(2)} to={swap(3)} />
        <path d={ball} fill={shade(p.accent, 0.28)} stroke={p.ink} strokeWidth={2.2} />
        <path d="M-27,-28 Q0,-12 27,-28 M0,-55 Q-18,-28 0,-1 M0,-55 Q18,-28 0,-1 M-22,-43 Q0,-32 22,-43 M-22,-13 Q0,3 22,-13" fill="none" stroke={p.ink} strokeWidth={1.2} opacity={0.6} />
      </g>
      <g opacity={0}>
        <Only from={swap(3)} to={swap(4)} />
        <path d={ball} fill="url(#sw-gel)" stroke={p.ink} strokeWidth={2.2} />
        <ellipse cx={-8} cy={-44} rx={11} ry={6} fill="#FFFFFF" opacity={0.9} transform="rotate(-24 -8 -44)" />
      </g>
      <g opacity={0}>
        <Only from={swap(4)} to={swap(5)} />
        <path d={blob(30, 0.17, 5, -32, 0.12)} fill="url(#sw-gel)" stroke={p.ink} strokeWidth={2.2} />
        <ellipse cx={-3} cy={-52} rx={6} ry={8} fill="#FFFFFF" opacity={0.9} />
        <ellipse cx={-20} cy={-39} rx={8} ry={4} fill="#FFFFFF" opacity={0.75} />
      </g>
      <g opacity={0}>
        <Only from={swap(5)} to={BACK} />
        <g transform="scale(1.32)">
          <path d={star} fill="url(#sw-chrome)" stroke={p.ink} strokeWidth={1.9} />
          <g fill="none" strokeLinecap="round" transform="rotate(7 0 -36)">
            <path d="M0,-36 L0,-68 M0,-36 L30,-46 M0,-36 L-30,-46" stroke="#FFFFFF" strokeWidth={6} opacity={0.85} />
            <path d="M0,-34 L18,-12 M0,-34 L-18,-12" stroke={shade(p.accent, -0.72)} strokeWidth={6} opacity={0.85} />
            <path d="M6,-36 L31,-43 M-5,-34 L-22,-14" stroke={p.pop} strokeWidth={3.4} opacity={0.9} />
          </g>
          <ellipse cx={-4} cy={-60} rx={3} ry={7} fill="#FFFFFF" transform="rotate(8 -4 -60)" />
        </g>
      </g>
    </g>
  );
}

/** Mortarboard, origin at the middle of the board. */
function Cap({ p }: { p: P }) {
  const c = shade(p.ink, 0.12);
  const l = { stroke: p.ink, strokeWidth: 2, strokeLinejoin: 'round' as const };
  return (
    <g>
      <path d="M-22,4 V20 Q0,33 22,20 V4 Z" fill={shade(c, 0.08)} {...l} />
      <path d="M0,-20 L46,0 L0,21 L-46,0 Z" fill={p.accent} {...l} transform="translate(0 4)" />
      <path d="M0,-20 L46,0 L0,21 L-46,0 Z" fill={shade(p.accent, 0.24)} {...l} />
      <path d="M-34,0 L0,-15" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
      <g>
        <animateTransform attributeName="transform" type="rotate" values="-6 34 6;7 34 6;-6 34 6" dur="2.5s" repeatCount="indefinite" />
        <path d="M34,6 V30" stroke={p.ink} strokeWidth={5} strokeLinecap="round" />
        <path d="M34,6 V30" stroke={p.pop} strokeWidth={2.6} strokeLinecap="round" />
        <path d="M29,30 h10 l2,17 h-14 Z" fill={p.pop} {...l} strokeWidth={1.6} />
      </g>
      <path d="M0,0 L34,6" stroke={p.pop} strokeWidth={2.8} strokeLinecap="round" />
      <ellipse rx={5} ry={3} fill={p.pop} stroke={p.ink} strokeWidth={1.4} />
    </g>
  );
}

function Ball({ at, r, fill, p, gloss = true }: { at: P3; r: number; fill: string; p: P; gloss?: boolean }) {
  const [x, y] = S(at);
  return (
    <g>
      <ellipse cx={x + 5} cy={y + 1} rx={r * 1.05} ry={r * 0.45} fill={p.ink} opacity={0.25} />
      <circle cx={x} cy={y - r} r={r} fill={fill} stroke={p.ink} strokeWidth={1.7} />
      <path d={`M${n2(x - r * 0.8)},${n2(y - r * 0.6)} A${r},${r} 0 0 0 ${n2(x + r * 0.95)},${n2(y - r * 0.75)} A${r * 1.15},${r * 1.1} 0 0 1 ${n2(x - r * 0.8)},${n2(y - r * 0.6)} Z`} fill={p.ink} opacity={0.2} />
      {gloss && <ellipse cx={x - r * 0.3} cy={y - r * 1.45} rx={r * 0.34} ry={r * 0.18} fill="#FFFFFF" opacity={0.9} transform={`rotate(-22 ${n2(x - r * 0.3)} ${n2(y - r * 1.45)})`} />}
    </g>
  );
}

export default function SixWeekClimb(p: P) {
  const INK = { stroke: p.ink, strokeWidth: 1.6 };
  const thin = { ...INK, strokeWidth: 1.2 };
  const night = parseInt(p.backdrop.slice(3, 5), 16) < 90;
  const wide = p.type === 'unbounded';
  const weeks = p.weeks.split(',').map((w) => w.trim());
  const face = displayFace(p.type);
  const onStone = night ? shade(p.stone, 0.88) : p.ink;
  const block = (i: number) => {
    const s = STEPS[i];
    const name = weeks[i] ?? '';
    const size = Math.min(23, 100 / Math.max(4, name.length * (wide ? 0.82 : 0.56)));
    return (
      <g>
        <IsoBox x={s.x} y={s.y} w={s.w} d={s.d} h={s.h} color={p.stone} u={U} ink={INK} />
        {/* nosing: a coloured lip on every terrace */}
        <polygon points={poly([[s.x, s.y + s.d, s.h - 0.13], [s.x + s.w, s.y + s.d, s.h - 0.13], [s.x + s.w, s.y + s.d, s.h], [s.x, s.y + s.d, s.h]])} fill={p.accent} {...thin} />
        <polygon points={poly([[s.x + s.w, s.y, s.h - 0.13], [s.x + s.w, s.y + s.d, s.h - 0.13], [s.x + s.w, s.y + s.d, s.h], [s.x + s.w, s.y, s.h]])} fill={shade(p.accent, 0.2)} {...thin} />
        {/* inlaid tiles on the tread */}
        <polygon points={poly([[s.x + 0.22, s.y + 0.22, s.h], [s.x + s.w - 0.22, s.y + 0.22, s.h], [s.x + s.w - 0.22, s.y + s.d - 0.22, s.h], [s.x + 0.22, s.y + s.d - 0.22, s.h]])} fill="none" stroke={p.ink} strokeOpacity={0.22} strokeWidth={1.2} />
        {/* week number and name, set in the wall */}
        <g transform={plane('left', [s.x + 0.16, s.y + s.d + 0.005, s.h - 0.17])} style={{ ...face }} fill={onStone}>
          <text x={0} y={25} fontSize={wide ? 22 : 28} fill={night ? shade(p.accent, 0.6) : p.accent}>{i + 1}</text>
          <text x={wide ? 25 : 22} y={24} fontSize={size}>{name}</text>
        </g>
      </g>
    );
  };
  const star = STAND[5];
  const mon = { x: 5.5, y: 6.7, w: 3.3, d: 1.3, z: 0.42, h: 2.35 };
  const dim = (c: string) => (night ? shade(c, -0.15) : c);
  const [dx, dy] = S([6.6, 7.7, 0]);
  const confetti = Array.from({ length: 34 }, (_, i) => {
    const a = -Math.PI / 2 + (rand(i * 3.7 + 1) - 0.5) * 2.7;
    const v = 120 + rand(i * 5.1 + 2) * 150;
    const x = Math.cos(a) * v;
    const top = Math.sin(a) * v;
    return { x, top, fall: top + 170 + rand(i * 2.9) * 130, c: [p.pop, p.accent, '#FFFFFF', p.lamp][i % 4], spin: 360 + rand(i) * 540, late: rand(i * 8.3) * 0.02, round: i % 5 === 0 };
  });

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <radialGradient id="sw-bg" cx="0.52" cy="0.4" r="0.7">
          <stop offset="0" stopColor={p.glow} />
          <stop offset="1" stopColor={p.backdrop} />
        </radialGradient>
        <linearGradient id="sw-chrome" x1="0.3" x2="0.6" y1="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.36" stopColor={shade(p.accent, 0.72)} />
          <stop offset="0.52" stopColor={shade(p.accent, -0.7)} />
          <stop offset="0.66" stopColor={p.accent} />
          <stop offset="0.86" stopColor={shade(p.accent, 0.5)} />
          <stop offset="1" stopColor="#FFFFFF" />
        </linearGradient>
        <radialGradient id="sw-gel" cx="0.36" cy="0.26" r="0.85">
          <stop offset="0" stopColor={shade(p.accent, 0.6)} />
          <stop offset="0.5" stopColor={p.accent} />
          <stop offset="1" stopColor={shade(p.accent, -0.5)} />
        </radialGradient>
        <linearGradient id="sw-screen" x1="0" x2="0.4" y1="0" y2="1">
          <stop offset="0" stopColor={shade(p.accent, 0.15)} />
          <stop offset="1" stopColor={shade(p.accent, -0.35)} />
        </linearGradient>
        <linearGradient id="sw-beam" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={p.lamp} stopOpacity="0.85" />
          <stop offset="1" stopColor={p.lamp} stopOpacity="0" />
        </linearGradient>
        <radialGradient id="sw-flash">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.35" stopColor="#FFFFFF" stopOpacity="0.7" />
          <stop offset="1" stopColor={p.lamp} stopOpacity="0" />
        </radialGradient>
        <filter id="sw-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>

      {/* ── Backdrop: chrome bubbles and slow rings ── */}
      <rect width="1200" height="900" fill="url(#sw-bg)" />
      <g fill="none" stroke={night ? shade(p.glow, 0.4) : '#FFFFFF'} strokeWidth={2.5}>
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} cx={star[0] + OX} cy={star[1] + OY - 50} r={150 + i * 110} opacity={0.5 - i * 0.09}>
            <animate attributeName="r" values={`${150 + i * 110};${162 + i * 110};${150 + i * 110}`} dur="5s" begin={`-${i * 0.8}s`} repeatCount="indefinite" />
          </circle>
        ))}
      </g>
      {[[118, 212, 34], [236, 96, 17], [1086, 356, 24], [1120, 640, 40], [92, 676, 22], [470, 74, 12], [1010, 780, 14], [300, 800, 16]].map(([x, y, r], i) => (
        <g key={i}>
          <animateTransform attributeName="transform" type="translate" values={`0 0;${i % 2 ? 5 : -5} ${-14 - (i % 3) * 5};0 0`} dur={i % 2 ? '5s' : '10s'} begin={`-${i * 1.1}s`} repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" />
          <circle cx={x} cy={y} r={r} fill={i % 3 === 2 ? 'url(#sw-gel)' : 'url(#sw-chrome)'} stroke={p.ink} strokeWidth={1.6} />
          <ellipse cx={x - r * 0.3} cy={y - r * 0.45} rx={r * 0.32} ry={r * 0.17} fill="#FFFFFF" transform={`rotate(-26 ${x - r * 0.3} ${y - r * 0.45})`} />
        </g>
      ))}

      <g transform={`translate(${OX} ${OY})`}>
        {/* ── Base slab and courtyard ── */}
        <polygon points={poly([[0.3, 0.6, -1.3], [11, 0.6, -1.3], [11, 13, -1.3], [0.3, 13, -1.3]])} fill={p.ink} opacity={night ? 0.55 : 0.28} filter="url(#sw-blur)" />
        <IsoBox x={-0.5} y={-0.5} z={-0.6} w={11.1} d={13.1} h={0.6} color={p.floor} u={U} ink={INK} />
        <polyline points={poly([[-0.5, 12.6, -0.3], [10.6, 12.6, -0.3], [10.6, -0.5, -0.3]])} fill="none" stroke={p.pop} strokeWidth={4} strokeLinejoin="round" />
        <g stroke={shade(p.floor, night ? 0.25 : -0.22)} strokeWidth={1.2} opacity={0.7}>
          {Array.from({ length: 7 }, (_, i) => <polyline key={`x${i}`} fill="none" points={poly([[3.6 + i, 3, 0], [3.6 + i, 12.6, 0]])} />)}
          {Array.from({ length: 9 }, (_, i) => <polyline key={`y${i}`} fill="none" points={poly([[3, 3.6 + i, 0], [10.6, 3.6 + i, 0]])} />)}
        </g>
        {/* shade the terraces throw into the courtyard */}
        <polygon points={poly([[3, 3, 0], [9.5, 3, 0], [10.4, 4.4, 0], [4.2, 4.4, 0], [4.2, 12, 0], [3, 12, 0]])} fill={p.ink} opacity={0.24} filter="url(#sw-blur)" />

        {/* the lesson disc set into the floor, turning */}
        <g transform={`translate(${n2(dx)} ${n2(dy)}) scale(1.2247 0.7071)`}>
          <circle r={133} fill={shade(p.accent, -0.35)} cy={5} stroke={p.ink} strokeWidth={2} />
          <circle r={133} fill={p.accent} stroke={p.ink} strokeWidth={2} />
          <g>
            <animateTransform attributeName="transform" type="rotate" values="0;360" dur="10s" repeatCount="indefinite" />
            {[0, 90, 180, 270].map((a) => (
              <path key={a} d="M0,0 L126,-26 A129,129 0 0 1 126,26 Z" fill={a % 180 ? p.pop : '#FFFFFF'} opacity={a % 180 ? 0.35 : 0.42} transform={`rotate(${a})`} />
            ))}
          </g>
          {[116, 98, 80, 62].map((r) => <circle key={r} r={r} fill="none" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={1.5} />)}
        </g>

        {/* ── Week 4, the corner: camera on a tripod ── */}
        {block(3)}
        {(() => {
          const [x, y] = S([0.95, 0.95, STEPS[3].h]);
          return (
            <g>
              <ellipse cx={x + 6} cy={y + 2} rx={34} ry={14} fill={p.ink} opacity={0.22} />
              {[[-24, 8], [22, 10], [2, -10]].map(([a, b], k) => <path key={k} d={`M${x},${y - 52} L${x + a},${y + b}`} stroke={p.ink} strokeWidth={6} strokeLinecap="round" />)}
              {[[-24, 8], [22, 10]].map(([a, b], k) => <path key={k} d={`M${x},${y - 52} L${x + a},${y + b}`} stroke={shade(p.stone, 0.4)} strokeWidth={2.6} strokeLinecap="round" />)}
              <g>
                <animateTransform attributeName="transform" type="rotate" values={`-5 ${n2(x)} ${n2(y - 52)};6 ${n2(x)} ${n2(y - 52)};-5 ${n2(x)} ${n2(y - 52)}`} dur="5s" repeatCount="indefinite" />
                <g transform={`translate(${n2(x)} ${n2(y - 76)})`}>
                  <circle cx={-15} cy={-27} r={13} fill={shade(p.stone, 0.2)} {...INK} />
                  <circle cx={12} cy={-30} r={15} fill={shade(p.stone, 0.2)} {...INK} />
                  <circle cx={-15} cy={-27} r={4} fill={p.accent} />
                  <circle cx={12} cy={-30} r={5} fill={p.accent} />
                  <rect x={-29} y={-19} width={58} height={38} rx={8} fill={shade(p.ink, 0.2)} {...INK} />
                  <path d="M29,-9 L45,-16 V16 L29,9 Z" fill={shade(p.accent, 0.25)} {...INK} strokeLinejoin="round" />
                  <path d="M-21,-11 H12" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={3} strokeLinecap="round" />
                  <circle cx={-16} cy={7} r={4.5} fill={p.pop}><animate attributeName="opacity" values="1;0.2;1" dur="1s" repeatCount="indefinite" /></circle>
                </g>
              </g>
            </g>
          );
        })()}

        {/* ── Week 3: softbox and its pool of light ── */}
        {block(2)}
        {(() => {
          const [x, y] = S([0.55, 5.2, STEPS[2].h]);
          const [a, b] = S([1.75, 4.7, STEPS[2].h]);
          return (
            <g>
              <ellipse cx={a} cy={b} rx={62} ry={30} fill={p.lamp} opacity={0.9}><animate attributeName="opacity" values="0.65;1;0.65" dur="2.5s" repeatCount="indefinite" /></ellipse>
              <path d={`M${x},${y - 104} V${y}`} stroke={p.ink} strokeWidth={6.5} strokeLinecap="round" />
              <path d={`M${x},${y - 104} V${y}`} stroke={shade(p.stone, 0.4)} strokeWidth={2.8} strokeLinecap="round" />
              <path d={`M${x - 20},${y + 6} L${x},${y - 14} L${x + 20},${y + 6}`} fill="none" stroke={p.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
              <path d={`M${x + 8},${y - 126} L${x + 46},${y - 96} L${a + 58},${b + 6} Q${a},${b + 36} ${a - 60},${b + 4} Z`} fill="url(#sw-beam)" opacity={0.75}><animate attributeName="opacity" values="0.5;0.85;0.5" dur="2.5s" repeatCount="indefinite" /></path>
              <g transform={`translate(${n2(x + 14)} ${n2(y - 112)}) rotate(36)`}>
                <path d="M-11,-15 h22 L32,8 H-32 Z" fill={shade(p.ink, 0.2)} {...INK} strokeLinejoin="round" />
                <path d="M-32,8 H32 L29,17 H-29 Z" fill={shade(p.lamp, 0.5)} {...INK} strokeLinejoin="round" />
              </g>
            </g>
          );
        })()}

        {/* ── Week 5: a gyroscope that never stops ── */}
        {block(4)}
        {(() => {
          const [x, y] = S([4.75, 0.85, STEPS[4].h]);
          return (
            <g>
              <IsoCylinder x={4.75} y={0.85} z={STEPS[4].h} r={0.42} h={0.22} color={p.accent} u={U} ink={INK} />
              <path d={`M${x},${y - 8} V${y - 26}`} stroke={p.ink} strokeWidth={6} />
              <g transform={`translate(${n2(x)} ${n2(y - 66)})`}>
                <circle r={40} fill="none" stroke={p.ink} strokeWidth={8} />
                <circle r={40} fill="none" stroke={shade(p.stone, 0.45)} strokeWidth={4.4} />
                <circle r={13} fill={p.pop} {...INK} />
                <ellipse cx={-4} cy={-5} rx={4.5} ry={2.6} fill="#FFFFFF" opacity={0.9} />
                {[['34', '0'], ['27', '60']].map(([r, turn], k) => (
                  <g key={k} transform={`rotate(${turn})`}>
                    <ellipse rx={r} ry={10} fill="none" stroke={p.ink} strokeWidth={6}>
                      <animate attributeName="ry" values={`${r};2;${r}`} dur={k ? '1s' : '2s'} repeatCount="indefinite" />
                    </ellipse>
                    <ellipse rx={r} ry={10} fill="none" stroke={k ? p.accent : shade(p.accent, 0.5)} strokeWidth={3.2}>
                      <animate attributeName="ry" values={`${r};2;${r}`} dur={k ? '1s' : '2s'} repeatCount="indefinite" />
                    </ellipse>
                  </g>
                ))}
              </g>
            </g>
          );
        })()}

        {/* ── Week 2: material balls on a rack, and a pot of paint ── */}
        {block(1)}
        <IsoBox x={0.3} y={6.95} z={STEPS[1].h} w={0.8} d={1.9} h={0.3} color={dim(shade(p.floor, 0.1))} u={U} ink={INK} />
        <Ball at={[0.7, 7.25, STEPS[1].h + 0.3]} r={14} fill={p.pop} p={p} />
        <Ball at={[0.7, 7.88, STEPS[1].h + 0.3]} r={14} fill="url(#sw-chrome)" p={p} />
        <Ball at={[0.7, 8.51, STEPS[1].h + 0.3]} r={14} fill={p.lamp} p={p} gloss={false} />

        {/* ── Week 6: the render stage, plinth and cap ── */}
        {block(5)}
        <polygon points={poly([[6.3, 0.2, STEPS[5].h], [9.2, 0.2, STEPS[5].h], [9.2, 0.2, STEPS[5].h + 0.01], [6.3, 0.2, STEPS[5].h + 0.01]])} fill={p.ink} />
        {(() => {
          // A curved backdrop sheet, like a photo studio's.
          const [a, b] = [S([6.25, 0.25, STEPS[5].h]), S([9.25, 0.25, STEPS[5].h])];
          const tall = 2.9 * U;
          return (
            <g>
              <path d={`M${n2(a[0])},${n2(a[1])} V${n2(a[1] - tall)} L${n2(b[0])},${n2(b[1] - tall)} V${n2(b[1])} Z`} fill={shade(p.accent, night ? 0.2 : 0.62)} {...INK} strokeLinejoin="round" />
              {[1, 2, 3, 4, 5].map((k) => <path key={k} d={`M${n2(a[0] + ((b[0] - a[0]) * k) / 6)},${n2(a[1] + ((b[1] - a[1]) * k) / 6)} v${-tall}`} stroke="#FFFFFF" strokeWidth={k % 2 ? 9 : 3} opacity={0.35} />)}
              <path d={`M${n2(a[0] - 8)},${n2(a[1] - tall - 4)} L${n2(b[0] + 8)},${n2(b[1] - tall + 5)}`} stroke={p.ink} strokeWidth={11} strokeLinecap="round" />
              <path d={`M${n2(a[0] - 8)},${n2(a[1] - tall - 4)} L${n2(b[0] + 8)},${n2(b[1] - tall + 5)}`} stroke={shade(p.stone, 0.4)} strokeWidth={6.5} strokeLinecap="round" />
            </g>
          );
        })()}
        <IsoCylinder x={7.7} y={1.75} z={STEPS[5].h} r={0.86} h={0.18} color={p.accent} u={U} ink={INK} />
        <IsoCylinder x={7.7} y={1.75} z={STEPS[5].h + 0.18} r={0.66} h={0.32} color={shade(p.stone, 0.3)} u={U} ink={INK} />

        {/* ── Walls below the terraces: shelves, posters, lit windows ── */}
        {/* tall wall, y = 3 */}
        {[3.3, 4.65].map((x, c) => (
          <g key={x}>
            {[0, 1].map((r) => {
              const zb = 0.45 + r * 1.3;
              return (
                <g key={r}>
                  <polygon points={poly([[x, 3, zb], [x + 1.1, 3, zb], [x + 1.1, 3, zb + 1], [x, 3, zb + 1]])} fill={night ? shade(p.lamp, -0.05) : shade(p.stone, -0.62)} {...INK} />
                  <polygon points={poly([[x, 3, zb], [x + 1.1, 3, zb], [x + 1.1, 3, zb + 0.09], [x, 3, zb + 0.09]])} fill={shade(p.stone, 0.4)} {...thin} />
                  {[0, 1, 2, 3].map((k) => {
                    const hh = 0.5 + rand(c * 7 + r * 13 + k * 3) * 0.3;
                    const bx = x + 0.12 + k * 0.22;
                    return <polygon key={k} points={poly([[bx, 3, zb + 0.09], [bx + 0.19, 3, zb + 0.09], [bx + 0.19, 3, zb + 0.09 + hh], [bx, 3, zb + 0.09 + hh]])} fill={[p.accent, p.pop, shade(p.stone, 0.6), shade(p.accent, 0.5), p.lamp][(k + c * 2 + r) % 5]} {...thin} />;
                  })}
                </g>
              );
            })}
          </g>
        ))}
        {/* poster */}
        <g transform={plane('left', [6.35, 3.01, 3.62])}>
          <rect x={4} y={5} width={131} height={136} rx={4} fill={p.ink} opacity={0.3} />
          <rect width={131} height={136} rx={4} fill={p.accent} {...INK} />
          <circle cx={65} cy={54} r={38} fill="#FFFFFF" opacity={0.22} />
          <g transform="translate(65 92) scale(1.12)"><path d={blob(33, 0.3, 5, -36, 0.12)} fill="url(#sw-chrome)" stroke={p.ink} strokeWidth={1.6} /></g>
          <text x={65} y={124} textAnchor="middle" fontSize={Math.min(26, 118 / (p.poster.length * (wide ? 0.82 : 0.57)))} fill="#FFFFFF" style={{ ...face }}>{p.poster}</text>
        </g>
        {/* end wall, x = 9.5: a door out and its lamp */}
        <polygon points={poly([[9.5, 0.9, 0], [9.5, 2.1, 0], [9.5, 2.1, 2], [9.5, 0.9, 2]])} fill={shade(p.accent, -0.1)} {...INK} />
        <polygon points={poly([[9.5, 1.08, 1.05], [9.5, 1.92, 1.05], [9.5, 1.92, 1.8], [9.5, 1.08, 1.8]])} fill={p.lamp} {...thin}><Flicker dur={5} seed={4} low={0.8} /></polygon>
        <polygon points={poly([[9.5, 0.7, 2.2], [9.5, 2.3, 2.2], [10.1, 2.3, 2], [10.1, 0.7, 2]])} fill={p.pop} {...INK} />
        {[0.7, 1.75].map((y) => <polygon key={y} points={poly([[9.5, y, 2.9], [9.5, y + 0.75, 2.9], [9.5, y + 0.75, 3.8], [9.5, y, 3.8]])} fill={p.lamp} {...INK}><Flicker dur={10} seed={y * 9} low={0.7} /></polygon>)}
        {/* left walls, x = 3: round windows */}
        {[[4.5, 1.15], [7.5, 0.75]].map(([y, z], i) => (
          <g key={y} transform={plane('right', [3.01, y, z])}>
            <circle r={i ? 17 : 27} fill={p.lamp} stroke={p.ink} strokeWidth={6} />
            <circle r={i ? 17 : 27} fill={p.lamp} stroke={p.pop} strokeWidth={3}><Flicker dur={5} seed={i * 5 + 2} low={0.75} /></circle>
            <path d={i ? 'M-17,0 H17 M0,-17 V17' : 'M-27,0 H27 M0,-27 V27'} stroke={p.ink} strokeWidth={2.4} />
          </g>
        ))}

        {/* ── Week 1: the primitives everyone starts with ── */}
        {block(0)}
        <IsoCylinder x={0.62} y={10.05} z={STEPS[0].h} r={0.3} h={0.02} color={p.grey} u={U} ink={INK} cone={{ h: 1.05, color: p.grey }} />
        <IsoCylinder x={0.66} y={10.85} z={STEPS[0].h} r={0.27} h={0.65} color={p.grey} u={U} ink={INK} />
        <Ball at={[0.72, 11.55, STEPS[0].h]} r={17} fill={shade(p.grey, 0.15)} p={p} gloss={false} />

        {/* ── Courtyard: the course monitor counts along ── */}
        <polygon points={poly([[mon.x + 0.2, mon.y + 0.4, 0.02], [mon.x + mon.w + 0.5, mon.y + 0.4, 0.02], [mon.x + mon.w + 0.5, mon.y + 2, 0.02], [mon.x + 0.2, mon.y + 2, 0.02]])} fill={p.ink} opacity={0.4} filter="url(#sw-blur)" />
        <IsoBox x={mon.x + 0.7} y={mon.y + 0.1} w={mon.w - 1.4} d={mon.d - 0.2} h={0.42} color={shade(p.stone, -0.2)} u={U} ink={INK} />
        <IsoBox x={mon.x} y={mon.y} z={mon.z} w={mon.w} d={mon.d} h={mon.h} color={shade(p.stone, 0.2)} u={U} ink={INK} />
        {[0, 1, 2, 3].map((k) => <polyline key={k} points={poly([[mon.x + mon.w, mon.y + 0.3, mon.z + 1.9 - k * 0.2], [mon.x + mon.w, mon.y + 1, mon.z + 1.9 - k * 0.2]])} stroke={p.ink} strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.6} />)}
        <g transform={plane('left', [mon.x, mon.y + mon.d + 0.005, mon.z + mon.h])}>
          <rect x={9} y={9} width={134} height={82} rx={11} fill="url(#sw-screen)" stroke={p.ink} strokeWidth={2.4} />
          <path d="M16,22 Q17,15 26,15 H92 L58,40 Q28,36 16,48 Z" fill="#FFFFFF" opacity={0.16} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i} opacity={i ? 0 : 1} fill="#FFFFFF" style={{ ...face }}>
              {i === 5 ? <Only from={LAND[5]} to={BURST} /> : <Only from={LAND[i]} to={LAND[i + 1]} />}
              <text x={22} y={62} fontSize={Math.min(27, 74 / (p.counter.length * (wide ? 0.82 : 0.58)))}>{p.counter}</text>
              <text x={132} y={67} fontSize={wide ? 46 : 60} textAnchor="end">{i + 1}</text>
            </g>
          ))}
          <text x={76} y={62} fontSize={Math.min(42, 112 / (p.finish.length * (wide ? 0.82 : 0.58)))} textAnchor="middle" fill="#FFFFFF" opacity={0} style={{ ...face }}>
            {p.finish}
            <Only from={BURST} to={BACK} />
          </text>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i}>
              <rect x={20 + i * 19} y={76} width={15} height={6} rx={3} fill="#FFFFFF" opacity={0.3} />
              <rect x={20 + i * 19} y={76} width={15} height={6} rx={3} fill={p.pop} opacity={i ? 0 : 1}>{i > 0 && <Only from={LAND[i]} to={BACK} />}</rect>
            </g>
          ))}
          <circle cx={132} cy={100} r={3.4} fill={p.pop}><animate attributeName="opacity" values="1;0.25;1" dur="2s" repeatCount="indefinite" /></circle>
          <path d="M14,100 H48" stroke={p.ink} strokeWidth={3} strokeLinecap="round" opacity={0.5} />
        </g>

        {/* keyboard, with keys being pressed */}
        <IsoBox x={5.5} y={9.5} w={3.5} d={1.25} h={0.2} color={shade(p.stone, 0.2)} u={U} ink={INK} />
        {Array.from({ length: 24 }, (_, i) => {
          const kx = 5.66 + (i % 8) * 0.4;
          const ky = 9.64 + Math.floor(i / 8) * 0.34;
          return (
            <polygon key={i} points={poly([[kx, ky, 0.26], [kx + 0.32, ky, 0.26], [kx + 0.32, ky + 0.26, 0.26], [kx, ky + 0.26, 0.26]])} fill={i === 23 ? p.pop : i % 9 === 0 ? p.accent : shade(p.stone, 0.55)} {...thin}>
              {i % 5 === 2 && <animateTransform attributeName="transform" type="translate" values="0 0;0 3;0 0;0 0" keyTimes="0;0.08;0.16;1" dur={i % 2 ? '1s' : '2s'} begin={`-${n2(rand(i * 3) * 2)}s`} repeatCount="indefinite" />}
            </polygon>
          );
        })}
        {/* a mug, still hot */}
        <IsoCylinder x={9.7} y={8.6} r={0.3} h={0.62} color={p.pop} u={U} ink={INK} />
        {(() => {
          const [x, y] = S([9.7, 8.6, 0.62]);
          return (
            <g>
              <ellipse cx={x} cy={y} rx={12} ry={7} fill={shade(p.ink, 0.12)} />
              <path d={`M${x + 16},${y + 7} q15,0 12,11 q-3,8 -14,5`} fill="none" stroke={p.ink} strokeWidth={6.5} />
              <path d={`M${x + 16},${y + 7} q15,0 12,11 q-3,8 -14,5`} fill="none" stroke={p.pop} strokeWidth={3} />
              {[0, 1].map((k) => (
                <path key={k} d={`M${x - 5 + k * 9},${y - 6} q-6,-9 0,-17 q6,-8 0,-17`} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0}>
                  <animate attributeName="opacity" values="0;0.85;0" dur="2.5s" begin={`-${k * 1.2}s`} repeatCount="indefinite" />
                  <animateTransform attributeName="transform" type="translate" values="0 6;0 -14" dur="2.5s" begin={`-${k * 1.2}s`} repeatCount="indefinite" />
                </path>
              ))}
            </g>
          );
        })()}
        {/* a giant pencil and the marked-up homework it just ticked */}
        <polygon points={poly([[4.9, 11.95, 0.01], [9.6, 11.95, 0.01], [9.7, 12.35, 0.01], [5, 12.35, 0.01]])} fill={p.ink} opacity={0.3} filter="url(#sw-blur)" />
        <polygon points={poly([[7.4, 11, 0.03], [9.9, 11, 0.03], [9.9, 12.3, 0.03], [7.4, 12.3, 0.03]])} fill={shade(p.stone, 0.7)} {...INK} />
        <g transform={plane('floor', [7.4, 11, 0.03])} fill="none" stroke={p.ink} strokeWidth={3} strokeLinecap="round">
          <path d="M12,13 H62 M12,24 H48" opacity={0.5} />
          <path d="M80,20 l8,10 l16,-20" stroke={p.pop} strokeWidth={6} strokeLinejoin="round" pathLength={1} strokeDasharray="1 2">
            <animate attributeName="stroke-dashoffset" values="1;0;0;1" keyTimes="0;0.1;0.95;1" dur="5s" begin="-2s" repeatCount="indefinite" />
          </path>
        </g>
        <IsoBox x={4.5} y={11.75} w={0.35} d={0.36} h={0.36} color={p.pop} u={U} ink={INK} />
        <IsoBox x={4.85} y={11.75} w={0.25} d={0.36} h={0.36} color={shade(p.floor, 0.4)} u={U} ink={INK} />
        <IsoBox x={5.1} y={11.75} w={2.5} d={0.36} h={0.36} color={p.accent} u={U} ink={INK} />
        <Face u={U} ink={INK} fill={shade(p.lamp, -0.1)} p={[[7.6, 12.11, 0], [7.6, 12.11, 0.36], [8.3, 11.93, 0.12]]} />
        <Face u={U} ink={INK} fill={shade(p.lamp, 0.35)} p={[[7.6, 11.75, 0.36], [7.6, 12.11, 0.36], [8.3, 11.93, 0.12]]} />
        <Face u={U} ink={INK} fill={p.ink} p={[[8.1, 11.98, 0.07], [8.1, 11.92, 0.2], [8.3, 11.93, 0.12]]} />
        {/* the next class, waiting: small grey cubes, one of them impatient */}
        {[[4, 9.3, 0], [3.9, 10.7, 1], [3.75, 12, 2]].map(([x, y, k]) => {
          const [a, b] = S([x, y, 0]);
          return (
            <g key={k}>
              <ellipse cx={a + 6} cy={b + 3} rx={24} ry={11} fill={p.ink} opacity={0.28} />
              <g>
                <animateTransform attributeName="transform" type="translate" values="0 0;0 -13;0 0;0 -5;0 0;0 0" keyTimes="0;0.1;0.2;0.26;0.32;1" dur={k === 1 ? '2.5s' : '5s'} begin={`-${k * 1.3}s`} repeatCount="indefinite" />
                <g transform={`translate(${n2(a)} ${n2(b)})`}><Cube p={p} s={0.56} soft={1} /></g>
              </g>
            </g>
          );
        })}

        {/* ── The climb ── */}
        <g>
          <animateTransform attributeName="transform" type="translate" {...kv(pathKeys())} />
          <ellipse cx={3} cy={3} rx={27} ry={12} fill={p.ink} opacity={0.25} />
          <g>
            <animateTransform attributeName="transform" type="scale" {...kv(squashKeys())} />
            <Traveller p={p} />
          </g>
        </g>

        {/* the cap waits above the plinth, then drops on the finished star */}
        <g transform={`translate(${n2(star[0] + 5)} ${n2(star[1] - 142)})`}>
          <animateTransform attributeName="transform" type="translate" {...kv([[0, `${n2(star[0] + 5)} ${n2(star[1] - 142)}`], [0.12, `${n2(star[0] + 5)} ${n2(star[1] - 149)}`], [0.25, `${n2(star[0] + 5)} ${n2(star[1] - 142)}`], [0.37, `${n2(star[0] + 5)} ${n2(star[1] - 149)}`], [0.5, `${n2(star[0] + 5)} ${n2(star[1] - 156)}`], [BURST, `${n2(star[0] + 5)} ${n2(star[1] - 98)}`], [BURST + 0.012, `${n2(star[0] + 5)} ${n2(star[1] - 108)}`], [BURST + 0.024, `${n2(star[0] + 5)} ${n2(star[1] - 102)}`], [LEAVE - 0.02, `${n2(star[0] + 5)} ${n2(star[1] - 102)}`], [LEAVE + 0.03, `${n2(star[0] + 5)} ${n2(star[1] - 152)}`], [1, `${n2(star[0] + 5)} ${n2(star[1] - 142)}`]])} />
          <Cap p={p} />
        </g>

        {/* ── The moment: render flash, shock ring, confetti ── */}
        <g transform={`translate(${n2(star[0])} ${n2(star[1] - 54)})`}>
          <circle r={210} fill="url(#sw-flash)" opacity={0}>
            <animate attributeName="opacity" {...kv([[0, '0'], [BURST - 0.004, '0'], [BURST + 0.004, '0.95'], [BURST + 0.05, '0'], [1, '0']])} />
          </circle>
          <circle r={70} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={0}>
            <animate attributeName="r" {...kv([[0, '70'], [BURST, '70'], [BURST + 0.08, '290'], [1, '290']])} />
            <animate attributeName="opacity" {...kv([[0, '0'], [BURST, '0'], [BURST + 0.003, '1'], [BURST + 0.08, '0'], [1, '0']])} />
          </circle>
          {confetti.map((c, i) => {
            const t = BURST + c.late;
            const y = (k: number) => c.top * (1 - (1 - k) ** 3) + (c.fall - c.top) * Math.max(0, k - 0.25) ** 1.5 * 1.54;
            const x = (k: number) => c.x * (1 - (1 - k) ** 2.4);
            const samples = Array.from({ length: 9 }, (_, k) => k / 8);
            return (
              <g key={i} opacity={0}>
                <animate attributeName="opacity" {...kv([[0, '0'], [t, '0'], [t + 0.004, '1'], [t + 0.24, '1'], [t + 0.3, '0'], [1, '0']])} />
                <animateTransform attributeName="transform" type="translate" {...kv([[0, '0 0'], ...samples.map((k): Key => [t + k ** 1.8 * 0.3, `${n2(x(k))} ${n2(y(k))}`]), [1, `${n2(x(1))} ${n2(y(1))}`]])} />
                <g>
                  <animateTransform attributeName="transform" type="rotate" values={`0;${i % 2 ? 360 : -360}`} dur={i % 3 ? '2s' : '1s'} repeatCount="indefinite" />
                  {c.round ? <circle r={6} fill={c.c} stroke={p.ink} strokeWidth={1.3} /> : <rect x={-7} y={-4} width={14} height={8} rx={1.5} fill={c.c} stroke={p.ink} strokeWidth={1.3} />}
                </g>
              </g>
            );
          })}
          {/* glints that linger on the chrome */}
          {[[-44, -26, 0.58], [48, 6, 0.66], [-22, 34, 0.74], [40, -40, 0.82]].map(([x, y, t], i) => (
            <path key={i} d="M0,-17 Q2,-2 17,0 Q2,2 0,17 Q-2,2 -17,0 Q-2,-2 0,-17 Z" fill="#FFFFFF" stroke={p.ink} strokeWidth={1.2} transform={`translate(${x} ${y})`} opacity={0}>
              <animate attributeName="opacity" {...kv([[0, '0'], [t - 0.03, '0'], [t, '1'], [t + 0.04, '0'], [1, '0']])} />
            </path>
          ))}
        </g>
      </g>
    </svg>
  );
}
