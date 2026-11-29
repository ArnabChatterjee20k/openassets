import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, gradientText, hexA, rand } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Read-Aloud Launch',
  description: 'Launch banner for Fathom: a glossy PDF page whose text lines peel off into a glowing waveform, with player and API chips beside a loud headline.',
  tags: ['fathom', 'hero', 'social', 'launch', 'pdf', 'audio'],
};

export const schema = z.object({
  eyebrow: text().default('New · Fathom 2.0'),
  headline: text().default('Your PDFs, read aloud.'),
  body: textarea().default('Drop in a report, a paper or a prompt. Get a natural narrated MP3 in seconds, on the web or via API.'),
  cta: text('Button (empty to hide)').default('Try it free'),
  url: text('URL').default('fathom.fm'),
  fileChip: text('Player chip').default('Q3_board_report.pdf · 14:32'),
  apiChip: text('API chip (empty to hide)').default('POST /v1/speak · 0.4 s'),
  font: font('Headline font').default('unbounded'),
  background: color().default('#021B26'),
  surface: color('Panels').default('#06303F'),
  accent: color('Waveform').default('#2EF2C4'),
  accent2: color('Sonar').default('#1B7FA6'),
  pop: color('Play head').default('#FF7A59'),
  textColor: color('Text').default('#E6FFFA'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'api-launch': { eyebrow: 'Public beta · Audio API', headline: 'Text in. Voice out.', body: 'One endpoint, 40 voices, 29 languages. Stream speech from your app with a single POST.', cta: 'Get an API key', url: 'fathom.fm/api' },
  lilac: { font: 'syne', background: '#E9E3F5', surface: '#D6CCEC', textColor: '#231942', accent: '#5E4AE3', accent2: '#F49CBB', pop: '#2EC4B6' },
  reef: { background: '#2B1B2E', surface: '#45293F', textColor: '#FFE9D6', accent: '#FF8E5E', accent2: '#E5487A', pop: '#FFD27F', headline: 'Listen to your reading list.' },
  minimal: { apiChip: '', cta: '', eyebrow: 'Fathom', body: 'PDFs and prompts, turned into natural audio.' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** Waveform heights, symmetric and deterministic. */
const AMPS = Array.from({ length: 34 }, (_, i) => {
  const t = i / 33;
  const env = 0.25 + 0.75 * Math.sin(Math.PI * t) ** 0.7;
  return env * (0.35 + rand(i * 4.3 + 2) * 0.65);
});

/**
 * The hero visual: a tilted glossy page (lines of text) on the left that peel off
 * into a glowing waveform on the right, over sonar rings. Fits the box (x, y, w, h).
 */
function PageToWave({ x, y, w, h, p, strip }: { x: number; y: number; w: number; h: number; p: P; strip: boolean }) {
  const dark = isDark(p.background);
  const pageW = strip ? h * 0.62 : Math.min(w * 0.4, h * 0.62);
  const pageH = pageW * 1.3;
  const px = x + w * (strip ? 0.02 : 0.04);
  const py = y + (h - pageH) / 2;
  const lines = 7;
  const gap = pageH * 0.085;
  const line0 = py + pageH * 0.3;
  const waveX0 = px + pageW * 0.78;
  const waveX1 = x + w;
  const cy = y + h / 2;
  const barW = (waveX1 - waveX0) / AMPS.length;
  const maxA = h * 0.42;
  const playAt = 0.42; // play head position along the wave
  const r = h * 0.55;
  return (
    <>
      {/* sonar rings centred on the wave */}
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
        {[0.45, 0.75, 1.05, 1.4].map((k, i) => (
          <circle key={k} cx={waveX0 + (waveX1 - waveX0) * 0.45} cy={cy} r={r * k} fill="none" stroke={hexA(p.accent2, dark ? 0.5 - i * 0.1 : 0.6 - i * 0.12)} strokeWidth={Math.max(1, h * 0.003)} strokeDasharray={i % 2 ? `${h * 0.006} ${h * 0.014}` : undefined} />
        ))}
        {/* lines peel from the page into the waveform: soft connector curves */}
        {Array.from({ length: lines }, (_, i) => {
          const ly = line0 + i * gap;
          const tx = waveX0 + barW * (i * 1.5 + 1);
          return (
            <path key={i} d={`M${px + pageW * 0.86},${ly} C${px + pageW * 1.05},${ly} ${tx - barW * 3},${cy} ${tx},${cy}`} fill="none" stroke={hexA(p.accent, 0.6 - i * 0.05)} strokeWidth={Math.max(1.5, h * 0.006)} strokeLinecap="round" />
          );
        })}
        {/* waveform */}
        <defs>
          <linearGradient id="ptw-bar" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={p.accent} stopOpacity="0.55" />
            <stop offset={playAt} stopColor={p.accent} />
            <stop offset={playAt + 0.001} stopColor={p.accent} stopOpacity="0.5" />
            <stop offset="1" stopColor={p.accent2} stopOpacity="0.5" />
          </linearGradient>
          <filter id="ptw-glow" x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation={h * 0.012} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g filter="url(#ptw-glow)">
          {AMPS.map((a, i) => {
            const bh = Math.max(barW * 0.6, a * maxA * 2);
            return <rect key={i} x={waveX0 + i * barW + barW * 0.2} y={cy - bh / 2} width={barW * 0.6} height={bh} rx={barW * 0.3} fill="url(#ptw-bar)" />;
          })}
        </g>
        {/* play head */}
        <line x1={waveX0 + (waveX1 - waveX0) * playAt} y1={cy - maxA * 1.05} x2={waveX0 + (waveX1 - waveX0) * playAt} y2={cy + maxA * 1.05} stroke={p.pop} strokeWidth={Math.max(1.5, h * 0.005)} />
        <circle cx={waveX0 + (waveX1 - waveX0) * playAt} cy={cy - maxA * 1.05} r={h * 0.018} fill={p.pop} />
      </svg>
      {/* the glossy page */}
      <div
        style={{
          position: 'absolute',
          left: px,
          top: py,
          width: pageW,
          height: pageH,
          borderRadius: pageW * 0.05,
          rotate: '-6deg',
          background: `linear-gradient(155deg, ${hexA('#FFFFFF', dark ? 0.16 : 0.9)} 0%, ${hexA(p.surface, dark ? 0.85 : 0.9)} 55%, ${hexA(p.surface, 0.95)} 100%)`,
          border: `1px solid ${hexA('#FFFFFF', dark ? 0.22 : 0.6)}`,
          boxShadow: `0 ${pageW * 0.08}px ${pageW * 0.25}px rgba(0,0,0,${dark ? 0.5 : 0.15}), inset 0 1px 0 ${hexA('#FFFFFF', 0.35)}, 0 0 ${pageW * 0.3}px ${hexA(p.accent, 0.18)}`,
          overflow: 'hidden',
        }}
      >
        {/* folded corner */}
        <div style={{ position: 'absolute', right: 0, top: 0, width: pageW * 0.2, height: pageW * 0.2, background: `linear-gradient(225deg, ${p.background} 50%, ${hexA(p.accent, 0.5)} 50%)` }} />
        <div style={{ position: 'absolute', left: pageW * 0.1, top: pageH * 0.1, padding: `${pageW * 0.02}px ${pageW * 0.05}px`, borderRadius: pageW * 0.03, background: p.pop, color: p.background, fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: pageW * 0.08, letterSpacing: '0.08em' }}>PDF</div>
        {Array.from({ length: lines }, (_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: pageW * 0.1,
              top: line0 - py + i * gap - pageH * 0.012,
              width: pageW * (i === lines - 1 ? 0.45 : 0.76 - (i % 3) * 0.08),
              height: pageH * 0.024,
              borderRadius: 99,
              background: i < 3 ? hexA(p.accent, 0.9) : hexA(p.textColor, 0.35),
              boxShadow: i < 3 ? `0 0 ${pageW * 0.04}px ${hexA(p.accent, 0.6)}` : undefined,
            }}
          />
        ))}
      </div>
    </>
  );
}

function Chip({ x, right, y, size, label, p, dot }: { x?: number; right?: number; y: number; size: number; label: string; p: P; dot: string }) {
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
        padding: `${size * 0.6}px ${size * 1}px`,
        borderRadius: 999,
        fontFamily: FONTS.spacemono,
        fontSize: size,
        whiteSpace: 'nowrap',
        color: p.textColor,
        background: dark ? hexA(p.surface, 0.75) : 'rgba(255,255,255,0.75)',
        border: `1px solid ${dark ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.08)'}`,
        boxShadow: `0 ${size}px ${size * 3}px rgba(0,0,0,${dark ? 0.4 : 0.1}), inset 0 1px 0 rgba(255,255,255,${dark ? 0.14 : 0.8})`,
        backdropFilter: 'blur(14px)',
      }}
    >
      <span style={{ width: size * 0.6, height: size * 0.6, borderRadius: '50%', background: dot, boxShadow: `0 0 ${size * 0.8}px ${dot}` }} />
      {label}
    </div>
  );
}

export default function ReadAloudLaunch(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);
  const pad = stacked ? W * 0.08 : Math.max(W * 0.05, H * 0.1);
  const colW = stacked ? W - pad * 2 : W * (strip ? 0.42 : 0.46);
  const head = Math.min(stacked ? W * 0.082 : H * (strip ? 0.16 : 0.1), colW * (strip ? 0.095 : 0.12));
  const small = Math.max(head * (strip ? 0.32 : 0.3), 13);

  // hero box
  const hx = stacked ? pad * 0.6 : pad + colW + W * 0.04;
  const hw = stacked ? W - pad * 1.2 : W - hx - pad * 0.6;
  const hy = stacked ? H * 0.06 : H * 0.12;
  const hh = stacked ? H * 0.44 : H * 0.76;

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.textColor, fontFamily: FONTS.sora }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.06 : 0.12, size: Math.round(Math.min(W, H) / 22), color: dark ? '230,255,250' : '20,20,40' }}
        lift={dark ? 'rgba(46,242,196,0.05)' : 'rgba(255,255,255,0.6)'}
        glows={[
          { x: hx + hw * 0.6, y: hy + hh / 2, size: Math.max(hw, hh) * 1.4, color: hexA(p.accent, dark ? 0.28 : 0.2), opacity: 0.9 },
          { x: stacked ? W * 0.1 : W * 0.08, y: H * 1.05, size: Math.max(W, H) * 0.8, color: hexA(p.accent2, dark ? 0.35 : 0.2), opacity: 0.8 },
        ]}
        grain={dark ? 0.06 : 0.035}
        vignette={dark ? 0.5 : 0.08}
      />

      <PageToWave x={hx} y={hy} w={hw} h={hh} p={p} strip={strip} />
      {!strip && <Chip right={stacked ? pad * 0.6 : pad * 0.6} y={hy + hh * (stacked ? 0.02 : 0.02)} size={small * 0.85} label={p.fileChip} p={p} dot={p.pop} />}
      {!strip && <Chip right={stacked ? pad * 0.6 : pad * 0.6} y={hy + hh * (stacked ? 0.88 : 0.9)} size={small * 0.85} label={p.apiChip} p={p} dot={p.accent} />}

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { top: H * 0.55, textAlign: 'center' as const } : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2.2, marginBottom: small, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div style={{ fontFamily: FONTS.spacemono, fontSize: small * 0.8, letterSpacing: '0.28em', textTransform: 'uppercase', color: dark ? p.accent : p.textColor, display: 'flex', alignItems: 'center', gap: small * 0.5, justifyContent: stacked ? 'center' : 'flex-start' }}>
          <span style={{ width: small * 0.5, height: small * 0.5, borderRadius: '50%', background: p.pop, boxShadow: `0 0 ${small}px ${p.pop}` }} />
          {p.eyebrow}
        </div>
        <div
          style={{
            ...displayFace(p.font),
            fontSize: head,
            lineHeight: 1.02,
            letterSpacing: '-0.035em',
            marginTop: small * 0.7,
            ...gradientText(dark ? `linear-gradient(160deg, #FFFFFF 0%, ${p.textColor} 45%, ${p.accent} 140%)` : `linear-gradient(160deg, ${p.textColor} 40%, ${p.accent} 120%)`, head),
          }}
        >
          {p.headline}
        </div>
        {!strip && <div style={{ fontSize: small * 1.05, lineHeight: 1.45, opacity: 0.8, marginTop: small * 0.3, maxWidth: colW * 0.92, marginInline: stacked ? 'auto' : undefined }}>{p.body}</div>}
        {(p.cta || p.url) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: small, justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.5 : 1.3) }}>
            {p.cta && (
              <span
                style={{
                  padding: `${small * 0.6}px ${small * 1.3}px`,
                  borderRadius: 999,
                  fontWeight: 800,
                  fontSize: small * 0.95,
                  color: dark ? p.background : '#FFFFFF',
                  background: dark ? `linear-gradient(180deg, ${p.textColor}, ${p.accent})` : p.textColor,
                  boxShadow: `0 ${small * 0.5}px ${small * 2}px ${hexA(p.accent, 0.35)}, inset 0 1px 0 rgba(255,255,255,0.7)`,
                }}
              >
                {p.cta} →
              </span>
            )}
            {p.url && <span style={{ fontFamily: FONTS.spacemono, fontSize: small * 0.85, opacity: 0.75, letterSpacing: '0.06em' }}>{p.url}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
