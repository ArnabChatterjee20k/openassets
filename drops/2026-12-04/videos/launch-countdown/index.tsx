import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, num, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, FilmOverlay, Glint, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Launch Countdown',
  category: 'countdown',
  description:
    'Story-format launch countdown: crates roll under a factory press and get stamped 5-4-3-2-1 on the beat, then the last crate bursts into confetti and reveals "We\'re live", the date and where to find you.',
  tags: ['countdown', 'launch', 'product hunt', 'story', 'vertical'],
};

// 60 fps, 120 BPM: beat = 30 frames, bar = 120. Four bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  brand: text('Brand').default('Millrun'),
  intro: text('Intro line').default('Doors open in…'),
  from: num(3, 9, 1, 'Count from').default(5),
  headline: text().default("We're live!"),
  date: text().default('Thu, Dec 11 · 9:00 AM PT'),
  where: text('Where').default('on Product Hunt'),
  cta: text('Call to action').default('Come build your factory  →'),
  logo: image('Logo (optional, shown on the last crate)').default(''),
  background: color().default('#FFF8E1'),
  surface: color('Panel').default('#FFE9A8'),
  ink: color('Ink').default('#1C2B1A'),
  accent: color('Accent (crates)').default('#FF7A00'),
  accent2: color('Belt').default('#2BB24C'),
  pop: color('Pop').default('#FF3D7F'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'three-two-one': { from: 3, intro: 'Ready in…', headline: 'Doors open!' },
  'night-shift': { background: '#0E1A14', surface: '#18291F', ink: '#EAF2DC', accent: '#FF9F43', accent2: '#B5E550', pop: '#FF3D7F' },
  terracotta: { background: '#F1E4D3', surface: '#E5CDB2', ink: '#3B1F14', accent: '#C8553D', accent2: '#4F6D58', pop: '#F2A541', intro: 'Beta opens in…', headline: 'Beta is open!', where: 'at millrun.dev', cta: 'Claim your seat  →' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
};

// Timeline: numbers stamped on beats 2..(2+n-1); the final crate bursts on the bar-3 downbeat.
const FIRST = T.beats(1.5);
const STEP = T.beat;
const BURST = T.bars(2);
const END = video.durationInFrames;
const OUT = END - 30;

const CX = 540;
const BELT_Y = 1330;
const CRATE = 360;

/** Ram height (0 = up, 1 = down) for a press at `hit`. */
const ram = (frame: number, hit: number) => keys(frame, [hit - 6, hit, hit + 4, hit + 18], [0, 1, 1, 0], [ease.in, ease.linear, ease.outSoft]);

function Crate({ p, x, y, label, squash, logo, lid = 0 }: { p: P; x: number; y: number; label: string; squash: number; logo?: string; lid?: number }) {
  const dark = isDark(p.background);
  const strap = dark ? p.surface : p.background;
  const s = CRATE;
  return (
    <div style={{ position: 'absolute', left: x - s / 2, top: y - s, width: s, height: s, transformOrigin: '50% 100%', scale: `${1 + squash * 0.12} ${1 - squash * 0.14}` }}>
      <div style={{ position: 'absolute', inset: 0, translate: '16px 16px', borderRadius: 34, background: p.ink }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: 34, background: p.accent, border: `9px solid ${p.ink}`, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: s / 2 - 34, top: 0, width: 68, bottom: 0, background: strap, borderLeft: `8px solid ${p.ink}`, borderRight: `8px solid ${p.ink}` }} />
      </div>
      {/* lid that pops off on the burst */}
      <div
        style={{
          position: 'absolute',
          left: -14,
          top: -10,
          width: s + 28,
          height: 64,
          borderRadius: 20,
          background: p.accent,
          border: `9px solid ${p.ink}`,
          translate: `${lid * 220}px ${-lid * 520}px`,
          rotate: `${lid * 160}deg`,
          opacity: 1 - clamp((lid - 0.7) / 0.3),
        }}
      />
      {logo ? (
        <Img src={logo} style={{ position: 'absolute', left: s * 0.2, top: s * 0.28, width: s * 0.6, height: s * 0.5, objectFit: 'contain' }} />
      ) : (
        label && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              paddingTop: 30,
              display: 'grid',
              placeItems: 'center',
              ...displayFace('fraunces'),
              fontSize: 230,
              lineHeight: 1,
              color: p.ink,
              textShadow: `0 0 0 ${p.ink}`,
              WebkitTextStroke: `4px ${p.ink}`,
            }}
          >
            <span style={{ background: strap, borderRadius: 30, padding: '0 26px 14px', border: `8px solid ${p.ink}`, rotate: '-6deg' }}>{label}</span>
          </div>
        )
      )}
    </div>
  );
}

/** Confetti with drag: shoots up, hangs, drifts down at terminal speed. */
function Confetti({ frame, start, p, x0, y0 }: { frame: number; start: number; p: P; x0: number; y0: number }) {
  const t = (frame - start) / FPS;
  if (t < 0) return null;
  const colors = [p.accent, p.accent2, p.pop, p.surface, p.ink];
  return (
    <>
      {Array.from({ length: 90 }, (_, i) => {
        const r = (k: number) => rand(i * 7.31 + k * 1.7);
        const tau = 0.35 + r(1) * 0.25;
        const ang = -Math.PI / 2 + (r(2) - 0.5) * 2.2;
        const v = 1400 + r(3) * 1500;
        const k = 1 - Math.exp(-t / tau);
        const x = x0 + Math.cos(ang) * v * tau * k + Math.sin(t * (2 + r(4) * 3) + i) * 30 * t;
        const y = y0 + Math.sin(ang) * v * tau * k + (160 + r(5) * 140) * t;
        const w = 18 + r(6) * 22;
        const h = r(7) > 0.5 ? w * 0.45 : w;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x - w / 2,
              top: y - h / 2,
              width: w,
              height: h,
              borderRadius: r(7) > 0.8 ? 99 : 4,
              background: colors[i % colors.length],
              border: `3px solid ${p.ink}`,
              rotate: `${t * (200 + r(8) * 500) * (r(9) > 0.5 ? 1 : -1)}deg`,
              scale: `1 ${Math.cos(t * (5 + r(10) * 6))}`,
            }}
          />
        );
      })}
    </>
  );
}

export default function LaunchCountdown(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = isDark(p.background);
  const n = Math.round(p.from);
  const hits = Array.from({ length: n }, (_, i) => FIRST + i * STEP * (5 / Math.max(5, n)) * (n > 5 ? 1 : 1));
  // compress so the last number always lands a beat before the burst
  const step = Math.min(STEP, (BURST - T.beat - FIRST) / Math.max(1, n - 1));
  for (let i = 0; i < n; i++) hits[i] = Math.round(FIRST + i * step);

  const out = prog(frame, OUT, 30, ease.in);
  const push = mix(1, 1.05, prog(frame, BURST, END - BURST, ease.inOutSoft));
  const burstAge = frame - BURST;
  const shakeAmt = burstAge >= 0 ? Math.exp(-burstAge / 7) * 14 : 0;
  const shake = `${Math.sin(frame * 2.1) * shakeAmt}px ${Math.cos(frame * 1.6) * shakeAmt}px`;
  const reveal = frame >= BURST;

  // Which crates are on screen: the n numbered ones, plus the final (burst) crate.
  const crates = [...hits.map((h, i) => ({ hit: h, label: String(n - i), final: false })), { hit: BURST, label: '', final: true }];
  // Ram position across all hits
  const ramY = Math.max(...crates.map((c) => ram(frame, c.hit)));
  const lastNum = crates.filter((c) => !c.final && frame >= c.hit).pop();
  const bigNum = lastNum ? lastNum.label : '';
  const bigAt = lastNum ? lastNum.hit : 0;

  const pressTop = 470;
  const ramRest = pressTop + 200;
  const ramTravel = BELT_Y - 28 - CRATE - 4 - ramRest;
  const ramBottom = ramRest + ramY * ramTravel;
  const gone = prog(frame, BURST, 10, ease.in); // countdown furniture clears before the headline

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink, fontFamily: FONTS.outfit }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.08 : 0.15, size: 46, y: -frame * 0.15, color: dark ? '234,242,220' : '28,43,26' }}
        lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.6)'}
        glows={[
          { x: CX, y: 900, size: 1500, color: hexA(p.accent, dark ? 0.3 : 0.22), opacity: 0.7 + 0.25 * Math.sin(frame / 36) },
          { x: 100, y: 1800, size: 1100, color: hexA(p.accent2, dark ? 0.25 : 0.18), opacity: 0.8 },
        ]}
        grain={0}
        vignette={dark ? 0.5 : 0.12}
      />

      <AbsoluteFill style={{ scale: String(push), translate: shake }}>
        {/* sunburst */}
        <div
          style={{
            position: 'absolute',
            left: CX - 1100,
            top: (reveal ? 820 : 900) - 1100,
            width: 2200,
            height: 2200,
            borderRadius: '50%',
            background: `repeating-conic-gradient(from ${frame * 0.15}deg, ${hexA(p.surface, dark ? 0.5 : 0.9)} 0deg 6deg, transparent 6deg 14deg)`,
            maskImage: 'radial-gradient(circle, black 6%, transparent 50%)',
            WebkitMaskImage: 'radial-gradient(circle, black 6%, transparent 50%)',
            opacity: prog(frame, 0, 40),
          }}
        />

        {/* Brand mark */}
        <div style={{ position: 'absolute', top: 120, width: W, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, opacity: prog(frame, 0, 24) * (1 - out) }}>
          <svg width={56} height={56} viewBox="-30 -30 60 60" style={{ rotate: `${frame * 1.2}deg` }}>
            <path
              d={Array.from({ length: 6 }, (_, i) => {
                const a = (i / 6) * Math.PI * 2;
                const st = Math.PI / 3;
                const P = (r: number, b: number) => `${(Math.cos(b) * r).toFixed(1)},${(Math.sin(b) * r).toFixed(1)}`;
                return `${i ? 'L' : 'M'}${P(19, a - st * 0.28)} L${P(27, a - st * 0.17)} L${P(27, a + st * 0.17)} L${P(19, a + st * 0.28)}`;
              }).join(' ') + 'Z'}
              fill={p.accent2}
              stroke={p.ink}
              strokeWidth={4}
              strokeLinejoin="round"
            />
            <circle r={7} fill={dark ? p.surface : p.background} stroke={p.ink} strokeWidth={4} />
          </svg>
          <span style={{ ...displayFace('fraunces'), fontSize: 60, letterSpacing: '-0.03em' }}>{p.brand}</span>
        </div>

        {/* Countdown phase */}
        {!reveal || frame < BURST + 30 ? (
          <div style={{ opacity: 1 - gone }}>
            {/* Intro line */}
            <div style={{ position: 'absolute', top: 230, width: W, textAlign: 'center', opacity: prog(frame, 6, 20) }}>
              <WordsIn text={p.intro} frame={frame} start={6} stagger={5} style={{ ...displayFace('fraunces', { italic: true, weight: 600 }), fontStyle: 'italic', fontSize: 92, justifyContent: 'center', letterSpacing: '-0.03em' }} />
            </div>
            {/* Huge outlined echo of the current number behind the press */}
            {bigNum && (
              <div
                style={{
                  position: 'absolute',
                  top: BELT_Y + 70,
                  width: W,
                  textAlign: 'center',
                  ...displayFace('fraunces'),
                  fontSize: 520,
                  lineHeight: 1,
                  color: 'transparent',
                  WebkitTextStroke: `6px ${hexA(p.ink, 0.22)}`,
                  scale: String(mix(1.25, 1, prog(frame, bigAt, 20, ease.out))),
                  opacity: mix(0, 1, prog(frame, bigAt, 8)),
                }}
              >
                {bigNum}
              </div>
            )}
          </div>
        ) : null}

        {/* The press: frame, piston, ram head */}
        <div style={{ opacity: 1 - gone, translate: `0 ${-gone * 300}px` }}>
          <div style={{ position: 'absolute', left: CX - 34, top: pressTop, width: 68, height: ramBottom - pressTop - 50, background: `repeating-linear-gradient(180deg, ${p.surface} 0 26px, ${hexA(p.surface, 0.6)} 26px 34px)`, border: `8px solid ${p.ink}`, borderRadius: 12 }} />
          <div style={{ position: 'absolute', left: CX - 230, top: pressTop - 60, width: 460, height: 120, borderRadius: 28, background: p.accent2, border: `9px solid ${p.ink}`, boxShadow: `12px 12px 0 ${p.ink}` }} />
          <div style={{ position: 'absolute', left: CX - 190, top: ramBottom - 64, width: 380, height: 74, borderRadius: 18, background: p.ink }}>
            <div style={{ position: 'absolute', left: 30, right: 30, bottom: 12, height: 14, borderRadius: 8, background: p.pop, opacity: 0.4 + ramY * 0.6, boxShadow: `0 0 ${20 * ramY}px ${p.pop}` }} />
          </div>
        </div>

        {/* Crates on the belt */}
        {crates.map((c, i) => {
          const arrive = prog(frame, c.hit - 18, 16, ease.out);
          const leave = c.final ? 0 : prog(frame, c.hit + 3, 12, ease.inSoft);
          if (arrive <= 0 || leave >= 1) return null;
          const x = mix(-CRATE, CX, arrive) + leave * (W + CRATE - CX);
          const sq = frame >= c.hit ? Math.exp(-(frame - c.hit) / 5) * Math.cos((frame - c.hit) * 0.7) : 0;
          const lid = c.final ? prog(frame, BURST, 40, ease.out) : 0;
          const vanish = c.final ? prog(frame, BURST + 2, 12, ease.in) : 0;
          const stamped = frame >= c.hit;
          return (
            <div key={i} style={{ opacity: 1 - vanish, scale: String(1 - vanish * 0.4), transformOrigin: `${CX}px ${BELT_Y}px` }}>
              <Crate p={p} x={x} y={BELT_Y - 28} label={stamped ? c.label : ''} squash={sq} logo={c.final ? p.logo : undefined} lid={lid} />
            </div>
          );
        })}

        {/* Belt */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity: 1 - out }}>
          {[150, W - 150].map((x) => (
            <rect key={x} x={x - 10} y={BELT_Y + 20} width={20} height={H - BELT_Y} rx={6} fill={p.ink} />
          ))}
          <rect x={-40} y={BELT_Y - 30} width={W + 80} height={60} rx={30} fill={p.accent2} stroke={p.ink} strokeWidth={8} />
          <line x1={-40} x2={W + 40} y1={BELT_Y} y2={BELT_Y} stroke={p.ink} strokeOpacity={0.45} strokeWidth={10} strokeDasharray="2 40" strokeDashoffset={-frame * (frame < BURST ? 9 : 3)} strokeLinecap="round" />
        </svg>

        {/* Burst: ring + rays + confetti */}
        {reveal && (
          <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
            {(() => {
              const rg = prog(frame, BURST, 44, ease.out);
              return (
                <>
                  <circle cx={CX} cy={BELT_Y - 200} r={200 + rg * 700} fill="none" stroke={p.pop} strokeWidth={mix(18, 1, rg)} opacity={(1 - rg) * 0.9} />
                  {Array.from({ length: 14 }, (_, i) => {
                    const a = (i / 14) * Math.PI * 2;
                    const r0 = 220 + rg * 260;
                    const r1 = r0 + 90 * (1 - rg);
                    return <line key={i} x1={CX + Math.cos(a) * r0} y1={BELT_Y - 200 + Math.sin(a) * r0} x2={CX + Math.cos(a) * r1} y2={BELT_Y - 200 + Math.sin(a) * r1} stroke={p.ink} strokeWidth={9} strokeLinecap="round" opacity={1 - rg} />;
                  })}
                </>
              );
            })()}
          </svg>
        )}
        <Confetti frame={frame} start={BURST} p={p} x0={CX} y0={BELT_Y - 220} />

        {/* Reveal copy */}
        {reveal && (
          <div style={{ position: 'absolute', top: 470, width: W, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 1 - out, translate: `0 ${-out * 40}px` }}>
            {p.logo && <Img src={p.logo} style={{ height: 120, maxWidth: 520, objectFit: 'contain', marginBottom: 30, opacity: prog(frame, BURST + 20, 20), translate: `0 ${mix(30, 0, prog(frame, BURST + 20, 30))}px` }} />}
            <div style={{ position: 'relative' }}>
              <SweepReveal frame={frame} start={BURST + 6} dur={28} style={{ ...displayFace('fraunces', { italic: true }), fontStyle: 'italic', fontSize: p.headline.length > 12 ? 150 : 186, lineHeight: 1, letterSpacing: '-0.04em', color: p.accent, textShadow: `9px 9px 0 ${p.ink}`, whiteSpace: 'nowrap', padding: '0 20px 20px' }}>
                {p.headline}
              </SweepReveal>
              <div style={{ position: 'absolute', inset: 0 }}>
                <Glint frame={frame} start={BURST + T.bars(1)} dur={40} style={{ ...displayFace('fraunces', { italic: true }), fontStyle: 'italic', fontSize: p.headline.length > 12 ? 150 : 186, lineHeight: 1, letterSpacing: '-0.04em', whiteSpace: 'nowrap', padding: '0 20px 20px' }}>
                  {p.headline}
                </Glint>
              </div>
            </div>
            <div
              style={{
                marginTop: 40,
                padding: '18px 40px',
                borderRadius: 26,
                background: dark ? p.surface : p.background,
                border: `7px solid ${p.ink}`,
                boxShadow: `10px 10px 0 ${p.ink}`,
                fontFamily: FONTS.outfit,
                fontWeight: 800,
                fontSize: 60,
                letterSpacing: '-0.01em',
                scale: String(prog(frame, BURST + T.beats(1), 24, ease.backOut)),
                opacity: clamp(prog(frame, BURST + T.beats(1), 8)),
              }}
            >
              {p.date}
            </div>
            <div style={{ marginTop: 34, fontFamily: FONTS.caveat, fontWeight: 700, fontSize: 84, rotate: '-3deg', opacity: prog(frame, BURST + T.beats(2), 16), translate: `0 ${mix(20, 0, prog(frame, BURST + T.beats(2), 24))}px` }}>
              {p.where}
              <svg width={360} height={30} style={{ display: 'block', margin: '-6px auto 0', overflow: 'visible' }}>
                <path d="M 10 18 C 90 6 200 26 350 10" fill="none" stroke={p.pop} strokeWidth={8} strokeLinecap="round" strokeDasharray={400} strokeDashoffset={400 * (1 - prog(frame, BURST + T.beats(2) + 8, 20, ease.inOut))} />
              </svg>
            </div>
          </div>
        )}

        {/* CTA lands a bar after the burst */}
        {reveal && (
          <div style={{ position: 'absolute', top: BELT_Y + 170, width: W, display: 'flex', justifyContent: 'center' }}>
            <div
              style={{
                padding: '26px 52px',
                borderRadius: 999,
                background: dark ? p.accent : p.ink,
                color: dark ? '#14140F' : p.background,
                border: `6px solid ${p.ink}`,
                boxShadow: `10px 10px 0 ${p.accent}`,
                fontWeight: 800,
                fontSize: 52,
                whiteSpace: 'pre',
                scale: String(prog(frame, BURST + T.beats(3), 26, ease.backOut) * (1 - out * 0.2)),
                opacity: clamp(prog(frame, BURST + T.beats(3), 10)) * (1 - out),
              }}
            >
              {p.cta}
            </div>
          </div>
        )}
      </AbsoluteFill>

      {/* warm bloom on the burst */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${((BELT_Y - 200) / H) * 100}%, ${hexA(p.surface, keys(frame, [BURST - 1, BURST + 2, BURST + 26], [0, 1, 0], [ease.out, ease.outSoft]))} 0%, transparent 50%)`, pointerEvents: 'none' }} />
      <FilmOverlay grain={0.05} vignette={dark ? 0.4 : 0.12} frame={frame} />
    </AbsoluteFill>
  );
}
