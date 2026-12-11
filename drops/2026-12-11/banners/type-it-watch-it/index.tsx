import type { CSSProperties } from 'react';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Type It. Watch It.',
  description:
    'Launch banner for Reelway: a huge condensed two-line headline beside a chat window where a typed prompt comes back as a playable video, with a transit-style route line of production stations.',
  tags: ['hero', 'launch', 'chat', 'video', 'social', 'transit'],
};

export const schema = z.object({
  eyebrow: text().default('New · Line R · Now in chat'),
  line1: text('Headline line 1').default('Type it.'),
  line2: text('Headline line 2 (accent)').default('Watch it.'),
  body: textarea().default('Describe the video in your chat. Reelway writes, shoots, voices and cuts it, then edits it every time you reply.'),
  cta: text('Button (empty to hide)').default('Add Reelway to chat'),
  ctaNote: text('Note beside button').default('Free · 10 videos / mo'),
  prompt: textarea('Prompt in the chat').default('Make a 30s vertical promo for our lemonade stand. Upbeat, with captions.'),
  reply: text('Reply line').default("Here's your cut · 0:30 · 9:16"),
  caption: text('Caption on the video').default('Fresh-squeezed. Every Saturday.'),
  stations: text('Route stations (comma separated)').default('Prompt, Script, Scenes, Voice, Premiere'),
  brand: text('Brand').default('Reelway'),
  font: font('Headline font').default('shoulders'),
  background: color().default('#FFF8E1'),
  surface: color().default('#FFE9A8'),
  ink: color('Ink').default('#1C2B1A'),
  accent: color().default('#FF7A00'),
  accent2: color('Second line').default('#2BB24C'),
  pop: color('Pop').default('#FF3D7F'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'mid-century': { background: '#F4E9D8', surface: '#E6D3B3', ink: '#2E2A24', accent: '#D96C3D', accent2: '#2C7873', pop: '#E9B44C' },
  bauhaus: { background: '#F2EBDD', surface: '#E4D9C4', ink: '#111111', accent: '#D9381E', accent2: '#1D4E9E', pop: '#F2B90F', font: 'anton' },
  'night-line': { background: '#0E1A14', surface: '#18291F', ink: '#EAF2DC', accent: '#B5E550', accent2: '#FF9F43', pop: '#FF3D7F', line1: 'Say it.', line2: 'Ship it.' },
  sorbet: { background: '#FFEDE1', surface: '#FFD3C2', ink: '#3D0E2A', accent: '#FF4F6D', accent2: '#7B2CBF', pop: '#FFB627', eyebrow: 'Holiday promo · made in chat', prompt: 'Turn our gift-card offer into a 15s story ad. Warm, cosy, big text.', caption: '20% off gift cards, today only.' },
  minimal: { body: '', ctaNote: '', eyebrow: 'Reelway for chat' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** The generated video's first frame: a sunny citrus scene with burned-in captions and a play button. */
function Thumbnail({ p, w, h, id }: { p: P; w: number; h: number; id: string }) {
  const k = w / 420;
  return (
    <svg width={w} height={h} viewBox="0 0 420 236" style={{ display: 'block', borderRadius: 12 * k }}>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.surface} />
          <stop offset="1" stopColor="#FFC870" />
        </linearGradient>
      </defs>
      <rect width="420" height="236" fill={`url(#${id}-sky)`} />
      {/* sun with rays */}
      <g transform="translate(300 92)">
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x="-4" y="-86" width="8" height="24" rx="4" fill={p.accent} opacity="0.55" transform={`rotate(${i * 30})`} />
        ))}
        <circle r="50" fill={p.accent} />
        <circle r="50" fill="none" stroke="#FFF1C9" strokeWidth="6" strokeDasharray="4 10" opacity="0.6" />
      </g>
      {/* hills */}
      <path d="M0 170 Q90 120 190 160 T420 150 V236 H0Z" fill={p.accent2} />
      <path d="M0 196 Q120 160 250 192 T420 186 V236 H0Z" fill={isDark(p.accent2) ? p.accent2 : '#1F8F3B'} opacity="0.85" />
      {/* lemonade stand */}
      <g transform="translate(46 96)">
        <rect x="6" y="38" width="96" height="62" fill="#FFF8E1" stroke={p.ink} strokeWidth="3" />
        <rect x="18" y="52" width="72" height="16" fill={p.pop} />
        <path d="M0 38 L10 6 H98 L108 38Z" fill="#FFF8E1" stroke={p.ink} strokeWidth="3" />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${10 + i * 22 + 4} 6 L${4 + i * 25} 38 H${16 + i * 25} L${22 + i * 22 + 4} 6Z`} fill={p.pop} />
        ))}
        <line x1="10" y1="100" x2="10" y2="120" stroke={p.ink} strokeWidth="4" />
        <line x1="98" y1="100" x2="98" y2="120" stroke={p.ink} strokeWidth="4" />
      </g>
      {/* caption bar */}
      <rect x="70" y="194" width="280" height="30" rx="6" fill={hexA('#1C2B1A', 0.82)} />
      <text x="210" y="214" textAnchor="middle" fontFamily={FONTS.outfit} fontWeight="800" fontSize="15" fill="#FFF8E1">
        {p.caption.length > 36 ? p.caption.slice(0, 35) + '…' : p.caption}
      </text>
      {/* play button */}
      <circle cx="210" cy="112" r="30" fill={p.pop} stroke="#FFF8E1" strokeWidth="4" />
      <path d="M200 97 L200 127 L226 112Z" fill="#FFF8E1" />
    </svg>
  );
}

/** Transit-style route: a thick line, station ticks, the last stop is the premiere. */
function Route({ p, w, labels = true }: { p: P; w: number; labels?: boolean }) {
  const st = p.stations.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 6);
  const n = Math.max(2, st.length);
  const pad = 22;
  const step = (w - pad * 2) / (n - 1);
  const dark = isDark(p.background);
  return (
    <svg width={w} height={labels ? 66 : 40} viewBox={`0 0 ${w} ${labels ? 66 : 40}`} style={{ display: 'block', overflow: 'visible' }}>
      <line x1={pad} y1={20} x2={w - pad} y2={20} stroke={p.accent} strokeWidth={14} strokeLinecap="round" />
      <line x1={pad} y1={20} x2={pad + step * (n - 2)} y2={20} stroke={p.accent2} strokeWidth={14} strokeLinecap="round" />
      {st.map((s, i) => {
        const x = pad + step * i;
        const last = i === n - 1;
        return (
          <g key={i}>
            {last ? (
              <>
                <circle cx={x} cy={20} r={17} fill={p.pop} stroke={p.ink} strokeWidth={3.5} />
                <path d={`M${x - 5} ${12} L${x - 5} ${28} L${x + 8} ${20}Z`} fill="#FFF8E1" />
              </>
            ) : (
              <circle cx={x} cy={20} r={9} fill={dark ? p.background : '#FFFDF5'} stroke={p.ink} strokeWidth={3.5} />
            )}
            {labels && (
              <text x={x} y={58} textAnchor={i === 0 ? 'start' : last ? 'end' : 'middle'} dx={i === 0 ? -pad + 4 : last ? pad - 4 : 0} fontFamily={FONTS.mono} fontSize={12.5} fontWeight={700} letterSpacing="1.4" fill={p.ink}>
                {s.toUpperCase()}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** The chat window hero, drawn in a fixed 600×580 space and scaled to fit. */
function ChatCard({ p, scale }: { p: P; scale: number }) {
  const dark = isDark(p.background);
  const paper = dark ? p.surface : '#FFFDF5';
  const card: CSSProperties = {
    width: 600,
    height: 580,
    transform: `scale(${scale})`,
    transformOrigin: 'top left',
    position: 'absolute',
    left: 0,
    top: 0,
    background: paper,
    border: `3px solid ${p.ink}`,
    borderRadius: 24,
    boxShadow: `14px 14px 0 ${p.ink}`,
    overflow: 'hidden',
    fontFamily: FONTS.outfit,
    color: p.ink,
  };
  return (
    <div style={card}>
      {/* sign-band header */}
      <div style={{ height: 66, background: dark ? p.background : p.ink, display: 'flex', alignItems: 'center', gap: 14, padding: '0 20px', color: dark ? p.ink : '#FFF8E1' }}>
        <div style={{ width: 40, height: 40, borderRadius: '50%', background: p.accent, display: 'grid', placeItems: 'center' }}>
          <svg width="18" height="20" viewBox="0 0 18 20">
            <path d="M2 1 L2 19 L17 10Z" fill="#FFF8E1" />
          </svg>
        </div>
        <div style={{ ...displayFace('shoulders'), fontSize: 30, letterSpacing: '0.02em', textTransform: 'uppercase' }}>{p.brand}</div>
        <div style={{ marginLeft: 'auto', fontFamily: FONTS.mono, fontSize: 13, letterSpacing: '0.18em', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: p.accent2 }} />
          LINE R · LIVE
        </div>
      </div>
      {/* user prompt */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '20px 22px 0' }}>
        <div style={{ maxWidth: 420, background: p.surface, border: `2.5px solid ${p.ink}`, borderRadius: '20px 20px 4px 20px', padding: '12px 16px', fontSize: 19, lineHeight: 1.32, fontWeight: 500 }}>{p.prompt}</div>
      </div>
      {/* reply with the video */}
      <div style={{ display: 'flex', gap: 12, padding: '16px 22px 0', alignItems: 'flex-start' }}>
        <div style={{ width: 34, height: 34, flex: 'none', borderRadius: '50%', background: p.accent, border: `2.5px solid ${p.ink}`, display: 'grid', placeItems: 'center', ...displayFace('shoulders'), fontSize: 20, color: '#FFF8E1' }}>R</div>
        <div style={{ border: `2.5px solid ${p.ink}`, borderRadius: '4px 20px 20px 20px', padding: 12, background: dark ? p.background : '#FFFFFF' }}>
          <div style={{ fontFamily: FONTS.mono, fontSize: 13, letterSpacing: '0.08em', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.pop }} />
            {p.reply}
          </div>
          <Thumbnail p={p} w={420} h={236} id="tw-thumb" />
          {/* scrubber */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10, fontFamily: FONTS.mono, fontSize: 12 }}>
            <span>0:12</span>
            <div style={{ flex: 1, height: 6, borderRadius: 3, background: hexA(p.ink, 0.15), position: 'relative' }}>
              <div style={{ width: '40%', height: 6, borderRadius: 3, background: p.accent }} />
              <div style={{ position: 'absolute', left: '40%', top: -5, width: 16, height: 16, marginLeft: -8, borderRadius: '50%', background: p.accent, border: `2.5px solid ${p.ink}` }} />
            </div>
            <span>0:30</span>
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 30, bottom: 12 }}>
        <Route p={p} w={540} />
      </div>
    </div>
  );
}

/** Ultra-wide strip visual: the video chip and the route, in a 900×250 space. */
function StripVisual({ p, scale }: { p: P; scale: number }) {
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 900, height: 250, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
      <div style={{ position: 'absolute', left: 0, top: 10, border: `3px solid ${p.ink}`, borderRadius: 16, boxShadow: `10px 10px 0 ${p.ink}`, overflow: 'hidden', background: p.ink }}>
        <Thumbnail p={p} w={380} h={214} id="tw-strip" />
      </div>
      <div style={{ position: 'absolute', left: 420, top: 92 }}>
        <Route p={p} w={470} />
      </div>
    </div>
  );
}

/** Big Vignelli-style route lines sweeping behind the visual. */
function BackLines({ W, H, p, cx, cy, s, stacked }: { W: number; H: number; p: P; cx: number; cy: number; s: number; stacked: boolean }) {
  const t = s * 0.06;
  // Stacked layouts keep the lines above the copy: the orange line enters from the left edge instead of the bottom.
  const orangeStart = stacked ? `M ${-20} ${cy + s * 0.2}` : `M ${cx - s * 0.9} ${H + 20} L ${cx - s * 0.35} ${cy + s * 0.2}`;
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
      <path d={`M ${cx - s * 0.2} ${-20} V ${cy - s * 0.3} L ${cx + s * 0.25} ${cy + s * 0.15} H ${W + 40}`} fill="none" stroke={p.accent2} strokeWidth={t} strokeLinejoin="round" />
      <path d={`${orangeStart} H ${cx + s * 0.3} L ${cx + s * 0.75} ${cy - s * 0.25} V ${-20}`} fill="none" stroke={p.accent} strokeWidth={t} strokeLinejoin="round" />
      <circle cx={cx + s * 0.75} cy={cy - s * 0.25} r={t * 0.9} fill={isDark(p.background) ? p.background : '#FFFDF5'} stroke={p.ink} strokeWidth={t * 0.28} />
    </svg>
  );
}

export default function TypeItWatchIt(p: P) {
  const { width: W, height: H } = p;
  const ar = W / H;
  const stacked = ar < 1.3;
  const strip = ar > 3;
  const dark = isDark(p.background);

  const pad = stacked ? W * 0.08 : Math.max(W * 0.05, H * 0.1);
  // Visual placement and scale.
  let vScale: number, vx: number, vy: number, vw: number, vh: number;
  if (strip) {
    vScale = Math.min((H * 0.7) / 250, (W * 0.5) / 900);
    vw = 900 * vScale;
    vh = 250 * vScale;
    vx = W - pad - vw;
    vy = (H - vh) / 2;
  } else if (stacked) {
    vScale = Math.min((W * 0.72) / 614, (H * 0.44) / 594);
    vw = 600 * vScale;
    vh = 580 * vScale;
    vx = (W - vw) / 2;
    vy = H * 0.06;
  } else {
    vScale = Math.min((H * 0.78) / 594, (W * 0.42) / 614);
    vw = 600 * vScale;
    vh = 580 * vScale;
    vx = W - pad - vw - 14 * vScale;
    vy = (H - vh) / 2 - 7 * vScale;
  }

  const colW = stacked ? W - pad * 2 : strip ? W - vw - pad * 3 : vx - pad * 2;
  const longest = Math.max(p.line1.length, p.line2.length, 6);
  const head = stacked ? Math.min(W * 0.11, H * 0.1, (colW / longest) * 2.1) : strip ? Math.min(H * 0.3, (colW / (p.line1.length + p.line2.length + 1)) * 2.1) : Math.min(H * 0.22, (colW / longest) * 2.1);
  const small = Math.max(13, stacked ? W * 0.026 : strip ? H * 0.065 : Math.min(H * 0.036, W * 0.017));

  const hero: CSSProperties = { ...displayFace(p.font), fontSize: head, lineHeight: 0.88, letterSpacing: '-0.01em', textTransform: 'uppercase' };

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.ink, fontFamily: FONTS.outfit }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.08 : 0.14, size: Math.round(Math.min(W, H) / 22), color: dark ? '255,255,255' : '28,43,26' }}
        lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.7)'}
        glows={[
          { x: vx + vw / 2, y: vy + vh / 2, size: Math.max(vw, vh) * 2, color: hexA(p.accent, 0.4), opacity: dark ? 0.6 : 0.5 },
          { x: pad, y: H, size: Math.max(W, H) * 0.7, color: hexA(p.accent2, 0.3), opacity: 0.5 },
        ]}
        grain={0.04}
        vignette={dark ? 0.45 : 0.06}
      />
      {!strip && <BackLines W={W} H={H} p={p} cx={vx + vw / 2} cy={vy + vh / 2} s={Math.max(vw, vh)} stacked={stacked} />}

      <div style={{ position: 'absolute', left: vx, top: vy, width: vw, height: vh }}>{strip ? <StripVisual p={p} scale={vScale} /> : <ChatCard p={p} scale={vScale} />}</div>

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked
            ? { top: vy + vh + H * 0.065, bottom: H * 0.04, display: 'flex', flexDirection: 'column' as const, alignItems: 'center', textAlign: 'center' as const, justifyContent: 'flex-start' }
            : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2.2, marginBottom: small, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div style={{ display: 'flex', alignItems: 'center', gap: small * 0.6, fontFamily: FONTS.mono, fontWeight: 700, fontSize: small * 0.78, letterSpacing: '0.24em', textTransform: 'uppercase', marginBottom: small * 0.7 }}>
          <span style={{ width: small * 1.25, height: small * 1.25, borderRadius: '50%', background: p.accent, display: 'grid', placeItems: 'center', flex: 'none' }}>
            <span style={{ width: 0, height: 0, borderTop: `${small * 0.3}px solid transparent`, borderBottom: `${small * 0.3}px solid transparent`, borderLeft: `${small * 0.45}px solid #FFF8E1`, marginLeft: small * 0.1 }} />
          </span>
          {p.eyebrow}
        </div>
        {strip ? (
          <div style={{ ...hero, whiteSpace: 'nowrap' }}>
            {p.line1} <span style={{ color: p.accent }}>{p.line2}</span>
          </div>
        ) : (
          <div style={hero}>
            <div>{p.line1}</div>
            <div style={{ color: p.accent, textShadow: `${head * 0.04}px ${head * 0.04}px 0 ${p.ink}` }}>{p.line2}</div>
          </div>
        )}
        {!strip && p.body && <div style={{ fontSize: small * 1.05, lineHeight: 1.42, marginTop: small * 0.9, maxWidth: stacked ? colW * 0.9 : colW * 0.92, opacity: 0.86 }}>{p.body}</div>}
        {p.cta && (
          <div style={{ display: 'flex', alignItems: 'center', gap: small * 0.9, marginTop: small * (strip ? 0.7 : 1.3), justifyContent: stacked ? 'center' : 'flex-start', flexWrap: 'wrap' }}>
            <span
              style={{
                padding: `${small * 0.6}px ${small * 1.2}px`,
                borderRadius: small * 0.4,
                fontWeight: 800,
                fontSize: small * 0.95,
                color: dark ? p.background : '#FFF8E1',
                background: p.ink,
                boxShadow: `${small * 0.3}px ${small * 0.3}px 0 ${p.accent}`,
                whiteSpace: 'nowrap',
              }}
            >
              {p.cta} →
            </span>
            {!strip && p.ctaNote && <span style={{ fontFamily: FONTS.mono, fontSize: small * 0.75, letterSpacing: '0.12em', textTransform: 'uppercase' }}>{p.ctaNote}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
