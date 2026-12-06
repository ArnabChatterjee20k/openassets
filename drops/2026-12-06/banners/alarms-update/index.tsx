import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Alarms Update',
  description: 'Update banner for Lull 2.0: an editorial serif headline beside a phone lying on its charging dock, showing a cherry LED clock with an amber alarm dot, a sunrise glow and status chips.',
  tags: ['banner', 'launch', 'update', 'alarm', 'clock', 'social', 'lull'],
};

export const schema = z.object({
  eyebrow: text().default('Lull 2.0 · New'),
  headline: text().default('Your nightstand clock'),
  headlineItalic: text('Headline (italic line)').default('now wakes you up.'),
  body: textarea().default('Sunrise fade-in, gentle wake sounds and a snooze you can actually reach. Free for every Android on a charger.'),
  cta: text('Button (empty to hide)').default('Update on Google Play'),
  time: text('Clock time (H:MM)').default('6:45'),
  clockLine: text('Line under the clock').default('WED 9 DEC · 4°C · ALARM 6:45'),
  chip1: text('Chip 1').default('Alarm · 6:45 AM · Weekdays'),
  chip2: text('Chip 2').default('Charging · 82%'),
  font: font('Headline font').default('instrument'),
  background: color().default('#2A0A10'),
  surface: color('Dock / panels').default('#3F1019'),
  textColor: color('Text').default('#FFE8E0'),
  accent: color('LED / accent').default('#E3173E'),
  accent2: color('Sunrise glow').default('#F5C6AA'),
  pop: color('Alarm dot').default('#F7B32B'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  dusk: { background: '#2B1B2E', surface: '#45293F', textColor: '#FFE9D6', accent: '#FF8E5E', accent2: '#E5487A', pop: '#FFD27F' },
  'ink-gold': { background: '#0D0D0F', surface: '#1C1C20', textColor: '#F3EDE2', accent: '#C9A45C', accent2: '#6E6A62', pop: '#E8D9B5', font: 'bodoni', headlineItalic: 'now with alarms.' },
  'deep-sea': { background: '#021B26', surface: '#06303F', textColor: '#E6FFFA', accent: '#2EF2C4', accent2: '#1B7FA6', pop: '#FF7A59', time: '7:00', chip1: 'Alarm · 7:00 AM · Daily', clockLine: 'SAT 12 DEC · 9°C · ALARM 7:00' },
  sorbet: { background: '#FFEDE1', surface: '#FFD3C2', textColor: '#3D0E2A', accent: '#FF4F6D', accent2: '#FFB627', pop: '#7B2CBF' },
  minimal: { chip1: '', chip2: '', cta: '', eyebrow: 'Lull 2.0', body: 'Alarms are here.' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

// ---- seven-segment LED digits (viewBox units: one digit is 60 × 104) ----
const DIG: Record<string, string> = { '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg' };
const T = 12;
function seg(k: string) {
  const [x0, x1, y0, ym, y1] = [0, 60, 0, 52, 104];
  const h = (y: number) => `${x0 + T * 0.75},${y} ${x0 + T * 1.25},${y - T / 2} ${x1 - T * 1.25},${y - T / 2} ${x1 - T * 0.75},${y} ${x1 - T * 1.25},${y + T / 2} ${x0 + T * 1.25},${y + T / 2}`;
  const v = (x: number, ya: number, yb: number) => `${x},${ya + T * 0.75} ${x + T / 2},${ya + T * 1.25} ${x + T / 2},${yb - T * 1.25} ${x},${yb - T * 0.75} ${x - T / 2},${yb - T * 1.25} ${x - T / 2},${ya + T * 1.25}`;
  switch (k) {
    case 'a': return h(y0 + T / 2);
    case 'g': return h(ym);
    case 'd': return h(y1 - T / 2);
    case 'f': return v(x0 + T / 2, y0, ym);
    case 'e': return v(x0 + T / 2, ym, y1);
    case 'b': return v(x1 - T / 2, y0, ym);
    default: return v(x1 - T / 2, ym, y1);
  }
}

function LedClock({ time, color: c, height }: { time: string; color: string; height: number }) {
  const m = time.trim().match(/^(\d{1,2}):(\d{2})$/);
  const chars = m ? [...m[1].split(''), ':', ...m[2].split('')] : ['6', ':', '4', '5'];
  let x = 0;
  const items = chars.map((ch) => {
    const at = x;
    x += ch === ':' ? 34 : 76;
    return { ch, at };
  });
  const w = x - 16;
  return (
    <svg viewBox={`-6 -4 ${w + 12} 112`} height={height} style={{ display: 'block', overflow: 'visible', filter: `drop-shadow(0 0 ${height * 0.06}px ${hexA(c, 0.85)}) drop-shadow(0 0 ${height * 0.22}px ${hexA(c, 0.45)})` }}>
      <g transform="skewX(-7) translate(8 0)">
        {items.map(({ ch, at }, i) =>
          ch === ':' ? (
            <g key={i} fill={c}>
              <circle cx={at + 9} cy={32} r={6.5} />
              <circle cx={at + 9} cy={72} r={6.5} />
            </g>
          ) : (
            <g key={i} transform={`translate(${at} 0)`}>
              {'abcdefg'.split('').map((k) => (
                <polygon key={k} points={seg(k)} fill={c} opacity={DIG[ch]?.includes(k) ? 1 : 0.07} />
              ))}
            </g>
          ),
        )}
      </g>
    </svg>
  );
}

/** Phone lying on its dock, with the LED clock face. (x, y) is the phone's top-left. */
function DockedPhone({ x, y, w, p }: { x: number; y: number; w: number; p: P }) {
  const h = w * 0.49;
  const bez = w * 0.035;
  const dockH = h * 0.2;
  const dark = isDark(p.background);
  return (
    <>
      {/* sunrise glow + LED spill on the wall behind */}
      <div style={{ position: 'absolute', left: x - w * 0.35, top: y - h * 0.7, width: w * 1.7, height: h * 2.2, borderRadius: '50%', background: `radial-gradient(closest-side, ${hexA(p.accent, dark ? 0.35 : 0.22)}, transparent)` }} />
      {/* contact shadow + glow pool on the nightstand */}
      <div style={{ position: 'absolute', left: x - w * 0.12, top: y + h + dockH * 0.3, width: w * 1.24, height: dockH * 2.2, borderRadius: '50%', background: `radial-gradient(closest-side, ${hexA('#000000', dark ? 0.6 : 0.25)}, transparent)` }} />
      <div style={{ position: 'absolute', left: x + w * 0.1, top: y + h + dockH * 0.2, width: w * 0.8, height: dockH * 1.6, borderRadius: '50%', background: `radial-gradient(closest-side, ${hexA(p.accent, 0.4)}, transparent)`, mixBlendMode: dark ? 'screen' : 'multiply' }} />
      {/* dock */}
      <div
        style={{
          position: 'absolute',
          left: x + w * 0.06,
          top: y + h - dockH * 0.35,
          width: w * 0.88,
          height: dockH,
          borderRadius: dockH * 0.45,
          background: `linear-gradient(180deg, ${mixHex(p.surface, '#ffffff', 0.12)} 0%, ${p.surface} 45%, ${mixHex(p.surface, '#000000', 0.35)} 100%)`,
          boxShadow: `inset 0 1px 0 ${hexA('#ffffff', 0.18)}`,
        }}
      >
        {/* charge pips */}
        <div style={{ position: 'absolute', left: '50%', bottom: dockH * 0.22, translate: '-50% 0', display: 'flex', gap: dockH * 0.18 }}>
          {[1, 1, 1, 1, 0.25].map((o, i) => (
            <span key={i} style={{ width: dockH * 0.13, height: dockH * 0.13, borderRadius: '50%', background: p.accent, opacity: o, boxShadow: o === 1 ? `0 0 ${dockH * 0.3}px ${p.accent}` : undefined }} />
          ))}
        </div>
      </div>
      {/* phone body */}
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: w,
          height: h,
          borderRadius: h * 0.12,
          background: `linear-gradient(160deg, ${mixHex(p.textColor, '#ffffff', 0.4)} 0%, ${p.textColor} 40%, ${mixHex(p.textColor, '#000000', 0.18)} 100%)`,
          boxShadow: `0 ${h * 0.06}px ${h * 0.2}px rgba(0,0,0,0.45), inset 0 -2px 0 rgba(0,0,0,0.12)`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: bez,
            borderRadius: h * 0.08,
            overflow: 'hidden',
            background: `radial-gradient(ellipse 70% 70% at 45% 45%, ${mixHex('#14050A', p.accent, 0.12)} 0%, #0E0306 100%)`,
          }}
        >
          <div style={{ position: 'absolute', left: '10%', top: '17%' }}>
            <LedClock time={p.time} color={p.accent} height={h * 0.5} />
          </div>
          {/* alarm dot */}
          <span style={{ position: 'absolute', right: '8%', top: '17%', width: h * 0.055, height: h * 0.055, borderRadius: '50%', background: p.pop, boxShadow: `0 0 ${h * 0.05}px ${p.pop}, 0 0 ${h * 0.14}px ${hexA(p.pop, 0.6)}` }} />
          <div style={{ position: 'absolute', left: '10%', bottom: '11%', fontFamily: FONTS.spacemono, fontSize: h * 0.055, letterSpacing: '0.18em', color: p.accent, opacity: 0.6, whiteSpace: 'nowrap' }}>{p.clockLine}</div>
          {/* glass glare */}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.03) 32%, transparent 33%)' }} />
        </div>
        {/* camera dot */}
        <span style={{ position: 'absolute', left: bez * 0.32, top: '50%', width: bez * 0.36, height: bez * 0.36, translate: '0 -50%', borderRadius: '50%', background: '#1A0A0E' }} />
      </div>
    </>
  );
}

function mixHex(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

function Chip({ x, right, y, size, label, dot, p }: { x?: number; right?: number; y: number; size: number; label: string; dot: string; p: P }) {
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
        padding: `${size * 0.65}px ${size * 1.05}px`,
        borderRadius: size * 0.5,
        fontFamily: FONTS.spacemono,
        fontSize: size,
        letterSpacing: '0.04em',
        whiteSpace: 'nowrap',
        color: p.textColor,
        background: dark ? hexA(p.surface, 0.85) : hexA('#ffffff', 0.75),
        border: `1px solid ${dark ? hexA(p.textColor, 0.14) : hexA(p.textColor, 0.12)}`,
        boxShadow: `0 ${size}px ${size * 3}px rgba(0,0,0,${dark ? 0.4 : 0.1}), inset 0 1px 0 rgba(255,255,255,${dark ? 0.08 : 0.8})`,
      }}
    >
      <span style={{ width: size * 0.55, height: size * 0.55, borderRadius: '50%', background: dot, boxShadow: `0 0 ${size * 0.8}px ${dot}` }} />
      {label}
    </div>
  );
}

export default function AlarmsUpdate(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);

  const pad = stacked ? W * 0.08 : Math.max(W * 0.055, H * 0.1);
  const phoneW = stacked ? W * 0.66 : strip ? H * 1.15 : Math.min(W * 0.37, H * 0.95);
  const phoneH = phoneW * 0.49;
  const px = stacked ? (W - phoneW) / 2 : W - pad - phoneW * (strip ? 1.15 : 1.02);

  // The copy column ends well before the phone (and its left-hanging chip).
  const colW = stacked ? W - pad * 2 : px - pad - phoneW * 0.16;
  const head = Math.min(stacked ? W * 0.09 : H * (strip ? 0.17 : 0.12), colW * 0.126);
  const small = Math.max(head * 0.3, 13);
  const py = stacked ? H * 0.13 : (H - phoneH) / 2 - phoneH * 0.08;

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.textColor, fontFamily: FONTS.familjen }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.05 : 0.1, size: Math.round(H / 24), color: dark ? '255,232,224' : '61,14,42' }}
        lift={dark ? 'rgba(255,232,224,0.04)' : 'rgba(255,255,255,0.5)'}
        glows={[
          { x: px + phoneW * 0.5, y: py + phoneH * 1.3, size: phoneW * 2.2, color: hexA(p.accent2, dark ? 0.28 : 0.4), opacity: 0.9 },
          { x: stacked ? W * 0.15 : W * 0.1, y: H * 1.05, size: Math.max(W, H) * 0.7, color: hexA(p.accent, dark ? 0.16 : 0.12), opacity: 0.8 },
        ]}
        grain={dark ? 0.06 : 0.035}
        vignette={dark ? 0.55 : 0.08}
      />
      {/* nightstand edge: a lacquered horizon the phone sits on */}
      {!stacked && (
        <div style={{ position: 'absolute', left: px - phoneW * 0.4, width: phoneW * 1.8, top: py + phoneH * 1.08, height: H, background: `linear-gradient(180deg, ${hexA(p.surface, 0.9)} 0%, ${hexA(p.surface, 0)} 70%)`, borderTop: `1px solid ${hexA(p.textColor, 0.12)}`, maskImage: 'linear-gradient(90deg, transparent, black 25%, black 75%, transparent)', WebkitMaskImage: 'linear-gradient(90deg, transparent, black 25%, black 75%, transparent)' }} />
      )}

      <DockedPhone x={px} y={py} w={phoneW} p={p} />
      {!strip && <Chip right={W - (px + phoneW * 1.04)} y={py - small * 3.1} size={small * 0.9} label={p.chip1} dot={p.pop} p={p} />}
      <Chip x={stacked ? px - phoneW * 0.02 : px - phoneW * 0.08} y={py + phoneH * (strip ? 1.02 : 1.1)} size={small * 0.9} label={p.chip2} dot={p.accent} p={p} />

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { top: H * 0.56, textAlign: 'center' as const } : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2.2, marginBottom: small, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: stacked ? 'center' : 'flex-start', gap: small * 0.6, fontFamily: FONTS.spacemono, fontSize: small * 0.8, letterSpacing: '0.3em', textTransform: 'uppercase', color: dark ? p.accent : p.textColor }}>
          {/* the blinking-colon motif */}
          <span style={{ display: 'inline-flex', flexDirection: 'column', gap: small * 0.22 }}>
            <i style={{ width: small * 0.28, height: small * 0.28, borderRadius: '50%', background: p.accent, boxShadow: `0 0 ${small * 0.6}px ${p.accent}` }} />
            <i style={{ width: small * 0.28, height: small * 0.28, borderRadius: '50%', background: p.accent, boxShadow: `0 0 ${small * 0.6}px ${p.accent}` }} />
          </span>
          {p.eyebrow}
        </div>
        <div style={{ ...displayFace(p.font, { italic: false, weight: 400 }), fontSize: head, lineHeight: 0.98, letterSpacing: '-0.015em', marginTop: small * 0.8 }}>{p.headline}</div>
        <div style={{ ...displayFace(p.font, { italic: true, weight: 400 }), fontSize: head, lineHeight: 1.04, letterSpacing: '-0.015em', color: p.accent, paddingBottom: head * 0.06 }}>{p.headlineItalic}</div>
        {!strip && <div style={{ fontSize: small * 1.08, lineHeight: 1.45, opacity: 0.78, marginTop: small * 0.7, maxWidth: colW * 0.88, marginInline: stacked ? 'auto' : undefined }}>{p.body}</div>}
        {p.cta && (
          <div style={{ display: 'flex', justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.8 : 1.4) }}>
            <span
              style={{
                padding: `${small * 0.7}px ${small * 1.4}px`,
                borderRadius: 999,
                fontWeight: 700,
                fontSize: small * 0.95,
                color: dark ? p.textColor : p.background,
                background: dark ? p.accent : p.textColor,
                boxShadow: `0 ${small * 0.5}px ${small * 2}px ${hexA(p.accent, 0.4)}`,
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
