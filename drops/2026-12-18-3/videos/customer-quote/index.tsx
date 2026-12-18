import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, SweepReveal, clamp, displayFace, ease, hexA, keys, mix, prog, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Customer Quote',
  category: 'quote',
  description:
    'Square testimonial card: a neon disco quote mark lights up, the quote rises in word by word with its key phrase underlined in neon on the downbeat, and a lane carries down to the customer\'s avatar, name and role.',
  tags: ['quote', 'testimonial', 'review', 'social', 'square', 'neon'],
};

// 60 fps, 120 BPM: beat = 30 frames, bar = 120. 4 bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  quote: textarea().default('I route Slack through the office proxy and leave everything else alone. No PAC files, no TUN driver fighting my VPN.'),
  highlight: text('Phrase to underline (must appear in the quote)').default('no TUN driver fighting my VPN'),
  name: text().default('Priya Raman'),
  role: text().default('iOS lead · Northbeam'),
  avatar: image('Avatar photo (optional)').default(''),
  product: text('Product chip').default('Waymark for macOS'),
  rating: text('Rating chip').default('★ 4.9 · 1,200+ Mac teams'),
  markFont: font('Quote-mark font').default('syne'),
  background: color().default('#0E1A14'),
  surface: color().default('#18291F'),
  textColor: color('Text').default('#EAF2DC'),
  accent: color().default('#B5E550'),
  accent2: color('Lane').default('#4E8A5B'),
  pop: color('Pop').default('#FF9F43'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  ultraviolet: { background: '#12001F', surface: '#24003D', textColor: '#FBEFFF', accent: '#B026FF', accent2: '#FF2E88', pop: '#FFD600' },
  dusk: {
    background: '#2B1B2E',
    surface: '#45293F',
    textColor: '#FFE9D6',
    accent: '#FF8E5E',
    accent2: '#E5487A',
    pop: '#FFD27F',
    quote: 'Our QA team tests the Tokyo build from Berlin every morning. One click per app, nothing else on the Mac notices.',
    highlight: 'One click per app',
    name: 'Jonas Albrecht',
    role: 'QA manager · Fernweh Games',
  },
  frost: { background: '#E9EEF1', surface: '#D3DDE3', textColor: '#17242E', accent: '#2F6F8F', accent2: '#A7C4D4', pop: '#E4572E', markFont: 'syne' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

export default function CustomerQuote(p: P) {
  const frame = useCurrentFrame();
  const W = video.width;
  const H = video.height;
  const end = video.durationInFrames;
  const dark = isDark(p.background);

  // Layout
  const LX = 132; // lane x
  const TX = 220; // quote text left
  const TW = W - TX - 96;
  const AV = { x: LX, y: 858, r: 62 };
  const QY = 300;

  // Which words belong to the highlighted phrase?
  const words = p.quote.split(' ');
  const hStart = p.highlight ? p.quote.toLowerCase().indexOf(p.highlight.toLowerCase()) : -1;
  const hEnd = hStart >= 0 ? hStart + p.highlight.length : -1;
  let cursor = 0;
  const marks = words.map((w) => {
    const s = cursor;
    cursor += w.length + 1;
    return hStart >= 0 && s < hEnd && s + w.length > hStart;
  });
  const markIdx = marks.map((m, i) => (m ? i : -1)).filter((i) => i >= 0);

  // Size the quote to its length.
  const size = p.quote.length > 150 ? 50 : p.quote.length > 110 ? 58 : 64;

  const markIn = prog(frame, 4, 34, ease.out);
  const laneT = prog(frame, 20, T.bars(2) - 20, ease.inOutSoft);
  const UNDER = T.bars(1); // bar 2 downbeat: underline
  const AV_AT = T.bars(2); // bar 3: avatar
  const CHIP_AT = T.bars(3); // bar 4: product chip
  const outro = prog(frame, end - 30, 30, ease.inOut);
  const push = mix(1, 1.04, prog(frame, 0, end, ease.inOutSoft));
  const pulse = keys(frame, [AV_AT - 2, AV_AT + 3, AV_AT + 40], [0, 1, 0], [ease.out, ease.outSoft]);
  const breathe = 0.5 + 0.5 * Math.sin(frame / 24);

  const markBlock = {
    position: 'absolute' as const,
    // padded so the glow isn't clipped by the reveal mask's box
    left: LX - 152,
    top: -26,
    padding: 60,
    ...displayFace(p.markFont),
    fontSize: 380,
    lineHeight: 1,
    color: p.accent,
  };

  const laneTop = 330;
  const laneBottom = AV.y - AV.r - 8;
  const laneLen = laneBottom - laneTop;

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.06 : 0.1, size: 40, y: -frame * 0.12, color: dark ? '234,242,220' : '23,36,46' }}
        lift={dark ? 'rgba(234,242,220,0.05)' : 'rgba(255,255,255,0.6)'}
        glows={[
          { x: 160, y: 160, size: 900, color: hexA(p.accent, dark ? 0.3 : 0.18), opacity: 0.6 + breathe * 0.3 },
          { x: 980, y: 1000, size: 1000, color: hexA(p.accent2, dark ? 0.3 : 0.2), opacity: 0.7 },
          { x: AV.x, y: AV.y, size: 500, color: hexA(p.pop, 0.25), opacity: prog(frame, AV_AT, 40) },
        ]}
        grain={0}
        vignette={dark ? 0.5 : 0.1}
      />

      <AbsoluteFill style={{ scale: String(push), opacity: 1 - outro }}>
        <Dust frame={frame} width={W} height={H} count={40} color={p.accent} seed={21} speed={0.7} opacity={dark ? 0.35 : 0.25} />

        {/* the quote mark, lit like a neon tube */}
        <SweepReveal frame={frame} start={4} dur={30} angle={180} style={markBlock}>
          {/* outline-only glyph = a hollow neon tube, like the lanes */}
          <span
            style={{
              color: 'transparent',
              WebkitTextStroke: `10px ${p.accent}`,
              filter: dark ? `drop-shadow(0 0 12px ${hexA(p.accent, 0.9)}) drop-shadow(0 0 40px ${hexA(p.accent, 0.45)})` : undefined,
              opacity: mix(0.4, 1, markIn),
            }}
          >
            “
          </span>
        </SweepReveal>
        <Glint frame={frame} start={CHIP_AT + T.beats(2)} dur={40} style={markBlock}>
          “
        </Glint>

        {/* the lane: from the quote mark down to the customer */}
        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          <defs>
            <filter id="cq-glow" x="-50%" y="-10%" width="200%" height="120%">
              <feGaussianBlur stdDeviation="8" />
            </filter>
          </defs>
          <line x1={LX} y1={laneTop} x2={LX} y2={laneTop + laneLen * laneT} stroke={p.accent} strokeWidth={22} opacity={0.3} filter="url(#cq-glow)" />
          <line x1={LX} y1={laneTop} x2={LX} y2={laneTop + laneLen * laneT} stroke={p.accent} strokeWidth={12} strokeLinecap="round" />
          <line x1={LX} y1={laneTop} x2={LX} y2={laneTop + laneLen * laneT} stroke={p.background} strokeWidth={4} strokeLinecap="round" />
          {/* a spark rides the lane */}
          {laneT > 0.02 && (
            <circle cx={LX} cy={laneTop + laneLen * (laneT < 1 ? laneT : ((frame - T.bars(2)) / 90) % 1)} r={7} fill="#ffffff" style={{ filter: `drop-shadow(0 0 10px ${p.accent})` }} />
          )}
          {/* avatar ring pulse on the hit */}
          <circle cx={AV.x} cy={AV.y} r={AV.r + 10} fill="none" stroke={p.accent} strokeWidth={6 + pulse * 8} opacity={prog(frame, AV_AT, 14)} />
          <circle cx={AV.x} cy={AV.y} r={AV.r + 12 + prog(frame, AV_AT, 50) * 160} fill="none" stroke={p.pop} strokeWidth={3} opacity={frame >= AV_AT ? (1 - prog(frame, AV_AT, 50)) * 0.7 : 0} />
        </svg>

        {/* the quote, word by word, key phrase in accent with a neon underline */}
        <div style={{ position: 'absolute', left: TX, top: QY, width: TW, display: 'flex', flexWrap: 'wrap', columnGap: '0.26em', rowGap: size * 0.16, fontFamily: FONTS.syne, fontWeight: 700, fontSize: size, lineHeight: 1.12, letterSpacing: '-0.015em' }}>
          {words.map((w, i) => {
            const t = prog(frame, 28 + i * 3, 22, ease.out);
            const k = markIdx.indexOf(i);
            const u = k >= 0 ? prog(frame, UNDER + k * 5, 16, ease.inOut) : 0;
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  position: 'relative',
                  opacity: clamp(t * 1.4),
                  translate: `0 ${(1 - t) * 26}px`,
                  filter: t < 1 ? `blur(${(1 - t) * 8}px)` : undefined,
                  color: k >= 0 ? mixColor(p.textColor, p.accent, prog(frame, UNDER + k * 5, 10)) : p.textColor,
                }}
              >
                {w}
                {k >= 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: k < markIdx.length - 1 ? '-0.26em' : 0,
                      bottom: -size * 0.08,
                      height: Math.max(4, size * 0.09),
                      borderRadius: 4,
                      background: p.accent,
                      boxShadow: dark ? `0 0 14px ${hexA(p.accent, 0.8)}` : undefined,
                      scale: `${u} 1`,
                      transformOrigin: 'left',
                    }}
                  />
                )}
              </span>
            );
          })}
        </div>

        {/* avatar on the lane's terminus */}
        {(() => {
          const s = prog(frame, AV_AT, 24, ease.backOut);
          return (
            <div
              style={{
                position: 'absolute',
                left: AV.x - AV.r,
                top: AV.y - AV.r,
                width: AV.r * 2,
                height: AV.r * 2,
                borderRadius: '50%',
                overflow: 'hidden',
                background: `linear-gradient(150deg, ${p.surface}, ${p.background})`,
                border: `4px solid ${p.background}`,
                display: 'grid',
                placeItems: 'center',
                scale: String(s),
                opacity: clamp(s * 2),
                boxShadow: `0 16px 40px rgba(0,0,0,0.4)`,
              }}
            >
              {p.avatar ? (
                <Img src={p.avatar} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ fontFamily: FONTS.syne, fontWeight: 800, fontSize: AV.r * 0.8, color: p.accent, letterSpacing: '-0.02em' }}>{initials(p.name)}</span>
              )}
            </div>
          );
        })()}

        {/* name + role slide in from the lane */}
        <div style={{ position: 'absolute', left: TX + 14, top: AV.y - 58, width: TW - 14 }}>
          <div
            style={{
              fontFamily: FONTS.syne,
              fontWeight: 800,
              fontSize: 50,
              letterSpacing: '-0.02em',
              whiteSpace: 'nowrap',
              opacity: prog(frame, AV_AT + 8, 18),
              translate: `${(1 - prog(frame, AV_AT + 8, 28)) * -30}px 0`,
            }}
          >
            {p.name}
          </div>
          <div
            style={{
              marginTop: 6,
              fontFamily: FONTS.spacemono,
              fontSize: 30,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: p.pop,
              whiteSpace: 'nowrap',
              opacity: prog(frame, AV_AT + 16, 18),
              translate: `${(1 - prog(frame, AV_AT + 16, 28)) * -30}px 0`,
            }}
          >
            {p.role}
          </div>
        </div>

        {/* bar 4: product + rating chips, top right */}
        <div style={{ position: 'absolute', right: 96, top: 110, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 14 }}>
          {[p.product, p.rating].map(
            (label, i) =>
              label && (
                <div
                  key={i}
                  style={{
                    padding: '12px 22px',
                    borderRadius: 999,
                    background: i === 0 ? p.accent : hexA(p.surface, 0.85),
                    color: i === 0 ? p.background : p.textColor,
                    border: i === 0 ? 'none' : `1px solid ${hexA(p.accent, 0.4)}`,
                    fontFamily: i === 0 ? FONTS.syne : FONTS.spacemono,
                    fontWeight: i === 0 ? 800 : 400,
                    fontSize: i === 0 ? 32 : 26,
                    letterSpacing: i === 0 ? '-0.01em' : '0.06em',
                    whiteSpace: 'nowrap',
                    scale: String(prog(frame, CHIP_AT + i * T.beats(1), 22, ease.backOut)),
                    opacity: clamp(prog(frame, CHIP_AT + i * T.beats(1), 10)),
                    transformOrigin: 'right center',
                  }}
                >
                  {label}
                </div>
              ),
          )}
        </div>
      </AbsoluteFill>
      <FilmOverlay grain={0.06} vignette={dark ? 0.4 : 0.08} frame={frame} />
    </AbsoluteFill>
  );
}

/** Blend two '#RRGGBB' colours. */
function mixColor(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) + (((pb >> s) & 255) - ((pa >> s) & 255)) * t);
  return `rgb(${ch(16)}, ${ch(8)}, ${ch(0)})`;
}
