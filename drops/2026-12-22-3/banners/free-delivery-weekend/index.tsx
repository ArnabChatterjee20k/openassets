import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA, rand } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Free Delivery Weekend',
  description: 'Promo banner for a free-delivery weekend: a juicy 70s headline and promo code beside a steaming ramen bowl on a sunburst with rainbow stripes.',
  tags: ['promo', 'delivery', 'food', 'social', 'sale'],
};

export const schema = z.object({
  eyebrow: text().default('This weekend only · Dec 27–28'),
  headline: text().default('Free delivery all weekend'),
  body: textarea().default('$0 delivery fee on every order over $15, from 2,400+ Brasa kitchens near you.'),
  code: text('Promo code (empty to hide)').default('BRASA0'),
  cta: text('Button (empty to hide)').default('Order now'),
  tag: text('Price tag (empty to hide)').default('$0 delivery'),
  font: font('Headline font').default('shrikhand'),
  background: color().default('#1A0A06'),
  surface: color().default('#2E120B'),
  accent: color().default('#FF4D00'),
  accent2: color('Second color').default('#FFB000'),
  pop: color('Pop').default('#FF2E63'),
  textColor: color('Text').default('#FFEDE0'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'cherry-cola': { background: '#2A0A10', surface: '#3F1019', accent: '#E3173E', accent2: '#F5C6AA', pop: '#F7B32B', textColor: '#FFE8E0' },
  citrus: { background: '#FFF8E1', surface: '#FFE9A8', accent: '#FF7A00', accent2: '#2BB24C', pop: '#FF3D7F', textColor: '#1C2B1A', headline: 'Lunch is on the house (well, the delivery)' },
  'mid-century': { background: '#F4E9D8', surface: '#E6D3B3', accent: '#D96C3D', accent2: '#2C7873', pop: '#E9B44C', textColor: '#2E2A24', font: 'fraunces', eyebrow: 'Late-night menu · from 10 pm', headline: 'Midnight noodles, $0 delivery' },
  minimal: { body: '', code: '', tag: '', eyebrow: 'Brasa · Hot food, fast' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** The hero: ramen bowl on a sunburst disc with 70s rainbow stripes. Drawn in a 400 box. */
function Hero({ x, y, size, p }: { x: number; y: number; size: number; p: P }) {
  const dark = isDark(p.background);
  const ink = dark ? '#1A0A06' : p.textColor;
  const arc = (r: number) => `M${200 - r},232 A${r},${r} 0 0 1 ${200 + r},232`;
  const steam = (sx: number, h: number) =>
    `M${sx},150 ` + Array.from({ length: 8 }, (_, i) => `${(sx + Math.sin(((i + 1) / 8) * Math.PI * 2) * 9).toFixed(1)},${(150 - ((i + 1) / 8) * h).toFixed(1)}`).join(' ');
  return (
    <svg viewBox="0 0 400 400" width={size} height={size} style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, overflow: 'visible' }}>
      <defs>
        <radialGradient id="fdw-disc" cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor={p.surface} />
          <stop offset="1" stopColor={dark ? p.background : p.surface} />
        </radialGradient>
        <linearGradient id="fdw-bowl" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.accent} />
          <stop offset="1" stopColor={hexA(p.accent, 0.82)} />
        </linearGradient>
      </defs>
      {/* sunburst rays */}
      <g opacity={dark ? 0.22 : 0.35}>
        {Array.from({ length: 28 }, (_, i) => {
          const a0 = (i / 28) * Math.PI * 2;
          const a1 = a0 + Math.PI / 28;
          const R = 240;
          return <polygon key={i} points={`200,210 ${200 + Math.cos(a0) * R},${210 + Math.sin(a0) * R} ${200 + Math.cos(a1) * R},${210 + Math.sin(a1) * R}`} fill={p.accent2} />;
        })}
      </g>
      <circle cx={200} cy={210} r={172} fill="url(#fdw-disc)" />
      <circle cx={200} cy={210} r={172} fill="none" stroke={hexA(p.accent2, 0.35)} strokeWidth={2} strokeDasharray="2 8" />
      {/* 70s rainbow stripes rising behind the bowl */}
      <path d={arc(150)} fill="none" stroke={p.accent} strokeWidth={24} />
      <path d={arc(124)} fill="none" stroke={p.accent2} strokeWidth={24} />
      <path d={arc(98)} fill="none" stroke={p.pop} strokeWidth={24} />
      {/* steam */}
      <g fill="none" stroke={p.textColor} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={0.85}>
        <path d={steam(164, 70)} />
        <path d={steam(200, 92)} />
        <path d={steam(236, 64)} />
      </g>
      {/* chopsticks */}
      <g stroke={ink} strokeWidth={9} strokeLinecap="round">
        <line x1={232} y1={232} x2={330} y2={120} />
        <line x1={250} y1={238} x2={352} y2={138} />
      </g>
      <g stroke={p.accent2} strokeWidth={5} strokeLinecap="round">
        <line x1={232} y1={232} x2={330} y2={120} />
        <line x1={250} y1={238} x2={352} y2={138} />
      </g>
      {/* broth + toppings */}
      <ellipse cx={200} cy={236} rx={122} ry={26} fill="#FFD9B0" stroke={ink} strokeWidth={6} />
      <path d="M110,238 q20,-14 40,0 t40,0 t40,0 t40,0 t20,-4" fill="none" stroke="#F4B860" strokeWidth={6} strokeLinecap="round" />
      <ellipse cx={238} cy={228} rx={26} ry={14} fill="#FFF6EC" stroke={ink} strokeWidth={5} />
      <circle cx={238} cy={228} r={8} fill={p.accent2} />
      <ellipse cx={158} cy={230} rx={18} ry={9} fill={p.pop} stroke={ink} strokeWidth={5} />
      {/* bowl */}
      <path d="M74,238 L326,238 Q318,322 200,338 Q82,322 74,238 Z" fill="url(#fdw-bowl)" stroke={ink} strokeWidth={6} strokeLinejoin="round" />
      <path d="M92,270 Q200,298 308,270" fill="none" stroke={p.accent2} strokeWidth={12} strokeLinecap="round" />
      <path d="M100,286 Q200,312 300,286" fill="none" stroke={p.pop} strokeWidth={6} strokeLinecap="round" opacity={0.9} />
      <rect x={160} y={332} width={80} height={18} rx={6} fill={p.accent} stroke={ink} strokeWidth={6} />
      {/* sparkles */}
      {[0, 1, 2].map((i) => {
        const sx = [70, 344, 322][i];
        const sy = [110, 60, 300][i];
        const s = [16, 12, 10][i] * (0.8 + rand(i) * 0.4);
        return <path key={i} d={`M${sx},${sy - s} Q${sx},${sy} ${sx + s},${sy} Q${sx},${sy} ${sx},${sy + s} Q${sx},${sy} ${sx - s},${sy} Q${sx},${sy} ${sx},${sy - s}Z`} fill={i === 1 ? p.pop : p.accent2} />;
      })}
    </svg>
  );
}

export default function FreeDeliveryWeekend(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);
  const pad = stacked ? W * 0.08 : Math.max(W * 0.055, H * 0.1);
  const colW = stacked ? W - pad * 2 : W * (strip ? 0.56 : 0.52);
  const long = p.headline.length > 26;
  const head = Math.min(stacked ? W * (long ? 0.07 : 0.082) : H * (strip ? 0.2 : long ? 0.105 : 0.125), colW * (strip ? 0.075 : long ? 0.11 : 0.13));
  const small = Math.max(head * (strip ? 0.36 : stacked ? 0.36 : 0.3), 14);
  const heroSize = stacked ? Math.min(W * 0.56, H * 0.44) : strip ? H * 1.05 : Math.min(H * 0.86, W * 0.42);
  const hx = stacked ? W / 2 : W - pad - heroSize * (strip ? 0.42 : 0.46);
  const hy = stacked ? H * 0.27 : H * (strip ? 0.55 : 0.52);
  const display = displayFace(p.font);
  const shadow = Math.max(2, head * 0.05);

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.textColor, fontFamily: FONTS.fraunces }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.06 : 0.1, size: Math.round(Math.min(W, H) / 22), color: dark ? '255,237,224' : '46,18,11' }}
        lift={dark ? 'rgba(255,200,160,0.05)' : 'rgba(255,255,255,0.6)'}
        glows={[
          { x: hx, y: hy, size: heroSize * 2.2, color: hexA(p.accent, dark ? 0.45 : 0.25), opacity: 0.9 },
          { x: stacked ? W * 0.15 : W * 0.1, y: H * 1.05, size: Math.max(W, H) * 0.7, color: hexA(p.accent2, dark ? 0.18 : 0.2), opacity: 0.8 },
        ]}
        grain={dark ? 0.06 : 0.04}
        vignette={dark ? 0.5 : 0.08}
      >
        {/* 70s stripe swoosh along the bottom */}
        <svg viewBox="0 0 1000 200" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, bottom: 0, width: W, height: Math.min(H * (stacked ? 0.09 : 0.22), W * 0.12) }}>
          {[p.accent, p.accent2, p.pop].map((c, i) => (
            <path key={i} d={`M-20,${200 - i * 0} C300,${150 - i * 44} 650,${130 - i * 44} 1020,${40 - i * 30}`} fill="none" stroke={c} strokeWidth={22} opacity={0.9} transform={`translate(0 ${i * 26})`} />
          ))}
        </svg>
      </Backdrop>

      <Hero x={hx} y={hy} size={heroSize} p={p} />

      {/* price tag stuck to the disc, anchored by its right edge */}
      {p.tag && !strip && (
        <div
          style={{
            position: 'absolute',
            right: W - (hx + heroSize * 0.48),
            top: hy - heroSize * 0.46,
            rotate: '8deg',
            padding: `${small * 0.45}px ${small * 0.9}px`,
            borderRadius: small * 0.5,
            background: p.pop,
            color: '#FFF6EE',
            ...displayFace('shrikhand'),
            fontSize: small * 1.2,
            whiteSpace: 'nowrap',
            boxShadow: `${small * 0.2}px ${small * 0.25}px 0 ${dark ? '#000000' : p.textColor}`,
          }}
        >
          {p.tag}
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { top: H * 0.53, textAlign: 'center' as const } : { top: 0, bottom: strip ? 0 : H * 0.08, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2.2, marginBottom: small, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div style={{ fontFamily: FONTS.outfit, fontWeight: 800, fontSize: small * 0.72, letterSpacing: '0.24em', textTransform: 'uppercase', color: p.accent2 }}>{p.eyebrow}</div>
        <div
          style={{
            ...display,
            fontSize: head,
            lineHeight: p.font === 'shrikhand' ? 1.08 : 1.0,
            letterSpacing: p.font === 'shrikhand' ? '-0.01em' : '-0.03em',
            marginTop: small * 0.45,
            color: p.textColor,
            textWrap: 'balance',
            textShadow: `${shadow}px ${shadow}px 0 ${p.accent}`,
          }}
        >
          {p.headline}
        </div>
        {!strip && p.body && (
          <div style={{ fontSize: small * 1.05, lineHeight: 1.4, opacity: 0.85, fontStyle: 'italic', marginTop: small * 0.7, maxWidth: colW * 0.9, marginInline: stacked ? 'auto' : undefined }}>{p.body}</div>
        )}
        {(p.cta || p.code) && (
          <div style={{ display: 'flex', gap: small * 0.7, alignItems: 'center', justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.7 : 1.2), flexWrap: 'wrap' }}>
            {p.cta && (
              <span
                style={{
                  padding: `${small * 0.6}px ${small * 1.3}px`,
                  borderRadius: 999,
                  fontFamily: FONTS.outfit,
                  fontWeight: 800,
                  fontSize: small * 0.95,
                  color: dark ? p.background : '#FFF8F0',
                  background: p.accent,
                  boxShadow: `0 ${small * 0.5}px ${small * 1.6}px ${hexA(p.accent, 0.4)}`,
                }}
              >
                {p.cta} →
              </span>
            )}
            {p.code && (
              <span
                style={{
                  padding: `${small * 0.5}px ${small * 1}px`,
                  borderRadius: 999,
                  fontFamily: FONTS.outfit,
                  fontWeight: 500,
                  fontSize: small * 0.85,
                  letterSpacing: '0.12em',
                  border: `2px dashed ${hexA(p.accent2, 0.8)}`,
                  color: p.textColor,
                  whiteSpace: 'nowrap',
                }}
              >
                CODE <b style={{ fontWeight: 800, color: p.accent2 }}>{p.code}</b>
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
