import type { CSSProperties, ReactNode } from 'react';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, gradientText, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'App Store Feature',
  description: 'Launch banner for Lapel: a big civic-signage headline beside a gilded phone whose Home Screen shows freshly built widgets, with the prompt that made them floating alongside.',
  tags: ['hero', 'app store', 'social', 'launch', 'widgets', 'phone'],
};

export const schema = z.object({
  eyebrow: text().default('Lapel for iPhone · New'),
  headline: text().default('Ask for any widget.'),
  body: textarea().default('Describe it in one sentence. Lapel builds a live Home Screen widget you can pin in one tap.'),
  cta: text('Button (empty to hide)').default('Download on the App Store'),
  prompt: text('Prompt chip (empty to hide)').default('“My next Red Line train, in gold.”'),
  widgetLabel: text('Widget label').default('Next train · Red Line'),
  widgetValue: text('Widget value').default('4 MIN'),
  widgetSub: text('Widget detail').default('to Union Station · then 11'),
  font: font('Headline font').default('shoulders'),
  background: color().default('#0D0D0F'),
  surface: color('Plates').default('#1C1C20'),
  accent: color('Gold').default('#C9A45C'),
  muted: color('Pewter').default('#6E6A62'),
  textColor: color('Text').default('#F3EDE2'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  swiss: { background: '#F5F5F0', surface: '#E6E6E1', accent: '#E3000F', muted: '#8C8C88', textColor: '#0A0A0A', eyebrow: 'Now on the App Store' },
  blueprint: { background: '#0F3B8C', surface: '#134AA8', accent: '#FFDD00', muted: '#7FB2FF', textColor: '#EAF2FF', headline: 'Your phone, your widgets.' },
  cola: { background: '#2A0A10', surface: '#3F1019', accent: '#F7B32B', muted: '#F5C6AA', textColor: '#FFE8E0', font: 'anton', prompt: '“Days until Lisbon, big and bold.”', widgetLabel: 'Lisbon trip', widgetValue: '23 DAYS', widgetSub: 'TAP 1352 · Fri 9 Jan, 07:05' },
  minimal: { prompt: '', cta: '', eyebrow: 'Lapel', body: 'One sentence in. One live widget out.' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** A widget plate: surface fill, gold hairline inset frame (the kit motif). */
function Plate({ x, y, w, h, r, p, gold, children }: { x: number; y: number; w: number; h: number; r: number; p: P; gold?: boolean; children?: ReactNode }) {
  const dark = isDark(p.background);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: r,
        background: gold ? `linear-gradient(150deg, ${hexA(p.accent, 1)} 0%, ${hexA(p.accent, 0.82)} 100%)` : dark ? `linear-gradient(160deg, ${p.surface}, ${hexA(p.surface, 0.85)})` : '#FFFFFF',
        boxShadow: `inset 0 0 0 ${Math.max(1, r * 0.06)}px ${hexA(gold ? '#ffffff' : p.accent, gold ? 0.35 : 0.55)}, 0 ${r * 0.4}px ${r * 1.4}px rgba(0,0,0,${dark ? 0.45 : 0.12})`,
        overflow: 'hidden',
      }}
    >
      {children}
    </div>
  );
}

/** The gilded phone with a Home Screen of widgets, laid out from its height. */
function Phone({ cx, top, h, p }: { cx: number; top: number; h: number; p: P }) {
  const w = h * 0.49;
  const x = cx - w / 2;
  const bez = w * 0.04;
  const sw = w - bez * 2;
  const sh = h - bez * 2;
  const pad = sw * 0.07;
  const gap = sw * 0.05;
  const inner = sw - pad * 2;
  const r = inner * 0.09;
  const u = inner / 100; // type unit
  const dark = isDark(p.background);
  const ink = dark ? p.textColor : '#0A0A0A';
  const big = { ...displayFace(p.font), lineHeight: 0.9, letterSpacing: '-0.01em', textTransform: 'uppercase' as const };
  const label: CSSProperties = { fontFamily: FONTS.mono, textTransform: 'uppercase', letterSpacing: '0.16em', fontSize: u * 4.2, whiteSpace: 'nowrap' };
  const half = (inner - gap) / 2;
  const row1 = inner * 0.5;
  const y1 = pad + u * 10;
  const y2 = y1 + row1 + gap;
  const y3 = y2 + half + gap;
  const goal = 0.74;
  const R = half * 0.3;
  const C = 2 * Math.PI * R;
  return (
    <div style={{ position: 'absolute', left: x, top, width: w, height: h }}>
      {/* glow pool + gilded bezel */}
      <div style={{ position: 'absolute', inset: -h * 0.3, background: `radial-gradient(circle, ${hexA(p.accent, dark ? 0.28 : 0.18)} 0%, transparent 60%)` }} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: w * 0.16,
          background: `linear-gradient(135deg, ${hexA(p.accent, 1)} 0%, ${hexA(p.accent, 0.55)} 40%, ${hexA(p.accent, 1)} 70%, ${hexA(p.accent, 0.6)} 100%)`,
          boxShadow: `0 ${h * 0.05}px ${h * 0.12}px rgba(0,0,0,${dark ? 0.6 : 0.22})`,
        }}
      />
      <div style={{ position: 'absolute', left: bez, top: bez, width: sw, height: sh, borderRadius: w * 0.13, background: dark ? '#08080A' : '#111114', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 90% 60% at 30% 0%, ${hexA(p.accent, 0.16)}, transparent 70%)` }} />
        {/* status bar + island */}
        <div style={{ position: 'absolute', left: pad, top: u * 3.2, ...label, letterSpacing: '0.04em', fontSize: u * 4.4, color: '#F3EDE2' }}>9:41</div>
        <div style={{ position: 'absolute', left: sw / 2 - inner * 0.15, top: u * 2.6, width: inner * 0.3, height: u * 5.6, borderRadius: 99, background: '#000' }} />

        {/* hero widget: next train */}
        <Plate x={pad} y={y1} w={inner} h={row1} r={r} p={p} gold>
          <div style={{ position: 'absolute', left: inner * 0.07, top: row1 * 0.13, ...label, color: hexA('#0D0D0F', 0.75), display: 'flex', alignItems: 'center', gap: u * 2 }}>
            <span style={{ width: u * 3, height: u * 3, borderRadius: 99, background: '#0D0D0F' }} />
            {p.widgetLabel}
          </div>
          <div style={{ position: 'absolute', left: inner * 0.07, top: row1 * 0.31, ...big, fontSize: row1 * 0.42, color: '#0D0D0F', whiteSpace: 'nowrap' }}>{p.widgetValue}</div>
          <div style={{ position: 'absolute', left: inner * 0.07, bottom: row1 * 0.11, fontFamily: FONTS.outfit, fontWeight: 500, fontSize: u * 5, color: hexA('#0D0D0F', 0.75), whiteSpace: 'nowrap' }}>{p.widgetSub}</div>
        </Plate>

        {/* ring gauge */}
        <Plate x={pad} y={y2} w={half} h={half} r={r} p={p}>
          <svg width={half} height={half} style={{ position: 'absolute', inset: 0 }}>
            <circle cx={half / 2} cy={half * 0.44} r={R} fill="none" stroke={hexA(ink, 0.14)} strokeWidth={half * 0.07} />
            <circle cx={half / 2} cy={half * 0.44} r={R} fill="none" stroke={p.accent} strokeWidth={half * 0.07} strokeLinecap="round" strokeDasharray={`${C * goal} ${C}`} transform={`rotate(-90 ${half / 2} ${half * 0.44})`} />
          </svg>
          <div style={{ position: 'absolute', width: half, top: half * 0.44 - u * 3.6, textAlign: 'center', ...big, fontSize: u * 7, color: ink }}>7,412</div>
          <div style={{ position: 'absolute', width: half, bottom: half * 0.08, textAlign: 'center', ...label, fontSize: u * 3.6, color: p.muted }}>Steps</div>
        </Plate>

        {/* countdown */}
        <Plate x={pad + half + gap} y={y2} w={half} h={half} r={r} p={p}>
          <div style={{ position: 'absolute', left: half * 0.12, top: half * 0.12, ...label, fontSize: u * 3.6, color: p.muted }}>Lisbon</div>
          <div style={{ position: 'absolute', left: half * 0.1, top: half * 0.26, ...big, fontSize: half * 0.46, ...gradientText(`linear-gradient(170deg, ${ink} 30%, ${p.accent} 120%)`, half * 0.46), paddingBottom: 0 }}>23</div>
          <div style={{ position: 'absolute', left: half * 0.12, bottom: half * 0.1, ...label, fontSize: u * 3.6, color: p.accent }}>Days</div>
        </Plate>

        {/* up-next agenda strip */}
        <Plate x={pad} y={y3} w={inner} h={inner * 0.26} r={r} p={p}>
          <div style={{ position: 'absolute', left: inner * 0.06, top: inner * 0.05, width: u * 1.6, height: inner * 0.16, borderRadius: 99, background: p.accent }} />
          <div style={{ position: 'absolute', left: inner * 0.12, top: inner * 0.045, ...label, fontSize: u * 3.6, color: p.muted }}>Up next · 10:30</div>
          <div style={{ position: 'absolute', left: inner * 0.12, top: inner * 0.11, fontFamily: FONTS.outfit, fontWeight: 800, fontSize: u * 6.4, color: ink, whiteSpace: 'nowrap' }}>Design crit · Room 4B</div>
        </Plate>

        {/* app row + dock */}
        {Array.from({ length: 4 }, (_, i) => {
          const s = (inner - gap * 3) / 4;
          return <div key={i} style={{ position: 'absolute', left: pad + i * (s + gap), top: y3 + inner * 0.26 + gap, width: s, height: s, borderRadius: s * 0.24, background: i === 3 ? hexA(p.accent, 0.25) : 'rgba(255,255,255,0.08)', boxShadow: i === 3 ? `inset 0 0 0 1px ${hexA(p.accent, 0.6)}` : undefined }} />;
        })}
        <div style={{ position: 'absolute', left: pad * 0.6, right: pad * 0.6, bottom: pad * 0.6, height: inner * 0.24, borderRadius: r * 1.3, background: 'rgba(255,255,255,0.07)' }} />
      </div>
    </div>
  );
}

export default function AppStoreFeature(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);

  const pad = stacked ? W * 0.08 : Math.max(W * 0.06, H * 0.1);
  // Phone: height-led on landscape, cropped off the bottom on the strip.
  const ph = stacked ? H * 0.47 : strip ? H * 1.15 : H * 0.88;
  const pcx = stacked ? W / 2 + ph * 0.12 : W - pad - ph * 0.245 - (strip ? W * 0.04 : W * 0.06);
  const ptop = stacked ? H * 0.05 : strip ? H * 0.12 : (H - ph) / 2 + H * 0.02;

  const colW = stacked ? W - pad * 2 : pcx - ph * 0.245 - pad * (strip ? 1.4 : 2);
  const headLen = Math.max(8, p.headline.length);
  const head = Math.min(stacked ? W * 0.1 : H * (strip ? 0.24 : 0.2), (colW / headLen) * (strip ? 3.4 : 2.9));
  const small = Math.max(head * (stacked ? 0.26 : 0.24), 15);
  const prompt = p.prompt && !strip;

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.textColor, fontFamily: FONTS.outfit }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.06 : 0.1, size: Math.round(Math.min(W, H) / 20), color: dark ? '243,237,226' : '10,10,10' }}
        lift={dark ? 'rgba(201,164,92,0.06)' : 'rgba(255,255,255,0.6)'}
        glows={[
          { x: pcx, y: ptop + ph * 0.4, size: ph * 1.8, color: hexA(p.accent, dark ? 0.3 : 0.2), opacity: 0.9 },
          { x: pad, y: H, size: Math.max(W, H) * 0.7, color: hexA(p.muted, 0.25), opacity: 0.7 },
        ]}
        grain={dark ? 0.06 : 0.03}
        vignette={dark ? 0.5 : 0.06}
      />
      {/* signage rule: a thin gold line across the frame, like a transit band */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: stacked ? H * 0.54 : H - pad * 0.55, height: Math.max(1, H * 0.002), background: `linear-gradient(90deg, transparent, ${hexA(p.accent, 0.5)} 20%, ${hexA(p.accent, 0.5)} 80%, transparent)` }} />

      <Phone cx={pcx} top={ptop} h={ph} p={p} />

      {prompt && (
        <div
          style={{
            position: 'absolute',
            ...(stacked ? { right: W - (pcx - ph * 0.2), top: ptop + ph * 0.5 } : { right: W - (pcx - ph * 0.18), top: ptop + ph * 0.06 }),
            maxWidth: stacked ? W * 0.36 : ph * 0.75,
            padding: `${small * 0.7}px ${small * 1}px`,
            borderRadius: `${small * 1.1}px ${small * 1.1}px ${small * 0.25}px ${small * 1.1}px`,
            background: dark ? 'rgba(28,28,32,0.82)' : 'rgba(255,255,255,0.9)',
            border: `1px solid ${hexA(p.accent, 0.55)}`,
            boxShadow: `0 ${small}px ${small * 3}px rgba(0,0,0,${dark ? 0.5 : 0.12})`,
            backdropFilter: 'blur(12px)',
            fontSize: small * 0.95,
            lineHeight: 1.3,
            color: p.textColor,
          }}
        >
          <div style={{ fontFamily: FONTS.mono, fontSize: small * 0.6, letterSpacing: '0.24em', textTransform: 'uppercase', color: p.accent, marginBottom: small * 0.3 }}>✦ You asked</div>
          {p.prompt}
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { top: H * 0.565, textAlign: 'center' as const } : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2.2, marginBottom: small, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div style={{ display: 'flex', justifyContent: stacked ? 'center' : 'flex-start', alignItems: 'center', gap: small * 0.6, fontFamily: FONTS.mono, fontSize: small * 0.72, letterSpacing: '0.3em', textTransform: 'uppercase', color: p.accent }}>
          <span style={{ width: small * 0.5, height: small * 0.5, borderRadius: 99, background: p.accent, boxShadow: `0 0 ${small}px ${p.accent}` }} />
          {p.eyebrow}
        </div>
        <div
          style={{
            ...displayFace(p.font),
            textTransform: 'uppercase',
            fontSize: head,
            lineHeight: 0.9,
            letterSpacing: '-0.01em',
            marginTop: small * 0.6,
            ...gradientText(`linear-gradient(165deg, ${p.textColor} 45%, ${p.accent} 130%)`, head),
            paddingBottom: head * 0.06,
          }}
        >
          {p.headline}
        </div>
        {!strip && (
          <div style={{ fontSize: small * 1.05, lineHeight: 1.45, opacity: 0.8, marginTop: small * 0.5, maxWidth: colW * 0.92, marginInline: stacked ? 'auto' : undefined }}>{p.body}</div>
        )}
        {p.cta && (
          <div style={{ display: 'flex', justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.7 : 1.3) }}>
            <span
              style={{
                padding: `${small * 0.6}px ${small * 1.3}px`,
                borderRadius: 999,
                fontWeight: 800,
                fontSize: small * 0.9,
                color: dark ? p.background : '#FFFFFF',
                background: dark ? `linear-gradient(180deg, ${p.accent}, ${hexA(p.accent, 0.85)})` : p.accent,
                boxShadow: `inset 0 0 0 1px rgba(255,255,255,0.3), 0 ${small * 0.5}px ${small * 2}px ${hexA(p.accent, 0.35)}`,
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
