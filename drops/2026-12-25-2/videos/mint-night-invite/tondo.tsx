// A tondo: a disc cut in four, each quarter a small geometric tile picked by seed.
// Quarters can be moved one by one, so a disc can assemble on the beat.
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
  /** Outline and hard shadow, in px. */
  line?: number;
  shadow?: number;
  /** Per-quarter distance from its seat, in radii along its own diagonal; 0 = seated. */
  away?: number[];
  image?: string;
  /** 0..1: how much of the disc the image has covered, growing from the centre. */
  imageIn?: number;
}

export function Tondo({ id, seed, x, y, r, inks, turn = 0, line = 0, shadow = 0, away, image, imageIn = 1 }: TondoProps) {
  if (r <= 0.5) return null;
  const all = [inks.red, inks.blue, inks.yellow, inks.paper];
  const light = [inks.paper, inks.yellow];
  const order = all.map((c, i) => [c, rand(seed * 3.7 + i * 1.9)] as const).sort((p, q) => p[1] - q[1]).map(([c]) => c);
  const kinds = Array.from({ length: 8 }, (_, i) => [i, rand(seed * 5.3 + i * 2.7)] as const).sort((p, q) => p[1] - q[1]).map(([i]) => i);
  const k = 100 / r;
  const seated = !away || away.every((d) => d === 0);
  return (
    <g>
      {shadow > 0 && seated && <circle cx={x + shadow} cy={y + shadow * 1.15} r={r} fill={inks.ink} />}
      <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${1 / k})`}>
        <defs>
          <clipPath id={`${id}-q`}><path d="M0 0H100A100 100 0 0 1 0 100Z" /></clipPath>
          <clipPath id={`${id}-i`}><circle r={100 * imageIn} /></clipPath>
        </defs>
        {[0, 1, 2, 3].map((i) => {
          const a = order[i];
          // A figure never takes the colour of the quarter next door, or the two would merge.
          const beside = [order[(i + 1) % 4], order[(i + 3) % 4]];
          const open = light.includes(a) ? [inks.ink, inks.red, inks.blue] : [inks.paper, inks.yellow];
          const free = open.filter((c) => !beside.includes(c));
          const pool = free.length ? free : open;
          const b = pool[Math.floor(rand(seed * 9.1 + i) * pool.length)];
          const d = (away?.[i] ?? 0) * 100;
          return (
            <g key={i} transform={`rotate(${i * 90}) translate(${d} ${d})`}>
              <g clipPath={`url(#${id}-q)`}>{tile(kinds[i], a, b)}</g>
              {line > 0 && <path d="M0 0H100A100 100 0 0 1 0 100Z" fill="none" stroke={inks.ink} strokeWidth={line * k} strokeLinejoin="round" />}
            </g>
          );
        })}
        {image && imageIn > 0 && (
          <>
            {/* Counter-rotate, so a photo stays upright while the disc turns */}
            <g transform={`rotate(${-turn})`}>
              <image href={image} x="-100" y="-100" width="200" height="200" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id}-i)`} />
            </g>
            {line > 0 && <circle r={100 * imageIn} fill="none" stroke={inks.ink} strokeWidth={line * k * 1.3} />}
          </>
        )}
      </g>
    </g>
  );
}
