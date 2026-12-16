import type { CSSProperties } from 'react';
import { z } from 'zod';
import { color, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { FilmOverlay, displayFace } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Hire Your First Teammate',
  description:
    'Launch banner for Ensemble: a couture Bodoni headline beside a fanned stack of AI-teammate staff badges with hard black outlines, offset shadows and a "$0 to self-host" price burst.',
  tags: ['hero', 'launch', 'social', 'hiring', 'ai agents', 'neo-brutalist'],
};

export const schema = z.object({
  masthead: text('Masthead line').default('Ensemble 1.0 · The Hiring Issue'),
  headlineTop: text('Headline').default('Hire your first'),
  headlineHero: text('Hero word').default('teammate.'),
  body: textarea().default('Open-source AI teammates for support, sales and the books. Self-host free, or Ensemble Cloud from $19 a seat.'),
  cta: text('Button (empty to hide)').default('Hire Iris today'),
  url: text('URL').default('ensemble.works'),
  price: text('Price burst').default('$0'),
  priceNote: text('Price note').default('to self-host'),
  chip1: text('Chip 1').default('MIT licensed'),
  chip2: text('Chip 2').default('Live in 5 min'),
  name1: text('Badge 1 name').default('Vera'),
  role1: text('Badge 1 role').default('Accounts'),
  stat1: text('Badge 1 stat').default('312 receipts filed'),
  name2: text('Badge 2 name').default('Otto'),
  role2: text('Badge 2 role').default('Sales inbox'),
  stat2: text('Badge 2 stat').default('48 leads qualified'),
  name3: text('Badge 3 name').default('Iris'),
  role3: text('Badge 3 role').default('Support'),
  stat3: text('Badge 3 stat').default('1,240 tickets solved'),
  background: color().default('#FFFDF2'),
  card: color('Badge card').default('#FFFFFF'),
  surface: color('Slab').default('#FFE45C'),
  ink: color('Ink / outlines').default('#000000'),
  accent: color().default('#FF5C8A'),
  accent2: color('Second accent').default('#5C8AFF'),
  pop: color('On-shift dot').default('#00D1A0'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  riso: { background: '#F4EFE6', card: '#FBF8F2', surface: '#FFE800', ink: '#1F2A6B', accent: '#FF48B0', accent2: '#0078BF', pop: '#00A95C' },
  memphis: { background: '#FFF6E9', card: '#FFFFFF', surface: '#FFC93C', ink: '#1A1A2E', accent: '#00B3A4', accent2: '#FF6F91', pop: '#FF6F91', headlineHero: 'crew.', headlineTop: 'Meet the new', cta: 'Meet the crew' },
  bauhaus: { background: '#F2EBDD', card: '#FBF7EE', surface: '#F2B90F', ink: '#111111', accent: '#D9381E', accent2: '#1D4E9E', pop: '#1D4E9E', masthead: 'Ensemble Cloud · From $19 a seat', price: '$19', priceNote: 'per seat / mo' },
  acid: { background: '#0B0B0B', card: '#1A1A1A', surface: '#C6FF00', ink: '#F0FFE0', accent: '#FF00E5', accent2: '#00F0FF', pop: '#C6FF00', headlineTop: 'Your night shift,', headlineHero: 'sorted.', cta: 'Deploy tonight' },
  'ink-gold': { background: '#0D0D0F', card: '#1C1C20', surface: '#C9A45C', ink: '#F3EDE2', accent: '#C9A45C', accent2: '#6E6A62', pop: '#E8D9B5', chip1: '', cta: '', masthead: 'Ensemble · Private Cloud' },
};

type P = z.infer<typeof schema> & BannerSize;

const label = (p: P, size: number): CSSProperties => ({
  fontFamily: FONTS.italiana,
  fontSize: size,
  letterSpacing: '0.28em',
  textTransform: 'uppercase',
  color: p.ink,
  whiteSpace: 'nowrap',
});

/** A tiny robot face for the badge photo slot. */
function BotFace({ p, tone, mood }: { p: P; tone: string; mood: number }) {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ display: 'block' }}>
      <rect x="0" y="0" width="100" height="100" fill={tone} />
      <line x1="50" y1="14" x2="50" y2="26" stroke={p.ink} strokeWidth="4" />
      <circle cx="50" cy="12" r="6" fill={p.pop} stroke={p.ink} strokeWidth="3.5" />
      <rect x="20" y="26" width="60" height="50" rx="14" fill={p.card} stroke={p.ink} strokeWidth="4" />
      <rect x="28" y="36" width="44" height="24" rx="10" fill={p.ink} />
      {mood === 0 ? (
        <>
          <circle cx="40" cy="48" r="5" fill={p.pop} />
          <circle cx="60" cy="48" r="5" fill={p.pop} />
        </>
      ) : mood === 1 ? (
        <>
          <path d="M34 50 Q40 42 46 50" stroke={p.pop} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M54 50 Q60 42 66 50" stroke={p.pop} strokeWidth="4" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <rect x="35" y="45" width="10" height="5" rx="2.5" fill={p.pop} />
          <circle cx="60" cy="48" r="5" fill={p.pop} />
        </>
      )}
      <path d="M42 67 Q50 72 58 67" stroke={p.ink} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <rect x="10" y="44" width="10" height="16" rx="4" fill={p.card} stroke={p.ink} strokeWidth="3.5" />
      <rect x="80" y="44" width="10" height="16" rx="4" fill={p.card} stroke={p.ink} strokeWidth="3.5" />
      <rect x="22" y="80" width="56" height="20" rx="6" fill={p.card} stroke={p.ink} strokeWidth="4" />
    </svg>
  );
}

/** Staff badge in a 240×330 design box (scaled by the hero wrapper). */
function Badge({ p, n, name, role, stat, band, x, y, rot, mood }: { p: P; n: number; name: string; role: string; stat: string; band: string; x: number; y: number; rot: number; mood: number }) {
  const W = 240;
  const Hh = 330;
  const nameSize = name.length > 6 ? 42 : 52;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: W, height: Hh, rotate: `${rot}deg`, transformOrigin: '50% 0%' }}>
      {/* lanyard strap rising out of frame */}
      <div style={{ position: 'absolute', left: W / 2 - 46, top: -420, width: 30, height: 440, background: band, border: `4px solid ${p.ink}`, rotate: '-8deg', transformOrigin: '50% 100%' }} />
      <div style={{ position: 'absolute', left: W / 2 + 16, top: -420, width: 30, height: 440, background: band, border: `4px solid ${p.ink}`, rotate: '8deg', transformOrigin: '50% 100%' }} />
      {/* clip */}
      <div style={{ position: 'absolute', left: W / 2 - 22, top: -26, width: 44, height: 40, borderRadius: 10, background: p.surface, border: `4px solid ${p.ink}`, zIndex: 2 }} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 22,
          background: p.card,
          border: `5px solid ${p.ink}`,
          boxShadow: `12px 12px 0 ${p.ink}`,
          overflow: 'hidden',
        }}
      >
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 96, background: band, borderBottom: `5px solid ${p.ink}` }} />
        {/* punched lanyard slot */}
        <div style={{ position: 'absolute', left: W / 2 - 34, top: 22, width: 68, height: 16, borderRadius: 8, background: p.background, border: `4px solid ${p.ink}` }} />
        <div style={{ ...label(p, 15), position: 'absolute', left: 0, right: 0, top: 56, textAlign: 'center', letterSpacing: '0.3em', fontWeight: 700 }}>Teammate Nº 0{n}</div>
        {/* photo */}
        <div style={{ position: 'absolute', left: 18, top: 116, width: 96, height: 96, borderRadius: 14, border: `4px solid ${p.ink}`, overflow: 'hidden' }}>
          <BotFace p={p} tone={band} mood={mood} />
        </div>
        <div style={{ position: 'absolute', left: 128, top: 118, right: 12 }}>
          <div style={{ fontFamily: FONTS.familjen, fontWeight: 700, fontSize: 15, letterSpacing: '0.04em', textTransform: 'uppercase', color: p.ink, opacity: 0.7 }}>Role</div>
          <div style={{ fontFamily: FONTS.familjen, fontWeight: 700, fontSize: role.length > 9 ? 17 : 21, lineHeight: 1.1, color: p.ink, marginTop: 4, overflowWrap: 'anywhere' }}>{role}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 14, fontFamily: FONTS.familjen, fontWeight: 500, fontSize: 15, color: p.ink }}>
            <span style={{ width: 13, height: 13, borderRadius: 99, background: p.pop, border: `3px solid ${p.ink}` }} />
            On shift
          </div>
        </div>
        <div style={{ ...displayFace('bodoni', { italic: true }), position: 'absolute', left: 18, top: 210, fontSize: nameSize, lineHeight: 1.05, color: p.ink, letterSpacing: '-0.02em' }}>{name}</div>
        <div style={{ position: 'absolute', left: 18, right: 18, bottom: 18, borderTop: `3px solid ${p.ink}`, paddingTop: 9, fontFamily: FONTS.familjen, fontSize: 16, fontWeight: 500, color: p.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {stat}
        </div>
      </div>
    </div>
  );
}

function burstPoints(cx: number, cy: number, R: number, r: number, n: number) {
  return Array.from({ length: n * 2 }, (_, i) => {
    const a = -Math.PI / 2 + (i / (n * 2)) * Math.PI * 2;
    const k = i % 2 ? r : R;
    return `${(cx + Math.cos(a) * k).toFixed(1)},${(cy + Math.sin(a) * k).toFixed(1)}`;
  }).join(' ');
}

/** The hero: fanned badges + price burst + chips, in a 660×600 design box. */
function Hero({ p, left, top, scale, compact }: { p: P; left: number; top: number; scale: number; compact: boolean }) {
  return (
    <div style={{ position: 'absolute', left, top, width: 660, height: 600, scale: String(scale), transformOrigin: '0 0' }}>
      {/* slab behind the stack */}
      <div style={{ position: 'absolute', left: 70, top: 150, width: 520, height: 420, borderRadius: 999, background: p.accent, border: `5px solid ${p.ink}`, boxShadow: `14px 14px 0 ${p.ink}` }} />
      <Badge p={p} n={3} name={p.name1} role={p.role1} stat={p.stat1} band={p.surface} x={-10} y={150} rot={12} mood={2} />
      <Badge p={p} n={2} name={p.name2} role={p.role2} stat={p.stat2} band={p.accent2} x={430} y={165} rot={-11} mood={1} />
      <Badge p={p} n={1} name={p.name3} role={p.role3} stat={p.stat3} band={p.accent} x={210} y={115} rot={-2} mood={0} />
      {/* price burst */}
      {p.price && (
        <div style={{ position: 'absolute', left: 480, top: 0, width: 190, height: 190, rotate: '10deg' }}>
          <svg viewBox="0 0 190 190" width="190" height="190" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
            <polygon points={burstPoints(103, 103, 92, 74, 14)} fill={p.ink} />
            <polygon points={burstPoints(95, 95, 92, 74, 14)} fill={p.surface} stroke={p.ink} strokeWidth="5" strokeLinejoin="round" />
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#000' }}>
            <div style={{ ...displayFace('bodoni', { italic: true }), fontSize: p.price.length > 3 ? 54 : 70, lineHeight: 0.9, color: p.surface === p.ink ? p.background : '#000' }}>{p.price}</div>
            <div style={{ fontFamily: FONTS.familjen, fontWeight: 700, fontSize: 17, marginTop: 6, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#000', textAlign: 'center', maxWidth: 130 }}>{p.priceNote}</div>
          </div>
        </div>
      )}
      {!compact && (
        <div style={{ position: 'absolute', left: 0, top: 520, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 14 }}>
          {[p.chip1, p.chip2].filter(Boolean).map((c, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 20px',
                borderRadius: 999,
                background: p.card,
                border: `4px solid ${p.ink}`,
                boxShadow: `6px 6px 0 ${p.ink}`,
                fontFamily: FONTS.familjen,
                fontWeight: 700,
                fontSize: 22,
                color: p.ink,
                whiteSpace: 'nowrap',
                marginLeft: i * 34,
              }}
            >
              <span style={{ width: 14, height: 14, borderRadius: 99, background: i ? p.accent2 : p.pop, border: `3px solid ${p.ink}` }} />
              {c}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function HireYourFirstTeammate(p: P) {
  const { width: W, height: H } = p;
  const ar = W / H;
  const stacked = ar < 1.3;
  const strip = ar > 3;

  // ── layout ──
  const pad = stacked ? W * 0.075 : strip ? H * 0.14 : Math.max(W * 0.05, H * 0.08);
  const heroW = 660;
  const heroH = 600;
  let heroScale: number;
  let heroLeft: number;
  let heroTop: number;
  let colW: number;
  if (stacked) {
    heroScale = Math.min((W * 0.8) / heroW, (H * 0.44) / heroH);
    heroLeft = (W - heroW * heroScale) / 2;
    heroTop = H * 0.07;
    colW = W - pad * 2;
  } else if (strip) {
    heroScale = (H * 1.05) / heroH;
    heroLeft = W - pad - heroW * heroScale;
    heroTop = H * 0.08;
    colW = W * 0.56;
  } else {
    heroScale = Math.min((H * 0.9) / heroH, (W * 0.44) / heroW);
    heroLeft = W - pad * 0.6 - heroW * heroScale;
    heroTop = (H - heroH * heroScale) / 2 + H * 0.02;
    colW = Math.min(W * 0.5, heroLeft - pad * 1.4);
  }

  const lenK = Math.max(p.headlineHero.length, 8);
  const hero = Math.min(stacked ? W * 0.115 : strip ? H * 0.3 : H * 0.2, (colW * 1.62) / lenK);
  const top = hero * 0.48;
  const small = Math.max(stacked ? W * 0.025 : strip ? H * 0.06 : H * 0.034, 13);
  const align = stacked ? 'center' : 'flex-start';

  const dotColor = p.ink;
  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.background, color: p.ink, fontFamily: FONTS.familjen }}>
      {/* dot grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(circle, ${dotColor} 1.3px, transparent 1.8px)`,
          backgroundSize: `${Math.round(Math.min(W, H) / 22)}px ${Math.round(Math.min(W, H) / 22)}px`,
          opacity: 0.16,
        }}
      />
      {/* lemon slab behind the hero, bleeding off the edge */}
      <div
        style={{
          position: 'absolute',
          left: heroLeft + heroW * heroScale * 0.2,
          top: heroTop + heroH * heroScale * 0.36,
          width: heroW * heroScale * 1.2,
          height: heroH * heroScale * 0.6,
          background: p.surface,
          border: `${Math.max(3, heroScale * 5)}px solid ${p.ink}`,
          rotate: '-6deg',
        }}
      />

      <Hero p={p} left={heroLeft} top={heroTop} scale={heroScale} compact={strip || stacked} />

      {/* copy */}
      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          display: 'flex',
          flexDirection: 'column',
          alignItems: align,
          textAlign: stacked ? 'center' : 'left',
          ...(stacked ? { top: H * 0.565 } : { top: 0, bottom: 0, justifyContent: 'center' }),
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: small * 0.6 }}>
          {p.logo && <img src={p.logo} alt="" style={{ height: small * 1.8, objectFit: 'contain' }} />}
          <div style={{ ...label(p, small * 0.82), fontWeight: 700 }}>{p.masthead}</div>
        </div>
        <div style={{ width: stacked ? colW * 0.3 : Math.min(colW * 0.4, small * 10), height: Math.max(2, small * 0.14), background: p.ink, marginTop: small * 0.6 }} />
        <div style={{ ...displayFace('bodoni', { italic: false, weight: 400 }), fontSize: top, lineHeight: 1, letterSpacing: '-0.02em', marginTop: small * 0.8, whiteSpace: 'nowrap' }}>{p.headlineTop}</div>
        <div
          style={{
            ...displayFace('bodoni', { italic: true }),
            fontSize: hero,
            lineHeight: 0.92,
            letterSpacing: '-0.035em',
            color: p.accent,
            WebkitTextStroke: `${Math.max(1.5, hero * 0.018)}px ${p.ink}`,
            textShadow: `${hero * 0.045}px ${hero * 0.045}px 0 ${p.ink}`,
            whiteSpace: 'nowrap',
            marginTop: hero * 0.02,
            paddingBottom: hero * 0.08,
          }}
        >
          {p.headlineHero}
        </div>
        {!strip && <div style={{ fontSize: small * 1.02, lineHeight: 1.4, fontWeight: 500, maxWidth: stacked ? colW * 0.9 : colW * 0.92, marginTop: small * 0.5 }}>{p.body}</div>}
        {(p.cta || p.url) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: small * 1, marginTop: small * (strip ? 0.5 : 1.2) }}>
            {p.cta && (
              <span
                style={{
                  padding: `${small * 0.6}px ${small * 1.2}px`,
                  borderRadius: small * 0.45,
                  background: p.surface,
                  border: `${Math.max(2.5, small * 0.16)}px solid ${p.ink}`,
                  boxShadow: `${small * 0.3}px ${small * 0.3}px 0 ${p.ink}`,
                  color: '#000',
                  fontWeight: 700,
                  fontSize: small * 0.98,
                  whiteSpace: 'nowrap',
                }}
              >
                {p.cta} →
              </span>
            )}
            {p.url && <span style={{ fontWeight: 700, fontSize: small * 0.9, textDecoration: 'underline', textDecorationThickness: Math.max(2, small * 0.1), textUnderlineOffset: small * 0.25, textDecorationColor: p.accent2, whiteSpace: 'nowrap' }}>{p.url}</span>}
          </div>
        )}
      </div>
      <FilmOverlay grain={0.035} vignette={0} />
    </div>
  );
}
