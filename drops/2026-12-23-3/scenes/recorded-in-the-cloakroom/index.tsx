import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Recorded in the Cloakroom',
  description:
    'Landing-page hero: a nightclub cloakroom that doubles as a podcast studio. Coats ride a motorised rail, host and guest talk at the mic desk, a printer spools the episode out as a waveform ticket, and the mirror ball throws spots. ON AIR double-flashes as a new ticket pops up. Loops seamlessly.',
  tags: ['hero', 'isometric', 'podcast', 'studio', 'nightclub', 'animated svg'],
};

// Every SMIL duration divides this loop (8, 4, 2, 1, 0.5 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 8 };

export const schema = z.object({
  sign: text('Neon sign').default('COAT CHECK'),
  air: text('Light box').default('ON AIR'),
  ticketNo: text('Ticket number').default('001'),
  backdrop: color('Backdrop').default('#12001F'),
  glow: color('Backdrop glow').default('#5A129C'),
  wall: color('Wall').default('#4B1680'),
  floorA: color('Floor tile 1').default('#3A1166'),
  floorB: color('Floor tile 2').default('#7A3BB8'),
  wood: color('Furniture').default('#F0C9FF'),
  coat1: color('Coat 1').default('#FF2E88'),
  coat2: color('Coat 2').default('#8F5BFF'),
  coat3: color('Coat 3').default('#FBEFFF'),
  coat4: color('Coat 4').default('#22C7E8'),
  neon: color('Neon').default('#FF2E88'),
  light: color('Club light').default('#D07BFF'),
  ticket: color('Ticket').default('#FFD600'),
  ink: color('Outline').default('#16022A'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'house-lights': { backdrop: '#F3E6FB', glow: '#FFFFFF', wall: '#D9B8F2', floorA: '#F7ECFF', floorB: '#C99BEA', wood: '#FFFFFF', light: '#FFF2B8', ink: '#2A0B45', coat3: '#FFD9EA' },
  acid: { backdrop: '#0B0B0B', glow: '#24402A', wall: '#262B28', floorA: '#171917', floorB: '#3C443E', wood: '#E9F5DC', coat1: '#C6FF00', coat2: '#FF00E5', coat3: '#F0FFE0', coat4: '#00C8D8', neon: '#C6FF00', light: '#9BFF5A', ticket: '#C6FF00', ink: '#050605' },
  dusk: { backdrop: '#2B1B2E', glow: '#A8476A', wall: '#7B3B5C', floorA: '#5B2C4A', floorB: '#C9705E', wood: '#FFE9D6', coat1: '#FF8E5E', coat2: '#8C4FA0', coat3: '#FFE9D6', coat4: '#4FA3A5', neon: '#FFD27F', light: '#FFB27A', ticket: '#FFD27F', ink: '#24101F' },
  riso: { backdrop: '#F4EFE6', glow: '#FFFFFF', wall: '#6FB3DB', floorA: '#F4EFE6', floorB: '#FFB3DC', wood: '#FFFDF7', coat1: '#FF48B0', coat2: '#0078BF', coat3: '#FFFFFF', coat4: '#FFE800', neon: '#FF48B0', light: '#FFF6A8', ticket: '#FFE800', ink: '#1F2A6B' },
};

type P = z.infer<typeof schema>;

const U = 44;
const LOOP = scene.loop;
const OX = 524;
const OY = 322;
const ROOM = { x: 14, y: 10, h: 6.3 };
const C30 = Math.cos(Math.PI / 6);
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const n2 = (v: number) => v.toFixed(2);
/** Local 2D drawing (x right, y down) placed on a wall plane. left: y = const, right: x = const, floor: z = const. */
const plane = (kind: 'left' | 'right' | 'floor', p: P3) => {
  const [x, y] = S(p);
  const m = kind === 'left' ? [C30, 0.5, 0, 1] : kind === 'right' ? [-C30, 0.5, 0, 1] : [C30, 0.5, -C30, 0.5];
  return `matrix(${m.map((v) => v.toFixed(4)).join(' ')} ${n2(x)} ${n2(y)})`;
};
const spline = { calcMode: 'spline', keyTimes: '0;0.5;1', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1' } as const;

// ---- The motorised rail ------------------------------------------------------
const RAIL = { x0: 1.6, x1: 12, y0: 1.05, y1: 2.65, z: 4.25 };
const SLOTS = 16;
const STEP = 2; // seconds for a coat to reach the next slot
/** Point on the stadium-shaped track, s in 0..1. Front run first, then back. */
function track(s: number): [number, number] {
  const L = RAIL.x1 - RAIL.x0;
  const r = (RAIL.y1 - RAIL.y0) / 2;
  const cy = (RAIL.y0 + RAIL.y1) / 2;
  const arc = Math.PI * r;
  let d = (((s % 1) + 1) % 1) * (2 * L + 2 * arc);
  if (d < L) return [RAIL.x0 + d, RAIL.y1];
  d -= L;
  if (d < arc) return [RAIL.x1 + Math.sin(d / r) * r, cy + Math.cos(d / r) * r];
  d -= arc;
  if (d < L) return [RAIL.x1 - d, RAIL.y0];
  d -= L;
  return [RAIL.x0 - Math.sin(d / r) * r, cy - Math.cos(d / r) * r];
}

/**
 * One slot of the rail. Its coat glides to the next slot and snaps back while the
 * colour steps on by one, so the coats appear to circulate and the draw order never changes.
 */
function CoatSlot({ j, p }: { j: number; p: P }) {
  const colors = [p.coat1, p.coat2, p.coat3, p.coat4];
  const at = Array.from({ length: 7 }, (_, k) => {
    const [x, y] = track((j + k / 6) / SLOTS);
    return S([x, y, RAIL.z]).map(n2).join(' ');
  });
  const steps = LOOP / STEP;
  const hue = (k: number) => colors[(((j - k) % 4) + 4) % 4];
  const w = 1.36 * U;
  const h = 2.95 * U;
  const line = { stroke: p.ink, strokeWidth: 1.6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  return (
    <g transform={`translate(${at[0]})`}>
      <animateTransform attributeName="transform" type="translate" values={at.join(';')} dur={`${STEP}s`} repeatCount="indefinite" />
      <g transform={`matrix(${-C30} 0.5 0 1 0 0)`} color={hue(0)}>
        <animate attributeName="color" values={Array.from({ length: steps }, (_, k) => hue(k)).join(';')} calcMode="discrete" dur={`${LOOP}s`} repeatCount="indefinite" />
        <path d="M0,16 V6 Q7,3 6,-3 Q4,-8 -3,-6" fill="none" stroke={shade(p.wood, -0.1)} strokeWidth={2.6} strokeLinecap="round" />
        {/* body, sleeves, lapels */}
        <path d={`M${-w * 0.16},16 L${-w * 0.42},26 Q${-w * 0.56},50 ${-w * 0.5},${h * 0.66} L${-w * 0.36},${h * 0.66} L${-w * 0.36},${h} Q0,${h + 6} ${w * 0.36},${h} L${w * 0.36},${h * 0.66} L${w * 0.5},${h * 0.66} Q${w * 0.56},50 ${w * 0.42},26 L${w * 0.16},16 Q0,24 ${-w * 0.16},16 Z`} fill="currentColor" {...line} />
        <path d={`M${w * 0.36},${h * 0.66} L${w * 0.36},34 M${-w * 0.36},${h * 0.66} L${-w * 0.36},34`} fill="none" {...line} strokeWidth={1.2} opacity={0.7} />
        <path d={`M0,24 L0,${h + 2} L${w * 0.36},${h} L${w * 0.36},34 L${w * 0.16},17 Z`} fill={p.ink} opacity={0.18} />
        <path d={`M${-w * 0.16},16 L0,46 L${w * 0.16},16 Q0,24 ${-w * 0.16},16 Z`} fill={p.ink} opacity={0.45} />
        <path d={`M0,46 L0,${h}`} {...line} strokeWidth={1.2} fill="none" opacity={0.75} />
        {[0.5, 0.64, 0.78].map((k) => (
          <circle key={k} cx={-4} cy={h * k} r={1.7} fill={p.ink} opacity={0.8} />
        ))}
        {/* numbered cloakroom tag */}
        <rect x={w * 0.1} y={30} width={9} height={13} rx={1.5} fill={p.ticket} stroke={p.ink} strokeWidth={1} transform={`rotate(8 ${w * 0.1} 30)`} />
      </g>
    </g>
  );
}

// ---- People ------------------------------------------------------------------
function Person({ x, y, flip, shirt, skin, hair, p, talk }: { x: number; y: number; flip?: boolean; shirt: string; skin: string; hair: 'bun' | 'crop'; p: P; talk: number }) {
  const [sx, sy] = S([x, y, 1.25]);
  const line = { stroke: p.ink, strokeWidth: 1.8, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  const b = `-${talk}s`;
  return (
    <g transform={`translate(${n2(sx)} ${n2(sy)}) scale(${flip ? -1.12 : 1.12} 1.12)`}>
      {/* torso and arms resting on the desk */}
      <path d="M-34,14 C-38,-26 -30,-50 -10,-54 H10 C30,-50 38,-26 34,14 Z" fill={shirt} {...line} />
      <path d="M8,14 C18,-10 16,-36 10,-54 C30,-50 38,-26 34,14 Z" fill={p.ink} opacity={0.18} />
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0.6 -2.4;0 0;-0.6 -1;0 0" dur="2s" begin={b} repeatCount="indefinite" />
        <rect x={-7} y={-66} width={14} height={16} rx={5} fill={shade(skin, -0.16)} {...line} />
        {hair === 'bun' && <circle cx={-12} cy={-110} r={11} fill={p.ink} />}
        <path d="M-21,-86 C-21,-108 21,-108 21,-86 C21,-68 12,-60 1,-60 C-12,-60 -21,-68 -21,-86 Z" fill={skin} {...line} />
        {hair === 'bun' ? <path d="M-22,-82 C-26,-114 24,-116 22,-88 C12,-90 6,-98 2,-100 C-4,-92 -14,-92 -22,-82 Z" fill={p.ink} /> : <path d="M-22,-84 C-25,-114 25,-114 22,-86 C20,-94 14,-97 0,-97 C-14,-97 -20,-94 -22,-84 Z" fill={shade(p.coat1, -0.45)} {...line} strokeWidth={1} />}
        {/* face, turned toward the other mic */}
        <g>
          <animate attributeName="opacity" values="1;1;0;1;1" keyTimes="0;0.6;0.62;0.64;1" dur="4s" begin={b} repeatCount="indefinite" />
          <circle cx={4} cy={-82} r={2.2} fill={p.ink} />
          <circle cx={15} cy={-82} r={2.2} fill={p.ink} />
        </g>
        <ellipse cx={10} cy={-71} rx={4} ry={2.4} fill={shade(p.coat1, -0.55)}>
          {/* talks for half the loop, listens for the other half */}
          <animate attributeName="ry" values="1;4;1.6;4.4;1.2;3.6;1;1;1;1;1;1;1" dur="4s" begin={b} repeatCount="indefinite" />
        </ellipse>
        {/* headphones */}
        <path d="M-17,-84 C-20,-118 22,-118 19,-90" fill="none" stroke={p.ink} strokeWidth={8} strokeLinecap="round" />
        <path d="M-17,-84 C-20,-118 22,-118 19,-90" fill="none" stroke={p.neon} strokeWidth={5} strokeLinecap="round" />
        <rect x={-25} y={-92} width={14} height={21} rx={6.5} fill={p.neon} {...line} />
      </g>
    </g>
  );
}

/** Desk mic on a short boom; `dir` is the side it leans to. */
function Mic({ x, y, dir, p, begin }: { x: number; y: number; dir: 1 | -1; p: P; begin: string }) {
  const [bx, by] = S([x, y, 1.42]);
  // The head stops below the chin, so the face stays clear.
  const hx = bx + dir * 32;
  const hy = by - 58;
  const line = { stroke: p.ink, strokeWidth: 1.6, strokeLinejoin: 'round' as const };
  return (
    <g>
      <ellipse cx={bx} cy={by} rx={13} ry={7} fill={shade(p.ink, 0.2)} {...line} />
      <path d={`M${bx},${by} L${bx - dir * 10},${by - 34} L${hx},${hy}`} fill="none" stroke={p.ink} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
      <path d={`M${bx},${by} L${bx - dir * 10},${by - 34} L${hx},${hy}`} fill="none" stroke={shade(p.wood, -0.12)} strokeWidth={3.6} strokeLinejoin="round" strokeLinecap="round" />
      <g transform={`rotate(${dir * -24} ${hx} ${hy})`}>
        <rect x={hx - 9} y={hy - 26} width={18} height={34} rx={9} fill={shade(p.wood, 0.25)} {...line} />
        <path d={`M${hx - 9},${hy - 8} h18`} stroke={p.neon} strokeWidth={5} />
        {[-20, -15].map((k) => (
          <path key={k} d={`M${hx - 5},${hy + k} h10`} stroke={p.ink} strokeWidth={1.3} opacity={0.6} />
        ))}
      </g>
      {[0, 1].map((k) => (
        <path key={k} d={`M${hx + dir * 18},${hy - 24} q${dir * 7},12 0,24`} fill="none" stroke={p.ticket} strokeWidth={3} strokeLinecap="round" opacity={0}>
          <animate attributeName="opacity" values="0;1;0;0;0" keyTimes="0;0.12;0.4;0.5;1" dur="1s" begin={`-${k * 0.5}s`} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values={`${-dir * 4} 0;${dir * 14} 0`} dur="1s" begin={`-${k * 0.5}s`} repeatCount="indefinite" />
          <animate attributeName="visibility" values="visible;hidden" calcMode="discrete" dur="4s" begin={begin} repeatCount="indefinite" />
        </path>
      ))}
    </g>
  );
}

/** The episode coming out of the printer: a ticket strip along the floor with a marching waveform. */
function Strip({ p }: { p: P }) {
  const y0 = 8.15;
  const x1 = 11.1;
  const x0 = 2.7;
  const wpx = 0.95 * U;
  const len = (x1 - x0) * U;
  const period = 4 * U;
  const bars: ReactNode[] = [];
  for (let k = -1; k < len / period + 1; k++) {
    bars.push(<line key={`t${k}`} x1={-k * period} x2={-k * period} y1={3} y2={wpx - 3} stroke={p.ink} strokeWidth={2} strokeDasharray="4 4" />);
    for (let i = 0; i < 13; i++) {
      const h = (6 + 26 * rand(i * 3.3 + 2)) * Math.sin(((i + 1) / 14) * Math.PI) ** 0.5;
      bars.push(<rect key={`${k}-${i}`} x={-k * period - 20 - i * 11.2} y={wpx / 2 - h / 2} width={5.5} height={h} rx={2} fill={p.ink} />);
    }
  }
  return (
    <g>
      <polygon points={poly([[x0, y0 + 0.15, 0], [x1, y0 + 0.15, 0], [x1, y0 + 1.12, 0], [x0, y0 + 1.12, 0]])} fill={p.ink} opacity={0.35} filter="url(#rc-blur)" />
      <g transform={plane('floor', [x1, y0, 0.05])}>
        <clipPath id="rc-strip">
          <path d={`M0,0 H${-len} l-14,${wpx / 6} l14,${wpx / 6} l-14,${wpx / 6} l14,${wpx / 6} l-14,${wpx / 6} l14,${wpx / 6} H0 Z`} />
        </clipPath>
        <path d={`M0,0 H${-len} l-14,${wpx / 6} l14,${wpx / 6} l-14,${wpx / 6} l14,${wpx / 6} l-14,${wpx / 6} l14,${wpx / 6} H0 Z`} fill={p.ticket} stroke={p.ink} strokeWidth={1.6} strokeLinejoin="round" />
        <g clipPath="url(#rc-strip)">
          <g>
            <animateTransform attributeName="transform" type="translate" values={`0 0;${-period} 0`} dur="4s" repeatCount="indefinite" />
            {bars}
          </g>
        </g>
      </g>
    </g>
  );
}

export default function RecordedInTheCloakroom(p: P) {
  const INK = { stroke: p.ink, strokeWidth: 1.5 };
  const dark = parseInt(p.backdrop.slice(1, 3), 16) < 90;
  // A light neon (lime, amber) needs dark lettering on the light box.
  const brightNeon = parseInt(p.neon.slice(3, 5), 16) > 160;
  const MOMENT = 0.52;
  const kt = (...t: number[]) => t.map((v) => v.toFixed(3)).join(';');

  // Front-to-back order of the rail: back run, then ends, then front run; larger x is nearer.
  const slots = Array.from({ length: SLOTS }, (_, j) => ({ j, at: track((j + 0.5) / SLOTS) }));
  const mid = (RAIL.y0 + RAIL.y1) / 2;
  const back = slots.filter((s) => s.at[1] < mid).sort((a, b) => a.at[0] - b.at[0]);
  const front = slots.filter((s) => s.at[1] >= mid).sort((a, b) => a.at[0] - b.at[0]);
  const railLine = (from: number, to: number) =>
    Array.from({ length: 49 }, (_, i) => {
      const [x, y] = track(from + ((to - from) * i) / 48);
      return S([x, y, RAIL.z]).map(n2).join(',');
    }).join(' ');
  const perim = 2 * (RAIL.x1 - RAIL.x0) + Math.PI * (RAIL.y1 - RAIL.y0);
  const frontEnd = (RAIL.x1 - RAIL.x0) / perim;
  const Rail = ({ a, b }: { a: number; b: number }) => (
    <>
      <polyline points={railLine(a, b)} fill="none" stroke={p.ink} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={railLine(a, b)} fill="none" stroke={shade(p.wood, -0.05)} strokeWidth={5.4} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={railLine(a, b)} fill="none" stroke={p.ink} strokeOpacity={0.45} strokeWidth={5.4} strokeDasharray="2 12">
        <animate attributeName="stroke-dashoffset" values="0;-70" dur="2s" repeatCount="indefinite" />
      </polyline>
    </>
  );

  const signC = S([5.2, 0.05, 5.15]);
  const ball = S([7.2, 5.2, 6.7]);
  const printer = S([11.6, 7.7, 1.6]);
  const hall = dark ? 'screen' : 'soft-light';

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <radialGradient id="rc-bg" cx="0.5" cy="0.45" r="0.66">
          <stop offset="0" stopColor={p.glow} />
          <stop offset="1" stopColor={p.backdrop} />
        </radialGradient>
        <linearGradient id="rc-wallL" x1="0" x2="1" y1="0" y2="0.6">
          <stop offset="0" stopColor={shade(p.wall, -0.1)} />
          <stop offset="0.45" stopColor={shade(p.wall, 0.14)} />
          <stop offset="1" stopColor={shade(p.wall, -0.18)} />
        </linearGradient>
        <linearGradient id="rc-beam" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={p.light} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.light} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="rc-beam2" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={p.neon} stopOpacity="0.5" />
          <stop offset="1" stopColor={p.neon} stopOpacity="0" />
        </linearGradient>
        <radialGradient id="rc-pool">
          <stop offset="0" stopColor={p.light} stopOpacity="0.75" />
          <stop offset="1" stopColor={p.light} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="rc-ball" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.5" stopColor={shade(p.light, 0.1)} />
          <stop offset="1" stopColor={shade(p.light, -0.6)} />
        </radialGradient>
        <filter id="rc-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <filter id="rc-glow" x="-40%" y="-80%" width="180%" height="260%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <clipPath id="rc-floor">
          <polygon points={poly([[0, 0, 0], [ROOM.x, 0, 0], [ROOM.x, ROOM.y, 0], [0, ROOM.y, 0]])} />
        </clipPath>
        <clipPath id="rc-ballclip">
          <circle r={34} />
        </clipPath>
      </defs>

      <rect width="1200" height="900" fill="url(#rc-bg)" />
      {Array.from({ length: 34 }, (_, i) => (
        <circle key={i} cx={rand(i * 2.7 + 1) * 1200} cy={rand(i * 5.3 + 2) * 900} r={1.4 + rand(i * 1.9) * 3} fill={i % 3 ? p.light : p.neon} opacity={0.5}>
          <animate attributeName="opacity" values="0.1;0.7;0.1" dur={`${[2, 4, 8][i % 3]}s`} begin={`-${n2(rand(i * 9.1) * 4)}s`} repeatCount="indefinite" />
        </circle>
      ))}

      <g transform={`translate(${OX} ${OY})`}>
        {/* ── Shell: slab, floor, two walls ── */}
        <polygon points={poly([[0.2, 0.2, -0.8], [14.2, 0.2, -0.8], [14.2, 10.2, -0.8], [0.2, 10.2, -0.8]])} fill={p.ink} opacity={dark ? 0.6 : 0.32} filter="url(#rc-blur)" />
        <polygon points={poly([[0, 10, -0.55], [14, 10, -0.55], [14, 10, 0], [0, 10, 0]])} fill={shade(p.floorA, -0.35)} {...INK} />
        <polygon points={poly([[14, 0, -0.55], [14, 10, -0.55], [14, 10, 0], [14, 0, 0]])} fill={shade(p.floorA, -0.15)} {...INK} />
        <polyline points={poly([[0, 10, -0.28], [14, 10, -0.28], [14, 0, -0.28]])} fill="none" stroke={p.neon} strokeWidth={3.5} strokeLinejoin="round">
          <animate attributeName="opacity" values="1;0.55;1" dur="1s" repeatCount="indefinite" />
        </polyline>
        {Array.from({ length: 70 }, (_, i) => {
          const tx = (i % 7) * 2;
          const ty = Math.floor(i / 7);
          return [0, 1].map((k) => {
            const x = tx + ((ty + k) % 2);
            return <polygon key={`${i}${k}`} points={poly([[x, ty, 0], [x + 1, ty, 0], [x + 1, ty + 1, 0], [x, ty + 1, 0]])} fill={k ? p.floorA : p.floorB} />;
          });
        })}
        <polygon points={poly([[0, 0, 0], [14, 0, 0], [14, 10, 0], [0, 10, 0]])} fill="none" {...INK} />

        {/* left wall (x = 0) and back wall (y = 0) with padded panels */}
        <polygon points={poly([[0, 0, 0], [0, 10, 0], [0, 10, ROOM.h], [0, 0, ROOM.h]])} fill={shade(p.wall, -0.3)} {...INK} />
        <polygon points={poly([[0, 0, 0], [14, 0, 0], [14, 0, ROOM.h], [0, 0, ROOM.h]])} fill="url(#rc-wallL)" {...INK} />
        <g stroke={p.ink} strokeOpacity={0.35} strokeWidth={1.3}>
          {Array.from({ length: 13 }, (_, i) => (
            <polyline key={i} points={poly([[i + 1, 0, 0.35], [i + 1, 0, 4.6]])} />
          ))}
          <polyline points={poly([[0, 0, 4.6], [14, 0, 4.6]])} strokeOpacity={0.7} />
          <polyline points={poly([[0, 0, 4.6], [0, 10, 4.6]])} strokeOpacity={0.7} />
        </g>
        <polygon points={poly([[0, 0, 0], [14, 0, 0], [14, 0, 0.35], [0, 0, 0.35]])} fill={p.ink} opacity={0.55} />
        <polygon points={poly([[0, 0, 0], [0, 10, 0], [0, 10, 0.35], [0, 0, 0.35]])} fill={p.ink} opacity={0.6} />
        {/* wall caps */}
        <polygon points={poly([[-0.3, -0.3, ROOM.h], [14, -0.3, ROOM.h], [14, 0, ROOM.h], [0, 0, ROOM.h], [0, 10, ROOM.h], [-0.3, 10, ROOM.h]])} fill={shade(p.wall, 0.35)} {...INK} />
        <polygon points={poly([[14, -0.3, 0], [14, 0, 0], [14, 0, ROOM.h], [14, -0.3, ROOM.h]])} fill={shade(p.wall, 0.1)} {...INK} />
        <polygon points={poly([[-0.3, 10, 0], [0, 10, 0], [0, 10, ROOM.h], [-0.3, 10, ROOM.h]])} fill={shade(p.wall, -0.1)} {...INK} />

        {/* neon sign on the back wall */}
        <g transform={plane('left', [5.2, 0.04, 4.88])} textAnchor="middle" fontFamily={FONTS.dela} fontSize={p.sign.length > 11 ? 36 : 45} letterSpacing="1">
          <text fill={p.neon} filter="url(#rc-glow)" opacity={0.95}>
            {p.sign}
            <Flicker dur={4} seed={3} low={0.45} />
          </text>
          <text fill={dark ? shade(p.neon, 0.62) : p.neon} stroke={dark ? p.neon : p.ink} strokeWidth={dark ? 1.4 : 5} strokeLinejoin="round" paintOrder="stroke">
            {p.sign}
            <Flicker dur={4} seed={3} low={0.7} />
          </text>
        </g>
        <ellipse cx={signC[0]} cy={signC[1] + 6} rx={250} ry={54} fill={p.neon} opacity={dark ? 0.2 : 0.08} filter="url(#rc-glow)" transform={`rotate(30 ${signC[0]} ${signC[1]})`} />

        {/* ON AIR light box: double-flashes on the moment */}
        <g transform={plane('left', [10.15, 0.05, 5.98])}>
          <rect x={-8} y={-8} width={150} height={58} rx={8} fill={p.neon} filter="url(#rc-glow)" opacity={0.5}>
            <animate attributeName="opacity" values="0.45;0.45;1;0.2;1;0.45;0.45" keyTimes={kt(0, MOMENT, MOMENT + 0.02, MOMENT + 0.045, MOMENT + 0.07, MOMENT + 0.16, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
          </rect>
          <rect width={134} height={42} rx={5} fill={p.neon} stroke={p.ink} strokeWidth={2.4} />
          <rect x={5} y={5} width={124} height={32} rx={3} fill="#FFF7FB" opacity={0.2}>
            <animate attributeName="opacity" values="0.16;0.16;0.75;0.05;0.75;0.16;0.16" keyTimes={kt(0, MOMENT, MOMENT + 0.02, MOMENT + 0.045, MOMENT + 0.07, MOMENT + 0.16, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
          </rect>
          <text x={67} y={31} textAnchor="middle" fontFamily={FONTS.chakra} fontWeight={700} fontSize={p.air.length > 7 ? 20 : 28} letterSpacing="2" fill={brightNeon ? p.ink : '#FFF7FB'}>
            {p.air}
          </text>
        </g>

        {/* pigeonholes for hats and bags on the left wall */}
        {[0, 1, 2].map((r) =>
          [0, 1, 2, 3].map((c) => {
            const y = 3.9 + c * 1.42;
            const zt = 4.15 - r * 1.12;
            const id = r * 4 + c;
            const [cx, cy] = S([0.3, y + 0.64, zt - 0.98]);
            const hue = [p.coat4, p.coat1, p.coat3, p.coat2][(id * 3 + r) % 4];
            return (
              <g key={id}>
                <polygon points={poly([[0, y, zt], [0, y + 1.3, zt], [0, y + 1.3, zt - 1], [0, y, zt - 1]])} fill={p.ink} opacity={0.72} />
                <polygon points={poly([[0, y, zt - 1], [0, y + 1.3, zt - 1], [0.42, y + 1.3, zt - 1], [0.42, y, zt - 1]])} fill={p.wood} {...INK} strokeWidth={1.2} />
                {id % 5 === 0 && (
                  <g stroke={p.ink} strokeWidth={1.4} strokeLinejoin="round">
                    <ellipse cx={cx} cy={cy} rx={21} ry={8} fill={hue} />
                    <path d={`M${cx - 12},${cy - 2} C${cx - 13},${cy - 26} ${cx + 13},${cy - 26} ${cx + 12},${cy - 2} Q${cx},${cy + 4} ${cx - 12},${cy - 2} Z`} fill={hue} />
                    <path d={`M${cx - 12},${cy - 7} Q${cx},${cy} ${cx + 12},${cy - 7}`} fill="none" strokeWidth={4} />
                  </g>
                )}
                {id % 5 === 2 && (
                  <g stroke={p.ink} strokeWidth={1.4} strokeLinejoin="round">
                    <path d={`M${cx - 9},${cy - 18} q9,-14 18,0`} fill="none" strokeWidth={3} />
                    <path d={`M${cx - 15},${cy - 18} L${cx + 15},${cy - 18} L${cx + 18},${cy + 2} Q${cx},${cy + 9} ${cx - 18},${cy + 2} Z`} fill={hue} />
                  </g>
                )}
                {id % 5 === 3 && (
                  <g stroke={p.ink} strokeWidth={1.4}>
                    <ellipse cx={cx} cy={cy - 2} rx={17} ry={8} fill={hue} />
                    <ellipse cx={cx} cy={cy - 9} rx={15} ry={7} fill={shade(hue, -0.2)} />
                    <ellipse cx={cx} cy={cy - 15} rx={13} ry={6} fill={hue} />
                  </g>
                )}
              </g>
            );
          }),
        )}
        <polygon points={poly([[0.42, 3.8, 4.3], [0.42, 9.58, 4.3], [0, 9.58, 4.3], [0, 3.8, 4.3]])} fill={shade(p.wood, 0.2)} {...INK} />

        {/* light pools and mirror-ball spots on the floor */}
        <g clipPath="url(#rc-floor)" style={{ mixBlendMode: hall }}>
          <ellipse cx={S([7, 6, 0])[0]} cy={S([7, 6, 0])[1]} rx={330} ry={170} fill="url(#rc-pool)" opacity={0.8}>
            <animate attributeName="opacity" values="0.6;0.95;0.6" dur="4s" repeatCount="indefinite" {...spline} />
          </ellipse>
          {Array.from({ length: 26 }, (_, i) => {
            const x = rand(i * 4.1 + 3) * 14;
            const y = 3 + rand(i * 7.7 + 1) * 7;
            const [a, b] = S([x, y, 0]);
            const [c, d] = S([x + 2, y - 2, 0]);
            return (
              <ellipse key={i} cx={a} cy={b} rx={17} ry={8.5} fill={i % 3 ? '#FFFFFF' : p.neon} opacity={0}>
                <animate attributeName="opacity" values="0;0.75;0" dur="4s" begin={`-${n2(rand(i * 2.3) * 4)}s`} repeatCount="indefinite" />
                <animate attributeName="cx" values={`${n2(a)};${n2(c)}`} dur="4s" begin={`-${n2(rand(i * 2.3) * 4)}s`} repeatCount="indefinite" />
                <animate attributeName="cy" values={`${n2(b)};${n2(d)}`} dur="4s" begin={`-${n2(rand(i * 2.3) * 4)}s`} repeatCount="indefinite" />
              </ellipse>
            );
          })}
        </g>

        {/* ── Motorised coat rail ── */}
        <polygon points={poly([[1, 0.6, 0.01], [13, 0.6, 0.01], [13.2, 3.5, 0.01], [1.2, 3.5, 0.01]])} fill={p.ink} opacity={0.4} filter="url(#rc-blur)" />
        {[1.6, 12].map((x) => (
          <IsoCylinder key={x} x={x} y={mid} r={0.09} h={RAIL.z} color={p.wood} u={U} ink={INK} />
        ))}
        <Rail a={frontEnd} b={1} />
        {back.map((s) => (
          <CoatSlot key={s.j} j={s.j} p={p} />
        ))}
        <Rail a={0} b={frontEnd} />
        {front.map((s) => (
          <CoatSlot key={s.j} j={s.j} p={p} />
        ))}

        {/* umbrella stand at the end of the rail, left behind since the last rain */}
        {[[13.05, 1.75, p.coat4], [13.3, 1.95, p.coat1], [13.1, 2.2, p.ticket]].map(([x, y, c], i) => {
          const [ux, uy] = S([x as number, y as number, 0.7]);
          return (
            <g key={i} transform={`rotate(${(i - 1) * 7} ${ux} ${uy})`} stroke={p.ink} strokeLinejoin="round" strokeLinecap="round">
              <path d={`M${ux},${uy - 62} v-14 q0,-9 9,-9 q8,0 8,8`} fill="none" strokeWidth={6} />
              <path d={`M${ux},${uy - 62} v-14 q0,-9 9,-9 q8,0 8,8`} fill="none" stroke={p.wood} strokeWidth={3} />
              <path d={`M${ux - 3},${uy - 64} h6 L${ux + 8},${uy} h-16 Z`} fill={c as string} strokeWidth={1.5} />
              <path d={`M${ux},${uy - 60} V${uy}`} strokeWidth={1.1} opacity={0.6} />
            </g>
          );
        })}
        <IsoCylinder x={13.15} y={2} r={0.42} h={0.95} color={shade(p.wall, 0.2)} u={U} ink={INK} />

        {/* flight case for the kit, with a cloakroom tag on it */}
        <polygon points={poly([[11.2, 5.5, 0.02], [12.5, 5.5, 0.02], [12.6, 5.95, 0.02], [11.3, 5.95, 0.02]])} fill={p.ink} opacity={0.45} filter="url(#rc-blur)" />
        <IsoBox x={11.15} y={4} w={1.25} d={1.5} h={0.85} color={shade(p.ink, 0.2)} u={U} ink={INK} />
        <IsoBox x={11.1} y={3.95} z={0.85} w={1.35} d={1.6} h={0.16} color={shade(p.wood, -0.1)} u={U} ink={INK} />
        <g transform={plane('left', [11.42, 5.51, 0.68])}>
          <rect width={30} height={17} rx={2} fill={p.ticket} stroke={p.ink} strokeWidth={1.2} />
          <path d="M6,5 v7 M10,3.5 v10 M14,6 v5 M18,4 v9 M22,6 v5" stroke={p.ink} strokeWidth={1.8} />
        </g>

        {/* ── Speaker stack ── */}
        <polygon points={poly([[0.7, 6.9, 0.02], [2.6, 6.9, 0.02], [2.6, 8.4, 0.02], [0.7, 8.4, 0.02]])} fill={p.ink} opacity={0.4} filter="url(#rc-blur)" />
        <IsoBox x={0.9} y={5.6} w={1.7} d={1.4} h={1.9} color={shade(p.ink, 0.16)} u={U} ink={INK} />
        <IsoBox x={1} y={5.7} z={1.9} w={1.5} d={1.25} h={1.15} color={shade(p.ink, 0.22)} u={U} ink={INK} />
        {[
          { at: [1.75, 7, 0.95] as P3, r: 28 },
          { at: [1.75, 6.95, 2.47] as P3, r: 17 },
        ].map((s, i) => (
          <g key={i} transform={plane('left', s.at)}>
            <circle r={s.r} fill={shade(p.ink, 0.05)} stroke={p.light} strokeWidth={2} />
            <circle r={s.r * 0.72} fill={shade(p.wall, 0.1)} stroke={p.ink} strokeWidth={1.4}>
              <animate attributeName="r" values={`${s.r * 0.66};${s.r * 0.82};${s.r * 0.66}`} keyTimes="0;0.2;1" dur="0.5s" repeatCount="indefinite" />
            </circle>
            <circle r={s.r * 0.3} fill={p.neon} stroke={p.ink} strokeWidth={1.2}>
              <animate attributeName="r" values={`${s.r * 0.26};${s.r * 0.38};${s.r * 0.26}`} keyTimes="0;0.2;1" dur="0.5s" repeatCount="indefinite" />
            </circle>
          </g>
        ))}

        {/* ── Studio desk: people behind, mics and mixer on top ── */}
        <polygon points={poly([[3.6, 4.3, 0.02], [10.6, 4.3, 0.02], [10.6, 7.6, 0.02], [3.6, 7.6, 0.02]])} fill={shade(p.neon, -0.35)} {...INK} />
        <polygon points={poly([[3.85, 4.5, 0.03], [10.35, 4.5, 0.03], [10.35, 7.4, 0.03], [3.85, 7.4, 0.03]])} fill="none" stroke={p.wood} strokeWidth={2} strokeDasharray="7 6" opacity={0.8} />
        <Person x={5.2} y={4.75} shirt={p.coat4} skin="#8A5238" hair="bun" p={p} talk={0} />
        <Person x={8.7} y={4.75} flip shirt={p.coat3} skin="#E9B48C" hair="crop" p={p} talk={2} />
        <polygon points={poly([[4.2, 6.6, 0.04], [10, 6.6, 0.04], [10.2, 7.5, 0.04], [4.4, 7.5, 0.04]])} fill={p.ink} opacity={0.45} filter="url(#rc-blur)" />
        <IsoBox x={4.4} y={5} w={0.35} d={1.6} h={1.2} color={shade(p.wood, -0.2)} u={U} ink={INK} />
        <IsoBox x={9.45} y={5} w={0.35} d={1.6} h={1.2} color={shade(p.wood, -0.2)} u={U} ink={INK} />
        <IsoBox x={4.75} y={5.15} w={4.7} d={1.2} h={1.2} color={shade(p.wall, -0.15)} u={U} ink={INK} />
        <IsoBox x={4.1} y={4.8} z={1.2} w={6} d={1.95} h={0.2} color={p.wood} u={U} ink={INK} />
        {/* the show's ticket on the desk front */}
        <g transform={plane('left', [5.55, 6.36, 1.08])}>
          <path d="M0,0 H124 V11 a6,6 0 0 0 0,12 V34 H0 V23 a6,6 0 0 0 0,-12 Z" fill={p.ticket} stroke={p.ink} strokeWidth={1.6} />
          {Array.from({ length: 15 }, (_, i) => (
            <rect key={i} x={17 + i * 6.2} y={17} width={3.4} height={2} rx={1} fill={p.ink} transform={`translate(0 0)`}>
              <animate attributeName="height" values={`4;${8 + rand(i * 3) * 16};6;${10 + rand(i * 5) * 14};4`} dur="1s" begin={`-${n2(rand(i * 7))}s`} repeatCount="indefinite" />
              <animate attributeName="y" values={`15;${17 - (8 + rand(i * 3) * 16) / 2};14;${17 - (10 + rand(i * 5) * 14) / 2};15`} dur="1s" begin={`-${n2(rand(i * 7))}s`} repeatCount="indefinite" />
            </rect>
          ))}
        </g>
        {/* mixer with live meters */}
        <IsoBox x={6.15} y={5.5} z={1.4} w={2} d={1} h={0.22} color={shade(p.ink, 0.24)} u={U} ink={INK} />
        <g transform={plane('floor', [6.15, 5.5, 1.62])}>
          {Array.from({ length: 7 }, (_, i) => (
            <g key={i}>
              <line x1={9 + i * 11.6} x2={9 + i * 11.6} y1={20} y2={38} stroke={p.ink} strokeWidth={2.6} strokeLinecap="round" />
              <rect x={5.5 + i * 11.6} y={24} width={7} height={5} rx={1.5} fill={i % 3 === 1 ? p.neon : p.wood}>
                <animate attributeName="y" values={`${22 + (i % 4) * 3};${32 - (i % 3) * 4};${22 + (i % 4) * 3}`} dur="4s" begin={`-${i * 0.5}s`} repeatCount="indefinite" />
              </rect>
              <circle cx={9 + i * 11.6} cy={10} r={3.6} fill={i < 5 ? p.ticket : p.neon}>
                <animate attributeName="opacity" values="1;0.25;1;0.6;1" dur="1s" begin={`-${n2(rand(i * 4.4))}s`} repeatCount="indefinite" />
              </circle>
            </g>
          ))}
        </g>
        {/* mugs */}
        {[[4.7, 6.2], [9.55, 6.2]].map(([x, y]) => (
          <IsoCylinder key={x} x={x} y={y} z={1.4} r={0.14} h={0.28} color={p.coat1} u={U} ink={INK} />
        ))}
        <Mic x={5.75} y={5.35} dir={1} p={p} begin="0s" />
        <Mic x={8.65} y={5.35} dir={-1} p={p} begin="-2s" />

        {/* ── The printer and its endless ticket ── */}
        <Strip p={p} />
        <polygon points={poly([[10.8, 9.2, 0.02], [13, 9.2, 0.02], [13, 9.9, 0.02], [10.8, 9.9, 0.02]])} fill={p.ink} opacity={0.45} filter="url(#rc-blur)" />
        <IsoBox x={11} y={7.6} w={1.7} d={1.7} h={1.5} color={p.coat2} u={U} ink={INK} />
        <IsoBox x={11.2} y={7.8} z={1.5} w={1.3} d={1.3} h={0.45} color={shade(p.coat2, 0.25)} u={U} ink={INK} />
        <polygon points={poly([[11, 8.05, 0.1], [11, 9.2, 0.1], [11, 9.2, 0.35], [11, 8.05, 0.35]])} fill={p.ink} />
        <g transform={plane('left', [11.2, 9.31, 1.28])}>
          <rect width={56} height={30} rx={3} fill={p.ink} />
          <text x={28} y={22} textAnchor="middle" fontFamily={FONTS.chakra} fontWeight={700} fontSize={20} fill={p.ticket}>
            {p.ticketNo}
            <Flicker dur={2} seed={8} low={0.5} />
          </text>
          {[0, 1, 2].map((k) => (
            <circle key={k} cx={9 + k * 19} cy={44} r={4.6} fill={[p.neon, p.ticket, p.wood][k]} stroke={p.ink} strokeWidth={1.2}>
              <animate attributeName="opacity" values="1;0.35;1" dur="1s" begin={`-${k * 0.33}s`} repeatCount="indefinite" />
            </circle>
          ))}
        </g>

        {/* rope posts by the entrance */}
        {[[12.9, 4.4], [12.9, 6.6]].map(([x, y]) => (
          <g key={y}>
            <IsoCylinder x={x} y={y} r={0.28} h={0.1} color={p.ticket} u={U} ink={INK} />
            <IsoCylinder x={x} y={y} z={0.1} r={0.07} h={1.35} color={p.ticket} u={U} ink={INK} />
            <circle cx={S([x, y, 1.55])[0]} cy={S([x, y, 1.55])[1]} r={6.5} fill={shade(p.ticket, 0.3)} {...INK} />
          </g>
        ))}
        {(() => {
          const a = S([12.9, 4.4, 1.35]);
          const b = S([12.9, 6.6, 1.35]);
          const d = `M${n2(a[0])},${n2(a[1])} Q${n2((a[0] + b[0]) / 2)},${n2((a[1] + b[1]) / 2 + 46)} ${n2(b[0])},${n2(b[1])}`;
          return (
            <>
              <path d={d} fill="none" stroke={p.ink} strokeWidth={10} strokeLinecap="round" />
              <path d={d} fill="none" stroke={p.neon} strokeWidth={7} strokeLinecap="round" />
            </>
          );
        })()}

        {/* ── Mirror ball and club beams ── */}
        <line x1={ball[0]} x2={ball[0]} y1={-OY} y2={ball[1] - 32} stroke={p.wood} strokeWidth={2.4} opacity={0.8} />
        <g style={{ mixBlendMode: hall }}>
          {[
            { dx: -330, w: 70, f: 'rc-beam', b: 0 },
            { dx: 250, w: 80, f: 'rc-beam2', b: 1 },
            { dx: -40, w: 60, f: 'rc-beam', b: 2 },
            { dx: 420, w: 60, f: 'rc-beam', b: 3 },
          ].map((k, i) => {
            const [bx, by] = [ball[0], ball[1]];
            const at = (s: number) => `${bx - 6},${n2(by)} ${bx + 6},${n2(by)} ${n2(bx + k.dx + s + k.w)},${n2(by + 470)} ${n2(bx + k.dx + s - k.w)},${n2(by + 470)}`;
            return (
              <polygon key={i} points={at(0)} fill={`url(#${k.f})`} opacity={dark ? 0.6 : 0.5}>
                <animate attributeName="points" values={`${at(-50)};${at(60)};${at(-50)}`} dur="8s" begin={`-${k.b * 2}s`} repeatCount="indefinite" {...spline} />
              </polygon>
            );
          })}
        </g>
        <g transform={`translate(${n2(ball[0])} ${n2(ball[1])})`}>
          <circle r={56} fill={p.light} opacity={0.4} filter="url(#rc-glow)" />
          <circle r={34} fill="url(#rc-ball)" stroke={p.ink} strokeWidth={2} />
          <g clipPath="url(#rc-ballclip)">
            {[-24, -12, 0, 12, 24].map((y) => (
              <path key={y} d={`M-34,${y} Q0,${y + 7} 34,${y}`} fill="none" stroke={p.ink} strokeOpacity={0.5} strokeWidth={1.2} />
            ))}
            {/* turning: meridians slide across the sphere */}
            {Array.from({ length: 6 }, (_, i) => {
              const xs = Array.from({ length: 13 }, (_, k) => n2(-Math.cos(((i + k / 12) / 6) * Math.PI) * 46));
              return (
                <path key={i} d={`M0,-34 Q${xs[0]},0 0,34`} fill="none" stroke={p.ink} strokeOpacity={0.5} strokeWidth={1.2}>
                  <animate attributeName="d" values={xs.map((x) => `M0,-34 Q${x},0 0,34`).join(';')} dur="1s" repeatCount="indefinite" />
                </path>
              );
            })}
            {Array.from({ length: 9 }, (_, i) => (
              <rect key={i} x={-26 + rand(i * 3.1) * 46} y={-24 + rand(i * 5.9) * 42} width={7} height={6} fill="#FFFFFF" opacity={0}>
                <animate attributeName="opacity" values="0;1;0;0;0" dur="2s" begin={`-${n2(rand(i * 8.8) * 2)}s`} repeatCount="indefinite" />
              </rect>
            ))}
          </g>
        </g>

        {/* the moment: a fresh episode ticket pops out of the printer */}
        <circle cx={printer[0]} cy={printer[1] - 40} r={20} fill="none" stroke={p.ticket} strokeWidth={4} opacity={0}>
          <animate attributeName="r" values="24;24;110;110" keyTimes={kt(0, MOMENT, MOMENT + 0.12, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0;0.95;0;0" keyTimes={kt(0, MOMENT, MOMENT + 0.01, MOMENT + 0.12, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
        </circle>
        <g opacity={0}>
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={kt(0, MOMENT, MOMENT + 0.015, MOMENT + 0.33, MOMENT + 0.37, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values="-118 80;-118 80;4 -12;0 0;0 -6;0 -18;0 -18" keyTimes={kt(0, MOMENT, MOMENT + 0.04, MOMENT + 0.065, MOMENT + 0.33, MOMENT + 0.37, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
          <g transform={`translate(${n2(printer[0] + 128)} ${n2(printer[1] - 92)}) rotate(-7)`}>
            <path d="M-76,-37 H76 V-10 a10,10 0 0 0 0,20 V37 H-76 V10 a10,10 0 0 0 0,-20 Z" fill={p.ink} transform="translate(6 7)" opacity={0.55} />
            <path d="M-76,-37 H76 V-10 a10,10 0 0 0 0,20 V37 H-76 V10 a10,10 0 0 0 0,-20 Z" fill={p.ticket} stroke={p.ink} strokeWidth={2.4} strokeLinejoin="round" />
            <text x={-16} y={14} textAnchor="middle" fontFamily={FONTS.dela} fontSize={p.ticketNo.length > 3 ? 27 : 37} fill={p.ink}>
              {p.ticketNo}
            </text>
            <line x1={33} x2={33} y1={-30} y2={30} stroke={p.ink} strokeWidth={2.4} strokeDasharray="5 5" />
            <path d="M44,-12 L62,0 L44,12 Z" fill={p.ink} stroke={p.ink} strokeWidth={3} strokeLinejoin="round" />
          </g>
        </g>
      </g>
    </svg>
  );
}
