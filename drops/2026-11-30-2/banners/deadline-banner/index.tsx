import type { CSSProperties } from 'react';
import { z } from 'zod';
import { color, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Deadline Banner',
  description:
    'Campaign banner for the basic-auth shutoff: a copier at desert dusk beams its scans along a dashed route to a roadside mailbox, beside a melted-heavy headline and device status chips.',
  tags: ['hero', 'social', 'deadline', 'email', 'copier', 'microsoft 365'],
};

export const schema = z.object({
  eyebrow: text().default('Basic SMTP AUTH is switching off'),
  headline: text().default('Keep scanning.'),
  body: textarea().default('Point your copiers at Tonerpost and scan-to-email keeps working through your own Microsoft 365 mailbox. No firmware updates, no app passwords.'),
  cta: text('Button (empty to hide)').default('Fix my scanners: free for 5 devices'),
  chip1: text('Chip 1').default('MX-4071 · Front desk · Delivered 09:42'),
  chip2: text('Chip 2').default('OAuth 2.0 · Microsoft 365 ✓'),
  background: color().default('#2B1B2E'),
  surface: color('Dunes').default('#45293F'),
  textColor: color('Text').default('#FFE9D6'),
  accent: color('Scan light').default('#FF8E5E'),
  accent2: color('Alert').default('#E5487A'),
  pop: color('Sun').default('#FFD27F'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  msp: {
    eyebrow: 'For MSPs',
    headline: '400 printers. One afternoon.',
    body: 'Move every client copier off basic auth from one dashboard. Bulk SMTP settings, per-tenant OAuth, delivery logs.',
    cta: 'Book an MSP demo',
    chip1: '14 tenants · 412 devices',
    chip2: 'Migrated 398 / 412',
  },
  midcentury: { background: '#F4E9D8', surface: '#E6D3B3', textColor: '#2E2A24', accent: '#D96C3D', accent2: '#2C7873', pop: '#E9B44C' },
  cherry: { background: '#2A0A10', surface: '#3F1019', textColor: '#FFE8E0', accent: '#E3173E', accent2: '#F5C6AA', pop: '#F7B32B', headline: 'Scans still send.' },
  frost: { background: '#E9EEF1', surface: '#D3DDE3', textColor: '#17242E', accent: '#E4572E', accent2: '#2F6F8F', pop: '#F2B134', cta: '' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** Mix toward black (t < 0) or white (t > 0). */
function shade(hex: string, t: number) {
  const n = parseInt(hex.slice(1), 16);
  const to = t > 0 ? 255 : 0;
  const k = Math.abs(t);
  const ch = (v: number) => Math.round(v + (to - v) * k).toString(16).padStart(2, '0');
  return `#${ch((n >> 16) & 255)}${ch((n >> 8) & 255)}${ch(n & 255)}`;
}

function Envelope({ x, y, r, s, p }: { x: number; y: number; r: number; s: number; p: P }) {
  const paper = isDark(p.background) ? p.textColor : '#FFFFFF';
  const ink = shade(p.surface, -0.55);
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <rect x={-22} y={-15} width={44} height={30} rx={4} fill={paper} stroke={ink} strokeWidth={2} />
      <path d="M-20 -13 L0 3 L20 -13" fill="none" stroke={ink} strokeWidth={2} strokeLinejoin="round" />
      <circle cx={0} cy={3} r={4.5} fill={p.accent2} />
    </g>
  );
}

/**
 * The hero scene in a fixed 640×420 box: a 70s striped sunset, dunes, a copier
 * whose lid spills scan light, envelopes on a dashed route to a roadside mailbox.
 */
function Hero({ p, id }: { p: P; id: string }) {
  const dark = isDark(p.background);
  const ink = shade(p.surface, -0.6);
  const body = dark ? p.textColor : '#FFFFFF';
  const trim = dark ? p.surface : shade(p.surface, -0.45);
  const stripes = [262, 276, 288, 298];
  return (
    <svg viewBox="0 0 640 420" width="100%" height="100%" style={{ overflow: 'visible', display: 'block' }}>
      <defs>
        <linearGradient id={`${id}-sun`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.pop} />
          <stop offset="0.55" stopColor={p.accent} />
          <stop offset="1" stopColor={p.accent2} />
        </linearGradient>
        <radialGradient id={`${id}-halo`}>
          <stop offset="0" stopColor={p.accent} stopOpacity={0.45} />
          <stop offset="1" stopColor={p.accent} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}-beam`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={p.accent} stopOpacity={0.75} />
          <stop offset="1" stopColor={p.accent} stopOpacity={0} />
        </linearGradient>
        <filter id={`${id}-glow`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <clipPath id={`${id}-sky`}>
          <rect x={-200} y={-200} width={1040} height={505} />
        </clipPath>
      </defs>

      {/* Sun with 70s cut stripes, sitting on the horizon */}
      <circle cx={420} cy={235} r={240} fill={`url(#${id}-halo)`} />
      <g clipPath={`url(#${id}-sky)`}>
        <circle cx={420} cy={235} r={150} fill={`url(#${id}-sun)`} />
        {stripes.map((y, i) => (
          <rect key={y} x={260} y={y} width={320} height={3 + i * 2.5} fill={p.background} />
        ))}
      </g>

      {/* Dunes */}
      <path d="M-420 306 C -200 296, -80 284, 90 290 C 200 294, 240 302, 320 296 S 560 270, 700 300 C 820 318, 940 300, 1060 306 L 1060 700 L -420 700 Z" fill={shade(p.surface, dark ? 0.04 : -0.04)} />
      {/* the scan-bar motif: a line of light along the horizon */}
      <rect x={-420} y={303} width={1480} height={3} fill={p.accent} filter={`url(#${id}-glow)`} opacity={0.8} />
      <rect x={-420} y={304} width={1480} height={1.5} fill={p.pop} opacity={0.8} />
      <path d="M-420 352 C -200 330, 0 360, 120 340 C 260 322, 300 350, 400 338 S 600 330, 700 344 C 820 356, 940 340, 1060 350 L 1060 700 L -420 700 Z" fill={shade(p.surface, dark ? -0.25 : -0.14)} />

      {/* Dashed route from the copier to the mailbox */}
      <path d="M220 222 C 300 110, 440 92, 556 176" fill="none" stroke={p.textColor} strokeOpacity={0.55} strokeWidth={2.5} strokeDasharray="2 9" strokeLinecap="round" />
      <Envelope x={286} y={150} r={-24} s={0.85} p={p} />
      <Envelope x={392} y={104} r={-4} s={1} p={p} />
      <Envelope x={500} y={128} r={22} s={1.12} p={p} />

      {/* Mailbox on a post */}
      <rect x={560} y={210} width={10} height={130} rx={3} fill={trim} stroke={ink} strokeWidth={2} />
      <path d="M520 214 L 520 182 A 26 26 0 0 1 572 182 L 572 214 Z" transform="translate(18 0)" fill={body} stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M538 214 L 538 182 A 12 12 0 0 1 550 170" fill="none" stroke={ink} strokeWidth={1.5} opacity={0.5} />
      <rect x={592} y={160} width={5} height={34} fill={ink} />
      <path d="M597 160 L 622 166 L 597 174 Z" fill={p.accent2} stroke={ink} strokeWidth={1.5} strokeLinejoin="round" />
      {/* Delivered sparkle */}
      <path d="M612 128 Q 614 138 624 140 Q 614 142 612 152 Q 610 142 600 140 Q 610 138 612 128 Z" fill={p.pop} />

      {/* Copier */}
      <ellipse cx={176} cy={356} rx={118} ry={12} fill="#000" opacity={0.25} />
      {/* scan-light beam rising out of the lid gap */}
      <path d="M96 232 L 252 214 L 300 40 L 60 60 Z" fill={`url(#${id}-beam)`} opacity={0.55} />
      <rect x={70} y={338} width={212} height={22} rx={9} fill={trim} stroke={ink} strokeWidth={2.5} />
      <rect x={146} y={346} width={60} height={5} rx={2.5} fill={body} opacity={0.8} />
      <rect x={78} y={240} width={196} height={102} rx={16} fill={body} stroke={ink} strokeWidth={2.5} />
      {/* glowing gap + lid propped open */}
      <path d="M92 240 L 256 222 L 258 232 L 92 246 Z" fill={p.accent} filter={`url(#${id}-glow)`} />
      <path d="M92 240 L 256 222 L 258 232 L 92 246 Z" fill={p.pop} />
      <path d="M84 238 L 258 214 L 262 200 L 86 222 Z" fill={trim} stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />
      {/* panel + LED */}
      <rect x={226} y={252} width={36} height={22} rx={5} fill={trim} stroke={ink} strokeWidth={2} />
      <circle cx={244} cy={263} r={5} fill={p.pop} />
      <circle cx={244} cy={263} r={10} fill={p.pop} opacity={0.3} />
      {/* output slot + page */}
      <rect x={100} y={290} width={110} height={9} rx={4} fill={ink} />
      <path d="M112 294 L 198 294 L 206 326 L 104 326 Z" fill={dark ? '#FFFFFF' : '#FFFDF8'} stroke={ink} strokeWidth={2} strokeLinejoin="round" />
      <rect x={118} y={304} width={52} height={3.5} rx={1.75} fill={ink} opacity={0.35} />
      <rect x={118} y={313} width={72} height={3.5} rx={1.75} fill={ink} opacity={0.35} />
      {/* the scan bar on the page */}
      <rect x={96} y={318} width={118} height={5} rx={2.5} fill={p.accent} filter={`url(#${id}-glow)`} />
      <rect x={96} y={319} width={118} height={3} rx={1.5} fill={p.pop} />
    </svg>
  );
}

function Chip({ label, size, p, style }: { label: string; size: number; p: P; style: CSSProperties }) {
  if (!label) return null;
  const dark = isDark(p.background);
  return (
    <div
      style={{
        position: 'absolute',
        display: 'flex',
        alignItems: 'center',
        gap: size * 0.6,
        padding: `${size * 0.6}px ${size * 1}px`,
        borderRadius: size * 0.4,
        fontFamily: FONTS.spacemono,
        fontSize: size,
        letterSpacing: '0.02em',
        whiteSpace: 'nowrap',
        color: p.textColor,
        background: dark ? hexA(shade(p.background, -0.3), 0.82) : hexA('#FFFFFF', 0.85),
        border: `1.5px solid ${hexA(p.textColor, dark ? 0.18 : 0.15)}`,
        boxShadow: `${size * 0.3}px ${size * 0.3}px 0 ${hexA(p.accent, 0.9)}`,
        ...style,
      }}
    >
      <span style={{ width: size * 0.6, height: size * 0.6, borderRadius: '50%', background: p.pop, boxShadow: `0 0 ${size * 0.8}px ${p.pop}` }} />
      {label}
    </div>
  );
}

export default function DeadlineBanner(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);

  // Hero box (640×420 aspect).
  const heroW = stacked ? Math.min(W * 0.86, H * 0.72) : strip ? H * 1.6 : Math.min(W * 0.52, H * 1.3);
  // Fade the bleeding dunes out toward the copy side and the bottom edge.
  const heroMask = stacked
    ? 'radial-gradient(ellipse 60% 55% at 50% 45%, black 70%, transparent 100%)'
    : 'radial-gradient(ellipse 50% 60% at 56% 42%, black 72%, transparent 100%)';
  const heroH = (heroW * 420) / 640;
  const heroX = stacked ? (W - heroW) / 2 : W - heroW - (strip ? W * 0.03 : W * 0.03);
  const heroY = stacked ? H * 0.04 : strip ? H - heroH * 0.98 : (H - heroH) / 2 + H * 0.04;

  const pad = stacked ? W * 0.08 : Math.max(W * 0.055, H * 0.1);
  const colW = stacked ? W - pad * 2 : strip ? heroX - pad * 1.5 : heroX - pad * 0.6;
  const head = Math.min(stacked ? W * 0.08 : H * (strip ? 0.17 : 0.13), colW * (p.headline.length > 18 ? 0.085 : 0.11));
  const small = Math.max(Math.min(W, H) * (strip ? 0.045 : stacked ? 0.023 : 0.026), 13);
  const chipSize = Math.max(heroW * 0.025, 12);

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.textColor, fontFamily: FONTS.familjen }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.06 : 0.1, size: Math.round(Math.min(W, H) / 24), color: dark ? '255,233,214' : '46,42,36' }}
        lift={dark ? 'rgba(255,200,160,0.05)' : 'rgba(255,255,255,0.5)'}
        glows={[
          { x: heroX + heroW * 0.66, y: heroY + heroH * 0.56, size: heroW * 1.3, color: hexA(p.accent, dark ? 0.4 : 0.25), opacity: 0.9 },
          { x: stacked ? W * 0.2 : W * 0.1, y: H, size: Math.max(W, H) * 0.7, color: hexA(p.accent2, dark ? 0.25 : 0.15), opacity: 0.8 },
        ]}
        grain={dark ? 0.07 : 0.04}
        vignette={dark ? 0.5 : 0.08}
      >
        <div style={{ position: 'absolute', left: heroX, top: heroY, width: heroW, height: heroH }}>
          {/* The scene bleeds past its box; a soft mask keeps the dunes from ending in hard edges. */}
          <div
            style={{
              position: 'absolute',
              left: -heroW * 0.4,
              top: -heroH * 0.2,
              width: heroW * 1.8,
              height: heroH * 1.5,
              maskImage: heroMask,
              WebkitMaskImage: heroMask,
              maskRepeat: 'no-repeat',
              WebkitMaskRepeat: 'no-repeat',
            }}
          >
            <div style={{ position: 'absolute', left: heroW * 0.4, top: heroH * 0.2, width: heroW, height: heroH }}>
              <Hero p={p} id="dl" />
            </div>
          </div>
          {!strip && <Chip label={p.chip1} size={chipSize} p={p} style={{ left: heroW * 0.03, top: heroH * 0.06 }} />}
          {!strip && <Chip label={p.chip2} size={chipSize} p={p} style={{ right: heroW * 0.02, top: heroH * 0.9 }} />}
        </div>
      </Backdrop>

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked
            ? { top: heroY + heroH + H * 0.03, textAlign: 'center' as const }
            : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2.2, marginBottom: small, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div
          style={{
            fontFamily: FONTS.spacemono,
            fontSize: small * 0.82,
            letterSpacing: '0.24em',
            textTransform: 'uppercase',
            color: dark ? p.accent : p.textColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: stacked ? 'center' : 'flex-start',
            gap: small * 0.5,
          }}
        >
          <span style={{ width: small * 0.55, height: small * 0.55, background: p.accent2, borderRadius: 2, flex: 'none' }} />
          {p.eyebrow}
        </div>
        <div
          style={{
            ...displayFace('climate'),
            fontSize: head,
            lineHeight: 0.98,
            letterSpacing: '-0.02em',
            marginTop: small * 0.7,
            color: p.textColor,
            textShadow: `${head * 0.05}px ${head * 0.05}px 0 ${hexA(p.accent, dark ? 0.9 : 0.85)}`,
          }}
        >
          {p.headline}
        </div>
        {!strip && (
          <div style={{ fontSize: small * 1.05, lineHeight: 1.45, opacity: 0.85, marginTop: small * 0.9, maxWidth: stacked ? colW : colW * 0.92, marginInline: stacked ? 'auto' : undefined }}>
            {p.body}
          </div>
        )}
        {p.cta && (
          <div style={{ display: 'flex', justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.7 : 1.3) }}>
            <span
              style={{
                padding: `${small * 0.65}px ${small * 1.2}px`,
                borderRadius: small * 0.35,
                fontWeight: 700,
                fontSize: small * 0.95,
                color: dark ? p.background : '#FFFFFF',
                background: dark ? p.accent : p.textColor,
                boxShadow: `${small * 0.25}px ${small * 0.25}px 0 ${dark ? p.pop : p.accent}`,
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
