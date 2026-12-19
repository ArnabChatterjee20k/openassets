import type { CSSProperties } from 'react';
import { z } from 'zod';
import { color, font, image, num, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Score Before You Spend',
  description: 'Launch banner for Hunch: headline beside a mock ad creative wearing a big sunset score badge, with predicted-CTR and budget-saved chips and a handwritten note.',
  tags: ['hero', 'social', 'launch', 'ads', 'score', 'saas'],
};

export const schema = z.object({
  eyebrow: text().default('New · Hunch for Meta & Google Ads'),
  headline: text().default('Score your ad before you spend a dollar.'),
  body: textarea().default('Draft creatives with AI, get a Hunch Score in 30 seconds, and only pay to run the winners.'),
  cta: text('Button (empty to hide)').default('Score my first ad free'),
  adBrand: text('Ad · brand').default('Knitwell'),
  adTitle: text('Ad · headline').default('Winter Sale: 30% off cozy knits'),
  adButton: text('Ad · button').default('Shop now'),
  adImage: image('Ad image (optional)').default(''),
  score: num(0, 100, 1, 'Score').default(92),
  chip1: text('Chip 1').default('Predicted CTR 3.8%'),
  chip2: text('Chip 2').default('$1,240 saved'),
  note: text('Handwritten note').default('ship this one!'),
  font: font('Headline font').default('fredoka'),
  background: color().default('#FFEDE1'),
  surface: color().default('#FFD3C2'),
  ink: color('Text').default('#3D0E2A'),
  accent: color().default('#FF4F6D'),
  accent2: color('Second accent').default('#7B2CBF'),
  pop: color().default('#FFB627'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  lilac: { background: '#E9E3F5', surface: '#D6CCEC', ink: '#231942', accent: '#5E4AE3', accent2: '#F49CBB', pop: '#2EC4B6', score: 88 },
  citrus: { background: '#FFF8E1', surface: '#FFE9A8', ink: '#1C2B1A', accent: '#FF7A00', accent2: '#2BB24C', pop: '#FF3D7F', font: 'shrikhand', headline: 'Know it works before it runs.' },
  dusk: { background: '#2B1B2E', surface: '#45293F', ink: '#FFE9D6', accent: '#FF8E5E', accent2: '#E5487A', pop: '#FFD27F', headline: 'Stop paying to find out.' },
  minimal: { chip1: '', chip2: '', note: '', eyebrow: 'Hunch', cta: '' },
};

type P = z.infer<typeof schema> & BannerSize;

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

/** The sunset creative inside the mock ad: banded half-sun over dunes. */
function SunsetArt({ w, h, p }: { w: number; h: number; p: P }) {
  const cx = w * 0.5;
  const sy = h * 0.78;
  const r = w * 0.3;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: 'block' }}>
      <defs>
        <linearGradient id="bn-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.accent2} />
          <stop offset="0.55" stopColor={p.accent} />
          <stop offset="1" stopColor={p.pop} />
        </linearGradient>
        <linearGradient id="bn-sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF3D6" />
          <stop offset="1" stopColor={p.pop} />
        </linearGradient>
        <clipPath id="bn-sunclip">
          <rect x={0} y={0} width={w} height={sy} />
        </clipPath>
      </defs>
      <rect width={w} height={h} fill="url(#bn-sky)" />
      <g clipPath="url(#bn-sunclip)">
        <circle cx={cx} cy={sy} r={r} fill="url(#bn-sun)" />
        {/* 70s stripe cuts through the lower sun */}
        {[0.12, 0.26, 0.42].map((k, i) => (
          <rect key={k} x={cx - r} y={sy - r * k - r * (0.05 + i * 0.015)} width={r * 2} height={r * (0.045 + i * 0.012)} fill={p.accent} opacity={0.9} />
        ))}
      </g>
      <path d={`M0 ${sy} Q ${w * 0.25} ${sy - h * 0.08} ${w * 0.5} ${sy} T ${w} ${sy - h * 0.02} V ${h} H 0 Z`} fill={p.accent2} opacity={0.85} />
      <path d={`M0 ${h * 0.9} Q ${w * 0.35} ${h * 0.8} ${w * 0.7} ${h * 0.9} T ${w} ${h * 0.86} V ${h} H 0 Z`} fill={p.ink} opacity={0.55} />
      {/* sweater-knit dots: the product */}
      {Array.from({ length: 3 }, (_, i) => (
        <circle key={i} cx={w * (0.18 + i * 0.07)} cy={h * 0.2} r={w * 0.012} fill="#FFF3D6" opacity={0.8 - i * 0.2} />
      ))}
    </svg>
  );
}

function ScoreBadge({ d, p }: { d: number; p: P }) {
  const sw = d * 0.1;
  const r = d / 2 - sw;
  const c = Math.PI * 2 * r;
  const frac = Math.max(0, Math.min(1, p.score / 100));
  return (
    <div
      style={{
        position: 'relative',
        width: d,
        height: d,
        borderRadius: '50%',
        background: p.background,
        boxShadow: `0 ${d * 0.06}px 0 ${p.ink}, 0 ${d * 0.12}px ${d * 0.3}px ${hexA(p.accent, 0.35)}`,
        border: `${Math.max(2, d * 0.02)}px solid ${p.ink}`,
      }}
    >
      <svg width={d} height={d} viewBox={`0 0 ${d} ${d}`} style={{ position: 'absolute', left: -Math.max(2, d * 0.02), top: -Math.max(2, d * 0.02) }}>
        <defs>
          <linearGradient id="bn-ring" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor={p.accent2} />
            <stop offset="0.5" stopColor={p.accent} />
            <stop offset="1" stopColor={p.pop} />
          </linearGradient>
        </defs>
        <circle cx={d / 2} cy={d / 2} r={r} fill="none" stroke={hexA(p.ink, 0.1)} strokeWidth={sw} />
        <circle
          cx={d / 2}
          cy={d / 2}
          r={r}
          fill="none"
          stroke="url(#bn-ring)"
          strokeWidth={sw}
          strokeLinecap="round"
          strokeDasharray={`${c * frac} ${c}`}
          transform={`rotate(-90 ${d / 2} ${d / 2})`}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: p.ink }}>
        <div style={{ ...displayFace('fredoka'), fontSize: d * 0.36, lineHeight: 0.9, letterSpacing: '-0.03em' }}>{Math.round(p.score)}</div>
        <div style={{ fontFamily: FONTS.outfit, fontWeight: 800, fontSize: d * 0.068, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.75, marginTop: d * 0.02 }}>Hunch score</div>
      </div>
    </div>
  );
}

function Chip({ label, size, p, dot, style }: { label: string; size: number; p: P; dot: string; style: CSSProperties }) {
  if (!label) return null;
  return (
    <div
      style={{
        position: 'absolute',
        display: 'flex',
        alignItems: 'center',
        gap: size * 0.55,
        padding: `${size * 0.6}px ${size * 1}px`,
        borderRadius: 999,
        fontFamily: FONTS.outfit,
        fontWeight: 800,
        fontSize: size,
        whiteSpace: 'nowrap',
        color: p.ink,
        background: p.background,
        border: `${Math.max(1.5, size * 0.1)}px solid ${p.ink}`,
        boxShadow: `${size * 0.22}px ${size * 0.26}px 0 ${p.ink}`,
        ...style,
      }}
    >
      <span style={{ width: size * 0.62, height: size * 0.62, borderRadius: '50%', background: dot, boxShadow: `0 0 0 ${size * 0.12}px ${hexA(dot, 0.25)}` }} />
      {label}
    </div>
  );
}

export default function ScoreBeforeYouSpend(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = lum(p.background) < 120;

  const pad = stacked ? W * 0.08 : Math.max(W * 0.05, H * 0.09);
  // Hero: the mock ad card.
  const ch = stacked ? H * 0.4 : H * (strip ? 0.8 : 0.66);
  const cw = ch * (strip ? 1.25 : 0.8);
  const badge = ch * (strip ? 0.52 : 0.4);
  const cardCx = stacked ? W * 0.44 : W - pad - badge * (strip ? 0.75 : 0.95) - cw / 2;
  const cardCy = stacked ? H * 0.27 : H * 0.53;
  const colW = stacked ? W - pad * 2 : cardCx - cw / 2 - pad * (strip ? 1.4 : 2.1);
  const head = stacked ? W * 0.072 : Math.min(H * (strip ? 0.15 : 0.1), colW * (strip ? 0.075 : 0.1));
  const small = Math.max(head * 0.32, 13);
  const artH = ch * (strip ? 0.62 : 0.58);
  const cardPad = cw * 0.06;
  // Badge sits on the card's top-right corner (beside it on the strip), never off-canvas.
  const bx = cardCx + cw / 2 - badge * (strip ? 0.3 : 0.5);
  const by = strip ? cardCy - badge / 2 : Math.max(H * 0.04, cardCy - ch / 2 - badge * 0.18);
  const noteLeft = cardCx + cw / 2 + small * 0.4;
  const noteW = W - noteLeft - small * 0.6;

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.ink, fontFamily: FONTS.outfit }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.08 : 0.16, size: Math.round(Math.min(W, H) / 22), color: dark ? '255,255,255' : '61,14,42' }}
        lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.5)'}
        glows={[]}
        grain={0.04}
        vignette={dark ? 0.4 : 0}
      />
      {/* sunset bands rising behind the hero */}
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        {[1.25, 1.0, 0.78].map((k, i) => (
          <circle key={k} cx={cardCx} cy={stacked ? H * 0.52 : H * 1.02} r={ch * k} fill={[hexA(p.surface, 0.55), hexA(p.surface, 0.9), hexA(p.pop, 0.35)][i]} />
        ))}
        <circle cx={stacked ? W * 0.1 : W * 0.04} cy={H * 0.08} r={Math.min(W, H) * 0.16} fill={hexA(p.accent2, 0.08)} />
      </svg>

      {/* the ad creative */}
      <div
        style={{
          position: 'absolute',
          left: cardCx - cw / 2,
          top: cardCy - ch / 2,
          width: cw,
          height: ch,
          rotate: '-3deg',
          borderRadius: cw * 0.06,
          background: dark ? p.surface : '#FFFAF6',
          border: `${Math.max(2, ch * 0.007)}px solid ${p.ink}`,
          boxShadow: `${ch * 0.025}px ${ch * 0.03}px 0 ${p.ink}, 0 ${ch * 0.08}px ${ch * 0.2}px ${hexA(p.ink, 0.18)}`,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div style={{ height: artH, overflow: 'hidden', flexShrink: 0 }}>
          {p.adImage ? <img src={p.adImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : <SunsetArt w={cw} h={artH} p={p} />}
        </div>
        <div style={{ padding: cardPad, display: 'flex', flexDirection: 'column', gap: cardPad * 0.5, flex: 1, justifyContent: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: cardPad * 0.5, fontSize: ch * 0.04, fontWeight: 500 }}>
            <span style={{ width: ch * 0.06, height: ch * 0.06, borderRadius: '50%', background: p.accent }} />
            <span style={{ fontWeight: 800 }}>{p.adBrand}</span>
            <span style={{ opacity: 0.6 }}>· Sponsored</span>
          </div>
          {!strip && <div style={{ ...displayFace('fredoka'), fontSize: ch * 0.062, lineHeight: 1.05, letterSpacing: '-0.01em' }}>{p.adTitle}</div>}
          <div style={{ alignSelf: 'flex-start', fontSize: ch * 0.042, fontWeight: 800, padding: `${ch * 0.018}px ${ch * 0.045}px`, borderRadius: 999, background: p.ink, color: p.background }}>{p.adButton}</div>
        </div>
      </div>

      {/* score badge clipped to the card corner */}
      <div style={{ position: 'absolute', left: bx, top: by, rotate: '6deg' }}>
        <ScoreBadge d={badge} p={p} />
      </div>

      {/* chips */}
      {!strip && <Chip label={p.chip1} size={small * 0.9} p={p} dot={p.accent} style={{ left: cardCx - cw / 2 - small * 2.2, top: cardCy - ch / 2 + artH * 0.32 }} />}
      <Chip
        label={p.chip2}
        size={small * 0.9}
        p={p}
        dot={p.pop}
        style={strip ? { left: cardCx - cw / 2 - small * 4, bottom: H * 0.1 } : { right: W - (cardCx + cw / 2 + badge * 0.35), top: cardCy + ch * 0.4 }}
      />

      {/* handwritten note pointing at the badge */}
      {p.note && !strip && noteW > badge * 0.55 && (
        <div style={{ position: 'absolute', left: noteLeft, top: by + badge * 1.08, width: noteW, pointerEvents: 'none' }}>
          <svg width={badge * 0.3} height={badge * 0.3} viewBox="0 0 40 40" style={{ display: 'block', marginLeft: badge * 0.02, overflow: 'visible' }}>
            <path d="M24 38 C 14 32, 10 22, 14 6" fill="none" stroke={p.accent2} strokeWidth={3} strokeLinecap="round" />
            <path d="M7 12 L14 4 L21 11" fill="none" stroke={p.accent2} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{ fontFamily: FONTS.caveat, fontWeight: 700, fontSize: Math.max(16, badge * 0.19), color: p.accent2, rotate: '-6deg', lineHeight: 0.95 }}>{p.note}</div>
        </div>
      )}

      {/* copy column */}
      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { top: H * 0.56, textAlign: 'center' as const } : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2, marginBottom: small * 0.8, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div style={{ display: stacked ? 'flex' : 'block', justifyContent: 'center' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: small * 0.5,
              padding: `${small * 0.35}px ${small * 0.85}px`,
              borderRadius: 999,
              background: p.surface,
              color: p.ink,
              fontWeight: 800,
              fontSize: small * 0.78,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{ width: small * 0.45, height: small * 0.45, borderRadius: '50%', background: p.accent }} />
            {p.eyebrow}
          </span>
        </div>
        <div
          style={{
            ...displayFace(p.font),
            fontSize: head,
            lineHeight: 1.0,
            letterSpacing: '-0.025em',
            marginTop: small * 0.7,
            color: p.ink,
          }}
        >
          {p.headline}
        </div>
        {!strip && <div style={{ fontSize: small * 1.05, lineHeight: 1.45, opacity: 0.82, marginTop: small * 0.7, maxWidth: colW * 0.92, marginInline: stacked ? 'auto' : undefined }}>{p.body}</div>}
        {p.cta && (
          <div style={{ display: 'flex', justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.7 : 1.3) }}>
            <span
              style={{
                padding: `${small * 0.65}px ${small * 1.3}px`,
                borderRadius: 999,
                fontWeight: 800,
                fontSize: small * 0.95,
                color: '#FFF8F3',
                background: p.accent,
                border: `${Math.max(1.5, small * 0.1)}px solid ${p.ink}`,
                boxShadow: `${small * 0.2}px ${small * 0.25}px 0 ${p.ink}`,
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
