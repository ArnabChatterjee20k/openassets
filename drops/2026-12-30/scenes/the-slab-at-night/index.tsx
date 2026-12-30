import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text, toggle } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'The Slab at Night',
  description:
    'Landing-page hero: a brutalist lido cut out of the ground like a cake slice, so you see under the lit water. Swimmers do lengths, steam lifts, the pace clock runs, and once a loop somebody dives off the top board. Loops seamlessly.',
  tags: ['hero', 'isometric', 'swimming pool', 'lido', 'brutalist', 'night', 'landing page', 'animated svg'],
};

// Every SMIL duration divides this loop (8, 4, 2, 1, 0.5 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 8 };

export const schema = z.object({
  sign: text('Roof sign').default('SLAB LIDO'),
  carved: text('Cast in the concrete').default('BUILT 1969'),
  skyTop: color('Sky top').default('#010D14'),
  skyBottom: color('Sky bottom').default('#0A4356'),
  concrete: color('Concrete').default('#87A09F'),
  water: color('Water, surface').default('#2EF2C4'),
  deep: color('Water, deep').default('#0A5A78'),
  glow: color('Window light').default('#FFE3A8'),
  neon: color('Sign').default('#E6FFFA'),
  cap: color('Swim cap').default('#FF7A59'),
  night: toggle('Night (floodlights, stars)').default(true),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'first-light': { skyTop: '#2B1B3E', skyBottom: '#FF9A6B', concrete: '#A98F96', water: '#FFC29A', deep: '#8A3D5E', glow: '#FFE9B8', neon: '#FFF1DE', cap: '#17C7A8' },
  midday: { skyTop: '#7CC4EA', skyBottom: '#E6F5F8', concrete: '#D5D2C6', water: '#5FD8E8', deep: '#1B7FA6', glow: '#4C6A78', neon: '#D9381E', cap: '#D9381E', night: false },
  'club-night': { sign: 'WET ROOM', skyTop: '#12001F', skyBottom: '#4A1080', concrete: '#7E6C98', water: '#D05CFF', deep: '#4B1080', glow: '#FFC2EC', neon: '#FFD600', cap: '#FFD600' },
  frost: { sign: 'COLD CLUB', skyTop: '#A9BECB', skyBottom: '#F1F5F6', concrete: '#C9D3D8', water: '#A5DCE8', deep: '#2F6F8F', glow: '#FFDFA0', neon: '#E4572E', cap: '#E4572E', night: false },
};

type P = z.infer<typeof schema>;

const U = 36;
const LOOP = scene.loop;
const OX = 551;
const OY = 288;
const C30 = Math.cos(Math.PI / 6);
const INK = 'rgba(3,18,26,0.62)';
const DARK = '#04161F';
const line = { stroke: INK, strokeWidth: 1.2, strokeLinejoin: 'round' as const };
const spline = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;

// The block of ground, and the pool cut into it.
const W = 14.6;
const D = 11;
const BASE = -4.3;
const POOL = { x0: 1.6, x1: 13, y0: 4.2, y1: D };
const LANES = { x0: 5.1, w: (D - 4.2) / 5 };
const HIT = 0.55; // the dive lands here, 0..1 of the loop

const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const quad = (x0: number, y0: number, x1: number, y1: number, z = 0) => poly([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]]);
const r1 = (n: number) => Math.round(n * 10) / 10;

/** Circle standing in a plane of constant x (right-facing) or constant y (left-facing). */
const disc = (face: 'x' | 'y', plane: number, a: number, z: number, r: number) =>
  poly(Array.from({ length: 24 }, (_, i): P3 => {
    const t = (i / 24) * Math.PI * 2;
    const [u, v] = [a + Math.cos(t) * r, z + Math.sin(t) * r];
    return face === 'x' ? [plane, u, v] : [u, plane, v];
  }));

const wall = (x0: number, x1: number, y: number, z0: number, z1: number) => poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]]);
const side = (x: number, y0: number, y1: number, z0: number, z1: number) => poly([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]]);

function Person({ x, y, z = 0, suit, cap, skin = '#E8B796', bob = 0, towel }: { x: number; y: number; z?: number; suit: string; cap?: string; skin?: string; bob?: number; towel?: string }) {
  const [cx, cy] = S([x, y, z]);
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx="10" ry="5" fill={DARK} opacity="0.35" />
      <g>
        {bob > 0 && <animateTransform attributeName="transform" type="translate" values="0 0;0 -1.6;0 0" dur={`${bob}s`} repeatCount="indefinite" {...spline} />}
        <path d={`M${cx - 3.4},${cy} V${cy - 15} M${cx + 3.4},${cy} V${cy - 15}`} stroke={skin} strokeWidth="4.6" strokeLinecap="round" />
        <rect x={cx - 7} y={cy - 31} width="14" height="19" rx="6" fill={suit} {...line} />
        {towel && <path d={`M${cx - 8},${cy - 30} Q${cx},${cy - 24} ${cx + 8},${cy - 30} L${cx + 9},${cy - 14} L${cx + 3},${cy - 14} L${cx + 3},${cy - 25} Z`} fill={towel} {...line} strokeWidth={1} />}
        <circle cx={cx} cy={cy - 38} r="7" fill={skin} {...line} />
        {cap && <path d={`M${cx - 7.4},${cy - 37} a7.4,7.6 0 0 1 14.8,0 Z`} fill={cap} {...line} strokeWidth={1} />}
      </g>
    </g>
  );
}

/** Front crawl along x. Two figures share the lane: one swims out, one swims back, each shown for half the time. */
function LaneSwimmer({ lane, cap, dur, offset, p }: { lane: number; cap: string; dur: number; offset: number; p: P }) {
  const y = POOL.y0 + (lane + 0.5) * LANES.w;
  const a = S([LANES.x0 + 0.7, y, 0]);
  const b = S([POOL.x1 - 0.7, y, 0]);
  const begin = `-${offset}s`;
  const foam = shade(p.water, 0.8);
  const one = (dir: 1 | -1) => (
    <g key={dir}>
      <animate attributeName="opacity" values={dir === 1 ? '1;0' : '0;1'} keyTimes="0;0.5" calcMode="discrete" dur={`${dur}s`} begin={begin} repeatCount="indefinite" />
      <animateTransform
        attributeName="transform"
        type="translate"
        values={dir === 1 ? `${a};${b};${b}` : `${b};${b};${a}`}
        keyTimes="0;0.5;1"
        dur={`${dur}s`}
        begin={begin}
        repeatCount="indefinite"
      />
      {/* Flat on the water: wake, legs, back. Local +x is the way they swim. */}
      <g transform={`matrix(${dir * C30} ${dir * 0.5} ${-C30} 0.5 0 0)`} strokeLinecap="round">
        <path d="M-2,-9 L-58,-19 M-2,9 L-58,19" stroke={foam} strokeWidth="2.4" opacity="0.75" />
        <path d="M-10,0 H-44" stroke="#C99C86" strokeWidth="9" opacity="0.65" />
        <path d="M-6,0 H-24" stroke={shade(p.deep, -0.5)} strokeWidth="13" opacity="0.85" />
        {[1, -1].map((k) => (
          <path key={k} d={`M-4,${k * 7} Q8,${k * 17} 23,${k * 9}`} fill="none" stroke="#E8B796" strokeWidth="5">
            <animate attributeName="opacity" values={k === 1 ? '1;0;1' : '0;1;0'} keyTimes="0;0.5;1" calcMode="discrete" dur="1s" repeatCount="indefinite" />
          </path>
        ))}
        <path d="M-50,-7 L-62,-3 L-50,1 L-64,6" fill="none" stroke={foam} strokeWidth="3">
          <animate attributeName="opacity" values="1;0.2;1" dur="0.5s" repeatCount="indefinite" />
        </path>
      </g>
      <circle cx={dir * 6} cy={-2} r="7.5" fill={cap} {...line} />
      <path d={`M${dir * 6 - 4},-6 q3,-3 7,-1`} stroke="#fff" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.8" />
    </g>
  );
  return <g>{[one(1), one(-1)]}</g>;
}

/** The diving tower: one profile in the y–z plane, pushed along x. Boards reach out over the water. */
function Tower({ p }: { p: P }) {
  const [x0, x1] = [1.9, 3.5];
  const c = p.concrete;
  const profile: [number, number][] = [[0.7, 0], [2.5, 0], [2.5, 1.5], [4.9, 2.1], [4.9, 2.45], [2.5, 2.45], [2.5, 4.0], [5.2, 4.75], [5.2, 5.1], [2.5, 5.1], [2.5, 6.6], [5.7, 7.5], [5.7, 7.9], [0.7, 7.9]];
  const faces: ReactNode[] = [];
  profile.forEach(([ya, za], i) => {
    const [yb, zb] = profile[(i + 1) % profile.length];
    const [ny, nz] = [zb - za, -(yb - ya)];
    if (ny + nz <= 0.01) return; // faces away from the viewer
    const top = nz > Math.abs(ny);
    faces.push(<polygon key={i} points={poly([[x0, ya, za], [x1, ya, za], [x1, yb, zb], [x0, yb, zb]])} fill={shade(c, top ? 0.2 : -0.36)} {...line} />);
  });
  const rail = (y0: number, y1: number, z: number) => (
    <g key={z} stroke={shade(c, 0.45)} strokeWidth="2" fill="none" strokeLinecap="round">
      <polyline points={poly([[x1, y0, z], [x1, y0, z + 0.75], [x1, y1, z + 0.75], [x1, y1, z]])} />
      <polyline points={poly([[x1, (y0 + y1) / 2, z], [x1, (y0 + y1) / 2, z + 0.75]])} />
    </g>
  );
  const backRail = (y0: number, y1: number, z: number) => (
    <polyline key={`b${z}`} points={poly([[x0, y0, z], [x0, y0, z + 0.75], [x0, y1, z + 0.75], [x0, y1, z]])} stroke={shade(c, 0.1)} strokeWidth="1.8" fill="none" />
  );
  return (
    <g>
      {faces}
      <polygon points={poly(profile.map(([y, z]): P3 => [x1, y, z]))} fill={shade(c, -0.12)} {...line} />
      {/* Board marks and pour joints. */}
      <g stroke={shade(c, -0.42)} strokeWidth="0.9" opacity="0.7">
        {[1.0, 1.3, 1.6, 1.9, 2.2].map((y) => (
          <polyline key={y} points={poly([[x1, y, 0], [x1, y, 7.85]])} />
        ))}
        {[1.5, 3.2, 4.9, 6.5].map((z) => (
          <polyline key={z} points={poly([[x1, 0.7, z], [x1, 2.5, z]])} strokeWidth="1.5" />
        ))}
        {[2.3, 2.7, 3.1].map((x) => (
          <polyline key={x} points={poly([[x, 2.5, 0], [x, 2.5, 1.5]])} />
        ))}
      </g>
      {/* Pool light on the undersides, seen on the edge of each board. */}
      {[[1.5, 4.9, 2.1], [4.0, 5.2, 4.75], [6.6, 5.7, 7.5]].map(([za, y, zb]) => (
        <polygon key={y} points={poly([[x1, 2.5, za], [x1, y, zb], [x1, y, zb + 0.1], [x1, 2.5, za + 0.22]])} fill={p.water} opacity="0.7">
          <animate attributeName="opacity" values="0.45;0.8;0.45" dur="4s" begin={`-${za / 2}s`} repeatCount="indefinite" />
        </polygon>
      ))}
      {[0.8, 3.0, 5.7].map((z, i) => (
        <g key={z}>
          <polygon points={disc('x', x1, 1.6, z, 0.42)} fill={shade(c, -0.6)} {...line} />
          <polygon points={disc('x', x1 - 0.12, 1.6, z, 0.36)} fill={p.glow}>
            <Flicker dur={LOOP} seed={i + 40} low={0.7} />
          </polygon>
        </g>
      ))}
      {backRail(2.6, 4.5, 2.45)}
      {backRail(2.6, 4.8, 5.1)}
      {backRail(0.9, 5.0, 7.9)}
      {rail(2.6, 4.5, 2.45)}
      {rail(2.6, 4.8, 5.1)}
    </g>
  );
}

/** Straight up from the board, over, and in head first. Positions sampled from a parabola. */
function Diver({ p }: { p: P }) {
  const [bx, by] = S([2.6, 5.35, 7.9]);
  const [ex, ey] = S([2.9, 6.9, 0]);
  const t0 = HIT - 0.1;
  const n = 8;
  const path = Array.from({ length: n + 1 }, (_, i) => {
    const k = i / n;
    return { t: t0 + 0.1 * k, x: bx + (ex - bx) * k, y: by - 150 * k + (ey - by + 150) * k * k, r: 180 * Math.min(1, k * 1.25) ** 1.5 };
  });
  const times = [0, 0.05, t0 - 0.03, ...path.map((q) => q.t), 1].map((v) => v.toFixed(4)).join(';');
  const back = S([2.6, 1.6, 7.9]);
  const at = [back, [bx, by], [bx, by], ...path.map((q) => [q.x, q.y]), [ex, ey]].map(([x, y]) => `${r1(x)} ${r1(y)}`).join(';');
  const turn = [0, 0, 0, ...path.map((q) => -r1(q.r)), -180].map((r) => `${r} 0 -20`).join(';');
  const foam = shade(p.water, 0.85);
  const kt = (...v: number[]) => v.map((q) => q.toFixed(3)).join(';');
  return (
    <g>
      {/* Impact: rings, a column of water, drops. */}
      {[0, 0.035, 0.07].map((d) => (
        <ellipse key={d} cx={ex} cy={ey} rx="4" ry="2" fill="none" stroke={foam} strokeWidth="3" opacity="0">
          <animate attributeName="rx" values="6;6;92;92" keyTimes={kt(0, HIT + d, HIT + d + 0.2, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
          <animate attributeName="ry" values="3;3;50;50" keyTimes={kt(0, HIT + d, HIT + d + 0.2, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={kt(0, HIT + d, HIT + d + 0.005, HIT + d + 0.2, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
        </ellipse>
      ))}
      <g transform={`translate(${ex} ${ey})`}>
        <g transform="scale(1 0)">
          <animateTransform attributeName="transform" type="scale" values="0.6 0;0.6 0;1 1;1.25 0;1.25 0" keyTimes={kt(0, HIT - 0.005, HIT + 0.018, HIT + 0.075, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
          <path d="M-34,4 C-30,-16 -40,-34 -50,-46 C-32,-42 -24,-30 -20,-20 C-20,-50 -14,-72 -4,-96 C4,-72 12,-52 14,-22 C20,-36 30,-46 48,-52 C38,-36 32,-16 36,4 C18,14 -16,14 -34,4 Z" fill={foam} stroke={shade(p.water, -0.1)} strokeWidth="1.6" strokeLinejoin="round" />
        </g>
        {Array.from({ length: 9 }, (_, i) => {
          const dx = (i - 4) * 15 + rand(i) * 8;
          const up = 58 + rand(i * 3.7) * 60;
          return (
            <circle key={i} r={2.4 + rand(i * 2.1) * 2.4} fill={foam} opacity="0">
              <animate attributeName="cx" values={`0;0;${dx};${dx * 1.6};${dx * 1.6}`} keyTimes={kt(0, HIT, HIT + 0.04, HIT + 0.09, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
              <animate attributeName="cy" values={`0;0;${-up};4;4`} keyTimes={kt(0, HIT, HIT + 0.04, HIT + 0.09, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={kt(0, HIT, HIT + 0.004, HIT + 0.08, HIT + 0.09, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
            </circle>
          );
        })}
        {/* Up for air. */}
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={kt(0, 0.68, 0.7, 0.93, 0.96, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values="14 8;14 8;10 4;-52 -28;-52 -28" keyTimes={kt(0, 0.68, 0.72, 0.95, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
          <ellipse rx="15" ry="7" fill="none" stroke={foam} strokeWidth="2" />
          <path d="M-7.5,2 V-5 a7.5,8 0 0 1 15,0 V2 Z" fill="#E8B796" {...line} />
          <path d="M-8,-4 a8,8.4 0 0 1 16,0 Z" fill={p.cap} {...line} />
        </g>
      </g>
      <g transform={`translate(${bx} ${by})`}>
        <animateTransform attributeName="transform" type="translate" values={at} keyTimes={times} dur={`${LOOP}s`} repeatCount="indefinite" />
        <animate attributeName="opacity" values="1;0;0" keyTimes={kt(0, HIT, 1)} calcMode="discrete" dur={`${LOOP}s`} repeatCount="indefinite" />
        <g>
          <animateTransform attributeName="transform" type="rotate" values={turn} keyTimes={times} dur={`${LOOP}s`} repeatCount="indefinite" />
          <path d="M-3.4,0 V-15 M3.4,0 V-15" stroke="#E8B796" strokeWidth="4.6" strokeLinecap="round" />
          <path d="M-7,-28 L-4,-48 M7,-28 L4,-48" stroke="#E8B796" strokeWidth="4.2" strokeLinecap="round">
            <animate attributeName="d" values="M-7,-28 L-10,-14 M7,-28 L10,-14;M-7,-28 L-4,-50 M7,-28 L4,-50" keyTimes={`0;${(t0 - 0.02).toFixed(3)}`} calcMode="discrete" dur={`${LOOP}s`} repeatCount="indefinite" />
          </path>
          <rect x="-7" y="-31" width="14" height="19" rx="6" fill={DARK} {...line} />
          <circle cy="-38" r="7" fill="#E8B796" {...line} />
          <path d="M-7.4,-37 a7.4,7.6 0 0 1 14.8,0 Z" fill={p.cap} {...line} />
        </g>
      </g>
    </g>
  );
}

function Floodlight({ x, y, h, p, aim }: { x: number; y: number; h: number; p: P; aim: P3[] }) {
  const [hx, hy] = S([x, y, h]);
  return (
    <g>
      {p.night && (
        <polygon points={`${hx},${hy} ${poly(aim)}`} fill="url(#sl-cone)" style={{ mixBlendMode: 'screen' }} opacity="0.5">
          <animate attributeName="opacity" values="0.42;0.55;0.42" dur="4s" begin={`-${x % 4}s`} repeatCount="indefinite" />
        </polygon>
      )}
      <IsoCylinder x={x} y={y} r={0.09} h={h} color={shade(p.concrete, -0.5)} u={U} ink={{ stroke: INK }} />
      <rect x={hx - 24} y={hy - 25} width="48" height="26" rx="3" fill={DARK} stroke={INK} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <circle key={i} cx={hx - 15 + (i % 3) * 15} cy={hy - 18 + Math.floor(i / 3) * 12} r="4.6" fill={p.night ? '#FFFFFF' : shade(p.concrete, 0.3)} filter={p.night ? 'url(#sl-glow)' : undefined}>
          {p.night && i === 4 && <Flicker dur={LOOP} seed={3} low={0.35} />}
        </circle>
      ))}
    </g>
  );
}

/** Council tower blocks on the horizon, with a few people still up. */
function Skyline({ p }: { p: P }) {
  const blocks: [number, number, number][] = [[-20, 90, 250], [78, 62, 170], [150, 74, 300], [236, 50, 150], [880, 58, 170], [948, 84, 285], [1044, 60, 200], [1112, 110, 330]];
  const body = p.night ? shade(p.skyBottom, -0.52) : shade(p.skyBottom, -0.14);
  return (
    <g>
      {blocks.map(([x, w, h], b) => (
        <g key={x}>
          <rect x={x} y={640 - h} width={w} height={h + 60} fill={body} />
          <rect x={x + w * 0.3} y={640 - h - 14} width={w * 0.26} height="14" fill={body} />
          {Array.from({ length: Math.floor(h / 19) * Math.floor(w / 14) }, (_, i) => {
            const cols = Math.floor(w / 14);
            const on = rand(i * 3.3 + b * 17) > 0.68;
            return (
              <rect key={i} x={x + 6 + (i % cols) * 14} y={648 - h + Math.floor(i / cols) * 19} width="7" height="9" fill={on && p.night ? p.glow : shade(body, p.night ? 0.09 : 0.3)} opacity={on ? 0.75 : 0.7}>
                {on && p.night && rand(i + b) > 0.8 && <animate attributeName="opacity" values="0.75;0.1;0.75" keyTimes={`0;${(0.2 + rand(i) * 0.3).toFixed(2)};${(0.6 + rand(i) * 0.3).toFixed(2)}`} calcMode="discrete" dur={`${LOOP}s`} repeatCount="indefinite" />}
              </rect>
            );
          })}
        </g>
      ))}
      <rect x="0" y="420" width="1200" height="260" fill="url(#sl-haze)" />
      <rect x="0" y="678" width="1200" height="222" fill="url(#sl-ground)" />
    </g>
  );
}

export default function TheSlabAtNight(p: P) {
  const c = p.concrete;
  const foam = shade(p.water, 0.75);
  const deck = shade(c, 0.14);
  const section: P3[] = [[POOL.x0, D, -0.22], [POOL.x1, D, -0.22], [POOL.x1, D, -2.0], [7.6, D, -2.35], [5.4, D, -3.8], [POOL.x0, D, -3.8]];
  const signAt = S([5.9, 3.25, 2.98]);
  const carvedAt = S([W, 10.3, -2.55]);
  const block = { x0: 5.4, x1: 13.6, y0: 0.4, y1: 3 };
  const [clockX, clockY] = S([12.75, block.y1, 1.62]);

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="sl-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="0.78" stopColor={p.skyBottom} />
          <stop offset="1" stopColor={shade(p.skyBottom, p.night ? -0.45 : 0.2)} />
        </linearGradient>
        <linearGradient id="sl-haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyBottom} stopOpacity="0" />
          <stop offset="0.85" stopColor={p.skyBottom} stopOpacity="1" />
          <stop offset="1" stopColor={p.skyBottom} stopOpacity="1" />
        </linearGradient>
        <linearGradient id="sl-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyBottom} />
          <stop offset="1" stopColor={shade(p.skyBottom, p.night ? -0.5 : 0.25)} />
        </linearGradient>
        <linearGradient id="sl-top" x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0" stopColor={shade(p.water, -0.2)} />
          <stop offset="0.45" stopColor={p.water} />
          <stop offset="1" stopColor={shade(p.water, 0.25)} />
        </linearGradient>
        <linearGradient id="sl-cut" gradientUnits="userSpaceOnUse" x1="0" y1={S([POOL.x0, D, 0])[1]} x2="0" y2={S([7, D, -3])[1]}>
          <stop offset="0" stopColor={p.water} />
          <stop offset="0.45" stopColor={shade(p.deep, 0.18)} />
          <stop offset="1" stopColor={p.deep} />
        </linearGradient>
        <radialGradient id="sl-cone" gradientUnits="objectBoundingBox" cx="0.5" cy="0.1" r="0.9">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="1" stopColor={p.water} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sl-lamp">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="0.25" stopColor={shade(p.water, 0.5)} stopOpacity="0.6" />
          <stop offset="1" stopColor={p.water} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sl-spill">
          <stop offset="0" stopColor={p.water} stopOpacity={p.night ? 0.42 : 0.2} />
          <stop offset="1" stopColor={p.water} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sl-moon">
          <stop offset="0" stopColor="#FFFBEA" stopOpacity="0.5" />
          <stop offset="1" stopColor="#FFFBEA" stopOpacity="0" />
        </radialGradient>
        <filter id="sl-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4.5" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="sl-blur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="9" /></filter>
        <clipPath id="sl-pool"><polygon points={quad(POOL.x0, POOL.y0, POOL.x1, POOL.y1, -0.22)} /></clipPath>
        <clipPath id="sl-section"><polygon points={poly(section)} /></clipPath>
      </defs>

      {/* ── Sky ── */}
      <rect width="1200" height="900" fill="url(#sl-sky)" />
      {p.night && Array.from({ length: 64 }, (_, i) => (
        <circle key={i} cx={r1(rand(i * 3.1) * 1200)} cy={r1(rand(i * 7.7) * 380)} r={r1(0.7 + rand(i * 1.3) * 1.3)} fill="#fff" opacity="0.7">
          {i % 3 === 0 && <animate attributeName="opacity" values="0.2;1;0.2" dur={`${[2, 4, 8][i % 9 === 0 ? 2 : i % 2]}s`} begin={`-${(rand(i * 5.9) * 2).toFixed(1)}s`} repeatCount="indefinite" />}
        </circle>
      ))}
      <circle cx="930" cy="132" r="130" fill="url(#sl-moon)" />
      <circle cx="930" cy="132" r="42" fill={p.night ? '#F7F3DC' : '#FFFDF2'} />
      {p.night && <><circle cx="918" cy="120" r="8" fill="#DDD8BC" /><circle cx="944" cy="142" r="5.5" fill="#DDD8BC" /><circle cx="930" cy="156" r="4" fill="#DDD8BC" /></>}
      {/* A bat by night, a gull by day. */}
      <g>
        <animateMotion dur={`${LOOP}s`} repeatCount="indefinite" path="M690,190 C800,90 900,170 985,110 S1150,60 1260,120" />
        <path fill="none" stroke={p.night ? '#0A1C26' : '#48606C'} strokeWidth="3.4" strokeLinecap="round" d="M-13,-4 Q-6,-8 0,0 Q6,-8 13,-4">
          <animate attributeName="d" values="M-13,-7 Q-6,-9 0,0 Q6,-9 13,-7;M-13,4 Q-6,-5 0,0 Q6,-5 13,4;M-13,-7 Q-6,-9 0,0 Q6,-9 13,-7" dur="0.5s" repeatCount="indefinite" />
        </path>
      </g>
      <Skyline p={p} />
      <ellipse cx="590" cy="780" rx="560" ry="130" fill="url(#sl-spill)">
        <animate attributeName="opacity" values="0.8;1;0.8" dur="4s" repeatCount="indefinite" />
      </ellipse>
      <ellipse cx="600" cy="836" rx="330" ry="42" fill={DARK} opacity={p.night ? 0.6 : 0.2} filter="url(#sl-blur)" />

      <g transform={`translate(${OX} ${OY}) scale(0.95)`}>
        {/* ── The cut block ── */}
        <polygon points={wall(0, W, D, BASE, 0)} fill={shade(c, -0.42)} {...line} />
        <polygon points={side(W, 0, D, BASE, 0)} fill={shade(c, -0.24)} {...line} />
        <g stroke={shade(c, -0.6)} strokeWidth="1" opacity="0.55">
          {Array.from({ length: 21 }, (_, i) => (
            <polyline key={i} points={poly([[W, 0.5 + i * 0.5, BASE], [W, 0.5 + i * 0.5, 0]])} />
          ))}
          {[-1.4, -2.85].map((z) => (
            <polyline key={z} points={poly([[W, 0, z], [W, D, z]])} strokeWidth="1.8" fill="none" />
          ))}
          {Array.from({ length: 29 }, (_, i) => (
            <polyline key={`l${i}`} points={poly([[0.5 + i * 0.5, D, BASE], [0.5 + i * 0.5, D, -0.02]])} />
          ))}
        </g>
        {/* Date cast into the wall; pump room behind a hatch. */}
        <g transform={`translate(${carvedAt[0]} ${carvedAt[1]}) matrix(${C30} -0.5 0 1 0 0)`} fontFamily="'Archivo Black','Arial Black',sans-serif" fontSize="38">
          <text x="1.6" y="2" fill={shade(c, 0.12)} opacity="0.8" textLength={178} lengthAdjust="spacingAndGlyphs">{p.carved}</text>
          <text fill={shade(c, -0.55)} textLength={178} lengthAdjust="spacingAndGlyphs">{p.carved}</text>
        </g>
        <polygon points={side(W, 0.9, 4.1, -3.7, -1.75)} fill={DARK} {...line} />
        <polygon points={side(W, 1.05, 3.95, -3.55, -1.9)} fill={p.glow} opacity={p.night ? 0.3 : 0.18} />
        <g stroke={p.cap} strokeWidth="7" fill="none" strokeLinejoin="round">
          <polyline points={poly([[W, 3.95, -2.25], [W, 2.9, -2.25], [W, 2.9, -3.5]])} />
          <polyline points={poly([[W, 1.05, -3.1], [W, 2.2, -3.1], [W, 2.2, -1.95]])} stroke={p.water} />
        </g>
        <polygon points={disc('x', W, 1.65, -2.5, 0.36)} fill="#F4F6EE" {...line} />
        {(() => {
          const [gx, gy] = S([W, 1.65, -2.5]);
          return (
            <g transform={`translate(${gx} ${gy}) matrix(${C30} -0.5 0 1 0 0)`}>
              <line x2="0" y2="-9" stroke={p.cap} strokeWidth="2.4" strokeLinecap="round">
                <animateTransform attributeName="transform" type="rotate" values="-50;40;-20;55;-50" dur="4s" repeatCount="indefinite" />
              </line>
            </g>
          );
        })()}

        {/* Deck */}
        <polygon points={quad(0, 0, W, D)} fill={deck} {...line} />
        <g stroke={shade(c, -0.22)} strokeWidth="1" opacity="0.6">
          {Array.from({ length: 6 }, (_, i) => <polyline key={i} points={poly([[(i + 1) * 2.1, 0, 0], [(i + 1) * 2.1, 4.2, 0]])} />)}
          <polyline points={poly([[0, 2.1, 0], [W, 2.1, 0]])} />
          {[6, 8, 10].map((y) => <g key={y}><polyline points={poly([[0, y, 0], [1.6, y, 0]])} /><polyline points={poly([[13, y, 0], [W, y, 0]])} /></g>)}
        </g>
        {/* Coping round the pool, then the drop to the water. */}
        <polygon points={quad(POOL.x0 - 0.35, POOL.y0 - 0.35, POOL.x1 + 0.35, D)} fill={shade(c, 0.42)} {...line} />
        <polygon points={wall(POOL.x0, POOL.x1, POOL.y0, -0.25, 0)} fill={shade(p.deep, -0.15)} />
        <polygon points={side(POOL.x0, POOL.y0, D, -0.25, 0)} fill={shade(p.deep, -0.3)} />
        <polygon points={quad(POOL.x0, POOL.y0, POOL.x1, D, -0.22)} fill="url(#sl-top)" stroke={foam} strokeWidth="2" strokeLinejoin="round" />

        {/* ── Pool surface ── */}
        <g clipPath="url(#sl-pool)">
          <polygon points={quad(POOL.x0, POOL.y0, 5.0, D, -0.22)} fill={p.deep} opacity="0.4" />
          {/* Lane lines on the floor, wavering through the water. */}
          {Array.from({ length: 5 }, (_, i) => {
            const y = POOL.y0 + (i + 0.5) * LANES.w;
            const wavy = (k: number) => 'M' + Array.from({ length: 17 }, (_, j) => S([5.6 + j * 0.44, y + Math.sin(j * 1.3 + k + i) * 0.07, -0.22]).map(r1).join(',')).join(' L');
            return (
              <path key={i} d={wavy(0)} fill="none" stroke={p.deep} strokeWidth="9" opacity="0.42" strokeLinejoin="round">
                <animate attributeName="d" values={[0, 1.57, 3.14, 4.71, 6.283].map(wavy).join(';')} dur="4s" repeatCount="indefinite" />
              </path>
            );
          })}
          {/* Caustics: broken light, fading in and out out of step. */}
          {Array.from({ length: 84 }, (_, i) => {
            const [cx, cy] = S([POOL.x0 + rand(i * 2.7) * 11.4, POOL.y0 + rand(i * 6.3) * 6.8, -0.22]);
            const w = 7 + rand(i * 4.1) * 15;
            return (
              <path key={i} d={`M${r1(cx - w)},${r1(cy)} q${r1(w / 2)},${i % 2 ? -5 : 5} ${r1(w)},0 t${r1(w)},0`} fill="none" stroke="#fff" strokeWidth={r1(1.4 + rand(i) * 1.6)} strokeLinecap="round" opacity="0.4">
                <animate attributeName="opacity" values="0.08;0.75;0.08" dur={`${i % 3 ? 2 : 4}s`} begin={`-${(rand(i * 9.1) * 4).toFixed(2)}s`} repeatCount="indefinite" />
              </path>
            );
          })}
          {[[7.2, 0], [11.2, 1.3]].map(([x, b]) => {
            const [lx, ly] = S([x, POOL.y0 + 0.4, -0.22]);
            return (
              <ellipse key={x} cx={lx} cy={ly} rx="96" ry="46" fill="url(#sl-lamp)" opacity="0.7">
                <animate attributeName="opacity" values="0.55;0.85;0.55" dur="4s" begin={`-${b}s`} repeatCount="indefinite" />
              </ellipse>
            );
          })}
        </g>

        {/* ── Behind the pool: tower, changing block ── */}
        <polygon points={poly([[5.4, 3, 0.01], [13.6, 3, 0.01], [13.6, 4.1, 0.01], [5.4, 4.1, 0.01]])} fill={p.glow} opacity={p.night ? 0.3 : 0} filter="url(#sl-blur)" />
        <IsoBox x={block.x0} y={block.y0} w={block.x1 - block.x0} d={block.y1 - block.y0} h={2.35} color={shade(c, -0.05)} u={U} ink={{ stroke: INK }} />
        {/* Strip window with people-shaped shadows, door, kiosk. */}
        <polygon points={wall(5.85, 9.0, 3.0, 0.85, 1.85)} fill={DARK} {...line} />
        <polygon points={wall(5.93, 8.92, 3.0, 0.92, 1.78)} fill={p.glow} opacity={p.night ? 1 : 0.55}><Flicker dur={LOOP} seed={11} low={0.82} /></polygon>
        {[6.68, 7.43, 8.17].map((x) => <polyline key={x} points={poly([[x, 3, 0.9], [x, 3, 1.8]])} stroke={DARK} strokeWidth="2.4" />)}
        {(() => {
          const [hx, hy] = S([6.6, 3, 1.25]);
          return (
            <g fill={DARK} opacity="0.6" clipPath="none">
              <animateTransform attributeName="transform" type="translate" values={`0 0;${1.5 * C30 * U} ${1.5 * 0.5 * U};0 0`} dur={`${LOOP}s`} repeatCount="indefinite" {...spline} />
              <circle cx={hx - 8} cy={hy - 5} r="5" />
              <path d={`M${hx - 16},${hy + 7} q8,-12 16,0 l0,6 l-16,-9 Z`} />
            </g>
          );
        })()}
        <polygon points={wall(9.45, 10.35, 3.0, 0, 1.75)} fill={shade(c, -0.6)} {...line} />
        <polygon points={wall(9.55, 10.25, 3.0, 0.02, 1.65)} fill={p.cap} {...line} />
        <polygon points={disc('y', 3, 9.9, 1.2, 0.17)} fill={p.glow} {...line} />
        <polygon points={wall(10.75, 12.15, 3.0, 0.8, 1.75)} fill={DARK} {...line} />
        <polygon points={wall(10.82, 12.08, 3.0, 0.86, 1.68)} fill={p.glow} opacity={p.night ? 0.95 : 0.55} />
        {(() => {
          const [kx, ky] = S([11.4, 3, 0.86]);
          return (
            <g>
              <path d={`M${kx - 9},${ky + 1} v-9 q9,-9 18,0 v16 Z`} fill={shade(p.deep, -0.2)} />
              <circle cx={kx} cy={ky - 18} r="6.5" fill="#B9805E" />
              <path d={`M${kx - 7},${ky - 19} a7,7 0 0 1 14,0 Z`} fill="#2A1A14" />
            </g>
          );
        })()}
        <polygon points={poly([[10.7, 3, 0.8], [12.2, 3, 0.8], [12.2, 3.3, 0.8], [10.7, 3.3, 0.8]])} fill={shade(c, 0.4)} {...line} />
        {/* Vertical fins */}
        {[5.62, 9.22, 10.55, 12.3].map((x) => (
          <IsoBox key={x} x={x} y={3} w={0.13} d={0.22} h={2.35} color={c} u={U} ink={{ stroke: INK, strokeWidth: 1 }} />
        ))}
        {/* Side wall: lifebuoy and louvres. */}
        <polygon points={disc('x', 13.62, 1.9, 1.35, 0.42)} fill={p.cap} {...line} />
        <polygon points={disc('x', 13.63, 1.9, 1.35, 0.2)} fill={shade(c, -0.3)} {...line} />
        {[1.9, 1.7, 1.5, 1.3].map((z) => <polyline key={z} points={poly([[13.6, 0.7, z - 0.1], [13.6, 1.25, z - 0.1]])} stroke={DARK} strokeWidth="3" />)}
        <IsoBox x={5.1} y={0.15} z={2.35} w={8.8} d={3.35} h={0.42} color={shade(c, 0.1)} u={U} ink={{ stroke: INK }} />
        <polygon points={poly([[5.1, 3.5, 2.35], [13.9, 3.5, 2.35], [13.9, 3.5, 2.45], [5.1, 3.5, 2.45]])} fill={p.water} opacity="0.55" />
        {/* Roof: vents, tank, then the sign on its frame. */}
        <IsoBox x={6} y={0.7} z={2.77} w={1.3} d={1} h={0.7} color={shade(c, -0.1)} u={U} ink={{ stroke: INK }} />
        <IsoCylinder x={11.9} y={1.2} z={2.77} r={0.55} h={0.95} color={shade(c, -0.12)} u={U} ink={{ stroke: INK }} />
        <g stroke={shade(c, -0.6)} strokeWidth="2.4">
          {[6.1, 7.8, 9.5, 11.2, 12.9].map((x) => <g key={x}><polyline points={poly([[x, 3.25, 2.77], [x, 3.25, 3.95]])} /><polyline points={poly([[x, 3.2, 3.6], [x, 2.5, 2.77]])} fill="none" strokeWidth="1.6" /></g>)}
          <polyline points={poly([[5.9, 3.25, 3.02], [13.1, 3.25, 3.02]])} />
          <polyline points={poly([[5.9, 3.25, 3.72], [13.1, 3.25, 3.72]])} />
        </g>
        <g transform={`translate(${signAt[0]} ${signAt[1]}) matrix(${C30} 0.5 0 1 0 0)`} fontFamily="'Archivo Black','Arial Black',sans-serif" fontSize="46">
          <text x="2.5" y="1.5" fill={DARK} textLength={7.2 * U} lengthAdjust="spacingAndGlyphs">{p.sign}</text>
          <text fill={p.neon} textLength={7.2 * U} lengthAdjust="spacingAndGlyphs" filter={p.night ? 'url(#sl-glow)' : undefined}>
            {p.sign}
            {p.night && <animate attributeName="opacity" values="1;1;0.45;1;0.5;1;1" keyTimes="0;0.2;0.21;0.23;0.24;0.26;1" dur={`${LOOP}s`} repeatCount="indefinite" />}
          </text>
        </g>
        {/* Pace clock on the wall */}
        <polygon points={disc('y', 3.02, 12.95, 1.45, 0.4)} fill="#F7FAF4" stroke={DARK} strokeWidth="3" />
        <g transform={`translate(${clockX + 0.2 * C30 * U} ${clockY + 0.1 * U + 6}) matrix(${C30} 0.5 0 1 0 0)`}>
          <g>
            <animateTransform attributeName="transform" type="rotate" values="0;360" dur={`${LOOP}s`} repeatCount="indefinite" />
            <line y1="3" y2="-11" stroke={p.cap} strokeWidth="2.6" strokeLinecap="round" />
          </g>
        </g>

        <IsoBox x={6.1} y={3.35} w={2.4} d={0.4} h={0.42} color={shade(c, 0.05)} u={U} ink={{ stroke: INK }} />
        <Person x={9.95} y={3.6} suit={p.deep} skin="#8A5A42" towel="#F4F6EE" bob={2} />
        <Tower p={p} />
        <Person x={4.35} y={3.3} suit={shade(p.cap, -0.25)} cap="#F4F6EE" bob={4} />

        {/* ── In the water ── */}
        {[1, 2, 3, 4].map((i) => {
          const y = POOL.y0 + i * LANES.w;
          return (
            <g key={i}>
              <animateTransform attributeName="transform" type="translate" values="0 0;0 1.6;0 0" dur="2s" begin={`-${i * 0.4}s`} repeatCount="indefinite" {...spline} />
              {Array.from({ length: 23 }, (_, k) => {
                const [fx, fy] = S([LANES.x0 + 0.05 + k * 0.345, y, -0.12]);
                return <circle key={k} cx={r1(fx)} cy={r1(fy)} r="4.4" fill={k < 4 || k > 18 ? p.cap : k % 2 ? '#F6FFFC' : shade(p.deep, 0.1)} stroke={INK} strokeWidth="0.8" />;
              })}
            </g>
          );
        })}
        <polyline points={poly([[5.0, POOL.y0, -0.1], [5.0, D, -0.1]])} stroke="#F6FFFC" strokeWidth="3" strokeDasharray="7 6" opacity="0.85" />
        <LaneSwimmer lane={0} cap="#F4F6EE" dur={8} offset={1.1} p={p} />
        <LaneSwimmer lane={1} cap={shade(p.deep, 0.25)} dur={8} offset={5.4} p={p} />
        <Diver p={p} />
        <LaneSwimmer lane={2} cap="#FFD66B" dur={8} offset={2.9} p={p} />
        {/* Swim ring adrift in the deep end */}
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;16 5;0 0" dur={`${LOOP}s`} repeatCount="indefinite" {...spline} />
          {(() => {
            const [rx, ry] = S([3.1, 9.5, -0.1]);
            return (
              <g transform={`translate(${rx} ${ry}) scale(1 0.58)`}>
                <ellipse cy="9" rx="27" ry="27" fill={p.deep} opacity="0.5" />
                <circle r="20" fill="none" stroke={INK} strokeWidth="15.5" />
                <circle r="20" fill="none" stroke="#F6FFFC" strokeWidth="13" />
                <circle r="20" fill="none" stroke={p.cap} strokeWidth="13" strokeDasharray="15.7 15.7" />
                <path d="M-17,-13 a21,21 0 0 1 14,-8" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.8" />
              </g>
            );
          })()}
        </g>
        <LaneSwimmer lane={3} cap={p.cap} dur={8} offset={6.6} p={p} />
        <LaneSwimmer lane={4} cap="#F4F6EE" dur={8} offset={3.7} p={p} />

        {/* ── Under the surface: the cut face ── */}
        <polygon points={poly(section)} fill="url(#sl-cut)" stroke={INK} strokeWidth="1.4" />
        <g clipPath="url(#sl-section)">
          <g stroke={shade(p.water, 0.3)} strokeWidth="1" opacity="0.22">
            {Array.from({ length: 24 }, (_, i) => <polyline key={i} points={poly([[1.6 + i * 0.5, D, 0], [1.6 + i * 0.5, D, -3.9]])} />)}
            {[-0.8, -1.3, -1.8, -2.3, -2.8, -3.3].map((z) => <polyline key={z} points={poly([[1.6, D, z], [13, D, z]])} />)}
          </g>
          {[2.6, 8.4, 11.6].map((x, i) => {
            const [lx, ly] = S([x, D, i ? -1.0 : -1.7]);
            return (
              <g key={x}>
                <circle cx={lx} cy={ly} r="74" fill="url(#sl-lamp)" opacity="0.8">
                  <animate attributeName="opacity" values="0.6;0.95;0.6" dur="4s" begin={`-${i * 1.2}s`} repeatCount="indefinite" />
                </circle>
                <polygon points={disc('y', D, x, i ? -1.0 : -1.7, 0.2)} fill="#FFFFFF" />
              </g>
            );
          })}
          {/* Shafts of light leaning down from the surface. */}
          {[3.6, 6.2, 9.9, 12].map((x, i) => (
            <polygon key={x} points={poly([[x, D, -0.2], [x + 0.55, D, -0.2], [x - 0.5, D, -3.6], [x - 1.5, D, -3.6]])} fill="#fff" opacity="0.12">
              <animate attributeName="opacity" values="0.04;0.2;0.04" dur={`${i % 2 ? 4 : 2}s`} begin={`-${i * 0.7}s`} repeatCount="indefinite" />
            </polygon>
          ))}
          {/* Someone following the wall down, and the brick they are after. */}
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0;-34 26;0 0" dur={`${LOOP}s`} repeatCount="indefinite" {...spline} />
            {(() => {
              const [ux, uy] = S([5.1, D, -1.75]);
              return (
                <g transform={`translate(${ux} ${uy}) rotate(140)`} strokeLinecap="round">
                  <path d="M-12,-2 L-36,-7 M-12,3 L-36,8" stroke="#C99C86" strokeWidth="5.5">
                    <animate attributeName="d" values="M-12,-2 L-36,-9 M-12,3 L-36,10;M-12,-2 L-36,2 M-12,3 L-36,0;M-12,-2 L-36,-9 M-12,3 L-36,10" dur="1s" repeatCount="indefinite" />
                  </path>
                  <path d="M10,0 L34,-3" stroke="#C99C86" strokeWidth="5" />
                  <rect x="-15" y="-7" width="25" height="14" rx="7" fill={DARK} />
                  <circle cx="16" r="7" fill={p.cap} {...line} />
                </g>
              );
            })()}
          </g>
          {(() => {
            const [bx, by] = S([3.35, D, -3.8]);
            return <g transform={`translate(${bx} ${by}) matrix(${C30} 0.5 0 1 0 0)`}><rect x="-15" y="-17" width="30" height="16" rx="3" fill={DARK} /><rect x="-15" y="-19" width="30" height="16" rx="3" fill={shade(p.cap, -0.1)} {...line} /></g>;
          })()}
          {Array.from({ length: 12 }, (_, i) => {
            const [bx, by] = S([i < 6 ? 4.1 + rand(i) * 0.7 : 8 + rand(i) * 4, D, i < 6 ? -2.6 : -1.7]);
            const d = i % 2 ? 2 : 4;
            return (
              <circle key={i} cx={bx} cy={by} r={r1(1.6 + rand(i * 3) * 2.6)} fill="none" stroke="#fff" strokeWidth="1.3">
                <animate attributeName="cy" values={`${r1(by)};${r1(by - (i < 6 ? 88 : 54))}`} dur={`${d}s`} begin={`-${(rand(i * 7) * d).toFixed(2)}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" values="0;0.9;0" dur={`${d}s`} begin={`-${(rand(i * 7) * d).toFixed(2)}s`} repeatCount="indefinite" />
              </circle>
            );
          })}
        </g>
        <polyline points={poly([[POOL.x0, D, -0.22], [POOL.x1, D, -0.22]])} stroke={foam} strokeWidth="4" strokeLinecap="round" />
        {/* Depth marks painted on the cut concrete. */}
        {([['5M', 0.22, -0.95], ['1M', 13.22, -0.95]] as const).map(([t, x, z]) => {
          const [mx, my] = S([x, D, z]);
          return <text key={t} transform={`translate(${mx} ${my}) matrix(${C30} 0.5 0 1 0 0)`} fontFamily="'Archivo Black','Arial Black',sans-serif" fontSize="27" fill={shade(c, 0.5)} textLength={42} lengthAdjust="spacingAndGlyphs">{t}</text>;
        })}

        {/* ── Right-hand deck: lifeguard, bench, towels ── */}
        {(() => {
          const [lx, ly] = S([13.9, 6.3, 0]);
          const legs = shade(p.cap, -0.05);
          return (
            <g strokeLinecap="round" strokeLinejoin="round">
              <ellipse cx={lx} cy={ly} rx="24" ry="11" fill={DARK} opacity="0.35" />
              <path d={`M${lx - 20},${ly + 2} L${lx - 12},${ly - 74} M${lx + 20},${ly + 2} L${lx + 12},${ly - 74} M${lx - 6},${ly - 9} L${lx - 7},${ly - 70} M${lx + 8},${ly - 9} L${lx + 7},${ly - 70}`} stroke={DARK} strokeWidth="6" />
              <path d={`M${lx - 20},${ly + 2} L${lx - 12},${ly - 74} M${lx + 20},${ly + 2} L${lx + 12},${ly - 74}`} stroke={legs} strokeWidth="4" />
              {[16, 32, 48].map((k) => <path key={k} d={`M${lx - 18 + k / 10},${ly - k} H${lx + 18 - k / 10}`} stroke={legs} strokeWidth="3.4" />)}
              <path d={`M${lx - 18},${ly - 70} L${lx},${ly - 60} L${lx + 18},${ly - 70} L${lx},${ly - 80} Z`} fill={shade(c, 0.4)} {...line} />
              <path d={`M${lx},${ly - 80} L${lx + 18},${ly - 70} V${ly - 106} L${lx},${ly - 116} Z`} fill={legs} {...line} />
              <path d={`M${lx - 4},${ly - 74} L${lx - 16},${ly - 68} L${lx - 16},${ly - 54}`} stroke="#E8B796" strokeWidth="5" fill="none" />
              <rect x={lx - 9} y={ly - 99} width="15" height="25" rx="6" fill="#F4F6EE" {...line} />
              <g>
                <animateTransform attributeName="transform" type="translate" values="0 0;-2.4 0.6;0 0" dur="4s" repeatCount="indefinite" {...spline} />
                <circle cx={lx - 2} cy={ly - 107} r="7.4" fill="#E8B796" {...line} />
                <path d={`M${lx - 10},${ly - 108} a8,8 0 0 1 16,0 L${lx + 6},${ly - 107} H${lx - 15} Z`} fill={p.deep} {...line} strokeWidth={1} />
              </g>
            </g>
          );
        })()}
        <IsoBox x={13.55} y={8.3} w={0.65} d={1.7} h={0.36} color={shade(c, 0.05)} u={U} ink={{ stroke: INK }} />
        <polygon points={poly([[13.55, 8.7, 0.37], [14.2, 8.7, 0.37], [14.2, 9.3, 0.37], [13.55, 9.3, 0.37]])} fill={p.cap} {...line} />
        <polygon points={poly([[14.2, 8.7, 0.37], [14.2, 9.3, 0.37], [14.2, 9.3, -0.02], [14.2, 8.7, -0.02]])} fill={shade(p.cap, -0.2)} {...line} />
        <Person x={0.75} y={7.1} suit={p.deep} cap="#FFD66B" skin="#8A5A42" bob={2} />

        {/* ── Light and steam on top ── */}
        <Floodlight x={14.2} y={0.5} h={7.2} p={p} aim={[[7, 5, 0], [13, 5, 0], [12.6, 10.6, 0]]} />
        <Floodlight x={0.5} y={10.1} h={5.6} p={p} aim={[[3, 6, 0], [9.5, 8, 0], [7.5, 10.9, 0]]} />
        {Array.from({ length: 10 }, (_, i) => {
          const [sx, sy] = S([3 + rand(i * 3.1) * 9, 5 + rand(i * 8.3) * 5.4, 0.2]);
          const d = i % 2 ? 8 : 4;
          const b = `-${(rand(i * 5.7) * d).toFixed(2)}s`;
          return (
            <ellipse key={i} cx={sx} cy={sy} rx="36" ry="13" fill="#FFFFFF" opacity="0" filter="url(#sl-blur)">
              <animateTransform attributeName="transform" type="translate" values={`0 0;${i % 2 ? 26 : -20} -92`} dur={`${d}s`} begin={b} repeatCount="indefinite" />
              <animate attributeName="opacity" values={`0;${p.night ? 0.24 : 0.3};0`} dur={`${d}s`} begin={b} repeatCount="indefinite" />
            </ellipse>
          );
        })}
      </g>
    </svg>
  );
}
