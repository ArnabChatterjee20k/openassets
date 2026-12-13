import { z } from 'zod';
import { color, font, image, num, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Replay Launch',
  description:
    'Launch banner for Backspin Replay 2026: magazine-style headline beside a record sliding out of its sleeve, its grooves labelled with every year you have listened.',
  tags: ['hero', 'social', 'music', 'year in review', 'launch'],
};

export const schema = z.object({
  eyebrow: text().default('Backspin Replay · Out now'),
  headline: text('Headline').default('Your 2026,'),
  headline2: text('Headline, italic line').default('on the record.'),
  body: textarea().default('Top artists, top songs and every minute, for this year and every year before it.'),
  cta: text('Button (empty to hide)').default('See your Replay'),
  url: text('URL (empty to hide)').default('backspin.fm/replay'),
  chip1: text('Chip 1').default('48,210 minutes'),
  chip2: text('Chip 2').default('#1 · Marisol Vega'),
  sleeveText: text('Sleeve numeral').default('’26'),
  yearFrom: num(2000, 2026, 1, 'First year').default(2019),
  yearTo: num(2001, 2030, 1, 'This year').default(2026),
  font: font('Headline font').default('dmserif'),
  background: color().default('#F1E4D3'),
  surface: color('Paper / sun').default('#E5CDB2'),
  ink: color('Text').default('#3B1F14'),
  accent: color('This year').default('#C8553D'),
  accent2: color('Past years / sleeve').default('#4F6D58'),
  pop: color('Label').default('#F2A541'),
  vinyl: color('Record').default('#2A1710'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'mid-century': { background: '#F4E9D8', surface: '#E6D3B3', ink: '#2E2A24', accent: '#D96C3D', accent2: '#2C7873', pop: '#E9B44C', font: 'fraunces' },
  riso: { background: '#F4EFE6', surface: '#EAE2D3', ink: '#1F2A6B', accent: '#FF48B0', accent2: '#0078BF', pop: '#FFE800', vinyl: '#1F2A6B', font: 'gloock' },
  dusk: {
    background: '#2B1B2E',
    surface: '#45293F',
    ink: '#FFE9D6',
    accent: '#FF8E5E',
    accent2: '#E5487A',
    pop: '#FFD27F',
    vinyl: '#120A14',
    headline: 'Ten years,',
    headline2: 'one long playlist.',
    yearFrom: 2017,
  },
  minimal: { chip1: '', chip2: '', url: '', eyebrow: 'Replay 2026', body: 'Your year in music is ready.' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
};

/** The record: year rings (outer = this year), labels, sheen and the centre label. */
function Record({ cx, cy, R, p }: { cx: number; cy: number; R: number; p: P }) {
  const from = Math.min(p.yearFrom, p.yearTo - 1);
  const years = Array.from({ length: Math.min(10, p.yearTo - from + 1) }, (_, i) => p.yearTo - i); // newest first
  const n = years.length;
  const rOf = (i: number) => R * (0.9 - (i / Math.max(1, n - 1)) * 0.46);
  const gap = (R * 0.46) / Math.max(1, n - 1);
  const labelSize = Math.min(R * 0.06, gap * 0.95);
  const showLabels = labelSize >= 7;
  const paper = '#FFF3E4';
  return (
    <svg style={{ position: 'absolute', left: cx - R, top: cy - R, overflow: 'visible' }} width={R * 2} height={R * 2} viewBox={`${-R} ${-R} ${R * 2} ${R * 2}`}>
      <defs>
        <radialGradient id="rl-shade">
          <stop offset="0.6" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.35" />
        </radialGradient>
      </defs>
      <circle r={R} fill={p.vinyl} />
      {/* fine grooves */}
      {Array.from({ length: 26 }, (_, i) => (
        <circle key={i} r={R * (0.36 + i * 0.022)} fill="none" stroke={paper} strokeOpacity={0.05} strokeWidth={Math.max(0.6, R * 0.004)} />
      ))}
      {/* year rings */}
      {years.map((y, i) => (
        <circle
          key={y}
          r={rOf(i)}
          fill="none"
          stroke={i === 0 ? p.accent : p.accent2}
          strokeWidth={i === 0 ? R * 0.045 : Math.max(1, R * 0.012)}
          strokeOpacity={i === 0 ? 1 : 0.95 - (i / n) * 0.5}
        />
      ))}
      {showLabels &&
        years.map((y, i) => {
          // A vertical "ruler" of years up the top radius (clear of the sleeve).
          const a = -Math.PI / 2;
          const r = rOf(i);
          return (
            <text
              key={y}
              x={Math.cos(a) * r}
              y={Math.sin(a) * r}
              dy={labelSize * 0.35}
              textAnchor="middle"
              fontFamily={FONTS.mono}
              fontSize={labelSize}
              fontWeight={700}
              fill={i === 0 ? p.vinyl : paper}
              stroke={i === 0 ? 'none' : p.vinyl}
              strokeWidth={labelSize * 0.5}
              paintOrder="stroke"
              opacity={i === 0 ? 1 : 0.9}
            >
              {i === 0 ? '' : y}
            </text>
          );
        })}
      {/* this year's tag sits on its ring as a little flag */}
      {showLabels && (
        <g transform={`translate(0 ${-rOf(0)})`}>
          <rect x={-labelSize * 1.7} y={-labelSize * 0.8} width={labelSize * 3.4} height={labelSize * 1.6} rx={labelSize * 0.8} fill={p.accent} />
          <text textAnchor="middle" dy={labelSize * 0.36} fontFamily={FONTS.mono} fontWeight={700} fontSize={labelSize} fill={paper}>
            {p.yearTo}
          </text>
        </g>
      )}
      {/* sheen: two soft light wedges */}
      <path d={`M0 0 L${-R * 0.8} ${-R * 0.6} A${R} ${R} 0 0 1 ${-R * 0.35} ${-R * 0.94} Z`} fill={paper} opacity={0.08} />
      <path d={`M0 0 L${R * 0.8} ${R * 0.6} A${R} ${R} 0 0 1 ${R * 0.35} ${R * 0.94} Z`} fill={paper} opacity={0.05} />
      <circle r={R} fill="url(#rl-shade)" />
      {/* centre label */}
      <circle r={R * 0.3} fill={p.pop} />
      <circle r={R * 0.3} fill="none" stroke={p.vinyl} strokeOpacity={0.25} strokeWidth={R * 0.01} />
      <text y={-R * 0.02} textAnchor="middle" style={{ ...displayFace('dmserif', { italic: true }) }} fontSize={R * 0.16} fill={p.vinyl}>
        {p.yearTo}
      </text>
      <text y={R * 0.11} textAnchor="middle" fontFamily={FONTS.mono} fontSize={R * 0.045} letterSpacing={R * 0.012} fill={p.vinyl} opacity={0.8}>
        BACKSPIN · REPLAY
      </text>
      <circle r={R * 0.025} fill={p.vinyl} />
    </svg>
  );
}

/** The sleeve: a flat Blue Note-ish colour field with a huge italic numeral. */
function Sleeve({ cx, cy, S, p }: { cx: number; cy: number; S: number; p: P }) {
  const paper = '#FFF3E4';
  return (
    <div
      style={{
        position: 'absolute',
        left: cx - S / 2,
        top: cy - S / 2,
        width: S,
        height: S,
        background: p.accent2,
        overflow: 'hidden',
        boxShadow: `${S * 0.025}px ${S * 0.03}px 0 ${hexA(p.ink, 0.85)}, 0 ${S * 0.06}px ${S * 0.12}px ${hexA('#000000', 0.18)}`,
      }}
    >
      {/* stripe band */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: S * 0.08, height: S * 0.035, background: p.accent }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: S * 0.135, height: S * 0.012, background: p.pop }} />
      {/* sun */}
      <div style={{ position: 'absolute', right: -S * 0.18, bottom: -S * 0.18, width: S * 0.7, height: S * 0.7, borderRadius: '50%', background: p.accent, opacity: 0.9 }} />
      <div
        style={{
          position: 'absolute',
          left: S * 0.06,
          bottom: -S * 0.1,
          ...displayFace('dmserif', { italic: true }),
          fontSize: S * 0.72,
          lineHeight: 1,
          letterSpacing: '-0.05em',
          color: paper,
          mixBlendMode: 'normal',
        }}
      >
        {p.sleeveText}
      </div>
      <div style={{ position: 'absolute', left: S * 0.07, top: S * 0.2, fontFamily: FONTS.mono, fontWeight: 700, fontSize: Math.max(8, S * 0.045), letterSpacing: '0.24em', color: paper, lineHeight: 1.5 }}>
        REPLAY
        <br />
        <span style={{ opacity: 0.75 }}>VOL. {p.yearTo - p.yearFrom + 1}</span>
      </div>
      {/* paper grain on the sleeve edge */}
      <div style={{ position: 'absolute', inset: 0, boxShadow: `inset 0 0 ${S * 0.08}px ${hexA('#000000', 0.18)}` }} />
    </div>
  );
}

function Chip({ x, right, y, size, label, p }: { x?: number; right?: number; y: number; size: number; label: string; p: P }) {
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
        gap: size * 0.55,
        padding: `${size * 0.6}px ${size * 1}px`,
        borderRadius: 999,
        fontFamily: FONTS.mono,
        fontWeight: 700,
        fontSize: size,
        whiteSpace: 'nowrap',
        color: p.ink,
        background: dark ? p.surface : '#FFF6EA',
        border: `${Math.max(1, size * 0.1)}px solid ${p.ink}`,
        boxShadow: `${size * 0.22}px ${size * 0.25}px 0 ${p.ink}`,
      }}
    >
      <span style={{ width: size * 0.6, height: size * 0.6, borderRadius: '50%', background: p.accent }} />
      {label}
    </div>
  );
}

export default function ReplayLaunch(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);

  const pad = stacked ? W * 0.08 : Math.max(W * 0.05, H * 0.1);
  const colW = stacked ? W - pad * 2 : W * (strip ? 0.5 : 0.47);
  const head = Math.min(stacked ? W * 0.1 : H * (strip ? 0.17 : 0.125), colW * (stacked ? 0.115 : 0.14));
  const small = Math.max(head * 0.27, 12);

  // Hero: record centre (rx, cy), radius R; the sleeve sits to its left, record slides out to the right.
  const heroW = stacked ? W - pad * 2 : W - pad * 2 - colW - W * 0.02;
  const R = stacked ? Math.min(W * 0.18, H * 0.18) : Math.min(H * (strip ? 0.4 : 0.34), heroW / 3.75);
  const S = R * 2.04;
  const rx = stacked ? W / 2 + R * 0.86 : W - pad - R * (strip ? 1.02 : 1.08);
  const cy = stacked ? H * 0.28 : H * (strip ? 0.5 : 0.48);
  // The record slides most of the way out so its year rings show.
  const sx = rx - R * 1.72;
  const chipSize = Math.max(small * 0.88, 11);

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.ink, fontFamily: FONTS.bricolage }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.06 : 0.1, size: Math.round(Math.max(18, H / 26)), color: dark ? '255,255,255' : '59,31,20' }}
        lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,250,240,0.7)'}
        glows={[]}
        grain={dark ? 0.06 : 0.045}
        vignette={dark ? 0.45 : 0.1}
      >
        {/* flat colour fields: a big sun behind the hero and a ground band */}
        <div style={{ position: 'absolute', left: rx - R * 1.9, top: cy - R * 1.9, width: R * 3.8, height: R * 3.8, borderRadius: '50%', background: p.surface, opacity: dark ? 0.9 : 1 }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: H * (stacked ? 0.035 : 0.05), background: p.accent }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: H * (stacked ? 0.035 : 0.05), height: H * 0.012, background: p.pop }} />
      </Backdrop>

      {/* hero */}
      <Record cx={rx} cy={cy} R={R} p={p} />
      <Sleeve cx={sx} cy={cy} S={S} p={p} />
      {!strip && <Chip right={W - (rx + R * 1.02)} y={cy - R * 1.22} size={chipSize} label={p.chip1} p={p} />}
      {strip ? (
        <Chip right={W - (sx - S / 2 - R * 0.15)} y={cy - chipSize * 1.1} size={chipSize} label={p.chip1} p={p} />
      ) : (
        <Chip x={sx - S * (stacked ? 0.42 : 0.5)} y={cy + S * 0.42} size={chipSize} label={p.chip2} p={p} />
      )}

      {/* copy */}
      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked
            ? { top: H * 0.535, textAlign: 'center' as const }
            : { top: 0, bottom: H * 0.05, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2.2, marginBottom: small, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div
          style={{
            fontFamily: FONTS.mono,
            fontWeight: 700,
            fontSize: small * 0.78,
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
            color: dark ? p.accent : p.ink,
            display: 'flex',
            alignItems: 'center',
            justifyContent: stacked ? 'center' : 'flex-start',
            gap: small * 0.6,
          }}
        >
          <span style={{ width: small * 1.8, height: Math.max(2, small * 0.14), background: p.accent }} />
          {p.eyebrow}
        </div>
        <div style={{ ...displayFace(p.font, { italic: false }), fontSize: head, lineHeight: 0.98, letterSpacing: '-0.03em', marginTop: small * 0.7, color: p.ink }}>
          {p.headline}
          <br />
          <span style={{ ...displayFace(p.font, { italic: true }), color: p.accent }}>{p.headline2}</span>
        </div>
        {!strip && p.body && (
          <div style={{ fontSize: small * 1.05, lineHeight: 1.42, opacity: 0.85, marginTop: small * 0.75, maxWidth: stacked ? colW : colW * 0.9, marginInline: stacked ? 'auto' : undefined }}>
            {p.body}
          </div>
        )}
        {(p.cta || p.url) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: small, justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.7 : 1.3) }}>
            {p.cta && (
              <span
                style={{
                  padding: `${small * 0.62}px ${small * 1.25}px`,
                  borderRadius: 999,
                  fontWeight: 800,
                  fontSize: small * 0.95,
                  color: dark ? p.background : '#FFF3E4',
                  background: dark ? p.accent : p.ink,
                  boxShadow: `${small * 0.2}px ${small * 0.24}px 0 ${p.accent}`,
                  whiteSpace: 'nowrap',
                }}
              >
                {p.cta} →
              </span>
            )}
            {p.url && !strip && <span style={{ fontFamily: FONTS.mono, fontSize: small * 0.78, opacity: 0.75, whiteSpace: 'nowrap' }}>{p.url}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
