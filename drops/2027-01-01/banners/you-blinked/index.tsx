import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS, type FontKey } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { displayFace, hexA } from '@/kit';
import { BLINKER, Brackets, Shot, StampArt, ditherPath, type Inks } from './art';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'You Blinked Banner',
  description: 'Free-retake banner for a photo-sticker booth: a tilted sheet of four friends’ shots, with viewfinder brackets on the one person whose eyes are shut.',
  tags: ['photo booth', 'stickers', 'friends', 'offer', 'social', 'hero'],
};

export const schema = z.object({
  eyebrow: text('Eyebrow').default('Unit 9, Crown Arcade'),
  headline: textarea('Headline (one line per row)').default('You blinked.\nGo again,\nfree.'),
  body: textarea('Body').default('Four shots, sixteen stickers, £8 a sheet. If anyone shuts their eyes, the retake is on us.'),
  cta: text('Button (empty to hide)').default('Find the booth'),
  tag: text('Detection label').default('Blink detected'),
  sheetLabel: text('Printed on the sheet').default('blinked.example'),
  photo: image('Your photo (replaces shot 1)').default(''),
  logo: image('Logo (optional)').default(''),
  font: font('Headline font').default('vt323'),
  background: color('Background').default('#FDF3F8'),
  surface: color('Blink shot').default('#F7DDEB'),
  textColor: color('Text').default('#3A1F4A'),
  accent: color('Accent').default('#FF6FAE'),
  accent2: color('Second accent').default('#8A7BFF'),
  pop: color('Brackets').default('#4FD1C5'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'two-sheet-tuesday': {
    headline: 'Two sheets.\nOne price.\nTuesdays.', body: 'Every Tuesday in January: two sheets of stickers for £8, so nobody has to share.', cta: 'See the dates',
    background: '#E9E6FF', surface: '#FFD3E6', accent: '#8A7BFF', accent2: '#FF6FAE', pop: '#FFD84D', textColor: '#2A1A55',
  },
  citrus: { background: '#FFF8E1', surface: '#FFE9A8', textColor: '#4A2412', accent: '#FF8A1F', accent2: '#FF5C96', pop: '#4CC36A' },
  'late-opening': {
    eyebrow: 'Fridays until midnight', headline: 'Worst photo\nof the night?\nFrame it.', body: 'The booth stays open late on Fridays. Bring whoever is still standing.', cta: 'Plan a Friday',
    background: '#1B0B2E', surface: '#4A2A73', textColor: '#FFEFFA', accent: '#FF5CA8', accent2: '#9B7BFF', pop: '#5CF2DE',
  },
  'party-hire': {
    font: 'pressstart', eyebrow: 'Blinked on wheels', headline: 'Hire\nthe booth', body: 'Weddings, leaving dos and birthdays. £320 for three hours, unlimited sheets, one of us to fix the printer.', cta: 'Check a date',
    background: '#E6F8F5', surface: '#FFE0EC', accent: '#FF7A9C', accent2: '#3FA7C4', pop: '#FFC93C', textColor: '#16384A',
  },
};

type P = z.infer<typeof schema> & BannerSize;

/** Average advance per character, in em, so the headline can be sized to its column. */
const ADVANCE: Partial<Record<FontKey, number>> = { vt323: 0.405, pressstart: 1, silkscreen: 0.8, mono: 0.6, spacemono: 0.61, majormono: 0.62, anton: 0.48, bebas: 0.42, shoulders: 0.45, unbounded: 0.78, dela: 0.85, rubikmono: 0.86, bungee: 0.74, climate: 1, nabla: 0.7, archivo: 0.68 };

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
};

/** Printed sheet: four shots on white, with the blinker marked. `w` is its width. */
function Sheet({ w, p, c }: { w: number; p: P; c: Inks }) {
  const pad = w * 0.045;
  const shot = (w - pad * 3) / 2;
  const h = pad * 3 + shot * 2 + w * 0.085;
  const shadow = isDark(p.background) ? '#05000F' : p.textColor;
  const box = shot * 0.5;
  const tagSize = w * 0.036;
  return (
    <div style={{ position: 'relative', width: w, height: h, background: '#FFFDFE', borderRadius: w * 0.02, boxShadow: `0 ${w * 0.012}px ${w * 0.03}px ${hexA(shadow, 0.18)}, 0 ${w * 0.05}px ${w * 0.11}px ${hexA(shadow, 0.28)}` }}>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ position: 'absolute', left: pad + (i % 2) * (shot + pad), top: pad + Math.floor(i / 2) * (shot + pad), width: shot, height: shot, borderRadius: w * 0.012, overflow: 'hidden' }}>
          <Shot n={i} c={c} photo={i === 0 && p.photo ? p.photo : undefined} />
        </div>
      ))}
      {/* Detection brackets and label on the shut eyes */}
      <div style={{ position: 'absolute', left: pad * 2 + shot + shot * BLINKER.x - box / 2, top: pad * 2 + shot + shot * BLINKER.y - box * 0.5, width: box, height: box }}>
        <Brackets color={p.pop} weight={7} />
      </div>
      {p.tag && (
        <div style={{ position: 'absolute', right: -w * 0.035, top: pad * 2 + shot + shot * 0.93 - tagSize, background: p.pop, color: '#2B1638', fontFamily: FONTS.silkscreen, fontSize: tagSize, lineHeight: 1, padding: `${tagSize * 0.5}px ${tagSize * 0.7}px ${tagSize * 0.55}px`, whiteSpace: 'nowrap', boxShadow: `${w * 0.008}px ${w * 0.008}px 0 #2B1638` }}>{p.tag}</div>
      )}
      <div style={{ position: 'absolute', left: pad, right: pad, bottom: pad * 0.7, display: 'flex', flexDirection: 'row-reverse', justifyContent: 'flex-start', gap: w * 0.05, alignItems: 'center', fontFamily: FONTS.silkscreen, fontSize: w * 0.03, lineHeight: 1, color: '#3A1F4A' }}>
        <span>{p.sheetLabel}</span>
        <svg viewBox="-34 -6 68 12" width={w * 0.17} style={{ overflow: 'visible' }}>
          {(['heart', 'star', 'spark'] as const).map((k, i) => (
            <g key={k} transform={`translate(${(i - 1) * 24} 0)`}>
              <StampArt kind={k} size={14} fill={[p.accent, p.accent2, p.pop][i]} />
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

/** A peeled-off single: one shot with a white die-cut edge. */
function Single({ n, size, c, style }: { n: number; size: number; c: Inks; style: React.CSSProperties }) {
  return (
    <div style={{ position: 'absolute', width: size, height: size, padding: size * 0.06, borderRadius: size * 0.16, background: '#FFFDFE', boxShadow: `0 ${size * 0.05}px ${size * 0.16}px ${hexA('#1B0B2E', 0.3)}`, ...style }}>
      <div style={{ width: '100%', height: '100%', borderRadius: size * 0.11, overflow: 'hidden' }}>
        <Shot n={n} c={c} stamps={false} />
      </div>
    </div>
  );
}

export default function YouBlinked(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);
  const c: Inks = { ink: dark ? '#3A1F4A' : p.textColor, accent: p.accent, accent2: p.accent2, pop: p.pop, surface: p.surface };

  const pad = stacked ? W * 0.075 : strip ? W * 0.045 : W * 0.06;
  const colW = stacked ? W - pad * 2 : W * (strip ? 0.5 : 0.4);
  const rows = p.headline.split('\n').filter(Boolean);
  // Where height is tight, three short rows become two.
  const lines = (strip || stacked) && rows.length > 2 ? [rows[0], rows.slice(1).join(' ')] : rows;
  const longest = Math.max(...lines.map((l) => l.length), 4);
  const maxBlock = stacked ? H * 0.19 : H * (strip ? 0.46 : 0.45);
  const LH = p.font === 'vt323' ? 0.76 : 1.08;
  const head = Math.min(colW / (longest * (ADVANCE[p.font] ?? 0.58)), maxBlock / (lines.length * LH));
  const unit = stacked ? W / 1080 : Math.min(H / (strip ? 396 : 630), W / 1100);
  const body = Math.max(13, unit * (stacked ? 27 : 22));
  const label = Math.max(12, unit * (stacked ? 24 : 19));

  // The sheet bleeds off the edge: bigger is funnier.
  const sheetW = stacked ? W * 0.44 : strip ? H * 0.86 : Math.min(H * 0.86, W * 0.44);
  const sheetX = stacked ? W * 0.53 : W - pad * (strip ? 1.6 : 0.75) - sheetW / 2;
  const sheetY = stacked ? H * 0.26 : strip ? H * 0.5 : H * 0.5;
  const tilt = stacked ? 5 : strip ? 6 : 6;

  // Dithered light: a pool of accent behind the sheet, thinning toward the copy.
  const cell = Math.max(4, Math.round(Math.min(W, H) / (strip ? 66 : 84)));
  const cols = Math.ceil(W / cell);
  const gridRows = Math.ceil(H / cell);
  const ax = sheetX / W;
  const ay = sheetY / H;
  const far = strip ? 0.95 : 0.66;
  const field = (k: number) => (u: number, v: number) => {
    const d = Math.hypot(((u - ax) * W) / Math.min(W, H), ((v - ay) * H) / Math.min(W, H));
    // Clear the copy's side so small text always sits on flat colour.
    const guard = stacked ? (0.51 - v) / 0.2 : (u - (strip ? 0.54 : 0.43)) / 0.34;
    return Math.min(k - d / far, guard);
  };

  const last = lines.length - 1;
  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.background, color: p.textColor, fontFamily: FONTS.mono }}>
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 60% 80% at ${stacked ? '50% 20%' : '18% 20%'}, ${dark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.85)'}, transparent 70%)` }} />
      <svg viewBox={`0 0 ${cols} ${gridRows}`} width={cols * cell} height={gridRows * cell} style={{ position: 'absolute', left: 0, top: 0 }} shapeRendering="crispEdges">
        <path d={ditherPath(cols, gridRows, field(1.24))} fill={p.accent} opacity={dark ? 0.55 : 0.5} />
        <path d={ditherPath(cols, gridRows, field(0.98))} fill={p.accent2} opacity={dark ? 0.9 : 0.75} />
      </svg>

      {/* Second sheet peeking out behind, then the hero sheet */}
      <div style={{ position: 'absolute', left: sheetX - sheetW / 2, top: sheetY - sheetW * 0.53, rotate: `${tilt - 13}deg`, translate: `${-sheetW * 0.045}px ${sheetW * 0.015}px`, width: sheetW, height: sheetW * 1.06, background: '#FFF6FA', borderRadius: sheetW * 0.02, boxShadow: `0 ${sheetW * 0.02}px ${sheetW * 0.06}px ${hexA('#1B0B2E', 0.25)}` }} />
      <div style={{ position: 'absolute', left: sheetX - sheetW / 2, top: sheetY - sheetW * 0.53, rotate: `${tilt}deg` }}>
        <Sheet w={sheetW} p={p} c={c} />
      </div>
      {!strip && <Single n={2} size={sheetW * 0.27} c={c} style={stacked ? { left: W * 0.055, top: H * 0.3, rotate: '-14deg' } : { left: sheetX - sheetW * 0.63, top: H - sheetW * 0.32, rotate: '-13deg' }} />}
      {strip && <Single n={2} size={H * 0.4} c={c} style={{ left: sheetX - sheetW * 0.5 - H * 0.52, top: H * 0.47, rotate: '-12deg' }} />}

      {/* Copy */}
      <div style={{ position: 'absolute', left: pad, width: colW, ...(stacked ? { bottom: H * 0.055 } : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }) }}>
        {p.logo && <img src={p.logo} alt="" style={{ height: label * 2, objectFit: 'contain', objectPosition: 'left', alignSelf: 'flex-start', marginBottom: label * 0.8 }} />}
        <div style={{ fontFamily: FONTS.silkscreen, fontSize: label, lineHeight: 1, display: 'flex', alignItems: 'center', gap: label * 0.6 }}>
          <span style={{ width: label * 0.62, height: label * 0.62, background: p.accent, flex: 'none' }} />
          {p.eyebrow}
        </div>
        <div style={{ ...displayFace(p.font), fontSize: head, lineHeight: LH, letterSpacing: p.font === 'vt323' ? '-0.01em' : undefined, marginTop: label * (strip ? 0.5 : 0.9), marginBottom: head * 0.16 }}>
          {lines.map((l, i) => (
            <div key={i} style={{ whiteSpace: 'nowrap', position: 'relative', width: 'fit-content' }}>
              {/* Glow-pen underline, drawn under the last row */}
              {i === last && (
                <svg viewBox="0 0 200 16" preserveAspectRatio="none" style={{ position: 'absolute', left: '-1%', width: '102%', bottom: -head * 0.06, height: head * 0.15, overflow: 'visible' }}>
                  <path d="M3 9C24 3 38 3 56 8S92 14 112 8S150 3 166 7S188 11 197 6" fill="none" stroke={hexA(p.accent, 0.35)} strokeWidth={head * 0.14} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
                  <path d="M3 9C24 3 38 3 56 8S92 14 112 8S150 3 166 7S188 11 197 6" fill="none" stroke={p.accent} strokeWidth={head * 0.055} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
                </svg>
              )}
              <span style={{ position: 'relative' }}>{l}</span>
            </div>
          ))}
        </div>
        {!strip && p.body && <div style={{ fontSize: body, lineHeight: 1.45, textWrap: 'pretty', maxWidth: stacked ? colW : Math.min(colW * 0.9, body * 27), marginTop: body * 0.5 }}>{p.body}</div>}
        {p.cta && (
          <div style={{ marginTop: body * (strip ? 0.6 : 1.25) }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: body * 0.7, background: p.textColor, color: p.background, fontWeight: 700, fontSize: body * (strip ? 0.95 : 1), lineHeight: 1, padding: `${body * 0.72}px ${body * 1.05}px`, boxShadow: `${body * 0.3}px ${body * 0.3}px 0 ${p.accent}`, whiteSpace: 'nowrap' }}>
              {p.cta}
              <svg viewBox="0 0 7 7" width={body * 0.8} height={body * 0.8} shapeRendering="crispEdges">
                <path d="M0 3h5v1h-5zM3 1h1v1h-1zM4 2h1v1h-1zM5 3h1v1h-1zM4 4h1v1h-1zM3 5h1v1h-1z" fill={p.accent} />
              </svg>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
