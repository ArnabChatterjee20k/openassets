// The kit's plaster hand (two jointed fingers solved to meet whatever it is
// holding) and the objects it shows off.
// Local space: palm at the origin, fingers pointing down, object centred at (0, 140).
import type { ReactNode } from 'react';
import { clamp, shade } from '@/kit';

export interface Ink {
  hand: string;
  joint: string;
  dark: string;
  accent: string;
  accent2: string;
  pop: string;
}

export const HOLD_Y = 140;
const L1 = 80;
const L2 = 86;

/** Elbow of a two-link finger from knuckle k to tip t, bending outward. */
function elbow(kx: number, ky: number, tx: number, ty: number): [number, number] {
  const dx = tx - kx, dy = ty - ky;
  const d = clamp(Math.hypot(dx, dy), 20, L1 + L2 - 0.5);
  const a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const base = Math.atan2(dy, dx);
  return [kx + Math.cos(base - a) * L1, ky + Math.sin(base - a) * L1];
}

/** `gap` is the distance between the fingertip pads; `arm` is how far the forearm runs up. */
export function Hand({ gap, c, arm = 400 }: { gap: number; c: Ink; arm?: number }) {
  const lo = shade(c.hand, -0.3);
  const hi = shade(c.hand, 0.35);
  const jointLo = shade(c.joint, -0.35);
  const finger = (s: 1 | -1) => {
    const kx = 38, ky = -6;
    const tx = gap / 2 + 9, ty = HOLD_Y;
    const [ex, ey] = elbow(kx, ky, tx, ty);
    return (
      <g transform={`scale(${s} 1)`}>
        <rect x={tx - 9} y={ty - 24} width={18} height={48} rx={8} fill={c.dark} />
        <rect x={tx - 2} y={ty - 20} width={13} height={40} rx={6} fill={c.joint} />
        <line x1={ex} y1={ey} x2={tx + 7} y2={ty - 2} stroke={lo} strokeWidth={25} strokeLinecap="round" />
        <line x1={ex - s * 2.5} y1={ey - 1.5} x2={tx + 7 - s * 2.5} y2={ty - 3.5} stroke={c.hand} strokeWidth={19} strokeLinecap="round" />
        <line x1={kx} y1={ky} x2={ex} y2={ey} stroke={lo} strokeWidth={31} strokeLinecap="round" />
        <line x1={kx - s * 3} y1={ky - 2} x2={ex - s * 3} y2={ey - 2} stroke={c.hand} strokeWidth={24} strokeLinecap="round" />
        <circle cx={ex} cy={ey} r={17} fill={jointLo} />
        <circle cx={ex - s * 1.5} cy={ey - 1.5} r={14.5} fill={c.joint} />
        <circle cx={ex} cy={ey} r={5} fill={c.dark} />
      </g>
    );
  };
  return (
    <g>
      <rect x={-25} y={-arm} width={50} height={arm - 40} fill={lo} />
      <rect x={-25} y={-arm} width={36} height={arm - 40} fill={c.hand} />
      <rect x={-17} y={-arm} width={6} height={arm - 40} fill={hi} />
      <rect x={-33} y={-92} width={66} height={24} rx={7} fill={jointLo} />
      <rect x={-33} y={-92} width={54} height={24} rx={7} fill={c.joint} />
      {finger(-1)}
      {finger(1)}
      <path d="M-46 -72 H46 Q58 -72 60 -60 L64 2 Q64 18 48 18 H-48 Q-64 18 -64 2 L-60 -60 Q-58 -72 -46 -72Z" fill={lo} />
      <path d="M-46 -72 H30 Q42 -72 44 -60 L47 -4 Q47 11 32 11 H-48 Q-64 11 -64 -2 L-60 -60 Q-58 -72 -46 -72Z" fill={c.hand} />
      <path d="M-50 -58 L-53 -14" stroke={hi} strokeWidth={6} strokeLinecap="round" />
      {[-38, 38].map((x) => (
        <g key={x}>
          <circle cx={x} cy={-6} r={17} fill={jointLo} />
          <circle cx={x - 1.5} cy={-7.5} r={14.5} fill={c.joint} />
          <circle cx={x} cy={-6} r={5} fill={c.dark} />
        </g>
      ))}
      <circle cx={0} cy={-38} r={8} fill={c.pop} />
      <circle cx={-2} cy={-40} r={2.6} fill={hi} />
    </g>
  );
}

export interface Job {
  no: string;
  name: string;
  /** Width the pads close to. */
  gap: number;
  draw: (c: Ink) => ReactNode;
}

const egg = 'M0 -58 C26 -58 42 -18 42 10 C42 38 24 54 0 54 C-24 54 -42 38 -42 10 C-42 -18 -26 -58 0 -58Z';

export const JOBS = {
  egg: {
    no: '012', name: 'Carry an egg', gap: 82,
    draw: (c) => (
      <g>
        <path d={egg} fill={shade(c.accent, -0.22)} />
        <path d={egg} transform="translate(-4 -3) scale(.9 .93)" fill={c.accent} />
        <ellipse cx={-15} cy={-20} rx={7} ry={14} transform="rotate(18 -15 -20)" fill={shade(c.accent, 0.6)} />
      </g>
    ),
  },
  bulb: {
    no: '041', name: 'Change a bulb', gap: 46,
    draw: (c) => (
      <g>
        <circle cx={0} cy={64} r={66} fill={c.accent} opacity={0.16} />
        <path d="M-20 14 C-20 30 -44 38 -44 66 A44 44 0 0 0 44 66 C44 38 20 30 20 14Z" fill={shade(c.accent, -0.18)} />
        <path d="M-20 14 C-20 30 -44 38 -44 66 A44 44 0 0 0 24 98 C32 60 8 40 6 14Z" fill={c.accent} />
        <path d="M-12 20 L-16 56 L-5 48 L5 56 L14 20" fill="none" stroke={c.dark} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
        <ellipse cx={-27} cy={68} rx={5} ry={13} transform="rotate(-8 -27 68)" fill={shade(c.accent, 0.7)} />
        <rect x={-22} y={-30} width={44} height={46} rx={6} fill={shade(c.joint, -0.2)} />
        <path d="M-22 -16 L22 -22 M-22 -3 L22 -9 M-22 10 L22 4" stroke={shade(c.joint, 0.45)} strokeWidth={5} />
        <rect x={-9} y={-40} width={18} height={12} rx={4} fill={c.dark} />
      </g>
    ),
  },
  sock: {
    no: '058', name: 'Pair the socks', gap: 48,
    draw: (c) => (
      <g>
        <path d="M-24 -28 H24 V46 C24 78 0 96 -34 98 C-56 99 -62 70 -42 62 C-26 56 -24 48 -24 34Z" fill={c.hand} />
        <path d="M8 -28 H24 V46 C24 78 0 96 -34 98 C0 88 10 66 8 40Z" fill={shade(c.hand, -0.25)} />
        <path d="M-24 -28 H24 V-10 H-24Z M-24 4 H24 V16 H-24Z M-24 30 H24 V42 H-24Z" fill={c.pop} />
        <path d="M-38 61 C-24 70 -22 88 -28 98 L-36 98 C-56 98 -60 70 -38 61Z" fill={c.pop} />
      </g>
    ),
  },
  cup: {
    no: '019', name: 'Pour the tea', gap: 96,
    draw: (c) => (
      <g>
        <path d="M-50 -34 H50 L42 30 Q38 48 20 48 H-20 Q-38 48 -42 30Z" fill={shade(c.accent2, -0.2)} />
        <path d="M-50 -34 H26 L22 30 Q20 48 6 48 H-20 Q-38 48 -42 30Z" fill={c.accent2} />
        <ellipse cx={0} cy={-34} rx={50} ry={11} fill={shade(c.accent2, 0.4)} />
        <ellipse cx={0} cy={-32} rx={42} ry={7.5} fill={c.pop} />
        <path d="M8 -33 L14 18" stroke={c.hand} strokeWidth={3} />
        <rect x={3} y={16} width={22} height={24} rx={3} fill={c.accent} />
      </g>
    ),
  },
  tomato: {
    no: '102', name: 'Pick a tomato', gap: 96,
    draw: (c) => (
      <g>
        <ellipse cx={0} cy={6} rx={50} ry={44} fill={shade(c.pop, -0.25)} />
        <ellipse cx={-5} cy={3} rx={43} ry={38} fill={c.pop} />
        <ellipse cx={-22} cy={-8} rx={7} ry={11} transform="rotate(28 -22 -8)" fill={shade(c.pop, 0.6)} />
        <path d="M0 -36 L-26 -42 L-12 -28 L-22 -14 L-2 -24 L12 -10 L12 -28 L28 -36 L8 -40 L6 -56 L-3 -56Z" fill={c.accent} />
      </g>
    ),
  },
} satisfies Record<string, Job>;
