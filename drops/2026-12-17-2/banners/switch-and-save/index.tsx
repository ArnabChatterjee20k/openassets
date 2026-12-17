import { z } from 'zod';
import { color, font, image, text, textarea, toggle } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Switch & Save Banner',
  description: 'Pricing banner for a newsletter platform: a giant perforated postage stamp with a dusk illustration and "$9" face value, cancelled by a postmark, beside a "Same newsletter. 83% less." headline and price chips.',
  tags: ['pricing', 'newsletter', 'switch', 'social', 'hero', 'stamp'],
};

export const schema = z.object({
  eyebrow: text().default('Switching platforms?'),
  headline: text('Headline line 1').default('Same newsletter.'),
  highlight: text('Headline line 2 (italic)').default('83% less.'),
  body: textarea().default('Editor, paid tiers, referrals and analytics for $9/mo at 10,000 subscribers. Bring your list over in two minutes.'),
  cta: text('Button (empty to hide)').default('Switch to Dovecote'),
  price: text('Stamp face value').default('$9'),
  stampLabel: text('Stamp caption').default('DOVECOTE · 10K READERS'),
  oldPrice: text('Old price chip (empty to hide)').default('$54/mo elsewhere'),
  chip: text('Second chip (empty to hide)').default('Free import · 2 min'),
  note: text('Handwritten note (empty to hide)').default('that’s $540 back a year'),
  postmark: text('Postmark date').default('DEC 17 2026'),
  showPostmark: toggle('Postmark').default(true),
  font: font('Headline font').default('fraunces'),
  background: color().default('#2B1B2E'),
  surface: color('Dunes').default('#45293F'),
  textColor: color('Text').default('#FFE9D6'),
  accent: color('Accent').default('#FF8E5E'),
  accent2: color('Wax / postmark').default('#E5487A'),
  pop: color('Sun').default('#FFD27F'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  terracotta: { background: '#F1E4D3', surface: '#E5CDB2', textColor: '#3B1F14', accent: '#C8553D', accent2: '#4F6D58', pop: '#F2A541' },
  'mid-century': { background: '#F4E9D8', surface: '#2C7873', textColor: '#2E2A24', accent: '#D96C3D', accent2: '#2C7873', pop: '#E9B44C', font: 'youngserif', highlight: 'Way less.' },
  'deep-sea': { background: '#021B26', surface: '#06303F', textColor: '#E6FFFA', accent: '#2EF2C4', accent2: '#FF7A59', pop: '#FFD27F', headline: 'Grow to 10K.', highlight: 'Pay $9.' },
  minimal: { oldPrice: '', chip: '', note: '', showPostmark: false, eyebrow: 'Dovecote pricing' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** A perforated postage stamp with a dusk-over-dunes illustration. Drawn in a 300×372 box. */
function Stamp({ p, w }: { p: P; w: number }) {
  const h = w * 1.24;
  const paper = isDark(p.background) ? p.textColor : '#FFF8EE';
  const holes: [number, number][] = [];
  const step = 20;
  for (let x = 10; x <= 290; x += step) holes.push([x, 0], [x, 372]);
  for (let y = 10; y <= 362; y += step) holes.push([0, y], [300, y]);
  const priceSize = p.price.length > 3 ? 54 : 72;
  return (
    <svg viewBox="0 0 300 372" width={w} height={h} style={{ display: 'block', overflow: 'visible', filter: `drop-shadow(0 ${w * 0.05}px ${w * 0.08}px rgba(0,0,0,0.35))` }}>
      <defs>
        <mask id="ss-perf">
          <rect width="300" height="372" fill="#fff" />
          {holes.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="7" fill="#000" />
          ))}
        </mask>
        <linearGradient id="ss-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.accent2} />
          <stop offset="0.55" stopColor={p.accent} />
          <stop offset="1" stopColor={p.pop} />
        </linearGradient>
        <clipPath id="ss-art">
          <rect x="24" y="24" width="252" height="282" rx="4" />
        </clipPath>
      </defs>
      <rect width="300" height="372" fill={paper} mask="url(#ss-perf)" />
      <g clipPath="url(#ss-art)">
        <rect x="24" y="24" width="252" height="282" fill="url(#ss-sky)" />
        {/* sun with ring bands */}
        <circle cx="178" cy="200" r="64" fill={p.pop} opacity="0.95" />
        {[0, 1, 2].map((i) => (
          <rect key={i} x="100" y={214 + i * 14} width="160" height={4 + i * 2} fill={p.accent} opacity="0.9" />
        ))}
        {/* dunes */}
        <path d="M24 250 C 90 214 150 236 206 252 C 240 262 262 250 276 244 L276 306 L24 306 Z" fill={p.surface} />
        <path d="M24 280 C 80 256 130 262 180 284 C 220 300 250 290 276 282 L276 306 L24 306 Z" fill={p.background} />
        {/* paper plane with a dashed trail */}
        <path d="M60 120 C 90 150 120 110 150 96" fill="none" stroke={paper} strokeWidth="3" strokeDasharray="6 7" strokeLinecap="round" opacity="0.9" />
        <path d="M150 82 L196 92 L160 108 L158 98 Z" fill={paper} />
        <path d="M158 98 L196 92 L166 112 Z" fill={hexA('#000000', 0.15)} />
      </g>
      {/* face value + caption */}
      <text x="40" y={40 + priceSize * 0.85} fontFamily={FONTS.fraunces} fontWeight={900} fontSize={priceSize} fill={paper} letterSpacing="-2">
        {p.price}
      </text>
      <text x="150" y="340" textAnchor="middle" fontFamily={FONTS.outfit} fontWeight={800} fontSize="15" letterSpacing="3.2" fill={isDark(p.background) ? p.background : p.textColor}>
        {p.stampLabel}
      </text>
    </svg>
  );
}

/** Ring postmark with three wavy cancellation lines running off to the right. */
function Postmark({ p, size }: { p: P; size: number }) {
  const ink = p.accent2;
  return (
    <svg viewBox="0 0 400 160" width={size * 2.5} height={size} style={{ display: 'block', overflow: 'visible', mixBlendMode: isDark(p.background) ? 'normal' : 'multiply' }}>
      <defs>
        <path id="ss-ring" d="M80 80 m -54 0 a 54 54 0 1 1 108 0 a 54 54 0 1 1 -108 0" />
      </defs>
      <g opacity="0.85" fill="none" stroke={ink} strokeLinecap="round">
        <circle cx="80" cy="80" r="70" strokeWidth="5" />
        <circle cx="80" cy="80" r="40" strokeWidth="2.5" />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M160 ${50 + i * 30} q 20 -14 40 0 t 40 0 t 40 0 t 40 0 t 40 0`} strokeWidth="6" />
        ))}
      </g>
      <text fontFamily={FONTS.outfit} fontWeight={800} fontSize="15" letterSpacing="3" fill={ink} opacity="0.85">
        <textPath href="#ss-ring">PAID IN FULL · DOVECOTE POST ·</textPath>
      </text>
      <text x="80" y="86" textAnchor="middle" fontFamily={FONTS.outfit} fontWeight={800} fontSize="14" letterSpacing="1" fill={ink} opacity="0.85">
        {p.postmark}
      </text>
    </svg>
  );
}

function Chip({ label, size, p, strike, glow }: { label: string; size: number; p: P; strike?: boolean; glow?: boolean }) {
  if (!label) return null;
  const dark = isDark(p.background);
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: size * 0.5,
        padding: `${size * 0.55}px ${size * 1}px`,
        borderRadius: 999,
        fontFamily: FONTS.outfit,
        fontWeight: 500,
        fontSize: size,
        whiteSpace: 'nowrap',
        color: p.textColor,
        // Solid, so chips stay legible where they overlap the stamp.
        background: dark ? p.surface : '#FFF8EE',
        border: `1px solid ${dark ? 'rgba(255,233,214,0.2)' : hexA(p.textColor, 0.14)}`,
        boxShadow: `0 ${size * 0.5}px ${size * 1.6}px rgba(0,0,0,${dark ? 0.4 : 0.12})`,
      }}
    >
      <span style={{ width: size * 0.5, height: size * 0.5, borderRadius: '50%', background: glow ? p.pop : p.accent2, boxShadow: glow ? `0 0 ${size * 0.8}px ${p.pop}` : undefined }} />
      <span style={{ textDecoration: strike ? 'line-through' : undefined, textDecorationColor: p.accent2, textDecorationThickness: Math.max(2, size * 0.12), opacity: strike ? 0.8 : 1 }}>{label}</span>
    </span>
  );
}

export default function SwitchAndSave(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);

  const pad = stacked ? W * 0.08 : Math.max(W * 0.055, H * 0.1);
  const stampW = stacked ? Math.min(W * 0.36, H * 0.33) : strip ? H * 0.62 : Math.min(H * 0.56, W * 0.26);
  const stampH = stampW * 1.24;
  const sx = stacked ? W / 2 - stampW / 2 : W - pad - stampW * (strip ? 1.05 : 1.15);
  const sy = stacked ? H * 0.07 : (H - stampH) / 2;
  const colW = stacked ? W - pad * 2 : sx - pad - (strip ? stampW * 0.9 : stampW * 0.35);
  const longest = Math.max(p.headline.length, p.highlight.length, 8);
  const head = Math.min(stacked ? W * 0.095 : H * (strip ? 0.17 : 0.13), (colW / longest) * 1.75);
  const small = Math.max(head * 0.27, 14);
  const ctaColor = dark ? p.background : '#FFF8EE';

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.textColor, fontFamily: FONTS.outfit }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.06 : 0.1, size: Math.round(Math.min(W, H) / 22), color: dark ? '255,233,214' : '59,31,20' }}
        lift={dark ? 'rgba(255,233,214,0.05)' : 'rgba(255,255,255,0.5)'}
        glows={[
          { x: sx + stampW / 2, y: sy + stampH * 0.6, size: stampW * 3.4, color: hexA(p.accent, dark ? 0.45 : 0.3), opacity: 0.9 },
          { x: stacked ? W * 0.15 : W * 0.1, y: H * 1.05, size: Math.max(W, H) * 0.9, color: hexA(p.accent2, dark ? 0.3 : 0.18), opacity: 0.8 },
        ]}
        grain={dark ? 0.06 : 0.04}
        vignette={dark ? 0.5 : 0.08}
      />

      {/* airmail chevron band along the bottom edge */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: Math.max(6, Math.min(W, H) * 0.014),
          background: `repeating-linear-gradient(-45deg, ${p.accent2} 0 ${small}px, ${hexA(p.textColor, 0.9)} ${small}px ${small * 2}px, ${p.accent} ${small * 2}px ${small * 3}px, ${hexA(p.textColor, 0.9)} ${small * 3}px ${small * 4}px)`,
          opacity: 0.85,
        }}
      />

      {/* hero: tilted stamp, a second stamp peeking behind, postmark over the top */}
      <div style={{ position: 'absolute', left: sx + stampW * 0.18, top: sy - stampH * 0.04, rotate: '9deg', opacity: 0.55 }}>
        <svg width={stampW} height={stampH} viewBox="0 0 300 372">
          <rect width="300" height="372" rx="6" fill={hexA(p.textColor, dark ? 0.16 : 0.25)} />
        </svg>
      </div>
      <div style={{ position: 'absolute', left: sx, top: sy, rotate: '-5deg' }}>
        <Stamp p={p} w={stampW} />
      </div>
      {p.showPostmark && (
        <div style={{ position: 'absolute', left: sx - stampW * 0.32, top: sy + stampH * 0.58, rotate: '-12deg' }}>
          <Postmark p={p} size={stampW * 0.5} />
        </div>
      )}
      {!strip && (
        <div style={{ position: 'absolute', right: W - (sx + stampW * 1.12), top: sy - small * (stacked ? 0.9 : 1.4), rotate: '4deg' }}>
          <Chip label={p.oldPrice} size={small * 0.92} p={p} strike />
        </div>
      )}
      {!strip && !stacked && (
        <div style={{ position: 'absolute', right: W - (sx + stampW * 1.16), top: sy + stampH * 0.44, rotate: '-4deg' }}>
          <Chip label={p.chip} size={small * 0.92} p={p} glow />
        </div>
      )}

      {/* copy */}
      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked
            ? { top: sy + stampH + H * 0.05, textAlign: 'center' as const }
            : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2, marginBottom: small * 0.8, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div style={{ fontFamily: FONTS.caveat, fontWeight: 700, fontSize: small * 1.35, color: p.accent, lineHeight: 1, rotate: '-2deg', transformOrigin: 'left' }}>{p.eyebrow}</div>
        <div style={{ ...displayFace(p.font), fontSize: head, lineHeight: 0.98, letterSpacing: '-0.03em', marginTop: small * 0.5, color: p.textColor }}>
          {p.headline}
          <br />
          <span style={{ fontStyle: 'italic', color: p.accent, fontWeight: displayFace(p.font).fontWeight }}>{p.highlight}</span>
        </div>
        {!strip && <div style={{ fontSize: small * 1.12, lineHeight: 1.45, opacity: 0.8, marginTop: small * 0.8, maxWidth: stacked ? colW : colW * 0.92, marginInline: stacked ? 'auto' : undefined }}>{p.body}</div>}
        <div style={{ display: 'flex', alignItems: 'center', gap: small * 1, flexWrap: 'wrap', justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.7 : 1.2) }}>
          {p.cta && (
            <span
              style={{
                padding: `${small * 0.62}px ${small * 1.25}px`,
                borderRadius: 999,
                fontWeight: 800,
                fontSize: small * 0.95,
                color: ctaColor,
                background: p.accent,
                boxShadow: `${small * 0.22}px ${small * 0.22}px 0 ${dark ? p.accent2 : p.textColor}`,
                whiteSpace: 'nowrap',
              }}
            >
              {p.cta} →
            </span>
          )}
          {p.note && !(strip && W < 1700) && (
            <span style={{ fontFamily: FONTS.caveat, fontWeight: 700, fontSize: small * 1.25, color: dark ? p.pop : p.accent2, rotate: '-3deg', whiteSpace: 'nowrap' }}>↖ {p.note}</span>
          )}
        </div>
      </div>
    </div>
  );
}
