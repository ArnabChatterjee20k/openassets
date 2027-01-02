// The clay computer as flat ceramic illustration, plus the small apps that run on it.
// Origin (0, 0) is where the hook touches the inside of the handle, so a pot can
// hang and swing with a plain rotate() about its own origin.
import type { ReactNode } from 'react';
import { FONTS } from '@/lib/fonts';
import { clamp, hexA, mix, rand, shade } from '@/kit';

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
export const SHAPES = {
  classic: { w: 340, h: 290, r: 88, drop: 116 },
  tall: { w: 280, h: 330, r: 110, drop: 104 },
  wide: { w: 390, h: 262, r: 72, drop: 110 },
} satisfies Record<string, PotShape>;

/** Screen size for a shape: apps are drawn in these units, origin top left. */
export const screenOf = (s: PotShape) => ({ w: s.w - 92, h: s.h - 122 });

const rr = (x: number, y: number, w: number, h: number, r: number) => `M${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h - r}Q${x + w},${y + h} ${x + w - r},${y + h}H${x + r}Q${x},${y + h} ${x},${y + h - r}V${y + r}Q${x},${y} ${x + r},${y}Z`;

export const handlePath = (s: PotShape) => {
  const a = s.w * 0.27;
  return `M${-a},${s.drop + 16}C${-a - 14},${s.drop * 0.3} ${-a * 0.72},-15 0,-15S${a + 14},${s.drop * 0.3} ${a},${s.drop + 16}`;
};

/** The same handle as sampled points, left foot to right foot, for morphing. */
export function handlePoints(s: PotShape, n: number): [number, number][] {
  const a = s.w * 0.27, d = s.drop;
  const left: [number, number][] = [[-a, d + 16], [-a - 14, d * 0.3], [-a * 0.72, -15], [0, -15]];
  const right = [...left].reverse().map(([x, y]): [number, number] => [-x, y]);
  return Array.from({ length: n }, (_, i) => {
    const t = (i / (n - 1)) * 2;
    const c = t < 1 ? left : right, v = t < 1 ? t : t - 1, w = 1 - v;
    const at = (k: 0 | 1) => w ** 3 * c[0][k] + 3 * w * w * v * c[1][k] + 3 * w * v * v * c[2][k] + v ** 3 * c[3][k];
    return [at(0), at(1)];
  });
}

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

export function Pot({
  shape = SHAPES.classic,
  look,
  id,
  children,
  tag,
  tagTilt = 0,
  tagIn = 1,
  glow = 0,
  link,
  handle = true,
}: {
  shape?: PotShape;
  look: Look;
  id: string;
  children?: ReactNode;
  tag?: string;
  tagTilt?: number;
  tagIn?: number;
  glow?: number;
  /** Address pressed along the handle. */
  link?: string;
  handle?: boolean;
}) {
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
      {handle && (
        <g fill="none" strokeLinecap="round">
          <path d={handlePath(shape)} stroke={shade(clay, -0.24)} strokeWidth="32" />
          <path d={handlePath(shape)} stroke={clay} strokeWidth="26" transform="translate(-1.5 -1.5)" />
          {!link && <path d={handlePath(shape)} stroke={shade(clay, 0.34)} strokeWidth="6" transform="translate(-6 -6)" opacity="0.8" />}
          {link && (
            <>
              <path id={`${id}-arc`} d={handlePath(shape)} />
              <text fontFamily={FONTS.outfit} fontWeight="800" fontSize={Math.min(19, 380 / link.length)} fill={look.paper} textAnchor="middle" dy="0.34em">
                <textPath href={`#${id}-arc`} startOffset="50%">{link}</textPath>
              </text>
            </>
          )}
        </g>
      )}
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
      {tag && tagIn > 0.01 && (
        <g transform={`translate(${w * 0.3} ${drop * 0.5}) scale(${tagIn}) rotate(${14 + tagTilt})`}>
          <TagArt text={tag} look={look} />
        </g>
      )}
    </g>
  );
}

/** Paper tag on a loop of string; the origin is where the string goes round the handle. */
function TagArt({ text, look }: { text: string; look: Look }) {
  const size = Math.min(36, 540 / text.length);
  const len = text.length * size * 0.42 + 66;
  const t = size * 0.75;
  const shape = `M20,${-t}H${len - 8}Q${len},${-t} ${len},${-t + 8}V${t - 8}Q${len},${t} ${len - 8},${t}H20L0,${t - 18}V${-t + 18}Z`;
  return (
    <>
      <path d="M-16,-6C0,-24 24,-10 40,0C24,10 0,14 -16,-6" fill="none" stroke={look.screen} strokeWidth="3" />
      <g transform="translate(24 0)">
        <path d={shape} fill={hexA(look.screen, 0.28)} transform="translate(4 6)" />
        <path d={shape} fill={look.paper} />
        <circle cx="16" cy="0" r="6" fill={look.screen} />
        <text x="34" y={size * 0.32} fontFamily={FONTS.caveat} fontWeight="700" fontSize={size} fill={look.screen}>{text}</text>
      </g>
    </>
  );
}

// ---- Small apps ---------------------------------------------------------------

const face = { fontFamily: FONTS.outfit, fontWeight: 800 };

/** One row per day. `built` (0..rows) builds it row by row. */
export function RotaApp({ w, h, look, title, rows, built = 99, now = 1 }: { w: number; h: number; look: Look; title: string; rows: [string, string][]; built?: number; now?: number }) {
  const top = h * 0.27;
  const rh = (h - top - 12) / rows.length;
  return (
    <g>
      <text x="18" y={h * 0.18} {...face} fontSize={Math.min(h * 0.13, (w * 1.6) / title.length)} fill={look.live} opacity={clamp(built * 3)}>{title}</text>
      {rows.map(([day, who], i) => {
        const k = clamp(built - i);
        if (k <= 0) return null;
        const live = i === now;
        return (
          <g key={i} opacity={clamp(k * 2)}>
            <rect x="14" y={top + i * rh} width={(w - 28) * mix(0.15, 1, k)} height={rh - 7} rx={Math.min(11, rh * 0.25)} fill={live ? look.live : hexA(look.paper, 0.15)} />
            <g opacity={clamp(k * 2.5 - 1.5)}>
              <text x="27" y={top + i * rh + (rh - 7) * 0.5 + rh * 0.17} {...face} fontSize={rh * 0.48} fill={live ? look.screen : look.paper} opacity={live ? 1 : 0.75}>{day}</text>
              <text x={w - 27} y={top + i * rh + (rh - 7) * 0.5 + rh * 0.17} textAnchor="end" {...face} fontSize={rh * 0.48} fill={live ? look.screen : look.paper}>{who}</text>
            </g>
          </g>
        );
      })}
    </g>
  );
}

/** Chore Wheel, seen straight on. */
export function WheelApp({ w, h, look, spin = 12 }: { w: number; h: number; look: Look; spin?: number }) {
  const R = Math.min(w, h) * 0.4, cx = w / 2, cy = h / 2 + 7;
  const fills = [look.live, look.paper, '#8FB39A', look.glaze, look.paper, '#8FB39A'];
  return (
    <g>
      <g transform={`rotate(${spin} ${cx} ${cy})`}>
        {fills.map((f, i) => {
          const a = (i * Math.PI) / 3 - Math.PI / 2, b = a + Math.PI / 3;
          return <path key={i} d={`M${cx},${cy}L${cx + Math.cos(a) * R},${cy + Math.sin(a) * R}A${R},${R} 0 0 1 ${cx + Math.cos(b) * R},${cy + Math.sin(b) * R}Z`} fill={f} stroke={look.screen} strokeWidth="4" strokeLinejoin="round" />;
        })}
        <circle cx={cx} cy={cy} r={R * 0.2} fill={look.screen} />
      </g>
      <path d={`M${cx - 14},${cy - R - 12}H${cx + 14}L${cx},${cy - R + 18}Z`} fill={look.paper} stroke={look.screen} strokeWidth="4" strokeLinejoin="round" />
    </g>
  );
}

/** Split the Bill: one number, and the people it belongs to. */
export function BillApp({ w, h, look, amount, note, paid = 3 }: { w: number; h: number; look: Look; amount: string; note: string; paid?: number }) {
  return (
    <g textAnchor="middle">
      <text x={w / 2} y={h * 0.47} fontFamily={FONTS.fraunces} fontWeight="900" fontSize={Math.min(h * 0.36, (w * 1.42) / amount.length)} letterSpacing="-1" fill={look.live}>{amount}</text>
      <text x={w / 2} y={h * 0.64} fontFamily={FONTS.outfit} fontWeight="500" fontSize={h * 0.13} fill={look.paper}>{note}</text>
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={w / 2 + (i - 1.5) * h * 0.17} cy={h * 0.81} r={h * 0.064} fill={i < paid ? look.paper : 'none'} stroke={look.paper} strokeWidth="4" />
      ))}
    </g>
  );
}

/** Sunday Lunch: who is bringing what. */
export function ListApp({ w, h, look, title, items, done = 2 }: { w: number; h: number; look: Look; title: string; items: string[]; done?: number }) {
  const rh = (h * 0.68) / items.length;
  return (
    <g>
      <text x="20" y={h * 0.2} {...face} fontSize={h * 0.125} fill={look.live}>{title}</text>
      {items.map((t, i) => {
        const y = h * 0.28 + i * rh, b = rh * 0.52;
        return (
          <g key={i}>
            <rect x="20" y={y + rh * 0.16} width={b} height={b} rx={b * 0.3} fill={i < done ? look.live : 'none'} stroke={i < done ? look.live : look.paper} strokeWidth="3.5" />
            {i < done && <path d={`M${20 + b * 0.24},${y + rh * 0.16 + b * 0.52}l${b * 0.2},${b * 0.2}l${b * 0.34},${-b * 0.4}`} fill="none" stroke={look.screen} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />}
            <text x={32 + b} y={y + rh * 0.58} fontFamily={FONTS.outfit} fontWeight="500" fontSize={rh * 0.48} fill={look.paper}>{t}</text>
          </g>
        );
      })}
    </g>
  );
}
