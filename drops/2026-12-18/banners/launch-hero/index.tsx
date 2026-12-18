import { z } from 'zod';
import { color, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA, rand } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Launch Hero',
  description:
    'Sotto launch banner: an editorial serif headline beside a Mac window where a spoken command becomes a dotted cursor trail, a click and three ticked steps.',
  tags: ['hero', 'launch', 'social', 'mac', 'voice', 'agent'],
};

export const schema = z.object({
  eyebrow: text().default('New · Sotto for Mac'),
  headline: text('Headline').default('Say it.'),
  headlineItalic: text('Headline (italic)').default('It’s done.'),
  body: textarea().default('Speak or type in ChatGPT and Sotto clicks, types and drags through your Mac apps, about 10× faster than doing it yourself.'),
  cta: text('Button (empty to hide)').default('Join the beta'),
  note: text('Small print').default('Free for macOS 15+'),
  command: text('Spoken command').default('Export the 12 frames and email Dana'),
  step1: text('Step 1').default('Open Figma'),
  step2: text('Step 2').default('Export 12 frames'),
  step3: text('Step 3').default('Email to Dana'),
  badge: text('Floating badge').default('10× faster'),
  background: color().default('#E9E3F5'),
  surface: color('Window').default('#D6CCEC'),
  ink: color('Text').default('#231942'),
  accent: color().default('#5E4AE3'),
  accent2: color('Glow').default('#F49CBB'),
  pop: color('Done tick').default('#2EC4B6'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'nordic-frost': { background: '#E9EEF1', surface: '#D3DDE3', ink: '#17242E', accent: '#2F6F8F', accent2: '#A7C4D4', pop: '#E4572E' },
  sorbet: { background: '#FFEDE1', surface: '#FFD3C2', ink: '#3D0E2A', accent: '#FF4F6D', accent2: '#FFB627', pop: '#7B2CBF', headline: 'Talk to your Mac.', headlineItalic: 'It listens.' },
  'ink-gold': { background: '#0D0D0F', surface: '#1C1C20', ink: '#F3EDE2', accent: '#C9A45C', accent2: '#6E6A62', pop: '#E8D9B5', eyebrow: 'Sotto · Private beta' },
  matcha: { background: '#EEF1E6', surface: '#DCE3CC', ink: '#1E2A1A', accent: '#6A8D3A', accent2: '#C9A227', pop: '#E85D3F', command: 'File these receipts into Q4 expenses', step1: 'Open Mail', step2: 'Save 9 receipts', step3: 'Update Numbers' },
  minimal: { cta: '', badge: '', note: '', eyebrow: 'Sotto' },
};

type P = z.infer<typeof schema> & BannerSize;

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};
const mixHex = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')}`;
};

const BARS = [0.3, 0.55, 0.85, 0.5, 1, 0.7, 0.4, 0.8, 0.6, 0.35, 0.65, 0.28];

/** The hero visual in a 600 × 500 box: a Mac window running a spoken command. */
function Window({ p, x, y, w }: { p: P; x: number; y: number; w: number }) {
  const dark = lum(p.background) < 110;
  const win = dark ? mixHex(p.surface, '#FFFFFF', 0.04) : mixHex(p.surface, '#FFFFFF', 0.72);
  const chip = dark ? mixHex(p.surface, p.background, 0.5) : mixHex(p.background, '#FFFFFF', 0.35);
  const line = hexA(p.ink, 0.12);
  const steps = [p.step1, p.step2, p.step3].filter(Boolean);
  const times = ['0.6s', '2.1s', '1.5s'];
  const cmdSize = p.command.length > 34 ? 22 : 25;
  return (
    <svg viewBox="0 0 600 500" width={w} height={(w * 5) / 6} style={{ position: 'absolute', left: x, top: y, overflow: 'visible' }}>
      <defs>
        <filter id="lh-shadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="18" stdDeviation="22" floodColor={p.ink} floodOpacity={dark ? 0.5 : 0.16} />
        </filter>
        <linearGradient id="lh-pill" x1="0" x2="1">
          <stop offset="0" stopColor={p.accent} />
          <stop offset="1" stopColor={mixHex(p.accent, p.accent2, 0.45)} />
        </linearGradient>
      </defs>
      {/* window behind, tilted: the other app Sotto is driving */}
      <g transform="rotate(5 380 180)" opacity={0.9}>
        <rect x={180} y={28} width={390} height={270} rx={18} fill={p.surface} stroke={line} filter="url(#lh-shadow)" />
        <rect x={204} y={80} width={150} height={96} rx={10} fill={hexA(p.accent2, 0.45)} />
        <rect x={366} y={80} width={150} height={96} rx={10} fill={hexA(p.accent, 0.18)} />
        <rect x={204} y={188} width={312} height={10} rx={5} fill={hexA(p.ink, 0.1)} />
      </g>

      {/* main window */}
      <g filter="url(#lh-shadow)">
        <rect x={24} y={72} width={492} height={350} rx={22} fill={win} stroke={line} />
      </g>
      {['#F49CBB', '#E8C66A', '#7FD6B9'].map((c, i) => (
        <circle key={c} cx={50 + i * 18} cy={98} r={5.5} fill={dark ? hexA(p.ink, 0.25) : c} />
      ))}
      <text x={270} y={103} textAnchor="middle" fontFamily={FONTS.spacemono} fontSize={12} letterSpacing={2.4} fill={hexA(p.ink, 0.55)}>
        SOTTO · LISTENING
      </text>
      <line x1={24} y1={120} x2={516} y2={120} stroke={line} />

      {/* voice pill: mic + live waveform */}
      <rect x={48} y={140} width={444} height={66} rx={33} fill="url(#lh-pill)" />
      <circle cx={81} cy={173} r={20} fill={hexA('#FFFFFF', 0.22)} />
      <rect x={76} y={161} width={10} height={17} rx={5} fill="#FFFFFF" />
      <path d="M71 173 a10 10 0 0 0 20 0 M81 183 v5" stroke="#FFFFFF" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      {BARS.map((h, i) => (
        <rect key={i} x={118 + i * 15} y={173 - h * 20} width={7} height={h * 40} rx={3.5} fill="#FFFFFF" opacity={0.55 + h * 0.45} />
      ))}
      <text x={470} y={179} textAnchor="end" fontFamily={FONTS.spacemono} fontSize={14} letterSpacing={1.5} fill="#FFFFFF">
        ⌥ SPACE
      </text>
      <text x={52} y={244} fontFamily={FONTS.instrument} fontStyle="italic" fontSize={cmdSize} fill={p.ink}>
        “{p.command}”
      </text>

      {/* steps, ticked */}
      {steps.map((s, i) => (
        <g key={i} transform={`translate(48 ${270 + i * 46})`}>
          <rect width={262} height={36} rx={18} fill={chip} stroke={line} />
          <circle cx={18} cy={18} r={10} fill={p.pop} />
          <path d="M13 18.5 l3.5 3.5 l6.5 -7" stroke={dark ? p.background : '#FFFFFF'} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x={38} y={23.5} fontFamily={FONTS.familjen} fontWeight={500} fontSize={16} fill={p.ink}>
            {s}
          </text>
          <text x={248} y={23} textAnchor="end" fontFamily={FONTS.spacemono} fontSize={11.5} fill={hexA(p.ink, 0.55)}>
            {times[i]}
          </text>
        </g>
      ))}

      {/* cursor trail from the voice pill to the Send button, then the click */}
      <path d="M470 212 C 520 250, 490 300, 452 352" stroke={p.accent} strokeWidth={3.2} strokeDasharray="0.5 10" strokeLinecap="round" fill="none" />
      <rect x={340} y={344} width={140} height={44} rx={22} fill={p.ink} />
      <text x={398} y={372} textAnchor="middle" fontFamily={FONTS.familjen} fontWeight={700} fontSize={16} fill={dark ? p.background : '#FFFFFF'}>
        Send
      </text>
      <circle cx={454} cy={360} r={26} fill="none" stroke={p.accent2} strokeWidth={3} opacity={0.9} />
      <circle cx={454} cy={360} r={42} fill="none" stroke={p.accent2} strokeWidth={1.6} opacity={0.45} />
      <path d="M454 360 l0 34 l9 -8 l7 15 l7 -3 l-7 -15 l12 0 z" fill={p.ink} stroke={dark ? p.background : '#FFFFFF'} strokeWidth={2.4} strokeLinejoin="round" />

      {/* floating badge */}
      {p.badge && (
        <g transform="rotate(-7 520 40)">
          <rect x={440} y={18} width={158} height={46} rx={23} fill={p.accent2} />
          <text x={519} y={50} textAnchor="middle" fontFamily={FONTS.instrument} fontStyle="italic" fontSize={27} fill={dark ? p.background : p.ink}>
            {p.badge}
          </text>
        </g>
      )}
      {/* sparkles */}
      {[[566, 118, 13], [12, 452, 10], [548, 448, 8]].map(([sx, sy, r], i) => (
        <path key={i} d={`M${sx} ${sy - r} Q${sx} ${sy} ${sx + r} ${sy} Q${sx} ${sy} ${sx} ${sy + r} Q${sx} ${sy} ${sx - r} ${sy} Q${sx} ${sy} ${sx} ${sy - r}Z`} fill={i === 0 ? p.accent : p.accent2} />
      ))}
    </svg>
  );
}

export default function LaunchHero(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = lum(p.background) < 110;

  const pad = stacked ? W * 0.08 : Math.max(W * 0.055, H * 0.1);
  // Visual box: width of the 600×500 svg.
  const visW = stacked ? Math.min(W * 0.74, H * 0.52 * 1.2) : strip ? H * 0.98 * 1.2 : Math.min(W * 0.48, H * 0.86 * 1.2);
  const visH = (visW * 5) / 6;
  const visX = stacked ? (W - visW) / 2 : W - pad * (strip ? 0.6 : 0.7) - visW;
  const visY = stacked ? H * 0.05 : (H - visH) / 2 + (strip ? H * 0.02 : 0);

  const colW = stacked ? W - pad * 2 : visX - pad - W * 0.03;
  const head = stacked ? Math.min(W * 0.11, H * 0.095) : Math.min(H * (strip ? 0.24 : 0.2), colW * 0.24);
  const small = Math.max(head * (strip ? 0.2 : 0.16), 13);

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.ink, fontFamily: FONTS.familjen }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.06 : 0.1, size: Math.round(Math.min(W, H) / 22), color: dark ? '255,255,255' : '35,25,66' }}
        lift={dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.55)'}
        glows={[
          { x: visX + visW * 0.55, y: visY + visH * 0.45, size: visW * 1.5, color: hexA(p.accent2, dark ? 0.3 : 0.75), opacity: 0.9 },
          { x: visX + visW * 0.1, y: visY + visH * 0.9, size: visW * 1.1, color: hexA(p.accent, dark ? 0.25 : 0.35), opacity: 0.7 },
          { x: stacked ? W * 0.15 : W * 0.05, y: H * 0.05, size: Math.max(W, H) * 0.6, color: hexA(p.accent2, dark ? 0.15 : 0.45), opacity: 0.6 },
        ]}
        grain={dark ? 0.06 : 0.04}
        vignette={dark ? 0.5 : 0.06}
      />
      {/* airbrush dots: tiny haze particles */}
      {Array.from({ length: 26 }, (_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: rand(i * 3.3) * W,
            top: rand(i * 7.9) * H,
            width: 2 + rand(i) * Math.min(W, H) * 0.008,
            height: 2 + rand(i) * Math.min(W, H) * 0.008,
            borderRadius: '50%',
            background: i % 3 ? hexA(p.accent, 0.25) : hexA(p.accent2, 0.6),
          }}
        />
      ))}

      <Window p={p} x={visX} y={visY} w={visW} />

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked
            ? { top: visY + visH * 0.9 + H * 0.03, textAlign: 'center' as const }
            : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2, marginBottom: small, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div
          style={{
            fontFamily: FONTS.spacemono,
            fontSize: small * 0.82,
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            color: p.accent,
            display: 'flex',
            alignItems: 'center',
            justifyContent: stacked ? 'center' : 'flex-start',
            gap: small * 0.6,
          }}
        >
          <span style={{ width: small * 0.5, height: small * 0.5, borderRadius: '50%', background: p.pop, boxShadow: `0 0 0 ${small * 0.22}px ${hexA(p.pop, 0.25)}` }} />
          {p.eyebrow}
        </div>
        <div
          style={{
            ...displayFace('instrument', { italic: false }),
            fontSize: head,
            lineHeight: 0.92,
            letterSpacing: '-0.02em',
            marginTop: small * 0.7,
            color: p.ink,
            whiteSpace: strip ? 'nowrap' : undefined,
          }}
        >
          {p.headline}
          {strip ? ' ' : <br />}
          <span style={{ fontStyle: 'italic', color: p.accent }}>{p.headlineItalic}</span>
        </div>
        {!strip && p.body && (
          <div style={{ fontSize: small * 1.05, lineHeight: 1.45, marginTop: small * 1.1, maxWidth: stacked ? colW * 0.86 : colW * 0.92, marginInline: stacked ? 'auto' : undefined, color: hexA(p.ink, 0.82) }}>
            {p.body}
          </div>
        )}
        {(p.cta || p.note) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: small * 1.1, justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.9 : 1.5) }}>
            {p.cta && (
              <span
                style={{
                  padding: `${small * 0.7}px ${small * 1.4}px`,
                  borderRadius: 999,
                  fontWeight: 700,
                  fontSize: small * 0.98,
                  color: dark ? p.background : '#FBF9FF',
                  background: p.accent,
                  boxShadow: `0 ${small * 0.5}px ${small * 1.8}px ${hexA(p.accent, 0.35)}, 0 0 0 1px ${hexA('#FFFFFF', 0.2)} inset`,
                  whiteSpace: 'nowrap',
                }}
              >
                {p.cta} →
              </span>
            )}
            {p.note && (
              <span style={{ fontFamily: FONTS.spacemono, fontSize: small * 0.72, letterSpacing: '0.16em', textTransform: 'uppercase', color: hexA(p.ink, 0.7), whiteSpace: 'nowrap' }}>{p.note}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
