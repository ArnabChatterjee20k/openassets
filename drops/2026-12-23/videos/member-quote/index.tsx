import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Member Quote',
  category: 'quote',
  description: 'Square testimonial for social: a big serif quote mark drops in, the member’s words rise line by line, then their portrait is circled by a streak ring that closes on the beat, with name, stats and a handwritten sign-off.',
  tags: ['quote', 'testimonial', 'social', 'fitness', 'member story'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  quote: textarea().default('I stopped chasing perfect weeks. Now I just keep the ring warm.'),
  name: text().default('Ingrid Solberg'),
  detail: text('Detail line').default('Bergen · member since 2025'),
  stat: text('Stat chip (empty to hide)').default('142 workouts · 31-day streak'),
  signoff: text('Handwritten note').default('my January, logged'),
  portrait: image('Portrait (optional)').default(''),
  brand: text('Brand label').default('Fjell stories'),
  font: font('Quote font').default('youngserif'),
  background: color().default('#E9EEF1'),
  surface: color().default('#D3DDE3'),
  ink: color('Text').default('#17242E'),
  accent: color().default('#2F6F8F'),
  accent2: color('Ice').default('#A7C4D4'),
  pop: color('Ember').default('#E4572E'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'polar-night': { background: '#0F1D26', surface: '#1B2E3A', ink: '#E9EEF1', accent: '#7FB7D3', accent2: '#2F5468' },
  matcha: {
    background: '#EEF1E6', surface: '#DCE3CC', ink: '#1E2A1A', accent: '#6A8D3A', accent2: '#C9D5AE', pop: '#E85D3F',
    quote: 'Ten minutes of mobility a day. My back hasn’t felt this good in years.', name: 'Tomas Lindqvist', detail: 'Uppsala · Spring Reset finisher', stat: '21 of 21 days', signoff: 'worth every stretch',
  },
  'ink-gold': { background: '#0D0D0F', surface: '#1C1C20', ink: '#F3EDE2', accent: '#C9A45C', accent2: '#3A352C', pop: '#E8D9B5', font: 'dmserif' },
  'coach-quote': { quote: 'Rest days are training days. Fjell finally lets my clients believe that.', name: 'Maja Andersen', detail: 'Strength coach · Oslo', stat: '38 clients on Fjell', signoff: 'coach approved' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
};

const B = {
  mark: T.beats(0.5),
  quote: T.beats(1.5),
  ring: T.bars(2), // bar 3 downbeat: portrait + ring closes
  close: T.bars(2) + T.beats(1.5),
  name: T.bars(2) + T.beats(0.5),
  stat: T.bars(2) + T.beats(2),
  sign: T.bars(3),
};

function Snow({ frame, W, H, c, dark }: { frame: number; W: number; H: number; c: string; dark: boolean }) {
  return (
    <>
      {Array.from({ length: 55 }, (_, i) => {
        const depth = 0.35 + rand(i * 5.3) * 0.65;
        const s = 2 + depth * 6;
        const y = ((rand(i * 8.1) * (H + 40) + frame * (0.4 + depth)) % (H + 40)) - 20;
        const x = rand(i * 2.9) * W + Math.sin(frame / (45 + rand(i) * 40) + i) * 16 * depth;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: c, opacity: (dark ? 0.5 : 0.95) * depth, boxShadow: dark ? undefined : `0 0 0 1px ${hexA('#17242E', 0.05)}` }} />;
      })}
    </>
  );
}

export default function MemberQuote(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const end = video.durationInFrames;
  const dark = isDark(p.background);
  const outro = prog(frame, end - 36, 36, ease.inOut);
  const push = mix(1.03, 1, prog(frame, 0, end, ease.outSoft));
  const glow = 0.5 + 0.5 * Math.sin(frame / 45);

  const markT = prog(frame, B.mark, 30, ease.out);
  const qSize = p.quote.length > 80 ? 62 : p.quote.length > 60 ? 72 : 84;

  // portrait ring
  const PR = 104;
  const PCX = 120 + PR;
  const PCY = 750;
  const ringIn = prog(frame, B.ring, 24, ease.backOut);
  const ringFill = prog(frame, B.ring + 6, B.close - B.ring - 6, ease.inOut);
  const C = 2 * Math.PI * (PR + 16);
  const flash = keys(frame, [B.close - 1, B.close + 3, B.close + 30], [0, 1, 0], [ease.out, ease.outSoft]);
  const shock = prog(frame, B.close, 46, ease.out);
  const head = ringFill * Math.PI * 2;
  const statT = prog(frame, B.stat, 24, ease.backOut);
  const signT = prog(frame, B.sign, 40, ease.inOutSoft);
  const initials = p.name.split(' ').map((w) => w[0] ?? '').join('').slice(0, 2).toUpperCase();

  return (
    <AbsoluteFill style={{ background: p.background, color: p.ink, overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: `linear-gradient(170deg, ${dark ? hexA('#FFFFFF', 0.04) : hexA('#FFFFFF', 0.75)} 0%, transparent 55%)` }} />
      <div style={{ position: 'absolute', left: W * 0.55, top: -260, width: 900, height: 900, borderRadius: '50%', background: `radial-gradient(circle, ${hexA(p.accent2, 0.4 + glow * 0.15)} 0%, transparent 62%)` }} />
      {/* low ridge along the bottom */}
      <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
        <polygon
          points={`0,${H} 0,${H - 70} 140,${H - 140} 260,${H - 90} 420,${H - 190} 560,${H - 100} 700,${H - 160} 860,${H - 80} 1080,${H - 150} 1080,${H}`}
          fill={p.surface}
          opacity={0.9}
          transform={`translate(0 ${mix(160, 0, prog(frame, 0, 60))})`}
        />
      </svg>

      <AbsoluteFill style={{ scale: String(push), opacity: 1 - outro }}>
        <Snow frame={frame} W={W} H={H} c={dark ? '#E9EEF1' : '#FFFFFF'} dark={dark} />

        {/* brand label */}
        <div style={{ position: 'absolute', right: 120, top: 120, display: 'flex', alignItems: 'center', gap: 14, fontFamily: FONTS.familjen, fontWeight: 700, fontSize: 28, letterSpacing: '0.28em', textTransform: 'uppercase', color: p.accent, opacity: prog(frame, 4, 24) }}>
          <span style={{ width: 16, height: 16, borderRadius: '50%', background: p.pop }} />
          {p.brand}
        </div>

        {/* giant quote mark */}
        <div
          style={{
            position: 'absolute',
            left: 96,
            top: 70,
            ...displayFace(p.font),
            fontSize: 380,
            lineHeight: 1,
            color: p.accent,
            opacity: markT * 0.9,
            scale: String(mix(1.35, 1, markT)),
            translate: `0 ${mix(-60, 0, markT) + Math.sin(frame / 50) * 4}px`,
            filter: markT < 1 ? `blur(${(1 - markT) * 14}px)` : undefined,
            transformOrigin: 'left top',
          }}
        >
          “
        </div>

        <WordsIn
          text={p.quote}
          frame={frame}
          start={B.quote}
          stagger={5}
          dur={28}
          rise={30}
          style={{ position: 'absolute', left: 120, top: 305, width: 860, ...displayFace(p.font), fontSize: qSize, lineHeight: 1.08, letterSpacing: '-0.025em', color: p.ink }}
        />

        {/* portrait + streak ring */}
        <div style={{ position: 'absolute', left: PCX - PR, top: PCY - PR, width: PR * 2, height: PR * 2, borderRadius: '50%', overflow: 'hidden', background: p.surface, scale: String(ringIn), opacity: clamp(ringIn * 3) }}>
          {p.portrait ? (
            <Img src={p.portrait} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', background: `linear-gradient(150deg, ${p.accent2}, ${p.accent})`, ...displayFace(p.font), fontSize: 84, color: dark ? p.ink : '#F7FAFB' }}>{initials}</div>
          )}
        </div>
        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          <circle cx={PCX} cy={PCY} r={PR + 16} fill="none" stroke={hexA(p.accent2, 0.6)} strokeWidth={10} opacity={clamp(ringIn * 2)} />
          <circle cx={PCX} cy={PCY} r={PR + 16} fill="none" stroke={p.accent} strokeWidth={10} strokeLinecap="round" opacity={ringFill > 0.005 ? 1 : 0} strokeDasharray={`${C * ringFill} ${C}`} transform={`rotate(-90 ${PCX} ${PCY})`} />
          {ringFill > 0.01 && <circle cx={PCX + Math.sin(head) * (PR + 16)} cy={PCY - Math.cos(head) * (PR + 16)} r={11} fill={p.pop} stroke={p.background} strokeWidth={4} />}
          <circle cx={PCX} cy={PCY} r={PR + 30 + shock * 200} fill="none" stroke={p.pop} strokeWidth={mix(8, 1, shock)} opacity={frame >= B.close ? (1 - shock) * 0.7 : 0} />
        </svg>
        <div style={{ position: 'absolute', left: PCX - 260, top: PCY - 260, width: 520, height: 520, borderRadius: '50%', background: `radial-gradient(circle, ${hexA(p.pop, flash * 0.45)} 0%, transparent 60%)`, pointerEvents: 'none' }} />

        {/* name + detail */}
        <div style={{ position: 'absolute', left: PCX + PR + 52, top: PCY - 92, width: W - (PCX + PR + 52) - 80 }}>
          <WordsIn text={p.name} frame={frame} start={B.name} stagger={4} style={{ fontFamily: FONTS.familjen, fontWeight: 700, fontSize: 54, lineHeight: 1.1 }} />
          <WordsIn text={p.detail} frame={frame} start={B.name + 8} stagger={3} style={{ fontFamily: FONTS.familjen, fontSize: 40, opacity: 0.72, marginTop: 6 }} />
          {p.stat && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 12,
                marginTop: 22,
                padding: '12px 24px',
                borderRadius: 999,
                background: dark ? hexA(p.surface, 0.9) : hexA('#FFFFFF', 0.75),
                border: `1px solid ${hexA(p.ink, 0.1)}`,
                fontFamily: FONTS.familjen,
                fontWeight: 500,
                fontSize: 34,
                whiteSpace: 'nowrap',
                scale: String(statT),
                opacity: clamp(statT * 3),
                transformOrigin: 'left center',
              }}
            >
              <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.pop }} />
              {p.stat}
            </div>
          )}
        </div>

        {/* handwritten sign-off, written on */}
        {p.signoff && (
          <div style={{ position: 'absolute', right: 120, top: 905, fontFamily: FONTS.caveat, fontWeight: 700, fontSize: 58, color: p.pop, rotate: '-4deg', whiteSpace: 'nowrap', clipPath: `inset(-30% ${100 - signT * 100}% -30% -5%)` }}>
            — {p.signoff}
            <svg style={{ position: 'absolute', left: 0, bottom: -10, overflow: 'visible' }} width="100%" height={14} viewBox="0 0 100 14" preserveAspectRatio="none">
              <path d="M2 9 C 30 2, 60 13, 98 4" fill="none" stroke={p.pop} strokeWidth={3} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
        )}
      </AbsoluteFill>
      <FilmOverlay grain={dark ? 0.06 : 0.045} vignette={dark ? 0.45 : 0.12} frame={frame} />
    </AbsoluteFill>
  );
}
