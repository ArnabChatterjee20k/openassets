import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text, toggle } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { IsoBox, IsoCylinder, IsoWindow, iso, pts, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Museum of Chores',
  description:
    'Landing-page hero: one glowing model core wired to five plinths in a dark gallery, each with a robot arm doing a different chore (changing a bulb, watering a fern, folding a towel, pouring tea, dusting). Loops seamlessly.',
  tags: ['hero', 'isometric', 'robot arms', 'gallery', 'network', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  figure: text('Wall figure').default('214'),
  caption: text('Wall caption').default('jobs, one model'),
  room: color('Room').default('#0D1B1E'),
  wall: color('Walls').default('#24504D'),
  floor: color('Floor').default('#2C5A56'),
  plinth: color('Plinths').default('#D9DCCB'),
  hand: color('Arms').default('#F1F3E4'),
  joint: color('Joints').default('#3FA7A0'),
  glow: color('Signal').default('#D4FF3A'),
  pop: color('Accent').default('#FF5A36'),
  spots: toggle('Spotlights').default(true),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  daylight: { room: '#DDE7DF', wall: '#F4F1E4', floor: '#C9D3C4', plinth: '#FFFFFF', hand: '#FFFDF5', joint: '#2C7873', glow: '#FFB800', pop: '#E4572E', spots: false },
  dusk: { room: '#2B1B2E', wall: '#7A4059', floor: '#5A3350', plinth: '#FFE0C7', hand: '#FFF0E2', joint: '#E5487A', glow: '#FFD27F', pop: '#FF8E5E' },
  lilac: { room: '#231942', wall: '#5B4A9E', floor: '#46377F', plinth: '#E9E3F5', hand: '#F6F2FF', joint: '#8A78FF', glow: '#F49CBB', pop: '#2EC4B6' },
  terracotta: { room: '#3B1F14', wall: '#B4603F', floor: '#8C4A33', plinth: '#F6E3CB', hand: '#FFF5E6', joint: '#4F6D58', glow: '#FFD36B', pop: '#C8553D' },
  'care-home': { figure: '61', caption: 'jobs by lunch', room: '#06303F', wall: '#1B7FA6', floor: '#14607F', plinth: '#E6FFFA', hand: '#FFFFF8', joint: '#1B7FA6', glow: '#2EF2C4', pop: '#FF7A59' },
};

type P = z.infer<typeof schema>;

const U = 42;
const OX = 600;
const OY = 276;
const N = 12; // floor size
const WH = 5; // wall height
const C30 = Math.cos(Math.PI / 6);
const INK = 'rgba(6,14,16,0.62)';
const ink = { stroke: INK, strokeWidth: 1.3 };
const S = (q: P3) => iso(q, U);
const poly = (qs: P3[]) => pts(qs, U);
const loop = { dur: `${scene.loop}s`, repeatCount: 'indefinite' } as const;

/** Smooth keyframes over the loop: keyTimes plus one ease per segment. */
const timing = (times: number[]) => ({ ...loop, keyTimes: times.join(';'), calcMode: 'spline' as const, keySplines: times.slice(1).map(() => '0.45 0 0.3 1').join(';') });

/**
 * A desk arm standing at screen point (x, y). Angles are absolute degrees, 0 = up,
 * clockwise. The held thing is drawn upright with its grip at the origin.
 */
function Arm({ x, y, a, b, w, times, held, over = true, p, led = 0 }: { x: number; y: number; a: number[]; b: number[]; w: number[]; times: number[]; held?: ReactNode; over?: boolean; p: P; led?: number }) {
  const L1 = 64, L2 = 56, LH = 15;
  const spin = (v: number[]) => <animateTransform attributeName="transform" type="rotate" values={v.join(';')} {...timing(times)} />;
  const rel = (u: number[], v: number[]) => u.map((n, i) => n - v[i]);
  const ba = rel(b, a), wb = rel(w, b);
  const link = (len: number, t: number) => (
    <g strokeLinecap="round">
      <line x1={0} y1={0} x2={0} y2={-len} stroke="#0A1719" strokeWidth={t + 3} />
      <line x1={0} y1={0} x2={0} y2={-len} stroke={shade(p.hand, -0.24)} strokeWidth={t} />
      <line x1={-t * 0.16} y1={0} x2={-t * 0.16} y2={-len} stroke={p.hand} strokeWidth={t * 0.6} />
    </g>
  );
  const joint = (r: number) => (
    <g>
      <circle r={r} fill={p.joint} stroke="#0A1719" strokeWidth={1.5} />
      <circle r={r * 0.36} fill="#0A1719" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* turret */}
      <ellipse cx={0} cy={2} rx={21} ry={11} fill={shade(p.joint, -0.4)} stroke={INK} strokeWidth={1.3} />
      <path d="M-15 0 L-11 -22 H11 L15 0 A15 7.5 0 0 1 -15 0Z" fill={shade(p.hand, -0.16)} stroke={INK} strokeWidth={1.3} />
      <path d="M-15 0 L-11 -22 H-2 L-3 7 A15 7.5 0 0 1 -15 0Z" fill={p.hand} />
      <circle cx={6} cy={-7} r={2.8} fill={p.glow}>
        <animate attributeName="opacity" values="1;0.25;1" dur="1.5s" begin={`-${led}s`} repeatCount="indefinite" />
      </circle>
      <g transform="translate(0 -26)">
        <g transform={`rotate(${a[0]})`}>
          {spin(a)}
          {link(L1, 15)}
          <g transform={`translate(0 ${-L1})`}>
            <g transform={`rotate(${ba[0]})`}>
              {spin(ba)}
              {link(L2, 12)}
              <g transform={`translate(0 ${-L2})`}>
                <g transform={`rotate(${wb[0]})`}>
                  {spin(wb)}
                  {held && <g transform={`translate(0 ${-LH - 8}) rotate(${over ? 180 : 0})`}>{held}</g>}
                  {/* gripper */}
                  <path d={`M-10 -2 H10 L12 -${LH - 4} L9 -${LH + 10} L4 -${LH + 9} L6 -${LH - 2} H-6 L-4 -${LH + 9} L-9 -${LH + 10} L-12 -${LH - 4}Z`} fill={p.hand} stroke="#0A1719" strokeWidth={1.5} strokeLinejoin="round" />
                  {joint(7.5)}
                </g>
              </g>
              {joint(9)}
            </g>
          </g>
          {joint(10.5)}
        </g>
      </g>
    </g>
  );
}

/** Shoulder and elbow angles that put the wrist at (x, y), for an arm standing at (ax, ay). */
function reach(ax: number, ay: number, wrists: [number, number][]) {
  const deg = 180 / Math.PI;
  const a: number[] = [], b: number[] = [];
  for (const [x, y] of wrists) {
    const dx = x - ax, dy = y - (ay - 26);
    const d = Math.hypot(dx, dy);
    const s = Math.atan2(dx, -dy) + Math.acos((64 * 64 + d * d - 56 * 56) / (2 * 64 * d));
    a.push(Math.round(s * deg * 10) / 10);
    b.push(Math.round(Math.atan2(dx - 64 * Math.sin(s), -(dy + 64 * Math.cos(s))) * deg * 10) / 10);
  }
  return { a, b };
}

const PH = 1.05; // plinth height
const top = (x: number, y: number) => S([x, y, PH + 0.1]);

/** Plinth with a shadow gap, top slab and a small gallery label on its front. */
function Plinth({ x, y, p, r = 1.05 }: { x: number; y: number; p: P; r?: number }) {
  return (
    <g>
      <polygon points={poly([[x - r, y + r, 0.01], [x + r, y + r, 0.01], [x + r + 0.5, y + r + 0.75, 0.01], [x - r + 0.5, y + r + 0.75, 0.01]])} fill="#000" opacity={0.3} filter="url(#mc-soft)" />
      <IsoBox x={x - r + 0.08} y={y - r + 0.08} w={2 * r - 0.16} d={2 * r - 0.16} h={0.12} color="#14201F" u={U} ink={ink} top={false} />
      <IsoBox x={x - r} y={y - r} z={0.1} w={2 * r} d={2 * r} h={PH - 0.1} color={p.plinth} u={U} ink={ink} />
      <IsoBox x={x - r - 0.06} y={y - r - 0.06} z={PH} w={2 * r + 0.12} d={2 * r + 0.12} h={0.1} color={shade(p.plinth, 0.2)} u={U} ink={ink} />
      <IsoWindow face="left" plane={y + r + 0.01} a={x - 0.85} z={0.5} w={0.62} h={0.34} fill={shade(p.plinth, 0.6)} u={U} ink={{ stroke: INK, strokeWidth: 0.9 }} />
      <polyline points={poly([[x - 0.76, y + r + 0.02, 0.72], [x - 0.34, y + r + 0.02, 0.72]])} stroke="#23312F" strokeWidth={2.2} fill="none" />
      <polyline points={poly([[x - 0.76, y + r + 0.02, 0.6], [x - 0.46, y + r + 0.02, 0.6]])} stroke={p.pop} strokeWidth={1.8} fill="none" />
    </g>
  );
}

function Spot({ x, y, p, h = 250, k = 1 }: { x: number; y: number; p: P; h?: number; k?: number }) {
  if (!p.spots) return null;
  const [cx, cy] = top(x, y);
  return (
    <g style={{ mixBlendMode: 'screen' }}>
      <polygon points={`${cx - 12},${cy - h} ${cx + 12},${cy - h} ${cx + 82},${cy + 6} ${cx - 82},${cy + 6}`} fill="url(#mc-beam)" opacity={k} filter="url(#mc-tiny)">
        <animate attributeName="opacity" values={`${k};${k * 0.78};${k}`} dur="3s" begin={`-${(x % 3).toFixed(2)}s`} repeatCount="indefinite" />
      </polygon>
      <ellipse cx={cx} cy={cy + 2} rx={74} ry={37} fill={p.glow} opacity={0.15 * k} filter="url(#mc-tiny)" />
    </g>
  );
}

/** Floor cable from the core to a plinth, with signal packets running out along it. */
function Cable({ path, p, i }: { path: P3[]; p: P; i: number }) {
  const d = 'M' + path.map((q) => S(q).map((n) => n.toFixed(1)).join(',')).join(' L');
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      <path d={d} stroke="#000" strokeOpacity={0.35} strokeWidth={9} transform="translate(2 4)" />
      <path d={d} stroke={shade(p.room, -0.3)} strokeWidth={7} />
      <path d={d} stroke={p.glow} strokeWidth={2} opacity={0.55} />
      {[0, 1].map((k) => (
        <ellipse key={k} rx={8} ry={5} fill={p.glow} filter="url(#mc-glow)">
          <animateMotion path={d} dur="2s" begin={`-${(i * 0.37 + k).toFixed(2)}s`} repeatCount="indefinite" />
        </ellipse>
      ))}
    </g>
  );
}

/** Framed print on the left wall (plane x = 0). */
function Print({ y, z, w, h, p, kind }: { y: number; z: number; w: number; h: number; p: P; kind: number }) {
  const at = (v: number, q: number) => S([0.03, y + v * w, z + q * h]);
  const [cx, cy] = at(0.5, 0.5);
  const bg = [p.glow, p.pop, p.joint][kind];
  const on = kind === 0 ? p.room : p.hand;
  return (
    <g>
      <IsoWindow face="right" plane={0.01} a={y - 0.1} z={z - 0.1} w={w + 0.2} h={h + 0.2} fill={shade(p.wall, -0.5)} u={U} ink={ink} />
      <IsoWindow face="right" plane={0.02} a={y} z={z} w={w} h={h} fill={bg} u={U} ink={{ strokeWidth: 0 }} />
      <g transform={`translate(${cx} ${cy}) matrix(${C30},-0.5,0,1,0,0)`} stroke={on} fill="none" strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round">
        <path d="M0 -38 V-24 M-9 -24 H9 M-9 -24 L-19 -6 L-9 10 M9 -24 L19 -6 L9 10" />
        {kind === 0 && <ellipse cx={0} cy={14} rx={9} ry={11} fill={on} stroke="none" />}
        {kind === 1 && <path d="M0 4 V16" />}
        {kind === 1 && <ellipse cx={0} cy={23} rx={7} ry={9} fill={on} stroke="none" />}
        {kind === 2 && <path d="M-9 8 H9 L6 24 H-6Z" fill={on} stroke="none" />}
      </g>
    </g>
  );
}

function Stanchion({ x, y, p }: { x: number; y: number; p: P }) {
  const [hx, hy] = S([x, y, 1.02]);
  return (
    <g>
      <IsoCylinder x={x} y={y} r={0.17} h={0.06} color={shade(p.joint, -0.3)} u={U} ink={ink} />
      <IsoCylinder x={x} y={y} r={0.045} h={0.95} color={p.plinth} u={U} ink={ink} />
      <circle cx={hx} cy={hy} r={4.5} fill={p.pop} stroke={INK} strokeWidth={1.2} />
    </g>
  );
}
function Rope({ from, to, p }: { from: [number, number]; to: [number, number]; p: P }) {
  const [x1, y1] = S([from[0], from[1], 0.92]);
  const [x2, y2] = S([to[0], to[1], 0.92]);
  return <path d={`M${x1},${y1} Q${(x1 + x2) / 2},${(y1 + y2) / 2 + 24} ${x2},${y2}`} stroke={p.pop} strokeWidth={4} fill="none" strokeLinecap="round" />;
}

export default function MuseumOfChores(p: P) {
  const bulb: [number, number] = [2.3, 2.3];
  const fern: [number, number] = [9.1, 2.5];
  const towel: [number, number] = [2.5, 9.1];
  const tea: [number, number] = [10.1, 6.7];
  const dust: [number, number] = [6.7, 10.1];
  const [bx, by] = top(...bulb);
  const [fx, fy] = top(...fern);
  const [tx, ty] = top(...towel);
  const [cx, cy] = top(...tea);
  const [dx, dy] = top(...dust);
  const [kx, ky] = S([6, 6, 1.1]);
  const figure = S([3.9, 0.02, 3.05]);
  const capAt = S([3.95, 0.02, 2.42]);
  const day = !p.spots;

  // Towel: a flap hinged along x = towel centre, swinging from right, through upright, to folded.
  const Z = PH + 0.13;
  const flap = (deg: number, lift = 0) => {
    const a = (deg * Math.PI) / 180;
    const ex = towel[0] + Math.cos(a) * 0.84, ez = Z + 0.03 + Math.sin(a) * 0.84 + lift;
    return poly([[towel[0], towel[1] - 0.72, Z + 0.03], [ex, towel[1] - 0.72, ez], [ex, towel[1] + 0.72, ez], [towel[0], towel[1] + 0.72, Z + 0.03]]);
  };
  const flapTimes = '0;0.12;0.22;0.32;0.42;0.72;0.82;0.9;1';
  const flapValues = [flap(178), flap(178), flap(130), flap(60), flap(4), flap(4), flap(60), flap(130), flap(178)].join(';');

  // The bulb is lit at t = 0, goes out, is given two turns, and pops back on at 62% of the loop.
  const lit = { values: '1;1;0;0;1;0.4;1;1', keyTimes: '0;0.34;0.36;0.6;0.62;0.64;0.67;1', ...loop };

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <radialGradient id="mc-room" cx="0.5" cy="0.52" r="0.75">
          <stop offset="0" stopColor={shade(p.room, day ? 0.35 : 0.14)} />
          <stop offset="1" stopColor={shade(p.room, day ? -0.05 : -0.35)} />
        </radialGradient>
        <linearGradient id="mc-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(p.glow, 0.5)} stopOpacity="0" />
          <stop offset="0.3" stopColor={shade(p.glow, 0.4)} stopOpacity="0.34" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0.07" />
        </linearGradient>
        <linearGradient id="mc-wl" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(p.wall, 0.04)} />
          <stop offset="1" stopColor={shade(p.wall, -0.3)} />
        </linearGradient>
        <linearGradient id="mc-wr" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={shade(p.wall, 0.14)} />
          <stop offset="1" stopColor={shade(p.wall, -0.12)} />
        </linearGradient>
        <radialGradient id="mc-halo">
          <stop offset="0" stopColor={p.glow} stopOpacity="0.75" />
          <stop offset="0.4" stopColor={p.glow} stopOpacity="0.22" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="mc-core" cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor={shade(p.glow, 0.85)} />
          <stop offset="0.55" stopColor={p.glow} />
          <stop offset="1" stopColor={shade(p.glow, -0.25)} />
        </radialGradient>
        <filter id="mc-soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="8" /></filter>
        <filter id="mc-tiny" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.5" /></filter>
        <filter id="mc-glow" x="-150%" y="-150%" width="400%" height="400%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      <rect width="1200" height="900" fill="url(#mc-room)" />

      <g transform={`translate(${OX} ${OY}) scale(1.1)`}>
        <polygon points={poly([[0.6, 0.6, -1.2], [N + 0.3, 0.3, -1.2], [N + 0.2, N + 0.2, -1.2], [0.3, N + 0.3, -1.2]])} fill="#000" opacity={day ? 0.22 : 0.5} filter="url(#mc-soft)" />
        {/* ── Shell: slab, floor, walls ── */}
        <IsoBox x={0} y={0} z={-0.55} w={N} d={N} h={0.55} color={shade(p.floor, -0.25)} u={U} ink={ink} top={false} />
        <polygon points={poly([[0, 0, 0], [N, 0, 0], [N, N, 0], [0, N, 0]])} fill={p.floor} stroke={INK} strokeWidth={1.3} />
        {/* parquet */}
        <g stroke={shade(p.floor, -0.22)} strokeWidth={1} opacity={0.7}>
          {Array.from({ length: 23 }, (_, i) => (
            <polyline key={i} points={poly([[(i + 1) / 2, 0, 0], [(i + 1) / 2, N, 0]])} />
          ))}
          {Array.from({ length: 24 }, (_, i) => [0, 1, 2, 3].map((j) => {
            const o = ((i * 7) % 5) * 0.55 + j * 3;
            return <polyline key={`${i}-${j}`} points={poly([[i / 2, o, 0], [(i + 1) / 2, o, 0]])} />;
          }))}
        </g>
        <polygon points={poly([[0, 0, 0], [0, N, 0], [0, N, WH], [0, 0, WH]])} fill="url(#mc-wl)" stroke={INK} strokeWidth={1.3} />
        <polygon points={poly([[0, 0, 0], [N, 0, 0], [N, 0, WH], [0, 0, WH]])} fill="url(#mc-wr)" stroke={INK} strokeWidth={1.3} />
        {/* wall tops and ends give the cut-away some thickness */}
        <polygon points={poly([[-0.3, -0.3, WH], [N, -0.3, WH], [N, 0, WH], [0, 0, WH], [0, N, WH], [-0.3, N, WH]])} fill={shade(p.wall, 0.4)} stroke={INK} strokeWidth={1.3} />
        <polygon points={poly([[0, N, -0.55], [-0.3, N, -0.55], [-0.3, N, WH], [0, N, WH]])} fill={shade(p.wall, -0.45)} stroke={INK} strokeWidth={1.3} />
        <polygon points={poly([[N, 0, -0.55], [N, -0.3, -0.55], [N, -0.3, WH], [N, 0, WH]])} fill={shade(p.wall, -0.25)} stroke={INK} strokeWidth={1.3} />
        {/* skirting and picture rail */}
        <polygon points={poly([[0, 0, 0], [0, N, 0], [0, N, 0.28], [0, 0, 0.28]])} fill={shade(p.wall, -0.45)} />
        <polygon points={poly([[0, 0, 0], [N, 0, 0], [N, 0, 0.28], [0, 0, 0.28]])} fill={shade(p.wall, -0.35)} />
        <polyline points={poly([[0, N, 4.55], [0, 0, 4.55], [N, 0, 4.55]])} stroke={shade(p.wall, -0.4)} strokeWidth={3} fill="none" />

        {/* ── Wall text and prints ── */}
        <g transform={`translate(${figure[0]} ${figure[1]}) matrix(${C30},0.5,0,1,0,0)`}>
          <text fontFamily={FONTS.gloock} fontSize={p.figure.length > 3 ? 66 : 84} letterSpacing="-2.5" fill={day ? shade(p.joint, -0.35) : p.hand}>{p.figure}</text>
        </g>
        <g transform={`translate(${capAt[0]} ${capAt[1]}) matrix(${C30},0.5,0,1,0,0)`}>
          <text fontFamily={FONTS.syne} fontWeight={700} fontSize="22" fill={day ? shade(p.joint, -0.35) : p.glow}>{p.caption}</text>
        </g>
        <Print y={9.2} z={2} w={1.7} h={2.1} p={p} kind={2} />
        <Print y={6.5} z={2} w={1.7} h={2.1} p={p} kind={0} />
        <Print y={3.8} z={2} w={1.7} h={2.1} p={p} kind={1} />

        {/* ── Cables, all from one core ── */}
        <Cable i={0} p={p} path={[[6, 6, 0], [4.2, 6, 0], [4.2, 2.6, 0], [3.3, 2.6, 0]]} />
        <Cable i={1} p={p} path={[[6, 6, 0], [6, 4.2, 0], [9.1, 4.2, 0], [9.1, 3.5, 0]]} />
        <Cable i={2} p={p} path={[[6, 6, 0], [4.9, 7.3, 0], [4.9, 9.1, 0], [3.5, 9.1, 0]]} />
        <Cable i={3} p={p} path={[[6, 6, 0], [8, 6, 0], [8.4, 6.7, 0], [9.2, 6.7, 0]]} />
        <Cable i={4} p={p} path={[[6, 6, 0], [6, 8, 0], [6.7, 8.4, 0], [6.7, 9.2, 0]]} />

        {/* ── 1. Change a bulb ── */}
        <Plinth x={bulb[0]} y={bulb[1]} p={p} />
        <g transform={`translate(${bx} ${by})`}>
          <line x1={30} y1={-232} x2={30} y2={-196} stroke="#0A1719" strokeWidth={3} />
          <path d="M-2 -233 H62" stroke={p.plinth} strokeWidth={6} strokeLinecap="round" />
          <circle cx={30} cy={-144} r={88} fill="url(#mc-halo)">
            <animate attributeName="opacity" {...lit} />
          </circle>
          {/* pop ring at the moment it lights */}
          <circle cx={30} cy={-144} r={20} fill="none" stroke={p.glow} strokeWidth={4} opacity={0}>
            <animate attributeName="r" values="20;20;110;110" keyTimes="0;0.62;0.76;1" {...loop} />
            <animate attributeName="opacity" values="0;0;0.95;0;0" keyTimes="0;0.615;0.63;0.76;1" {...loop} />
          </circle>
          <Arm
            x={-6} y={-8} p={p} over={false}
            times={[0, 0.34, 0.4, 0.46, 0.52, 0.58, 0.62, 1]}
            a={[-24, -24, -21, -25, -21, -25, -24, -24]}
            b={[62, 62, 65, 61, 65, 61, 62, 62]}
            w={[4, 4, -9, 13, -9, 13, 4, 4]}
            held={
              <g transform="translate(0 -4)">
                <circle cx={0} cy={-5} r={14} fill={shade(p.glow, day ? 0 : -0.55)} stroke="#0A1719" strokeWidth={1.5} />
                <circle cx={0} cy={-5} r={14} fill={shade(p.glow, 0.45)} stroke="#0A1719" strokeWidth={1.5}>
                  <animate attributeName="opacity" {...lit} />
                </circle>
                <rect x={-6} y={-28} width={12} height={12} rx={2} fill={p.joint} stroke="#0A1719" strokeWidth={1.3} />
              </g>
            }
          />
          <path d="M4 -174 L18 -198 H42 L56 -174 Q30 -164 4 -174Z" fill={p.pop} stroke="#0A1719" strokeWidth={1.5} strokeLinejoin="round" />
          <path d="M4 -174 L18 -198 H26 L20 -170Z" fill={shade(p.pop, 0.3)} />
          {/* spare bulbs in a box */}
          <g transform="translate(34 2)">
            <path d="M-16 -6 L0 2 L16 -6 V-18 L0 -26 L-16 -18Z" fill={p.joint} stroke={INK} strokeWidth={1.3} />
            <path d="M-16 -18 L0 -10 L16 -18 L0 -26Z" fill={shade(p.joint, -0.5)} />
            <circle cx={-3} cy={-19} r={5} fill={shade(p.glow, -0.1)} stroke={INK} />
            <circle cx={6} cy={-18} r={5} fill={shade(p.glow, -0.1)} stroke={INK} />
          </g>
        </g>

        {/* ── 2. Water the fern ── */}
        <Plinth x={fern[0]} y={fern[1]} p={p} />
        <g transform={`translate(${fx} ${fy})`}>
          <g transform="translate(28 0)">
            {[-58, -34, -12, 12, 36, 60].map((a, i) => (
              <g key={a} transform={`translate(0 -22) rotate(${a})`}>
                <g>
                  <animateTransform attributeName="transform" type="rotate" values="-3;4;-3" dur="3s" begin={`-${i * 0.4}s`} repeatCount="indefinite" />
                  <path d="M0 0 C-9 -16 -7 -36 0 -46 C7 -36 9 -16 0 0Z" fill={i % 2 ? '#4FA35A' : '#7CC464'} stroke={INK} strokeWidth={1.2} />
                  <path d="M0 -4 V-38" stroke="#2C6B3C" strokeWidth={1.2} />
                </g>
              </g>
            ))}
            <path d="M-19 -24 H19 L14 4 Q0 10 -14 4Z" fill={p.pop} stroke={INK} strokeWidth={1.3} />
            <path d="M-19 -24 H-6 L-5 7 Q-10 6 -14 4Z" fill={shade(p.pop, 0.25)} />
            <ellipse cx={0} cy={-24} rx={19} ry={6} fill={shade(p.pop, -0.45)} stroke={INK} strokeWidth={1.2} />
          </g>
          <Arm
            x={-30} y={-6} p={p} led={0.5}
            times={[0, 0.3, 0.42, 0.78, 0.9, 1]}
            a={[-8, -8, -4, -4, -8, -8]}
            b={[44, 44, 50, 50, 44, 44]}
            w={[178, 178, 206, 206, 178, 178]}
            held={
              <g stroke="#0A1719" strokeWidth={1.4} strokeLinejoin="round">
                <path d="M-15 0 Q0 -14 15 0" fill="none" stroke={p.joint} strokeWidth={4} />
                <path d="M14 20 L34 4 L38 9 L16 29Z" fill={shade(p.joint, 0.15)} />
                <rect x={-16} y={2} width={32} height={28} rx={3} fill={p.joint} />
                <rect x={-16} y={2} width={11} height={28} rx={3} fill={shade(p.joint, 0.35)} stroke="none" />
              </g>
            }
          />
          <g fill={shade(p.joint, 0.55)}>
            <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.4;0.44;0.77;0.81;1" {...loop} />
            {Array.from({ length: 8 }, (_, i) => (
              <ellipse key={i} cx={27 + (i % 4) * 5} cy={-86} rx={1.9} ry={4}>
                <animate attributeName="cy" values="-88;-40" dur="1s" begin={`-${(i * 0.29).toFixed(2)}s`} repeatCount="indefinite" />
              </ellipse>
            ))}
          </g>
        </g>
        <Spot x={fern[0]} y={fern[1]} p={p} />

        {/* ── 3. Fold a towel ── */}
        <Plinth x={towel[0]} y={towel[1]} p={p} />
        <polygon points={poly([[towel[0] - 0.84, towel[1] - 0.72, Z], [towel[0] + 0.02, towel[1] - 0.72, Z], [towel[0] + 0.02, towel[1] + 0.72, Z], [towel[0] - 0.84, towel[1] + 0.72, Z]])} fill={shade(p.glow, -0.18)} stroke={INK} strokeWidth={1.3} />
        <polyline points={poly([[towel[0] - 0.66, towel[1] - 0.72, Z], [towel[0] - 0.66, towel[1] + 0.72, Z]])} stroke={p.joint} strokeWidth={4} />
        <polygon points={flap(178)} fill={p.glow} stroke={INK} strokeWidth={1.3} strokeLinejoin="round">
          <animate attributeName="points" values={flapValues} keyTimes={flapTimes} {...loop} />
        </polygon>
        <g transform={`translate(${tx} ${ty})`}>
          <Arm
            x={34} y={-14} p={p} led={1}
            times={[0, 0.12, 0.22, 0.32, 0.42, 0.52, 0.64, 0.74, 0.82, 0.9, 1]}
            {...reach(34, -14, [[-34, -45], [-34, -45], [-20, -63], [12, -50], [-6, -95], [-14, -99], [-14, -99], [8, -42], [12, -50], [-20, -63], [-34, -45]])}
            w={[-180, -180, -176, -180, -184, -180, -180, -184, -180, -176, -180]}
          />
        </g>
        <Spot x={towel[0]} y={towel[1]} p={p} />

        {/* ── The core: one model ── */}
        <g>
          <IsoCylinder x={6} y={6} r={1.25} h={0.22} color={shade(p.joint, -0.35)} u={U} ink={ink} />
          <IsoCylinder x={6} y={6} r={0.9} h={0.95} color={shade(p.room, day ? -0.55 : 0.12)} u={U} ink={ink} />
          {[0, 1, 2].map((i) => (
            <ellipse key={i} cx={kx} cy={ky + 6} rx={46} ry={26} fill="none" stroke={p.glow} strokeWidth={2.4}>
              <animate attributeName="rx" values="46;150" dur="3s" begin={`-${i}s`} repeatCount="indefinite" />
              <animate attributeName="ry" values="26;86" dur="3s" begin={`-${i}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.75;0" dur="3s" begin={`-${i}s`} repeatCount="indefinite" />
            </ellipse>
          ))}
          <circle cx={kx} cy={ky - 46} r={120} fill="url(#mc-halo)">
            <animate attributeName="opacity" values="0.75;1;0.75" dur="2s" repeatCount="indefinite" />
          </circle>
          <g transform={`translate(${kx} ${ky - 44})`}>
            <g>
              <animateTransform attributeName="transform" type="translate" values="0 0;0 -8;0 0" dur="3s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" />
              <circle r={31} fill="url(#mc-core)" stroke="#0A1719" strokeWidth={1.6} />
              {/* five ports, one per arm, orbiting */}
              <g transform="scale(1 0.42)">
                <g>
                  <animateTransform attributeName="transform" type="rotate" values="0;360" dur="6s" repeatCount="indefinite" />
                  <circle r={50} fill="none" stroke={p.hand} strokeWidth={4} />
                  {[0, 72, 144, 216, 288].map((a) => (
                    <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 50} cy={Math.sin((a * Math.PI) / 180) * 50} r={8} fill={p.pop} stroke="#0A1719" strokeWidth={2} />
                  ))}
                </g>
              </g>
              <path d="M-31 0 A31 31 0 0 1 31 0 A31 13 0 0 0 -31 0Z" fill="url(#mc-core)" />
              <ellipse cx={-10} cy={-15} rx={8} ry={5} fill="#fff" opacity={0.75} transform="rotate(-28 -10 -15)" />
            </g>
          </g>
        </g>

        {/* ── 4. Pour the tea ── */}
        <Plinth x={tea[0]} y={tea[1]} p={p} />
        <g transform={`translate(${cx} ${cy})`}>
          {/* cup and saucer */}
          <ellipse cx={36} cy={0} rx={22} ry={10} fill={p.hand} stroke={INK} strokeWidth={1.3} />
          <path d="M22 -22 H50 L45 -3 Q36 2 27 -3Z" fill={p.pop} stroke={INK} strokeWidth={1.3} />
          <path d="M50 -18 q10 2 -3 12" fill="none" stroke={p.pop} strokeWidth={3.5} />
          <ellipse cx={36} cy={-22} rx={14} ry={5} fill={shade(p.pop, -0.55)} stroke={INK} strokeWidth={1.2} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${30 + i * 6} -30 q-5 -8 0 -15 q5 -8 0 -15`} fill="none" stroke={p.hand} strokeWidth={2.4} strokeLinecap="round" opacity={0.5}>
              <animate attributeName="opacity" values="0;0.6;0" dur="2s" begin={`-${i * 0.66}s`} repeatCount="indefinite" />
              <animateTransform attributeName="transform" type="translate" values="0 6;0 -12" dur="2s" begin={`-${i * 0.66}s`} repeatCount="indefinite" />
            </path>
          ))}
          <path d="M39 -54 Q41 -40 38 -21" fill="none" stroke={shade(p.pop, -0.2)} strokeWidth={4} strokeLinecap="round" opacity={0}>
            <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.16;0.19;0.5;0.53;1" {...loop} />
          </path>
          <Arm
            x={-34} y={-4} p={p} led={0.2}
            times={[0, 0.16, 0.5, 0.64, 1]}
            a={[6, 6, 6, 3, 6]}
            b={[80, 82, 82, 74, 80]}
            w={[186, 214, 214, 182, 186]}
            held={
              <g stroke="#0A1719" strokeWidth={1.4} strokeLinejoin="round">
                <path d="M15 24 Q26 22 32 8 L37 11 Q33 28 17 34Z" fill={shade(p.hand, -0.12)} />
                <ellipse cx={0} cy={24} rx={20} ry={16} fill={p.hand} />
                <path d="M-14 13 A20 16 0 0 0 -8 39 A26 22 0 0 1 -14 13Z" fill={shade(p.hand, 0.5)} stroke="none" />
                <path d="M-19 20 H19" stroke={p.joint} strokeWidth={4} />
                <ellipse cx={0} cy={9} rx={10} ry={4} fill={p.joint} />
                <circle cx={0} cy={2} r={4} fill={p.pop} />
              </g>
            }
          />
        </g>
        <Spot x={tea[0]} y={tea[1]} p={p} />

        {/* ── 5. Dust the vase ── */}
        <Plinth x={dust[0]} y={dust[1]} p={p} />
        <g transform={`translate(${dx} ${dy})`}>
          <path d="M-46 0 Q-62 -24 -42 -42 Q-36 -50 -40 -60 H-20 Q-24 -50 -18 -42 Q2 -24 -14 0 Q-30 8 -46 0Z" fill={p.joint} stroke={INK} strokeWidth={1.3} />
          <path d="M-46 0 Q-62 -24 -42 -42 Q-36 -50 -40 -60 H-33 Q-32 -48 -38 -38 Q-50 -20 -38 3Z" fill={shade(p.joint, 0.35)} />
          <path d="M-54 -22 Q-30 -12 -6 -22 M-52 -15 Q-30 -5 -8 -15" stroke={p.glow} strokeWidth={3} fill="none" />
          <ellipse cx={-30} cy={-60} rx={10} ry={3.6} fill={shade(p.joint, -0.55)} stroke={INK} />
          {/* specks of dust knocked loose */}
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx={-34 + i * 9} cy={-66} r={2.4} fill={p.hand} opacity={0}>
              <animate attributeName="cy" values="-66;-96" dur="1.5s" begin={`-${i * 0.4}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0;0.9;0" dur="1.5s" begin={`-${i * 0.4}s`} repeatCount="indefinite" />
            </circle>
          ))}
          <Arm
            x={34} y={-6} p={p} led={0.9}
            times={[0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1]}
            a={[14, 8, 14, 8, 14, 8, 14, 8, 14]}
            b={[-78, -84, -78, -84, -78, -84, -78, -84, -78]}
            w={[-128, -158, -128, -158, -128, -158, -128, -158, -128]}
            held={
              <g stroke="#0A1719" strokeWidth={1.3}>
                <line x1={0} y1={-6} x2={0} y2={14} stroke={p.pop} strokeWidth={5} strokeLinecap="round" />
                <path d="M0 10 C-16 12 -15 26 -12 30 C-14 38 -6 42 0 46 C6 42 14 38 12 30 C15 26 16 12 0 10Z" fill={p.glow} />
                <path d="M-6 20 L-3 36 M5 18 L3 38" stroke={shade(p.glow, -0.35)} strokeWidth={2} />
              </g>
            }
          />
        </g>
        <Spot x={dust[0]} y={dust[1]} p={p} />

        {/* ── Front: rope line, bench and a small visitor ── */}
        <Rope from={[3.2, 11.5]} to={[1.2, 11.5]} p={p} />
        <Stanchion x={1.2} y={11.5} p={p} />
        <Stanchion x={3.2} y={11.5} p={p} />
        <Rope from={[11.5, 1.2]} to={[11.5, 3.4]} p={p} />
        <Stanchion x={11.5} y={1.2} p={p} />
        <Stanchion x={11.5} y={3.4} p={p} />
        {/* bench */}
        <IsoBox x={9.2} y={10.7} z={0} w={0.18} d={0.6} h={0.42} color={shade(p.joint, -0.4)} u={U} ink={ink} />
        <IsoBox x={10.9} y={10.7} z={0} w={0.18} d={0.6} h={0.42} color={shade(p.joint, -0.4)} u={U} ink={ink} />
        <IsoBox x={9} y={10.6} z={0.42} w={2.3} d={0.8} h={0.2} color={p.pop} u={U} ink={ink} />
        {/* visitor: a round floor robot looking from one exhibit to the next */}
        <g>
          <animateMotion {...timing([0, 0.3, 0.5, 0.8, 1])} keyPoints="0;1;1;0;0" path={`M${S([8.3, 9, 0]).join(',')} L${S([9.5, 8.6, 0]).join(',')}`} />
          <ellipse cx={4} cy={6} rx={26} ry={12} fill="#000" opacity={0.35} filter="url(#mc-tiny)" />
          <path d="M-20 -3 V-24 A20 21 0 0 1 20 -24 V-3 A20 9 0 0 1 -20 -3Z" fill={shade(p.hand, -0.1)} stroke="#0A1719" strokeWidth={1.5} />
          <path d="M-20 -3 V-24 A20 21 0 0 1 -4 -44 Q-12 -24 -8 5 A20 9 0 0 1 -20 -3Z" fill={p.hand} />
          <rect x={-13} y={-32} width={27} height={15} rx={7.5} fill="#0A1719" />
          {[-5, 6].map((ex) => (
            <ellipse key={ex} cx={ex} cy={-24.5} rx={2.8} ry={4} fill={p.glow}>
              <animate attributeName="ry" values="4;4;0.4;4;4" keyTimes="0;0.44;0.47;0.5;1" dur="3s" repeatCount="indefinite" />
            </ellipse>
          ))}
          <path d="M-20 -9 A20 9 0 0 0 20 -9" fill="none" stroke={p.pop} strokeWidth={4} />
          <line x1={0} y1={-45} x2={0} y2={-54} stroke="#0A1719" strokeWidth={2.4} />
          <circle cx={0} cy={-56} r={3.6} fill={p.pop} />
        </g>
      </g>
    </svg>
  );
}
