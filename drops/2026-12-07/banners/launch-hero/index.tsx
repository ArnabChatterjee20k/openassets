import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA, rand } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Launch Hero',
  description: 'Sumline launch banner: a bold headline beside a notepad window where plain-English lines answer themselves in neon, with a giant neon equals tube behind.',
  tags: ['hero', 'launch', 'social', 'calculator', 'neon'],
};

export const schema = z.object({
  eyebrow: text().default('Sumline 2.4 · Mac, iPhone & web'),
  headline: text().default('Math, in plain words.'),
  body: textarea().default('Type it the way you’d say it. Every line answers itself, with live currency, units and dates.'),
  cta: text('Button (empty to hide)').default('Try it free'),
  line1: text('Line 1').default('rent $2,150 split 3 ways'),
  answer1: text('Answer 1').default('$716.67'),
  line2: text('Line 2').default('€240 dinner in USD + 18% tip'),
  answer2: text('Answer 2').default('$305.42'),
  line3: text('Line 3').default('Dec 24 − today'),
  answer3: text('Answer 3').default('17 days'),
  font: font('Headline font').default('syne'),
  background: color().default('#12001F'),
  surface: color('Window').default('#24003D'),
  accent: color('Glow').default('#B026FF'),
  accent2: color('Answers & equals').default('#FF2E88'),
  pop: color('Cursor').default('#FFD600'),
  textColor: color('Text').default('#FBEFFF'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  lava: { background: '#1A0A06', surface: '#2E120B', accent: '#FF4D00', accent2: '#FFB000', pop: '#FF2E63', textColor: '#FFEDE0', font: 'anton', headline: 'MATH THAT TALKS BACK.' },
  blueprint: { background: '#0F3B8C', surface: '#134AA8', accent: '#7FB2FF', accent2: '#FFFFFF', pop: '#FFDD00', textColor: '#EAF2FF', font: 'unbounded', headline: 'Say it. Solve it.' },
  candy: { background: '#FDF3F8', surface: '#FFFFFF', accent: '#8A7BFF', accent2: '#FF4F9A', pop: '#4FD1C5', textColor: '#3A1F4A', font: 'shrikhand' },
  'ink-gold': { background: '#0D0D0F', surface: '#1C1C20', accent: '#6E6A62', accent2: '#C9A45C', pop: '#E8D9B5', textColor: '#F3EDE2', font: 'bodoni', headline: 'Numbers, beautifully answered.', cta: 'Download for Mac' },
  minimal: { cta: '', eyebrow: 'New', body: '', line3: '', answer3: '' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** Neon text: a pale core with layered coloured glow (toned down on light backgrounds). */
const neon = (c: string, size: number, dark: boolean) =>
  dark
    ? { color: mixWhite(c, 0.55), textShadow: `0 0 ${size * 0.06}px ${c}, 0 0 ${size * 0.2}px ${c}, 0 0 ${size * 0.5}px ${hexA(c, 0.55)}` }
    : { color: c, textShadow: `0 ${size * 0.04}px 0 ${hexA(c, 0.18)}` };

function mixWhite(hex: string, t: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.round(v + (255 - v) * t).toString(16).padStart(2, '0');
  return `#${ch((n >> 16) & 255)}${ch((n >> 8) & 255)}${ch(n & 255)}`;
}

function Sparkle({ x, y, s, c }: { x: number; y: number; s: number; c: string }) {
  return (
    <svg viewBox="-10 -10 20 20" style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, overflow: 'visible', filter: `drop-shadow(0 0 ${s * 0.15}px ${c})` }}>
      <path d="M0-10C1 -2 2 -1 10 0 2 1 1 2 0 10-1 2-2 1-10 0-2-1-1-2 0-10Z" fill={c} />
    </svg>
  );
}

/** The notepad window: typed lines on the left, neon answers on the right. */
function Pad({ x, y, w, h, rows, p, compact }: { x: number; y: number; w: number; h: number; rows: [string, string][]; p: P; compact: boolean }) {
  const dark = isDark(p.background);
  const bar = compact ? 0 : h * 0.12;
  const rowH = (h - bar) / Math.max(rows.length, 1);
  // Input lines are the story, so they get the room; answers stay compact.
  const fs = Math.min(rowH * 0.22, w * (compact ? 0.04 : 0.033));
  const as = Math.min(rowH * 0.36, w * (compact ? 0.06 : 0.05));
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: Math.min(w, h) * 0.07,
        background: dark ? `linear-gradient(160deg, ${mixWhite(p.surface, 0.06)}, ${p.surface})` : p.surface,
        border: `1px solid ${hexA(p.accent, dark ? 0.55 : 0.35)}`,
        boxShadow: dark
          ? `0 0 0 1px ${hexA('#ffffff', 0.04)} inset, 0 ${h * 0.08}px ${h * 0.25}px rgba(0,0,0,0.55), 0 0 ${h * 0.25}px ${hexA(p.accent, 0.35)}`
          : `${h * 0.03}px ${h * 0.04}px 0 ${hexA(p.textColor, 0.9)}`,
        overflow: 'hidden',
      }}
    >
      {!compact && (
        <div style={{ height: bar, display: 'flex', alignItems: 'center', gap: bar * 0.18, paddingLeft: bar * 0.45, borderBottom: `1px solid ${hexA(p.textColor, 0.08)}` }}>
          {[p.accent2, p.pop, p.accent].map((c, i) => (
            <span key={i} style={{ width: bar * 0.22, height: bar * 0.22, borderRadius: '50%', background: c, opacity: 0.9 }} />
          ))}
          <span style={{ marginLeft: bar * 0.3, fontFamily: FONTS.spacemono, fontSize: bar * 0.3, letterSpacing: '0.12em', color: hexA(p.textColor, 0.55), textTransform: 'uppercase' }}>Trip budget.sum</span>
        </div>
      )}
      {rows.map(([q, a], i) => {
        const last = i === rows.length - 1;
        return (
          <div
            key={i}
            style={{
              height: rowH,
              display: 'flex',
              alignItems: 'center',
              gap: w * 0.022,
              padding: `0 ${w * 0.045}px`,
              borderTop: i ? `1px dashed ${hexA(p.textColor, 0.12)}` : undefined,
            }}
          >
            <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: FONTS.spacemono, fontSize: fs, color: hexA(p.textColor, dark ? 0.78 : 0.9) }}>
              {q}
              {last && <span style={{ display: 'inline-block', width: fs * 0.55, height: fs * 1.15, marginLeft: fs * 0.3, verticalAlign: 'middle', background: p.pop, boxShadow: dark ? `0 0 ${fs * 0.6}px ${p.pop}` : undefined }} />}
            </span>
            <span style={{ fontFamily: FONTS.spacemono, fontSize: fs * 1.1, color: hexA(p.accent2, 0.8) }}>=</span>
            <span style={{ fontFamily: FONTS.syne, fontWeight: 700, fontSize: last ? as * 1.1 : as, letterSpacing: '-0.01em', whiteSpace: 'nowrap', ...neon(p.accent2, as, dark) }}>{a}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function LaunchHero(p: P) {
  const { width: W, height: H } = p;
  const dark = isDark(p.background);
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const pad = stacked ? W * 0.08 : Math.max(W * 0.05, H * 0.1);

  const allRows: [string, string][] = ([[p.line1, p.answer1], [p.line2, p.answer2], [p.line3, p.answer3]] as [string, string][]).filter(([q, a]) => q || a);
  const rows = strip ? allRows.slice(0, 1) : allRows;

  // Hero window geometry per layout.
  const padW = stacked ? W - pad * 2 : strip ? W * 0.4 : W * 0.5;
  const padH = stacked ? H * 0.33 : strip ? H * 0.36 : Math.min(H * 0.6, padW * 0.56);
  const padX = stacked ? pad : W - pad - padW;
  const padY = stacked ? H * 0.12 : (H - padH) / 2 + (strip ? 0 : H * 0.06);

  const colW = stacked ? W - pad * 2 : padX - pad * 1.9;
  const head = Math.min(stacked ? W * 0.095 : H * (strip ? 0.17 : 0.125), colW * (p.headline.length > 22 ? 0.105 : 0.13));
  const small = Math.max(head * 0.3, 13);

  // The giant neon equals sits behind the window's top-right corner.
  // Sized and placed so the whole glyph stays in frame (Monoton's = sits mid-em).
  const eqSize = stacked ? W * 0.26 : H * 0.48;
  const eqX = padX + padW - eqSize * 0.95;
  const eqY = padY - eqSize * (stacked ? 0.72 : 0.8);

  const sparkles = Array.from({ length: 5 }, (_, i) => ({
    x: padX + padW * (0.05 + rand(i * 4.1) * 0.95),
    y: padY + (rand(i * 2.3) > 0.5 ? padH + H * 0.04 + rand(i) * H * 0.06 : -H * 0.04 - rand(i * 9) * H * 0.06),
    s: Math.min(W, H) * (0.018 + rand(i * 7.7) * 0.03),
    c: i % 3 === 0 ? p.pop : i % 3 === 1 ? p.accent2 : mixWhite(p.accent, 0.4),
  }));

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.textColor, fontFamily: FONTS.syne }}>
      <Backdrop
        base={p.background}
        grid={false}
        lift={dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.6)'}
        glows={[
          { x: padX + padW * 0.6, y: padY + padH * 0.4, size: Math.max(padW, padH) * 2.2, color: hexA(p.accent, dark ? 0.55 : 0.3), opacity: 0.8 },
          { x: eqX + eqSize * 0.4, y: eqY + eqSize * 0.5, size: eqSize * 1.6, color: hexA(p.accent2, dark ? 0.4 : 0.2), opacity: 0.8 },
          { x: stacked ? W * 0.2 : W * 0.08, y: H * 1.05, size: Math.max(W, H) * 0.7, color: hexA(p.accent, dark ? 0.25 : 0.12), opacity: 0.8 },
        ]}
        grain={dark ? 0.06 : 0.035}
        vignette={dark ? 0.5 : 0.06}
      >
        {/* ruled notepad lines, fading out toward the copy */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `repeating-linear-gradient(180deg, transparent 0, transparent ${Math.round(H / 14) - 1}px, ${hexA(p.textColor, dark ? 0.05 : 0.08)} ${Math.round(H / 14) - 1}px, ${hexA(p.textColor, dark ? 0.05 : 0.08)} ${Math.round(H / 14)}px)`,
            maskImage: stacked ? 'linear-gradient(180deg, black, transparent 60%)' : 'linear-gradient(90deg, transparent 30%, black 70%)',
            WebkitMaskImage: stacked ? 'linear-gradient(180deg, black, transparent 60%)' : 'linear-gradient(90deg, transparent 30%, black 70%)',
          }}
        />
      </Backdrop>

      {/* neon equals tube hanging over the window (dropped on the strip, where there's no headroom) */}
      {!strip && <div
        style={{
          position: 'absolute',
          left: eqX,
          top: eqY,
          width: eqSize,
          height: eqSize,
          display: 'grid',
          placeItems: 'center',
          fontFamily: FONTS.monoton,
          fontSize: eqSize,
          lineHeight: 1,
          opacity: dark ? 0.95 : 0.5,
          ...neon(p.accent2, eqSize * 0.4, dark),
        }}
      >
        =
      </div>}

      <Pad x={padX} y={padY} w={padW} h={padH} rows={rows} p={p} compact={strip} />
      {sparkles.map((s, i) => (
        <Sparkle key={i} {...s} />
      ))}

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked
            ? { top: H * 0.5, bottom: H * 0.05, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center', textAlign: 'center' as const, alignItems: 'center' }
            : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2.2, marginBottom: small, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        {p.eyebrow && (
          <div style={{ fontFamily: FONTS.spacemono, fontSize: small * 0.82, letterSpacing: '0.26em', textTransform: 'uppercase', color: dark ? mixWhite(p.accent, 0.35) : p.textColor, display: 'flex', alignItems: 'center', gap: small * 0.5 }}>
            <span style={{ width: small * 0.5, height: small * 0.5, borderRadius: '50%', background: p.accent2, boxShadow: dark ? `0 0 ${small}px ${p.accent2}` : undefined }} />
            {p.eyebrow}
          </div>
        )}
        <div
          style={{
            ...displayFace(p.font),
            fontSize: head,
            lineHeight: 0.98,
            letterSpacing: ['anton', 'bodoni', 'shrikhand'].includes(p.font) ? '-0.005em' : '-0.04em',
            marginTop: small * 0.7,
            color: p.textColor,
            textWrap: 'balance' as const,
          }}
        >
          {p.headline}
        </div>
        {!strip && p.body && (
          <div style={{ fontFamily: FONTS.syne, fontWeight: 400, fontSize: small * 1.05, lineHeight: 1.45, opacity: 0.8, marginTop: small * 0.75, maxWidth: colW * 0.92 }}>{p.body}</div>
        )}
        {p.cta && (
          <div style={{ display: 'flex', marginTop: small * (strip ? 0.8 : 1.3) }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: small * 0.5,
                padding: `${small * 0.6}px ${small * 1.2}px`,
                borderRadius: 999,
                fontFamily: FONTS.syne,
                fontWeight: 800,
                fontSize: small * 0.95,
                color: dark ? p.background : '#FFFFFF',
                background: p.accent2,
                boxShadow: dark ? `0 0 ${small * 1.6}px ${hexA(p.accent2, 0.6)}, 0 0 0 1px ${hexA('#ffffff', 0.3)} inset` : `${small * 0.2}px ${small * 0.25}px 0 ${p.textColor}`,
              }}
            >
              {p.cta}
              <span style={{ fontFamily: FONTS.spacemono }}>=</span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
