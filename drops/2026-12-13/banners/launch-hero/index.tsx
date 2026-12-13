import type { CSSProperties } from 'react';
import { z } from 'zod';
import { color, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Launch Hero',
  description: 'Public-beta launch banner for Farside: a pixel headline beside a glowing iPad showing your desktop, linked to a little CRT by a red beam, with glass stat chips.',
  tags: ['hero', 'launch', 'social', 'remote desktop', 'tablet'],
};

export const schema = z.object({
  eyebrow: text().default('Now in public beta'),
  headline: text().default('Your desktop. On the glass in your hand.'),
  body: textarea().default('Open farside.app on iPhone or iPad, scan the code, and your Mac or PC is right there. No App Store. No install.'),
  cta: text('Button (empty to hide)').default('Open farside.app'),
  chip1: text('Chip 1').default('Nothing to install'),
  chip2: text('Chip 2').default('38 ms · 60 fps'),
  terminal: text('Terminal line').default('farside pair --code 4F29'),
  background: color().default('#2A0A10'),
  surface: color().default('#3F1019'),
  accent: color().default('#E3173E'),
  glass: color('Device / glow').default('#F5C6AA'),
  cursor: color('Cursor').default('#F7B32B'),
  textColor: color('Text').default('#FFE8E0'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  blueprint: { background: '#0F3B8C', surface: '#134AA8', accent: '#FFFFFF', glass: '#7FB2FF', cursor: '#FFDD00', textColor: '#EAF2FF' },
  acid: { background: '#0B0B0B', surface: '#1A1A1A', accent: '#C6FF00', glass: '#F0FFE0', cursor: '#FF00E5', textColor: '#F0FFE0', headline: 'Remote desktop, zero installs.' },
  'ink-gold': { background: '#0D0D0F', surface: '#1C1C20', accent: '#C9A45C', glass: '#E8D9B5', cursor: '#C9A45C', textColor: '#F3EDE2', eyebrow: 'Farside 1.0', cta: 'Start free' },
  minimal: { chip1: '', chip2: '', cta: '', eyebrow: 'Farside' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** The hero: iPad (landscape) with a mirrored desktop, a CRT, and the link beam. `w` is the hero width; height is 0.74 w. */
function Hero({ x, y, w, p }: { x: number; y: number; w: number; p: P }) {
  const k = w / 100;
  const abs = (l: number, t: number, ww: number, hh: number, extra: CSSProperties = {}): CSSProperties => ({ position: 'absolute', left: l * k, top: t * k, width: ww * k, height: hh * k, ...extra });
  const ink = '#1A0508';
  const line = (wPct: number, c = hexA(p.textColor, 0.8)) => <div style={{ height: 1.1 * k, width: `${wPct}%`, background: c, borderRadius: k, marginTop: 1.6 * k }} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: w * 0.74 }}>
      {/* glow pool behind the devices */}
      <div style={abs(10, 0, 90, 74, { borderRadius: '50%', background: `radial-gradient(circle, ${hexA(p.glass, 0.28)} 0%, transparent 62%)` })} />

      {/* link beam: CRT → iPad */}
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={w} height={w * 0.74} viewBox="0 0 100 74">
        <defs>
          <filter id="lh-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.2" />
          </filter>
        </defs>
        <path d="M22 66 C 30 76, 40 74, 46 62" fill="none" stroke={p.accent} strokeWidth="2.6" filter="url(#lh-glow)" opacity="0.9" />
        <path d="M22 66 C 30 76, 40 74, 46 62" fill="none" stroke={p.accent} strokeWidth="1.1" strokeLinecap="round" />
        <path d="M22 66 C 30 76, 40 74, 46 62" fill="none" stroke={p.textColor} strokeWidth="0.6" strokeDasharray="0.8 3.2" strokeLinecap="round" />
      </svg>

      {/* iPad */}
      <div style={abs(30, 4, 70, 52, { borderRadius: 4.2 * k, background: `linear-gradient(150deg, ${p.glass}, ${hexA(p.glass, 0.75)})`, boxShadow: `0 ${3 * k}px ${8 * k}px rgba(0,0,0,0.5), inset 0 0 0 ${0.3 * k}px rgba(255,255,255,0.4)` })}>
        <div style={{ position: 'absolute', inset: 1.8 * k, borderRadius: 2.6 * k, background: ink, overflow: 'hidden' }}>
          {/* desktop wallpaper */}
          <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 70% 20%, ${hexA(p.accent, 0.5)}, transparent 60%), linear-gradient(160deg, ${p.surface}, ${p.background})` }} />
          {/* menu bar */}
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 2.6 * k, background: hexA(p.textColor, 0.12), display: 'flex', alignItems: 'center', gap: 2 * k, paddingLeft: 2 * k, fontFamily: FONTS.silkscreen, fontSize: 1.5 * k, color: hexA(p.textColor, 0.8) }}>
            <span style={{ width: 1.4 * k, height: 1.4 * k, borderRadius: '50%', background: p.cursor }} />
            <span>FILE</span>
            <span>EDIT</span>
            <span>VIEW</span>
          </div>
          {/* desktop icons */}
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ position: 'absolute', left: 2.4 * k, top: (5.5 + i * 7) * k, width: 4.4 * k, height: 4.4 * k, borderRadius: 1 * k, background: i === 0 ? p.cursor : hexA(p.textColor, 0.75) }} />
          ))}
          {/* render window (back) */}
          <div style={abs(36, 6, 28, 22, { borderRadius: 1.2 * k, background: hexA(p.textColor, 0.9), overflow: 'hidden', boxShadow: `0 ${k}px ${3 * k}px rgba(0,0,0,0.4)` })}>
            <div style={{ height: 2.2 * k, background: hexA(p.background, 0.25) }} />
            <div style={{ position: 'absolute', left: 1.6 * k, right: 1.6 * k, top: 3.8 * k, bottom: 1.6 * k, borderRadius: 0.8 * k, background: `linear-gradient(135deg, ${p.cursor}, ${p.accent} 60%, ${p.surface})` }} />
          </div>
          {/* terminal window (front) */}
          <div style={abs(9, 12, 36, 24, { borderRadius: 1.2 * k, background: hexA(ink, 0.94), border: `${0.25 * k}px solid ${hexA(p.textColor, 0.25)}`, overflow: 'hidden', boxShadow: `0 ${1.4 * k}px ${4 * k}px rgba(0,0,0,0.55)` })}>
            <div style={{ height: 2.4 * k, background: p.accent, display: 'flex', alignItems: 'center', gap: 0.8 * k, paddingLeft: 1.2 * k }}>
              {[0, 1, 2].map((i) => (
                <span key={i} style={{ width: 0.9 * k, height: 0.9 * k, borderRadius: '50%', background: hexA(p.textColor, 0.85) }} />
              ))}
            </div>
            <div style={{ padding: `${1.2 * k}px ${1.6 * k}px`, fontFamily: FONTS.vt323, fontSize: 2.5 * k, lineHeight: 1.12, color: p.glass, whiteSpace: 'nowrap', overflow: 'hidden' }}>
              <div>$ {p.terminal}</div>
              <div style={{ color: hexA(p.textColor, 0.6) }}>waiting for device…</div>
              <div style={{ color: p.textColor }}>✓ iPad connected · e2e</div>
              <div>
                $ <span style={{ display: 'inline-block', width: 1.4 * k, height: 2.2 * k, background: p.cursor, verticalAlign: 'middle', boxShadow: `0 0 ${1.5 * k}px ${p.cursor}` }} />
              </div>
            </div>
          </div>
          {/* dock */}
          <div style={abs(18, 38.5, 30, 4.6, { borderRadius: 1.6 * k, background: hexA(p.textColor, 0.16), display: 'flex', alignItems: 'center', justifyContent: 'space-evenly' })}>
            {[p.accent, p.cursor, p.glass, p.textColor, p.accent].map((c, i) => (
              <span key={i} style={{ width: 2.8 * k, height: 2.8 * k, borderRadius: 0.8 * k, background: c }} />
            ))}
          </div>
          {/* pointer */}
          <svg viewBox="0 0 16 24" style={{ position: 'absolute', left: 50 * k, top: 25 * k, width: 3 * k, height: 4.5 * k, filter: `drop-shadow(0 ${0.4 * k}px ${0.6 * k}px rgba(0,0,0,0.6))` }}>
            <path d="M1 1 L1 19 L5.5 15 L8.5 22 L11.5 20.8 L8.6 14 L14.5 14 Z" fill="#FFF7F2" stroke={ink} strokeWidth="1.2" strokeLinejoin="round" />
          </svg>
          {/* scanlines */}
          <div style={{ position: 'absolute', inset: 0, backgroundImage: `repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0px, rgba(0,0,0,0.18) ${0.25 * k}px, transparent ${0.25 * k}px, transparent ${0.75 * k}px)`, mixBlendMode: 'multiply' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(125deg, rgba(255,255,255,0.12) 0%, transparent 35%)' }} />
        </div>
      </div>

      {/* CRT */}
      <div style={abs(0, 40, 26, 24, { borderRadius: 3 * k, background: `linear-gradient(160deg, ${p.glass}, ${hexA(p.glass, 0.7)})`, boxShadow: `0 ${2 * k}px ${6 * k}px rgba(0,0,0,0.55), inset 0 0 0 ${0.3 * k}px rgba(255,255,255,0.35)` })}>
        <div style={{ position: 'absolute', left: 2.4 * k, top: 2.2 * k, right: 2.4 * k, bottom: 6 * k, borderRadius: 2 * k, background: ink, overflow: 'hidden', boxShadow: `inset 0 0 ${3 * k}px rgba(0,0,0,0.9)` }}>
          <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at center, ${hexA(p.accent, 0.45)}, ${hexA(p.surface, 0.9)} 70%)` }} />
          <div style={{ position: 'absolute', left: '18%', top: '22%', width: '50%', height: '46%', borderRadius: 0.6 * k, background: hexA(p.textColor, 0.85), borderTop: `${1.2 * k}px solid ${p.accent}` }} />
          <div style={{ position: 'absolute', inset: 0, backgroundImage: `repeating-linear-gradient(0deg, rgba(0,0,0,0.25) 0px, rgba(0,0,0,0.25) ${0.3 * k}px, transparent ${0.3 * k}px, transparent ${0.8 * k}px)` }} />
        </div>
        <div style={{ position: 'absolute', right: 2.6 * k, bottom: 2.4 * k, width: 1.4 * k, height: 1.4 * k, borderRadius: '50%', background: p.cursor, boxShadow: `0 0 ${1.5 * k}px ${p.cursor}` }} />
        <div style={{ position: 'absolute', left: 2.6 * k, bottom: 2.4 * k, width: 8 * k }}>
          {line(100, hexA(ink, 0.35))}
          {line(70, hexA(ink, 0.35))}
        </div>
      </div>
      <div style={abs(6, 63.4, 14, 3, { borderRadius: k, background: hexA(p.glass, 0.6) })} />
    </div>
  );
}

/** Glass data chip. Pass `right` to anchor by its right edge. */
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
        gap: size * 0.6,
        padding: `${size * 0.65}px ${size * 1}px`,
        borderRadius: size * 0.5,
        fontFamily: FONTS.silkscreen,
        fontSize: size,
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
        whiteSpace: 'nowrap',
        color: p.textColor,
        background: dark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.7)',
        border: `1px solid ${hexA(p.textColor, 0.18)}`,
        boxShadow: `0 ${size}px ${size * 3}px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.12)`,
        backdropFilter: 'blur(14px)',
      }}
    >
      <span style={{ width: size * 0.6, height: size * 0.6, background: p.cursor, boxShadow: `0 0 ${size * 0.8}px ${p.cursor}` }} />
      {label}
    </div>
  );
}

export default function LaunchHero(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);

  const pad = stacked ? W * 0.08 : Math.max(W * 0.05, H * 0.1);
  // hero size
  const heroW = stacked ? Math.min(W * 0.6, H * 0.62) : strip ? Math.min(H * 1.12, W * 0.32) : Math.min(W * 0.44, (H - pad * 1.4) / 0.74);
  const heroH = heroW * 0.74;
  const heroX = stacked ? (W - heroW) / 2 : W - pad - heroW;
  const heroY = stacked ? H * 0.06 : (H - heroH) / 2;

  const colW = stacked ? W - pad * 2 : heroX - pad - W * 0.03;
  const head = Math.round(Math.min(stacked ? Math.min(W, H) * 0.08 : H * (strip ? 0.2 : 0.15), colW * (strip ? 0.078 : 0.15)));
  const small = Math.max(Math.round(head * 0.34), 14);

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.textColor, fontFamily: FONTS.mono }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.08 : 0.12, size: Math.round(Math.min(W, H) / 24), color: dark ? '255,232,224' : '11,16,38' }}
        lift={dark ? 'rgba(255,232,224,0.05)' : 'rgba(255,255,255,0.5)'}
        glows={[
          { x: heroX + heroW * 0.6, y: heroY + heroH * 0.4, size: heroW * 1.8, color: hexA(p.accent, 0.4), opacity: 0.9 },
          { x: stacked ? W * 0.15 : W * 0.1, y: H * 1.05, size: Math.max(W, H) * 0.7, color: hexA(p.glass, 0.18), opacity: 0.8 },
        ]}
        grain={0.06}
        vignette={dark ? 0.5 : 0.1}
      />
      {/* CRT scanlines across the whole banner */}
      <div style={{ position: 'absolute', inset: 0, backgroundImage: `repeating-linear-gradient(0deg, rgba(0,0,0,0.12) 0px, rgba(0,0,0,0.12) 1px, transparent 1px, transparent 4px)`, pointerEvents: 'none' }} />

      <Hero x={heroX} y={heroY} w={heroW} p={p} />
      {!strip && <Chip right={W - (heroX + heroW) + heroW * 0.02} y={heroY - small * 0.6} size={small * 0.8} label={p.chip1} p={p} />}
      {!strip && <Chip x={heroX + heroW * 0.36} y={heroY + heroH * 0.84} size={small * 0.8} label={p.chip2} p={p} />}

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { top: heroY + heroH + H * 0.035, textAlign: 'center' as const } : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2.2, marginBottom: small, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div style={{ display: 'flex', justifyContent: stacked ? 'center' : 'flex-start', alignItems: 'center', gap: small * 0.5, fontFamily: FONTS.silkscreen, fontSize: Math.round(small * 0.78), letterSpacing: '0.18em', textTransform: 'uppercase', color: p.accent === '#FFFFFF' ? p.cursor : p.accent }}>
          <span style={{ width: small * 0.5, height: small * 0.5, background: p.cursor, boxShadow: `0 0 ${small}px ${p.cursor}` }} />
          {p.eyebrow}
        </div>
        <div
          style={{
            fontFamily: FONTS.vt323,
            fontSize: head,
            lineHeight: 0.9,
            letterSpacing: '-0.01em',
            marginTop: small * 0.6,
            color: p.textColor,
            textShadow: `0 0 ${head * 0.12}px ${hexA(p.glass, 0.45)}, ${head * 0.03}px ${head * 0.03}px 0 ${hexA(p.accent, 0.85)}`,
          }}
        >
          {p.headline}
          <span style={{ display: 'inline-block', width: head * 0.32, height: head * 0.62, marginLeft: head * 0.1, background: p.cursor, verticalAlign: '-0.05em', boxShadow: `0 0 ${head * 0.15}px ${p.cursor}` }} />
        </div>
        {!strip && <div style={{ fontSize: small * 0.9, lineHeight: 1.5, opacity: 0.82, marginTop: small * 0.8, maxWidth: colW * 0.92, marginInline: stacked ? 'auto' : undefined }}>{p.body}</div>}
        {p.cta && (
          <div style={{ display: 'flex', justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.7 : 1.3) }}>
            <span
              style={{
                padding: `${small * 0.55}px ${small * 1.1}px`,
                fontFamily: FONTS.silkscreen,
                fontSize: Math.round(small * 0.8),
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: isDark(p.accent) ? p.textColor : p.background,
                background: p.accent,
                boxShadow: `${small * 0.25}px ${small * 0.25}px 0 ${p.cursor}`,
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
