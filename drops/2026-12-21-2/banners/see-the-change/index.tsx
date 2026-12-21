import type { CSSProperties, ReactNode } from 'react';
import { z } from 'zod';
import { color, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { displayFace, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'See The Change',
  description:
    'Neo-brutalist launch banner for Plinth: a huge "SEE THE CHANGE." headline beside a hard-shadowed card where Week 1 and Week 12 body scans overlap as stacked scan slices, with measurement delta chips.',
  tags: ['hero', 'social', 'fitness', 'before after', 'neo-brutalist', 'launch'],
};

export const schema = z.object({
  eyebrow: text().default('Plinth · 3D body scans'),
  line1: text('Headline line 1').default('See the'),
  line2: text('Headline line 2 (highlighted)').default('change.'),
  body: textarea().default('A 30-second phone scan turns into a 3D model of you. Scan weekly, scrub the timeline, watch the centimetres move.'),
  cta: text('Button (empty to hide)').default('Start free scan'),
  chip1: text('Chip 1').default('Waist −6.1 cm'),
  chip2: text('Chip 2').default('Shoulders +2.4 cm'),
  before: text('Before label').default('Week 1'),
  after: text('After label').default('Week 12'),
  background: color().default('#FFFDF2'),
  surface: color('Card').default('#FFE45C'),
  ink: color('Ink').default('#000000'),
  accent: color('After / highlight').default('#FF5C8A'),
  accent2: color('Before').default('#5C8AFF'),
  pop: color('Positive delta').default('#00D1A0'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  bauhaus: { background: '#F2EBDD', surface: '#E4D9C4', ink: '#111111', accent: '#D9381E', accent2: '#1D4E9E', pop: '#F2B90F' },
  acid: { background: '#0B0B0B', surface: '#1A1A1A', ink: '#F0FFE0', accent: '#C6FF00', accent2: '#FF00E5', pop: '#00F0FF', line1: 'Proof,', line2: 'not selfies.' },
  memphis: { background: '#FFF6E9', surface: '#00B3A4', ink: '#1A1A2E', accent: '#FFC93C', accent2: '#FF6F91', pop: '#FF6F91', line1: 'Week 1 vs', line2: 'week 12.', cta: 'Get Plinth' },
  minimal: { chip1: '', chip2: '', cta: '', eyebrow: 'Plinth', body: 'Your body, in 3D. Every week.' },
};

type P = z.infer<typeof schema> & BannerSize;

// Torso half-width by height (0 = neck top, 1 = hips), in torso units.
const NOW: [number, number][] = [[0, 0.2], [0.07, 0.22], [0.14, 0.6], [0.24, 0.98], [0.36, 0.96], [0.5, 0.82], [0.64, 0.64], [0.72, 0.62], [0.84, 0.7], [0.94, 0.7], [1, 0.6]];
const BEFORE: [number, number][] = [[0, 0.2], [0.07, 0.22], [0.14, 0.54], [0.24, 0.86], [0.36, 0.94], [0.5, 0.98], [0.64, 0.98], [0.72, 0.96], [0.84, 0.88], [0.94, 0.78], [1, 0.66]];
const halfW = (prof: [number, number][], t: number) => {
  for (let i = 0; i < prof.length - 1; i++) {
    const [a, ra] = prof[i];
    const [b, rb] = prof[i + 1];
    if (t <= b) {
      const u = (t - a) / (b - a);
      const s = u * u * (3 - 2 * u);
      return ra + (rb - ra) * s;
    }
  }
  return prof[prof.length - 1][1];
};

/** A torso drawn as stacked scan slices: an outline plus elliptical contour rings. */
function SliceTorso({ prof, cx, top, h, w, stroke, fill, sw, dashed, slices = 12 }: { prof: [number, number][]; cx: number; top: number; h: number; w: number; stroke: string; fill: string; sw: number; dashed?: boolean; slices?: number }) {
  const N = 40;
  const side = Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N;
    return [halfW(prof, t) * w, top + t * h] as const;
  });
  const outline = `M${side.map(([x, y]) => `${(cx + x).toFixed(1)},${y.toFixed(1)}`).join(' L')} L${side
    .slice()
    .reverse()
    .map(([x, y]) => `${(cx - x).toFixed(1)},${y.toFixed(1)}`)
    .join(' L')} Z`;
  const rings = Array.from({ length: dashed ? 0 : slices }, (_, i) => {
    const t = 0.1 + (i / (slices - 1)) * 0.88;
    const rx = halfW(prof, t) * w;
    return <ellipse key={i} cx={cx} cy={top + t * h} rx={rx} ry={rx * 0.2} fill="none" stroke={stroke} strokeWidth={sw * 0.7} strokeDasharray={dashed ? `${sw * 1.4} ${sw * 1.4}` : undefined} />;
  });
  return (
    <g>
      <path d={outline} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dashed ? `${sw * 2} ${sw * 1.6}` : undefined} />
      {rings}
      <ellipse cx={cx} cy={top + 0.03 * h} rx={0.2 * w} ry={0.2 * w * 0.2} fill={fill} stroke={stroke} strokeWidth={sw} />
    </g>
  );
}

/** Neo-brutalist slab: flat fill, hard outline, offset ink shadow. */
function Slab({ style, bg, ink, bw, off, children }: { style: CSSProperties; bg: string; ink: string; bw: number; off: number; children?: ReactNode }) {
  return (
    <div style={{ position: 'absolute', background: bg, border: `${bw}px solid ${ink}`, boxShadow: `${off}px ${off}px 0 ${ink}`, boxSizing: 'border-box', ...style }}>
      {children}
    </div>
  );
}

function Chip({ label, size, p, dot, style }: { label: string; size: number; p: P; dot: string; style: CSSProperties }) {
  if (!label) return null;
  const bw = Math.max(2, size * 0.14);
  return (
    <div
      style={{
        position: 'absolute',
        display: 'flex',
        alignItems: 'center',
        gap: size * 0.5,
        padding: `${size * 0.5}px ${size * 0.8}px`,
        background: p.background,
        border: `${bw}px solid ${p.ink}`,
        boxShadow: `${size * 0.3}px ${size * 0.3}px 0 ${p.ink}`,
        fontFamily: FONTS.spacemono,
        fontWeight: 700,
        fontSize: size,
        color: p.ink,
        textTransform: 'uppercase',
        letterSpacing: '0.02em',
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      <span style={{ width: size * 0.62, height: size * 0.62, borderRadius: '50%', background: dot, border: `${bw * 0.8}px solid ${p.ink}` }} />
      {label}
    </div>
  );
}

export default function SeeTheChange(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const unit = Math.min(W, H * 1.78) / 1600; // 1 at 1600×900
  const bw = Math.max(3, 5 * unit * (strip ? 1.4 : 1));
  const off = Math.max(6, 12 * unit * (strip ? 1.4 : 1));

  // Hero card geometry.
  const cardH = stacked ? H * 0.4 : H * (strip ? 0.78 : 0.76);
  const cardW = cardH * (strip ? 1.15 : 0.86);
  const cardX = stacked ? (W - cardW) / 2 : W - cardW - (strip ? H * 0.16 : Math.max(W * 0.07, H * 0.1));
  const cardY = stacked ? H * 0.07 : (H - cardH) / 2 - off / 2;

  // Text column.
  const pad = stacked ? W * 0.08 : strip ? H * 0.16 : Math.max(W * 0.06, H * 0.1);
  const colW = stacked ? W - pad * 2 : cardX - pad - W * 0.04;
  const longest = Math.max(p.line1.length, p.line2.length, 4);
  const head = strip ? Math.min(H * 0.2, (colW / ((p.line1.length + p.line2.length + 1) * 0.74))) : Math.min(stacked ? H * 0.085 : H * 0.15, colW / (longest * 0.74));
  const small = Math.max(13, strip ? H * 0.055 : stacked ? W * 0.022 : head * 0.2);
  const dark = parseInt(p.background.slice(1, 3), 16) < 90;

  // Torso inside the card.
  const artTop = cardY + cardH * (strip ? 0.12 : 0.16);
  const artH = cardH * (strip ? 0.74 : 0.7);
  const tw = artH * 0.34;
  const svgSw = Math.max(1.5, artH / 140);
  const cardLabel = Math.max(11, cardH * 0.045);

  const headline: CSSProperties = {
    ...displayFace('archivo'),
    fontSize: head,
    lineHeight: 0.92,
    letterSpacing: '-0.04em',
    textTransform: 'uppercase',
    color: p.ink,
    whiteSpace: 'nowrap',
  };

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.background, fontFamily: FONTS.spacemono, color: p.ink }}>
      {/* Dot grid + a measuring-rule border band: paper, not a void */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(circle, ${hexA(p.ink, dark ? 0.22 : 0.16)} ${1.2 * unit + 0.6}px, transparent ${1.8 * unit + 0.9}px)`,
          backgroundSize: `${28 * unit + 10}px ${28 * unit + 10}px`,
        }}
      />
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        {Array.from({ length: Math.ceil(W / (20 * unit + 6)) }, (_, i) => {
          const x = i * (20 * unit + 6);
          const l = i % 5 === 0 ? 16 * unit + 6 : 8 * unit + 3;
          return <line key={i} x1={x} y1={H} x2={x} y2={H - l} stroke={p.ink} strokeWidth={Math.max(1, 1.5 * unit)} opacity={0.5} />;
        })}
      </svg>
      {/* A big soft blob of the before colour behind the card adds depth */}
      <div
        style={{
          position: 'absolute',
          left: cardX - cardW * 0.25,
          top: cardY - cardH * 0.15,
          width: cardW * 1.5,
          height: cardH * 1.3,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${hexA(p.accent2, 0.22)} 0%, transparent 65%)`,
        }}
      />

      {/* Hero card */}
      <Slab style={{ left: cardX, top: cardY, width: cardW, height: cardH }} bg={p.surface} ink={p.ink} bw={bw} off={off}>
        <div style={{ position: 'absolute', left: cardLabel, right: cardLabel, top: cardLabel * 0.8, display: 'flex', justifyContent: 'space-between', fontSize: cardLabel, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
          <span>Scan 12</span>
          <span>15 Dec</span>
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: cardLabel * 2.6, borderTop: `${bw * 0.6}px solid ${p.ink}` }} />
      </Slab>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        {/* height ruler on the card's left edge */}
        {Array.from({ length: 13 }, (_, i) => {
          const y = artTop + (i / 12) * artH;
          const x = cardX + bw;
          return <line key={i} x1={x} y1={y} x2={x + (i % 3 === 0 ? cardW * 0.07 : cardW * 0.035)} y2={y} stroke={p.ink} strokeWidth={svgSw} />;
        })}
        <SliceTorso prof={BEFORE} cx={cardX + cardW / 2} top={artTop} h={artH} w={tw} stroke={p.accent2} fill={hexA(p.accent2, 0.18)} sw={svgSw * 1.3} />
        <SliceTorso prof={NOW} cx={cardX + cardW / 2} top={artTop} h={artH} w={tw} stroke={p.ink} fill={hexA(p.accent, 0.9)} sw={svgSw * 1.6} />
        {/* Week 1 ghost outline over the top, so the lost centimetres read */}
        <SliceTorso prof={BEFORE} cx={cardX + cardW / 2} top={artTop} h={artH} w={tw} stroke={p.accent2} fill="none" sw={svgSw * 1.5} dashed />
        {/* waist callout: measuring line across the narrowest slice */}
        {(() => {
          const y = artTop + 0.7 * artH;
          const r = halfW(BEFORE, 0.7) * tw;
          const cx = cardX + cardW / 2;
          return (
            <g>
              <line x1={cx - r - svgSw * 6} y1={y} x2={cx + r + svgSw * 6} y2={y} stroke={p.ink} strokeWidth={svgSw * 1.2} />
              <circle cx={cx + r + svgSw * 6} cy={y} r={svgSw * 2.6} fill={p.pop} stroke={p.ink} strokeWidth={svgSw} />
            </g>
          );
        })()}
      </svg>
      {/* before/after tags inside the card */}
      {[
        { label: p.before, c: p.accent2, x: cardX + cardW * 0.08, y: cardY + cardH - cardLabel * 2.8 },
        { label: p.after, c: p.accent, right: W - (cardX + cardW * 0.92), y: cardY + cardH - cardLabel * 2.8 },
      ].map((t, i) =>
        t.label ? (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: t.x,
              right: t.right,
              top: t.y,
              padding: `${cardLabel * 0.2}px ${cardLabel * 0.5}px`,
              background: t.c,
              border: `${bw * 0.6}px solid ${p.ink}`,
              fontSize: cardLabel,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: p.ink,
              whiteSpace: 'nowrap',
            }}
          >
            {t.label}
          </div>
        ) : null,
      )}

      {/* Delta chips hang off the card edges */}
      {!strip && (
        <>
          <Chip label={p.chip1} size={small * 0.95} p={p} dot={p.pop} style={stacked ? { left: cardX - small * 2, top: cardY + cardH * 0.58 } : { right: W - cardX - cardW * 0.28, top: cardY + cardH * 0.62 }} />
          <Chip label={p.chip2} size={small * 0.95} p={p} dot={p.accent} style={{ right: W - (cardX + cardW) - small * (stacked ? 2 : 1.2), top: cardY + cardH * 0.24 }} />
        </>
      )}

      {/* Copy */}
      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked
            ? { top: H * 0.53, textAlign: 'center' as const, alignItems: 'center' }
            : { top: 0, bottom: 0, justifyContent: 'center' }),
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2.2, objectFit: 'contain', marginBottom: small * 0.8, alignSelf: stacked ? 'center' : 'flex-start' }} />}
        {p.eyebrow && (
          <div style={{ alignSelf: stacked ? 'center' : 'flex-start', padding: `${small * 0.25}px ${small * 0.6}px`, border: `${bw * 0.7}px solid ${p.ink}`, background: p.surface, fontSize: small * 0.8, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: small * (strip ? 0.5 : 0.9) }}>
            {p.eyebrow}
          </div>
        )}
        {strip ? (
          <div style={headline}>
            {p.line1} <span style={{ background: p.accent, boxShadow: `0 0 0 ${head * 0.04}px ${p.accent}` }}>{p.line2}</span>
          </div>
        ) : (
          <div style={{ ...headline, display: 'flex', flexDirection: 'column', alignItems: stacked ? 'center' : 'flex-start' }}>
            <span>{p.line1}</span>
            <span style={{ marginTop: head * 0.08, padding: `0 ${head * 0.12}px`, marginLeft: stacked ? 0 : -head * 0.12, background: p.accent, border: `${bw}px solid ${p.ink}`, boxShadow: `${off * 0.8}px ${off * 0.8}px 0 ${p.ink}`, color: dark ? p.background : p.ink, rotate: '-1.5deg' }}>{p.line2}</span>
          </div>
        )}
        {!strip && p.body && <div style={{ marginTop: small * 1.3, fontSize: small, lineHeight: 1.5, maxWidth: stacked ? colW : colW * 0.92 }}>{p.body}</div>}
        {p.cta && (
          <div style={{ display: 'flex', justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.8 : 1.5) }}>
            <span
              style={{
                padding: `${small * 0.6}px ${small * 1.2}px`,
                background: p.ink,
                color: p.background,
                fontWeight: 700,
                fontSize: small * 1.05,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                border: `${bw}px solid ${p.ink}`,
                boxShadow: `${off * 0.7}px ${off * 0.7}px 0 ${p.accent}`,
                whiteSpace: 'nowrap',
              }}
            >
              {p.cta} →
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
