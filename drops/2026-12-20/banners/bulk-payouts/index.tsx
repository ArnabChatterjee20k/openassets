import type { CSSProperties } from 'react';
import { z } from 'zod';
import { color, font, image, text, textarea, toggle } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Bulk Payouts Banner',
  description:
    'Social / hero banner for Tola bulk payouts: a neon-tube phone showing a paid batch, supplier payout chips in NGN, KES and GHS, a bold signage headline and a bureau-de-change rate ticker.',
  tags: ['banner', 'fintech', 'payouts', 'social', 'hero', 'africa'],
};

export const schema = z.object({
  eyebrow: text('Eyebrow').default('New · Bulk payouts'),
  headline: text('Headline').default('Pay 120 suppliers in one click.'),
  highlight: text('Neon word (from headline)').default('120'),
  body: textarea('Body').default('Upload one sheet. Tola pays every distributor in naira, shillings or cedis, and reconciles the lot before lunch.'),
  cta: text('Button (empty to hide)').default('Open a Tola account'),
  batchLabel: text('Phone label').default('Batch #0412 · Paid'),
  amount: text('Batch total').default('₦48.2M'),
  chip1: text('Payout chip 1').default('Adaeze Fabrics|₦1,240,000|NGN'),
  chip2: text('Payout chip 2').default('Kibo Distributors|KES 84,500|KES'),
  chip3: text('Payout chip 3').default('Kumasi Pharma|GHS 6,450|GHS'),
  ticker: text('Rate ticker (empty to hide)').default('USD/NGN 1,532.40 ▲  ·  KES/NGN 11.62 ▲  ·  GHS/NGN 98.10 ▼  ·  ZAR/NGN 84.37 ▲  ·  FEES 0.5% FLAT'),
  showChips: toggle('Payout chips').default(true),
  font: font('Headline font').default('bungee'),
  background: color('Background').default('#FDF3F8'),
  surface: color('Surface').default('#F7DDEB'),
  ink: color('Ink').default('#3A1F4A'),
  accent: color('Neon').default('#FF7EB6'),
  accent2: color('Second neon').default('#8A7BFF'),
  pop: color('Paid').default('#4FD1C5'),
  screen: color('Phone').default('#2A1436'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  night: { background: '#2B1B2E', surface: '#45293F', ink: '#FFE9D6', accent: '#FF8E5E', accent2: '#E5487A', pop: '#FFD27F', screen: '#1A0F1C' },
  citrus: { background: '#FFF8E1', surface: '#FFE9A8', ink: '#1C2B1A', accent: '#FF7A00', accent2: '#2BB24C', pop: '#FF3D7F', screen: '#1C2B1A', headline: 'Payday for 48 staff, done by 9am.', highlight: '48', amount: '₦12.6M', batchLabel: 'Payroll · Dec' },
  kenya: { headline: 'Settle every supplier in Nairobi today.', highlight: 'today.', amount: 'KES 3.4M', chip1: 'Wanjiru Hardware|KES 412,000|KES', chip2: 'Mombasa Freight|USD 2,300|USD', chip3: 'Lagos Textiles|₦880,000|NGN', accent: '#8A7BFF', accent2: '#FF7EB6' },
  minimal: { showChips: false, ticker: '', eyebrow: 'Tola for business', body: 'One account for invoices, payouts and payroll.' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** A neon tube: a blurred glow pass, the coloured tube, and a pale hot core. */
function Tube({ x, y, w, h, r, c, t }: { x: number; y: number; w: number; h: number; r: number; c: string; t: number }) {
  return (
    <svg style={{ position: 'absolute', left: x - t * 4, top: y - t * 4, overflow: 'visible' }} width={w + t * 8} height={h + t * 8}>
      <defs>
        <filter id="bp-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={t * 2.2} />
        </filter>
      </defs>
      <rect x={t * 4} y={t * 4} width={w} height={h} rx={r} fill="none" stroke={c} strokeWidth={t * 2.2} opacity={0.75} filter="url(#bp-glow)" />
      <rect x={t * 4} y={t * 4} width={w} height={h} rx={r} fill="none" stroke={c} strokeWidth={t} />
      <rect x={t * 4} y={t * 4} width={w} height={h} rx={r} fill="none" stroke="#FFF6FB" strokeWidth={t * 0.35} opacity={0.9} />
    </svg>
  );
}

function Phone({ x, y, w, h, p }: { x: number; y: number; w: number; h: number; p: P }) {
  const u = w / 100; // phone units
  const lab = Math.max(11, 6.4 * u);
  const rows = [
    { n: 'AF', c: p.accent, a: '1.24M' },
    { n: 'KD', c: p.accent2, a: '84.5K' },
    { n: 'KP', c: p.pop, a: '6,450' },
    { n: 'OB', c: p.accent, a: '310K' },
  ];
  const rowH = 12.5 * u;
  return (
    <>
      {/* soft floor shadow + glow behind the handset */}
      <div style={{ position: 'absolute', left: x - w * 0.3, top: y - h * 0.1, width: w * 1.6, height: h * 1.2, borderRadius: '50%', background: `radial-gradient(closest-side, ${hexA(p.accent, 0.35)}, transparent)` }} />
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: w,
          height: h,
          borderRadius: 15 * u,
          background: `linear-gradient(165deg, ${p.screen} 0%, ${p.screen} 60%, ${hexA(p.accent2, 0.35)} 140%)`,
          boxShadow: `${4 * u}px ${6 * u}px 0 ${hexA(p.ink, 0.9)}`,
          overflow: 'hidden',
          color: '#FCEFF6',
        }}
      >
        <div style={{ position: 'absolute', left: 38 * u, top: 4 * u, width: 24 * u, height: 3 * u, borderRadius: 9, background: hexA('#ffffff', 0.18) }} />
        <div style={{ position: 'absolute', left: 9 * u, right: 9 * u, top: 13 * u }}>
          <div style={{ fontFamily: FONTS.vt323, fontSize: lab, letterSpacing: '0.08em', textTransform: 'uppercase', color: p.accent2, whiteSpace: 'nowrap' }}>{p.batchLabel}</div>
          <div style={{ ...displayFace('bungee'), fontSize: 17 * u, lineHeight: 1.05, marginTop: 2 * u, color: '#FFF3F9', textShadow: `0 0 ${3 * u}px ${hexA(p.accent, 0.8)}`, whiteSpace: 'nowrap' }}>{p.amount}</div>
          {/* progress: all paid */}
          <div style={{ marginTop: 5 * u, height: 3.2 * u, borderRadius: 9, background: hexA('#ffffff', 0.12) }}>
            <div style={{ width: '100%', height: '100%', borderRadius: 9, background: `linear-gradient(90deg, ${p.accent2}, ${p.pop})`, boxShadow: `0 0 ${3 * u}px ${p.pop}` }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONTS.vt323, fontSize: lab * 0.92, marginTop: 2 * u, color: hexA('#ffffff', 0.7) }}>
            <span>120/120 SENT</span>
            <span style={{ color: p.pop }}>✓ 0 FAILED</span>
          </div>
          {rows.map((r, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 4 * u, height: rowH, marginTop: i === 0 ? 5 * u : 0, borderTop: i ? `1px solid ${hexA('#ffffff', 0.08)}` : undefined }}>
              <div style={{ width: 8.5 * u, height: 8.5 * u, borderRadius: '50%', background: r.c, color: p.screen, fontFamily: FONTS.outfit, fontWeight: 800, fontSize: 3.4 * u, display: 'grid', placeItems: 'center', flex: 'none' }}>{r.n}</div>
              <div style={{ flex: 1 }}>
                <div style={{ height: 2.4 * u, width: `${80 - i * 12}%`, borderRadius: 9, background: hexA('#ffffff', 0.55) }} />
                <div style={{ height: 1.8 * u, width: `${50 - i * 5}%`, borderRadius: 9, marginTop: 1.6 * u, background: hexA('#ffffff', 0.22) }} />
              </div>
              <div style={{ fontFamily: FONTS.vt323, fontSize: lab * 0.95, color: '#FFF3F9' }}>{r.a}</div>
              <div style={{ width: 5 * u, height: 5 * u, borderRadius: '50%', background: p.pop, color: p.screen, fontSize: 3.6 * u, fontWeight: 800, display: 'grid', placeItems: 'center', flex: 'none' }}>✓</div>
            </div>
          ))}
        </div>
        <div
          style={{
            position: 'absolute',
            left: 9 * u,
            right: 9 * u,
            bottom: 8 * u,
            height: 13 * u,
            borderRadius: 99,
            background: p.accent,
            color: p.screen,
            display: 'grid',
            placeItems: 'center',
            fontFamily: FONTS.outfit,
            fontWeight: 800,
            fontSize: 5.4 * u,
          }}
        >
          Paid · Download report
        </div>
      </div>
      <Tube x={x - 3 * u} y={y - 3 * u} w={w + 6 * u} h={h + 6 * u} r={18 * u} c={p.accent} t={Math.max(2, 1.6 * u)} />
    </>
  );
}

/** Supplier payout chip, anchored by its right edge so long names can't overflow. */
function Chip({ right, top, size, spec, tint, p, rotate = 0 }: { right: number; top: number; size: number; spec: string; tint: string; p: P; rotate?: number }) {
  const [name, amt, cur] = spec.split('|');
  if (!name) return null;
  const dark = isDark(p.background);
  return (
    <div
      style={{
        position: 'absolute',
        right,
        top,
        display: 'flex',
        alignItems: 'center',
        gap: size * 0.6,
        padding: `${size * 0.5}px ${size * 0.9}px ${size * 0.5}px ${size * 0.5}px`,
        borderRadius: size * 0.9,
        background: dark ? p.surface : '#FFF9FC',
        border: `${Math.max(1.5, size * 0.09)}px solid ${p.ink}`,
        boxShadow: `${size * 0.22}px ${size * 0.28}px 0 ${p.ink}`,
        color: p.ink,
        whiteSpace: 'nowrap',
        rotate: `${rotate}deg`,
      }}
    >
      <div style={{ width: size * 2.1, height: size * 2.1, borderRadius: '50%', background: tint, border: `${Math.max(1.5, size * 0.08)}px solid ${p.ink}`, display: 'grid', placeItems: 'center', fontFamily: FONTS.vt323, fontSize: size * 0.9, color: p.ink }}>
        {cur ?? ''}
      </div>
      <div>
        <div style={{ fontFamily: FONTS.outfit, fontWeight: 800, fontSize: size, lineHeight: 1.1 }}>{name}</div>
        <div style={{ fontFamily: FONTS.vt323, fontSize: size * 1.15, lineHeight: 1, opacity: 0.85 }}>{amt ?? ''}</div>
      </div>
      <div style={{ width: size * 1.3, height: size * 1.3, borderRadius: '50%', background: p.pop, display: 'grid', placeItems: 'center', fontSize: size * 0.8, fontWeight: 800, color: p.ink }}>✓</div>
    </div>
  );
}

function Headline({ p, size, align }: { p: P; size: number; align: 'left' | 'center' }) {
  const hl = p.highlight.trim().toLowerCase();
  const words = p.headline.split(' ');
  return (
    <div style={{ ...displayFace(p.font), fontSize: size, lineHeight: 0.98, letterSpacing: p.font === 'bungee' ? '0' : '-0.03em', color: p.ink, textAlign: align, textTransform: p.font === 'bungee' ? 'uppercase' : undefined }}>
      {words.map((w, i) => {
        const on = hl && w.toLowerCase().replace(/[.,!]/g, '') === hl.replace(/[.,!]/g, '');
        const style: CSSProperties = on
          ? {
              color: p.accent,
              // neon tube: hard ink offset keeps it legible on pale paper, then the glow
              textShadow: `${size * 0.045}px ${size * 0.06}px 0 ${p.ink}, 0 0 ${size * 0.22}px ${hexA(p.accent, 0.8)}`,
            }
          : {};
        return (
          <span key={i} style={style}>
            {w}
            {i < words.length - 1 ? ' ' : ''}
          </span>
        );
      })}
    </div>
  );
}

export default function BulkPayouts(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);

  const tb = p.ticker && !strip ? Math.round(Math.max(30, Math.min(W, H) * 0.06)) : 0;
  const areaH = H - tb;
  const pad = stacked ? W * 0.08 : Math.max(W * 0.05, areaH * 0.1);

  // Hero phone geometry
  const ph = stacked ? areaH * 0.44 : strip ? areaH * 0.78 : areaH * 0.74;
  const pw = ph * 0.54;
  const heroL = stacked ? 0 : W * (strip ? 0.6 : 0.55);
  // Phone sits left of the chips; on the strip it's centred in the hero zone with chips at its right.
  const px = stacked ? W / 2 - pw * 0.85 : heroL + (W - pad - heroL) * (strip ? 0.22 : 0.14);
  const py = stacked ? areaH * 0.07 : (areaH - ph) / 2;

  const colW = stacked ? W - pad * 2 : (strip ? W * 0.55 : W * 0.5) - pad;
  const head = stacked ? Math.min(W * 0.068, colW * 0.1) : strip ? Math.min(areaH * 0.13, colW * 0.062) : Math.min(areaH * 0.125, colW * 0.105);
  const small = Math.max(head * (strip ? 0.4 : 0.32), 14);
  const chip = Math.max(13, stacked ? W * 0.024 : strip ? areaH * 0.05 : areaH * 0.034);
  const chipsRight = stacked ? W * 0.07 : pad * 0.8;

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', fontFamily: FONTS.outfit, color: p.ink }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.08 : 0.16, size: Math.round(Math.min(W, H) / 26), color: dark ? '255,255,255' : '58,31,74' }}
        lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.7)'}
        glows={[
          { x: px + pw / 2, y: py + ph / 2, size: ph * 2.2, color: hexA(p.accent, dark ? 0.45 : 0.5), opacity: 0.8 },
          { x: stacked ? W * 0.9 : W * 0.95, y: stacked ? areaH * 0.1 : 0, size: Math.max(W, H) * 0.7, color: hexA(p.accent2, 0.45), opacity: 0.7 },
          { x: 0, y: areaH, size: Math.max(W, H) * 0.6, color: hexA(p.surface, 0.9), opacity: 0.9 },
        ]}
        grain={0.04}
        vignette={dark ? 0.45 : 0.06}
      />

      {/* Hero: neon phone with payout chips flying out of it */}
      <Phone x={px} y={py} w={pw} h={ph} p={p} />
      {p.showChips && (
        <>
          {/* chips start below the batch total so the hero number stays visible */}
          <Chip right={chipsRight} top={py + ph * (stacked ? 0.06 : strip ? 0.3 : 0.3)} size={chip} spec={p.chip1} tint={p.accent} p={p} rotate={-3} />
          <Chip right={chipsRight + chip * (strip ? 0.5 : 3)} top={py + ph * (stacked ? 0.36 : strip ? 0.62 : 0.52)} size={chip} spec={p.chip2} tint={p.accent2} p={p} rotate={2} />
          {!strip && <Chip right={chipsRight + chip * 0.6} top={py + ph * (stacked ? 0.66 : 0.74)} size={chip} spec={p.chip3} tint={p.pop} p={p} rotate={-1.5} />}
        </>
      )}

      {/* Copy */}
      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked
            ? { top: areaH * 0.56, textAlign: 'center' as const }
            : { top: 0, height: areaH, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2, objectFit: 'contain', marginBottom: small * 0.8, alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div style={{ display: 'flex', justifyContent: stacked ? 'center' : 'flex-start' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: small * 0.45,
              padding: `${small * 0.15}px ${small * 0.7}px`,
              borderRadius: 999,
              background: p.ink,
              color: p.background,
              fontFamily: FONTS.vt323,
              fontSize: small * 1.05,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{ width: small * 0.45, height: small * 0.45, borderRadius: '50%', background: p.pop, boxShadow: `0 0 ${small * 0.6}px ${p.pop}` }} />
            {p.eyebrow}
          </span>
        </div>
        <div style={{ marginTop: small * 0.8 }}>
          <Headline p={p} size={head} align={stacked ? 'center' : 'left'} />
        </div>
        {!strip && p.body && <div style={{ fontSize: small * 1.05, lineHeight: 1.45, marginTop: small * 0.75, maxWidth: colW * 0.92, marginInline: stacked ? 'auto' : undefined, opacity: 0.86 }}>{p.body}</div>}
        {p.cta && (
          <div style={{ display: 'flex', justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.7 : 1.2) }}>
            <span
              style={{
                padding: `${small * 0.6}px ${small * 1.2}px`,
                borderRadius: 999,
                fontWeight: 800,
                fontSize: small,
                background: p.accent,
                color: p.ink,
                border: `${Math.max(2, small * 0.1)}px solid ${p.ink}`,
                boxShadow: `${small * 0.22}px ${small * 0.26}px 0 ${p.ink}`,
                whiteSpace: 'nowrap',
              }}
            >
              {p.cta} →
            </span>
          </div>
        )}
      </div>

      {/* Bureau-de-change rate board */}
      {tb > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: tb,
            background: p.ink,
            color: p.background,
            display: 'flex',
            alignItems: 'center',
            overflow: 'hidden',
            fontFamily: FONTS.vt323,
            fontSize: tb * 0.66,
            letterSpacing: '0.06em',
            whiteSpace: 'nowrap',
            borderTop: `${Math.max(2, tb * 0.08)}px solid ${p.accent}`,
          }}
        >
          <span style={{ background: p.accent, color: p.ink, padding: `0 ${tb * 0.4}px`, height: '100%', display: 'flex', alignItems: 'center', flex: 'none' }}>TOLA RATES</span>
          <span style={{ paddingLeft: tb * 0.5 }}>
            {p.ticker} · {p.ticker}
          </span>
        </div>
      )}
    </div>
  );
}
