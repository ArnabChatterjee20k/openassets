import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, gradientText, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Docs Hero',
  description: 'Docs and release hero: a bold headline beside a glossy chrome terminal running the release command, with floating version and install chips.',
  tags: ['hero', 'docs', 'developer', 'cli', 'release', 'terminal'],
};

export const schema = z.object({
  eyebrow: text().default('Burnish 2.0 · Out Dec 15'),
  headline: text().default('Ship a release in one command.'),
  body: textarea().default('Lint, version, changelog, sign and publish to npm, PyPI and your registry. No YAML.'),
  cta: text('Button (empty to hide)').default('Read the docs'),
  install: text('Install command (empty to hide)').default('npm i -g burnish'),
  command: text('Terminal command').default('burnish release --minor'),
  output: textarea('Terminal output (one per line)').default('lint        0.8s\nversion     1.9.4 → 2.0.0\nchangelog   14 entries\nsigned      sigstore\npublished   npm · pypi · registry'),
  chip1: text('Chip 1').default('v2.0.0'),
  chip2: text('Chip 2').default('3× faster releases'),
  bigText: text('Background numeral').default('2.0'),
  font: font('Headline font').default('unbounded'),
  background: color().default('#DADDE3'),
  surface: color('Screen').default('#0E1120'),
  accent: color().default('#3D5AFE'),
  pop: color('Pop').default('#FF3DB4'),
  textColor: color('Text').default('#101219'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  blueprint: { background: '#0F3B8C', textColor: '#EAF2FF', accent: '#7FB2FF', pop: '#FFDD00', surface: '#071E4A' },
  acid: { font: 'archivo', background: '#0B0B0B', textColor: '#F0FFE0', accent: '#C6FF00', pop: '#FF00E5', surface: '#141414', headline: 'Releases, polished.' },
  brutal: { font: 'archivo', background: '#FFFDF2', textColor: '#000000', accent: '#5C8AFF', pop: '#FF5C8A', surface: '#111111' },
  lilac: { background: '#E9E3F5', textColor: '#231942', accent: '#5E4AE3', pop: '#2EC4B6', surface: '#1E1638', eyebrow: 'Now in public beta', chip1: 'v2.1 beta' },
  minimal: { chip1: '', chip2: '', body: '', install: '', bigText: '' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

const CHROME = 'linear-gradient(165deg, #FFFFFF 0%, #CDD2DB 30%, #F5F6F9 52%, #A7AEBB 78%, #E4E7EC 100%)';

/** Glossy chrome terminal window with a dark screen. Lines are cut to fit `rows`. */
function Terminal({ x, y, w, h, rows, p }: { x: number; y: number; w: number; h: number; rows: number; p: P }) {
  const bez = Math.max(6, w * 0.022);
  const bar = h * 0.11;
  const fs = Math.max(11, Math.min(w * 0.032, (h - bar - bez * 2) / (rows + 2.4) / 1.5));
  const lines = p.output.split('\n').filter(Boolean).slice(0, Math.max(0, rows - 1));
  const ink = p.textColor;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: w * 0.045,
        padding: bez,
        background: CHROME,
        boxShadow: `${w * 0.018}px ${w * 0.022}px 0 ${hexA(ink, isDark(p.background) ? 0.0 : 0.9)}, 0 ${w * 0.05}px ${w * 0.12}px ${hexA('#0B1030', 0.35)}, inset 0 2px 0 rgba(255,255,255,0.9), inset 0 -2px 0 rgba(0,0,0,0.15)`,
        boxSizing: 'border-box',
      }}
    >
      {/* title bar */}
      <div style={{ height: bar, display: 'flex', alignItems: 'center', gap: bar * 0.22, paddingLeft: bar * 0.25 }}>
        {[p.pop, '#9AA2B1', '#9AA2B1'].map((c, i) => (
          <span key={i} style={{ width: bar * 0.32, height: bar * 0.32, borderRadius: '50%', background: c, boxShadow: 'inset 0 -1px 2px rgba(0,0,0,0.3), inset 0 1px 1px rgba(255,255,255,0.6)' }} />
        ))}
        <span style={{ marginLeft: 'auto', marginRight: bar * 0.4, fontFamily: FONTS.spacemono, fontSize: bar * 0.32, color: '#4A5060', letterSpacing: '0.12em', textTransform: 'uppercase' }}>~/acme-sdk — zsh</span>
      </div>
      {/* screen */}
      <div
        style={{
          position: 'relative',
          height: h - bar - bez * 2,
          borderRadius: w * 0.028,
          overflow: 'hidden',
          background: `radial-gradient(ellipse 90% 70% at 30% 0%, ${hexA(p.accent, 0.22)} 0%, transparent 70%), ${p.surface}`,
          boxShadow: 'inset 0 3px 10px rgba(0,0,0,0.6)',
          padding: `${fs * 1.1}px ${fs * 1.3}px`,
          boxSizing: 'border-box',
          fontFamily: FONTS.spacemono,
          fontSize: fs,
          lineHeight: 1.55,
          color: '#C9D0E0',
          whiteSpace: 'pre',
        }}
      >
        {/* scanlines */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 3px)' }} />
        <div style={{ position: 'relative' }}>
          <div>
            <span style={{ color: p.pop }}>❯ </span>
            <span style={{ color: '#FFFFFF' }}>{p.command}</span>
          </div>
          {lines.map((l, i) => (
            <div key={i} style={{ opacity: 0.92 }}>
              <span style={{ color: p.accent === '#3D5AFE' ? '#7C93FF' : p.accent }}>✓ </span>
              {l}
            </div>
          ))}
          <div>
            <span style={{ color: p.pop }}>❯ </span>
            <span style={{ display: 'inline-block', width: fs * 0.62, height: fs * 1.1, verticalAlign: 'middle', background: p.accent === '#3D5AFE' ? '#5C78FF' : p.accent, boxShadow: `0 0 ${fs}px ${p.accent}` }} />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Chrome pill chip. Give `right` instead of `x` to anchor it by its right edge. */
function Chip({ x, right, y, size, label, dot, p }: { x?: number; right?: number; y: number; size: number; label: string; dot: string; p: P }) {
  if (!label) return null;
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
        padding: `${size * 0.6}px ${size * 1.05}px`,
        borderRadius: 999,
        fontFamily: FONTS.spacemono,
        fontWeight: 700,
        fontSize: size,
        whiteSpace: 'nowrap',
        color: '#101219',
        background: CHROME,
        border: `1px solid rgba(16,18,25,0.18)`,
        boxShadow: `0 ${size * 0.6}px ${size * 1.8}px rgba(11,16,48,0.25), inset 0 1px 0 #fff`,
      }}
    >
      <span style={{ width: size * 0.6, height: size * 0.6, borderRadius: '50%', background: dot, boxShadow: `0 0 ${size * 0.7}px ${dot}` }} />
      {label}
    </div>
  );
}

export default function DocsHero(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);

  const pad = stacked ? W * 0.08 : Math.max(W * 0.055, H * 0.1);
  const colW = stacked ? W - pad * 2 : W * (strip ? 0.5 : 0.46);
  const head = stacked ? Math.min(W * 0.08, H * 0.072) : Math.min(H * (strip ? 0.16 : 0.12), colW * 0.122);
  const small = Math.max(head * 0.3, 14);

  // Terminal geometry per layout; anchored to the right edge so it never overflows.
  const tw = stacked ? W * 0.8 : strip ? H * 1.6 : W * 0.4;
  const th = stacked ? H * 0.4 : strip ? H * 0.74 : tw * 0.68;
  const tx = stacked ? (W - tw) / 2 : W - pad - tw;
  const ty = stacked ? H * 0.07 : (H - th) / 2;
  const rows = strip ? 3 : 7;

  const big = th * 0.95;

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.textColor, fontFamily: FONTS.sora }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.08 : 0.16, size: Math.round(Math.min(W, H) / 22), color: dark ? '255,255,255' : '16,18,25' }}
        lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.75)'}
        glows={[
          { x: tx + tw * 0.5, y: ty + th * 0.5, size: Math.max(tw, th) * 1.8, color: hexA(p.accent, dark ? 0.4 : 0.3), opacity: 0.9 },
          { x: tx + tw, y: ty, size: Math.max(tw, th) * 0.9, color: hexA(p.pop, 0.28), opacity: 0.8 },
        ]}
        grain={0.04}
        vignette={dark ? 0.5 : 0.06}
      />
      {/* oversized outlined numeral rising from behind the terminal */}
      {p.bigText && !stacked && !strip && (
        <div
          style={{
            position: 'absolute',
            right: pad * 0.4,
            top: ty - big * 0.66,
            background: `linear-gradient(180deg, ${hexA(p.accent, 0.12)}, transparent 80%)`,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            ...displayFace(p.font),
            fontSize: big,
            lineHeight: 1,
            letterSpacing: '-0.05em',
            color: 'transparent',
            WebkitTextStroke: `${Math.max(1.5, big * 0.008)}px ${hexA(p.accent, dark ? 0.55 : 0.45)}`,
            whiteSpace: 'nowrap',
          }}
        >
          {p.bigText}
        </div>
      )}

      <Terminal x={tx} y={ty} w={tw} h={th} rows={rows} p={p} />
      {!strip && <Chip right={W - (tx + tw) - small * 0.6} y={ty - small * 1.2} size={small * 0.95} label={p.chip1} dot={p.pop} p={p} />}
      {!strip && <Chip x={tx - small * 1.6} y={ty + th - small * 1.4} size={small * 0.95} label={p.chip2} dot={p.accent} p={p} />}
      {strip && <Chip right={W - (tx + tw) - small * 0.4} y={ty - small * 0.6} size={small * 0.85} label={p.chip1} dot={p.pop} p={p} />}

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { top: ty + th + H * 0.06, textAlign: 'center' as const } : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2.2, marginBottom: small, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div style={{ display: stacked ? 'flex' : 'block', justifyContent: 'center' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: small * 0.5,
              padding: `${small * 0.4}px ${small * 0.85}px`,
              borderRadius: 999,
              background: dark ? hexA('#ffffff', 0.08) : hexA('#ffffff', 0.6),
              border: `1px solid ${hexA(p.textColor, 0.18)}`,
              color: p.textColor,
              fontFamily: FONTS.spacemono,
              fontSize: small * 0.8,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
            }}
          >
            <span style={{ width: small * 0.45, height: small * 0.45, borderRadius: '50%', background: p.pop, boxShadow: `0 0 ${small}px ${p.pop}` }} />
            {p.eyebrow}
          </span>
        </div>
        <div
          style={{
            ...displayFace(p.font),
            fontSize: head,
            lineHeight: 1.0,
            letterSpacing: '-0.04em',
            marginTop: small * 0.9,
            ...gradientText(`linear-gradient(165deg, ${p.textColor} 45%, ${p.accent} 110%)`, head),
          }}
        >
          {p.headline}
        </div>
        {!strip && p.body && <div style={{ fontSize: small * 1.05, lineHeight: 1.5, opacity: 0.82, marginTop: small * 0.3, maxWidth: colW * 0.92, marginInline: stacked ? 'auto' : undefined }}>{p.body}</div>}
        {(p.cta || p.install) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: small * 0.9, justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.7 : 1.3) }}>
            {p.cta && (
              <span
                style={{
                  padding: `${small * 0.65}px ${small * 1.3}px`,
                  borderRadius: 999,
                  fontWeight: 600,
                  fontSize: small * 0.95,
                  color: isDark(p.accent) ? '#F4F6FF' : '#101219',
                  background: `linear-gradient(180deg, ${p.accent}, ${hexA(p.accent, 0.82)})`,
                  boxShadow: `0 ${small * 0.4}px ${small * 1.6}px ${hexA(p.accent, 0.45)}, inset 0 1px 0 rgba(255,255,255,0.45)`,
                  whiteSpace: 'nowrap',
                }}
              >
                {p.cta} →
              </span>
            )}
            {p.install && !strip && (
              <span style={{ fontFamily: FONTS.spacemono, fontSize: small * 0.88, color: p.textColor, opacity: 0.85, whiteSpace: 'nowrap' }}>
                <span style={{ color: p.pop }}>$ </span>
                {p.install}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
