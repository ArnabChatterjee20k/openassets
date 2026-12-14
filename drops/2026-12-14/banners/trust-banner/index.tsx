import type { CSSProperties } from 'react';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA, rand } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Trust Banner',
  description:
    'Neo-brutalist Memphis trust banner for a banking app: a chunky headline with a highlighted phrase beside a tilted debit card, a shield badge and a receipt chip, all on hard ink shadows.',
  tags: ['fintech', 'trust', 'security', 'hero', 'social', 'banking'],
};

export const schema = z.object({
  eyebrow: text().default('Member FDIC · via Crestline Bank'),
  headline: text().default('Your money, locked tight.'),
  highlight: text('Highlighted phrase').default('locked tight.'),
  body: textarea().default('Balances FDIC-insured up to $250,000, a card you can freeze in one tap, and fraud checks on every payment.'),
  cta: text('Button (empty to hide)').default('Open an account'),
  url: text('URL').default('pinch.money'),
  chip1: text('Receipt chip').default('Sent $48.00 to Maya'),
  chip2: text('Status chip').default('Card frozen · 1 tap'),
  cardLast4: text('Card last 4').default('2048'),
  font: font('Headline font').default('archivo'),
  background: color().default('#FFF6E9'),
  surface: color().default('#FFE3D3'),
  ink: color().default('#1A1A2E'),
  accent: color('Card').default('#FF6F91'),
  accent2: color('Shield').default('#00B3A4'),
  pop: color('Pop').default('#FFC93C'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  swiss: { background: '#F5F5F0', surface: '#E6E6E1', ink: '#0A0A0A', accent: '#E3000F', accent2: '#0A0A0A', pop: '#E3000F', font: 'archivo' },
  candy: { background: '#FDF3F8', surface: '#F7DDEB', ink: '#3A1F4A', accent: '#8A7BFF', accent2: '#4FD1C5', pop: '#FF7EB6', headline: 'Saving, but make it cute.', highlight: 'make it cute.' },
  terracotta: { background: '#F1E4D3', surface: '#E5CDB2', ink: '#3B1F14', accent: '#C8553D', accent2: '#4F6D58', pop: '#F2A541', headline: 'Fees? We pinched them.', highlight: 'pinched them.', body: 'No monthly fees, no foreign transaction fees and free ATM withdrawals at 55,000 machines.' },
  acid: { background: '#0B0B0B', surface: '#1A1A1A', ink: '#F0FFE0', accent: '#C6FF00', accent2: '#FF00E5', pop: '#00F0FF' },
  minimal: { chip1: '', chip2: '', body: '', eyebrow: 'Member FDIC' },
};

type P = z.infer<typeof schema> & BannerSize;

/** The hero art in a 600 × 520 box: Memphis circle, confetti, a tilted card and a shield, all on hard ink shadows. */
function Hero({ p }: { p: P }) {
  const ink = p.ink;
  const sh = 12; // hard shadow offset
  const zig = Array.from({ length: 9 }, (_, i) => `${40 + i * 17},${300 + (i % 2 ? -16 : 16)}`).join(' ');
  return (
    <svg viewBox="0 0 600 520" width="100%" height="100%" style={{ overflow: 'visible', display: 'block' }}>
      {/* Memphis backdrop shapes */}
      <circle cx={392} cy={226} r={176} fill={p.pop} />
      {Array.from({ length: 30 }, (_, i) => (
        <circle key={i} cx={58 + (i % 6) * 22} cy={42 + Math.floor(i / 6) * 22} r={4.5} fill={ink} />
      ))}
      <polyline points={zig} fill="none" stroke={ink} strokeWidth={9} strokeLinejoin="miter" strokeLinecap="square" />
      <polygon points="486,404 574,430 512,500" fill={p.accent2} stroke={ink} strokeWidth={5} strokeLinejoin="round" />
      <path d="M548 92 a34 34 0 0 1 68 0 z" fill={p.accent} stroke={ink} strokeWidth={5} transform="rotate(24 582 92)" />

      {/* Card */}
      <g transform="translate(316 246) rotate(-11)">
        <rect x={-196 + sh} y={-124 + sh} width={392} height={248} rx={24} fill={ink} />
        <rect x={-196} y={-124} width={392} height={248} rx={24} fill={p.accent} stroke={ink} strokeWidth={5} />
        <text x={-160} y={-70} fontFamily={FONTS.archivo} fontSize={38} fill={ink} letterSpacing="-1">pinch</text>
        <rect x={-160} y={-40} width={60} height={46} rx={9} fill={p.pop} stroke={ink} strokeWidth={4} />
        <line x1={-160} y1={-17} x2={-100} y2={-17} stroke={ink} strokeWidth={3} />
        <line x1={-130} y1={-40} x2={-130} y2={6} stroke={ink} strokeWidth={3} />
        {[16, 30, 44].map((r) => (
          <path key={r} d={`M${132 + r * 0.7} ${-84 - r * 0.7} a${r} ${r} 0 0 1 0 ${r * 1.4}`} fill="none" stroke={ink} strokeWidth={5} strokeLinecap="round" transform="translate(0 6)" />
        ))}
        <polyline
          points={Array.from({ length: 11 }, (_, i) => `${30 + i * 14},${-6 + (i % 2 ? -10 : 10)}`).join(' ')}
          fill="none"
          stroke={p.background}
          strokeWidth={6}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <text x={-160} y={72} fontFamily={FONTS.spacemono} fontSize={26} fill={ink} letterSpacing="3">
          •••• •••• {p.cardLast4}
        </text>
        <text x={-160} y={102} fontFamily={FONTS.spacemono} fontSize={15} fill={ink} letterSpacing="3" opacity={0.85}>
          DEBIT · VALID 12/30
        </text>
      </g>

      {/* Shield badge */}
      <g transform="translate(108 330)">
        <path d="M0 0 L70 -26 L140 0 V62 C140 118 96 152 70 164 C44 152 0 118 0 62 Z" transform={`translate(${sh} ${sh})`} fill={ink} />
        <path d="M0 0 L70 -26 L140 0 V62 C140 118 96 152 70 164 C44 152 0 118 0 62 Z" fill={p.accent2} stroke={ink} strokeWidth={5} strokeLinejoin="round" />
        <polyline points="38,66 62,92 104,44" fill="none" stroke={p.background} strokeWidth={15} strokeLinecap="square" strokeLinejoin="miter" />
      </g>
    </svg>
  );
}

function Chip({ label, size, p, mark, style }: { label: string; size: number; p: P; mark: 'check' | 'lock'; style: CSSProperties }) {
  if (!label) return null;
  return (
    <div
      style={{
        position: 'absolute',
        display: 'flex',
        alignItems: 'center',
        gap: size * 0.55,
        padding: `${size * 0.55}px ${size * 0.9}px`,
        background: p.background,
        border: `${Math.max(2, size * 0.14)}px solid ${p.ink}`,
        borderRadius: size * 0.35,
        boxShadow: `${size * 0.32}px ${size * 0.32}px 0 ${p.ink}`,
        fontFamily: FONTS.spacemono,
        fontWeight: 700,
        fontSize: size,
        color: p.ink,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      <span
        style={{
          display: 'grid',
          placeItems: 'center',
          width: size * 1.3,
          height: size * 1.3,
          borderRadius: mark === 'check' ? '50%' : size * 0.25,
          background: mark === 'check' ? p.accent2 : p.pop,
          border: `${Math.max(1.5, size * 0.1)}px solid ${p.ink}`,
          color: p.ink,
          fontSize: size * 0.8,
          lineHeight: 1,
        }}
      >
        {mark === 'check' ? '✓' : '❄'}
      </span>
      {label}
    </div>
  );
}

export default function TrustBanner(p: P) {
  const { width: W, height: H } = p;
  const ratio = W / H;
  const stacked = ratio < 1.3;
  const strip = ratio > 3;
  const dark = parseInt(p.background.slice(1, 3), 16) < 100;

  const pad = stacked ? W * 0.08 : Math.max(W * 0.05, H * 0.1);
  // Hero box keeps the art's 600:520 aspect.
  const heroH = stacked ? H * 0.44 : H * (strip ? 0.9 : 0.8);
  const heroW = Math.min(heroH * (600 / 520), stacked ? W * 0.86 : W * 0.42);
  const heroHH = heroW * (520 / 600);
  const heroLeft = stacked ? (W - heroW) / 2 : W - pad - heroW;
  const heroTop = stacked ? H * 0.05 : (H - heroHH) / 2;

  const colW = stacked ? W - pad * 2 : heroLeft - pad - W * 0.03;
  const head = Math.min(stacked ? W * 0.085 : H * (strip ? 0.17 : 0.125), colW * (strip ? 0.085 : 0.135));
  const small = Math.max(head * (stacked ? 0.28 : 0.31), 13);
  // Copy column box, kept clear of confetti.
  const copy = stacked ? { x0: 0, x1: W, y0: heroTop + heroHH, y1: H } : { x0: 0, x1: heroLeft, y0: 0, y1: H };
  const chip = Math.max(heroW * 0.032, 11);

  const hl = p.highlight && p.headline.includes(p.highlight) ? p.highlight : '';
  const [before, after] = hl ? [p.headline.slice(0, p.headline.indexOf(hl)), p.headline.slice(p.headline.indexOf(hl) + hl.length)] : [p.headline, ''];

  // Terrazzo confetti scattered across the paper.
  const confetti = Array.from({ length: 26 }, (_, i) => {
    const x = rand(i * 4.1 + 1) * W;
    const y = rand(i * 7.3 + 2) * H;
    const s = Math.min(W, H) * (0.008 + rand(i * 2.7) * 0.014);
    const c = [p.accent, p.accent2, p.pop, p.ink][i % 4];
    return { x, y, s, c, kind: i % 3, rot: rand(i * 9.9) * 180 };
  }).filter((c) => {
    // Keep only a thin margin band around the copy so it never lands in the text.
    const inCopy = c.x > copy.x0 && c.x < copy.x1 && c.y > copy.y0 && c.y < copy.y1;
    const edge = c.x < pad * 0.6 || c.y < copy.y0 + H * 0.05 || c.y > copy.y1 - H * 0.06;
    return !inCopy || edge;
  });

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.ink, fontFamily: FONTS.spacemono }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.12 : 0.16, size: Math.round(Math.min(W, H) / 22), color: dark ? '240,255,224' : '26,26,46', fade: 0.9 }}
        lift={dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.7)'}
        glows={[]}
        grain={0.04}
        vignette={dark ? 0.4 : 0}
      />
      {/* surface slab behind the hero, Memphis-style */}
      <div
        style={{
          position: 'absolute',
          left: stacked ? 0 : heroLeft + heroW * 0.1,
          top: stacked ? 0 : 0,
          width: stacked ? W : W - heroLeft - heroW * 0.1,
          height: stacked ? heroTop + heroHH * 0.82 : H,
          background: p.surface,
          borderLeft: stacked ? undefined : `${Math.max(3, H * 0.008)}px solid ${p.ink}`,
          borderBottom: stacked ? `${Math.max(3, W * 0.006)}px solid ${p.ink}` : undefined,
        }}
      />
      <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
        {confetti.map((c, i) =>
          c.kind === 0 ? (
            <circle key={i} cx={c.x} cy={c.y} r={c.s * 0.6} fill={c.c} opacity={0.55} />
          ) : c.kind === 1 ? (
            <rect key={i} x={c.x} y={c.y} width={c.s * 1.6} height={c.s * 0.45} fill={c.c} opacity={0.55} transform={`rotate(${c.rot} ${c.x} ${c.y})`} />
          ) : (
            <polygon key={i} points={`${c.x},${c.y - c.s} ${c.x + c.s},${c.y + c.s * 0.7} ${c.x - c.s},${c.y + c.s * 0.7}`} fill={c.c} opacity={0.5} transform={`rotate(${c.rot} ${c.x} ${c.y})`} />
          ),
        )}
      </svg>

      <div style={{ position: 'absolute', left: heroLeft, top: heroTop, width: heroW, height: heroHH }}>
        <Hero p={p} />
        <Chip label={p.chip1} size={chip} p={p} mark="check" style={{ right: heroW * 0.0, top: heroHH * (strip ? -0.02 : 0.02) }} />
        {!strip && <Chip label={p.chip2} size={chip} p={p} mark="lock" style={{ right: heroW * 0.04, bottom: heroHH * 0.04 }} />}
      </div>

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { top: heroTop + heroHH + H * 0.04 } : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2.2, marginBottom: small, objectFit: 'contain', alignSelf: 'flex-start' }} />}
        {!strip && (
          <div style={{ fontSize: small * 0.78, letterSpacing: '0.18em', textTransform: 'uppercase', fontWeight: 700, marginBottom: small * 0.9, display: 'flex', alignItems: 'center', gap: small * 0.5 }}>
            <span style={{ width: small * 0.7, height: small * 0.7, background: p.accent2, border: `2px solid ${p.ink}`, flex: 'none' }} />
            {p.eyebrow}
          </div>
        )}
        <div style={{ ...displayFace(p.font), fontSize: head, lineHeight: 0.98, letterSpacing: '-0.035em', color: p.ink }}>
          {before}
          {hl && (
            <span
              style={{
                background: p.accent,
                padding: `0 ${head * 0.12}px`,
                boxDecorationBreak: 'clone',
                WebkitBoxDecorationBreak: 'clone',
                boxShadow: `${head * 0.07}px ${head * 0.07}px 0 ${p.ink}`,
              }}
            >
              {hl}
            </span>
          )}
          {after}
        </div>
        {!strip && p.body && <div style={{ fontSize: small * 0.98, lineHeight: 1.5, marginTop: small * 1.1, maxWidth: colW * 0.92 }}>{p.body}</div>}
        {(p.cta || p.url) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: small * 1.1, marginTop: small * (strip ? 0.9 : 1.5) }}>
            {p.cta && (
              <span
                style={{
                  padding: `${small * 0.6}px ${small * 1.2}px`,
                  fontWeight: 700,
                  fontSize: small * 0.95,
                  color: p.background,
                  background: p.ink,
                  border: `${Math.max(2, small * 0.12)}px solid ${p.ink}`,
                  boxShadow: `${small * 0.35}px ${small * 0.35}px 0 ${p.accent}`,
                  whiteSpace: 'nowrap',
                }}
              >
                {p.cta} →
              </span>
            )}
            {p.url && <span style={{ fontSize: small * 0.9, fontWeight: 700, textDecoration: 'underline', textDecorationColor: p.accent, textDecorationThickness: small * 0.18, textUnderlineOffset: small * 0.25 }}>{p.url}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
