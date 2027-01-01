// The kit's plaster hand: two jointed fingers solved to meet whatever it is holding.
// Local space: palm at the origin, fingers pointing down, pinch point at (0, 140).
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
