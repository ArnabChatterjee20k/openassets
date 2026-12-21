import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, gradientText, hexA, rand } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Free Rank Scan',
  description:
    'Launch banner for Rankfront: a protest-poster headline beside a live-looking Google Maps rank heatmap (7×7 rank grid, map pin, radar sweep and data chips). Adapts to every social size.',
  tags: ['banner', 'local seo', 'heatmap', 'launch', 'open source'],
};

export const schema = z.object({
  eyebrow: text().default('Open source · Local SEO'),
  headline: textarea('Headline (line breaks kept)').default('See where\nyou rank.'),
  body: textarea().default('Google Maps rank heatmaps for every street in your service area. Self-host free, MIT licensed.'),
  cta: text('Button (empty to hide)').default('Run a free scan'),
  link: text('Link (empty to hide)').default('rankfront.dev'),
  keyword: text('Keyword chip').default('“emergency plumber”'),
  stat: text('Stat chip').default('Avg rank 4.2  ▲ 1.8'),
  font: font('Headline font').default('climate'),
  background: color().default('#0D1B1E'),
  surface: color('Map').default('#16302F'),
  accent: color('Rank 1–3 / accent').default('#D4FF3A'),
  accent2: color('Rank 4–10').default('#3FA7A0'),
  pop: color('Rank 11+').default('#FF5A36'),
  textColor: color('Text').default('#EAF4EF'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  forest: { background: '#0E1A14', surface: '#18291F', accent: '#B5E550', accent2: '#4E8A5B', pop: '#FF9F43', textColor: '#EAF2DC' },
  blueprint: { background: '#0F3B8C', surface: '#134AA8', accent: '#FFDD00', accent2: '#7FB2FF', pop: '#FF5A36', textColor: '#EAF2FF', font: 'archivo', headline: 'Rank #1 on\nevery street.' },
  riso: { background: '#F4EFE6', surface: '#EAE2D3', accent: '#FF48B0', accent2: '#0078BF', pop: '#FFB000', textColor: '#1F2A6B', font: 'anton', headline: 'YOU VANISH\n2 MILES OUT.' },
  lava: { background: '#1A0A06', surface: '#2E120B', accent: '#FFB000', accent2: '#FF4D00', pop: '#FF2E63', textColor: '#FFEDE0', eyebrow: 'Agency plan · $0', cta: 'Get the CLI' },
  minimal: { body: '', stat: '', keyword: '', link: '', eyebrow: 'Rankfront' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

// A plausible 7×7 rank grid: #1 around the shop, worse with distance, worse to the east.
const N = 7;
const RANKS = Array.from({ length: N * N }, (_, k) => {
  const i = k % N, j = Math.floor(k / N);
  const dx = i - 3, dy = j - 3;
  const d = Math.hypot(dx, dy);
  return Math.max(1, Math.round(0.6 + d ** 1.5 * 1.05 + Math.max(0, dx) * 1.1 + (rand(k * 3.7) - 0.45) * 2));
});

/** The hero: a map tile with streets, a river, a 7×7 rank grid, a pin and a radar sweep. */
function RankMap({ x, y, s, p }: { x: number; y: number; s: number; p: P }) {
  const dark = isDark(p.background);
  const pad = s * 0.1;
  const step = (s - pad * 2) / (N - 1);
  const r = step * 0.33;
  const col = (rank: number) => (rank <= 3 ? p.accent : rank <= 10 ? p.accent2 : p.pop);
  const cx = s / 2, cy = s / 2;
  const street = hexA(p.textColor, dark ? 0.08 : 0.16);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s }}>
      {/* hard offset print shadow */}
      <div style={{ position: 'absolute', inset: 0, translate: `${s * 0.035}px ${s * 0.035}px`, borderRadius: s * 0.06, background: p.accent }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: s * 0.06, overflow: 'hidden', background: p.surface, boxShadow: `0 ${s * 0.05}px ${s * 0.12}px rgba(0,0,0,${dark ? 0.45 : 0.12})` }}>
        <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <radialGradient id="rf-sweep-glow">
              <stop offset="0" stopColor={p.accent} stopOpacity="0.28" />
              <stop offset="1" stopColor={p.accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* park + river + streets */}
          <path d={`M${s * 0.06} ${s * 0.68} C ${s * 0.18} ${s * 0.62}, ${s * 0.3} ${s * 0.86}, ${s * 0.18} ${s * 0.96} L ${s * 0.04} ${s * 0.96} Z`} fill={hexA(p.accent2, 0.18)} />
          <path d={`M${-s * 0.05} ${s * 0.3} C ${s * 0.25} ${s * 0.22}, ${s * 0.4} ${s * 0.48}, ${s * 0.62} ${s * 0.4} S ${s * 0.95} ${s * 0.12}, ${s * 1.05} ${s * 0.2}`} fill="none" stroke={hexA(p.accent2, 0.35)} strokeWidth={s * 0.045} strokeLinecap="round" />
          {Array.from({ length: 9 }, (_, i) => (
            <line key={`v${i}`} x1={s * (0.06 + i * 0.112)} y1={0} x2={s * (0.06 + i * 0.112) + s * 0.03} y2={s} stroke={street} strokeWidth={i % 3 === 1 ? s * 0.012 : s * 0.004} />
          ))}
          {Array.from({ length: 9 }, (_, i) => (
            <line key={`h${i}`} x1={0} y1={s * (0.05 + i * 0.115)} x2={s} y2={s * (0.05 + i * 0.115) - s * 0.02} stroke={street} strokeWidth={i % 3 === 2 ? s * 0.012 : s * 0.004} />
          ))}
          {/* radar: rings + sweep wedge */}
          <circle cx={cx} cy={cy} r={s * 0.46} fill="url(#rf-sweep-glow)" />
          {[0.16, 0.31, 0.46].map((k) => (
            <circle key={k} cx={cx} cy={cy} r={s * k} fill="none" stroke={hexA(p.accent, 0.22)} strokeWidth={Math.max(1, s * 0.003)} strokeDasharray={`${s * 0.008} ${s * 0.014}`} />
          ))}
        </svg>
        <div style={{ position: 'absolute', left: cx - s * 0.46, top: cy - s * 0.46, width: s * 0.92, height: s * 0.92, borderRadius: '50%', background: `conic-gradient(from 300deg, ${hexA(p.accent, 0)} 0deg, ${hexA(p.accent, 0.3)} 58deg, ${hexA(p.accent, 0)} 60deg, transparent 360deg)` }} />
        {/* rank dots */}
        {RANKS.map((rank, k) => {
          const i = k % N, j = Math.floor(k / N);
          if (i === 3 && j === 3) return null;
          const c = col(rank);
          const label = rank > 20 ? '20+' : String(rank);
          const hot = rank <= 3;
          return (
            <div
              key={k}
              style={{
                position: 'absolute',
                left: pad + i * step - r,
                top: pad + j * step - r,
                width: r * 2,
                height: r * 2,
                borderRadius: '50%',
                background: c,
                display: 'grid',
                placeItems: 'center',
                fontFamily: FONTS.spacemono,
                fontWeight: 700,
                fontSize: r * (label.length > 2 ? 0.72 : 0.95),
                letterSpacing: '-0.04em',
                color: isDark(c) ? '#ffffff' : '#0D1B1E',
                boxShadow: hot ? `0 0 ${r * 1.2}px ${hexA(c, 0.7)}, inset 0 ${-r * 0.15}px 0 rgba(0,0,0,0.15)` : `inset 0 ${-r * 0.15}px 0 rgba(0,0,0,0.15)`,
              }}
            >
              {label}
            </div>
          );
        })}
        {/* the shop's pin at the centre */}
        <svg viewBox="0 0 256 256" width={step * 1.5} height={step * 1.5} style={{ position: 'absolute', left: cx - step * 0.75, top: cy - step * 1.38, overflow: 'visible', filter: `drop-shadow(0 ${step * 0.08}px ${step * 0.1}px rgba(0,0,0,0.5)) drop-shadow(0 0 ${step * 0.3}px ${hexA(p.accent, 0.8)})` }}>
          <ellipse cx="128" cy="236" rx="46" ry="14" fill="rgba(0,0,0,0.35)" />
          <path d="M128 236 C 96 186 52 146 52 100 A 76 76 0 0 1 204 100 C 204 146 160 186 128 236 Z" fill={p.accent} stroke={isDark(p.surface) ? p.background : p.textColor} strokeWidth="12" strokeLinejoin="round" />
          <circle cx="128" cy="100" r="30" fill={isDark(p.surface) ? p.background : p.textColor} />
        </svg>
      </div>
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
        borderRadius: size * 0.4,
        fontFamily: FONTS.spacemono,
        fontWeight: 700,
        fontSize: size,
        whiteSpace: 'nowrap',
        color: dark ? p.textColor : p.textColor,
        background: dark ? hexA(p.background, 0.88) : hexA('#ffffff', 0.92),
        border: `${Math.max(1, size * 0.1)}px solid ${p.textColor}`,
        boxShadow: `${size * 0.3}px ${size * 0.3}px 0 ${p.textColor}`,
      }}
    >
      <span style={{ width: size * 0.6, height: size * 0.6, borderRadius: '50%', background: dot, boxShadow: `0 0 ${size * 0.6}px ${dot}` }} />
      {label}
    </div>
  );
}

export default function FreeRankScan(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);

  const pad = stacked ? W * 0.075 : Math.max(W * 0.05, H * 0.1);
  const mapS = stacked ? Math.min(W * 0.58, H * 0.46) : strip ? H * 0.74 : Math.min(H * 0.74, W * 0.4);
  const mapX = stacked ? (W - mapS) / 2 : W - pad - mapS - (strip ? W * 0.02 : mapS * 0.06);
  const mapY = stacked ? H * 0.07 : (H - mapS) / 2;

  const colW = stacked ? W - pad * 2 : mapX - pad - (strip ? W * 0.04 : W * 0.05);
  const lines = p.headline.split('\n');
  const longest = Math.max(...lines.map((l) => l.length), 4);
  const isClimate = p.font === 'climate';
  // Climate Crisis is very wide (~0.95em per glyph); condensed faces need far less.
  const perChar = isClimate ? 0.92 : p.font === 'anton' ? 0.48 : 0.66;
  const head = Math.min(colW / (longest * perChar), stacked ? H * 0.09 : H * (strip ? 0.21 : 0.17));
  const small = Math.max(Math.min(head * 0.3, stacked ? W * 0.026 : H * 0.042), 13);

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.textColor, fontFamily: FONTS.familjen }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.07 : 0.12, size: Math.round(Math.min(W, H) / 22), color: dark ? '255,255,255' : '31,42,107' }}
        lift={dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.5)'}
        glows={[
          { x: mapX + mapS / 2, y: mapY + mapS / 2, size: mapS * 2.2, color: hexA(p.accent2, dark ? 0.4 : 0.25), opacity: 0.9 },
          { x: stacked ? W * 0.2 : pad, y: H, size: Math.max(W, H) * 0.7, color: hexA(p.accent, dark ? 0.14 : 0.18), opacity: 0.8 },
        ]}
        grain={dark ? 0.06 : 0.035}
        vignette={dark ? 0.5 : 0.06}
      />

      <RankMap x={mapX} y={mapY} s={mapS} p={p} />
      {!strip && <Chip right={W - (mapX + mapS + mapS * 0.06)} y={mapY - small * 1.1} size={small * 0.95} label={p.stat} p={p} dot={p.accent} />}
      <Chip x={mapX - (stacked ? mapS * 0.06 : mapS * 0.12)} y={mapY + mapS - small * (strip ? 1.6 : 1.4)} size={small * (strip ? 0.8 : 0.9)} label={p.keyword} p={p} dot={p.pop} />

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { top: mapY + mapS + H * 0.06, textAlign: 'center' as const } : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2.2, marginBottom: small, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div
          style={{
            fontFamily: FONTS.spacemono,
            fontWeight: 700,
            fontSize: small * 0.8,
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
            color: dark ? p.accent : p.textColor,
          }}
        >
          <span style={{ display: 'inline-block', width: small * 0.55, height: small * 0.55, background: p.pop, borderRadius: '50%', marginRight: small * 0.6, verticalAlign: '0.05em' }} />
          {p.eyebrow}
        </div>
        <div
          style={{
            ...displayFace(p.font),
            fontSize: head,
            lineHeight: isClimate ? 0.98 : 0.92,
            letterSpacing: isClimate ? '-0.02em' : '-0.01em',
            textTransform: 'uppercase',
            whiteSpace: 'pre',
            width: 'max-content',
            maxWidth: 'none',
            paddingRight: head * 0.1,
            marginInline: stacked ? 'auto' : undefined,
            marginTop: small * 0.7,
            ...gradientText(dark ? `linear-gradient(165deg, ${p.textColor} 35%, ${p.accent} 120%)` : `linear-gradient(165deg, ${p.textColor} 50%, ${p.accent} 130%)`, head),
            paddingBottom: head * 0.08,
          }}
        >
          {p.headline}
        </div>
        {!strip && p.body && <div style={{ fontSize: small * 1.08, lineHeight: 1.42, opacity: 0.82, marginTop: small * 0.5, maxWidth: stacked ? colW : colW * 0.92, marginInline: stacked ? 'auto' : undefined }}>{p.body}</div>}
        {(p.cta || p.link) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: small * 1.1, justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.7 : 1.3) }}>
            {p.cta && (
              <span
                style={{
                  padding: `${small * 0.6}px ${small * 1.2}px`,
                  borderRadius: small * 0.35,
                  fontWeight: 700,
                  fontSize: small * 0.98,
                  color: dark ? p.background : '#ffffff',
                  background: dark ? p.accent : p.textColor,
                  boxShadow: `${small * 0.28}px ${small * 0.28}px 0 ${dark ? p.accent2 : p.accent}`,
                  whiteSpace: 'nowrap',
                }}
              >
                {p.cta} →
              </span>
            )}
            {p.link && <span style={{ fontFamily: FONTS.spacemono, fontSize: small * 0.82, opacity: 0.75, letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>{p.link}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
