import type { CSSProperties } from 'react';
import { z } from 'zod';
import { color, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { FilmOverlay, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Ship the Binary',
  description:
    'Launch banner for Punt: a huge VT323 headline in riso pink and navy beside a misregistered terminal window running `punt deploy`, a crossed-out Dockerfile stamp and halftone dots.',
  tags: ['hero', 'launch', 'social', 'developer', 'deploy', 'riso'],
};

export const schema = z.object({
  eyebrow: text().default('Punt 1.0 · public beta'),
  line1: text('Headline line 1').default('Ship the binary.'),
  line2: text('Headline line 2').default('Skip the YAML.'),
  body: textarea().default('C, C++, Rust and Node apps go live on bare metal in about 40 seconds. No Docker. No Kubernetes.'),
  cta: text('Button (empty to hide)').default('Start free'),
  command: text('Command chip').default('$ punt deploy'),
  windowTitle: text('Window title').default('~/acme-api — punt'),
  logs: textarea('Terminal lines (one per line)').default(
    '$ punt deploy ./target/release/api\n› detected rust · x86_64-linux-gnu\n› upload 8.2 MB binary ....... ok\n› fra-1 ✓   iad-1 ✓   sin-1 ✓\n✓ live at api.acme.run in 38s',
  ),
  stamp: text('Stamp (empty to hide)').default('DOCKERFILE'),
  background: color('Paper').default('#F4EFE6'),
  surface: color('Window').default('#EAE2D3'),
  ink: color('Ink').default('#1F2A6B'),
  accent: color('Fluoro pink').default('#FF48B0'),
  accent2: color('Riso blue').default('#0078BF'),
  pop: color('Cursor').default('#FFE800'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  blueprint: { background: '#0F3B8C', surface: '#134AA8', ink: '#EAF2FF', accent: '#FFDD00', accent2: '#7FB2FF', pop: '#FFDD00' },
  acid: { background: '#0B0B0B', surface: '#1A1A1A', ink: '#F0FFE0', accent: '#C6FF00', accent2: '#FF00E5', pop: '#00F0FF', line2: 'Skip the cluster.' },
  bauhaus: { background: '#F2EBDD', surface: '#E4D9C4', ink: '#111111', accent: '#D9381E', accent2: '#1D4E9E', pop: '#F2B90F' },
  'cpp launch': {
    eyebrow: 'Now with C++20 modules',
    line1: 'make && punt.',
    line2: 'That’s the pipeline.',
    logs: '$ punt deploy ./build/gameserver\n› detected c++ · clang 18 · static\n› upload 14.6 MB binary ...... ok\n› ams-1 ✓   ord-1 ✓\n✓ live at play.orbitfall.gg in 41s',
    windowTitle: '~/orbitfall — punt',
    stamp: 'K8S',
  },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
};

/** Halftone field: dots on a grid, masked to fade out from a centre. */
function Halftone({ x, y, r, size, colorHex, opacity }: { x: number; y: number; r: number; size: number; colorHex: string; opacity: number }) {
  const mask = `radial-gradient(circle at 50% 50%, black 0%, rgba(0,0,0,0.6) 40%, transparent 70%)`;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        backgroundImage: `radial-gradient(circle, ${colorHex} ${size * 0.32}px, transparent ${size * 0.34}px)`,
        backgroundSize: `${size}px ${size}px`,
        opacity,
        maskImage: mask,
        WebkitMaskImage: mask,
        mixBlendMode: 'multiply',
      }}
    />
  );
}

function Terminal({ x, y, w, lines, f, p, maxLines }: { x: number; y: number; w: number; lines: string[]; f: number; p: P; maxLines: number }) {
  const shown = lines.length > maxLines ? [lines[0], ...lines.slice(lines.length - (maxLines - 1))] : lines;
  const bar = f * 2.1;
  const pad = f * 1.1;
  const h = bar + pad * 2 + shown.length * f * 1.55;
  const off = f * 0.7;
  const dark = isDark(p.background);
  const blend: CSSProperties['mixBlendMode'] = dark ? 'screen' : 'multiply';
  return (
    <>
      {/* misregistered riso plates behind the window */}
      <div style={{ position: 'absolute', left: x + off * 1.6, top: y + off * 1.6, width: w, height: h, background: p.accent, mixBlendMode: blend, borderRadius: f * 0.4 }} />
      <div style={{ position: 'absolute', left: x - off * 0.6, top: y + off * 0.5, width: w, height: h, border: `${Math.max(2, f * 0.14)}px solid ${p.accent2}`, mixBlendMode: blend, borderRadius: f * 0.4, opacity: 0.85 }} />
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: w,
          height: h,
          background: p.surface,
          border: `${Math.max(2, f * 0.14)}px solid ${p.ink}`,
          borderRadius: f * 0.4,
          overflow: 'hidden',
          fontFamily: FONTS.mono,
          color: p.ink,
        }}
      >
        <div style={{ height: bar, display: 'flex', alignItems: 'center', gap: f * 0.45, padding: `0 ${pad}px`, borderBottom: `${Math.max(2, f * 0.14)}px solid ${p.ink}`, background: hexA(p.accent2, 0.16) }}>
          {[p.accent, p.pop, p.accent2].map((c, i) => (
            <span key={i} style={{ width: f * 0.6, height: f * 0.6, borderRadius: '50%', background: c, border: `${Math.max(1, f * 0.08)}px solid ${p.ink}` }} />
          ))}
          <span style={{ marginLeft: f * 0.6, fontFamily: FONTS.silkscreen, fontSize: f * 0.72, letterSpacing: '0.08em', whiteSpace: 'nowrap', overflow: 'hidden' }}>{p.windowTitle}</span>
        </div>
        <div style={{ padding: pad, fontSize: f, lineHeight: 1.55, whiteSpace: 'pre' }}>
          {shown.map((l, i) => {
            const isCmd = l.startsWith('$');
            const ok = l.startsWith('✓');
            const last = i === shown.length - 1;
            return (
              <div key={i} style={{ color: isCmd ? p.ink : ok ? p.ink : hexA(p.ink, 0.72), fontWeight: isCmd || ok ? 700 : 400, overflow: 'hidden', textOverflow: 'clip' }}>
                {isCmd ? <span style={{ color: p.accent }}>$</span> : null}
                {isCmd ? l.slice(1) : ok ? <span style={{ background: hexA(p.pop, 0.9), color: dark ? p.background : p.ink, padding: `0 ${f * 0.2}px` }}>{l}</span> : l}
                {last && <span style={{ display: 'inline-block', width: f * 0.62, height: f * 1.1, marginLeft: f * 0.3, verticalAlign: 'text-bottom', background: p.pop, outline: `${Math.max(1, f * 0.08)}px solid ${p.ink}` }} />}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

/** Rubber stamp: a word in a box with a hand-drawn "no" slash, slightly rotated. */
function Stamp({ cx, cy, s, label, p }: { cx: number; cy: number; s: number; label: string; p: P }) {
  if (!label) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: cx,
        top: cy,
        translate: '-50% -50%',
        rotate: '-9deg',
        padding: `${s * 0.35}px ${s * 0.6}px`,
        border: `${s * 0.16}px solid ${p.accent}`,
        borderRadius: s * 0.25,
        fontFamily: FONTS.silkscreen,
        fontWeight: 700,
        fontSize: s,
        letterSpacing: '0.06em',
        color: p.accent,
        background: hexA(p.background, 0.85),
        whiteSpace: 'nowrap',
      }}
    >
      {label}
      <div style={{ position: 'absolute', left: '-6%', right: '-6%', top: '50%', height: s * 0.2, background: p.ink, rotate: '-8deg', borderRadius: s }} />
    </div>
  );
}

export default function ShipTheBinary(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);
  const lines = p.logs.split('\n').filter((l) => l.trim().length > 0);
  const longest = Math.max(20, ...lines.map((l) => l.length));

  const pad = stacked ? W * 0.08 : Math.max(W * 0.05, H * 0.1);
  const colW = stacked ? W - pad * 2 : W * (strip ? 0.46 : 0.48);
  const headChars = Math.max(p.line1.length, p.line2.length, 8);
  // VT323 is ~0.42em per character.
  const head = Math.min(stacked ? W * 0.12 : H * (strip ? 0.24 : 0.16), (colW / headChars) * 2.3);
  const small = Math.max(16, Math.min(head * 0.24, stacked ? W * 0.026 : H * (strip ? 0.05 : 0.042)));

  // Terminal: right column (or top when stacked); font from its width.
  const winW = stacked ? W * 0.76 : strip ? W * 0.4 : W * 0.4;
  const maxLines = strip ? 3 : lines.length;
  const f = Math.min(winW / (longest * 0.62 + 2.6), stacked ? H * 0.024 : H * (strip ? 0.062 : 0.034));
  const winH = f * 2.1 + f * 2.2 + Math.min(lines.length, maxLines) * f * 1.55;
  const winX = stacked ? (W - winW) / 2 - f * 0.5 : W - pad - winW - f;
  const winY = stacked ? H * 0.08 : (H - winH) / 2 - f * 0.4;

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.background, color: p.ink, fontFamily: FONTS.mono }}>
      {/* paper: fine dot grid, big halftone blobs in the two inks */}
      <div style={{ position: 'absolute', inset: 0, backgroundImage: `radial-gradient(circle, ${hexA(p.ink, dark ? 0.14 : 0.09)} 1px, transparent 1.6px)`, backgroundSize: `${Math.round(Math.min(W, H) / 40)}px ${Math.round(Math.min(W, H) / 40)}px` }} />
      <Halftone x={stacked ? W * 0.9 : W * 0.78} y={stacked ? H * 0.12 : H * 0.18} r={Math.max(W, H) * 0.32} size={Math.max(10, Math.min(W, H) / 30)} colorHex={p.accent} opacity={dark ? 0.35 : 0.55} />
      <Halftone x={stacked ? W * 0.05 : W * 0.06} y={H * 0.98} r={Math.max(W, H) * 0.28} size={Math.max(9, Math.min(W, H) / 36)} colorHex={p.accent2} opacity={dark ? 0.35 : 0.45} />

      <Terminal x={winX} y={winY} w={winW} lines={lines} f={f} p={p} maxLines={maxLines} />
      {!strip && <Stamp cx={winX + winW * (stacked ? 0.9 : 0.86)} cy={winY + winH + f * 1.2} s={Math.max(14, f * 1.25)} label={p.stamp} p={p} />}

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { top: winY + winH + H * 0.07 } : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: small * 0.8 }}>
          {p.logo && <img src={p.logo} alt="" style={{ height: small * 2, objectFit: 'contain' }} />}
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: small * 0.5, fontFamily: FONTS.silkscreen, fontSize: small * 0.82, letterSpacing: '0.14em', textTransform: 'uppercase', color: p.ink, background: p.pop, padding: `${small * 0.25}px ${small * 0.6}px`, border: `2px solid ${p.ink}` }}>
            {p.eyebrow}
          </span>
        </div>
        <div style={{ position: 'relative', marginTop: small * 0.6, fontFamily: FONTS.vt323, fontSize: Math.round(head), lineHeight: 0.9, letterSpacing: '-0.01em', whiteSpace: 'nowrap' }}>
          {/* riso overprint: blue plate knocked off-register under the navy/pink */}
          <div style={{ position: 'absolute', left: head * 0.045, top: head * 0.04, color: p.accent2, mixBlendMode: dark ? 'screen' : 'multiply', opacity: 0.75 }}>
            <div>{p.line1}</div>
            <div>{p.line2}</div>
          </div>
          <div style={{ position: 'relative', color: p.ink }}>{p.line1}</div>
          <div style={{ position: 'relative', color: p.accent, mixBlendMode: dark ? 'normal' : 'multiply' }}>{p.line2}</div>
        </div>
        {!strip && <div style={{ fontSize: small * 1.05, lineHeight: 1.5, marginTop: small * 0.9, maxWidth: colW * 0.92, color: p.ink }}>{p.body}</div>}
        <div style={{ display: 'flex', alignItems: 'center', gap: small * 0.9, marginTop: small * (strip ? 0.7 : 1.3), flexWrap: 'wrap' }}>
          {p.cta && (
            <span style={{ fontFamily: FONTS.silkscreen, fontWeight: 700, fontSize: small * 0.95, letterSpacing: '0.06em', color: dark ? p.background : p.background, background: p.ink, padding: `${small * 0.6}px ${small * 1.1}px`, boxShadow: `${small * 0.3}px ${small * 0.3}px 0 ${p.accent}` }}>
              {p.cta} →
            </span>
          )}
          {p.command && !strip && (
            <span style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: small * 0.95, color: p.ink, padding: `${small * 0.5}px ${small * 0.8}px`, border: `2px dashed ${p.ink}`, whiteSpace: 'nowrap' }}>{p.command}</span>
          )}
        </div>
      </div>
      <FilmOverlay grain={0.07} vignette={dark ? 0.4 : 0.06} />
    </div>
  );
}
