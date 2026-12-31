// Flat front view of the launderette's washer, 400 x 520 units, origin top left.
import type { ReactNode } from 'react';
import { FONTS } from '@/lib/fonts';
import { clamp, mix, rand, shade } from '@/kit';

export interface Look {
  body: string;
  ring: string;
  panel: string;
  glass: string;
  ink: string;
  led: string;
  knob: string;
  /** Laundry colours, cycled. */
  cloth: string[];
  sock: string;
}

export const HOLE = { x: 200, y: 304, r: 116 };
export type ClothKind = 'tee' | 'sock' | 'pants' | 'towel';

/** One piece of laundry, about 80 units across, centred on 0,0. */
export function Cloth({ kind, c, ink, w = 6 }: { kind: ClothKind; c: string; ink: string; w?: number }) {
  const s = { stroke: ink, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  if (kind === 'tee')
    return (
      <g {...s}>
        <path d="M-42,-20 L-17,-37 Q0,-23 17,-37 L42,-20 L33,2 L21,-5 L22,37 Q0,42 -22,37 L-21,-5 L-33,2 Z" fill={c} />
        <path d="M-8,12 Q-4,22 -9,31 M10,6 Q6,16 10,24" fill="none" strokeWidth={w * 0.6} opacity={0.55} />
      </g>
    );
  if (kind === 'sock')
    return (
      <g {...s}>
        <path d="M-19,-38 L14,-38 L14,-2 Q16,8 30,12 Q46,18 42,32 Q38,42 18,40 L-6,38 Q-23,34 -21,14 Z" fill={c} />
        <path d="M-21,-40 L16,-40 L16,-24 L-21,-24 Z" fill={shade(c, 0.55)} />
        <path d="M31,13 Q25,24 31,38" fill="none" strokeWidth={w * 0.7} />
      </g>
    );
  if (kind === 'pants')
    return (
      <g {...s}>
        <path d="M-25,-38 L25,-38 L32,36 L9,38 L0,-4 L-9,38 L-32,36 Z" fill={c} />
        <path d="M-25,-26 L25,-26 M0,-26 L0,-8" fill="none" strokeWidth={w * 0.7} />
      </g>
    );
  return (
    <g {...s}>
      <path d="M-38,-26 Q-14,-36 8,-26 Q26,-20 40,-28 Q34,0 40,26 Q18,34 -4,26 Q-22,20 -40,28 Q-34,0 -38,-26 Z" fill={c} />
      <path d="M-24,-29 Q-20,0 -26,23 M26,-24 Q21,2 26,28" fill="none" strokeWidth={w * 0.7} />
    </g>
  );
}

const KINDS: ClothKind[] = ['tee', 'towel', 'pants', 'sock', 'tee', 'towel'];

/**
 * Where a piece is in the drum. `turn` counts revolutions. At low speed it rides
 * up the left wall and drops back; at speed 1 it is pinned to the wall.
 */
function tumble(i: number, n: number, turn: number, speed: number) {
  const u = (((turn + i / n) % 1) + 1) % 1;
  const R = HOLE.r * 0.6;
  const at = (deg: number) => [Math.cos((deg * Math.PI) / 180) * R, Math.sin((deg * Math.PI) / 180) * R];
  let x: number, y: number;
  if (u < 0.6) [x, y] = at(50 + (u / 0.6) * 175);
  else {
    const v = (u - 0.6) / 0.4;
    const [ax, ay] = at(225);
    const [bx, by] = at(50);
    x = mix(ax, bx, v);
    y = mix(ay, by, v * v);
  }
  const [cx, cy] = at(50 + u * 360);
  return { x: mix(x, cx, speed), y: mix(y, cy, speed), rot: turn * 360 * mix(0.8, 1, speed) + i * 77 };
}

export function Drum({ look, turn, speed = 0, water = 0, id, pieces = 5 }: { look: Look; turn: number; speed?: number; water?: number; id: string; pieces?: number }) {
  const r = HOLE.r;
  const level = r - water * r * 1.5;
  const wave = Array.from({ length: 13 }, (_, i) => `${-r + (i / 12) * r * 2},${level + Math.sin(i * 1.1 + turn * 12) * 5}`).join(' ');
  return (
    <g transform={`translate(${HOLE.x} ${HOLE.y})`}>
      <clipPath id={`${id}-hole`}><circle r={r} /></clipPath>
      <circle r={r} fill={look.glass} />
      <g clipPath={`url(#${id}-hole)`}>
        <g transform={`rotate(${turn * 360})`}>
          {[0.34, 0.62, 0.88].flatMap((k, j) =>
            Array.from({ length: 8 + j * 7 }, (_, i) => {
              const a = (i / (8 + j * 7)) * Math.PI * 2;
              return <circle key={`${j}-${i}`} cx={Math.cos(a) * r * k} cy={Math.sin(a) * r * k} r={4} fill={shade(look.glass, 0.2)} />;
            }),
          )}
        </g>
        {speed > 0.5 && [0.5, 0.68, 0.84].map((k, i) => (
          <circle key={k} r={r * k} fill="none" stroke={[look.cloth[0], look.cloth[1 % look.cloth.length], look.sock][i]} strokeWidth={15} strokeDasharray={`${90 + i * 40} ${40 + i * 22}`} strokeDashoffset={-turn * 900 * (1 + i * 0.2)} opacity={(speed - 0.5) * 1.5} strokeLinecap="round" />
        ))}
        {Array.from({ length: pieces }, (_, i) => {
          const q = tumble(i, pieces, turn, speed);
          const kind = KINDS[i % KINDS.length];
          return (
            <g key={i} transform={`translate(${q.x} ${q.y}) rotate(${q.rot}) scale(0.92)`} opacity={1 - clamp((speed - 0.6) * 2)}>
              <Cloth kind={kind} c={kind === 'sock' ? look.sock : look.cloth[i % look.cloth.length]} ink={look.ink} />
            </g>
          );
        })}
        {water > 0 && <polygon points={`${wave} ${r},${r} ${-r},${r}`} fill={look.led} opacity={0.35} />}
        {water > 0 && Array.from({ length: 13 }, (_, i) => <circle key={i} cx={-r + (i / 12) * r * 2} cy={level + Math.sin(i * 2.1 + turn * 9) * 6} r={9 + rand(i) * 10} fill="#FFFFFF" opacity={0.92} />)}
      </g>
    </g>
  );
}

/** Ring and glass; `open` 0..1 swings it on its left hinge. */
export function Door({ look, open = 0, children }: { look: Look; open?: number; children?: ReactNode }) {
  const c = Math.cos((open * 118 * Math.PI) / 180);
  const R = 158;
  const k = Math.max(0.14, Math.abs(c)) * (c < 0 ? -1 : 1);
  const hinge = HOLE.x - R;
  return (
    <g transform={`translate(${hinge} ${HOLE.y}) scale(${k} 1)`}>
      <g transform={`translate(${R} 0)`}>
        <path fillRule="evenodd" d={`M${-R},0 a${R},${R} 0 1 0 ${R * 2},0 a${R},${R} 0 1 0 ${-R * 2},0 Z M${-HOLE.r},0 a${HOLE.r},${HOLE.r} 0 1 1 ${HOLE.r * 2},0 a${HOLE.r},${HOLE.r} 0 1 1 ${-HOLE.r * 2},0 Z`} fill={c < 0 ? shade(look.ring, -0.14) : look.ring} stroke={look.ink} strokeWidth={7} />
        <circle r={R - 17} fill="none" stroke={shade(look.ring, -0.16)} strokeWidth={6} strokeDasharray="250 1000" transform="rotate(20)" strokeLinecap="round" />
        {children}
        <circle r={HOLE.r - 3} fill="#FFFFFF" opacity={open > 0.05 ? 0.28 : 0.05} />
        <path d="M-84,-34 A90,90 0 0 1 -34,-84" fill="none" stroke="#FFFFFF" strokeWidth={13} strokeLinecap="round" opacity={0.9} />
        <path d="M-14,-92 A92,92 0 0 1 -4,-93" fill="none" stroke="#FFFFFF" strokeWidth={13} strokeLinecap="round" opacity={0.9} />
        <rect x={R - 32} y={-34} width={40} height={68} rx={14} fill={look.knob} stroke={look.ink} strokeWidth={7} />
      </g>
    </g>
  );
}

export function Washer({ look, display, turn = 0, speed = 0, water = 0, open = 0, id, pieces, shadow = 18, glow = 0, inDrum, inDoor }: { look: Look; display: string; turn?: number; speed?: number; water?: number; open?: number; id: string; pieces?: number; shadow?: number; glow?: number; inDrum?: ReactNode; inDoor?: ReactNode }) {
  const s = { stroke: look.ink, strokeWidth: 7, strokeLinejoin: 'round' as const };
  return (
    <g>
      <rect x={shadow} y={shadow} width={400} height={520} rx={40} fill={look.ink} />
      <rect x={46} y={512} width={64} height={26} rx={8} fill={look.ink} />
      <rect x={290} y={512} width={64} height={26} rx={8} fill={look.ink} />
      <rect width={400} height={520} rx={40} fill={look.body} {...s} />
      <path d="M372,120 L372,470 Q372,492 350,492 L60,492" fill="none" stroke={shade(look.body, -0.13)} strokeWidth={16} strokeLinecap="round" />
      {/* Panel */}
      <rect x={22} y={22} width={356} height={92} rx={22} fill={look.panel} {...s} />
      <rect x={42} y={41} width={92} height={54} rx={11} fill={look.ring} {...s} strokeWidth={5} />
      <path d="M66,78 L110,78" stroke={look.ink} strokeWidth={6} strokeLinecap="round" />
      <rect x={152} y={38} width={124} height={60} rx={11} fill="#150E2C" {...s} strokeWidth={5} />
      {glow > 0 && <rect x={152} y={38} width={124} height={60} rx={11} fill={look.led} opacity={glow * 0.22} />}
      <text x={214} y={87} textAnchor="middle" fontFamily={FONTS.vt323} fontSize={display.length > 4 ? 44 : 62} fill={look.led}>{display}</text>
      <circle cx={328} cy={68} r={28} fill={look.knob} {...s} strokeWidth={6} />
      <path d="M328,68 L328,48" stroke={look.ink} strokeWidth={7} strokeLinecap="round" transform={`rotate(${40 + turn * 60} 328 68)`} />
      {/* Drum and door */}
      <circle cx={HOLE.x} cy={HOLE.y} r={HOLE.r + 22} fill={shade(look.ring, -0.24)} {...s} />
      <Drum look={look} turn={turn} speed={speed} water={water} id={id} pieces={pieces} />
      <circle cx={HOLE.x} cy={HOLE.y} r={HOLE.r} fill="none" {...s} />
      {inDrum}
      <Door look={look} open={open}>{inDoor}</Door>
    </g>
  );
}

/** Soap bubble with a rim and a highlight. */
export function Bubble({ x, y, r, c, ink, o = 1 }: { x: number; y: number; r: number; c: string; ink: string; o?: number }) {
  return (
    <g opacity={o}>
      <circle cx={x} cy={y} r={r} fill={c} fillOpacity={0.45} stroke={ink} strokeWidth={Math.max(2.5, r * 0.11)} />
      <path d={`M${x - r * 0.55},${y - r * 0.12} A${r * 0.56},${r * 0.56} 0 0 1 ${x - r * 0.1},${y - r * 0.55}`} fill="none" stroke="#FFFFFF" strokeWidth={Math.max(2.5, r * 0.17)} strokeLinecap="round" />
    </g>
  );
}
