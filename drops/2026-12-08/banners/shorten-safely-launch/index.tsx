import type { CSSProperties } from 'react';
import { ScissorsIcon } from '@phosphor-icons/react/ssr';
import { z } from 'zod';
import { color, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Shorten Safely Launch',
  description:
    'Launch banner for Kerf: arcade-3D brand word and headline beside a blueprint drafting panel where a long URL is measured, cut and stamped SAFE as a short link, with scan and private-stats chips.',
  tags: ['launch', 'hero', 'social', 'link shortener', 'blueprint'],
};

export const schema = z.object({
  eyebrow: text().default('New · Safe link shortener'),
  hero: text('Hero word (3D type)').default('KERF'),
  headline: text().default('Short links. No surprises.'),
  body: textarea().default('Every link scanned for phishing before it goes live. Stats only you can see. Backed up nightly.'),
  cta: text('Button (empty to hide)').default('Try it free · kerf.to'),
  longUrl: text('Long URL').default('shop.northwind-outfitters.com/collections/winter-sale-2026?utm_source=newsletter&utm_campaign=dec_week2'),
  shortUrl: text('Short link').default('kerf.to/winter'),
  stamp: text('Stamp').default('SAFE'),
  chip1: text('Chip 1').default('0 threats · scanned 0.4s'),
  chip2: text('Chip 2').default('1,284 clicks · private'),
  background: color().default('#0F3B8C'),
  surface: color('Panel').default('#134AA8'),
  textColor: color('Text').default('#EAF2FF'),
  line: color('Drafting lines').default('#FFFFFF'),
  accent2: color('Grid / secondary').default('#7FB2FF'),
  pop: color('Stamp').default('#FFDD00'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'night-shift': { background: '#0A1630', surface: '#11244D', accent2: '#4F7CC4', pop: '#FFDD00' },
  brutal: { background: '#FFFDF2', surface: '#FFE45C', textColor: '#000000', line: '#000000', accent2: '#5C8AFF', pop: '#FF5C8A' },
  frost: { background: '#E9EEF1', surface: '#D3DDE3', textColor: '#17242E', line: '#17242E', accent2: '#2F6F8F', pop: '#E4572E', hero: 'KERF' },
  cherry: { background: '#2A0A10', surface: '#3F1019', textColor: '#FFE8E0', line: '#F5C6AA', accent2: '#E3173E', pop: '#F7B32B', headline: 'Links you can trust.', shortUrl: 'kerf.to/menu' },
  minimal: { chip1: '', chip2: '', cta: '', eyebrow: 'Kerf' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** Dimension line with arrowheads, extension ticks and a centred label (Press Start, monospace). */
function Dim({ x1, x2, y, tick, label, p, fs = 11 }: { x1: number; x2: number; y: number; tick: number; label: string; p: P; fs?: number }) {
  const cx = (x1 + x2) / 2;
  const lw = label.length * fs + 14;
  const a = 7;
  return (
    <g stroke={p.line} strokeWidth={1.4} fill="none">
      <line x1={x1} y1={y - 8} x2={x1} y2={y + tick} />
      <line x1={x2} y1={y - 8} x2={x2} y2={y + tick} />
      <line x1={x1} y1={y} x2={cx - lw / 2} y2={y} />
      <line x1={cx + lw / 2} y1={y} x2={x2} y2={y} />
      <path d={`M${x1 + a * 1.6},${y - a * 0.6} L${x1},${y} L${x1 + a * 1.6},${y + a * 0.6}`} fill={p.line} />
      <path d={`M${x2 - a * 1.6},${y - a * 0.6} L${x2},${y} L${x2 - a * 1.6},${y + a * 0.6}`} fill={p.line} />
      <text x={cx} y={y + fs * 0.45} textAnchor="middle" fill={p.line} stroke="none" fontFamily={FONTS.pressstart} fontSize={fs}>
        {label}
      </text>
    </g>
  );
}

function Chip({ x, y, label, p, anchor = 'start', fs = 11 }: { x: number; y: number; label: string; p: P; anchor?: 'start' | 'end'; fs?: number }) {
  if (!label) return null;
  const w = label.length * fs + 44;
  const left = anchor === 'end' ? x - w : x;
  return (
    <g>
      <rect x={left + 4} y={y + 4} width={w} height={34} rx={4} fill={hexA('#000000', 0.25)} />
      <rect x={left} y={y} width={w} height={34} rx={4} fill={p.background} stroke={p.line} strokeWidth={1.4} />
      <rect x={left + 12} y={y + 12} width={10} height={10} fill={p.pop} />
      <text x={left + 32} y={y + 17 + fs * 0.45} fill={p.textColor} fontFamily={FONTS.pressstart} fontSize={fs}>
        {label.toUpperCase()}
      </text>
    </g>
  );
}

/** The hero visual: a drafting panel in its own 640×420 space. `compact` crops it for the strip. */
function Panel({ p, compact }: { p: P; compact: boolean }) {
  const chars = `${p.longUrl.length} CHARS`;
  const shortChars = `${p.shortUrl.length} CHARS`;
  const slugFs = p.shortUrl.length > 16 ? 17 : 22;
  const cardW = Math.max(300, p.shortUrl.length * slugFs + 70);
  const cardX = 320 - cardW / 2;
  const cutX = 236;
  const vb = compact ? '0 40 640 290' : '0 0 640 420';
  return (
    <svg viewBox={vb} width="100%" height="100%" style={{ overflow: 'visible', display: 'block' }}>
      <defs>
        <linearGradient id="kerf-fade" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="1" />
          <stop offset="0.75" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="kerf-urlmask">
          <rect x="40" y="94" width="560" height="44" fill="url(#kerf-fade)" />
        </mask>
        <pattern id="kerf-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke={p.accent2} strokeWidth="1.2" opacity="0.5" />
        </pattern>
      </defs>
      {/* panel sheet with offset ink shadow and corner registration ticks */}
      <rect x={10} y={14} width={620} height={398} fill={hexA('#000000', 0.22)} />
      <rect x={4} y={6} width={620} height={398} fill={p.surface} stroke={p.line} strokeWidth={2} />
      <rect x={14} y={16} width={600} height={378} fill="none" stroke={p.accent2} strokeWidth={1} strokeDasharray="2 5" opacity={0.7} />
      <text x={26} y={40} fill={p.accent2} fontFamily={FONTS.pressstart} fontSize={10}>
        FIG.1 — SHORTEN
      </text>
      <text x={602} y={40} textAnchor="end" fill={p.accent2} fontFamily={FONTS.pressstart} fontSize={10}>
        SCALE 1:1
      </text>

      {/* the long URL, measured */}
      <Dim x1={40} x2={600} y={72} tick={20} label={chars} p={p} />
      <rect x={40} y={94} width={560} height={44} fill="url(#kerf-hatch)" stroke={p.line} strokeWidth={1.4} />
      <rect x={40} y={94} width={560} height={44} fill={hexA(p.background, 0.55)} />
      <g mask="url(#kerf-urlmask)">
        <text x={52} y={121} fill={p.textColor} fontFamily={FONTS.pressstart} fontSize={11}>
          {p.longUrl.slice(0, 48)}
        </text>
      </g>

      {/* the cut: dashed kerf line + scissors */}
      <line x1={cutX} y1={82} x2={cutX} y2={150} stroke={p.pop} strokeWidth={2} strokeDasharray="6 5" />
      <g transform={`translate(${cutX - 17} ${146}) rotate(90 17 17)`}>
        <svg width={34} height={34} viewBox="0 0 256 256" overflow="visible">
          <ScissorsIcon weight="fill" color={p.line} size={256} />
        </svg>
      </g>

      {/* connector arc down to the short link */}
      <path d={`M${cutX - 80},150 C${cutX - 90},196 ${cardX - 30},200 ${cardX - 4},238`} fill="none" stroke={p.line} strokeWidth={1.6} strokeDasharray="1 6" strokeLinecap="round" />
      <path d={`M${cardX - 14},230 L${cardX - 2},240 L${cardX - 2},226`} fill="none" stroke={p.line} strokeWidth={1.6} strokeLinejoin="round" />

      {/* short link card */}
      <rect x={cardX + 7} y={213} width={cardW} height={84} fill={hexA('#000000', 0.3)} />
      <rect x={cardX} y={206} width={cardW} height={84} fill={p.background} stroke={p.line} strokeWidth={2.4} />
      <text x={320} y={248 + slugFs * 0.45} textAnchor="middle" fill={p.textColor} fontFamily={FONTS.pressstart} fontSize={slugFs}>
        {p.shortUrl}
      </text>

      {/* SAFE stamp */}
      {p.stamp && (
        <g transform={`translate(${cardX + cardW - 6} 206) rotate(-12)`}>
          <circle r={38} fill={p.pop} />
          <circle r={31} fill="none" stroke={p.background} strokeWidth={1.6} strokeDasharray="3 3" />
          <path d="M-13,-10 L-4,-1 L13,-18" fill="none" stroke={p.background} strokeWidth={5} strokeLinecap="square" />
          <text y={18} textAnchor="middle" fill={p.background} fontFamily={FONTS.pressstart} fontSize={11}>
            {p.stamp.slice(0, 5).toUpperCase()}
          </text>
        </g>
      )}

      {!compact && (
        <>
          <Dim x1={cardX} x2={cardX + cardW} y={318} tick={-14} label={shortChars} p={p} fs={10} />
          <Chip x={26} y={350} label={p.chip1} p={p} fs={10} />
          <Chip x={604} y={350} label={p.chip2} p={p} anchor="end" fs={10} />
        </>
      )}
    </svg>
  );
}

export default function ShortenSafelyLaunch(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);

  const pad = stacked ? W * 0.07 : Math.max(W * 0.05, H * 0.09);
  // Panel box keeps the SVG's aspect (640×420, or 640×290 for the strip).
  const pAspect = strip ? 640 / 290 : 640 / 420;
  const panelW = stacked ? Math.min(W - pad * 2, H * 0.44 * pAspect) : strip ? Math.min(W * 0.42, (H - pad * 1.2) * pAspect) : Math.min(W * 0.48, (H - pad * 2) * pAspect);
  const panelH = panelW / pAspect;
  const panelX = stacked ? (W - panelW) / 2 : W - pad - panelW;
  const panelY = stacked ? H * 0.05 : (H - panelH) / 2;

  const colW = stacked ? W - pad * 2 : panelX - pad * 1.7;
  const heroLen = Math.max(4, p.hero.length);
  const hero = Math.min(stacked ? H * 0.12 : H * (strip ? 0.42 : 0.3), (colW / heroLen) * 1.25);
  const head = Math.min(stacked ? W * 0.046 : H * (strip ? 0.1 : 0.074), colW / 11.5);
  const small = Math.max(Math.round(head * 0.4), 12);

  const gridMinor = Math.round(Math.min(W, H) / 24);
  const gridColor = hexA(p.accent2, dark ? 0.16 : 0.22);
  const gridMajor = hexA(p.accent2, dark ? 0.3 : 0.35);
  const grid: CSSProperties = {
    position: 'absolute',
    inset: 0,
    backgroundImage: [
      `linear-gradient(${gridMajor} 1px, transparent 1px)`,
      `linear-gradient(90deg, ${gridMajor} 1px, transparent 1px)`,
      `linear-gradient(${gridColor} 1px, transparent 1px)`,
      `linear-gradient(90deg, ${gridColor} 1px, transparent 1px)`,
    ].join(','),
    backgroundSize: `${gridMinor * 5}px ${gridMinor * 5}px, ${gridMinor * 5}px ${gridMinor * 5}px, ${gridMinor}px ${gridMinor}px, ${gridMinor}px ${gridMinor}px`,
    maskImage: 'radial-gradient(ellipse 90% 90% at 50% 50%, black 40%, transparent 100%)',
    WebkitMaskImage: 'radial-gradient(ellipse 90% 90% at 50% 50%, black 40%, transparent 100%)',
  };

  const label: CSSProperties = { fontFamily: FONTS.pressstart, fontSize: small * 0.85, letterSpacing: '0.06em', textTransform: 'uppercase', lineHeight: 1.6 };

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.textColor }}>
      <Backdrop
        base={p.background}
        grid={false}
        lift={dark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.5)'}
        glows={[
          { x: panelX + panelW / 2, y: panelY + panelH / 2, size: Math.max(panelW, panelH) * 1.8, color: hexA(p.accent2, dark ? 0.35 : 0.25), opacity: 0.8 },
          { x: pad, y: H, size: Math.max(W, H) * 0.7, color: hexA(p.line, dark ? 0.08 : 0.1), opacity: 0.8 },
        ]}
        grain={dark ? 0.06 : 0.035}
        vignette={dark ? 0.45 : 0.08}
      >
        <div style={grid} />
      </Backdrop>

      {/* title block corner, like an engineering sheet */}
      {!strip && !stacked && (
        <div
          style={{
            position: 'absolute',
            right: pad * 0.5,
            bottom: pad * 0.35,
            display: 'flex',
            border: `1px solid ${hexA(p.line, 0.5)}`,
            ...label,
            fontSize: Math.max(9, small * 0.6),
            color: hexA(p.textColor, 0.75),
          }}
        >
          <span style={{ padding: '0.5em 0.9em', borderRight: `1px solid ${hexA(p.line, 0.5)}` }}>SHEET 01</span>
          <span style={{ padding: '0.5em 0.9em' }}>{p.shortUrl.split('/')[0].toUpperCase()}</span>
        </div>
      )}

      <div style={{ position: 'absolute', left: panelX, top: panelY, width: panelW, height: panelH }}>
        <Panel p={p} compact={strip} />
      </div>

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked
            ? { top: panelY + panelH + H * 0.04, bottom: pad * 0.6, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }
            : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2.4, marginBottom: small, objectFit: 'contain', alignSelf: 'flex-start' }} />}
        {!strip && (
          <div style={{ ...label, color: p.accent2, display: 'flex', alignItems: 'center', gap: small * 0.6 }}>
            <span style={{ width: small * 0.6, height: small * 0.6, background: p.pop, flex: 'none' }} />
            {p.eyebrow}
          </div>
        )}
        <div style={{ fontFamily: FONTS.nabla, fontSize: hero, lineHeight: 1, marginTop: strip ? 0 : small * 0.6, marginLeft: -hero * 0.03, whiteSpace: 'nowrap' }}>{p.hero}</div>
        <div
          style={{
            fontFamily: FONTS.rubikmono,
            fontSize: head,
            lineHeight: 1.12,
            letterSpacing: '-0.01em',
            textTransform: 'uppercase',
            marginTop: small * (strip ? 0.3 : 0.5),
            maxWidth: colW,
          }}
        >
          {p.headline}
        </div>
        {!strip && p.body && (
          <div style={{ fontFamily: FONTS.rubikmono, fontSize: Math.max(12, small * 0.92), lineHeight: 1.55, opacity: 0.82, marginTop: small * 0.9, maxWidth: colW * 0.92, textTransform: 'uppercase' }}>{p.body}</div>
        )}
        {p.cta && (
          <div style={{ display: 'flex', marginTop: small * (strip ? 0.8 : 1.4) }}>
            <span
              style={{
                ...label,
                fontSize: small * 0.82,
                padding: `${small * 0.8}px ${small * 1.2}px`,
                color: dark ? p.background : '#FFFFFF',
                background: dark ? p.line : p.textColor,
                boxShadow: `${small * 0.3}px ${small * 0.3}px 0 ${hexA('#000000', 0.35)}`,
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
