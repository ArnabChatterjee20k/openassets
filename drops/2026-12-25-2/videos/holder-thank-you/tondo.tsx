// A tondo: a disc cut in four, each quarter a small geometric tile picked by seed.
import type { ReactNode } from 'react';
import { rand } from '@/kit';

export interface Inks {
  ink: string;
  paper: string;
  red: string;
  blue: string;
  yellow: string;
}

/** One tile in a quarter disc of radius 100 whose corner is the origin (+x, +y). */
function tile(kind: number, a: string, b: string): ReactNode {
  const base = <rect width="101" height="101" fill={a} />;
  switch (kind) {
    case 0:
      return <>{base}<circle r="54" fill={b} /></>;
    case 1:
      return <>{base}<circle cx="42" cy="42" r="23" fill={b} /></>;
    case 2:
      return <>{base}{[12, 38, 64].map((y) => <rect key={y} y={y} width="101" height="13" fill={b} />)}</>;
    case 3:
      return <>{base}<circle cx="100" cy="0" r="100" fill={b} /></>;
    case 4:
      return <>{base}<path d="M0 0H100L0 100Z" fill={b} /></>;
    case 5:
      return <>{base}<circle r="74" fill={b} /><circle r="40" fill={a} /></>;
    case 6:
      return <>{base}<circle cx="50" cy="0" r="38" fill={b} /></>;
    default:
      return <>{base}<rect width="50" height="50" fill={b} /></>;
  }
}

export interface TondoProps {
  id: string;
  seed: number;
  x: number;
  y: number;
  r: number;
  inks: Inks;
  turn?: number;
  /** Vertical squash for landings: 1 = round. */
  squash?: number;
  line?: number;
  shadow?: number;
  image?: string;
}

export function Tondo({ id, seed, x, y, r, inks, turn = 0, squash = 1, line = 0, shadow = 0, image }: TondoProps) {
  if (r <= 0.5) return null;
  const all = [inks.red, inks.blue, inks.yellow, inks.paper];
  const light = [inks.paper, inks.yellow];
  const order = all.map((c, i) => [c, rand(seed * 3.7 + i * 1.9)] as const).sort((p, q) => p[1] - q[1]).map(([c]) => c);
  const kinds = Array.from({ length: 8 }, (_, i) => [i, rand(seed * 5.3 + i * 2.7)] as const).sort((p, q) => p[1] - q[1]).map(([i]) => i);
  const k = r / 100;
  return (
    <g transform={`translate(${x} ${y + r * (1 - squash)}) scale(${2 - squash} ${squash})`}>
      <defs>
        <clipPath id={`${id}-q`}><path d="M0 0H100A100 100 0 0 1 0 100Z" /></clipPath>
        <clipPath id={`${id}-i`}><circle r="100" /></clipPath>
      </defs>
      {shadow > 0 && <circle cx={shadow} cy={shadow * 1.15} r={r} fill={inks.ink} />}
      <g transform={`rotate(${turn}) scale(${k})`}>
        {image ? (
          // Counter-rotate, so a photo stays upright while the disc turns.
          <g transform={`rotate(${-turn})`}><image href={image} x="-100" y="-100" width="200" height="200" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id}-i)`} /></g>
        ) : (
          [0, 1, 2, 3].map((i) => {
            const a = order[i];
            // A figure never takes the colour of the quarter next door, or the two would merge.
            const beside = [order[(i + 1) % 4], order[(i + 3) % 4]];
            const open = light.includes(a) ? [inks.ink, inks.red, inks.blue] : [inks.paper, inks.yellow];
            const free = open.filter((c) => !beside.includes(c));
            const pool = free.length ? free : open;
            const b = pool[Math.floor(rand(seed * 9.1 + i) * pool.length)];
            return <g key={i} transform={`rotate(${i * 90})`} clipPath={`url(#${id}-q)`}>{tile(kinds[i], a, b)}</g>;
          })
        )}
      </g>
      {line > 0 && <circle r={r} fill="none" stroke={inks.ink} strokeWidth={line} />}
    </g>
  );
}
