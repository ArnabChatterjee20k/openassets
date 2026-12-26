import { z } from 'zod';
import { color, font, image, num, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA, rand, shade } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Year-End Match',
  description:
    'Gift-match banner whose picture is the progress bar: a heart-shaped pixel tree lit from the ground up to the percentage you set, on a ridge that is planted just as far.',
  tags: ['donation', 'fundraising', 'gift match', 'year-end', 'nonprofit', 'progress', 'hero', 'social'],
};

export const schema = z.object({
  eyebrow: text().default('Matched until 31 Dec, midnight'),
  headline: textarea('Headline (one line per row)').default('$4 plants\none tree.'),
  punch: text('Last line, highlighted').default('Now two.'),
  body: textarea().default('Every gift to Understory is doubled until New Year. Help us finish Harrow Ridge.'),
  cta: text('Button (empty to hide)').default('Give $4'),
  url: text('Web address').default('understory.example/give'),
  progress: num(0, 100, 1, 'Percent of goal').default(65),
  progressLabel: text('Under the percentage').default('7,810 trees'),
  legend: text('Orange pixel means').default('your $4'),
  font: font('Headline font').default('vt323'),
  background: color().default('#0E1A14'),
  ridge: color('Ridge').default('#18291F'),
  textColor: color('Text').default('#EAF2DC'),
  accent: color('Lit leaves').default('#B5E550'),
  accent2: color('Trunk & far trees').default('#4E8A5B'),
  pop: color('Match highlight').default('#FF9F43'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'last-mile': { progress: 94, eyebrow: 'Six hours left', headline: '720 trees\nto go by', punch: 'midnight.', body: 'We are at $45,120 of $48,000. Your $4 is still doubled.', progressLabel: '11,280 trees', cta: 'Finish it' },
  'day-one': { progress: 8, eyebrow: 'Giving Tuesday, 1 December', headline: 'Harrow Ridge\nburned.', punch: 'Regrow it.', body: 'We need 12,000 native trees by New Year. Each one costs $4.', progressLabel: '960 trees', cta: 'Plant the first' },
  matcha: { background: '#EEF1E6', ridge: '#D3DDBF', textColor: '#1E2A1A', accent: '#6A8D3A', accent2: '#8FA873', pop: '#D9512F' },
  dusk: { background: '#2B1B2E', ridge: '#45293F', textColor: '#FFE9D6', accent: '#FF8E5E', accent2: '#8E4A6B', pop: '#FFD27F' },
  riso: { background: '#F4EFE6', ridge: '#DCE4EA', textColor: '#1F2A6B', accent: '#0078BF', accent2: '#8DB4D6', pop: '#FF48B0', font: 'bricolage' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

// ---- the heart tree, one cell per handful of trees ----
const COLS = 21;
const CROWN = 19;
const ROWS = 25;
const MID = 10;
type Cell = { x: number; y: number };

/** Classic implicit heart, sampled on the cell grid. */
const leaves: Cell[] = [];
for (let y = 0; y < CROWN; y++)
  for (let x = 0; x < COLS; x++) {
    const u = ((x - MID) / MID) * 1.2;
    const v = 1.22 - (y / (CROWN - 1)) * 2.26;
    if ((u * u + v * v - 1) ** 3 - u * u * v * v * v <= 0) leaves.push({ x, y });
  }
const wood: Cell[] = [];
for (let y = 10; y < ROWS; y++) {
  const half = y >= ROWS - 1 ? 3 : y >= ROWS - 2 ? 2 : y > 14 ? 1 : 0;
  for (let x = MID - half; x <= MID + half; x++) wood.push({ x, y });
}
for (let i = 1; i <= 4; i++) wood.push({ x: MID - 1 - i, y: 14 - i }, { x: MID + 1 + i, y: 13 - i });
const isWood = new Set(wood.map((c) => `${c.x},${c.y}`));
/** Leaves in the order they get paid for: ground up, with a ragged edge. */
const order = leaves.filter((c) => !isWood.has(`${c.x},${c.y}`)).sort((a, b) => b.y + rand(b.x * 7 + b.y) * 2.4 - (a.y + rand(a.x * 7 + a.y) * 2.4));

function HeartTree({ p, x0, y0, s }: { p: P; x0: number; y0: number; s: number }) {
  const lit = Math.round((order.length * p.progress) / 100);
  const gap = s * 0.12;
  const sq = (c: Cell, inset = 0) => ({ x: x0 + c.x * s + gap / 2 + inset, y: y0 + c.y * s + gap / 2 + inset, width: s - gap - inset * 2, height: s - gap - inset * 2 });
  const dark = isDark(p.background);
  // The next pixel to light is the visitor's.
  const mine = order[Math.min(lit, order.length - 1)];
  return (
    <g>
      {order.map((c, i) => {
        if (c === mine) return null;
        if (i >= lit) return <rect key={i} {...sq(c, s * 0.07)} fill={hexA(p.accent2, 0.1)} stroke={hexA(p.accent2, dark ? 0.75 : 0.9)} strokeWidth={Math.max(1, s * 0.07)} />;
        // Light falls from the upper left; a little noise keeps it leafy.
        const l = (MID - c.x) * 0.022 + (9 - c.y) * 0.02 + (rand(c.x * 3.1 + c.y * 17) - 0.5) * 0.34;
        return <rect key={i} {...sq(c)} fill={shade(p.accent, Math.max(-0.42, Math.min(0.34, l)))} />;
      })}
      {wood.map((c, i) => (
        <rect key={`w${i}`} {...sq(c)} fill={shade(p.accent2, c.x > MID ? -0.4 : c.y > 18 ? -0.12 : -0.28)} />
      ))}
      <rect {...sq(mine, -s * 0.5)} fill={hexA(p.pop, 0.28)} />
      <rect {...sq(mine, -s * 0.1)} fill={p.pop} />
    </g>
  );
}

const TREE = ['..#..', '.###.', '.###.', '#####', '#####', '..#..'];

/** A row of tiny pixel trees along a stepped ridge, planted up to `upto` (0..1 across). */
function Ridge({ W, base, s, fill, tree, stump, seed, upto, amp, clear }: { W: number; clear: [number, number]; base: (x: number) => number; s: number; fill: string; tree: string; stump: string; seed: number; upto: number; amp: number }) {
  const n = Math.ceil(W / (s * 6)) + 1;
  const steps = Math.ceil(W / (s * 2)) + 1;
  const snap = (v: number) => Math.round(v / s) * s;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = snap(i * s * 6 + (rand(i + seed) - 0.5) * s * 3);
        const y = snap(base(x / W) * 1) + s;
        if (x + s * 5 > clear[0] && x < clear[1]) return null;
        if (x / W > upto + (rand(i + seed + 5) - 0.5) * 0.08) return <rect key={i} x={x + s} y={y - s * 2} width={s * 2} height={s * 2} fill={stump} />;
        const k = 1 + (rand(i + seed + 9) > 0.55 ? 0.5 : 0) * amp;
        return (
          <g key={i} fill={tree}>
            {TREE.flatMap((row, r) => [...row].map((ch, c) => (ch === '#' ? <rect key={`${r}${c}`} x={x + c * s * k} y={y - (TREE.length - r) * s * k} width={s * k + 0.4} height={s * k + 0.4} /> : null)))}
          </g>
        );
      })}
      {Array.from({ length: steps }, (_, i) => {
        const y = snap(base((i * s * 2) / W));
        return <rect key={`g${i}`} x={i * s * 2} y={y} width={s * 2 + 0.5} height={3000} fill={fill} />;
      })}
    </g>
  );
}

export default function YearEndMatch(p: P) {
  const { width: W, height: H } = p;
  const ratio = W / H;
  const stacked = ratio < 1.3;
  const strip = ratio > 3;
  const dark = isDark(p.background);

  const pad = stacked ? W * 0.075 : strip ? W * 0.045 : W * 0.06;
  const ground = stacked ? H * 0.52 : H * 0.82;
  const s = Math.floor((stacked ? H * 0.46 : H * 0.76) / ROWS);
  const treeW = COLS * s;
  const x0 = Math.round(stacked ? W / 2 - treeW / 2 : W - pad - treeW - (strip ? s * 4 : s * 1.2));
  const y0 = Math.round(ground - ROWS * s + s);
  const colW = stacked ? W - pad * 2 : x0 - pad - s * 2;

  // Pixel faces are narrow, sans faces are not: size by the longest line.
  const lines = p.headline.split('\n').filter(Boolean);
  const rows = strip ? [lines.slice(0, 2).join(' '), [...lines.slice(2), p.punch].join(' ')] : stacked ? [lines.slice(0, 2).join(' '), [...lines.slice(2), p.punch].join(' ')] : [...lines, p.punch];
  const longest = Math.max(...rows.map((r) => r.length));
  const cw = p.font === 'vt323' ? 0.41 : 0.58;
  const head = Math.min(stacked ? H * 0.15 : strip ? H * 0.32 : (H * (p.font === 'vt323' ? 0.57 : 0.46)) / rows.length, colW / (longest * cw));
  const small = Math.max(stacked ? W * 0.026 : strip ? H * 0.052 : H * 0.034, 13);
  const punchAt = rows.length - 1;

  const ridgeS = Math.max(2, Math.round(s * (strip ? 0.24 : 0.27)));
  const clear: [number, number] = [x0 - s * 1.5, x0 + treeW + s];
  const btn = p.cta && (
    <span style={{ display: 'inline-block', padding: `${small * 0.62}px ${small * 1.4}px ${small * 0.7}px`, background: p.pop, color: dark ? p.background : '#FFF9EE', fontFamily: FONTS.mono, fontWeight: 700, fontSize: small * 1.2, whiteSpace: 'nowrap', boxShadow: `${small * 0.3}px ${small * 0.3}px 0 ${hexA(p.accent2, 0.9)}` }}>{p.cta}</span>
  );

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.textColor, fontFamily: FONTS.mono }}>
      <Backdrop
        base={p.background}
        grid={{ size: s, opacity: dark ? 0.1 : 0.14, color: dark ? '181,229,80' : '30,42,26', fade: 1 }}
        lift={dark ? hexA(p.accent2, 0.16) : 'rgba(255,255,255,0.55)'}
        glows={dark ? [{ x: x0 + treeW / 2, y: y0 + s * 11, size: treeW * 2.1, color: hexA(p.accent, 0.26), opacity: 1 }, { x: pad, y: H, size: W * 0.6, color: hexA(p.accent2, 0.3), opacity: 0.8 }] : []}
        grain={0}
        vignette={0}
      />
      <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
        <Ridge W={W} s={ridgeS} clear={clear} seed={3} upto={2} amp={0} base={(u) => ground - H * 0.022 - Math.sin(u * 5 + 0.6) * H * 0.012} fill={shade(p.ridge, dark ? -0.22 : 0.3)} tree={shade(p.ridge, dark ? 0.06 : -0.06)} stump={p.ridge} />
        <Ridge W={W} s={ridgeS} clear={clear} seed={21} upto={p.progress / 100} amp={1} base={(u) => ground + Math.sin(u * 7 + 2) * H * 0.006} fill={p.ridge} tree={p.accent2} stump={hexA(p.accent2, 0.55)} />
        {/* A clearing, so the big tree stands on bare ground. */}
        <rect x={x0 - s} y={ground - s * 0.2} width={treeW + s * 2} height={H} fill={p.ridge} />
        <HeartTree p={p} x0={x0} y0={y0} s={s} />
      </svg>

      {/* Reading of the picture, tucked either side of the trunk where the heart leaves room. */}
      <div style={{ position: 'absolute', right: W - (x0 + s * 7.4), top: y0 + s * 17.4, textAlign: 'right', lineHeight: 0.8 }}>
        <div style={{ fontFamily: FONTS.vt323, fontSize: s * 5.2, color: p.accent }}>{p.progress}%</div>
        {!strip && <div style={{ fontSize: Math.max(s * 0.95, 12), lineHeight: 1.5, whiteSpace: 'nowrap' }}>{p.progressLabel}</div>}
      </div>
      {p.legend && (
        <div style={{ position: 'absolute', left: x0 + s * 14, top: y0 + s * 18.6, display: 'flex', alignItems: 'center', gap: s * 0.5, fontSize: Math.max(s * 0.95, 12), fontWeight: 700, whiteSpace: 'nowrap' }}>
          <span style={{ width: s, height: s, background: p.pop }} />
          {p.legend}
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { top: H * 0.56 } : { top: strip ? H * 0.09 : H * 0.075 }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ display: 'block', height: small * 2, marginBottom: small * 0.8, objectFit: 'contain' }} />}
        <div style={{ fontWeight: 700, fontSize: small, color: dark ? p.accent : p.textColor, display: 'flex', alignItems: 'center', gap: small * 0.6 }}>
          <span style={{ width: small * 0.7, height: small * 0.7, background: p.pop }} />
          {p.eyebrow}
        </div>
        <div style={{ ...displayFace(p.font), fontSize: head, lineHeight: p.font === 'vt323' ? 0.78 : 0.95, letterSpacing: '-0.02em', marginTop: small * 0.7, whiteSpace: 'nowrap' }}>
          {rows.map((r, i) => (
            <div key={i}>
              {i === punchAt ? (
                <>
                  {r.slice(0, r.length - p.punch.length)}
                  <span style={{ color: p.pop }}>{p.punch}</span>
                </>
              ) : (
                r
              )}
            </div>
          ))}
        </div>
        {!strip && <div style={{ fontSize: small, lineHeight: 1.45, marginTop: small * (stacked ? 0.9 : 1.1), maxWidth: small * 34 }}>{p.body}</div>}
      </div>

      {/* The action stands on the ground itself, clear of the tree line. */}
      <div style={{ position: 'absolute', left: pad, top: stacked ? H * 0.87 : ground, height: stacked ? H * 0.1 : H - ground, display: 'flex', alignItems: 'center', gap: small * 1.4 }}>
        {btn}
        <span style={{ fontSize: small, whiteSpace: 'nowrap' }}>{p.url}</span>
      </div>
    </div>
  );
}
