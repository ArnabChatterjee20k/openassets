import type { CSSProperties, ReactNode } from 'react';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Grain, displayFace, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Open Weights Launch',
  description:
    'Launch banner for the Magpie-1.2B open-weights release: a big Shrikhand headline beside a live-looking search card where the query "red chair by a window" finds its photo with a 0.92 match. Bauhaus geometry on cream.',
  tags: ['launch', 'hero', 'social', 'ai', 'search', 'bauhaus'],
};

export const schema = z.object({
  eyebrow: text().default('Magpie-1.2B · Open weights'),
  headline: text().default('Find it by describing it.'),
  highlight: text('Word to colour').default('describing'),
  body: textarea().default('One small open model that puts photos and text in the same space. Search 2M images in 40 ms on an 8 GB GPU.'),
  cta: text('Button (empty to hide)').default('Download weights'),
  stat: text('Small print').default('Apache 2.0 · 1.2B params'),
  query: text('Search query').default('red chair by a window'),
  score: text('Top match score').default('0.92'),
  font: font('Headline font').default('shrikhand'),
  background: color().default('#F2EBDD'),
  surface: color('Card').default('#E4D9C4'),
  ink: color('Ink').default('#111111'),
  accent: color('Accent (image)').default('#D9381E'),
  accent2: color('Accent 2 (text)').default('#1D4E9E'),
  pop: color('Pop (query)').default('#F2B90F'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  swiss: { background: '#F5F5F0', surface: '#E6E6E1', ink: '#0A0A0A', accent: '#E3000F', accent2: '#0A0A0A', pop: '#E3000F', font: 'fraunces', headline: 'Search photos with words.', highlight: 'words.' },
  riso: { background: '#F4EFE6', surface: '#EAE2D3', ink: '#1F2A6B', accent: '#FF48B0', accent2: '#0078BF', pop: '#FFE800', query: 'pink neon sign at night', score: '0.89' },
  'mid-century': { background: '#F4E9D8', surface: '#E6D3B3', ink: '#2E2A24', accent: '#D96C3D', accent2: '#2C7873', pop: '#E9B44C', headline: 'Your photo library, finally searchable.', highlight: 'searchable.', cta: 'Try the playground' },
  blueprint: { background: '#0F3B8C', surface: '#134AA8', ink: '#EAF2FF', accent: '#FF5A36', accent2: '#7FB2FF', pop: '#FFDD00', eyebrow: 'Now on your GPU', cta: 'pip install magpie-embed' },
  minimal: { body: '', stat: '', eyebrow: 'Open weights' },
};

type P = z.infer<typeof schema> & BannerSize;

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

/** Six little "photos", each a Bauhaus composition. Tile 0 is the match: a red chair under a window. */
function Tile({ i, p }: { i: number; p: P }) {
  const { accent: A, accent2: B, pop: Y, ink: K, background: C } = p;
  const light = lum(C) > 140 ? C : '#F2EBDD';
  const art: ReactNode[] = [
    // red chair by a window
    <g key={0}>
      <rect width="100" height="100" fill={light} />
      <rect x="44" y="12" width="44" height="46" fill={B} />
      <path d="M66 12v46M44 35h44" stroke={light} strokeWidth="4" />
      <rect x="0" y="80" width="100" height="20" fill={hexA(K, 0.12)} />
      <path d="M18 34h12v34h22v12h-4v14h-6V80H26v14h-6V80h-2z" fill={A} />
    </g>,
    <g key={1}>
      <rect width="100" height="100" fill={B} />
      <circle cx="50" cy="56" r="30" fill={A} />
      <rect x="0" y="78" width="100" height="22" fill={K} />
    </g>,
    <g key={2}>
      <rect width="100" height="100" fill={Y} />
      <path d="M10 90 50 18 90 90z" fill={K} />
      <circle cx="74" cy="26" r="11" fill={light} />
    </g>,
    <g key={3}>
      <rect width="100" height="100" fill={light} />
      <path d="M0 100a50 50 0 0 1 100 0z" fill={B} />
      <rect x="40" y="14" width="20" height="38" fill={A} />
    </g>,
    <g key={4}>
      <rect width="100" height="100" fill={A} />
      <rect x="14" y="14" width="40" height="40" fill={light} />
      <circle cx="66" cy="66" r="22" fill={Y} />
    </g>,
    <g key={5}>
      <rect width="100" height="100" fill={K} />
      {[0, 1, 2, 3].map((k) => (
        <rect key={k} x={12 + k * 20} y="20" width="12" height="60" fill={k === 1 ? Y : light} />
      ))}
    </g>,
  ];
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ display: 'block' }}>
      {art[i % art.length]}
    </svg>
  );
}

/** The product UI as hero: query bar + result grid, top match ringed in ink with its score. */
function SearchCard({ x, y, w, cols, rows, p }: { x: number; y: number; w: number; cols: number; rows: number; p: P }) {
  const pad = w * 0.055;
  const gap = w * 0.035;
  const tile = (w - pad * 2 - gap * (cols - 1)) / cols;
  const barH = Math.max(tile * (cols === 3 ? 0.36 : 0.42), 26);
  const h = pad * 2 + barH + gap * 1.2 + rows * tile + (rows - 1) * gap;
  const bw = Math.max(2, w * 0.008); // ink border
  const shadow = w * 0.03;
  const fs = barH * 0.4;
  const scores = ['', '0.71', '0.64', '0.58', '0.52', '0.47'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h }}>
      {/* hard offset shadow in ink, Bauhaus poster style */}
      <div style={{ position: 'absolute', inset: 0, translate: `${shadow}px ${shadow}px`, background: p.ink, borderRadius: w * 0.04 }} />
      <div style={{ position: 'absolute', inset: 0, background: p.surface, border: `${bw}px solid ${p.ink}`, borderRadius: w * 0.04 }} />
      {/* query bar */}
      <div
        style={{
          position: 'absolute',
          left: pad,
          top: pad,
          width: w - pad * 2,
          height: barH,
          borderRadius: barH / 2,
          background: lum(p.surface) > 140 ? '#FBF7EF' : hexA('#ffffff', 0.12),
          border: `${bw * 0.8}px solid ${p.ink}`,
          display: 'flex',
          alignItems: 'center',
          gap: barH * 0.3,
          paddingLeft: barH * 0.3,
          boxSizing: 'border-box',
          fontFamily: FONTS.outfit,
          fontWeight: 500,
          fontSize: fs,
          color: p.ink,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
        }}
      >
        <svg viewBox="0 0 20 20" width={barH * 0.56} height={barH * 0.56} style={{ flex: 'none' }}>
          <path d="M10 2 19 18H1z" fill={p.pop} stroke={p.ink} strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.query}</span>
        <span style={{ width: Math.max(2, fs * 0.08), height: fs * 1.1, background: p.ink, flex: 'none' }} />
      </div>
      {/* results */}
      {Array.from({ length: cols * rows }, (_, i) => {
        const cx = pad + (i % cols) * (tile + gap);
        const cy = pad + barH + gap * 1.2 + Math.floor(i / cols) * (tile + gap);
        const top = i === 0;
        return (
          <div key={i} style={{ position: 'absolute', left: cx, top: cy, width: tile, height: tile }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: tile * 0.08, overflow: 'hidden', border: `${bw * 0.6}px solid ${hexA(p.ink, 0.5)}`, opacity: top ? 1 : 0.92 }}>
              <Tile i={i} p={p} />
            </div>
            {top ? (
              <>
                <div style={{ position: 'absolute', inset: -bw * 2.2, border: `${bw * 1.8}px solid ${p.ink}`, borderRadius: tile * 0.12 }} />
                <Chip label={p.score} size={tile * 0.17} bg={p.pop} ink={p.ink} style={{ right: -tile * 0.14, top: -tile * 0.14 }} />
              </>
            ) : (
              <span style={{ position: 'absolute', left: tile * 0.06, bottom: tile * 0.06, fontFamily: FONTS.outfit, fontWeight: 500, fontSize: Math.max(9, tile * 0.11), color: p.ink, background: hexA(lum(p.surface) > 140 ? '#FBF7EF' : '#000000', 0.85), padding: `0 ${tile * 0.04}px`, borderRadius: tile * 0.03 }}>
                {scores[i]}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Chip({ label, size, bg, ink, style }: { label: string; size: number; bg: string; ink: string; style?: CSSProperties }) {
  if (!label) return null;
  return (
    <span
      style={{
        position: 'absolute',
        ...style,
        fontFamily: FONTS.outfit,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1,
        padding: `${size * 0.4}px ${size * 0.55}px`,
        borderRadius: size,
        background: bg,
        color: ink,
        border: `${Math.max(2, size * 0.12)}px solid ${ink}`,
        boxShadow: `${size * 0.18}px ${size * 0.18}px 0 ${ink}`,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </span>
  );
}

function Headline({ p, size }: { p: P; size: number }) {
  const hl = p.highlight.trim().toLowerCase();
  return (
    <div style={{ ...displayFace(p.font), fontSize: size, lineHeight: 1.04, letterSpacing: p.font === 'shrikhand' ? '-0.01em' : '-0.03em', color: p.ink }}>
      {p.headline.split(' ').map((w, i) => (
        <span key={i} style={{ color: hl && w.toLowerCase().replace(/[.,!?]$/, '') === hl.replace(/[.,!?]$/, '') ? p.accent : undefined }}>
          {w}{' '}
        </span>
      ))}
    </div>
  );
}

export default function OpenWeightsLaunch(p: P) {
  const { width: W, height: H } = p;
  const ar = W / H;
  const stacked = ar < 1.3;
  const strip = ar > 3;
  const dark = lum(p.background) < 120;

  // Layout
  const pad = stacked ? W * 0.08 : strip ? H * 0.16 : Math.max(W * 0.055, H * 0.09);
  const cardW = stacked ? Math.min(W * 0.62, H * 0.44) : strip ? H * 1.45 : Math.min(W * 0.41, H * 0.84);
  const cols = 3;
  const rows = strip ? 1 : 2;
  const cardX = stacked ? (W - cardW) / 2 : W - pad - cardW - cardW * 0.03;
  const cardHApprox = cardW * (strip ? 0.52 : 0.83);
  const cardY = stacked ? H * 0.07 : (H - cardHApprox) / 2;
  const colW = stacked ? W - pad * 2 : cardX - pad - W * 0.04;
  const head = stacked ? Math.min(W * 0.085, colW / 7.8) : strip ? Math.min(H * 0.21, colW / 6.6) : Math.min(H * 0.13, colW / 7.2);
  const small = Math.max(head * 0.3, 13);

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.background, color: p.ink, fontFamily: FONTS.fraunces }}>
      {/* Bauhaus geometry: a big accent circle cropped behind the card, a cobalt block, a yellow quarter */}
      <div style={{ position: 'absolute', left: cardX + cardW * 0.35, top: cardY - cardW * 0.3, width: cardW * 1.05, height: cardW * 1.05, borderRadius: '50%', background: p.accent, opacity: dark ? 0.9 : 1 }} />
      <div style={{ position: 'absolute', left: cardX - cardW * 0.18, top: cardY + cardHApprox * 0.55, width: cardW * 0.42, height: cardW * 0.42, background: p.accent2 }} />
      <div style={{ position: 'absolute', left: -H * 0.1, bottom: -H * 0.1, width: H * 0.24, height: H * 0.24, borderRadius: '50%', background: p.pop, opacity: stacked ? 0 : 1 }} />
      {/* fine dot grid for paper texture */}
      <div style={{ position: 'absolute', inset: 0, backgroundImage: `radial-gradient(circle, ${hexA(p.ink, dark ? 0.16 : 0.1)} 1px, transparent 1.6px)`, backgroundSize: `${Math.round(H / 26)}px ${Math.round(H / 26)}px` }} />
      {/* soft light lift */}
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 60% 70% at 30% 45%, ${hexA('#ffffff', dark ? 0.06 : 0.35)}, transparent 70%)` }} />

      <SearchCard x={cardX} y={cardY} w={cardW} cols={cols} rows={rows} p={p} />

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked
            ? { top: cardY + cardW * 0.83 + H * 0.06, textAlign: 'center' as const }
            : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2, marginBottom: small * 0.8, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        {!strip && p.eyebrow && (
          <div style={{ display: 'flex', justifyContent: stacked ? 'center' : 'flex-start', marginBottom: small * 0.8 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: small * 0.5,
                fontFamily: FONTS.outfit,
                fontWeight: 800,
                fontSize: small * 0.78,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: p.ink,
              }}
            >
              <span style={{ width: small * 0.7, height: small * 0.7, borderRadius: '50%', background: p.accent }} />
              <span style={{ width: small * 0.7, height: small * 0.7, background: p.accent2 }} />
              <span style={{ width: 0, height: 0, borderLeft: `${small * 0.4}px solid transparent`, borderRight: `${small * 0.4}px solid transparent`, borderBottom: `${small * 0.7}px solid ${p.pop}` }} />
              {p.eyebrow}
            </span>
          </div>
        )}
        <Headline p={p} size={head} />
        {!strip && p.body && <div style={{ fontSize: small * 1.08, lineHeight: 1.45, marginTop: small * 0.7, maxWidth: colW * 0.92, marginInline: stacked ? 'auto' : undefined, opacity: 0.88 }}>{p.body}</div>}
        {p.cta && (
          <div style={{ display: 'flex', justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.7 : 1.3) }}>
            {(
              <span
                style={{
                  fontFamily: FONTS.outfit,
                  fontWeight: 800,
                  fontSize: small * 0.95,
                  padding: `${small * 0.6}px ${small * 1.2}px`,
                  borderRadius: small * 0.4,
                  background: p.accent,
                  color: lum(p.accent) > 150 ? p.ink : '#FBF7EF',
                  border: `${Math.max(2, small * 0.12)}px solid ${p.ink}`,
                  boxShadow: `${small * 0.25}px ${small * 0.25}px 0 ${p.ink}`,
                  whiteSpace: 'nowrap',
                }}
              >
                {p.cta} →
              </span>
            )}
          </div>
        )}
        {/* small print on its own line so it never runs into the card */}
        {p.stat && !strip && <div style={{ fontFamily: FONTS.outfit, fontWeight: 500, fontSize: small * 0.74, letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.75, marginTop: small * 0.9 }}>{p.stat}</div>}
      </div>
      <Grain opacity={dark ? 0.06 : 0.05} />
    </div>
  );
}
