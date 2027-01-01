// The Blinked cast as single portraits, plus the pixel stamps and the dither.
import { shade } from '@/kit';

export interface Inks {
  ink: string;
  accent: string;
  accent2: string;
  pop: string;
}

type Bits = string[];
const EYES = {
  open: ['.##.', '####', '#o##', '####', '.##.'],
  happy: ['..#..', '.#.#.', '#...#'],
  shut: ['#...#', '.###.'],
} satisfies Record<string, Bits>;
const MOUTHS = {
  smile: ['#....#', '.####.'],
  grin: ['########', '#oooooo#', '.#tttt#.', '..####..'],
  flat: ['######'],
} satisfies Record<string, Bits>;
const STAMPS = {
  heart: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'],
  star: ['....#....', '....#....', '...###...', '#########', '.#######.', '..#####..', '..#####..', '.###.###.', '.#.....#.'],
  spark: ['...#...', '...#...', '..###..', '#######', '..###..', '...#...', '...#...'],
  bow: ['##...##', '###.###', '#######', '###.###', '##...##'],
} satisfies Record<string, Bits>;
export type Stamp = keyof typeof STAMPS;

function Bitmap({ bits, cell, fill, tones = {} }: { bits: Bits; cell: number; fill: string; tones?: Record<string, string> }) {
  const w = bits[0].length;
  const paths: Record<string, string> = {};
  bits.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch === '.') return;
      paths[ch] = (paths[ch] ?? '') + `M${(x - w / 2) * cell} ${(y - bits.length / 2) * cell}h${cell + 0.3}v${cell + 0.3}h${-cell - 0.3}z`;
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

/** A pixel stamp with a die-cut edge, centred on (0, 0). */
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

export const WHO = ['jo', 'mina', 'sam', 'ade'] as const;
export type Who = (typeof WHO)[number];
export type Look = 'open' | 'happy' | 'shut' | 'wink';
const SKIN: Record<Who, string> = { mina: '#FFDCC8', jo: '#9C6448', sam: '#EDB994', ade: '#C98A66' };

/** One friend, head centred on (0, 0) with a radius of about 58. */
export function Friend({ who, look, mouth, c }: { who: Who; look: Look; mouth: keyof typeof MOUTHS; c: Inks }) {
  const skin = SKIN[who];
  const hair = { mina: c.ink, jo: '#4B2340', sam: '#8A4B3A', ade: shade(c.accent, 0.5) }[who];
  const top = { mina: c.accent, jo: c.accent, sam: '#FFD36E', ade: c.pop }[who];
  const blush = who === 'jo' ? '#E0705F' : '#FF9DB5';
  const tones = { o: '#FFFDFE', t: '#FF7A9C' };
  return (
    <g>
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
      <path d="M-96 190C-96 110 -62 84 -20 80H20C62 84 96 110 96 190Z" fill={top} />
      {who === 'mina' && <path d="M-34 82C-22 104 22 104 34 82L20 78H-20Z" fill="#FFFDFE" />}
      {who === 'sam' && <path d="M-44 84C-26 112 26 112 44 84L30 74H-30Z" fill="#F2B544" />}
      <path d="M-19 44H19V82C10 96 -10 96 -19 82Z" fill={skin} />
      <path d="M-19 58C-8 66 8 66 19 58V70C8 78 -8 78 -19 70Z" fill={c.ink} opacity={0.14} />
      <circle cx={-57} cy={8} r={12} fill={skin} />
      <circle cx={57} cy={8} r={12} fill={skin} />
      <path d="M-57 -6C-57 -44 -32 -60 0 -60S57 -44 57 -6C57 36 34 60 0 60S-57 36 -57 -6Z" fill={skin} />
      {who === 'mina' && <path d="M-62 2C-66 -48 -34 -72 0 -72S66 -48 62 2C56 -8 54 -18 52 -24H-52C-54 -18 -56 -8 -62 2Z" fill={hair} />}
      {who === 'mina' && <path d="M-40 -54C-28 -64 -8 -66 4 -64" fill="none" stroke="#FFFDFE" strokeWidth={6} strokeLinecap="round" opacity={0.35} />}
      {who === 'jo' && <path d="M-56 -14C-52 -46 -30 -58 0 -58S52 -46 56 -14C44 -34 26 -40 0 -40S-44 -34 -56 -14Z" fill={hair} />}
      {who === 'ade' && <path d="M-60 4C-62 -42 -34 -66 0 -66S62 -42 60 4C52 -20 30 -34 0 -50C-30 -34 -52 -20 -60 4Z" fill={hair} />}
      {who === 'sam' && (
        <g>
          <path d="M-60 2C-58 -14 -54 -24 -48 -30H48C54 -24 58 -14 60 2C52 -8 48 -14 46 -20H-46C-48 -14 -52 -8 -60 2Z" fill={hair} />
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
      <ellipse cx={-36} cy={24} rx={11} ry={7} fill={blush} opacity={0.75} />
      <ellipse cx={36} cy={24} rx={11} ry={7} fill={blush} opacity={0.75} />
      <g transform="translate(-24 5)">
        <Bitmap bits={EYES[look === 'wink' ? 'open' : look]} cell={4.6} fill={c.ink} tones={tones} />
      </g>
      <g transform="translate(24 5)">
        <Bitmap bits={EYES[look === 'wink' ? 'happy' : look]} cell={4.6} fill={c.ink} tones={tones} />
      </g>
      <g transform="translate(0 32)">
        <Bitmap bits={MOUTHS[mouth]} cell={4.2} fill={c.ink} tones={tones} />
      </g>
    </g>
  );
}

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
