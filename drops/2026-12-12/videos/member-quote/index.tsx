import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, num, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Dust, FilmOverlay, Glint, WordsIn, clamp, ease, hexA, mix, prog, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Member Quote',
  category: 'quote',
  description:
    'Square testimonial for Housecall: a big orange quote mark stamps in on the beat, the member’s words rise line by line, a coiled phone cord underlines the punchline, then their photo, name and star rating land.',
  tags: ['quote', 'testimonial', 'review', 'social', 'square', 'cleaning'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120 frames. 4 bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text('Eyebrow').default('Member stories'),
  quote: textarea('Quote').default('I finally tackled the laundry mountain because Priya was on the line.'),
  highlight: text('Punchline (underlined)').default('Forty minutes flew by.'),
  name: text('Name').default('Dana Okafor'),
  role: text('Role').default('Housecall member since 2025 · Leeds'),
  avatar: image('Photo (optional)').default(''),
  rating: num(0, 5, 1, 'Stars').default(5),
  brand: text('Brand').default('Housecall'),
  background: color('Background').default('#F4E9D8'),
  surface: color('Surface').default('#E6D3B3'),
  ink: color('Ink').default('#2E2A24'),
  accent: color('Accent').default('#D96C3D'),
  accent2: color('Cord').default('#2C7873'),
  pop: color('Pop').default('#E9B44C'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'late-night': {
    background: '#2B1B2E', surface: '#45293F', ink: '#FFE9D6', accent: '#FF8E5E', accent2: '#5FB8AE', pop: '#FFD27F',
    quote: 'Night shifts mean I clean at 1 am. Now Theo folds with me from Lisbon.', highlight: 'It feels like a sleepover.', name: 'Rafa M.', role: 'Nurse · Housecall member',
  },
  matcha: { background: '#EEF1E6', surface: '#DCE3CC', ink: '#1E2A1A', accent: '#6A8D3A', accent2: '#C9A227', pop: '#E85D3F', quote: 'Four flatmates, one call, every Sunday at seven.', highlight: 'No more chore rota fights.', name: 'Ines, Kofi, Lu & Sam', role: 'Flat 4B · Housecall since March' },
  'nordic-frost': { background: '#E9EEF1', surface: '#D3DDE3', ink: '#17242E', accent: '#E4572E', accent2: '#2F6F8F', pop: '#F2B90F', quote: 'Body-doubling used to mean begging someone to come over.', highlight: 'Now I just press call.', name: 'Jordan Lee', role: 'ADHD coach · Housecall member', rating: 4 },
};

type P = z.infer<typeof schema>;

const W = 1080;
const H = 1080;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
};

function starPath(cx: number, cy: number, R: number, r: number, n: number) {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + (i / (n * 2)) * Math.PI * 2;
    const k = i % 2 ? r : R;
    d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * k).toFixed(1)},${(cy + Math.sin(a) * k).toFixed(1)}`;
  }
  return d + 'Z';
}

/** Coiled phone cord running left → right, as a path inside a w × h box. */
function cordPath(w: number, h: number, loops: number) {
  const N = loops * 18;
  const r = h * 0.42;
  let d = '';
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const a = t * loops * Math.PI * 2;
    const k = Math.min(1, t * 10, (1 - t) * 10);
    // Round loops: the backward swing outruns the forward travel, so each turn crosses itself.
    const x = 6 + t * (w - 12) - Math.sin(a) * r * 0.95 * k;
    const y = h / 2 - Math.cos(a) * r * k;
    d += `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
  }
  return d;
}

export default function MemberQuote(p: P) {
  const frame = useCurrentFrame();
  const { durationInFrames: END } = useVideoConfig();
  const dark = isDark(p.background);

  const STAMP = 6;
  const QUOTE = 18;
  const HL = T.bars(1) - 10;
  const CORD = T.bars(1) + T.beats(1);
  const WHO = T.bars(1) + T.beats(3);
  const STARS = T.bars(2) + T.beats(1);
  const GLINT = T.bars(3);

  const stamp = prog(frame, STAMP, 22, ease.backOut);
  const exit = prog(frame, END - 24, 24, ease.in);
  const push = mix(1, 1.035, prog(frame, 0, END, ease.inOutSoft));
  const words = p.quote.split(' ').length;
  const qSize = p.quote.length > 110 ? 50 : p.quote.length > 75 ? 58 : 64;
  const hlSize = p.highlight.length > 28 ? 62 : 74;
  const cordT = prog(frame, CORD, 36, ease.inOutSoft);
  const who = prog(frame, WHO, 28, ease.out);
  const initials = p.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join('');

  return (
    <AbsoluteFill style={{ background: p.background, color: p.ink, overflow: 'hidden' }}>
      {/* paper: lift, drifting dot grid, kraft disc breathing, a girard sun */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 60% at 40% 40%, ${hexA('#FFFFFF', dark ? 0.05 : 0.5)} 0%, transparent 70%)` }} />
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(circle, ${hexA(p.ink, dark ? 0.14 : 0.1)} 2px, transparent 3px)`,
          backgroundSize: '48px 48px',
          backgroundPosition: `${frame * 0.2}px ${-frame * 0.12}px`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 600,
          top: -260,
          width: 760,
          height: 760,
          borderRadius: '50%',
          background: p.surface,
          scale: String(mix(0.85, 1, prog(frame, 0, 50)) * (1 + Math.sin(frame / 45) * 0.015)),
        }}
      />
      <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
        <g transform={`translate(950 150) rotate(${frame * 0.35}) scale(${prog(frame, 10, 30, ease.backOut)})`}>
          <path d={starPath(0, 0, 96, 28, 8)} fill={p.pop} stroke={p.ink} strokeWidth={5} strokeLinejoin="round" />
          <circle r={16} fill={p.accent} stroke={p.ink} strokeWidth={4} />
        </g>
      </svg>
      <Dust frame={frame} width={W} height={H} count={18} color={p.pop} seed={9} speed={0.6} opacity={0.6} maxSize={7} />

      <AbsoluteFill style={{ scale: String(push), opacity: 1 - exit, translate: `0 ${-exit * 20}px` }}>
        {/* eyebrow */}
        <div
          style={{
            position: 'absolute',
            left: 104,
            top: 262,
            fontFamily: FONTS.familjen,
            fontWeight: 700,
            fontSize: 26,
            letterSpacing: '0.24em',
            whiteSpace: 'nowrap',
            textTransform: 'uppercase',
            opacity: prog(frame, 0, 20),
            display: 'flex',
            gap: 14,
            alignItems: 'center',
          }}
        >
          <span style={{ width: 18, height: 18, borderRadius: '50%', background: p.accent2, border: `3px solid ${p.ink}`, scale: String(1 + Math.sin(frame / 12) * 0.1) }} />
          {p.brand} · {p.eyebrow}
        </div>

        {/* the quote mark stamps in on the first beat */}
        <div
          style={{
            position: 'absolute',
            left: 70,
            top: 70,
            fontFamily: FONTS.youngserif,
            fontSize: 460,
            lineHeight: 1,
            color: p.accent,
            textShadow: `10px 10px 0 ${p.ink}`,
            scale: String(mix(1.6, 1, stamp)),
            rotate: `${mix(-14, -4, stamp)}deg`,
            opacity: clamp(stamp * 2),
            transformOrigin: '30% 40%',
            height: 300,
          }}
        >
          “
        </div>

        {/* quote */}
        <div style={{ position: 'absolute', left: 100, top: 330, width: 860 }}>
        <WordsIn
          text={p.quote}
          frame={frame}
          start={QUOTE}
          stagger={Math.max(2, Math.min(4, Math.round(70 / words)))}
          dur={20}
          rise={26}
          style={{ fontFamily: FONTS.youngserif, fontSize: qSize, lineHeight: 1.16, letterSpacing: '-0.02em', columnGap: '0.26em' }}
        />

        {/* punchline + coiled cord underline */}
        <div style={{ marginTop: 30 }}>
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <WordsIn text={p.highlight} frame={frame} start={HL} stagger={5} dur={20} rise={24} style={{ fontFamily: FONTS.youngserif, fontSize: hlSize, lineHeight: 1.1, letterSpacing: '-0.025em', color: p.accent }} />
            <Glint frame={frame} start={GLINT} dur={40} style={{ position: 'absolute', inset: 0, fontFamily: FONTS.youngserif, fontSize: hlSize, lineHeight: 1.1, letterSpacing: '-0.025em' }}>
              {p.highlight}
            </Glint>
            <svg width="100%" height={40} viewBox={`0 0 ${Math.min(860, p.highlight.length * hlSize * 0.5)} 40`} preserveAspectRatio="none" style={{ display: 'block', width: Math.min(860, p.highlight.length * hlSize * 0.5), marginTop: 6, overflow: 'visible' }}>
              <path
                d={cordPath(Math.min(860, p.highlight.length * hlSize * 0.5), 40, Math.max(8, Math.round(Math.min(860, p.highlight.length * hlSize * 0.5) / 30)))}
                fill="none"
                stroke={p.accent2}
                strokeWidth={5}
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1 - cordT}
              />
            </svg>
          </div>
        </div>
        </div>

        {/* attribution */}
        <div style={{ position: 'absolute', left: 100, bottom: 110, display: 'flex', alignItems: 'center', gap: 28, opacity: who, translate: `${mix(-40, 0, who)}px 0` }}>
          <div style={{ position: 'relative', width: 128, height: 128, flex: 'none' }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: p.ink, translate: '7px 7px' }} />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: '50%',
                overflow: 'hidden',
                border: `5px solid ${p.ink}`,
                background: p.accent2,
                display: 'grid',
                placeItems: 'center',
                fontFamily: FONTS.youngserif,
                fontSize: 54,
                color: '#FBF5EA',
              }}
            >
              {p.avatar ? <Img src={p.avatar} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
            </div>
          </div>
          <div>
            <div style={{ fontFamily: FONTS.familjen, fontWeight: 700, fontSize: 48, lineHeight: 1.1 }}>{p.name}</div>
            <div style={{ fontFamily: FONTS.familjen, fontSize: 36, opacity: 0.8, marginTop: 6, maxWidth: 720 }}>{p.role}</div>
            <svg width={5 * 52} height={50} style={{ marginTop: 10, overflow: 'visible' }}>
              {Array.from({ length: 5 }, (_, i) => {
                const on = i < p.rating;
                const s = prog(frame, STARS + i * T.beats(0.5), 16, ease.backOut);
                return (
                  <g key={i} transform={`translate(${24 + i * 52} 24) scale(${on ? s : prog(frame, STARS, 16)})`}>
                    <path d={starPath(0, 0, 22, 10, 5)} fill={on ? p.pop : 'none'} stroke={p.ink} strokeWidth={3.5} strokeLinejoin="round" />
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

      </AbsoluteFill>
      <FilmOverlay grain={0.06} vignette={dark ? 0.45 : 0.15} frame={frame} />
    </AbsoluteFill>
  );
}
