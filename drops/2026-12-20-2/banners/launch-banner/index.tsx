import type { CSSProperties } from 'react';
import { z } from 'zod';
import { color, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { FilmOverlay, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Launch Banner',
  description:
    'Swiss-grid launch banner for Mynah: chunky arcade headline on a hairline grid, and a Mac calendar window where the avatar has just moved your meeting by voice.',
  tags: ['hero', 'social', 'launch', 'voice', 'mac', 'product'],
};

export const schema = z.object({
  eyebrow: text().default('Mynah 1.0 · for macOS'),
  headline: textarea('Headline (new line = line break)').default('Talk to\nyour Mac.'),
  body: textarea().default('A live avatar in your menu bar that clicks, types and replies. Just say it.'),
  cta: text('Button (empty to hide)').default('Download for Mac'),
  price: text('Small print').default('Free · Apple silicon'),
  said: text('Voice command').default('“Move my 3pm with Dana to Friday.”'),
  event: text('Calendar event').default('Dana · Deck review'),
  chip: text('Done chip').default('Moved to Fri 15:00'),
  background: color().default('#F5F5F0'),
  surface: color('Panels').default('#E6E6E1'),
  ink: color('Ink').default('#0A0A0A'),
  accent: color('Accent (Mynah)').default('#E3000F'),
  grid: color('Grid lines').default('#8C8C88'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  bauhaus: { background: '#F2EBDD', surface: '#E4D9C4', ink: '#111111', accent: '#1D4E9E', grid: '#B8A98C' },
  blueprint: { background: '#0F3B8C', surface: '#134AA8', ink: '#EAF2FF', accent: '#FFDD00', grid: '#7FB2FF' },
  acid: { background: '#0B0B0B', surface: '#1A1A1A', ink: '#F0FFE0', accent: '#C6FF00', grid: '#3A3A3A', headline: 'Just\nsay it.' },
  'product-hunt': { eyebrow: 'Live on Product Hunt', headline: 'Your Mac\nlistens.', cta: 'Upvote Mynah', price: 'Launch day · 30% off Pro' },
};

type P = z.infer<typeof schema> & BannerSize;

/** Nabla's COLR layers forced to one flat colour; depth comes from a stacked ink extrusion. */
const NABLA_CSS = `@font-palette-values --mynah-flat { font-family: 'Nabla'; override-colors: ${Array.from({ length: 32 }, (_, i) => `${i} currentColor`).join(', ')}; }`;

function arcade(face: string, side: string, size: number): CSSProperties {
  const depth = Math.max(3, Math.round(size * 0.07));
  return {
    fontFamily: FONTS.nabla,
    fontPalette: '--mynah-flat',
    color: face,
    fontSize: size,
    lineHeight: 0.98,
    textShadow: Array.from({ length: depth }, (_, i) => `${i + 1}px ${i + 1}px 0 ${side}`).join(', '),
    textTransform: 'uppercase',
    letterSpacing: '0.01em',
    whiteSpace: 'nowrap',
  } as CSSProperties;
}

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** The hero, drawn in a fixed 640×520 design space and scaled to fit. */
const HW = 640;
const HH = 520;

function Hero({ p, scale }: { p: P; scale: number }) {
  const dark = isDark(p.background);
  const paper = dark ? p.surface : '#FCFCF8';
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
  const col = (i: number) => 92 + i * 96;
  const row = (h: number) => 88 + (h - 9) * 34; // 9:00 line at y=50 (row - 38)
  const label: CSSProperties = { fontFamily: FONTS.pressstart, fontSize: 10, color: p.ink, letterSpacing: '0.04em' };
  return (
    <div style={{ position: 'relative', width: HW, height: HH, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
      {/* window */}
      <div
        style={{
          position: 'absolute',
          left: 20,
          top: 70,
          width: 540,
          height: 380,
          background: paper,
          border: `2px solid ${p.ink}`,
          borderRadius: 14,
          boxShadow: `10px 10px 0 ${hexA(p.ink, 0.9)}`,
          overflow: 'hidden',
        }}
      >
        <div style={{ height: 38, borderBottom: `2px solid ${p.ink}`, background: p.surface, display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px' }}>
          {[0, 1, 2].map((i) => (
            <span key={i} style={{ width: 12, height: 12, borderRadius: 6, border: `2px solid ${p.ink}`, background: i === 0 ? p.accent : 'transparent' }} />
          ))}
          <span style={{ ...label, marginLeft: 90 }}>CALENDAR</span>
          <span style={{ ...label, marginLeft: 'auto', opacity: 0.6 }}>WEEK 52</span>
        </div>
        <svg width={540} height={342} style={{ position: 'absolute', left: 0, top: 38 }}>
          {days.map((d, i) => (
            <g key={d}>
              <line x1={col(i) - 18} y1={0} x2={col(i) - 18} y2={342} stroke={hexA(p.grid, 0.6)} strokeWidth={1} />
              <text x={col(i) + 30} y={30} textAnchor="middle" fontFamily={FONTS.pressstart} fontSize={10} fill={p.ink}>
                {d}
              </text>
            </g>
          ))}
          {[9, 11, 13, 15, 17].map((h) => (
            <g key={h}>
              <line x1={0} y1={row(h) - 38} x2={540} y2={row(h) - 38} stroke={hexA(p.grid, 0.35)} strokeWidth={1} strokeDasharray="2 4" />
              <text x={12} y={row(h) - 42} fontFamily={FONTS.pressstart} fontSize={8} fill={hexA(p.ink, 0.6)}>
                {h}:00
              </text>
            </g>
          ))}
          {/* other meetings, in panel grey */}
          <rect x={col(0) - 12} y={row(10) - 38} width={84} height={50} rx={6} fill={p.surface} stroke={p.ink} strokeWidth={1.5} />
          <rect x={col(1) - 12} y={row(13) - 38} width={84} height={34} rx={6} fill={p.surface} stroke={p.ink} strokeWidth={1.5} />
          <rect x={col(3) - 12} y={row(9.5) - 38} width={84} height={60} rx={6} fill={p.surface} stroke={p.ink} strokeWidth={1.5} />
          {/* where the event was: dashed ghost on Wednesday */}
          <rect x={col(2) - 12} y={row(15) - 38} width={84} height={56} rx={6} fill="none" stroke={p.ink} strokeWidth={1.5} strokeDasharray="5 4" opacity={0.55} />
          {/* the move */}
          <path d={`M${col(2) + 74},${row(15) - 10} C${col(3) + 10},${row(15) - 70} ${col(3) + 60},${row(15) - 70} ${col(4) - 16},${row(15) - 22}`} fill="none" stroke={p.accent} strokeWidth={3} strokeLinecap="round" />
          <path d={`M${col(4) - 30},${row(15) - 30} L${col(4) - 14},${row(15) - 20} L${col(4) - 30},${row(15) - 10}`} fill="none" stroke={p.accent} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          {/* where it is now: solid red on Friday */}
          <rect x={col(4) - 12} y={row(15) - 38} width={84} height={56} rx={6} fill={p.accent} stroke={p.ink} strokeWidth={2} />
        </svg>
        <div style={{ position: 'absolute', left: col(4) - 6, top: 38 + row(15) - 32, width: 74, fontFamily: FONTS.rubikmono, fontSize: 9, lineHeight: 1.25, color: isDark(p.accent) ? '#FCFCF8' : p.ink }}>
          {p.event}
        </div>
        {/* done chip */}
        {p.chip && (
          <div
            style={{
              position: 'absolute',
              left: 22,
              bottom: 18,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 14px',
              borderRadius: 8,
              background: p.ink,
              color: p.background,
              fontFamily: FONTS.pressstart,
              fontSize: 11,
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{ color: p.accent }}>✓</span>
            {p.chip}
          </div>
        )}
      </div>

      {/* what you said */}
      {p.said && (
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            maxWidth: 400,
            padding: '16px 20px',
            background: p.ink,
            color: p.background,
            borderRadius: '16px 16px 4px 16px',
            fontFamily: FONTS.rubikmono,
            fontSize: 17,
            lineHeight: 1.35,
          }}
        >
          <div style={{ fontFamily: FONTS.pressstart, fontSize: 9, color: p.accent, letterSpacing: '0.12em', marginBottom: 10 }}>● YOU SAID</div>
          {p.said}
        </div>
      )}

      {/* Mynah himself: the red dot with pixel eyes, perched on the window's corner, listening */}
      <svg width={220} height={220} viewBox="-110 -110 220 220" style={{ position: 'absolute', left: -50, top: -50, overflow: 'visible' }}>
        <circle r={78} fill={p.accent} stroke={p.ink} strokeWidth={3} />
        <rect x={-46} y={-36} width={34} height={36} rx={6} fill="#FCFCF8" stroke={p.ink} strokeWidth={3} />
        <rect x={8} y={-36} width={34} height={36} rx={6} fill="#FCFCF8" stroke={p.ink} strokeWidth={3} />
        <rect x={-30} y={-26} width={12} height={16} rx={2} fill={p.ink} />
        <rect x={24} y={-26} width={12} height={16} rx={2} fill={p.ink} />
        <path d="M-6,14 L30,22 L-4,34 Z" fill={p.ink} />
        {/* voice bars to his right */}
        {[22, 40, 58, 34, 18].map((h, i) => (
          <rect key={i} x={94 + i * 14} y={-h / 2 - 20} width={8} height={h} rx={2} fill={i === 2 ? p.accent : p.ink} />
        ))}
      </svg>
    </div>
  );
}

export default function LaunchBanner(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);
  const pad = stacked ? W * 0.075 : Math.max(W * 0.05, H * 0.1);

  // Hero: fit the 640×520 design into its slot.
  const slotW = stacked ? W - pad * 2 : W * (strip ? 0.34 : 0.44);
  const slotH = stacked ? H * 0.42 : H - pad * (strip ? 0.9 : 1.6);
  const hs = Math.min(slotW / HW, slotH / HH);
  const heroLeft = stacked ? (W - HW * hs) / 2 : W - pad - HW * hs;
  const heroTop = stacked ? pad * 0.9 : (H - HH * hs) / 2;

  // Copy column.
  const colW = stacked ? W - pad * 2 : heroLeft - pad * 1.6;
  const lines = p.headline.split('\n');
  const longest = Math.max(...lines.map((l) => l.length), 4);
  const head = Math.min(colW / (longest * 0.64), stacked ? H * 0.1 : H * (strip ? 0.24 : 0.2));
  const small = Math.max(Math.round(head * (stacked ? 0.24 : 0.2)), 12);
  const label = Math.max(Math.round(small * 0.72 / 2) * 2, 10); // Press Start likes even sizes

  // 12-column Swiss grid.
  const cols = 12;
  const gx = (i: number) => pad + ((W - pad * 2) * i) / cols;

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.background, color: p.ink }}>
      <style>{NABLA_CSS}</style>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        {Array.from({ length: cols + 1 }, (_, i) => (
          <line key={i} x1={gx(i)} y1={0} x2={gx(i)} y2={H} stroke={hexA(p.grid, dark ? 0.3 : 0.35)} strokeWidth={1} />
        ))}
        <line x1={0} y1={pad * 0.55} x2={W} y2={pad * 0.55} stroke={hexA(p.grid, 0.5)} strokeWidth={1} />
        <line x1={0} y1={H - pad * 0.55} x2={W} y2={H - pad * 0.55} stroke={hexA(p.grid, 0.5)} strokeWidth={1} />
        {/* soft red bloom behind the hero */}
        <defs>
          <radialGradient id="mb-bloom">
            <stop offset="0" stopColor={p.accent} stopOpacity={dark ? 0.22 : 0.12} />
            <stop offset="1" stopColor={p.accent} stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={heroLeft + HW * hs * 0.75} cy={heroTop + HH * hs * 0.75} r={HW * hs * 0.7} fill="url(#mb-bloom)" />
      </svg>

      <div style={{ position: 'absolute', left: heroLeft, top: heroTop, width: HW * hs, height: HH * hs }}>
        <Hero p={p} scale={hs} />
      </div>

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { top: heroTop + HH * hs + pad * 0.6, bottom: pad } : { top: 0, bottom: 0 }),
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: label, marginBottom: small * 1.1 }}>
          {p.logo && <img src={p.logo} alt="" style={{ height: label * 2.4, objectFit: 'contain' }} />}
          <span style={{ width: label, height: label, borderRadius: '50%', background: p.accent }} />
          <span style={{ fontFamily: FONTS.pressstart, fontSize: label, letterSpacing: '0.08em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{p.eyebrow}</span>
        </div>
        <div style={arcade(p.accent, p.ink, head)}>
          {lines.map((l, i) => (
            <div key={i}>{l}</div>
          ))}
        </div>
        {!strip && p.body && (
          <div style={{ fontFamily: FONTS.rubikmono, fontSize: small, lineHeight: 1.45, marginTop: small * 1.2, maxWidth: colW * 0.92 }}>{p.body}</div>
        )}
        {(p.cta || p.price) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: small, marginTop: small * (strip ? 0.9 : 1.5), flexWrap: 'wrap' }}>
            {p.cta && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: label,
                  padding: `${small * 0.75}px ${small * 1.2}px`,
                  background: p.ink,
                  color: p.background,
                  fontFamily: FONTS.rubikmono,
                  fontSize: small * 0.9,
                  borderRadius: 6,
                  boxShadow: `${small * 0.3}px ${small * 0.3}px 0 ${p.accent}`,
                  whiteSpace: 'nowrap',
                }}
              >
                {p.cta} →
              </span>
            )}
            {p.price && <span style={{ fontFamily: FONTS.pressstart, fontSize: label, opacity: 0.75, whiteSpace: 'nowrap' }}>{p.price}</span>}
          </div>
        )}
      </div>
      <FilmOverlay grain={dark ? 0.05 : 0.03} vignette={dark ? 0.35 : 0.06} />
    </div>
  );
}
