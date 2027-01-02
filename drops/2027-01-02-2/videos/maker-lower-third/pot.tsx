// The clay computer as flat ceramic illustration, plus the app on its screen.
// Origin (0, 0) is where the hook touches the inside of the handle, so it can
// hang and swing with a plain rotate() about its own origin.
import type { ReactNode } from 'react';
import { FONTS } from '@/lib/fonts';
import { hexA, mix, rand, shade } from '@/kit';

export interface Look {
  clay: string;
  glaze: string;
  screen: string;
  paper: string;
  live: string;
}

export interface PotShape {
  w: number;
  h: number;
  r: number;
  /** Hook to the top of the body. */
  drop: number;
}
export const SHAPES = { classic: { w: 340, h: 290, r: 88, drop: 116 } } satisfies Record<string, PotShape>;

/** Screen size for a shape: apps are drawn in these units, origin top left. */
export const screenOf = (s: PotShape) => ({ w: s.w - 92, h: s.h - 122 });

const rr = (x: number, y: number, w: number, h: number, r: number) => `M${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h - r}Q${x + w},${y + h} ${x + w - r},${y + h}H${x + r}Q${x},${y + h} ${x},${y + h - r}V${y + r}Q${x},${y} ${x + r},${y}Z`;

const handlePath = (s: PotShape) => {
  const a = s.w * 0.27;
  return `M${-a},${s.drop + 16}C${-a - 14},${s.drop * 0.3} ${-a * 0.72},-15 0,-15S${a + 14},${s.drop * 0.3} ${a},${s.drop + 16}`;
};

/** The hook: `back` goes behind the handle, `front` is the tip that comes round it. */
export const Hook = ({ rail, part, c }: { rail: number; part: 'back' | 'front'; c: string }) =>
  part === 'back' ? (
    <g stroke={c} strokeLinecap="round" fill="none">
      <path d={`M0,${-rail}V8`} strokeWidth="11" />
      <path d={`M-2.5,${-rail}V2`} strokeWidth="2.5" stroke={shade(c, 0.45)} />
    </g>
  ) : (
    <g stroke={c} strokeLinecap="round" fill="none">
      <path d="M0,7V-38" strokeWidth="11" />
      <path d="M-2.5,0V-36" strokeWidth="2.5" stroke={shade(c, 0.45)} />
      <circle cx="0" cy="-41" r="9" fill={c} stroke="none" />
    </g>
  );

export function Pot({ shape = SHAPES.classic, look, id, children, glow = 0 }: { shape?: PotShape; look: Look; id: string; children?: ReactNode; glow?: number }) {
  const { w, h, r, drop } = shape;
  const s = screenOf(shape);
  const x = -w / 2;
  const sx = -s.w / 2, sy = drop + 40;
  const body = rr(x, drop, w, h, r);
  const { clay, glaze } = look;
  const n = Math.floor((w - r * 1.25) / 27);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-clay`} x1="0.1" y1="0" x2="0.75" y2="1">
          <stop offset="0" stopColor={shade(clay, 0.2)} />
          <stop offset="0.45" stopColor={clay} />
          <stop offset="1" stopColor={shade(clay, -0.2)} />
        </linearGradient>
        <linearGradient id={`${id}-glaze`} x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0" stopColor={shade(glaze, 0.26)} />
          <stop offset="0.5" stopColor={glaze} />
          <stop offset="1" stopColor={shade(glaze, -0.22)} />
        </linearGradient>
        <clipPath id={`${id}-scr`}>
          <path d={rr(sx, sy, s.w, s.h, 26)} />
        </clipPath>
        <clipPath id={`${id}-body`}>
          <path d={body} />
        </clipPath>
      </defs>
      {[-1, 1].map((k) => (
        <path key={k} d={`M${k * w * 0.27 - 27},${drop + h - 14}H${k * w * 0.27 + 27}L${k * w * 0.27 + 19},${drop + h + 24}Q${k * w * 0.27},${drop + h + 30} ${k * w * 0.27 - 19},${drop + h + 24}Z`} fill={shade(clay, -0.26)} />
      ))}
      {/* Handle: a coil of clay */}
      <g fill="none" strokeLinecap="round">
        <path d={handlePath(shape)} stroke={shade(clay, -0.24)} strokeWidth="32" />
        <path d={handlePath(shape)} stroke={clay} strokeWidth="25" transform="translate(-2 -2)" />
        <path d={handlePath(shape)} stroke={shade(clay, 0.34)} strokeWidth="6" transform="translate(-6 -6)" opacity="0.8" />
      </g>
      {[-1, 1].map((k) => (
        <rect key={k} x={k * w * 0.27 - 29} y={drop - 14} width="58" height="40" rx="19" fill={shade(glaze, k > 0 ? -0.16 : 0)} />
      ))}
      <path d={body} fill={shade(clay, -0.34)} transform="translate(9 7)" />
      <path d={body} fill={`url(#${id}-clay)`} />
      <g clipPath={`url(#${id}-body)`}>
        {/* Grog: dark flecks in the clay */}
        {Array.from({ length: 46 }, (_, i) => (
          <circle key={i} cx={x + rand(i * 3.3 + w) * w} cy={drop + rand(i * 7.9 + w) * h} r={0.8 + rand(i * 5.1) * 1.9} fill={shade(clay, rand(i * 2.7) > 0.4 ? -0.42 : 0.5)} opacity="0.55" />
        ))}
        <path d={body} fill="none" stroke={shade(clay, 0.5)} strokeWidth="7" opacity="0.55" transform="translate(5 5)" />
      </g>
      {/* Glazed frame */}
      <path d={rr(sx - 22, sy - 22, s.w + 44, s.h + 44, 44)} fill={shade(glaze, -0.4)} transform="translate(3 5)" />
      <path d={rr(sx - 22, sy - 22, s.w + 44, s.h + 44, 44)} fill={`url(#${id}-glaze)`} />
      <path d={`M${sx - 6},${sy + 6}Q${sx - 8},${sy - 11} ${sx + 26},${sy - 12}H${sx + s.w * 0.5}`} fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" opacity="0.5" />
      <path d={rr(sx - 3, sy - 3, s.w + 6, s.h + 6, 28)} fill={shade(look.screen, -0.4)} />
      <path d={rr(sx, sy, s.w, s.h, 26)} fill={look.screen} />
      <g clipPath={`url(#${id}-scr)`}>
        <g transform={`translate(${sx} ${sy})`}>{children}</g>
        {glow > 0 && <rect x={sx} y={sy} width={s.w} height={s.h} fill={look.live} opacity={glow} />}
        <path d={`M${sx + s.w * 0.62},${sy - 4}H${sx + s.w * 0.84}L${sx + s.w * 0.5},${sy + s.h + 4}H${sx + s.w * 0.28}Z`} fill="#FFFFFF" opacity="0.05" />
      </g>
      {/* Stamped band */}
      {Array.from({ length: n }, (_, i) => {
        const cx = (i - (n - 1) / 2) * 27, cy = drop + h - 29;
        return i % 2 ? (
          <path key={i} d={`M${cx - 7},${cy + 6}L${cx},${cy - 7}L${cx + 7},${cy + 6}Z`} fill={shade(clay, -0.38)} />
        ) : (
          <g key={i} fill="none">
            <circle cx={cx} cy={cy + 1.5} r="7.5" stroke={shade(clay, 0.35)} strokeWidth="2.5" opacity="0.6" />
            <circle cx={cx} cy={cy} r="7.5" stroke={shade(clay, -0.38)} strokeWidth="3.5" />
          </g>
        );
      })}
    </g>
  );
}

const face = { fontFamily: FONTS.outfit, fontWeight: 800 };

/** One row per day. `built` (0..rows) builds it row by row. */
export function RotaApp({ w, h, look, title, rows, built = 99, now = 1 }: { w: number; h: number; look: Look; title: string; rows: [string, string][]; built?: number; now?: number }) {
  const top = h * 0.27;
  const rh = (h - top - 12) / rows.length;
  return (
    <g>
      <text x="18" y={h * 0.18} {...face} fontSize={Math.min(h * 0.13, (w * 1.6) / title.length)} fill={look.live}>{title}</text>
      {rows.map(([day, who], i) => {
        const k = Math.min(1, Math.max(0, built - i));
        if (k <= 0) return null;
        const live = i === now;
        return (
          <g key={i} opacity={k}>
            <rect x="14" y={top + i * rh} width={(w - 28) * mix(0.3, 1, k)} height={rh - 7} rx={Math.min(11, rh * 0.25)} fill={live ? look.live : hexA(look.paper, 0.15)} />
            <text x="27" y={top + i * rh + (rh - 7) * 0.5 + rh * 0.17} {...face} fontSize={rh * 0.48} fill={live ? look.screen : look.paper} opacity={live ? 1 : 0.75}>{day}</text>
            <text x={w - 27} y={top + i * rh + (rh - 7) * 0.5 + rh * 0.17} textAnchor="end" {...face} fontSize={rh * 0.48} fill={live ? look.screen : look.paper}>{who}</text>
          </g>
        );
      })}
    </g>
  );
}
