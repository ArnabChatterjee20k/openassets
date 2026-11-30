import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, clamp, displayFace, ease, hexA, mix, prog, tempo, typed } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Customer Quote',
  category: 'quote',
  description:
    'Square testimonial for feeds: Memphis shapes slide in around a HUD frame, a giant quote mark drops, the quote rises word by word and a marker swipes under the key phrase on the beat; then the avatar, name, role and a stat chip pop in.',
  tags: ['quote', 'testimonial', 'social', 'customer', 'memphis', 'square'],
};

// 60 fps, 120 BPM: beat = 30 frames, bar = 120. 4 bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  label: text('HUD label').default('user log // 0042'),
  brand: text('Brand line').default('kempt ▸ customer stories'),
  quote: textarea().default('I used to spend every morning triaging. Now Kempt has filed the receipts and muted the pitches before I wake up, so I just answer people.'),
  highlight: text('Key phrase').default('just answer people.'),
  name: text().default('Priya Raman'),
  role: text().default('Founder, Fernhouse Ceramics'),
  stat: text('Stat chip (empty to hide)').default('−4.5 h / week in email'),
  avatar: image('Photo (optional)').default(''),
  font: font('Name font').default('chakra'),
  background: color().default('#FFF6E9'),
  surface: color('Cards').default('#FFE3D3'),
  ink: color('Ink').default('#1A1A2E'),
  accent: color().default('#FF6F91'),
  accent2: color('Second color').default('#00B3A4'),
  pop: color('Pop').default('#FFC93C'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  riso: { background: '#F4EFE6', surface: '#EAE2D3', ink: '#1F2A6B', accent: '#FF48B0', accent2: '#0078BF', pop: '#FFE800' },
  'desert-dusk': {
    background: '#2B1B2E',
    surface: '#45293F',
    ink: '#FFE9D6',
    accent: '#FF8E5E',
    accent2: '#E5487A',
    pop: '#FFD27F',
    quote: 'Kempt is the first app that made my inbox feel lighter, not louder. Newsletters wait for Sunday. Clients never get lost.',
    highlight: 'Clients never get lost.',
    name: 'Marco Bellini',
    role: 'Freelance art director',
    stat: '0 missed client emails',
  },
  candy: { font: 'fredoka', background: '#FDF3F8', surface: '#F7DDEB', ink: '#3A1F4A', accent: '#FF7EB6', accent2: '#8A7BFF', pop: '#4FD1C5', stat: '' },
};

type P = z.infer<typeof schema>;

const QUOTE = T.beats(2);
const PERSON = T.beats(7);
const OUTRO = T.bars(3);
const END = video.durationInFrames;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
};

export default function CustomerQuote(p: P) {
  const frame = useCurrentFrame();
  const S = 1080;
  const dark = isDark(p.background);
  const card = dark ? p.surface : '#FFFDF8';
  const outro = prog(frame, END - 30, 30, ease.in);
  const push = mix(1, 1.035, prog(frame, 0, END, ease.inOutSoft));

  // Quote words, with the key phrase marked so the swipe can run under it.
  const words = p.quote.split(' ');
  const hiWords = p.highlight.trim() ? p.highlight.trim().split(' ') : [];
  let hiStart = -1;
  if (hiWords.length) {
    for (let i = 0; i + hiWords.length <= words.length; i++) {
      if (hiWords.every((w, k) => words[i + k] === w)) {
        hiStart = i;
        break;
      }
    }
  }
  const qSize = p.quote.length > 150 ? 50 : p.quote.length > 110 ? 56 : 62;
  const SWIPE = T.beats(5);

  // Memphis shapes slide in from the edges on bar 1, then drift.
  const slide = (at: number) => prog(frame, at, 34, ease.out);
  const bob = (k: number) => Math.sin(frame / 40 + k) * 8;
  const mark = prog(frame, T.beat, 22, ease.backOut);
  const frameDraw = prog(frame, 6, 40, ease.inOutSoft);

  const initials = p.name
    .split(' ')
    .map((w) => w[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const av = prog(frame, PERSON, 22, ease.backOut);

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink, fontFamily: FONTS.sora }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.1 : 0.13, size: 36, y: -frame * 0.12, color: dark ? '255,255,255' : '26,26,46', fade: 0.9 }}
        lift={dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.5)'}
        glows={[]}
        grain={0}
        vignette={dark ? 0.45 : 0.06}
      />

      <AbsoluteFill style={{ scale: String(push * mix(1, 0.96, outro)), opacity: 1 - outro, translate: `0 ${outro * 40}px` }}>
        <svg style={{ position: 'absolute', inset: 0 }} width={S} height={S}>
          {/* pink disc top-right */}
          <circle cx={mix(1300, 1010, slide(0))} cy={70 + bob(0)} r={170} fill={p.accent} stroke={p.ink} strokeWidth={6} />
          {/* teal squiggle bottom-left */}
          <path
            d={Array.from({ length: 31 }, (_, i) => `${i ? 'L' : 'M'}${mix(-400, 40, slide(8)) + i * 11} ${1012 + Math.sin(i / 2.6 + frame / 10) * 16}`).join(' ')}
            fill="none"
            stroke={p.accent2}
            strokeWidth={11}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* yellow triangle bottom-right */}
          <g transform={`translate(${mix(1250, 990, slide(14))} ${985 + bob(2)}) rotate(${frame * 0.5})`}>
            <polygon points="0,-44 38,22 -38,22" fill={p.pop} stroke={p.ink} strokeWidth={6} strokeLinejoin="round" />
          </g>
          {/* HUD frame corners */}
          {(() => {
            const s = 64 * frameDraw;
            const a = 52;
            const b = S - 52;
            const c = (x: number, y: number, sx: number, sy: number) => `M${x} ${y + sy * s} L${x} ${y} L${x + sx * s} ${y}`;
            return <path d={[c(a, a, 1, 1), c(b, a, -1, 1), c(a, b, 1, -1), c(b, b, -1, -1)].join(' ')} fill="none" stroke={p.ink} strokeWidth={6} strokeLinecap="square" opacity={frameDraw} />;
          })()}
          {/* confetti ticks */}
          {[
            [160, 70, 0.4],
            [760, 50, 2.1],
            [70, 560, 1.2],
            [1030, 640, 2.8],
            [560, 1040, 0.9],
          ].map(([x, y, a], i) => (
            <line key={i} x1={x} y1={y} x2={x + Math.cos(a + frame / 80) * 26} y2={y + Math.sin(a + frame / 80) * 26} stroke={i % 2 ? p.accent2 : p.ink} strokeWidth={6} strokeLinecap="round" opacity={prog(frame, 10 + i * 4, 14)} />
          ))}
        </svg>
        <Dust frame={frame} width={S} height={S} count={18} color={p.accent} seed={9} speed={0.6} opacity={0.35} maxSize={5} />

        {/* HUD label types itself in; the brand line replaces it in bar 4 */}
        <div style={{ position: 'absolute', left: 104, top: 104, fontFamily: FONTS.majormono, fontSize: 32, letterSpacing: '0.06em', color: p.ink, opacity: 1 - prog(frame, OUTRO - 10, 14, ease.in), translate: `0 ${-prog(frame, OUTRO - 10, 14, ease.in) * 14}px` }}>
          {typed(frame, 8, FPS, 26, p.label)}
          <span style={{ opacity: Math.floor(frame / 15) % 2 ? 0 : 1, color: p.accent }}>▌</span>
        </div>

        {/* Giant quote mark */}
        <div
          style={{
            position: 'absolute',
            left: 84,
            top: 116,
            ...displayFace('chakra'),
            fontSize: 440,
            lineHeight: 1,
            color: p.accent,
            WebkitTextStroke: `5px ${p.ink}`,
            scale: String(mark),
            rotate: `${mix(-30, -6, mark)}deg`,
            transformOrigin: '30% 60%',
          }}
        >
          “
        </div>

        {/* The quote, word by word, with a marker swipe under the key phrase */}
        <div style={{ position: 'absolute', left: 104, top: 348, width: 872, display: 'flex', flexWrap: 'wrap', columnGap: '0.26em', rowGap: qSize * 0.12, fontSize: qSize, fontWeight: 600, lineHeight: 1.14, letterSpacing: '-0.015em', isolation: 'isolate' }}>
          {words.map((w, i) => {
            const t = prog(frame, QUOTE + i * 2.4, 20, ease.out);
            const hi = hiStart >= 0 && i >= hiStart && i < hiStart + hiWords.length;
            const sw = hi ? prog(frame, SWIPE + (i - hiStart) * 4, 14, ease.out) : 0;
            return (
              <span key={i} style={{ position: 'relative', display: 'inline-block', opacity: clamp(t * 1.4), translate: `0 ${(1 - t) * 26}px`, filter: t < 1 ? `blur(${(1 - t) * 8}px)` : undefined }}>
                {hi && <span style={{ position: 'absolute', left: '-0.14em', right: i < hiStart + hiWords.length - 1 ? '-0.3em' : '-0.12em', bottom: '0.02em', height: '0.5em', background: p.accent, zIndex: -1, scale: `${sw} 1`, transformOrigin: 'left center' }} />}
                {w}
              </span>
            );
          })}
        </div>

        {/* Stat chip lands on beat 2 of bar 3 */}
        {p.stat && (
          <div
            style={{
              position: 'absolute',
              left: 104,
              top: 744,
              padding: '14px 26px',
              background: p.pop,
              color: '#1A1A2E',
              border: `5px solid ${p.ink}`,
              borderRadius: 14,
              boxShadow: `8px 8px 0 ${p.ink}`,
              ...displayFace('chakra'),
              fontSize: 44,
              letterSpacing: '0.01em',
              rotate: '-2deg',
              transformOrigin: 'left center',
              scale: String(prog(frame, T.bars(2), 22, ease.backOut)),
              opacity: clamp(prog(frame, T.bars(2), 8)),
            }}
          >
            {p.stat}
          </div>
        )}

        {/* Person */}
        <div style={{ position: 'absolute', left: 104, top: p.stat ? 852 : 790, display: 'flex', alignItems: 'center', gap: 28 }}>
          <div
            style={{
              width: 112,
              height: 112,
              borderRadius: '50%',
              border: `5px solid ${p.ink}`,
              boxShadow: `7px 7px 0 ${p.accent2}`,
              background: p.accent2,
              overflow: 'hidden',
              display: 'grid',
              placeItems: 'center',
              scale: String(av),
              flex: 'none',
            }}
          >
            {p.avatar ? <Img src={p.avatar} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ ...displayFace('chakra'), fontSize: 46, color: '#1A1A2E' }}>{initials}</span>}
          </div>
          <div>
            <div style={{ ...displayFace(p.font), fontSize: 52, lineHeight: 1.05, letterSpacing: '-0.01em', opacity: prog(frame, PERSON + 6, 16), translate: `${mix(-24, 0, prog(frame, PERSON + 6, 22))}px 0` }}>{p.name}</div>
            <div style={{ fontSize: 40, color: hexA(p.ink, 0.8), marginTop: 4, opacity: prog(frame, PERSON + 12, 16), translate: `${mix(-24, 0, prog(frame, PERSON + 12, 22))}px 0` }}>{p.role}</div>
          </div>
        </div>

        {/* Brand line, bar 4 */}
        <div style={{ position: 'absolute', left: 104, top: 104, fontFamily: FONTS.majormono, fontSize: 32, letterSpacing: '0.06em', color: p.ink, opacity: prog(frame, OUTRO, 20), translate: `0 ${mix(-14, 0, prog(frame, OUTRO, 24))}px` }}>
          {p.brand}
        </div>
        <Glint frame={frame} start={OUTRO + 10} dur={40} style={{ position: 'absolute', left: 84, top: 116, ...displayFace('chakra'), fontSize: 440, lineHeight: 1, rotate: '-6deg', transformOrigin: '30% 60%' }}>
          “
        </Glint>
      </AbsoluteFill>
      <FilmOverlay grain={0.04} vignette={dark ? 0.4 : 0.1} frame={frame} />
    </AbsoluteFill>
  );
}
