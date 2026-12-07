import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, clamp, displayFace, ease, hexA, mix, prog, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Customer Quote',
  category: 'quote',
  description:
    'Square testimonial clip: a giant Shrikhand quote mark swings in, the quote writes on word by word with a highlighter swipe on the key phrase, then the customer\'s photo, name and a before/after metric land on the beat.',
  tags: ['quote', 'testimonial', 'customer story', 'social', 'bauhaus'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames; 4 bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('Customer story · Magpie-1.2B'),
  quote: textarea().default('We pointed Magpie at 3.1 million product photos on a single GPU. Now support finds the right image just by typing what the customer describes.'),
  highlight: text('Phrase to highlight').default('finds the right image just by typing'),
  name: text().default('Priya Raman'),
  role: text().default('Head of Search, Loomwell'),
  avatar: image('Customer photo (optional)').default(''),
  metricLabel: text('Metric label').default('Median search time'),
  metric: text('Metric').default('4.1 s → 0.3 s'),
  font: font('Quote-mark font').default('shrikhand'),
  quoteFont: font('Quote font').default('fraunces'),
  background: color().default('#F2EBDD'),
  ink: color().default('#111111'),
  accent: color('Accent').default('#D9381E'),
  accent2: color('Accent 2').default('#1D4E9E'),
  pop: color('Highlighter').default('#F2B90F'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  riso: { background: '#F4EFE6', ink: '#1F2A6B', accent: '#FF48B0', accent2: '#0078BF', pop: '#FFE800' },
  terracotta: { background: '#F1E4D3', ink: '#3B1F14', accent: '#C8553D', accent2: '#4F6D58', pop: '#F2A541', name: 'Tomás Ibarra', role: 'CTO, Fieldnote Archive', quote: 'Our archivists used to tag every scan by hand. Magpie made 40 years of photos searchable in a weekend.', highlight: 'searchable in a weekend', metricLabel: 'Photos indexed', metric: '1.8M in 2 days' },
  night: { background: '#111014', ink: '#F3EDE2', accent: '#E8553A', accent2: '#3B6FD0', pop: '#F2B90F' },
};

type P = z.infer<typeof schema>;

const S = 1080;
const PAD = 96;
const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

// Timeline
const MARK = 0; // quote mark swings in on the downbeat
const WORDS = T.beats(1); // quote writes on from beat 2
const SWIPE = T.bars(1) + T.beats(2); // highlighter lands on beat 3 of bar 2
const WHO = T.bars(2); // photo + name on bar 3
const METRIC = T.bars(3); // metric chip on bar 4

const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9À-ɏ]/g, '');

export default function CustomerQuote(p: P) {
  const frame = useCurrentFrame();
  const end = video.durationInFrames;
  const dark = lum(p.background) < 120;
  const outro = prog(frame, end - 24, 24, ease.in);
  const push = mix(1, 1.035, prog(frame, 0, end, ease.inOutSoft));

  const words = p.quote.split(/\s+/).filter(Boolean);
  // Find the highlight phrase as a run of words.
  const hl = p.highlight.split(/\s+/).map(norm).filter(Boolean);
  let hlStart = -1;
  if (hl.length) {
    for (let i = 0; i + hl.length <= words.length; i++) {
      if (hl.every((h, k) => norm(words[i + k]) === h)) {
        hlStart = i;
        break;
      }
    }
  }
  const len = p.quote.length;
  const qSize = len > 190 ? 52 : len > 130 ? 62 : len > 80 ? 70 : 80;
  const stagger = Math.max(2, Math.min(4, Math.floor(90 / Math.max(1, words.length))));
  const swipeDur = 26;

  const markIn = prog(frame, MARK, 26, ease.backOut);
  const initials = p.name
    .split(/\s+/)
    .map((w) => w[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const who = prog(frame, WHO, 24, ease.backOut);
  const whoText = prog(frame, WHO + 8, 24, ease.out);
  const metric = prog(frame, METRIC, 24, ease.backOut);
  const chipText = lum(p.pop) > 140 ? '#111111' : '#FBF7EF';

  return (
    <AbsoluteFill style={{ background: p.background, overflow: 'hidden', color: p.ink }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 60% at 45% 40%, ${hexA('#ffffff', dark ? 0.05 : 0.42)}, transparent 70%)` }} />
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(circle, ${hexA(p.ink, dark ? 0.16 : 0.11)} 1.3px, transparent 1.9px)`,
          backgroundSize: '36px 36px',
          backgroundPosition: `${frame * 0.12}px ${-frame * 0.18}px`,
        }}
      />

      <AbsoluteFill style={{ scale: String(push), opacity: 1 - outro }}>
        {/* Bauhaus furniture: cobalt block slides in bottom-right, yellow triangle top-right */}
        <div
          style={{
            position: 'absolute',
            left: 820,
            top: 830 + Math.sin(frame / 40) * 6,
            width: 340,
            height: 340,
            background: p.accent2,
            rotate: `${8 + Math.sin(frame / 60) * 2}deg`,
            translate: `${mix(420, 0, prog(frame, 6, 34, ease.out))}px 0`,
          }}
        />
        <svg
          viewBox="0 0 100 100"
          width={150}
          height={150}
          style={{ position: 'absolute', left: 840, top: 86 + Math.sin(frame / 32) * 8, rotate: `${Math.sin(frame / 46) * 8}deg`, translate: `0 ${mix(-300, 0, prog(frame, 12, 30, ease.out))}px`, overflow: 'visible' }}
        >
          <path d="M50 4 98 94H2z" fill={p.pop} stroke={p.ink} strokeWidth="5" strokeLinejoin="round" />
        </svg>

        {/* Giant quote mark: swings in on the downbeat, then breathes */}
        <div
          style={{
            position: 'absolute',
            left: PAD - 16,
            top: 10,
            ...displayFace(p.font),
            fontSize: 560,
            lineHeight: 1,
            color: p.accent,
            textShadow: `12px 12px 0 ${p.ink}`,
            transformOrigin: '30% 70%',
            rotate: `${mix(-28, 0, markIn)}deg`,
            scale: String(mix(0.4, 1, markIn) * (1 + Math.sin(frame / 38) * 0.015)),
            opacity: clamp(markIn * 2),
          }}
        >
          “
        </div>
        <div
          style={{
            position: 'absolute',
            left: PAD,
            top: 262,
            fontFamily: FONTS.outfit,
            fontWeight: 800,
            fontSize: 30,
            letterSpacing: '0.24em',
            textTransform: 'uppercase',
            opacity: prog(frame, 14, 20),
            translate: `${mix(-24, 0, prog(frame, 14, 26))}px 0`,
          }}
        >
          {p.eyebrow}
        </div>

        {/* The quote, word by word, with a highlighter swipe across the key phrase */}
        <div
          style={{
            position: 'absolute',
            left: PAD,
            width: S - PAD * 2,
            top: 330,
            display: 'flex',
            flexWrap: 'wrap',
            columnGap: '0.26em',
            rowGap: qSize * 0.12,
            fontFamily: FONTS[p.quoteFont],
            fontWeight: 600,
            fontSize: qSize,
            lineHeight: 1.18,
            letterSpacing: '-0.01em',
          }}
        >
          {words.map((w, i) => {
            const t = prog(frame, WORDS + i * stagger, 20, ease.out);
            const inHl = hlStart >= 0 && i >= hlStart && i < hlStart + hl.length;
            const k = inHl ? i - hlStart : 0;
            const sw = inHl ? prog(frame, SWIPE + (k * swipeDur) / hl.length, swipeDur / hl.length + 2, ease.linear) : 0;
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  position: 'relative',
                  opacity: clamp(t * 1.4),
                  translate: `0 ${(1 - t) * 26}px`,
                  filter: t < 1 ? `blur(${(1 - t) * 8}px)` : undefined,
                }}
              >
                {inHl && (
                  <span
                    style={{
                      position: 'absolute',
                      left: '-0.14em',
                      right: k === hl.length - 1 ? '-0.14em' : '-0.3em',
                      top: '0.2em',
                      bottom: '0.02em',
                      background: p.pop,
                      transformOrigin: '0 50%',
                      scale: `${sw} 1`,
                      zIndex: 0,
                      rotate: '-1deg',
                    }}
                  />
                )}
                <span style={{ position: 'relative', color: inHl && dark && sw > 0.5 ? '#111111' : undefined }}>{w}</span>
              </span>
            );
          })}
        </div>

        {/* Attribution: photo (or initials) pops, name and role slide in */}
        <div style={{ position: 'absolute', left: PAD, top: 836, display: 'flex', alignItems: 'center', gap: 30 }}>
          <div
            style={{
              width: 132,
              height: 132,
              borderRadius: '50%',
              border: `6px solid ${p.ink}`,
              boxShadow: `7px 7px 0 ${p.ink}`,
              overflow: 'hidden',
              background: p.accent2,
              display: 'grid',
              placeItems: 'center',
              flex: 'none',
              scale: String(who),
              opacity: clamp(who * 2),
            }}
          >
            {p.avatar ? (
              <Img src={p.avatar} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <span style={{ ...displayFace('shrikhand'), fontSize: 54, color: '#F2EBDD' }}>{initials}</span>
            )}
          </div>
          <div style={{ opacity: whoText, translate: `${mix(-30, 0, whoText)}px 0`, maxWidth: 380 }}>
            <div style={{ fontFamily: FONTS.fraunces, fontWeight: 900, fontSize: 48, lineHeight: 1.05 }}>{p.name}</div>
            <div style={{ fontFamily: FONTS.outfit, fontWeight: 500, fontSize: 30, marginTop: 8, opacity: 0.85 }}>{p.role}</div>
          </div>
        </div>

        {/* Metric chip lands on bar 4, anchored by its right edge */}
        {p.metric && (
          <div
            style={{
              position: 'absolute',
              right: PAD - 30,
              top: 868,
              textAlign: 'right',
              scale: String(metric),
              opacity: clamp(metric * 2),
              transformOrigin: '100% 50%',
              rotate: `${mix(8, -2, metric)}deg`,
            }}
          >
            <div
              style={{
                display: 'inline-block',
                fontFamily: FONTS.outfit,
                padding: '16px 28px 18px',
                borderRadius: 22,
                background: p.pop,
                color: chipText,
                border: '5px solid #111111',
                boxShadow: '8px 8px 0 #111111',
              }}
            >
              <div style={{ fontWeight: 500, fontSize: 22, letterSpacing: '0.14em', textTransform: 'uppercase' }}>{p.metricLabel}</div>
              <div style={{ fontWeight: 800, fontSize: 46, lineHeight: 1.1, whiteSpace: 'nowrap' }}>{p.metric}</div>
            </div>
          </div>
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: p.background, opacity: outro }} />
      <FilmOverlay grain={0.05} vignette={dark ? 0.4 : 0.14} frame={frame} />
    </AbsoluteFill>
  );
}
