import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, SweepReveal, clamp, ease, hexA, keys, mix, prog, tempo, typed } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Feature Announcement',
  category: 'announcement',
  description:
    'Sumline feature drop: a plain-English line types itself out, the neon equals buzzes on and the answer lights up on the downbeat; then the feature name, three proof chips and a CTA. Optional app screenshot.',
  tags: ['announcement', 'feature', 'release', 'saas', 'neon', 'calculator'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120. 4 bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('New in Sumline 2.4'),
  input: text('Typed line').default('€240 dinner in USD + 18% tip'),
  answer: text('Answer').default('$305.42'),
  title: text('Feature name').default('Live currency, 160 rates.'),
  chip1: text('Chip 1').default('Refreshes every 60 s'),
  chip2: text('Chip 2').default('Works offline'),
  chip3: text('Chip 3 (empty to hide)').default('Crypto too'),
  cta: text('Call to action').default('Update now · sumline.app'),
  screenshot: image('App screenshot (optional)').default(''),
  background: color().default('#12001F'),
  surface: color('Panels').default('#24003D'),
  accent: color('UV glow').default('#B026FF'),
  accent2: color('Neon (equals + answer)').default('#FF2E88'),
  pop: color('Cursor').default('#FFD600'),
  textColor: color('Text').default('#FBEFFF'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  units: {
    eyebrow: 'New in Sumline 2.5',
    input: '350°F for 25 min in Celsius',
    answer: '177 °C',
    title: 'Units, without the lookup.',
    chip1: '4,200 units',
    chip2: 'Cooking, travel, code',
    chip3: '',
    background: '#0F3B8C',
    surface: '#134AA8',
    accent: '#7FB2FF',
    accent2: '#FFFFFF',
    pop: '#FFDD00',
    textColor: '#EAF2FF',
  },
  dates: {
    eyebrow: 'Just shipped',
    input: 'Dec 24 − today in work days',
    answer: '12 days',
    title: 'Date math that knows weekends.',
    chip1: 'Time zones',
    chip2: 'Holidays by country',
    chip3: '',
    background: '#2B1B2E',
    surface: '#45293F',
    accent: '#E5487A',
    accent2: '#FF8E5E',
    pop: '#FFD27F',
    textColor: '#FFE9D6',
  },
  lava: { background: '#1A0A06', surface: '#2E120B', accent: '#FF4D00', accent2: '#FFB000', pop: '#FF2E63', textColor: '#FFEDE0' },
};

type P = z.infer<typeof schema>;

const lighten = (hex: string, t: number) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.round(v + (255 - v) * t).toString(16).padStart(2, '0');
  return `#${ch((n >> 16) & 255)}${ch((n >> 8) & 255)}${ch(n & 255)}`;
};

/** Neon tube text: pale core + stacked glow. `on` (0..1) drives the buzz-on flicker. */
const neon = (c: string, size: number, on = 1) => ({
  color: lighten(c, 0.5 + 0.2 * on),
  textShadow: `0 0 ${size * 0.04}px ${hexA(c, on)}, 0 0 ${size * 0.14}px ${hexA(c, on)}, 0 0 ${size * 0.4}px ${hexA(c, 0.6 * on)}`,
  opacity: 0.15 + 0.85 * on,
});

/** Swinging club spotlight from the top edge. */
function Beam({ x, frame, c, phase, W, H }: { x: number; frame: number; c: string; phase: number; W: number; H: number }) {
  const angle = Math.sin(frame / 55 + phase) * 22;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - W * 0.09,
        top: -40,
        width: W * 0.18,
        height: H * 1.4,
        transformOrigin: '50% 0',
        rotate: `${angle}deg`,
        background: `linear-gradient(180deg, ${hexA(c, 0.5)}, ${hexA(c, 0)} 80%)`,
        clipPath: 'polygon(46% 0, 54% 0, 100% 100%, 0 100%)',
        filter: 'blur(18px)',
        mixBlendMode: 'screen',
      }}
    />
  );
}

export default function FeatureAnnouncement(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const HIT = T.bars(1); // bar 2 downbeat: the equals lands
  const TITLE = HIT + T.beats(1);
  const CHIPS = T.bars(2);
  const CTA = T.bars(3);
  const end = video.durationInFrames;

  const hasShot = !!p.screenshot;
  const colCx = hasShot ? W * 0.37 : W / 2;
  const colW = hasShot ? W * 0.6 : W - 240;

  // Typing: starts on beat 1, done just before the hit.
  const typeStart = 24;
  const cps = Math.max(18, (p.input.length / (HIT - 34 - typeStart)) * FPS);
  const shown = typed(frame, typeStart, FPS, cps, p.input);
  const rest = p.input.slice(shown.length);
  const cursorOn = shown.length < p.input.length || Math.floor(frame / 15) % 2 === 0;

  // The input line starts centred and large, then lifts clear before the answer buzzes on.
  const lift = prog(frame, HIT - 28, 22, ease.inOutSoft);
  const inputSize = mix(70, 52, lift);
  const inputY = mix(H * 0.46, 262, lift);

  // Neon buzz-on: two failed sparks, then on for good on the downbeat.
  const buzz = keys(frame, [HIT - 10, HIT - 8, HIT - 6, HIT - 4, HIT - 2, HIT], [0, 0.8, 0.05, 0.6, 0.1, 1], ease.linear);
  const flash = keys(frame, [HIT - 1, HIT + 2, HIT + 26], [0, 1, 0], [ease.out, ease.outSoft]);
  const shock = prog(frame, HIT, 60, ease.out);
  const shake = frame >= HIT && frame < HIT + 14 ? Math.sin(frame * 2.3) * (1 - (frame - HIT) / 14) * 7 : 0;
  const push = mix(1, 1.045, prog(frame, 0, end, ease.inOutSoft));
  const outro = prog(frame, end - 30, 30, ease.in);

  const answerSize = Math.min(220, colW / (Math.max(p.answer.length, 4) * 0.82));
  const answerY = 470;
  const glow = 0.85 + 0.15 * Math.sin(frame / 9) * (frame > HIT + 30 ? 1 : 0);

  const chips = [p.chip1, p.chip2, p.chip3].filter(Boolean);

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.syne }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={false}
        glows={[
          { x: colCx, y: answerY, size: mix(900, 1700, prog(frame, HIT, 60)), color: hexA(p.accent2, 0.35), opacity: frame >= HIT ? 0.9 : 0.25 },
          { x: W * 0.15, y: H * 0.2, size: 1300, color: hexA(p.accent, 0.5), opacity: 0.55 + 0.25 * Math.sin(frame / 40) },
          { x: W * 0.88, y: H * 0.85, size: 1200, color: hexA(p.accent, 0.4), opacity: 0.6 },
        ]}
        grain={0}
        vignette={0.55}
      />
      {/* ruled notepad lines drifting up like a page scrolling */}
      <AbsoluteFill
        style={{
          backgroundImage: `repeating-linear-gradient(180deg, transparent 0, transparent 71px, ${hexA(p.textColor, 0.05)} 71px, ${hexA(p.textColor, 0.05)} 72px)`,
          backgroundPosition: `0 ${-frame * 0.4}px`,
          maskImage: 'radial-gradient(ellipse 70% 70% at 50% 50%, black 20%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse 70% 70% at 50% 50%, black 20%, transparent 80%)',
        }}
      />
      <Beam x={W * 0.22} frame={frame} c={p.accent} phase={0} W={W} H={H} />
      <Beam x={W * 0.78} frame={frame} c={p.accent2} phase={2.2} W={W} H={H} />

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px ${shake * 0.4}px`, opacity: 1 - outro }}>
        <Dust frame={frame} width={W} height={H} count={55} color={lighten(p.accent, 0.4)} seed={7} speed={0.8} opacity={0.4} />
        <Streaks frame={frame} start={HIT} dur={46} direction="out" count={150} width={W} height={H} cx={colCx} cy={answerY} seed={4} intensity={0.9} color={p.accent2} highlight="#ffffff" />

        {/* shockwave rings start outside the answer so they never cut through it */}
        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          <ellipse cx={colCx} cy={answerY} rx={answerSize * 2.2 + shock * 900} ry={answerSize * 0.9 + shock * 420} fill="none" stroke={p.accent2} strokeWidth={mix(8, 1, shock)} opacity={frame >= HIT ? (1 - shock) * 0.7 : 0} />
        </svg>

        {/* eyebrow pill */}
        <div style={{ position: 'absolute', left: colCx - colW / 2, width: colW, top: 128, display: 'flex', justifyContent: 'center' }}>
          <SweepReveal frame={frame} start={4} dur={26}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                padding: '12px 26px',
                borderRadius: 999,
                border: `1.5px solid ${hexA(p.accent, 0.7)}`,
                background: hexA(p.accent, 0.12),
                fontFamily: FONTS.spacemono,
                fontSize: 30,
                letterSpacing: '0.3em',
                textTransform: 'uppercase',
                color: lighten(p.accent, 0.45),
              }}
            >
              <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.accent2, boxShadow: `0 0 18px ${p.accent2}` }} />
              {p.eyebrow}
            </div>
          </SweepReveal>
        </div>

        {/* the typed line */}
        <div
          style={{
            position: 'absolute',
            left: colCx - colW / 2,
            width: colW,
            top: inputY - inputSize * 0.6,
            textAlign: 'center',
            fontFamily: FONTS.spacemono,
            fontSize: inputSize,
            whiteSpace: 'nowrap',
            color: hexA(p.textColor, mix(1, 0.8, lift)),
            opacity: prog(frame, typeStart - 10, 12),
          }}
        >
          {shown}
          <span style={{ display: 'inline-block', width: inputSize * 0.5, height: inputSize * 1.05, marginLeft: 8, marginRight: -inputSize * 0.5 - 8, verticalAlign: 'middle', background: p.pop, boxShadow: `0 0 ${inputSize * 0.4}px ${p.pop}`, opacity: cursorOn ? 1 : 0 }} />
          {/* untyped tail, invisible, keeps the centred line from shifting as it types */}
          <span style={{ color: 'transparent' }}>{rest}</span>
        </div>

        {/* = + answer in neon */}
        {frame >= HIT - 10 && (
          <div
            style={{
              position: 'absolute',
              left: colCx - colW / 2,
              width: colW,
              top: answerY - answerSize * 0.62,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: answerSize * 0.25,
              fontFamily: FONTS.monoton,
              fontSize: answerSize,
              lineHeight: 1.2,
              whiteSpace: 'nowrap',
              scale: String(mix(1.12, 1, prog(frame, HIT, 40, ease.out))),
            }}
          >
            <span style={{ ...neon(p.accent2, answerSize, buzz * glow), fontSize: answerSize * 0.8 }}>=</span>
            <span style={neon(p.accent2, answerSize, prog(frame, HIT, 8) * glow)}>{p.answer}</span>
          </div>
        )}
        {frame >= HIT && (
          <Glint
            frame={frame}
            start={CTA}
            dur={44}
            style={{ position: 'absolute', left: colCx - colW / 2, width: colW, top: answerY - answerSize * 0.62, textAlign: 'center', fontFamily: FONTS.monoton, fontSize: answerSize, lineHeight: 1.2, whiteSpace: 'nowrap' }}
          >
            {p.answer}
          </Glint>
        )}

        {/* feature title */}
        {frame >= TITLE - 2 && (
          <SweepReveal
            frame={frame}
            start={TITLE}
            dur={32}
            style={{ position: 'absolute', left: colCx - colW / 2, width: colW, top: 618, textAlign: 'center', fontWeight: 800, fontSize: p.title.length > 26 ? 78 : 92, letterSpacing: '-0.03em', lineHeight: 1 }}
          >
            {p.title}
          </SweepReveal>
        )}

        {/* proof chips pop on the beats of bar 3 */}
        <div style={{ position: 'absolute', left: colCx - colW / 2, width: colW, top: 770, display: 'flex', justifyContent: 'center', gap: 22, flexWrap: 'wrap' }}>
          {chips.map((c, i) => {
            const at = CHIPS + i * T.beats(1);
            const t = prog(frame, at, 24, ease.backOut);
            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: '16px 28px',
                  borderRadius: 999,
                  background: hexA(p.surface, 0.85),
                  border: `1.5px solid ${hexA(p.textColor, 0.14)}`,
                  boxShadow: `0 16px 40px rgba(0,0,0,0.35), 0 0 30px ${hexA(p.accent, 0.25)}`,
                  fontFamily: FONTS.spacemono,
                  fontSize: 34,
                  whiteSpace: 'nowrap',
                  opacity: clamp(t * 2),
                  scale: String(mix(0.6, 1, t)),
                  translate: `0 ${(1 - t) * 30}px`,
                }}
              >
                <span style={{ color: p.accent2, fontSize: 30 }}>=</span>
                {c}
              </div>
            );
          })}
        </div>

        {/* CTA on bar 4 */}
        <div style={{ position: 'absolute', left: colCx - colW / 2, width: colW, top: 880, display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              padding: '22px 44px',
              borderRadius: 999,
              background: p.accent2,
              color: p.background,
              fontWeight: 800,
              fontSize: 40,
              letterSpacing: '-0.01em',
              boxShadow: `0 0 50px ${hexA(p.accent2, 0.55)}, 0 0 0 1px ${hexA('#ffffff', 0.3)} inset`,
              scale: String(prog(frame, CTA, 26, ease.backOut)),
              opacity: clamp(prog(frame, CTA, 10)),
            }}
          >
            {p.cta}
          </div>
        </div>

        {/* optional screenshot, floating in from the right on bar 3 */}
        {hasShot && (
          <div
            style={{
              position: 'absolute',
              left: W * 0.68,
              top: 150,
              width: 520,
              height: 780,
              borderRadius: 36,
              overflow: 'hidden',
              border: `2px solid ${hexA(p.accent, 0.6)}`,
              boxShadow: `0 40px 100px rgba(0,0,0,0.6), 0 0 80px ${hexA(p.accent, 0.4)}`,
              rotate: `${mix(8, 3, prog(frame, HIT + 20, 60))}deg`,
              translate: `${mix(500, 0, prog(frame, HIT + 20, 50, ease.out))}px ${Math.sin(frame / 35) * 8}px`,
              opacity: prog(frame, HIT + 20, 20),
            }}
          >
            <Img src={p.screenshot} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        )}
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at ${(colCx / W) * 100}% ${(answerY / H) * 100}%, ${hexA('#ffffff', flash * 0.8)} 0%, ${hexA(p.accent2, flash * 0.6)} 22%, transparent 60%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.06} vignette={0.4} frame={frame} />
    </AbsoluteFill>
  );
}
