import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, clamp, displayFace, ease, hexA, mix, prog, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Dev Quote',
  category: 'quote',
  description: 'Square testimonial post for a developer tool: a giant acid quote mark drops on the beat, the quote rises word by word, a highlight block slams behind the key phrase on bar 2, then the avatar, name and role land with a proof chip.',
  tags: ['quote', 'testimonial', 'social', 'developer', 'review'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('From the Torque beta'),
  quote: textarea().default('I forgot an editor could feel this fast.'),
  highlight: text('Highlighted phrase').default('this fast'),
  name: text().default('Priya Raman'),
  role: text().default('Staff Engineer, Lattice'),
  chip: text('Proof chip').default('Switched from VS Code · day 3'),
  brand: text('Brand tag').default('TORQUE'),
  avatar: image('Avatar (optional)').default(''),
  font: font('Quote font').default('anton'),
  background: color().default('#0B0B0B'),
  textColor: color('Text').default('#F0FFE0'),
  accent: color().default('#C6FF00'),
  accent2: color('Overprint').default('#FF00E5'),
  pop: color().default('#00F0FF'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'indie-dev': { quote: 'Cold start in 90 ms. I timed it twice, then deleted my old editor.', highlight: 'timed it twice', name: 'Marcus Oyelaran', role: 'Indie dev, Tidepool', chip: '★★★★★ on Product Hunt' },
  ultraviolet: { background: '#12001F', textColor: '#FBEFFF', accent: '#B026FF', accent2: '#FF2E88', pop: '#FFD600' },
  chrome: { background: '#DADDE3', textColor: '#101219', accent: '#3D5AFE', accent2: '#FF3DB4', pop: '#101219', font: 'archivo' },
  lava: { background: '#1A0A06', textColor: '#FFEDE0', accent: '#FF4D00', accent2: '#FFB000', pop: '#FF2E63', quote: 'My laptop fan has not turned on since Tuesday.', highlight: 'since Tuesday', name: 'Jonas Wendt', role: 'Platform lead, Kestrel Labs' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

const MARK = 0;
const WORDS = T.beats(2);
const SLAM = T.bars(1) + T.beats(1);
const ATTR = T.bars(2);
const PROOF = T.bars(2) + T.beats(2);

export default function DevQuote(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const end = video.durationInFrames;
  const dark = isDark(p.background);
  const pad = 100;

  // Words + which ones fall inside the highlighted phrase.
  const words = p.quote.split(/\s+/).filter(Boolean);
  const hiStart = p.highlight ? p.quote.toLowerCase().indexOf(p.highlight.toLowerCase()) : -1;
  const hiEnd = hiStart + p.highlight.length;
  let cursor = 0;
  const marked = words.map((w) => {
    const s = p.quote.indexOf(w, cursor);
    cursor = s + w.length;
    return hiStart >= 0 && s < hiEnd && s + w.length > hiStart;
  });

  // Fit the quote between y=330 and the attribution (~440 px tall, 880 px wide).
  const condensed = ['anton', 'bebas', 'shoulders'].includes(p.font);
  const charW = condensed ? 0.47 : 0.72;
  const boxW = W - pad * 2;
  const fits = (s: number) => {
    let lines = 1;
    let x = 0;
    for (const w of words) {
      const ww = (w.length + 1) * s * charW;
      if (x > 0 && x + ww > boxW) {
        lines++;
        x = 0;
      }
      x += ww;
    }
    return lines * s * 1.07 <= 440;
  };
  let size = 124;
  while (size > 56 && !fits(size)) size -= 4;
  const outro = prog(frame, end - 22, 22, ease.in);
  const markIn = prog(frame, MARK + 4, 22, ease.out);
  const slamShake = frame >= SLAM && frame < SLAM + 12 ? (1 - (frame - SLAM) / 12) * 6 : 0;
  const attrIn = prog(frame, ATTR, 26, ease.out);
  const initials = p.name
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const lastWordDone = WORDS + words.length * 5 + 20;
  const caretOn = frame > lastWordDone && Math.floor(frame / 15) % 2 === 0;

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.familjen }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.07 : 0.12, size: 40, y: -frame * 0.15, color: dark ? '240,255,224' : '16,18,25' }}
        lift={dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.5)'}
        glows={[
          { x: 220, y: 200, size: 900, color: hexA(p.accent, dark ? 0.3 : 0.25), opacity: 0.6 + 0.2 * Math.sin(frame / 40) },
          { x: W - 120, y: H - 160, size: 900, color: hexA(p.accent2, 0.3), opacity: 0.6 },
        ]}
        grain={0}
        vignette={dark ? 0.45 : 0.1}
      />
      <Dust frame={frame} width={W} height={H} count={36} color={p.accent} seed={12} opacity={dark ? 0.35 : 0.5} />

      <AbsoluteFill style={{ opacity: 1 - outro, scale: String(mix(1, 1.035, prog(frame, 0, end, ease.inOutSoft))), translate: `${Math.sin(frame * 2.3) * slamShake}px ${Math.cos(frame * 1.9) * slamShake}px` }}>
        {/* Hazard tape across the top */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            height: 44,
            background: `repeating-linear-gradient(-45deg, ${p.accent} 0 22px, ${p.background} 22px 44px)`,
            backgroundPosition: `${-frame * 1.5}px 0`,
          }}
        />

        {/* Eyebrow */}
        <div
          style={{
            position: 'absolute',
            left: pad + 250,
            top: 150,
            fontFamily: FONTS.mono,
            fontSize: 28,
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            color: p.accent,
            opacity: prog(frame, 10, 20),
            translate: `${(1 - prog(frame, 10, 24)) * 20}px 0`,
            whiteSpace: 'nowrap',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <span style={{ width: 14, height: 26, background: p.accent }} />
          {p.eyebrow}
        </div>

        {/* Giant quote mark drops on beat 1 */}
        <div
          style={{
            position: 'absolute',
            left: pad - 20,
            top: 70,
            ...displayFace('anton'),
            fontSize: 420,
            lineHeight: 1,
            color: p.accent,
            textShadow: `14px 14px 0 ${p.accent2}`,
            opacity: clamp(markIn * 1.4),
            translate: `0 ${(1 - markIn) * -140}px`,
            scale: String(mix(1.3, 1, markIn)),
            rotate: `${mix(-12, 0, markIn)}deg`,
          }}
        >
          “
        </div>

        {/* Quote */}
        <div
          style={{
            position: 'absolute',
            left: pad,
            right: pad,
            top: 330,
            display: 'flex',
            flexWrap: 'wrap',
            columnGap: size * 0.24,
            rowGap: size * 0.12,
            ...displayFace(p.font),
            fontSize: size,
            lineHeight: 0.95,
            textTransform: 'uppercase',
          }}
        >
          {words.map((w, i) => {
            const t = prog(frame, WORDS + i * 5, 22, ease.out);
            const hi = marked[i];
            const hk = hi ? prog(frame, SLAM + (marked.slice(0, i).filter(Boolean).length) * 3, 10, ease.snap) : 0;
            const isLast = i === words.length - 1;
            return (
              <span
                key={i}
                style={{
                  position: 'relative',
                  display: 'inline-block',
                  opacity: clamp(t * 1.4),
                  translate: `0 ${(1 - t) * 40}px`,
                  filter: t < 1 ? `blur(${(1 - t) * 10}px)` : undefined,
                  color: hi && hk > 0.5 ? p.background : p.textColor,
                }}
              >
                {hi && (
                  <span
                    style={{
                      position: 'absolute',
                      left: -size * 0.08,
                      right: -size * 0.08 - (marked[i + 1] ? size * 0.24 : 0),
                      top: size * 0.02,
                      bottom: -size * 0.04,
                      background: p.accent,
                      boxShadow: `${size * 0.07}px ${size * 0.07}px 0 ${p.accent2}`,
                      scale: `${hk} 1`,
                      transformOrigin: 'left center',
                      zIndex: -1,
                    }}
                  />
                )}
                {w}
                {isLast && (
                  <span style={{ display: 'inline-block', width: size * 0.32, height: size * 0.78, marginLeft: size * 0.12, verticalAlign: 'baseline', background: p.pop, opacity: caretOn ? 1 : 0, translate: `0 ${size * 0.08}px` }} />
                )}
              </span>
            );
          })}
        </div>

        {/* Attribution */}
        <div
          style={{
            position: 'absolute',
            left: pad,
            bottom: 140,
            display: 'flex',
            alignItems: 'center',
            gap: 28,
            opacity: clamp(attrIn * 1.3),
            translate: `${(1 - attrIn) * -60}px 0`,
          }}
        >
          <div
            style={{
              width: 120,
              height: 120,
              borderRadius: 60,
              overflow: 'hidden',
              background: p.accent2,
              boxShadow: `8px 8px 0 ${p.accent}`,
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0,
              scale: String(prog(frame, ATTR, 22, ease.backOut)),
            }}
          >
            {p.avatar ? (
              <Img src={p.avatar} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <span style={{ ...displayFace('anton'), fontSize: 56, color: p.background }}>{initials}</span>
            )}
          </div>
          <div>
            <div style={{ fontSize: 54, fontWeight: 700, lineHeight: 1.05, whiteSpace: 'nowrap' }}>{p.name}</div>
            <div style={{ fontSize: 40, opacity: 0.78, marginTop: 6, whiteSpace: 'nowrap' }}>{p.role}</div>
          </div>
        </div>

        {/* Proof chip + brand tag */}
        {p.chip && (
          <div
            style={{
              position: 'absolute',
              left: pad,
              bottom: 76,
              padding: '8px 18px',
              fontFamily: FONTS.mono,
              fontWeight: 700,
              fontSize: 24,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              border: `2px solid ${p.pop}`,
              color: p.textColor,
              background: hexA(p.background, 0.8),
              opacity: prog(frame, PROOF, 12),
              scale: String(prog(frame, PROOF, 22, ease.backOut)),
              transformOrigin: 'left center',
              whiteSpace: 'nowrap',
            }}
          >
            {p.chip}
          </div>
        )}
        <div
          style={{
            position: 'absolute',
            right: pad - 20,
            bottom: 70,
            ...displayFace('anton'),
            fontSize: 64,
            lineHeight: 1,
            color: p.background,
            background: p.accent,
            padding: '10px 22px 6px',
            rotate: '-4deg',
            boxShadow: `8px 8px 0 ${p.accent2}`,
            opacity: prog(frame, PROOF + T.beat, 12),
            translate: `0 ${(1 - prog(frame, PROOF + T.beat, 24, ease.backOut)) * 60}px`,
          }}
        >
          {p.brand}
        </div>
      </AbsoluteFill>
      <FilmOverlay grain={0.06} vignette={dark ? 0.35 : 0.05} frame={frame} />
    </AbsoluteFill>
  );
}
