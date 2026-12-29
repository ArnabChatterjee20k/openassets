import { z } from 'zod';
import { color, font, image, select, text, textarea } from '@/lib/params';
import { FONTS, type FontKey } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { FilmOverlay, displayFace, shade } from '@/kit';
import { LENS_X, RIM, Specs, lensPath } from './specs';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Second Pair Week Banner',
  description: 'Sale banner for an optician: an eye chart that spells the offer, out of focus everywhere except through the red frames held in front of it.',
  tags: ['sale', 'eyewear', 'optician', 'eye chart', 'half price', 'social'],
};

export const schema = z.object({
  brand: text('Brand').default('Unsquint'),
  label: text('Label').default('Second Pair Week'),
  headline: text('Headline').default('Stop squinting.'),
  headline2: text('Headline, second line').default('Get two.'),
  body: textarea('Body').default('Choose any two frames with prescription lenses. The first is from $145, the second is half that.'),
  cta: text('Button (empty to hide)').default('Book a fitting'),
  row1: text('Chart row 1').default('2ND'),
  row2: text('Chart row 2').default('PAIR'),
  lensLeft: text('In the left lens').default('HALF'),
  lensRight: text('In the right lens').default('PRICE'),
  readLine: text('Line to read').default('11–17 January'),
  shape: select(['round', 'square'], 'Frame shape').default('round'),
  font: font('Headline font').default('instrument'),
  background: color('Background').default('#F5F5F0'),
  panel: color('Chart').default('#E6E6E1'),
  ink: color('Text').default('#0A0A0A'),
  accent: color('Frames and red line').default('#E3000F'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'red-wall': { panel: '#E3000F', accent: '#0A0A0A' },
  'eye-test-month': {
    label: 'Eye Test Month', headline: 'When was your last one?', headline2: 'Exactly.', body: 'Two years is the usual advice. A full test takes 30 minutes and is free with any pair of glasses.', cta: 'Book an eye test',
    row1: '30', row2: 'MINUTES', lensLeft: 'EYE', lensRight: 'TEST', readLine: 'All of February', shape: 'square', background: '#E9EEF1', panel: '#D3DDE3', ink: '#17242E', accent: '#2F6F8F',
  },
  'home-try-on': {
    label: 'Home Try-On', headline: 'Five frames.', headline2: 'Your own mirror.', body: 'Pick five, wear them for five days, send back the ones your sister vetoes. Postage is on us both ways.', cta: 'Fill your box',
    row1: '5', row2: 'FRAMES', lensLeft: 'FREE', lensRight: 'BOX', readLine: 'Keep it five days', background: '#EEF1E6', panel: '#D3DDBE', ink: '#1E2A1A', accent: '#E85D3F',
  },
  'black-tie': {
    label: 'The Gold Edition', headline: 'Forty pairs.', headline2: 'Then never again.', body: 'The No. 4 in brushed gold acetate, numbered inside the left arm. $320 with prescription lenses.', cta: 'Reserve a number',
    row1: 'NO. 4', row2: 'GOLD', lensLeft: 'ONLY', lensRight: 'FORTY', readLine: 'From 5 February', background: '#0D0D0F', panel: '#1F1F23', ink: '#F3EDE2', accent: '#C9A45C',
  },
};

type P = z.infer<typeof schema> & BannerSize;

const lumOf = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return (((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) / 255;
};
/** Rough advance per character, so type can be fitted without measuring. */
const EM: Partial<Record<FontKey, number>> = { instrument: 0.41, unbounded: 0.78, archivo: 0.66, syne: 0.66, anton: 0.45, bebas: 0.42, shoulders: 0.44, bodoni: 0.52, familjen: 0.52 };
const em = (f: FontKey) => EM[f] ?? 0.56;

/** Largest size at which every line, wrapped at spaces, fits w × h. */
function fit(lines: string[], k: number, w: number, h: number, max: number, leading: number) {
  for (let size = max; size > 8; size *= 0.97) {
    let rows = 0;
    let ok = true;
    for (const line of lines.filter(Boolean)) {
      let used = 0;
      rows++;
      for (const word of line.split(' ')) {
        const len = word.length * k * size;
        if (len > w) ok = false;
        if (used && used + len + size * 0.24 > w) {
          rows++;
          used = len;
        } else used += (used ? size * 0.24 : 0) + len;
      }
    }
    if (ok && rows * size * leading <= h) return size;
  }
  return 8;
}

export default function SecondPairWeek(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;

  // The chart panel and the frames in front of it.
  const hero = stacked ? { x: 0, y: 0, w: W, h: H * 0.56 } : { x: W * (strip ? 0.5 : 0.46), y: 0, w: W * (strip ? 0.5 : 0.54), h: H };
  const span = 2 * (LENS_X + 1 + RIM + 0.1);
  const r = Math.min((hero.w * (strip ? 0.72 : 0.84)) / span, hero.h * (strip ? 0.29 : 0.21));
  // Square and portrait posts: lift the frames a little so the date has air.
  const cx = hero.w / 2;
  const cy = hero.h * (strip ? 0.6 : stacked ? 0.575 : 0.615);
  const lightPanel = lumOf(p.panel) > 0.45;
  const letters = lightPanel ? p.ink : '#F5F5F0';
  const chartInk = lumOf(letters) > 0.5 && lightPanel ? '#0A0A0A' : letters;
  const face = { fontFamily: FONTS[p.font], fontWeight: displayFace(p.font).fontWeight as number };
  const k = em(p.font) * 1.32; // caps run wider than the average letter

  const above = cy - r * (1 + RIM);
  const rows = (strip ? [`${p.row1} ${p.row2}`.trim()] : [p.row1, p.row2]).filter(Boolean);
  // Cap heights and baselines as shares of the space above the frames; the top row bleeds off slightly.
  const layout = rows.length > 1 ? [{ cap: 0.56, base: 0.52 }, { cap: 0.31, base: 0.92 }] : [{ cap: strip ? 0.72 : 0.8, base: strip ? 0.84 : 0.88 }];
  const chart = rows.map((s, i) => ({ s, size: Math.min((above * layout[i].cap) / 0.7, (hero.w * (i ? 0.8 : 0.86)) / Math.max(1, s.length * k)), y: above * layout[i].base }));
  const word = (s: string) => Math.min(r * 0.98, (r * 1.72) / Math.max(1, s.length * k));
  const lensSize = Math.min(word(p.lensLeft || ' '), word(p.lensRight || ' '));
  const lineSize = Math.min(hero.h * (strip ? 0.075 : 0.052), (hero.w * 0.8) / Math.max(8, p.readLine.length * 0.72));
  const lineY = Math.min(hero.h - lineSize * 1.6, cy + r * (1 + RIM) + (hero.h - cy - r * (1 + RIM)) * 0.55);
  const lineW = Math.min(hero.w * 0.8, p.readLine.length * lineSize * 0.68);

  const Letters = ({ inLens }: { inLens?: boolean }) => (
    <g fill={chartInk} textAnchor="middle" {...face}>
      {chart.map((c, i) => (
        <text key={i} x={cx} y={c.y} fontSize={c.size} letterSpacing={c.size * 0.02}>
          {c.s}
        </text>
      ))}
      {[p.lensLeft, p.lensRight].map((s, i) => (
        <text key={i} x={cx + (i ? 1 : -1) * r * LENS_X} y={cy + lensSize * 0.34} fontSize={lensSize} fill={inLens ? '#0A0A0A' : undefined}>
          {s}
        </text>
      ))}
    </g>
  );

  // Copy column.
  const pad = stacked ? W * 0.065 : Math.max(W * 0.042, H * 0.075);
  const colW = stacked ? W - pad * 2 : hero.x - pad * 2;
  const small = stacked ? H * 0.026 : H * (strip ? 0.064 : 0.036);
  const heads = [p.headline, p.headline2];
  const head = fit(heads, em(p.font), colW, H * (stacked ? 0.16 : strip ? 0.48 : 0.42), H * (stacked ? 0.1 : strip ? 0.27 : 0.21), 0.94);
  const accentText = Math.abs(lumOf(p.accent) - lumOf(p.background)) > 0.25 ? p.accent : p.ink;
  const rule = { height: Math.max(1, H * 0.0022), background: p.ink };

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.background, color: p.ink, fontFamily: FONTS.familjen }}>
      <svg width={hero.w} height={hero.h} viewBox={`0 0 ${hero.w} ${hero.h}`} style={{ position: 'absolute', left: hero.x, top: hero.y }}>
        <defs>
          <radialGradient id="spw-lit" cx="0.42" cy="0.3" r="0.95">
            <stop offset="0" stopColor={shade(p.panel, 0.45)} stopOpacity={lightPanel ? 1 : 0.35} />
            <stop offset="0.6" stopColor={p.panel} stopOpacity="0" />
            <stop offset="1" stopColor={shade(p.panel, -0.3)} stopOpacity="0.55" />
          </radialGradient>
          <filter id="spw-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={r * 0.085} />
          </filter>
          <filter id="spw-shadow" x="-40%" y="-60%" width="180%" height="240%">
            <feGaussianBlur stdDeviation={r * 0.13} />
          </filter>
          <clipPath id="spw-lens">
            <path d={`${lensPath(p.shape, cx - r * LENS_X, cy, r)}${lensPath(p.shape, cx + r * LENS_X, cy, r)}`} />
          </clipPath>
        </defs>
        <rect width={hero.w} height={hero.h} fill={p.panel} />
        <rect width={hero.w} height={hero.h} fill="url(#spw-lit)" />
        <g filter="url(#spw-blur)" opacity={0.88}>
          <Letters />
        </g>
        {/* The frames' shadow on the chart, down and to the right */}
        <g transform={`translate(${cx + r * 0.2} ${cy + r * 0.34})`} filter="url(#spw-shadow)" opacity={lightPanel ? 0.3 : 0.5}>
          <path fillRule="evenodd" d={[-1, 1].map((s) => lensPath(p.shape, s * r * LENS_X, 0, r * (1 + RIM)) + lensPath(p.shape, s * r * LENS_X, 0, r)).join('')} fill="#0A0A0A" />
        </g>
        <g clipPath="url(#spw-lens)">
          <rect width={hero.w} height={hero.h} fill="#FDFDFA" />
          <Letters inLens />
        </g>
        <g transform={`translate(${cx} ${cy})`}>
          <Specs r={r} color={p.accent} shape={p.shape} id="spw" glare={0.5} />
        </g>
        {/* The one line you are asked to read */}
        {p.readLine && !strip && (
          <g>
            <text x={cx} y={lineY} textAnchor="middle" fontFamily={FONTS.spacemono} fontWeight={700} fontSize={lineSize} letterSpacing={lineSize * 0.06} fill={chartInk}>
              {p.readLine}
            </text>
            <rect x={cx - lineW / 2} y={lineY + lineSize * 0.5} width={lineW} height={Math.max(2, lineSize * 0.16)} fill={p.accent} />
          </g>
        )}
      </svg>

      <div style={{ position: 'absolute', left: pad, width: colW, top: stacked ? hero.h + pad * 0.62 : pad, bottom: pad * (stacked ? 0.8 : 1), display: 'flex', flexDirection: 'column' }}>
        {/* Masthead */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingBottom: small * 0.45 }}>
          {p.logo ? <img src={p.logo} alt="" style={{ height: small * 1.5, objectFit: 'contain' }} /> : <span style={{ ...displayFace(p.font, { italic: false }), fontSize: small * 1.5, lineHeight: 1, letterSpacing: '-0.01em' }}>{p.brand}</span>}
          <span style={{ fontFamily: FONTS.spacemono, fontSize: small * 0.88, whiteSpace: 'nowrap' }}>{p.label}</span>
        </div>
        <div style={rule} />
        <div style={{ marginTop: strip ? small * 0.7 : small * (stacked ? 0.7 : 1.3), fontSize: head, lineHeight: 0.94, letterSpacing: p.font === 'instrument' ? '-0.022em' : '-0.03em' }}>
          <div style={displayFace(p.font, { italic: false })}>{p.headline}</div>
          <div style={{ ...displayFace(p.font, { italic: true }), color: accentText }}>{p.headline2}</div>
        </div>
        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: stacked || strip ? 'row' : 'column', justifyContent: 'space-between', alignItems: stacked || strip ? 'flex-end' : 'flex-start', gap: small * 1.1 }}>
          {!strip && <div style={{ fontSize: small * 1.08, lineHeight: 1.34, maxWidth: stacked ? '62%' : '96%' }}>{p.body}</div>}
          {strip && <div style={{ fontFamily: FONTS.familjen, fontSize: small * 1.05, lineHeight: 1.2 }}>{`${p.lensLeft} ${p.lensRight}`.trim().toLowerCase().replace(/^./, (c) => c.toUpperCase())}, {p.readLine}</div>}
          {p.cta && (
            <span style={{ flexShrink: 0, padding: `${small * 0.62}px ${small * 1.15}px ${small * 0.68}px`, background: p.ink, color: p.background, fontWeight: 700, fontSize: small, lineHeight: 1.1, whiteSpace: 'nowrap' }}>{p.cta}</span>
          )}
        </div>
      </div>
      <FilmOverlay grain={lumOf(p.background) > 0.5 ? 0.05 : 0.08} vignette={0} />
    </div>
  );
}
