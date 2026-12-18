import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, gradientText, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Notarise Online',
  description:
    'Launch banner for Sigil: a bold HUD headline beside a document locked in corner brackets, mid-scan, with a signature, a guilloché seal and live verification chips.',
  tags: ['hero', 'social', 'notary', 'legal', 'launch'],
};

export const schema = z.object({
  eyebrow: text().default('sigil · online notary'),
  headline: text().default('Notarised in 15 min.'),
  body: textarea().default('Verify your ID, meet a licensed notary on video and get a sealed, apostille-ready PDF. No office, no queue.'),
  cta: text('Button (empty to hide)').default('Start for €29'),
  chip1: text('Chip 1').default('ID verified · 00:42'),
  chip2: text('Chip 2').default('Apostille · 120+ countries'),
  docTitle: text('Document title').default('Power of Attorney'),
  signer: text('Signer name').default('Lena Okafor'),
  font: font('Headline font').default('chakra'),
  background: color().default('#0D1B1E'),
  surface: color('Panels').default('#16302F'),
  accent: color().default('#D4FF3A'),
  accent2: color('HUD lines').default('#3FA7A0'),
  pop: color('Live dot').default('#FF5A36'),
  textColor: color('Text').default('#EAF4EF'),
  paper: color('Document paper').default('#EAF4EF'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  blueprint: { background: '#0F3B8C', surface: '#134AA8', accent: '#FFDD00', accent2: '#7FB2FF', textColor: '#EAF2FF', pop: '#FF5A36' },
  'ink-gold': { font: 'bodoni', headline: 'Signed, sealed, done.', background: '#0D0D0F', surface: '#1C1C20', accent: '#C9A45C', accent2: '#6E6A62', textColor: '#F3EDE2', paper: '#F3EDE2', pop: '#E8D9B5' },
  swiss: { background: '#F5F5F0', surface: '#E6E6E1', accent: '#E3000F', accent2: '#8C8C88', textColor: '#0A0A0A', paper: '#FFFFFF', headline: 'Apostille, online.' },
  minimal: { chip1: '', chip2: '', body: '', eyebrow: 'sigil' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** Guilloché rosette seal: rotated ellipses + a ring of type, the "security printing" motif. */
function Seal({ cx, cy, r, p, id }: { cx: number; cy: number; r: number; p: P; id: string }) {
  const ink = p.accent2;
  return (
    <svg style={{ position: 'absolute', left: cx - r, top: cy - r, width: r * 2, height: r * 2, overflow: 'visible' }} viewBox="-100 -100 200 200">
      <defs>
        <path id={`${id}-ring`} d="M0,-80 A80,80 0 1 1 -0.01,-80" />
      </defs>
      <circle r="98" fill={p.paper} stroke={ink} strokeWidth="2" />
      <circle r="90" fill="none" stroke={ink} strokeWidth="0.8" />
      <text fontFamily={FONTS.majormono} fontSize="11.5" letterSpacing="3.2" fill={ink}>
        <textPath href={`#${id}-ring`}>sigil · notarised · sigil · notarised ·</textPath>
      </text>
      <g fill="none" stroke={ink} strokeWidth="0.7" opacity="0.9">
        {Array.from({ length: 18 }, (_, i) => (
          <ellipse key={i} rx="64" ry="22" transform={`rotate(${i * 10})`} />
        ))}
        {Array.from({ length: 12 }, (_, i) => (
          <ellipse key={`b${i}`} rx="40" ry="16" transform={`rotate(${i * 15 + 7})`} />
        ))}
      </g>
      <circle r="27" fill={p.accent} stroke={p.background} strokeWidth="2" />
      <path d="M-12,1 L-3,10 L13,-9" fill="none" stroke={p.background} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** The hero: a document in HUD lock-on brackets, mid-scan, signed and sealed. */
function Document({ x, y, h, p, compact }: { x: number; y: number; h: number; p: P; compact: boolean }) {
  const w = h * 0.74;
  const u = h / 100; // document unit
  const docInk = isDark(p.paper) ? p.textColor : '#16302F';
  const line = (top: number, width: number, o = 0.28) => (
    <div style={{ position: 'absolute', left: 9 * u, top: top * u, width: width * u, height: 1.6 * u, borderRadius: u, background: hexA(docInk, o) }} />
  );
  const bracket = (sx: number, sy: number) => {
    const len = 9 * u;
    const t = Math.max(2, 0.9 * u);
    const off = 4.5 * u;
    return (
      <div
        key={`${sx}${sy}`}
        style={{
          position: 'absolute',
          width: len,
          height: len,
          left: sx < 0 ? -off : undefined,
          right: sx > 0 ? -off : undefined,
          top: sy < 0 ? -off : undefined,
          bottom: sy > 0 ? -off : undefined,
          borderLeft: sx < 0 ? `${t}px solid ${p.accent}` : undefined,
          borderRight: sx > 0 ? `${t}px solid ${p.accent}` : undefined,
          borderTop: sy < 0 ? `${t}px solid ${p.accent}` : undefined,
          borderBottom: sy > 0 ? `${t}px solid ${p.accent}` : undefined,
          filter: `drop-shadow(0 0 ${u * 1.2}px ${hexA(p.accent, 0.7)})`,
        }}
      />
    );
  };
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, rotate: '-4deg' }}>
      {/* paper */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 1.6 * u,
          background: `linear-gradient(165deg, ${p.paper} 0%, ${p.paper} 60%, ${hexA(p.accent2, 0.18)} 140%)`,
          boxShadow: `0 ${4 * u}px ${10 * u}px rgba(0,0,0,0.45), 0 0 0 1px ${hexA('#ffffff', 0.2)} inset`,
          overflow: 'hidden',
        }}
      >
        <div style={{ position: 'absolute', left: 9 * u, top: 8 * u, fontFamily: FONTS.majormono, fontSize: 2.6 * u, letterSpacing: '0.2em', color: hexA(docInk, 0.6) }}>
          doc · 7f3a-92c1
        </div>
        <div style={{ position: 'absolute', left: 9 * u, top: 13 * u, width: w - 18 * u, ...displayFace('chakra'), fontSize: (p.docTitle.length > 16 ? 4.4 : 5.6) * u, lineHeight: 1, textTransform: 'uppercase', color: docInk, whiteSpace: 'nowrap', overflow: 'hidden' }}>
          {p.docTitle}
        </div>
        {line(25, 54)}
        {line(30, 48)}
        {line(35, 52)}
        {line(40, 34)}
        {!compact && (
          <>
            {line(48, 50, 0.2)}
            {line(53, 44, 0.2)}
          </>
        )}
        {/* signature */}
        <svg viewBox="0 0 100 40" style={{ position: 'absolute', left: 8 * u, top: 60 * u, width: 40 * u, height: 16 * u, overflow: 'visible' }}>
          <path
            d="M4 30 C 8 12, 14 4, 18 8 S 12 34, 8 36 C 16 26, 24 14, 30 16 S 26 30, 32 28 S 40 14, 46 18 S 44 30, 52 26 S 62 12, 66 20 S 70 30, 78 24 S 92 18, 98 20"
            fill="none"
            stroke={docInk}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div style={{ position: 'absolute', left: 9 * u, top: 77 * u, width: 40 * u, height: 0.8 * u, background: p.accent2 }} />
        <div style={{ position: 'absolute', left: 9 * u, top: 79.5 * u, fontFamily: FONTS.majormono, fontSize: 2.4 * u, letterSpacing: '0.12em', color: hexA(docInk, 0.7), whiteSpace: 'nowrap' }}>
          {p.signer.toLowerCase()}
        </div>
        {/* scan beam */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 36 * u, height: 14 * u, background: `linear-gradient(180deg, transparent, ${hexA(p.accent, 0.28)} 85%, ${hexA(p.accent, 0.9)} 100%)` }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 50 * u, height: Math.max(1.5, 0.4 * u), background: p.accent, boxShadow: `0 0 ${2 * u}px ${p.accent}` }} />
      </div>
      <Seal cx={w * 0.76} cy={h * 0.8} r={15 * u} p={p} id="nb-seal" />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => bracket(sx, sy))}
    </div>
  );
}

function Chip({ x, right, y, size, label, p, dot }: { x?: number; right?: number; y: number; size: number; label: string; p: P; dot: string }) {
  if (!label) return null;
  const dark = isDark(p.background);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        right,
        top: y,
        display: 'flex',
        alignItems: 'center',
        gap: size * 0.6,
        padding: `${size * 0.6}px ${size * 1}px`,
        clipPath: `polygon(${size * 0.6}px 0, 100% 0, 100% calc(100% - ${size * 0.6}px), calc(100% - ${size * 0.6}px) 100%, 0 100%, 0 ${size * 0.6}px)`,
        fontFamily: FONTS.majormono,
        fontSize: size,
        letterSpacing: '0.06em',
        whiteSpace: 'nowrap',
        color: p.textColor,
        background: dark ? hexA(p.surface, 0.92) : hexA('#ffffff', 0.85),
        borderLeft: `${Math.max(2, size * 0.18)}px solid ${p.accent2}`,
        boxShadow: `0 ${size}px ${size * 3}px rgba(0,0,0,${dark ? 0.35 : 0.1})`,
      }}
    >
      <span style={{ width: size * 0.55, height: size * 0.55, borderRadius: '50%', background: dot, boxShadow: `0 0 ${size * 0.8}px ${dot}` }} />
      {label.toLowerCase()}
    </div>
  );
}

export default function NotariseOnline(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);

  const pad = stacked ? W * 0.08 : Math.max(W * 0.055, H * 0.1);
  const colW = stacked ? W - pad * 2 : W * (strip ? 0.56 : 0.5);
  const len = p.headline.length;
  const fit = len > 22 ? 0.8 : len > 16 ? 0.9 : 1;
  const head = Math.min(stacked ? W * 0.094 : H * (strip ? 0.2 : 0.13), colW * 0.15) * fit;
  const small = Math.max(head * (strip ? 0.34 : 0.28), 13);

  const docH = stacked ? H * 0.44 : H * (strip ? 0.78 : 0.7);
  const docX = stacked ? W / 2 : W - pad - docH * 0.48 - (strip ? W * 0.04 : W * 0.02);
  const docY = stacked ? H * 0.29 : H / 2;
  const docW = docH * 0.74;

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.textColor, fontFamily: FONTS.sora }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.08 : 0.12, size: Math.round(Math.min(W, H) / 22), color: dark ? '234,244,239' : '10,10,10' }}
        lift={dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.6)'}
        glows={[
          { x: docX, y: docY, size: docH * 1.9, color: hexA(p.accent2, dark ? 0.45 : 0.25), opacity: 0.9 },
          { x: docX + docW * 0.3, y: docY + docH * 0.35, size: docH * 0.9, color: hexA(p.accent, dark ? 0.25 : 0.15), opacity: 0.9 },
          { x: stacked ? W * 0.1 : W * 0.05, y: H, size: Math.max(W, H) * 0.7, color: hexA(p.accent2, 0.18), opacity: 0.7 },
        ]}
        grain={dark ? 0.06 : 0.035}
        vignette={dark ? 0.55 : 0.08}
      />

      {/* faint HUD crosshair through the document centre */}
      <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
        <line x1={docX} y1={0} x2={docX} y2={H} stroke={hexA(p.accent2, 0.25)} strokeDasharray="2 8" />
        <line x1={stacked ? 0 : docX - docW} y1={docY} x2={W} y2={docY} stroke={hexA(p.accent2, 0.25)} strokeDasharray="2 8" />
        <circle cx={docX} cy={docY} r={docH * 0.68} fill="none" stroke={hexA(p.accent2, 0.22)} strokeWidth={1} />
      </svg>

      <Document x={docX} y={docY} h={docH} p={p} compact={strip} />

      {!strip && (
        <Chip
          {...(stacked ? { x: docX + docW * 0.42 } : { right: W - (docX + docW * 0.66) })}
          y={stacked ? docY - docH * 0.18 : docY - docH * 0.5 - small * 2.1}
          size={small * 0.85}
          label={p.chip1}
          p={p}
          dot={p.accent}
        />
      )}
      <Chip
        label={strip ? '' : p.chip2}
        x={docX - docW * 0.64}
        y={docY - docH * (strip ? 0.06 : 0.04)}
        size={small * 0.85}
        p={p}
        dot={p.pop}
      />

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { top: H * 0.585, textAlign: 'center' as const } : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2.2, marginBottom: small, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: stacked ? 'center' : 'flex-start',
            gap: small * 0.6,
            fontFamily: FONTS.majormono,
            fontSize: small * 0.85,
            letterSpacing: '0.24em',
            color: dark ? p.accent : p.textColor,
          }}
        >
          <span style={{ width: small * 0.5, height: small * 0.5, borderRadius: '50%', background: p.pop, boxShadow: `0 0 ${small}px ${p.pop}` }} />
          {p.eyebrow}
        </div>
        <div
          style={{
            ...displayFace(p.font),
            fontSize: head,
            lineHeight: 0.94,
            letterSpacing: p.font === 'chakra' ? '-0.02em' : '-0.01em',
            textTransform: p.font === 'chakra' ? 'uppercase' : undefined,
            marginTop: small * 0.7,
            ...gradientText(`linear-gradient(160deg, ${p.textColor} 45%, ${dark ? p.accent : p.accent} 150%)`, head),
          }}
        >
          {/* keep the last two words together so the headline never ends on a widow */}
          {p.headline.replace(/ (\S+) (\S+)$/, ' $1\u00A0$2')}
        </div>
        {!strip && p.body && (
          <div style={{ fontSize: small * 1.05, lineHeight: 1.5, opacity: 0.8, marginTop: small * 0.2, maxWidth: colW * 0.92, marginInline: stacked ? 'auto' : undefined }}>{p.body}</div>
        )}
        {p.cta && (
          <div style={{ display: 'flex', justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.7 : 1.3) }}>
            <span
              style={{
                padding: `${small * 0.7}px ${small * 1.4}px`,
                clipPath: `polygon(${small * 0.7}px 0, 100% 0, 100% calc(100% - ${small * 0.7}px), calc(100% - ${small * 0.7}px) 100%, 0 100%, 0 ${small * 0.7}px)`,
                ...displayFace('chakra'),
                fontSize: small * 0.95,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                color: dark ? p.background : '#ffffff',
                background: p.accent,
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
