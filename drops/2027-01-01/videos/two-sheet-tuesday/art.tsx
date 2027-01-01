// The Blinked cast: four friends with bitmap faces, posed in booth shots.
// Plain SVG, no outlines; faces and stamps are drawn on a pixel grid.
import { useId, type ReactNode } from 'react';
import { shade } from '@/kit';

export interface Inks {
  ink: string;
  accent: string;
  accent2: string;
  pop: string;
  surface: string;
}

// ---- bitmaps ---------------------------------------------------------------
type Bits = string[];
const EYES = {
  open: ['.##.', '####', '#o##', '####', '.##.'],
  happy: ['..#..', '.#.#.', '#...#'],
  shut: ['#...#', '.###.'],
  tight: ['#..', '.#.', '..#', '.#.', '#..'],
} satisfies Record<string, Bits>;
const MOUTHS = {
  smile: ['#....#', '.####.'],
  grin: ['########', '#oooooo#', '.#tttt#.', '..####..'],
  ooh: ['.##.', '#tt#', '#tt#', '.##.'],
  flat: ['######'],
  cat: ['#..#..#', '.##.##.'],
} satisfies Record<string, Bits>;
export const STAMPS = {
  heart: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'],
  star: ['....#....', '....#....', '...###...', '#########', '.#######.', '..#####..', '..#####..', '.###.###.', '.#.....#.'],
  spark: ['...#...', '...#...', '..###..', '#######', '..###..', '...#...', '...#...'],
  bow: ['##...##', '###.###', '#######', '###.###', '##...##'],
  crown: ['#..#..#', '##.#.##', '#######', '#######'],
  note: ['..####', '..#..#', '..#..#', '###.##', '###.##'],
} satisfies Record<string, Bits>;
export type Stamp = keyof typeof STAMPS;

/** Bitmap as one path per tone, centred on (0, 0). `flip` mirrors it. */
export function Bitmap({ bits, cell, fill, tones = {}, flip = false }: { bits: Bits; cell: number; fill: string; tones?: Record<string, string>; flip?: boolean }) {
  const w = bits[0].length;
  const paths: Record<string, string> = {};
  bits.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch === '.') return;
      const cx = flip ? w - 1 - x : x;
      // A hair of overlap hides the seams between cells.
      paths[ch] = (paths[ch] ?? '') + `M${(cx - w / 2) * cell} ${(y - bits.length / 2) * cell}h${cell + 0.3}v${cell + 0.3}h${-cell - 0.3}z`;
    }),
  );
  return (
    <>
      {Object.entries(paths).map(([ch, d]) => (
        <path key={ch} d={d} fill={ch === '#' ? fill : (tones[ch] ?? fill)} />
      ))}
    </>
  );
}

/** A stamp with the white die-cut edge every booth sticker has. */
export function StampArt({ kind, size, fill, edge = '#FFFDFE' }: { kind: Stamp; size: number; fill: string; edge?: string }) {
  const bits = STAMPS[kind];
  const cell = size / bits[0].length;
  return (
    <g>
      {[[-1, 0], [1, 0], [0, -1], [0, 1]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x * cell * 0.8} ${y * cell * 0.8})`}>
          <Bitmap bits={bits} cell={cell} fill={edge} />
        </g>
      ))}
      <Bitmap bits={bits} cell={cell} fill={fill} />
    </g>
  );
}

// ---- people ------------------------------------------------------------------
export type Who = 'mina' | 'jo' | 'sam' | 'ade';
export type Look = 'open' | 'happy' | 'shut' | 'tight' | 'wink';
export type Mouth = keyof typeof MOUTHS;

const SKIN: Record<Who, string> = { mina: '#FFDCC8', jo: '#9C6448', sam: '#EDB994', ade: '#C98A66' };

/** One friend, head centred on (0, 0) with a radius of about 58. */
export function Friend({ who, look, mouth, c, peace }: { who: Who; look: Look; mouth: Mouth; c: Inks; peace?: 'left' | 'right' }) {
  const skin = SKIN[who];
  const hair = { mina: c.ink, jo: '#4B2340', sam: '#8A4B3A', ade: shade(c.accent, 0.5) }[who];
  const top = { mina: c.accent, jo: c.accent2, sam: '#FFD36E', ade: c.pop }[who];
  const blush = who === 'jo' ? '#E0705F' : '#FF9DB5';
  const left: Bits = EYES[look === 'wink' ? 'open' : look];
  const right: Bits = EYES[look === 'wink' ? 'happy' : look];
  const tones = { o: '#FFFDFE', t: '#FF7A9C' };
  return (
    <g>
      {/* Hair behind */}
      {who === 'mina' && <path d="M-66 -6C-70 -62 -36 -78 0 -78S70 -62 66 -6L72 54C72 64 62 68 52 66H-52C-62 68 -72 64 -72 54Z" fill={hair} />}
      {who === 'jo' && (
        <g fill={hair}>
          {[[-58, -18, 30], [-50, -50, 32], [-22, -72, 32], [14, -76, 32], [46, -56, 32], [60, -22, 30], [-62, 14, 24], [64, 12, 24]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} />
          ))}
        </g>
      )}
      {who === 'ade' && (
        <g fill={hair}>
          <circle cx={-46} cy={-66} r={28} />
          <circle cx={46} cy={-66} r={28} />
          <circle r={65} cy={-5} />
        </g>
      )}
      {/* Neck and shoulders */}
      <path d="M-96 190C-96 110 -62 84 -20 80H20C62 84 96 110 96 190Z" fill={top} />
      {who === 'mina' && <path d="M-34 82C-22 104 22 104 34 82L20 78H-20Z" fill="#FFFDFE" />}
      {who === 'jo' && <path d="M-90 138H90V156H-94Z" fill={c.accent} opacity={0.75} />}
      {who === 'sam' && <path d="M-44 84C-26 112 26 112 44 84L30 74H-30Z" fill="#F2B544" />}
      <path d="M-19 44H19V82C10 96 -10 96 -19 82Z" fill={skin} />
      <path d="M-19 58C-8 66 8 66 19 58V70C8 78 -8 78 -19 70Z" fill={c.ink} opacity={0.14} />
      {/* Ears, head */}
      <circle cx={-57} cy={8} r={12} fill={skin} />
      <circle cx={57} cy={8} r={12} fill={skin} />
      <path d="M-57 -6C-57 -44 -32 -60 0 -60S57 -44 57 -6C57 36 34 60 0 60S-57 36 -57 -6Z" fill={skin} />
      {/* Hair in front */}
      {who === 'mina' && <path d="M-62 2C-66 -48 -34 -72 0 -72S66 -48 62 2C56 -8 54 -18 52 -24H-52C-54 -18 -56 -8 -62 2Z" fill={hair} />}
      {who === 'mina' && <path d="M-40 -54C-28 -64 -8 -66 4 -64" fill="none" stroke="#FFFDFE" strokeWidth={6} strokeLinecap="round" opacity={0.35} />}
      {who === 'jo' && <path d="M-56 -14C-52 -46 -30 -58 0 -58S52 -46 56 -14C44 -34 26 -40 0 -40S-44 -34 -56 -14Z" fill={hair} />}
      {who === 'ade' && <path d="M-60 4C-62 -42 -34 -66 0 -66S62 -42 60 4C52 -20 30 -34 0 -50C-30 -34 -52 -20 -60 4Z" fill={hair} />}
      {who === 'sam' && (
        <g>
          <path d="M-60 2C-58 -14 -54 -24 -48 -30H48C54 -24 58 -14 60 2C52 -8 48 -14 46 -20H-46C-48 -14 -52 -8 -60 2Z" fill={hair} />
          {/* Beanie */}
          <circle cy={-90} r={17} fill="#FFFDFE" />
          <path d="M-60 -28C-62 -66 -34 -84 0 -84S62 -66 60 -28Z" fill={c.accent2} />
          <rect x={-66} y={-42} width={132} height={24} rx={11} fill="#FFFDFE" />
          <path d="M-44 -38V-22M-22 -38V-22M0 -38V-22M22 -38V-22M44 -38V-22" stroke={c.accent2} strokeWidth={4} opacity={0.45} />
        </g>
      )}
      {who === 'jo' && [-1, 1].map((s) => <circle key={s} cx={s * 59} cy={30} r={10} fill="none" stroke={c.pop} strokeWidth={5} />)}
      {who === 'mina' && (
        <g transform="translate(40 -42) rotate(14)">
          <StampArt kind="bow" size={34} fill={c.accent} />
        </g>
      )}
      {/* Face */}
      <ellipse cx={-36} cy={24} rx={11} ry={7} fill={blush} opacity={0.75} />
      <ellipse cx={36} cy={24} rx={11} ry={7} fill={blush} opacity={0.75} />
      <g transform="translate(-24 5)">
        <Bitmap bits={left} cell={4.6} fill={c.ink} tones={tones} />
      </g>
      <g transform="translate(24 5)">
        <Bitmap bits={right} cell={4.6} fill={c.ink} tones={tones} flip={look === 'tight'} />
      </g>
      <g transform="translate(0 32)">
        <Bitmap bits={MOUTHS[mouth]} cell={4.2} fill={c.ink} tones={tones} />
      </g>
      {/* V-sign held up beside the face */}
      {peace && (
        <g transform={`translate(${peace === 'left' ? -84 : 84} 74) rotate(${peace === 'left' ? -12 : 12}) scale(${peace === 'left' ? 1 : -1} 1)`}>
          <path d="M-20 96L-15 18H19L26 96Z" fill={top} />
          <g stroke={skin} strokeLinecap="round" fill="none">
            <path d="M-7 6L-15 -38" strokeWidth={15} />
            <path d="M9 6L17 -38" strokeWidth={15} />
          </g>
          <circle cy={10} r={21} fill={skin} />
          <path d="M-12 14C-2 8 8 8 14 14" stroke={c.ink} strokeOpacity={0.25} strokeWidth={4} strokeLinecap="round" fill="none" />
        </g>
      )}
    </g>
  );
}

// ---- shots --------------------------------------------------------------------
interface Cast {
  who: Who;
  x: number;
  y: number;
  s: number;
  r?: number;
  look: Look;
  mouth: Mouth;
  peace?: 'left' | 'right';
}
interface Pose {
  bg: 'accent' | 'accent2' | 'pop' | 'surface';
  pattern: 'dots' | 'check' | 'stripe' | 'rays';
  cast: Cast[];
  stamps: [Stamp, number, number, number, number, keyof Inks][];
}

/** Four poses in a 300 x 300 box. In the last one Sam blinked. */
export const POSES: Pose[] = [
  {
    bg: 'accent2',
    pattern: 'check',
    cast: [
      { who: 'jo', x: 196, y: 150, s: 1.02, r: 7, look: 'happy', mouth: 'grin' },
      { who: 'mina', x: 104, y: 172, s: 1.02, r: -6, look: 'open', mouth: 'smile', peace: 'left' },
    ],
    stamps: [['heart', 48, 46, 46, -12, 'accent'], ['spark', 262, 258, 40, 0, 'pop']],
  },
  {
    bg: 'accent',
    pattern: 'dots',
    cast: [
      { who: 'ade', x: 102, y: 168, s: 1.04, r: -5, look: 'tight', mouth: 'grin' },
      { who: 'sam', x: 204, y: 172, s: 1, r: 9, look: 'happy', mouth: 'cat', peace: 'right' },
    ],
    stamps: [['star', 254, 44, 48, 12, 'accent2'], ['note', 42, 250, 36, -8, 'pop']],
  },
  {
    bg: 'pop',
    pattern: 'rays',
    cast: [
      { who: 'sam', x: 82, y: 112, s: 0.78, r: -8, look: 'open', mouth: 'ooh' },
      { who: 'jo', x: 214, y: 112, s: 0.78, r: 8, look: 'wink', mouth: 'smile' },
      { who: 'ade', x: 104, y: 212, s: 0.82, r: -4, look: 'happy', mouth: 'cat' },
      { who: 'mina', x: 206, y: 216, s: 0.82, r: 5, look: 'tight', mouth: 'ooh' },
    ],
    stamps: [['crown', 150, 42, 44, 0, 'accent']],
  },
  {
    bg: 'surface',
    pattern: 'stripe',
    cast: [
      { who: 'mina', x: 96, y: 166, s: 1.02, r: -4, look: 'happy', mouth: 'grin' },
      { who: 'sam', x: 206, y: 160, s: 1.06, r: 3, look: 'shut', mouth: 'flat' },
    ],
    stamps: [['heart', 44, 44, 40, -10, 'accent2']],
  },
];

/** Where the blinker's face sits in the last pose, as fractions of the shot. */
export const BLINKER = { x: 206 / 300, y: 160 / 300 };

/**
 * One booth photo. `photo` swaps the drawn friends for the user's picture;
 * `sway` (radians) keeps a live viewfinder moving; `stamps` is how many of the
 * pose's stamps have landed (fractional while one is popping in).
 */
export function Shot({ n, c, photo, sway, stamps = 9, children }: { n: number; c: Inks; photo?: string; sway?: number; stamps?: number; children?: ReactNode }) {
  const id = 'bk' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const pose = POSES[n % POSES.length];
  return (
    <svg viewBox="0 0 300 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ display: 'block' }}>
      <defs>
        <pattern id={`${id}p`} width={60} height={60} patternUnits="userSpaceOnUse" patternTransform={pose.pattern === 'stripe' ? 'rotate(45)' : undefined}>
          {pose.pattern === 'check' && <path d="M0 0H30V30H0ZM30 30H60V60H30Z" fill="#FFFDFE" />}
          {pose.pattern === 'dots' && <path d="M15 5a10 10 0 1 0 .1 0ZM45 35a10 10 0 1 0 .1 0Z" fill="#FFFDFE" />}
          {pose.pattern === 'stripe' && <path d="M0 0H30V60H0Z" fill={c.accent} />}
        </pattern>
        {/* Overlit print-club light: blown out at the top, tinted below */}
        <radialGradient id={`${id}l`} cx="0.5" cy="0.1" r="0.95">
          <stop offset="0" stopColor="#FFFDFE" stopOpacity="0.72" />
          <stop offset="0.55" stopColor="#FFFDFE" stopOpacity="0.14" />
          <stop offset="1" stopColor={c.ink} stopOpacity="0.12" />
        </radialGradient>
      </defs>
      <rect width={300} height={300} fill={c[pose.bg]} />
      {pose.pattern === 'rays' ? (
        <g fill="#FFFDFE" opacity={0.32}>
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2;
            const b = a + Math.PI / 10;
            return <path key={i} d={`M150 160L${150 + Math.cos(a) * 320} ${160 + Math.sin(a) * 320}L${150 + Math.cos(b) * 320} ${160 + Math.sin(b) * 320}Z`} />;
          })}
        </g>
      ) : (
        <rect width={300} height={300} fill={`url(#${id}p)`} opacity={pose.pattern === 'stripe' ? 0.28 : 0.3} />
      )}
      <rect width={300} height={300} fill={`url(#${id}l)`} />
      {photo ? (
        <image href={photo} width={300} height={300} preserveAspectRatio="xMidYMid slice" />
      ) : (
        pose.cast.map((f, i) => {
          const a = sway === undefined ? 0 : Math.sin(sway + i * 2.1);
          const b = sway === undefined ? 0 : Math.cos(sway * 2 + i);
          return (
            <g key={i} transform={`translate(${f.x + a * 4} ${f.y + b * 3}) rotate(${(f.r ?? 0) + a * 3}) scale(${f.s})`}>
              <Friend who={f.who} look={f.look} mouth={f.mouth} c={c} peace={f.peace} />
            </g>
          );
        })
      )}
      {pose.stamps.map(([kind, x, y, size, r, key], i) => {
        const k = Math.max(0, Math.min(1, stamps - i));
        return k > 0 ? (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r + (1 - k) * 50}) scale(${1 + (1 - k) * 1.6})`} opacity={Math.min(1, k * 2)}>
            <StampArt kind={kind} size={size} fill={c[key]} />
          </g>
        ) : null;
      })}
      {children}
    </svg>
  );
}

// ---- dither -------------------------------------------------------------------
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
/** Ordered-dither path over a cols x rows grid; `f(u, v)` is the density, 0..1. */
export function ditherPath(cols: number, rows: number, f: (u: number, v: number) => number) {
  let d = '';
  for (let y = 0; y < rows; y++) {
    let run = 0;
    for (let x = 0; x <= cols; x++) {
      const on = x < cols && f((x + 0.5) / cols, (y + 0.5) / rows) > B4[(y % 4) * 4 + (x % 4)];
      if (on) run++;
      else if (run) {
        d += `M${x - run} ${y}h${run}v1h${-run}z`;
        run = 0;
      }
    }
  }
  return d;
}

/** Viewfinder corner brackets filling their box. */
export function Brackets({ color, weight = 8, arm = 0.26 }: { color: string; weight?: number; arm?: number }) {
  const a = arm * 100;
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ display: 'block', overflow: 'visible' }} shapeRendering="crispEdges">
      <path d={`M0 ${a}V0H${a}M${100 - a} 0H100V${a}M100 ${100 - a}V100H${100 - a}M${a} 100H0V${100 - a}`} fill="none" stroke={color} strokeWidth={weight} strokeLinecap="square" />
    </svg>
  );
}
