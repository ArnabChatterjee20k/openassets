import { z } from 'zod';
import { color, font, image, num, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, FilmOverlay, hexA, rand } from '@/kit';
import { Clam, DepthText, FanCoral, Jelly, Kelp, NablaPalette, PixelHeart, Shafts, blend } from './sea';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Save the Date',
  description: 'Save-the-date header for an after-hours aquarium wedding: a clam opens on the sea bed and its pearl ring lights the names, date and venue. Takes an optional couple photo.',
  tags: ['wedding', 'save the date', 'invitation', 'engagement', 'aquarium', 'social'],
};

export const schema = z.object({
  title: text('Title').default('Save the date'),
  name1: text('First name').default('Ines'),
  name2: text('Second name').default('Oskar'),
  date: text('Date').default('Sat 12 June 2027'),
  venue: text('Venue').default('Pier 9 Aquarium, after closing'),
  cta: text('Button (empty to hide)').default('RSVP by 1 May'),
  photo: image('Couple photo (optional)').default(''),
  font: font('Title font').default('nabla'),
  background: color('Water').default('#021B26'),
  surface: color('Sea bed').default('#06303F'),
  ink: color('Text').default('#E6FFFA'),
  accent: color('Pearl light').default('#2EF2C4'),
  accent2: color('Shell').default('#1B7FA6'),
  pop: color('Hearts and cushion').default('#FF7A59'),
  glow: num(0, 1, 0.05, 'Pearl glow').default(1),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  dusk: { background: '#2B1B2E', surface: '#45293F', ink: '#FFE9D6', accent: '#FFB48A', accent2: '#B0486F', pop: '#FFD27F', name1: 'Priya', name2: 'Tom', date: 'Fri 20 Aug 2027', venue: 'Harbour House, at sunset', cta: 'RSVP by 1 July' },
  'black-tie': { font: 'bodoni', background: '#0D0D0F', surface: '#1C1C20', ink: '#F3EDE2', accent: '#E8D9B5', accent2: '#8A6E3C', pop: '#7A1F2B', name1: 'Amara', name2: 'Jules', date: 'Sat 9 Oct 2027', venue: 'The Oyster Rooms, black tie', cta: 'Reply by 1 Sept' },
  lilac: { background: '#231942', surface: '#3A2C6B', ink: '#F4EEFF', accent: '#F9B8D4', accent2: '#7C68E8', pop: '#2EC4B6', name1: 'Mei', name2: 'Hana', date: 'Sun 4 April 2027', venue: 'Tidepool Garden, noon', cta: 'RSVP by 1 March' },
  'last-call': { title: 'RSVP now', cta: 'Reply by Saturday', pop: '#FF5C8A' },
};

type P = z.infer<typeof schema> & BannerSize;

/** Break a title into lines of at most `max` characters. */
function lines(s: string, max: number) {
  const out: string[] = [];
  for (const w of s.trim().split(/\s+/)) {
    const last = out[out.length - 1];
    if (last && last.length + 1 + w.length <= max) out[out.length - 1] = `${last} ${w}`;
    else out.push(w);
  }
  return out;
}

export default function SaveTheDate(p: P) {
  const { width: W, height: H } = p;
  const ratio = W / H;
  const strip = ratio > 3;
  const stacked = ratio < 1.3;
  const m = Math.min(W, H);
  const pad = stacked ? W * 0.075 : Math.max(W * 0.05, H * 0.09);
  const colW = stacked ? W - pad * 2 : W * (strip ? 0.58 : 0.53);

  const title = lines(p.title, strip ? 14 : 8);
  const longest = Math.max(...title.map((l) => l.length));
  const em = p.font === 'nabla' ? 0.61 : 0.7;
  const size = Math.min(colW / (longest * em), (H * (stacked ? 0.225 : strip ? 0.32 : 0.44)) / title.length);
  const nameLen = p.name1.length + p.name2.length + 3;
  const nameSize = Math.min(m * (strip ? 0.088 : 0.062), colW / (nameLen * 0.86));
  const small = Math.max(Math.round(m * (strip ? 0.047 : 0.0265)), 13);
  const dateSize = Math.round(small * 1.12);

  // Clam: big, sitting in the sea bed, hinge at (cx, cy).
  const s = stacked ? W / 1000 : strip ? H / 395 : H / 560;
  const cx = stacked ? W * 0.5 : W - pad - 195 * s - (strip ? W * 0.02 : 0);
  const cy = stacked ? H * 0.245 : H * (strip ? 0.57 : 0.6);
  const floor = stacked ? H * 0.355 : H * 0.8;
  const kelp = blend(p.surface, p.accent2, 0.28);
  const kelpFar = blend(p.surface, p.background, 0.25);

  const dune = (y: number, amp: number, k: number) => {
    const pts = Array.from({ length: 9 }, (_, i) => [(W * i) / 8, y + Math.sin(i * 1.3 + k) * amp]);
    let d =`M0,${H} L${pts[0].join(',')}`;
    for (let i = 1; i < pts.length; i++) {
      const hx = (pts[i][0] - pts[i - 1][0]) / 2;
      d += ` C${pts[i - 1][0] + hx},${pts[i - 1][1]} ${pts[i][0] - hx},${pts[i][1]} ${pts[i].join(',')}`;
    }
    return `${d} L${W},${H} Z`;
  };

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.ink, background: p.background }}>
      <NablaPalette />
      <Backdrop
        base={p.background}
        grid={false}
        lift={hexA(p.accent2, 0.16)}
        vignette={0}
        grain={0}
        glows={[
          { x: cx, y: cy - 70 * s, size: 900 * s, color: hexA(p.accent, 0.42), opacity: p.glow },
          { x: W * 0.3, y: 0, size: W * 0.9, color: hexA(p.accent2, 0.5), opacity: 0.7 },
        ]}
      />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <radialGradient id="std-pool">
            <stop offset="0" stopColor={p.accent} stopOpacity="0.75" />
            <stop offset="1" stopColor={p.accent} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="std-bed" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={blend(p.surface, p.accent2, 0.35)} />
            <stop offset="0.4" stopColor={p.surface} />
            <stop offset="1" stopColor={blend(p.surface, p.background, 0.7)} />
          </linearGradient>
          <clipPath id="std-clip">
            <path d={dune(floor, H * 0.018, 1)} />
          </clipPath>
        </defs>
        <Shafts w={W} h={H} color={p.accent2} phase={0.6} opacity={0.55} id="std" />

        {/* Far kelp forest, then the bed. */}
        {Array.from({ length: stacked ? 9 : 15 }, (_, i) => {
          const x = (W * (i + rand(i * 3.3))) / (stacked ? 9 : 15);
          const near = Math.abs(x - cx) < 190 * s;
          return <Kelp key={i} x={x} y={floor + H * 0.03} h={m * (near ? 0.2 : 0.26 + rand(i * 7.1) * 0.22)} color={kelpFar} phase={i * 1.9} />;
        })}
        <path d={dune(floor - H * 0.025, H * 0.02, 3.4)} fill={blend(p.surface, p.background, 0.35)} />
        <path d={dune(floor, H * 0.018, 1)} fill="url(#std-bed)" />
        <g clipPath="url(#std-clip)">
          <ellipse cx={cx} cy={cy + 135 * s} rx={430 * s} ry={90 * s} fill="url(#std-pool)" opacity={0.65 * p.glow} />
          {/* ripples in the sand catch the pearl's light */}
          {Array.from({ length: 16 }, (_, i) => {
            const y = floor + H * (0.03 + rand(i * 2.7) * 0.2);
            const x = cx + (rand(i * 5.1) - 0.5) * 860 * s;
            const l = (30 + rand(i) * 70) * s;
            return <path key={i} d={`M${x - l},${y} q${l},${-7 * s} ${l * 2},0`} fill="none" stroke={p.accent} strokeWidth={2.2 * s} strokeLinecap="round" opacity={0.42 * Math.max(0, 1 - Math.abs(x - cx) / (430 * s))} />;
          })}
        </g>

        {/* Silhouettes framing the clam. */}
        {!strip && <FanCoral x={cx - 262 * s} y={cy + 140 * s} s={0.72 * s} color={blend(p.pop, p.background, 0.42)} />}
        <Kelp x={cx + 232 * s} y={cy + 140 * s} h={300 * s} color={kelp} phase={0.8} />
        <Kelp x={cx + 262 * s} y={cy + 150 * s} h={200 * s} color={kelp} phase={2.1} />

        <ellipse cx={cx} cy={cy + 158 * s} rx={215 * s} ry={24 * s} fill={blend(p.background, '#000000', 0.4)} opacity="0.7" />
        <Clam x={cx} y={cy} s={s} open={1} glow={p.glow} c={p} photo={p.photo} />

        {/* Two jellyfish, one per name. */}
        {!strip && <Jelly x={stacked ? W * 0.14 : cx - 284 * s} y={stacked ? H * 0.15 : cy + 6 * s} s={(stacked ? 0.62 : 0.38) * s} phase={0.4} rot={12} color={p.accent} ink={p.ink} id="std-j1" />}
        {!strip && <Jelly x={stacked ? W * 0.87 : cx + 190 * s} y={stacked ? H * 0.12 : cy - 282 * s} s={0.5 * s} phase={2.4} rot={-14} color={p.pop} ink={p.ink} id="std-j2" />}

        {/* Bubbles off the pearl: round up close, pixels further out. */}
        {Array.from({ length: 22 }, (_, i) => {
          const t = rand(i * 4.7);
          const x = cx + (rand(i * 8.3) - 0.5) * (90 + 330 * t) * s;
          const y = cy - (150 + t * 330) * s;
          const r = (3 + rand(i * 2.9) * 7) * s;
          return i % 3 === 0 ? (
            <rect key={i} x={x} y={y} width={r} height={r} fill={p.accent} opacity={0.75 - t * 0.35} />
          ) : (
            <g key={i} opacity={0.85 - t * 0.4}>
              <circle cx={x} cy={y} r={r} fill={hexA(p.accent, 0.16)} stroke={p.accent} strokeWidth={1.6 * s} />
              <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.22} fill={p.ink} />
            </g>
          );
        })}
      </svg>
      <FilmOverlay vignette={0.42} grain={0.07} />

      {/* Copy */}
      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          display: 'flex',
          flexDirection: 'column',
          ...(stacked ? { top: H * 0.425, bottom: 0, alignItems: 'center', textAlign: 'center' } : { top: 0, bottom: 0, justifyContent: 'center', alignItems: 'flex-start' }),
        }}
      >
        {!stacked && (
          <div style={{ display: 'flex', alignItems: 'center', gap: nameSize * 0.45, fontFamily: FONTS.rubikmono, fontSize: nameSize, lineHeight: 1, textTransform: 'uppercase', whiteSpace: 'nowrap', marginBottom: size * (strip ? 0.12 : 0.2) }}>
            {p.name1}
            <PixelHeart size={nameSize * 1.05} color={p.pop} shine={p.ink} />
            {p.name2}
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'inherit', marginBottom: small * (strip ? 1.1 : 1.3) }}>
          {title.map((l, i) => (
            <DepthText key={i} font={p.font} size={size} face={p.accent} top={p.ink} side={p.accent2} edge={p.background} style={{ marginTop: i ? -size * 0.03 : 0 }}>
              {l}
            </DepthText>
          ))}
        </div>
        {stacked && (
          <div style={{ display: 'flex', alignItems: 'center', gap: nameSize * 0.45, fontFamily: FONTS.rubikmono, fontSize: nameSize, lineHeight: 1, textTransform: 'uppercase', whiteSpace: 'nowrap', marginBottom: small * 1.1 }}>
            {p.name1}
            <PixelHeart size={nameSize * 1.05} color={p.pop} shine={p.ink} />
            {p.name2}
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: small * 1.4 }}>
          <div>
            <div style={{ fontFamily: FONTS.pressstart, fontSize: dateSize, lineHeight: 1.3, color: p.accent, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{p.date}</div>
            <div style={{ fontFamily: FONTS.pressstart, fontSize: small * 0.82, lineHeight: 1.3, marginTop: small * 0.55, whiteSpace: 'nowrap' }}>{p.venue}</div>
          </div>
          {p.cta && strip && <Cta p={p} small={small} />}
        </div>
        {p.cta && !strip && (
          <div style={{ marginTop: small * (stacked ? 1.1 : 1.5) }}>
            <Cta p={p} small={small} />
          </div>
        )}
      </div>
    </div>
  );
}

/** Arcade button: hard-edged, with a pressed-in lower lip. */
function Cta({ p, small }: { p: P; small: number }) {
  return (
    <span
      style={{
        display: 'inline-block',
        fontFamily: FONTS.rubikmono,
        fontSize: small * 1.05,
        lineHeight: 1,
        padding: `${small * 0.85}px ${small * 1.2}px`,
        borderRadius: small * 0.5,
        color: p.background,
        background: p.accent,
        boxShadow: `0 ${small * 0.38}px 0 ${blend(p.accent, p.background, 0.55)}, 0 0 ${small * 2.4}px ${hexA(p.accent, 0.4)}`,
        textTransform: 'uppercase',
        whiteSpace: 'nowrap',
      }}
    >
      {p.cta}
    </span>
  );
}
