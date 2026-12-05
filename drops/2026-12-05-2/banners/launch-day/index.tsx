import { z } from 'zod';
import { color, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { FilmOverlay, displayFace, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Launch Day',
  description:
    'Launch banner for Recto: a huge Bodoni italic headline beside a tilted riso-printed page (typed notes, a highlighter swipe, a pink caret and a misregistered blue under-print) with a "Free · no sign-up" stamp.',
  tags: ['launch', 'hero', 'social', 'notes', 'riso', 'editorial'],
};

export const schema = z.object({
  eyebrow: text().default('No. 01 — one page, right now'),
  headline: text('Headline line 1').default('Write it down.'),
  headline2: text('Headline line 2 (accent)').default('Right now.'),
  body: textarea().default('Recto is a single page in your browser. No sign-up, no folders. It saves on your device as you type.'),
  cta: text('Button (empty to hide)').default('Open a page'),
  shortcut: text('Shortcut chip (empty to hide)').default('⌘ N'),
  url: text('URL').default('recto.page'),
  note1: text('Page line 1').default('call mum back — 6pm'),
  note2: text('Page line 2 (highlighted)').default('oat milk, lemons, foil'),
  note3: text('Page line 3').default('wifi: tealeaf-4471'),
  stamp: text('Stamp').default('Free · No sign-up'),
  background: color().default('#F4EFE6'),
  paper: color('Page').default('#FBF8F2'),
  ink: color('Ink').default('#1F2A6B'),
  accent: color('Accent (pink)').default('#FF48B0'),
  accent2: color('Overprint (blue)').default('#0078BF'),
  pop: color('Highlighter').default('#FFE800'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  candy: { background: '#FDF3F8', paper: '#FFFFFF', ink: '#3A1F4A', accent: '#FF7EB6', accent2: '#8A7BFF', pop: '#4FD1C5', stamp: 'Free forever' },
  'ink & gold': { background: '#0D0D0F', paper: '#F3EDE2', ink: '#F3EDE2', accent: '#C9A45C', accent2: '#6E6A62', pop: '#E8D9B5', eyebrow: 'The notepad, edited' },
  frost: { background: '#E9EEF1', paper: '#FFFFFF', ink: '#17242E', accent: '#E4572E', accent2: '#2F6F8F', pop: '#A7C4D4', headline: 'One page.', headline2: 'That’s it.' },
  'mid-century': { background: '#F4E9D8', paper: '#FFF9EE', ink: '#2E2A24', accent: '#D96C3D', accent2: '#2C7873', pop: '#E9B44C', note1: 'pick up the dry cleaning', note2: 'Dana: 0412 889 120', note3: 'book flights by Fri' },
  minimal: { shortcut: '', stamp: '', eyebrow: 'Recto', body: 'One page for whatever you need to write down right now.' },
};

type P = z.infer<typeof schema> & BannerSize;

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

/** The hero: one tilted sheet with a misregistered blue under-print. */
function Page({ x, y, w, p, showStamp }: { x: number; y: number; w: number; p: P; showStamp: boolean }) {
  const h = w * 1.28;
  const ear = w * 0.16;
  const fs = w * 0.072;
  const lineGap = fs * 2.05;
  const padX = w * 0.12;
  const clip = `polygon(0 0, ${w - ear}px 0, 100% ${ear}px, 100% 100%, 0 100%)`;
  const lines = [p.note1, p.note2, p.note3];
  const top = h * 0.22;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, rotate: '4deg' }}>
      {/* big riso discs behind the page, overprinting each other */}
      <div style={{ position: 'absolute', left: -w * 0.24, top: h * 0.5, width: w * 0.76, height: w * 0.76, borderRadius: '50%', background: p.accent, mixBlendMode: 'multiply', opacity: 0.92 }} />
      <div style={{ position: 'absolute', left: w * 0.58, top: -w * 0.16, width: w * 0.56, height: w * 0.56, borderRadius: '50%', background: p.accent2, mixBlendMode: 'multiply', opacity: 0.85 }} />
      {/* misregistered under-print */}
      <div style={{ position: 'absolute', left: -w * 0.045, top: w * 0.04, width: w, height: h, background: p.accent2, clipPath: clip, mixBlendMode: 'multiply', opacity: 0.9 }} />
      {/* the sheet */}
      <div style={{ position: 'absolute', inset: 0, background: p.paper, clipPath: clip, boxShadow: '0 0 0 1px rgba(0,0,0,0.04)' }}>
        {/* faint ruled lines */}
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: padX, right: padX, top: top + fs * 0.35 + i * lineGap, height: Math.max(1, w * 0.003), background: hexA(lum(p.paper) > 128 ? '#1F2A6B' : '#ffffff', 0.08) }} />
        ))}
        <div style={{ position: 'absolute', left: padX, top: h * 0.08, fontFamily: FONTS.italiana, fontSize: fs * 0.62, letterSpacing: '0.32em', textTransform: 'uppercase', color: hexA(lum(p.paper) > 128 ? '#1F2A6B' : '#ffffff', 0.55) }}>
          Today · Fri 5 Dec
        </div>
        {lines.map((l, i) => (
          <div key={i} style={{ position: 'absolute', left: padX, top: top + i * lineGap - fs * 0.95, fontFamily: FONTS.familjen, fontWeight: 500, fontSize: fs, color: lum(p.paper) > 128 ? (lum(p.ink) < 128 ? p.ink : '#1F1B16') : p.paper, whiteSpace: 'nowrap' }}>
            {i === 1 && <span style={{ position: 'absolute', left: -fs * 0.2, right: -fs * 0.3, top: fs * 0.18, height: fs * 1.05, background: p.pop, mixBlendMode: 'multiply', rotate: '-1deg' }} />}
            <span style={{ position: 'relative' }}>{l}</span>
            {i === 2 && <span style={{ display: 'inline-block', width: Math.max(2, fs * 0.13), height: fs * 1.25, background: p.accent, marginLeft: fs * 0.18, verticalAlign: '-0.22em' }} />}
          </div>
        ))}
        {/* dog-ear fold */}
        <div style={{ position: 'absolute', right: 0, top: 0, width: ear, height: ear, background: `linear-gradient(225deg, transparent 50%, ${hexA('#000000', 0.08)} 50%, ${hexA('#000000', 0.03)} 100%)` }} />
      </div>
      {showStamp && p.stamp && (
        <div
          style={{
            position: 'absolute',
            right: -w * 0.12,
            bottom: h * 0.06,
            width: w * 0.42,
            height: w * 0.42,
            borderRadius: '50%',
            border: `${Math.max(1.5, w * 0.008)}px solid ${p.accent}`,
            boxShadow: `inset 0 0 0 ${w * 0.018}px ${p.paper}, inset 0 0 0 ${w * 0.024}px ${p.accent}`,
            display: 'grid',
            placeItems: 'center',
            textAlign: 'center',
            rotate: '-16deg',
            color: p.accent,
            fontFamily: FONTS.familjen,
            fontWeight: 700,
            fontSize: w * 0.046,
            lineHeight: 1.3,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            padding: w * 0.06,
            background: hexA(p.paper, 0.6),
            mixBlendMode: 'multiply',
          }}
        >
          {p.stamp}
        </div>
      )}
    </div>
  );
}

export default function LaunchDay(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = lum(p.background) < 110;
  const ink = p.ink;

  const pad = stacked ? W * 0.08 : strip ? H * 0.16 : Math.max(W * 0.06, H * 0.1);
  const pageW = stacked ? Math.min(W * 0.44, H * 0.3) : strip ? H * 0.6 : Math.min(H * 0.56, W * 0.3);
  const pageH = pageW * 1.28;
  const pageX = stacked ? (W - pageW) / 2 + pageW * 0.04 : W - pad - pageW * (strip ? 1.3 : 1.08);
  const pageY = stacked ? H * 0.06 : strip ? H * 0.12 : (H - pageH) / 2;

  const colW = stacked ? W - pad * 2 : pageX - pad - (strip ? H * 0.3 : W * 0.06);
  const longest = Math.max(p.headline.length, p.headline2.length, 8);
  const head = Math.min(stacked ? W * 0.105 : H * (strip ? 0.22 : 0.15), (colW / longest) * 2.0);
  const small = Math.max(stacked ? W * 0.026 : strip ? H * 0.05 : H * 0.034, 13);
  const center = stacked;

  const offset = Math.max(2, head * 0.035);
  const headStyle = { ...displayFace('bodoni', { italic: true }), fontSize: head, lineHeight: 0.98, letterSpacing: '-0.025em', whiteSpace: 'nowrap' as const };

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.background, color: ink, fontFamily: FONTS.familjen }}>
      {/* paper: soft light falloff + a halftone dot field in the overprint colour */}
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 70% 80% at 30% 40%, ${hexA('#ffffff', dark ? 0.04 : 0.5)} 0%, transparent 70%)` }} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(circle, ${hexA(p.accent2, dark ? 0.22 : 0.16)} ${Math.max(1, H * 0.0028)}px, transparent ${Math.max(1.6, H * 0.0034)}px)`,
          backgroundSize: `${Math.round(H / 34)}px ${Math.round(H / 34)}px`,
          maskImage: 'linear-gradient(115deg, transparent 35%, black 75%)',
          WebkitMaskImage: 'linear-gradient(115deg, transparent 35%, black 75%)',
        }}
      />

      <Page x={pageX} y={pageY} w={pageW} p={p} showStamp={!strip} />

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked
            ? { top: pageY + pageH + H * 0.045, textAlign: 'center' as const, display: 'flex', flexDirection: 'column' as const, alignItems: 'center' }
            : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2, marginBottom: small * 0.8, objectFit: 'contain', alignSelf: center ? 'center' : 'flex-start' }} />}
        <div style={{ fontFamily: FONTS.italiana, fontSize: small * 0.95, letterSpacing: '0.34em', textTransform: 'uppercase', color: ink, opacity: 0.85 }}>{p.eyebrow}</div>
        <div style={{ marginTop: small * 0.7, position: 'relative' }}>
          <div style={{ ...headStyle, color: ink }}>{p.headline}</div>
          {/* accent line: pink over a slipped blue plate, multiplied like a riso misprint */}
          <div style={{ position: 'relative' }}>
            <div style={{ ...headStyle, color: p.accent2, position: 'absolute', left: offset * 1.6, top: offset, mixBlendMode: dark ? 'screen' : 'multiply', opacity: 0.9, width: '100%' }}>{p.headline2}</div>
            <div style={{ ...headStyle, color: p.accent, position: 'relative', mixBlendMode: dark ? 'normal' : 'multiply' }}>{p.headline2}</div>
          </div>
        </div>
        {!strip && <div style={{ fontSize: small * 1.08, lineHeight: 1.45, marginTop: small * 0.9, maxWidth: center ? colW * 0.86 : Math.min(colW * 0.86, head * 6.5), opacity: 0.88 }}>{p.body}</div>}
        {(p.cta || p.shortcut) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: small * 0.8, marginTop: small * (strip ? 0.7 : 1.3), justifyContent: center ? 'center' : 'flex-start' }}>
            {p.cta && (
              <span style={{ padding: `${small * 0.62}px ${small * 1.3}px`, borderRadius: 999, background: dark ? p.accent : ink, color: dark ? p.background : p.background, fontWeight: 700, fontSize: small * 0.95, whiteSpace: 'nowrap', boxShadow: `${small * 0.22}px ${small * 0.22}px 0 ${p.accent}` }}>
                {p.cta} →
              </span>
            )}
            {p.shortcut && (
              <span style={{ padding: `${small * 0.5}px ${small * 0.8}px`, borderRadius: small * 0.4, border: `1px solid ${hexA(dark ? '#ffffff' : ink, 0.3)}`, fontSize: small * 0.85, fontWeight: 500, whiteSpace: 'nowrap', background: hexA(dark ? '#ffffff' : '#ffffff', dark ? 0.06 : 0.5) }}>
                {p.shortcut}
              </span>
            )}
            {!strip && !stacked && p.url && <span style={{ fontSize: small * 0.85, opacity: 0.7, whiteSpace: 'nowrap' }}>{p.url}</span>}
          </div>
        )}
      </div>

      <FilmOverlay grain={dark ? 0.08 : 0.07} vignette={dark ? 0.4 : 0.06} />
    </div>
  );
}
