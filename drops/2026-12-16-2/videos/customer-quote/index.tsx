import type { CSSProperties } from 'react';
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, FilmOverlay, clamp, displayFace, ease, mix, prog, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Customer Quote',
  category: 'quote',
  description:
    'Square testimonial for an AI-teammates product: a hot-pink quote slab slams in, the quote rises word by word in Bodoni italic with a lemon highlighter on the key phrase, then the customer card and a "teammate" chip land with hard offset shadows.',
  tags: ['quote', 'testimonial', 'customer story', 'social', 'neo-brutalist', 'ai agents'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120. 4 bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('Customer stories · Nº 12'),
  quote: textarea().default("Iris answered 1,240 tickets in her first week. We still haven't found her desk."),
  highlight: text('Phrase to highlight').default('1,240 tickets'),
  name: text().default('Maya Okafor'),
  role: text().default('Owner, Fernwood Ceramics'),
  avatar: image('Customer photo (optional)').default(''),
  teammate: text('Teammate chip').default('Iris · Support teammate'),
  quoteFont: font('Quote font').default('bodoni'),
  background: color().default('#FFFDF2'),
  ink: color('Ink & outlines').default('#000000'),
  accent: color('Quote slab').default('#FF5C8A'),
  card: color('Name card').default('#5C8AFF'),
  highlighter: color().default('#FFE45C'),
  pop: color('Status dot').default('#00D1A0'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  riso: { background: '#F4EFE6', ink: '#1F2A6B', accent: '#FF48B0', card: '#0078BF', highlighter: '#FFE800', pop: '#00A95C' },
  memphis: {
    background: '#FFF6E9',
    ink: '#1A1A2E',
    accent: '#00B3A4',
    card: '#FF6F91',
    highlighter: '#FFC93C',
    pop: '#FFC93C',
    quote: 'Vera closed our November books on December 2nd. Our accountant asked who we hired.',
    highlight: 'December 2nd',
    name: 'Daniel Reyes',
    role: 'Co-founder, Pico Bakehouse',
    teammate: 'Vera · Bookkeeping teammate',
  },
  bauhaus: { background: '#F2EBDD', ink: '#111111', accent: '#D9381E', card: '#F2B90F', highlighter: '#F2B90F', pop: '#1D4E9E', quoteFont: 'dmserif' },
  sales: {
    accent: '#5C8AFF',
    card: '#FF5C8A',
    quote: 'Otto follows up with every lead in four minutes, even at 2 am. Our pipeline doubled by March.',
    highlight: 'pipeline doubled',
    name: 'Priya Nair',
    role: 'Founder, Stillwater Yoga',
    teammate: 'Otto · Sales teammate',
  },
};

type P = z.infer<typeof schema>;

const S = 1080;
const M = 80;

// Timeline (frames)
const SLAB = 0; // quote slab slams on the downbeat
const WORDS = T.beats(1); // words rise from beat 2
const SWIPE = T.bars(1) + T.beats(1); // highlighter on beat 2 of bar 2
const CARD = T.bars(2); // customer card on bar 3
const CHIP = T.bars(2) + T.beats(1);
const EXIT = T.bars(4) - 42;

const brut = (p: P, fill: string, shadow = 12, bw = 6): CSSProperties => ({
  background: fill,
  border: `${bw}px solid ${p.ink}`,
  boxShadow: `${shadow}px ${shadow}px 0 ${p.ink}`,
  borderRadius: 22,
});

const hexRgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
};

/** Character range of the highlight phrase inside the quote (case-insensitive). */
function highlightRange(quote: string, phrase: string): [number, number] {
  if (!phrase.trim()) return [-1, -1];
  const i = quote.toLowerCase().indexOf(phrase.toLowerCase().trim());
  return i < 0 ? [-1, -1] : [i, i + phrase.trim().length];
}

export default function CustomerQuote(p: P) {
  const frame = useCurrentFrame();
  const out = (delay: number) => prog(frame, EXIT + delay, 20, ease.in);

  // Slab: slams down, shakes, then breathes for the rest of the clip.
  const slab = prog(frame, SLAB, 16, ease.out);
  const land = prog(frame, SLAB + 10, 14, ease.backOut);
  const shake = frame > 12 && frame < 28 ? Math.sin(frame * 2.3) * (28 - frame) * 0.7 : 0;
  const breathe = Math.sin(frame / 30) * 1.5;

  // Quote words with their character offsets, so the highlight can find them.
  const words: { w: string; start: number; end: number }[] = [];
  let cursor = 0;
  for (const w of p.quote.split(/\s+/).filter(Boolean)) {
    const start = p.quote.indexOf(w, cursor);
    words.push({ w, start, end: start + w.length });
    cursor = start + w.length;
  }
  const [hs, he] = highlightRange(p.quote, p.highlight);
  const hiIdx = words.map((w, i) => (w.end > hs && w.start < he ? i : -1)).filter((i) => i >= 0);
  const len = p.quote.length;
  const size = len > 110 ? 70 : len > 80 ? 80 : 88;
  const stagger = Math.max(2, Math.min(5, Math.floor(84 / Math.max(1, words.length))));

  const card = prog(frame, CARD, 24, ease.out);
  const cardShadow = prog(frame, CARD + 12, 16, ease.backOut);
  const chip = prog(frame, CHIP, 22, ease.backOut);
  const pulse = 0.5 + 0.5 * Math.sin(frame / 7);
  const initials = p.name
    .split(' ')
    .map((s) => s[0] ?? '')
    .join('')
    .slice(0, 2);

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, overflow: 'hidden' }}>
      <Backdrop base={p.background} frame={frame} lift="rgba(255,255,255,0)" grid={{ opacity: 0.2, size: 40, x: frame * 0.2, y: -frame * 0.2, color: hexRgb(p.ink), fade: 1.2 }} vignette={0} grain={0} />

      <AbsoluteFill style={{ scale: String(mix(1, 1.03, prog(frame, 0, EXIT, ease.inOutSoft))) }}>
        {/* Quote-mark slab */}
        <div
          style={{
            position: 'absolute',
            left: M,
            top: 72,
            width: 220,
            height: 190,
            ...brut(p, p.accent, 14 * land, 6),
            rotate: `${mix(-14, -4, slab) + breathe}deg`,
            translate: `${shake}px ${mix(-360, 0, slab) - out(0) * 420}px`,
            opacity: clamp(slab * 3),
            overflow: 'hidden',
          }}
        >
          <div style={{ ...displayFace('bodoni'), position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', fontSize: 300, lineHeight: 1, paddingTop: 10, color: p.ink }}>“</div>
        </div>
        {/* mint sparkle spinning off the slab's corner */}
        <svg
          width={86}
          height={86}
          viewBox="-50 -50 100 100"
          style={{ position: 'absolute', left: M + 196, top: 228, overflow: 'visible', rotate: `${frame * 1.3}deg`, scale: String(prog(frame, 22, 20, ease.backOut) * (1 - out(0))) }}
        >
          <path d="M0,-48 C6,-12 12,-6 48,0 C12,6 6,12 0,48 C-6,12 -12,6 -48,0 C-12,-6 -6,-12 0,-48Z" fill={p.pop} stroke={p.ink} strokeWidth={6} strokeLinejoin="round" />
        </svg>

        {/* Eyebrow, right-anchored */}
        <div
          style={{
            position: 'absolute',
            right: M,
            top: 112,
            fontFamily: FONTS.italiana,
            fontSize: 44,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: p.ink,
            whiteSpace: 'nowrap',
            opacity: prog(frame, 14, 24) * (1 - out(4)),
            translate: `${mix(30, 0, prog(frame, 14, 30))}px 0`,
          }}
        >
          {p.eyebrow}
        </div>
        <div
          style={{
            position: 'absolute',
            right: M,
            top: 176,
            width: 420,
            height: 6,
            background: p.ink,
            transformOrigin: 'right',
            scale: `${prog(frame, 20, 30, ease.inOutSoft) * (1 - out(4))} 1`,
          }}
        />

        {/* The quote */}
        <div
          style={{
            position: 'absolute',
            left: M,
            right: M,
            top: 318,
            ...displayFace(p.quoteFont),
            fontSize: size,
            lineHeight: 1.08,
            letterSpacing: '-0.025em',
            color: p.ink,
          }}
        >
          {words.map((wd, i) => {
            const t = prog(frame, WORDS + i * stagger, 22, ease.out);
            const hi = hiIdx.indexOf(i);
            const sweep = hi >= 0 ? prog(frame, SWIPE + hi * 6, 14, ease.inOutSoft) : 0;
            const isLastHi = hi === hiIdx.length - 1;
            const o = out(4 + Math.min(10, Math.floor(i / 3) * 2));
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  paddingRight: hi >= 0 && !isLastHi ? '0.24em' : 0,
                  marginRight: hi >= 0 && !isLastHi ? 0 : '0.24em',
                  opacity: clamp(t * 2) * (1 - o),
                  translate: `0 ${mix(44, 0, t) + o * 60}px`,
                  filter: t < 1 ? `blur(${(1 - t) * 10}px)` : undefined,
                  backgroundImage: hi >= 0 ? `linear-gradient(${p.highlighter}, ${p.highlighter})` : undefined,
                  backgroundRepeat: 'no-repeat',
                  backgroundSize: `${sweep * 100}% 46%`,
                  backgroundPosition: '0 82%',
                }}
              >
                {wd.w}
              </span>
            );
          })}
        </div>

        {/* Customer card */}
        <div
          style={{
            position: 'absolute',
            left: M,
            right: M + 12,
            top: 808,
            height: 184,
            ...brut(p, p.card, 14 * cardShadow, 6),
            display: 'flex',
            alignItems: 'center',
            gap: 30,
            padding: '0 34px',
            boxSizing: 'border-box',
            translate: `${mix(-1100, 0, card) - out(14) * 1100}px 0`,
            rotate: `${mix(-6, -1, card)}deg`,
          }}
        >
          <div
            style={{
              width: 124,
              height: 124,
              flex: 'none',
              borderRadius: '50%',
              border: `6px solid ${p.ink}`,
              background: p.highlighter,
              overflow: 'hidden',
              display: 'grid',
              placeItems: 'center',
              boxSizing: 'border-box',
            }}
          >
            {p.avatar ? (
              <Img src={p.avatar} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <span style={{ ...displayFace('bodoni'), fontSize: 54, lineHeight: 1, letterSpacing: '-0.04em', color: p.ink, paddingBottom: 6, paddingRight: 4 }}>{initials}</span>
            )}
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontFamily: FONTS.familjen, fontWeight: 700, fontSize: 52, lineHeight: 1.05, color: p.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
            <div style={{ fontFamily: FONTS.familjen, fontWeight: 500, fontSize: 44, lineHeight: 1.15, color: p.ink, marginTop: 6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.role}</div>
          </div>
        </div>

        {/* Teammate chip, stuck on the card's top-right corner */}
        <div
          style={{
            position: 'absolute',
            right: M - 14,
            top: 752,
            ...brut(p, p.background, 8, 5),
            borderRadius: 999,
            padding: '12px 26px',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            fontFamily: FONTS.familjen,
            fontWeight: 700,
            fontSize: 34,
            color: p.ink,
            whiteSpace: 'nowrap',
            rotate: '3deg',
            scale: String(chip * (1 - out(12))),
          }}
        >
          <span style={{ width: 24, height: 24, borderRadius: '50%', background: p.pop, border: `4px solid ${p.ink}`, boxShadow: `0 0 0 ${pulse * 8}px ${p.pop}55` }} />
          {p.teammate}
        </div>
      </AbsoluteFill>
      <FilmOverlay grain={0.05} vignette={0.1} frame={frame} />
    </AbsoluteFill>
  );
}
