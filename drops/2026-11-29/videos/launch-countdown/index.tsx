import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, SweepReveal, WordsIn, clamp, displayFace, ease, gradientText, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Launch Countdown',
  category: 'countdown',
  description:
    'Vertical launch countdown for stories and reels: digits land on the beat inside sonar pings while a waveform swells, then LIVE hits with a flash, the launch date, an optional product shot and the CTA.',
  tags: ['fathom', 'countdown', 'launch', 'vertical', 'story', 'product hunt'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('Fathom 2.0 · Voice Studio'),
  lead: text('Lead line').default('Launching in'),
  from: num(3, 6, 1, 'Count from').default(5),
  live: text('Hit word').default('LIVE'),
  date: text('Date line').default('Dec 2 · 9:00 PT'),
  where: text('Where').default('on Product Hunt'),
  cta: text('Call to action').default('Get notified'),
  url: text('URL').default('fathom.fm'),
  shot: image('Product shot (optional)').default(''),
  font: font('Display font').default('unbounded'),
  background: color().default('#021B26'),
  surface: color('Panels').default('#06303F'),
  accent: color('Waveform').default('#2EF2C4'),
  accent2: color('Sonar').default('#1B7FA6'),
  pop: color('Highlight').default('#FF7A59'),
  textColor: color('Text').default('#E6FFFA'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'webinar': { eyebrow: 'Fathom Live · Dev Day', lead: 'Doors open in', from: 3, live: 'ON AIR', date: 'Thu · 17:00 CET', where: 'on YouTube', cta: 'Save a seat', url: 'fathom.fm/devday' },
  reef: { background: '#2B1B2E', surface: '#45293F', textColor: '#FFE9D6', accent: '#FF8E5E', accent2: '#E5487A', pop: '#FFD27F' },
  ultraviolet: { background: '#12001F', surface: '#24003D', textColor: '#FBEFFF', accent: '#B026FF', accent2: '#FF2E88', pop: '#FFD600' },
};

type P = z.infer<typeof schema>;

const W = 1080;
const H = 1920;
const IMPACT = T.bars(2); // 240: LIVE
const END = T.bars(4);
const DCY = 860; // digit centre

// Waveform band near the bottom.
const N = 36;
const WX0 = 110;
const WX1 = W - 110;
const WY = 1580;
const BAR = (WX1 - WX0) / N;
const ENV = Array.from({ length: N }, (_, i) => (0.3 + 0.7 * Math.sin((Math.PI * i) / (N - 1)) ** 0.6) * (0.45 + rand(i * 5.1 + 3) * 0.55));

const fill = { position: 'absolute' as const, inset: 0 };

function Digit({ n, at, frame, p }: { n: number; at: number; frame: number; p: P }) {
  const local = frame - at;
  if (local < -4 || local > T.beat + 6) return null;
  const inT = prog(frame, at, 10, ease.out);
  const outT = prog(frame, at + T.beat - 8, 12, ease.in);
  const size = 560;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        width: W,
        top: DCY - size * 0.56,
        textAlign: 'center',
        ...displayFace(p.font),
        fontSize: size,
        lineHeight: 1,
        letterSpacing: '-0.04em',
        scale: String(mix(1.3, 1, inT) * mix(1, 0.85, outT)),
        opacity: inT * (1 - outT),
        filter: `blur(${mix(16, 0, inT) + outT * 14}px)`,
      }}
    >
      <span style={gradientText(`linear-gradient(165deg, #FFFFFF 10%, ${p.textColor} 40%, ${p.accent} 100%)`, size)}>{n}</span>
    </div>
  );
}

export default function LaunchCountdown(p: P) {
  const frame = useCurrentFrame();
  const count = Math.round(p.from);
  const first = IMPACT - count * T.beat;
  const dark = parseInt(p.background.slice(1, 3), 16) < 140;

  const build = prog(frame, 0, IMPACT, ease.inSoft);
  const flash = keys(frame, [IMPACT - 2, IMPACT + 2, IMPACT + 30], [0, 1, 0], [ease.out, ease.outSoft]);
  const shock = prog(frame, IMPACT, 70, ease.out);
  const shake = frame >= IMPACT && frame < IMPACT + 14 ? Math.sin(frame * 2.3) * (1 - (frame - IMPACT) / 14) * 10 : 0;
  const push = mix(1, 1.05, prog(frame, 0, END, ease.inOutSoft));
  const outro = prog(frame, END - 30, 30, ease.inOut);
  const introOut = prog(frame, IMPACT - 10, 16, ease.in);

  // Beat-relative ping for each digit, waveform swells as the count runs down.
  const beatAge = frame >= first ? (frame - first) % T.beat : 999;
  const ping = frame >= first && frame < IMPACT ? Math.exp(-beatAge / 8) : 0;
  const loud = clamp(build * 0.7 + ping * 0.4 + prog(frame, IMPACT, 20) * 0.6);

  const LIVE = p.live.length > 6 ? 200 : 290;
  const grad = `linear-gradient(165deg, #FFFFFF 0%, ${p.textColor} 40%, ${p.accent} 120%)`;
  const liveTop = p.shot ? 300 : 520;
  const liveStyle = {
    position: 'absolute' as const,
    left: 0,
    width: W,
    top: liveTop,
    textAlign: 'center' as const,
    ...displayFace(p.font),
    fontSize: LIVE,
    lineHeight: 1,
    letterSpacing: '-0.04em',
    whiteSpace: 'nowrap' as const,
  };
  const afterLive = liveTop + LIVE * 1.05;

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.sora }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: 0.07, size: 40, y: -frame * 0.15, color: '230,255,250' }}
        lift={hexA(p.accent, 0.06)}
        glows={[
          { x: W / 2, y: DCY, size: mix(900, 1600, build), color: hexA(p.accent, 0.3), opacity: 0.4 + build * 0.4 + ping * 0.2 },
          { x: 100, y: 200, size: 1100, color: hexA(p.accent2, 0.45), opacity: 0.6 + 0.2 * Math.sin(frame / 45) },
          { x: W - 80, y: WY, size: 1100, color: hexA(p.accent2, 0.35), opacity: 0.6 },
        ]}
        grain={0}
        vignette={0.5}
      />

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px 0`, opacity: 1 - outro }}>
        <Dust frame={frame} width={W} height={H} count={55} color={p.accent} seed={21} speed={mix(0.6, 1.3, build)} opacity={0.4} maxSize={5} />

        {/* sonar pings: one per digit, starting outside the digit */}
        <svg style={fill} width={W} height={H}>
          {Array.from({ length: count }, (_, i) => {
            const at = first + i * T.beat;
            const u = prog(frame, at, 50, ease.out);
            if (frame < at || u >= 1) return null;
            return <circle key={i} cx={W / 2} cy={DCY} r={340 + u * 380} fill="none" stroke={i % 2 ? p.accent2 : p.accent} strokeWidth={mix(6, 1, u)} opacity={(1 - u) * 0.7} />;
          })}
          {[0.5, 0.75, 1].map((k) => (
            <circle key={k} cx={W / 2} cy={DCY} r={330 * k + 30} fill="none" stroke={hexA(p.accent2, 0.35)} strokeWidth={1.5} strokeDasharray={k === 1 ? undefined : '4 10'} opacity={1 - introOut} />
          ))}
          {/* after the hit, slow sonar keeps pinging from the waveform */}
          {frame >= IMPACT &&
            [0, 1, 2].map((k) => {
              const u = ((frame - IMPACT + k * 40) % 120) / 120;
              return <circle key={`s${k}`} cx={W / 2} cy={WY} r={120 + u * 900} fill="none" stroke={p.accent2} strokeWidth={2} opacity={(1 - u) * 0.4 * prog(frame, IMPACT, 30)} />;
            })}
          <circle cx={W / 2} cy={liveTop + LIVE / 2} r={200 + shock * 1300} fill="none" stroke={p.accent} strokeWidth={mix(12, 1, shock)} opacity={frame >= IMPACT ? (1 - shock) * 0.8 : 0} />
        </svg>
        <Streaks frame={frame} start={IMPACT - 60} dur={60} direction="in" count={110} width={W} height={H} cx={W / 2} cy={DCY} seed={6} intensity={0.6} color={p.accent} highlight="#ffffff" />
        <Streaks frame={frame} start={IMPACT} dur={48} direction="out" count={170} width={W} height={H} cx={W / 2} cy={liveTop + LIVE / 2} seed={17} intensity={1.1} color={p.accent} highlight="#ffffff" />

        {/* intro: eyebrow + lead */}
        <div style={{ ...fill, opacity: 1 - introOut }}>
          <div style={{ position: 'absolute', width: W, top: 200, display: 'flex', justifyContent: 'center', fontFamily: FONTS.spacemono, fontSize: 32, letterSpacing: '0.26em', textTransform: 'uppercase', color: p.accent, opacity: prog(frame, 6, 24), translate: `0 ${(1 - prog(frame, 6, 30)) * 20}px` }}>
            <span style={{ width: 14, height: 14, borderRadius: 99, background: p.pop, marginRight: 18, boxShadow: `0 0 18px ${p.pop}`, alignSelf: 'center' }} />
            {p.eyebrow}
          </div>
          <WordsIn text={p.lead} frame={frame} start={20} style={{ position: 'absolute', width: W, top: 300, justifyContent: 'center', fontSize: 92, fontWeight: 800, letterSpacing: '-0.03em' }} />
        </div>
        {Array.from({ length: count }, (_, i) => (
          <Digit key={i} n={count - i} at={first + i * T.beat} frame={frame} p={p} />
        ))}

        {/* the hit */}
        {frame >= IMPACT && (
          <>
            <SweepReveal frame={frame} start={IMPACT + 2} dur={26} style={liveStyle}>
              <span style={gradientText(grad, LIVE)}>{p.live}</span>
            </SweepReveal>
            <Glint frame={frame} start={IMPACT + T.bars(1)} dur={40} style={liveStyle}>
              {p.live}
            </Glint>
            <div style={{ position: 'absolute', width: W, top: afterLive + 10, textAlign: 'center', fontSize: 72, fontWeight: 800, letterSpacing: '-0.02em', opacity: prog(frame, IMPACT + 20, 20), translate: `0 ${(1 - prog(frame, IMPACT + 20, 30)) * 30}px` }}>
              {p.date}
            </div>
            <div style={{ position: 'absolute', width: W, top: afterLive + 110, textAlign: 'center', fontFamily: FONTS.spacemono, fontSize: 46, letterSpacing: '0.06em', color: p.pop, opacity: prog(frame, IMPACT + T.beat, 20), translate: `0 ${(1 - prog(frame, IMPACT + T.beat, 30)) * 24}px` }}>
              {p.where}
            </div>
            {p.shot && (
              <div
                style={{
                  position: 'absolute',
                  left: 140,
                  width: W - 280,
                  top: afterLive + 220,
                  height: 520,
                  borderRadius: 40,
                  overflow: 'hidden',
                  border: `1.5px solid ${hexA('#FFFFFF', 0.18)}`,
                  background: hexA(p.surface, 0.8),
                  boxShadow: `0 40px 120px rgba(0,0,0,0.5), 0 0 90px ${hexA(p.accent, 0.2)}`,
                  opacity: prog(frame, IMPACT + T.beats(2), 24),
                  translate: `0 ${(1 - prog(frame, IMPACT + T.beats(2), 40)) * 60 + Math.sin(frame / 30) * 6}px`,
                }}
              >
                <Img src={p.shot} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            )}
            <div style={{ position: 'absolute', width: W, top: p.shot ? afterLive + 790 : afterLive + 260, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
              <div
                style={{
                  padding: '28px 60px',
                  borderRadius: 999,
                  fontSize: 50,
                  fontWeight: 800,
                  color: p.background,
                  background: `linear-gradient(180deg, ${p.textColor}, ${p.accent})`,
                  boxShadow: `0 24px 70px ${hexA(p.accent, 0.45)}, inset 0 2px 0 rgba(255,255,255,0.8)`,
                  whiteSpace: 'nowrap',
                  scale: String(prog(frame, IMPACT + T.beats(3), 26, ease.backOut)),
                  opacity: clamp(prog(frame, IMPACT + T.beats(3), 10)),
                }}
              >
                {p.cta} →
              </div>
              <div style={{ fontFamily: FONTS.spacemono, fontSize: 44, letterSpacing: '0.06em', opacity: prog(frame, IMPACT + T.beats(4), 20) * 0.85 }}>{p.url}</div>
            </div>
          </>
        )}

        {/* waveform band: swells through the count, sings after the hit */}
        <svg style={fill} width={W} height={H}>
          <defs>
            <filter id="lc-glow" x="-20%" y="-50%" width="140%" height="200%">
              <feGaussianBlur stdDeviation="6" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <g filter="url(#lc-glow)" opacity={prog(frame, 10, 40)}>
            {ENV.map((e, i) => {
              const s = 0.5 + 0.5 * Math.sin(frame / 7 + i * 0.9) * Math.sin(frame / 15 + i * 0.41);
              const h = Math.max(BAR * 0.55, e * (50 + 260 * loud * (0.4 + 0.6 * s)));
              const x = WX0 + i * BAR + BAR * 0.22;
              const centre = Math.abs(i - (N - 1) / 2) < 4;
              return <rect key={i} x={x} y={WY - h / 2} width={BAR * 0.56} height={h} rx={BAR * 0.28} fill={centre && frame >= IMPACT ? p.pop : i % 3 === 0 ? p.accent2 : p.accent} />;
            })}
          </g>
        </svg>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${((liveTop + LIVE / 2) / H) * 100}%, ${hexA('#FFFFFF', flash * 0.9)} 0%, ${hexA(p.accent, flash * 0.5)} 25%, transparent 60%)`, mixBlendMode: dark ? 'screen' : 'normal', pointerEvents: 'none' }} />
      <FilmOverlay grain={0.06} vignette={0.45} frame={frame} />
    </AbsoluteFill>
  );
}
