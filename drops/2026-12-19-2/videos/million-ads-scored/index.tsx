import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: '1 Million Ads Scored',
  category: 'milestone',
  description:
    'Square milestone post: a counter rolls up to 1,000,000 inside a filling sunset ring, bursts into confetti on the downbeat, then thanks the community with two stat chips and your logo.',
  tags: ['milestone', 'celebration', 'counter', 'social', 'thank you', 'saas'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120. 4 bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('Hunch milestone'),
  target: num(1, 100000000, 1, 'Count to').default(1000000),
  unit: text('Counted thing').default('ads scored'),
  thanks: text('Thank-you line').default('Thank you, makers.'),
  stat1: text('Stat 1').default('$4.2M ad spend saved'),
  stat2: text('Stat 2').default('+38% avg. predicted CTR'),
  handle: text('Handle').default('hunch.ai'),
  logo: image('Logo (optional)').default(''),
  font: font('Number font').default('fredoka'),
  background: color().default('#FFEDE1'),
  surface: color().default('#FFD3C2'),
  ink: color('Text').default('#3D0E2A'),
  accent: color().default('#FF4F6D'),
  accent2: color('Second accent').default('#7B2CBF'),
  pop: color().default('#FFB627'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  dusk: { background: '#2B1B2E', surface: '#45293F', ink: '#FFE9D6', accent: '#FF8E5E', accent2: '#E5487A', pop: '#FFD27F' },
  candy: { background: '#FDF3F8', surface: '#F7DDEB', ink: '#3A1F4A', accent: '#FF7EB6', accent2: '#8A7BFF', pop: '#4FD1C5', target: 100000, unit: 'teams onboard', stat1: '12 countries', stat2: '4.9★ on Product Hunt' },
  midcentury: { background: '#F4E9D8', surface: '#E6D3B3', ink: '#2E2A24', accent: '#D96C3D', accent2: '#2C7873', pop: '#E9B44C', font: 'shrikhand', target: 250000, unit: 'campaigns pre-tested' },
};

type P = z.infer<typeof schema>;

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

const COUNT_START = 14;
const HIT = T.bars(1);
const MOVE = T.bars(2);
const THANKS = T.bars(2) + 10;
const CHIP1 = T.bars(2) + T.beats(2);
const CHIP2 = T.bars(2) + T.beats(3);
const SIGN = T.bars(3);
const GLINT = T.bars(3) + T.beats(2);
const END = T.bars(4);

/** Confetti with drag + terminal velocity: arcs high, hangs, drifts down. */
function Confetti({ frame, start, W, H, p, seed, x0, dir }: { frame: number; start: number; W: number; H: number; p: P; seed: number; x0: number; dir: 1 | -1 }) {
  const t = (frame - start) / FPS;
  if (t < 0) return null;
  const k = 2.2;
  const vt = 120; // px/s terminal fall speed
  const colors = [p.accent, p.pop, p.accent2, p.surface, p.ink];
  return (
    <>
      {Array.from({ length: 46 }, (_, i) => {
        const r = (n: number) => rand(seed * 31 + i * 7.3 + n);
        const ang = (-Math.PI / 2) + dir * (0.15 + r(1) * 0.65);
        const sp = 1300 + r(2) * 1100;
        const vx = Math.cos(ang) * sp;
        const vy = Math.sin(ang) * sp;
        const e = (1 - Math.exp(-k * t)) / k;
        const x = x0 + vx * e + Math.sin(t * (2 + r(3) * 3) + r(4) * 6) * 18;
        const y = H + 20 + vy * e + vt * (t - e);
        const w = 10 + r(5) * 12;
        const h = r(6) > 0.5 ? w * 0.45 : w;
        const spin = t * (300 + r(7) * 500) * (r(8) > 0.5 ? 1 : -1);
        const flip = Math.abs(Math.cos(t * (4 + r(9) * 5)));
        if (y > H + 60 || x < -60 || x > W + 60) return null;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: w,
              height: h,
              borderRadius: r(6) > 0.8 ? '50%' : 2,
              background: colors[i % colors.length],
              rotate: `${spin}deg`,
              scale: `1 ${0.3 + flip * 0.7}`,
              opacity: clamp(3 - t * 0.5),
            }}
          />
        );
      })}
    </>
  );
}

export default function MillionAdsScored(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = lum(p.background) < 120;
  const cx = W / 2;

  const countT = prog(frame, COUNT_START, HIT - COUNT_START, (t) => 1 - Math.pow(1 - t, 3.2));
  const value = Math.round(p.target * countT);
  const valueStr = value.toLocaleString('en-US');
  const mv = prog(frame, MOVE, 40, ease.inOut);
  const ringR = mix(330, 230, mv);
  const ringCy = mix(H * 0.47, H * 0.33, mv);
  const ringFill = countT;
  const hitT = prog(frame, HIT, 60, ease.out);
  const flash = keys(frame, [HIT - 2, HIT + 2, HIT + 28], [0, 1, 0], [ease.out, ease.outSoft]);
  const pop = frame >= HIT ? mix(1.18, 1, prog(frame, HIT, 26, ease.out)) : mix(0.94, 1, countT);
  const shake = frame >= HIT && frame < HIT + 12 ? Math.sin(frame * 2.3) * (1 - (frame - HIT) / 12) * 9 : 0;
  const outro = prog(frame, END - 28, 28, ease.inOut);
  const push = mix(1, 1.05, prog(frame, 0, END, ease.inOutSoft));
  const intro = prog(frame, 0, 30, ease.out);

  const digits = valueStr.length;
  const NUM = Math.min(190, (ringR * 2 * 0.86) / (digits * 0.56)) * mix(1, 0.9, mv);
  const sw = ringR * 0.11;
  const circ = Math.PI * 2 * ringR;

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink, fontFamily: FONTS.outfit }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.08 : 0.14, size: 40, y: -frame * 0.15, color: dark ? '255,255,255' : '61,14,42' }}
        lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.55)'}
        glows={[]}
        grain={0}
        vignette={0}
      />
      {/* sunrise bands behind everything */}
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        {[1.05, 0.82, 0.6].map((k, i) => (
          <circle key={k} cx={cx} cy={mix(H * 1.7, H * 1.18, prog(frame, i * 6, 100, ease.out)) + Math.sin(frame / 40) * 6} r={620 * k} fill={[hexA(p.surface, 0.65), p.surface, hexA(p.pop, 0.45)][i]} />
        ))}
      </svg>

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px ${shake * 0.5}px`, opacity: 1 - outro }}>
        <Dust frame={frame} width={W} height={H} count={36} color={p.accent} seed={9} speed={0.8} opacity={dark ? 0.5 : 0.35} maxSize={7} />
        {/* confetti cannons fire on the downbeat (behind the ring so the number stays legible); a second pop on bar 3 */}
        <Confetti frame={frame} start={HIT} W={W} H={H} p={p} seed={1} x0={80} dir={1} />
        <Confetti frame={frame} start={HIT} W={W} H={H} p={p} seed={2} x0={W - 80} dir={-1} />
        <Confetti frame={frame} start={T.bars(3)} W={W} H={H} p={p} seed={5} x0={W / 2} dir={1} />

        {/* eyebrow */}
        <div
          style={{
            position: 'absolute',
            width: W,
            top: mix(110, 64, mv),
            textAlign: 'center',
            fontWeight: 800,
            fontSize: 30,
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            color: p.accent,
            opacity: intro,
            translate: `0 ${(1 - intro) * 16}px`,
          }}
        >
          {p.eyebrow}
        </div>

        {/* progress ring that fills as the counter climbs */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <defs>
            <linearGradient id="ms-ring" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor={p.accent2} />
              <stop offset="0.5" stopColor={p.accent} />
              <stop offset="1" stopColor={p.pop} />
            </linearGradient>
          </defs>
          <circle cx={cx} cy={ringCy} r={ringR} fill={dark ? hexA(p.surface, 0.9) : '#FFFAF6'} stroke={p.ink} strokeWidth={5} opacity={intro} />
          <circle cx={cx} cy={ringCy} r={ringR - sw * 0.9} fill="none" stroke={hexA(p.ink, 0.08)} strokeWidth={sw} opacity={intro} />
          <circle
            cx={cx}
            cy={ringCy}
            r={ringR - sw * 0.9}
            fill="none"
            stroke="url(#ms-ring)"
            strokeWidth={sw}
            strokeLinecap="round"
            strokeDasharray={`${circ * ringFill * ((ringR - sw * 0.9) / ringR)} ${circ}`}
            transform={`rotate(-90 ${cx} ${ringCy})`}
          />
          {/* shockwaves start outside the ring so they never cut the number */}
          {frame >= HIT && (
            <>
              <circle cx={cx} cy={ringCy} r={ringR + 10 + hitT * 520} fill="none" stroke={p.accent} strokeWidth={mix(12, 1, hitT)} opacity={(1 - hitT) * 0.7} />
              <circle cx={cx} cy={ringCy} r={ringR + 10 + prog(frame, HIT + 6, 60) * 380} fill="none" stroke={p.pop} strokeWidth={mix(6, 1, prog(frame, HIT + 6, 60))} opacity={(1 - prog(frame, HIT + 6, 60)) * 0.8} />
            </>
          )}
        </svg>
        {/* a bright dot rides the ring's leading edge */}
        {ringFill > 0.01 && ringFill < 0.999 && (
          <div
            style={{
              position: 'absolute',
              left: cx + Math.sin(ringFill * Math.PI * 2) * (ringR - sw * 0.9) - sw * 0.45,
              top: ringCy - Math.cos(ringFill * Math.PI * 2) * (ringR - sw * 0.9) - sw * 0.45,
              width: sw * 0.9,
              height: sw * 0.9,
              borderRadius: '50%',
              background: '#FFFFFF',
              boxShadow: `0 0 24px 6px ${hexA(p.pop, 0.9)}`,
            }}
          />
        )}

        {/* the number */}
        <div
          style={{
            position: 'absolute',
            width: W,
            top: ringCy - NUM * 0.62,
            textAlign: 'center',
            ...displayFace(p.font),
            fontSize: NUM,
            lineHeight: 1,
            letterSpacing: '-0.03em',
            fontVariantNumeric: 'tabular-nums',
            color: p.ink,
            scale: String(pop),
            opacity: intro,
          }}
        >
          {valueStr}
        </div>
        {frame >= GLINT - 2 && (
          <Glint frame={frame} start={GLINT} dur={44} style={{ position: 'absolute', width: W, top: ringCy - NUM * 0.62, textAlign: 'center', ...displayFace(p.font), fontSize: NUM, lineHeight: 1, letterSpacing: '-0.03em' }}>
            {valueStr}
          </Glint>
        )}
        <div
          style={{
            position: 'absolute',
            width: W,
            top: ringCy + NUM * 0.48,
            textAlign: 'center',
            fontFamily: FONTS.caveat,
            fontWeight: 700,
            fontSize: mix(64, 52, mv),
            color: p.accent2,
            rotate: '-3deg',
            opacity: prog(frame, 20, 24),
          }}
        >
          {p.unit}
        </div>

        {/* Bar 3: thanks + stat chips */}
        {frame >= THANKS - 4 && (
          <SweepReveal frame={frame} start={THANKS} dur={32} style={{ position: 'absolute', width: W, top: 640, textAlign: 'center', ...displayFace('fredoka'), fontSize: p.thanks.length > 22 ? 72 : 92, lineHeight: 1, letterSpacing: '-0.025em', color: p.ink }}>
            {p.thanks}
          </SweepReveal>
        )}
        <div style={{ position: 'absolute', width: W, top: 770, display: 'flex', justifyContent: 'center', gap: 18 }}>
          {[
            { label: p.stat1, at: CHIP1, dot: p.accent },
            { label: p.stat2, at: CHIP2, dot: p.pop },
          ]
            .filter((c) => c.label)
            .map((c) => {
              const t = prog(frame, c.at, 24, ease.backOut);
              return (
                <div
                  key={c.label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    padding: '14px 22px',
                    borderRadius: 999,
                    fontWeight: 800,
                    fontSize: 29,
                    whiteSpace: 'nowrap',
                    background: dark ? p.surface : '#FFFAF6',
                    border: `4px solid ${p.ink}`,
                    boxShadow: `6px 8px 0 ${p.ink}`,
                    scale: String(t),
                    opacity: clamp(prog(frame, c.at, 8)),
                    translate: `0 ${Math.sin((frame - c.at) / 28) * 4 * clamp(t)}px`,
                  }}
                >
                  <span style={{ width: 20, height: 20, borderRadius: '50%', background: c.dot }} />
                  {c.label}
                </div>
              );
            })}
        </div>

        {/* Bar 4: sign-off */}
        <div
          style={{
            position: 'absolute',
            width: W,
            top: 905,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 18,
            opacity: prog(frame, SIGN, 24),
            translate: `0 ${mix(20, 0, prog(frame, SIGN, 30))}px`,
          }}
        >
          {p.logo ? (
            <Img src={p.logo} style={{ height: 64, objectFit: 'contain' }} />
          ) : (
            <span style={{ ...displayFace('fredoka'), fontSize: 56, color: p.accent, letterSpacing: '-0.02em' }}>hunch</span>
          )}
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.ink, opacity: 0.5 }} />
          <WordsIn text={p.handle} frame={frame} start={SIGN + 8} style={{ fontWeight: 500, fontSize: 46 }} />
        </div>

      </AbsoluteFill>

      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% ${(ringCy / H) * 100}%, ${hexA('#FFFFFF', flash * 0.85)} 0%, ${hexA(p.pop, flash * 0.45)} 25%, transparent 60%)`,
          mixBlendMode: dark ? 'screen' : 'normal',
          pointerEvents: 'none',
        }}
      />
      <FilmOverlay grain={0.045} vignette={dark ? 0.45 : 0.12} frame={frame} />
    </AbsoluteFill>
  );
}
