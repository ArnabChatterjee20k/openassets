import { z } from 'zod';
import { color, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Grain, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Look at the Lens',
  description:
    'Launch banner for Eyeline: a big laptop screen with the notch dropped into a teleprompter, the current script line lit under a red tally light, a red eyeline rule across the whole layout and a handwritten "your eyes stay here" note.',
  tags: ['hero', 'social', 'launch', 'teleprompter', 'eyeline'],
};

export const schema = z.object({
  eyebrow: text().default('New for macOS · Eyeline 1.0'),
  headline: text().default('Read your script. Keep eye contact.'),
  body: textarea().default('Your script scrolls in the MacBook notch, right under the camera, at the pace you speak. Nobody on the call can see it.'),
  cta: text('Button (empty to hide)').default('Get Eyeline · $24'),
  chip1: text('Chip 1').default('Scrolls at your pace'),
  chip2: text('Chip 2').default('Hidden on screen share'),
  note: text('Handwritten note').default('your eyes stay here'),
  linePrev: text('Script: previous line').default("Hi, I'm Dana, and this is"),
  lineNow: text('Script: current line').default('the fastest way to record'),
  lineNext: text('Script: next line').default('a demo without a retake.'),
  background: color().default('#F5F5F0'),
  surface: color('Screen').default('#E6E6E1'),
  ink: color('Ink / notch').default('#0A0A0A'),
  accent: color('Tally red').default('#E3000F'),
  muted: color('Muted').default('#8C8C88'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  frost: { background: '#E9EEF1', surface: '#D3DDE3', ink: '#17242E', accent: '#2F6F8F', muted: '#7E95A3', headline: 'Look at the lens, not the notes.' },
  'ink-gold': { background: '#0D0D0F', surface: '#1C1C20', ink: '#F3EDE2', accent: '#C9A45C', muted: '#6E6A62', cta: 'Download free trial' },
  brutal: { background: '#FFFDF2', surface: '#FFE45C', ink: '#000000', accent: '#FF5C8A', muted: '#5C8AFF', headline: 'No more reading off-screen.', chip2: 'Works in Zoom, Meet, Loom' },
  minimal: { chip1: '', chip2: '', cta: '', body: '', eyebrow: 'Eyeline', note: '' },
};

type P = z.infer<typeof schema> & BannerSize;

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

/** The laptop screen with the notch prompter. (x, y) is the screen's top-left; it may run off the bottom. */
function Screen({ x, y, w, h, p }: { x: number; y: number; w: number; h: number; p: P }) {
  const dark = lum(p.background) < 120;
  const bezel = dark ? '#000000' : p.ink;
  const b = w * 0.018; // bezel
  const pw = Math.min(w * 0.56, 720);
  const ph = pw * 0.36;
  const px = x + w / 2 - pw / 2;
  const fs = ph * 0.15;
  const r = w * 0.03;
  return (
    <>
      {/* soft drop shadow */}
      <div style={{ position: 'absolute', left: x + w * 0.02, top: y + w * 0.04, width: w, height: h, borderRadius: r, background: hexA('#000000', dark ? 0.5 : 0.12), filter: `blur(${w * 0.03}px)` }} />
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, background: bezel, boxShadow: `inset 0 0 0 ${Math.max(1, w * 0.002)}px ${hexA('#ffffff', 0.18)}` }} />
      <div
        style={{
          position: 'absolute',
          left: x + b,
          top: y + b,
          width: w - 2 * b,
          height: h - 2 * b,
          borderRadius: r * 0.6,
          overflow: 'hidden',
          background: `linear-gradient(170deg, ${p.surface} 0%, ${hexA(p.surface, 0.85)} 100%)`,
        }}
      >
        {/* a call in progress: blurred participant tiles behind the prompter */}
        {[0, 1].map((i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: (w - 2 * b) * (0.08 + i * 0.44),
              top: ph + w * 0.08,
              width: (w - 2 * b) * 0.4,
              height: (w - 2 * b) * 0.26,
              borderRadius: w * 0.015,
              background: dark ? hexA('#ffffff', 0.06) : hexA(p.ink, 0.07),
              overflow: 'hidden',
            }}
          >
            <div style={{ position: 'absolute', left: '50%', top: '28%', width: w * 0.06, height: w * 0.06, marginLeft: -w * 0.03, borderRadius: '50%', background: hexA(p.muted, 0.6) }} />
            <div style={{ position: 'absolute', left: '50%', top: '62%', width: w * 0.13, height: w * 0.1, marginLeft: -w * 0.065, borderRadius: '50% 50% 0 0', background: hexA(p.muted, 0.6) }} />
          </div>
        ))}
      </div>
      {/* The notch prompter, hanging from the top bezel */}
      <div
        style={{
          position: 'absolute',
          left: px,
          top: y,
          width: pw,
          height: ph,
          background: '#0A0A0A',
          borderRadius: `0 0 ${ph * 0.16}px ${ph * 0.16}px`,
          boxShadow: `0 ${ph * 0.08}px ${ph * 0.25}px ${hexA('#000000', 0.3)}`,
          overflow: 'hidden',
          fontFamily: FONTS.outfit,
          fontWeight: 500,
          fontSize: fs,
          lineHeight: 1.3,
        }}
      >
        {/* lens + tally */}
        <div style={{ position: 'absolute', left: pw / 2 - ph * 0.11, top: ph * 0.07, width: ph * 0.08, height: ph * 0.08, borderRadius: '50%', background: '#1E2A3A', boxShadow: 'inset 0 0 0 1px #34465F' }} />
        <div style={{ position: 'absolute', left: pw / 2 + ph * 0.04, top: ph * 0.075, width: ph * 0.07, height: ph * 0.07, borderRadius: '50%', background: p.accent, boxShadow: `0 0 ${ph * 0.08}px ${p.accent}, 0 0 ${ph * 0.2}px ${hexA(p.accent, 0.6)}` }} />
        <div style={{ position: 'absolute', left: pw * 0.08, right: pw * 0.08, top: ph * 0.22, display: 'flex', flexDirection: 'column', gap: fs * 0.1 }}>
          <div style={{ color: '#6E6E6A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.linePrev}</div>
          <div style={{ color: '#F5F5F0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: fs * 1.12, fontWeight: 800 }}>{p.lineNow}</div>
          <div style={{ color: '#8C8C88', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.lineNext}</div>
        </div>
        {/* fade the bottom like a real scroll */}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: ph * 0.2, background: 'linear-gradient(transparent, #0A0A0A)' }} />
      </div>
    </>
  );
}

function Chip({ label, size, p }: { label: string; size: number; p: P }) {
  if (!label) return null;
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: size * 0.5,
        padding: `${size * 0.5}px ${size * 0.95}px`,
        borderRadius: 999,
        border: `${Math.max(1, size * 0.08)}px solid ${p.ink}`,
        fontFamily: FONTS.outfit,
        fontWeight: 500,
        fontSize: size,
        color: p.ink,
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ width: size * 0.5, height: size * 0.5, borderRadius: '50%', background: p.accent }} />
      {label}
    </span>
  );
}

export default function LookAtTheLens(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = lum(p.background) < 120;

  // Screen geometry
  const pad = stacked ? W * 0.07 : strip ? H * 0.14 : Math.max(W * 0.05, H * 0.08);
  const sw = stacked ? W - pad * 2 : strip ? W * 0.36 : W * 0.46;
  const sx = stacked ? pad : W - pad - sw;
  const sy = stacked ? H * 0.06 : strip ? H * 0.1 : H * 0.08;
  const sh = stacked ? H * 0.42 : H; // runs off the bottom in wide layouts
  const pw = Math.min(sw * 0.56, 720);
  const ph = pw * 0.36;
  const eyeY = sy + ph + Math.max(6, ph * 0.12); // the eyeline sits just under the prompter

  // Type scale
  const colW = stacked ? W - pad * 2 : sx - pad - W * 0.04;
  const head = stacked ? Math.min(W * 0.075, 96) : strip ? Math.min(H * 0.15, colW * 0.062) : Math.min(H * 0.125, colW * 0.13);
  const small = Math.max(head * 0.3, 14);
  const noteSize = Math.max(sw * 0.042, 18);

  // Wide layouts hang the copy off the eyeline: eyebrow above the rule, headline below it.
  const copyTop = stacked ? sy + sh + H * 0.045 : eyeY - small * 1.9;

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.background, color: p.ink, fontFamily: FONTS.outfit }}>
      {/* Swiss column grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `linear-gradient(90deg, ${hexA(dark ? '#ffffff' : p.ink, 0.05)} 1px, transparent 1px)`,
          backgroundSize: `${W / 12}px 100%`,
        }}
      />
      <div style={{ position: 'absolute', left: sx + sw / 2 - sw * 0.6, top: sy - sw * 0.3, width: sw * 1.2, height: sw * 0.9, borderRadius: '50%', background: `radial-gradient(circle, ${hexA(p.accent, dark ? 0.14 : 0.08)} 0%, transparent 65%)` }} />

      <Screen x={sx} y={sy} w={sw} h={sh} p={p} />

      {/* The eyeline: one red rule across the whole layout at camera height */}
      <div style={{ position: 'absolute', left: 0, width: W, top: eyeY, height: Math.max(2, H * 0.005), background: p.accent }} />
      <div style={{ position: 'absolute', left: sx + sw / 2 - Math.max(5, H * 0.012), top: eyeY - Math.max(4, H * 0.01), width: Math.max(10, H * 0.024), height: Math.max(10, H * 0.024), borderRadius: '50%', background: p.accent }} />

      {/* Handwritten note with a drawn arrow pointing up at the prompter */}
      {p.note && !strip && (
        <div
          style={{
            position: 'absolute',
            right: W - (sx + sw / 2 + pw / 2),
            top: eyeY + noteSize * 0.35,
            display: 'flex',
            alignItems: 'flex-end',
            gap: noteSize * 0.15,
            fontFamily: FONTS.caveat,
            fontWeight: 700,
            fontSize: noteSize,
            color: p.accent,
            lineHeight: 1,
            whiteSpace: 'nowrap',
            rotate: '-3deg',
          }}
        >
          {p.note}
          <svg width={noteSize * 1.1} height={noteSize * 1.1} viewBox="0 0 48 48" style={{ overflow: 'visible' }}>
            <path d="M8 44 C26 38 34 26 34 6" fill="none" stroke={p.accent} strokeWidth="4" strokeLinecap="round" />
            <path d="M24 14 L34 4 L42 16" fill="none" stroke={p.accent} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      )}

      {/* Copy */}
      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          top: copyTop,
          display: 'flex',
          flexDirection: 'column' as const,
        }}
      >
        {p.logo && (
          <img
            src={p.logo}
            alt=""
            style={{ position: stacked ? 'static' : 'absolute', bottom: '100%', height: small * 2.2, objectFit: 'contain', alignSelf: 'flex-start', marginBottom: small * 0.8 }}
          />
        )}
        <div style={{ fontFamily: FONTS.outfit, fontWeight: 500, fontSize: small * 0.82, lineHeight: 1.2, letterSpacing: '0.16em', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: small * 0.5 }}>
          <span style={{ width: small * 0.55, height: small * 0.55, borderRadius: '50%', background: p.accent }} />
          {p.eyebrow}
        </div>
        <div style={{ fontFamily: FONTS.fredoka, fontWeight: 600, fontSize: head, lineHeight: 0.98, letterSpacing: '-0.025em', marginTop: stacked ? small * 0.6 : small * 1.75 }}>{p.headline}</div>
        {!strip && p.body && <div style={{ fontSize: small * 1.05, lineHeight: 1.42, marginTop: small * 0.8, maxWidth: colW * 0.92, opacity: 0.82 }}>{p.body}</div>}
        {(p.chip1 || p.chip2) && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: small * 0.5, marginTop: small * 1 }}>
            <Chip label={p.chip1} size={small * 0.8} p={p} />
            {!strip && <Chip label={p.chip2} size={small * 0.8} p={p} />}
          </div>
        )}
        {p.cta && !strip && (
          <div style={{ marginTop: small * 1.1 }}>
            <span style={{ display: 'inline-block', padding: `${small * 0.6}px ${small * 1.2}px`, borderRadius: 999, background: p.ink, color: p.background, fontWeight: 800, fontSize: small * 0.95 }}>{p.cta}</span>
          </div>
        )}
      </div>
      <Grain opacity={dark ? 0.06 : 0.04} />
    </div>
  );
}
