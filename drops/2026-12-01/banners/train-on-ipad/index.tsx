import type { CSSProperties } from 'react';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Train on iPad',
  description: 'App Store / launch banner for Tessel: a Fraunces headline beside an iPad showing the six model types as Bauhaus tiles, an accuracy chip, a Core ML export chip and a handwritten note.',
  tags: ['banner', 'app store', 'launch', 'ipad', 'machine learning', 'bauhaus'],
};

export const schema = z.object({
  eyebrow: text('Handwritten eyebrow').default('new for iPad · no code'),
  headline: text().default('Teach your iPad to'),
  headlineAccent: text('Accent word (italic)').default('see.'),
  body: textarea().default('Train six kinds of machine-learning models right on your iPad. No code, no cloud, no waiting.'),
  cta: text('Button (empty to hide)').default('Download on the App Store'),
  price: text('Price (empty to hide)').default('$14.99 once'),
  chip1: text('Accuracy chip').default('98.4% accuracy'),
  chip2: text('Export chip').default('PlantID.mlmodel'),
  note: text('Handwritten note').default('trained in 4 minutes!'),
  font: font('Headline font').default('fraunces'),
  background: color().default('#F2EBDD'),
  surface: color().default('#E4D9C4'),
  ink: color().default('#111111'),
  accent: color().default('#D9381E'),
  accent2: color().default('#1D4E9E'),
  pop: color().default('#F2B90F'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  riso: { background: '#F4EFE6', surface: '#EAE2D3', ink: '#1F2A6B', accent: '#FF48B0', accent2: '#0078BF', pop: '#FFE800', headlineAccent: 'hear.', note: 'it knows the birds!', chip2: 'BirdCalls.mlmodel' },
  blueprint: { background: '#0F3B8C', surface: '#134AA8', ink: '#EAF2FF', accent: '#FF6B4A', accent2: '#7FB2FF', pop: '#FFDD00', font: 'youngserif' },
  matcha: { background: '#EEF1E6', surface: '#DCE3CC', ink: '#1E2A1A', accent: '#6A8D3A', accent2: '#C9A227', pop: '#E85D3F', headline: 'Your class, your', headlineAccent: 'model.', eyebrow: 'Tessel for Education', cta: 'Get school pricing', price: '' },
  minimal: { chip1: '', chip2: '', note: '', price: '', eyebrow: 'Tessel' },
};

type P = z.infer<typeof schema> & BannerSize;

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

const TILES = ['Image', 'Objects', 'Sound', 'Text', 'Tabular', 'Motion'] as const;

/** One of the six Bauhaus model glyphs, drawn in a 100-unit box. */
function Glyph({ i, p }: { i: number; p: P }) {
  switch (i) {
    case 0:
      return <circle cx={50} cy={50} r={34} fill={p.accent} />;
    case 1:
      return (
        <g>
          <rect x={18} y={18} width={64} height={64} fill={p.accent2} />
          <rect x={30} y={30} width={40} height={40} fill="none" stroke={p.background} strokeWidth={5} strokeDasharray="10 6" />
        </g>
      );
    case 2:
      return <polygon points="50,14 88,84 12,84" fill={p.pop} />;
    case 3:
      return (
        <g fill={lum(p.ink) > 128 ? '#111111' : p.ink}>
          <path d="M14 60 A36 36 0 0 1 86 60 Z" />
          <rect x={14} y={70} width={72} height={10} />
        </g>
      );
    case 4:
      return (
        <g fill={p.accent2}>
          <rect x={16} y={52} width={18} height={32} />
          <rect x={41} y={34} width={18} height={50} />
          <rect x={66} y={16} width={18} height={68} />
        </g>
      );
    default:
      return <path d="M16 84 L16 16 A68 68 0 0 1 84 84 Z" fill={p.accent} />;
  }
}

function Tablet({ x, y, w, p, compact }: { x: number; y: number; w: number; p: P; compact: boolean }) {
  const h = w * 0.74;
  const bez = w * 0.04;
  const sw = w - bez * 2;
  const sh = h - bez * 2;
  const cols = 3;
  const gap = sw * 0.035;
  const top = sh * 0.17;
  const tw = (sw - gap * (cols + 1)) / cols;
  const th = (sh - top - gap * 3 - sh * 0.1) / 2;
  const ui = Math.max(9, w * 0.026);
  // The screen is always paper; `dark` here means the banner itself is a dark palette.
  const dark = lum(p.background) < 128;
  const frame = '#1C1B1A';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h }}>
      {/* hard offset shadow, Bauhaus print style */}
      <div style={{ position: 'absolute', left: w * 0.035, top: w * 0.035, width: w, height: h, borderRadius: w * 0.06, background: p.accent2, opacity: 0.9 }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: w * 0.06, background: frame, boxShadow: `0 ${w * 0.03}px ${w * 0.08}px ${hexA('#000000', 0.22)}` }} />
      <div style={{ position: 'absolute', left: bez, top: bez, width: sw, height: sh, borderRadius: w * 0.025, background: '#F7F1E4', overflow: 'hidden' }}>
        {/* app bar */}
        <div style={{ position: 'absolute', left: gap, top: sh * 0.045, right: gap, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: FONTS.outfit, fontSize: ui, color: '#111111' }}>
          <span style={{ fontWeight: 800, letterSpacing: '-0.01em' }}>New model</span>
          <span style={{ fontWeight: 500, opacity: 0.6 }}>Choose a type</span>
        </div>
        {TILES.map((label, i) => {
          const c = i % cols;
          const r = Math.floor(i / cols);
          const sel = i === 0;
          return (
            <div
              key={label}
              style={{
                position: 'absolute',
                left: gap + c * (tw + gap),
                top: top + r * (th + gap),
                width: tw,
                height: th,
                borderRadius: w * 0.014,
                background: sel ? hexA(p.pop, 0.28) : dark ? '#E8DFCC' : p.surface,
                outline: sel ? `${Math.max(2, w * 0.006)}px solid ${'#111111'}` : undefined,
              }}
            >
              <svg viewBox="0 0 100 100" style={{ position: 'absolute', left: tw / 2 - th * 0.3, top: th * 0.1, width: th * 0.6, height: th * 0.6 }}>
                <Glyph i={i} p={p} />
              </svg>
              {!compact && (
                <div style={{ position: 'absolute', left: 0, right: 0, bottom: th * 0.08, textAlign: 'center', fontFamily: FONTS.outfit, fontWeight: 500, fontSize: ui * 0.9, color: '#111111' }}>{label}</div>
              )}
            </div>
          );
        })}
        {/* training progress */}
        <div style={{ position: 'absolute', left: gap, right: gap, bottom: sh * 0.05, height: sh * 0.03, borderRadius: 99, background: p.surface }}>
          <div style={{ width: '84%', height: '100%', borderRadius: 99, background: p.accent }} />
        </div>
      </div>
      {/* camera dot */}
      <div style={{ position: 'absolute', left: w / 2 - bez * 0.15, top: bez * 0.35, width: bez * 0.3, height: bez * 0.3, borderRadius: '50%', background: '#3A3A3A' }} />
    </div>
  );
}

function Chip({ label, size, style, dotColor, p }: { label: string; size: number; style: CSSProperties; dotColor: string; p: P }) {
  if (!label) return null;
  const dark = lum(p.background) < 128;
  return (
    <div
      style={{
        position: 'absolute',
        display: 'flex',
        alignItems: 'center',
        gap: size * 0.5,
        padding: `${size * 0.55}px ${size * 0.95}px`,
        borderRadius: size * 0.4,
        fontFamily: FONTS.outfit,
        fontWeight: 800,
        fontSize: size,
        whiteSpace: 'nowrap',
        color: '#111111',
        background: dark ? '#F7F1E4' : '#FBF7EE',
        border: `${Math.max(2, size * 0.1)}px solid #111111`,
        boxShadow: `${size * 0.28}px ${size * 0.28}px 0 #111111`,
        ...style,
      }}
    >
      <span style={{ width: size * 0.7, height: size * 0.7, borderRadius: '50%', background: dotColor, flex: 'none' }} />
      {label}
    </div>
  );
}

export default function TrainOnIpad(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = lum(p.background) < 128;
  const pad = stacked ? W * 0.08 : Math.max(W * 0.05, H * 0.1);

  // Hero tablet geometry
  const tw = stacked ? W * 0.5 : strip ? H * 0.95 : Math.min(W * 0.42, H * 0.62 / 0.74 * 1.1);
  const th = tw * 0.74;
  const tx = stacked ? (W - tw) / 2 + W * 0.02 : W - pad - tw - tw * 0.04;
  const ty = stacked ? H * 0.1 : (H - th) / 2 - (strip ? 0 : H * 0.02);

  const colW = stacked ? W - pad * 2 : tx - pad - W * (strip ? 0.03 : 0.05);
  const head = Math.min(stacked ? W * 0.075 : H * (strip ? 0.17 : 0.13), colW * (strip ? 0.085 : 0.135));
  const small = Math.max(head * 0.3, 13);
  const chip = Math.max(12, tw * 0.035);

  const headStyle: CSSProperties = {
    ...displayFace(p.font),
    fontSize: head,
    lineHeight: 0.98,
    letterSpacing: '-0.035em',
    color: p.ink,
    marginTop: small * 0.5,
  };

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', fontFamily: FONTS.outfit, color: p.ink }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.1 : 0.14, size: Math.round(Math.min(W, H) / 22), color: dark ? '255,255,255' : '17,17,17', fade: 0.9 }}
        lift={dark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.55)'}
        glows={[]}
        grain={0.05}
        vignette={dark ? 0.4 : 0.06}
      />

      {/* Bauhaus field: big cropped primaries behind the hero */}
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        {stacked ? (
          <>
            <circle cx={W * 0.86} cy={H * 0.1} r={W * 0.24} fill={p.accent} />
            <rect x={-W * 0.04} y={H * 0.36} width={W * 0.22} height={W * 0.22} fill={p.pop} transform={`rotate(-8 ${W * 0.07} ${H * 0.36 + W * 0.11})`} />
          </>
        ) : (
          <>
            <circle cx={tx + tw * 0.95} cy={ty - th * 0.05} r={th * 0.55} fill={p.accent} />
            <rect x={tx - tw * 0.16} y={ty + th * 0.55} width={th * 0.5} height={th * 0.5} fill={p.pop} />
            {!strip && <path d={`M${W} ${H} L${W - H * 0.32} ${H} A${H * 0.32} ${H * 0.32} 0 0 1 ${W} ${H - H * 0.32} Z`} fill={p.accent2} />}
          </>
        )}
      </svg>

      <Tablet x={tx} y={ty} w={tw} p={p} compact={strip} />

      {/* chips + note around the tablet */}
      {!strip && <Chip label={p.chip1} size={chip} dotColor={p.pop} p={p} style={{ left: tx - chip * 3, top: ty + th * 0.68 }} />}
      {!strip && <Chip label={p.chip2} size={chip * 0.9} dotColor={p.accent2} p={p} style={{ right: W - (tx + tw * 1.02), top: ty - chip * 1.6 }} />}
      {strip && <Chip label={p.chip1} size={Math.max(12, H * 0.05)} dotColor={p.pop} p={p} style={{ right: W - tx + H * 0.06, bottom: H * 0.12 }} />}
      {p.note && !strip && (
        <div
          style={{
            position: 'absolute',
            left: tx + tw * (stacked ? 0.62 : 0.38),
            top: stacked ? ty + th + tw * 0.1 : ty + th + tw * 0.05,
            fontFamily: FONTS.caveat,
            fontWeight: 700,
            fontSize: Math.max(16, tw * 0.07),
            color: p.ink,
            rotate: '-4deg',
            whiteSpace: 'nowrap',
          }}
        >
          <svg width={tw * 0.12} height={tw * 0.08} viewBox="0 0 60 40" style={{ position: 'absolute', left: -tw * 0.13, top: -tw * 0.05, overflow: 'visible' }}>
            <path d="M56 30 C40 34 18 30 8 8 M8 8 L4 22 M8 8 L20 14" fill="none" stroke={p.accent} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {p.note}
        </div>
      )}

      {/* copy column */}
      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked
            ? { top: ty + th + H * 0.1, textAlign: 'center' as const }
            : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2, marginBottom: small * 0.6, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div style={{ fontFamily: FONTS.caveat, fontWeight: 700, fontSize: small * 1.25, color: dark ? p.pop : p.accent, lineHeight: 1 }}>{p.eyebrow}</div>
        <div style={headStyle}>
          {p.headline}{' '}
          <span style={{ fontStyle: 'italic', color: dark ? p.pop : p.accent }}>{p.headlineAccent}</span>
        </div>
        {!strip && <div style={{ fontSize: small * 1.05, lineHeight: 1.42, marginTop: small * 0.75, maxWidth: colW * 0.92, marginInline: stacked ? 'auto' : undefined, opacity: 0.86 }}>{p.body}</div>}
        {(p.cta || p.price) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: small * 0.8, justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.6 : 1.3) }}>
            {p.cta && (
              <span
                style={{
                  padding: `${small * 0.62}px ${small * 1.2}px`,
                  borderRadius: 999,
                  fontWeight: 800,
                  fontSize: small * 0.92,
                  color: dark ? '#111111' : '#F7F1E4',
                  background: dark ? p.pop : '#111111',
                  whiteSpace: 'nowrap',
                }}
              >
                {p.cta} →
              </span>
            )}
            {p.price && <span style={{ fontFamily: FONTS.caveat, fontWeight: 700, fontSize: small * 1.15, whiteSpace: 'nowrap' }}>{p.price}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
