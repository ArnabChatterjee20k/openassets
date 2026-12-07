import type { ReactNode } from 'react';
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, SweepReveal, WordsIn, clamp, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Launch Countdown',
  category: 'countdown',
  description:
    'Vertical launch countdown under a spinning mirror ball: each beat pair types a little sum ("15 ÷ 3", "half of 8"…) and its answer buzzes on in neon, 5 to 1, then a flash reveals the product, launch date and CTA. Optional logo.',
  tags: ['countdown', 'launch', 'story', 'reel', 'neon', 'disco'],
};

// 60 fps, 120 BPM: beat = 30 frames, bar = 120. 5 bars = 10 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  eyebrow: text().default('Launching in'),
  sum5: text('Sum for 5').default('15 ÷ 3'),
  sum4: text('Sum for 4').default('half of 8'),
  sum3: text('Sum for 3').default('√9'),
  sum2: text('Sum for 2').default('10% of 20'),
  sum1: text('Sum for 1').default('a dozen ÷ 12'),
  product: text('Product').default('SUMLINE'),
  tagline: text().default('is live.'),
  subline: text().default('Math, in plain words.'),
  date: text('Date chip').default('Tue · Dec 9 · 9am PT'),
  cta: text('Call to action').default('Get it free → sumline.app'),
  logo: image('Logo (optional)').default(''),
  background: color().default('#12001F'),
  surface: color('Panels').default('#24003D'),
  accent: color('UV glow').default('#B026FF'),
  accent2: color('Neon').default('#FF2E88'),
  pop: color('Sparkle').default('#FFD600'),
  textColor: color('Text').default('#FBEFFF'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  lava: { background: '#1A0A06', surface: '#2E120B', accent: '#FF4D00', accent2: '#FFB000', pop: '#FF2E63', textColor: '#FFEDE0' },
  'pro-tier': {
    eyebrow: 'Sumline Pro in',
    product: 'PRO',
    tagline: 'is here.',
    subline: 'Shared pages, no limits.',
    date: 'Mon · Jan 12 · 10am ET',
    cta: 'Founding price $4/mo',
    background: '#0D0D0F',
    surface: '#1C1C20',
    accent: '#6E6A62',
    accent2: '#C9A45C',
    pop: '#E8D9B5',
    textColor: '#F3EDE2',
  },
  ice: { background: '#06121F', surface: '#0E2338', accent: '#2F7BFF', accent2: '#5CF2FF', pop: '#FF3DB4', textColor: '#EAF6FF' },
};

type P = z.infer<typeof schema>;

const lighten = (hex: string, t: number) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.round(v + (255 - v) * t).toString(16).padStart(2, '0');
  return `#${ch((n >> 16) & 255)}${ch((n >> 8) & 255)}${ch(n & 255)}`;
};

const neon = (c: string, size: number, on = 1) => ({
  color: lighten(c, 0.5 + 0.2 * on),
  textShadow: `0 0 ${size * 0.03}px ${hexA(c, on)}, 0 0 ${size * 0.1}px ${hexA(c, on)}, 0 0 ${size * 0.3}px ${hexA(c, 0.6 * on)}`,
  opacity: 0.12 + 0.88 * on,
});

/** A mirror ball: rows of facets scrolling sideways (fake rotation), each glinting on its own beat. */
function MirrorBall({ cx, cy, r, frame, p }: { cx: number; cy: number; r: number; frame: number; p: P }) {
  const rows = 9;
  const facets: ReactNode[] = [];
  for (let i = 0; i < rows; i++) {
    const lat = -Math.PI / 2 + ((i + 0.5) / rows) * Math.PI;
    const y = cy + Math.sin(lat) * r;
    const rowR = Math.cos(lat) * r;
    const h = (Math.PI * r) / rows;
    const n = Math.max(4, Math.round(rowR / 13));
    for (let j = 0; j < n * 2; j++) {
      const lon = ((j / n) * Math.PI + frame * 0.012) % (Math.PI * 2);
      if (lon > Math.PI) continue; // back side
      const x = cx - Math.cos(lon) * rowR;
      const w = Math.max(1, Math.sin(lon) * ((Math.PI * rowR) / n) * 0.9);
      const seed = i * 31 + j * 7;
      const sparkle = Math.pow(Math.max(0, Math.sin(frame / (6 + rand(seed) * 8) + rand(seed + 1) * 6)), 14);
      const shade = 0.25 + Math.sin(lon) * 0.45 + (1 - (i / rows)) * 0.15;
      const fill = sparkle > 0.5 ? '#FFFFFF' : rand(seed + 2) > 0.8 ? hexA(p.accent2, 0.5 + shade * 0.5) : hexA(lighten(p.accent, 0.55), shade);
      facets.push(<rect key={`${i}-${j}`} x={x - w / 2} y={y - h * 0.45} width={w} height={h * 0.9} rx={1.5} fill={fill} />);
    }
  }
  return (
    <svg style={{ position: 'absolute', inset: 0 }} width="100%" height="100%">
      <defs>
        <clipPath id="ball">
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
        <radialGradient id="ballShade" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.25" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.55" />
        </radialGradient>
      </defs>
      <line x1={cx} y1={0} x2={cx} y2={cy - r} stroke={hexA(p.textColor, 0.35)} strokeWidth={3} />
      <circle cx={cx} cy={cy} r={r} fill={p.surface} />
      <g clipPath="url(#ball)">{facets}</g>
      <circle cx={cx} cy={cy} r={r} fill="url(#ballShade)" />
    </svg>
  );
}

/** Light specks the ball throws around the room, sweeping as it turns. */
function Specks({ frame, W, H, p }: { frame: number; W: number; H: number; p: P }) {
  return (
    <>
      {Array.from({ length: 34 }, (_, i) => {
        const x = (((rand(i * 3.3) * W * 1.4 + frame * (1.4 + rand(i) * 0.8)) % (W * 1.4)) - W * 0.2);
        const y = rand(i * 7.1) * H;
        const s = 6 + rand(i * 5.5) * 14;
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(frame / 20 + i));
        const c = i % 4 === 0 ? p.pop : i % 3 === 0 ? p.accent2 : lighten(p.accent, 0.5);
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: s, height: s * 0.7, borderRadius: '40%', background: c, opacity: 0.5 * tw, boxShadow: `0 0 ${s * 2}px ${c}`, rotate: '20deg' }} />;
      })}
    </>
  );
}

function Count({ n, sum, frame, at, p, W, cy }: { n: number; sum: string; frame: number; at: number; p: P; W: number; cy: number }) {
  const land = at + T.beat; // the answer lands on the second beat of the pair
  const out = at + T.beats(2) - 8;
  if (frame < at - 2 || frame > out + 12) return null;
  const sumIn = prog(frame, at, 14, ease.out);
  const exit = prog(frame, out, 12, ease.in);
  const buzz = keys(frame, [land - 8, land - 6, land - 4, land - 2, land], [0, 0.7, 0.1, 0.5, 1], ease.linear);
  const ring = prog(frame, land, 40, ease.out);
  const size = 720;
  return (
    <>
      <svg style={{ position: 'absolute', inset: 0 }} width="100%" height="100%">
        <circle cx={W / 2} cy={cy} r={400 + ring * 420} fill="none" stroke={p.accent2} strokeWidth={mix(7, 0.5, ring)} opacity={frame >= land ? (1 - ring) * 0.6 * (1 - exit) : 0} />
      </svg>
      {/* the typed sum */}
      <div
        style={{
          position: 'absolute',
          width: W,
          top: cy - 520,
          textAlign: 'center',
          fontFamily: FONTS.spacemono,
          fontSize: 76,
          color: p.textColor,
          opacity: sumIn * (1 - exit),
          translate: `0 ${(1 - sumIn) * 24}px`,
          filter: `blur(${(1 - sumIn) * 8 + exit * 10}px)`,
          whiteSpace: 'nowrap',
        }}
      >
        {sum} <span style={{ color: p.accent2 }}>=</span>
      </div>
      {/* the neon answer */}
      <div
        style={{
          position: 'absolute',
          width: W,
          top: cy - size * 0.62,
          textAlign: 'center',
          fontFamily: FONTS.monoton,
          fontSize: size,
          lineHeight: 1.2,
          ...neon(p.accent2, size, frame >= land - 8 ? buzz * (1 - exit) : 0),
          scale: String(mix(1.1, 1, prog(frame, land, 30)) * mix(1, 0.85, exit)),
        }}
      >
        {n}
      </div>
    </>
  );
}

export default function LaunchCountdown(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const IMPACT = T.bars(3); // 6 s
  const end = video.durationInFrames;
  const cy = H * 0.56;
  const sums = [p.sum5, p.sum4, p.sum3, p.sum2, p.sum1];

  const flash = keys(frame, [IMPACT - 1, IMPACT + 2, IMPACT + 28], [0, 1, 0], [ease.out, ease.outSoft]);
  const shock = prog(frame, IMPACT, 60, ease.out);
  const push = mix(1, 1.05, prog(frame, 0, end, ease.inOutSoft));
  const outro = prog(frame, end - 30, 30, ease.in);
  const titleSize = Math.min(190, (W - 140) / (Math.max(p.product.length, 3) * 0.9));
  const titleY = p.logo ? 960 : 880;
  const ballR = 120;
  const ballDrop = mix(-300, 0, prog(frame, 0, 50, ease.out));

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.syne }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: 0.06, size: 44, y: -frame * 0.15 }}
        glows={[
          { x: W / 2, y: cy, size: 1500, color: hexA(p.accent2, 0.3), opacity: frame >= IMPACT ? 0.9 : 0.45 + 0.1 * Math.sin(frame / 15) },
          { x: W * 0.1, y: H * 0.15, size: 1300, color: hexA(p.accent, 0.5), opacity: 0.6 + 0.2 * Math.sin(frame / 40) },
          { x: W * 0.95, y: H * 0.9, size: 1300, color: hexA(p.accent, 0.45), opacity: 0.6 },
        ]}
        grain={0}
        vignette={0.5}
      />
      <Specks frame={frame} W={W} H={H} p={p} />

      <AbsoluteFill style={{ scale: String(push), opacity: 1 - outro }}>
        <div style={{ position: 'absolute', inset: 0, translate: `0 ${ballDrop}px` }}>
          <MirrorBall cx={W / 2} cy={250} r={ballR} frame={frame} p={p} />
        </div>
        <Dust frame={frame} width={W} height={H} count={50} color={lighten(p.accent, 0.4)} seed={3} speed={0.7} opacity={0.4} />

        {/* eyebrow above the count */}
        <div
          style={{
            position: 'absolute',
            width: W,
            top: 470,
            textAlign: 'center',
            fontFamily: FONTS.spacemono,
            fontSize: 40,
            letterSpacing: '0.34em',
            textTransform: 'uppercase',
            color: lighten(p.accent, 0.45),
            opacity: prog(frame, 8, 20) * (1 - prog(frame, IMPACT - 20, 14, ease.in)),
          }}
        >
          {p.eyebrow}
        </div>

        {sums.map((s, i) => (
          <Count key={i} n={5 - i} sum={s} frame={frame} at={T.beat + i * T.beats(2)} p={p} W={W} cy={cy} />
        ))}

        {/* Impact */}
        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          <circle cx={W / 2} cy={titleY} r={40 + shock * 1300} fill="none" stroke={p.accent2} strokeWidth={mix(10, 1, shock)} opacity={frame >= IMPACT ? (1 - shock) * 0.8 : 0} />
        </svg>
        <Streaks frame={frame} start={IMPACT} dur={50} direction="out" count={170} width={W} height={H} cy={titleY} seed={9} intensity={1.1} color={p.accent2} highlight={p.pop} />

        {frame >= IMPACT && (
          <>
            {p.logo && (
              <Img
                src={p.logo}
                style={{
                  position: 'absolute',
                  left: W / 2 - 90,
                  top: titleY - titleSize - 220,
                  width: 180,
                  height: 180,
                  objectFit: 'contain',
                  opacity: prog(frame, IMPACT + 4, 20),
                  scale: String(prog(frame, IMPACT + 4, 26, ease.backOut)),
                }}
              />
            )}
            <SweepReveal
              frame={frame}
              start={IMPACT + 2}
              dur={30}
              style={{ position: 'absolute', width: W, top: titleY - titleSize * 0.6, textAlign: 'center', fontFamily: FONTS.monoton, fontSize: titleSize, lineHeight: 1.2, whiteSpace: 'nowrap' }}
            >
              <span style={neon(p.accent2, titleSize, 0.85 + 0.15 * Math.sin(frame / 8))}>{p.product}</span>
            </SweepReveal>
            <Glint
              frame={frame}
              start={IMPACT + T.bars(1)}
              dur={44}
              style={{ position: 'absolute', width: W, top: titleY - titleSize * 0.6, textAlign: 'center', fontFamily: FONTS.monoton, fontSize: titleSize, lineHeight: 1.2, whiteSpace: 'nowrap' }}
            >
              {p.product}
            </Glint>
            <WordsIn
              text={p.tagline}
              frame={frame}
              start={IMPACT + 18}
              style={{ position: 'absolute', left: 90, width: W - 180, top: titleY + titleSize * 0.7, justifyContent: 'center', fontWeight: 800, fontSize: p.tagline.length > 12 ? 96 : 128, lineHeight: 1, letterSpacing: '-0.035em' }}
            />
            <WordsIn
              text={p.subline}
              frame={frame}
              start={IMPACT + 30}
              stagger={3}
              style={{ position: 'absolute', left: 90, width: W - 180, top: titleY + titleSize * 0.7 + 170, justifyContent: 'center', fontWeight: 400, fontSize: 56, lineHeight: 1.15, opacity: 0.85 }}
            />
            {/* date chip on the next beat, CTA on the one after */}
            <div style={{ position: 'absolute', width: W, top: titleY + titleSize * 0.7 + 300, display: 'flex', justifyContent: 'center' }}>
              <div
                style={{
                  padding: '18px 34px',
                  borderRadius: 999,
                  border: `2px solid ${hexA(p.accent, 0.8)}`,
                  background: hexA(p.surface, 0.85),
                  fontFamily: FONTS.spacemono,
                  fontSize: 44,
                  whiteSpace: 'nowrap',
                  boxShadow: `0 0 40px ${hexA(p.accent, 0.4)}`,
                  opacity: clamp(prog(frame, IMPACT + T.beats(2), 12)),
                  scale: String(prog(frame, IMPACT + T.beats(2), 24, ease.backOut)),
                }}
              >
                <span style={{ color: p.pop }}>●</span> {p.date}
              </div>
            </div>
            <div style={{ position: 'absolute', width: W, top: H - 380, display: 'flex', justifyContent: 'center' }}>
              <div
                style={{
                  padding: '24px 42px',
                  borderRadius: 999,
                  background: p.accent2,
                  color: p.background,
                  fontWeight: 800,
                  fontSize: 40,
                  letterSpacing: '-0.01em',
                  whiteSpace: 'nowrap',
                  boxShadow: `0 0 60px ${hexA(p.accent2, 0.6)}, 0 0 0 1px ${hexA('#ffffff', 0.3)} inset`,
                  opacity: clamp(prog(frame, IMPACT + T.beats(3), 10)),
                  scale: String(prog(frame, IMPACT + T.beats(3), 26, ease.backOut)),
                }}
              >
                {p.cta}
              </div>
            </div>
          </>
        )}
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${(titleY / H) * 100}%, ${hexA('#ffffff', flash * 0.85)} 0%, ${hexA(p.accent2, flash * 0.6)} 25%, transparent 62%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.06} vignette={0.4} frame={frame} />
    </AbsoluteFill>
  );
}
