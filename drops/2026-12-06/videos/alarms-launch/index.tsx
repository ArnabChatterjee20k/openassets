import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Alarms Launch',
  category: 'launch',
  description:
    'Vertical launch story for Lull 2.0: a bedside LED clock ticks over to the alarm time, the alarm hits with an amber flash and a sunrise flood, then "Now with alarms." sweeps in with three features, a CTA and the wordmark.',
  tags: ['launch', 'story', 'vertical', 'alarm', 'clock', 'app', 'lull'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120 frames. 10 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  eyebrow: text().default('Lull 2.0 · Out now'),
  timeBefore: text('Clock before (H:MM)').default('6:44'),
  timeAfter: text('Alarm time (H:MM)').default('6:45'),
  teaser: text('Caption before the alarm').default('One more minute of quiet.'),
  morning: text('Caption after the alarm').default('Good morning.'),
  lead: text('Headline lead').default('Now with'),
  hero: text('Headline hero word').default('alarms.'),
  feature1: text('Feature 1').default('Sunrise fade-in, 15 min early'),
  feature2: text('Feature 2').default('Gentle wake sounds'),
  feature3: text('Feature 3').default('A snooze you can reach'),
  cta: text('Call to action').default('Free on Google Play'),
  brand: text('Wordmark').default('Lull'),
  url: text('URL').default('getlull.app'),
  font: font('Display font').default('instrument'),
  background: color().default('#2A0A10'),
  surface: color('Phone / panels').default('#3F1019'),
  textColor: color('Text').default('#FFE8E0'),
  accent: color('LED / accent').default('#E3173E'),
  sunrise: color('Sunrise').default('#F5C6AA'),
  pop: color('Alarm amber').default('#F7B32B'),
  screenshot: image('App screenshot (optional, landscape)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  dusk: { background: '#2B1B2E', surface: '#45293F', textColor: '#FFE9D6', accent: '#FF8E5E', sunrise: '#E5487A', pop: '#FFD27F' },
  'ink-gold': { background: '#0D0D0F', surface: '#1C1C20', textColor: '#F3EDE2', accent: '#C9A45C', sunrise: '#6E6A62', pop: '#E8D9B5', font: 'bodoni', eyebrow: 'Lull 2.0 · Now available' },
  'deep-sea': { background: '#021B26', surface: '#06303F', textColor: '#E6FFFA', accent: '#2EF2C4', sunrise: '#1B7FA6', pop: '#FF7A59', timeBefore: '6:59', timeAfter: '7:00' },
};

type P = z.infer<typeof schema>;

// ---- seven-segment LED digits (one digit = 60 × 104 units) ----
const DIG: Record<string, string> = { '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg' };
const ST = 12;
function seg(k: string) {
  const [x0, x1, ym, y1] = [0, 60, 52, 104];
  const h = (y: number) => `${x0 + ST * 0.75},${y} ${x0 + ST * 1.25},${y - ST / 2} ${x1 - ST * 1.25},${y - ST / 2} ${x1 - ST * 0.75},${y} ${x1 - ST * 1.25},${y + ST / 2} ${x0 + ST * 1.25},${y + ST / 2}`;
  const v = (x: number, ya: number, yb: number) => `${x},${ya + ST * 0.75} ${x + ST / 2},${ya + ST * 1.25} ${x + ST / 2},${yb - ST * 1.25} ${x},${yb - ST * 0.75} ${x - ST / 2},${yb - ST * 1.25} ${x - ST / 2},${ya + ST * 1.25}`;
  return { a: h(ST / 2), g: h(ym), d: h(y1 - ST / 2), f: v(x0 + ST / 2, 0, ym), e: v(x0 + ST / 2, ym, y1), b: v(x1 - ST / 2, 0, ym), c: v(x1 - ST / 2, ym, y1) }[k]!;
}
const chars = (t: string) => {
  const m = t.trim().match(/^(\d{1,2}):(\d{2})$/);
  return m ? [...m[1].split(''), ':', ...m[2].split('')] : ['6', ':', '4', '5'];
};

function LedClock({ time, c, height, colon, glow }: { time: string; c: string; height: number; colon: number; glow: number }) {
  let x = 0;
  const items = chars(time).map((ch) => {
    const at = x;
    x += ch === ':' ? 34 : 76;
    return { ch, at };
  });
  return (
    <svg viewBox={`-6 -4 ${x - 4} 112`} height={height} style={{ display: 'block', overflow: 'visible', filter: `drop-shadow(0 0 ${height * 0.025 * glow}px ${hexA(c, 0.9)}) drop-shadow(0 0 ${height * 0.08 * glow}px ${hexA(c, 0.4)})` }}>
      <g transform="skewX(-7) translate(8 0)">
        {items.map(({ ch, at }, i) =>
          ch === ':' ? (
            <g key={i} fill={c} opacity={colon}>
              <circle cx={at + 9} cy={32} r={6.5} />
              <circle cx={at + 9} cy={72} r={6.5} />
            </g>
          ) : (
            <g key={i} transform={`translate(${at} 0)`}>
              {'abcdefg'.split('').map((k) => (
                <polygon key={k} points={seg(k)} fill={c} opacity={DIG[ch]?.includes(k) ? 1 : 0.07} />
              ))}
            </g>
          ),
        )}
      </g>
    </svg>
  );
}

// Timeline
const HIT = T.bars(1); // bar 2 downbeat: the alarm goes off
const MOVE = T.bars(1) + T.beats(3); // phone rises to make room
const TITLE = T.bars(2); // bar 3
const FEAT = TITLE + T.beats(1);
const CTA = T.bars(3); // bar 4
const END = video.durationInFrames;

export default function AlarmsLaunch(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const cx = W / 2;

  const build = prog(frame, 0, HIT, ease.inSoft);
  const flash = keys(frame, [HIT - 2, HIT + 3, HIT + 34], [0, 1, 0], [ease.out, ease.outSoft]);
  const shakeAmt = Math.max(0, 1 - (frame - HIT) / 36) * (frame >= HIT ? 1 : 0);
  const shake = { x: (rand(Math.floor(frame / 2) * 3.1) - 0.5) * 26 * shakeAmt, y: (rand(Math.floor(frame / 2) * 7.7) - 0.5) * 18 * shakeAmt };
  const sun = prog(frame, HIT, 90, ease.out);
  const move = prog(frame, MOVE, 40, ease.inOutSoft);
  const push = mix(1, 1.04, prog(frame, 0, END, ease.inOutSoft));
  const outro = prog(frame, END - 36, 36, ease.inOut);
  const colonOn = Math.floor(frame / 30) % 2 === 0 ? 1 : 0.15;
  const ringing = frame >= HIT && frame < HIT + T.bars(1) + 20;
  const ring = ringing ? Math.abs(Math.sin((frame - HIT) * 0.9)) * Math.max(0, 1 - (frame - HIT) / 140) : 0;

  // Phone geometry: centred low in bar 1–2, rises and shrinks before the title.
  const enter = prog(frame, 0, 50, ease.out);
  const phoneW = mix(920, 760, move) * mix(0.9, 1, enter) * mix(1, 1.03, build);
  const phoneH = phoneW * 0.5;
  const phoneCY = mix(880, 520, move);
  const phoneX = cx - phoneW / 2 + shake.x + Math.sin(frame * 1.7) * 6 * ring;
  const phoneY = phoneCY - phoneH / 2 + shake.y;
  const time = frame < HIT ? p.timeBefore : p.timeAfter;
  const shotIn = p.screenshot ? prog(frame, TITLE + T.beats(2), 30) : 0;

  const HERO = p.hero.length > 9 ? 210 : 280;
  const titleTop = 860;
  const heroBlock = {
    position: 'absolute' as const,
    left: 0,
    width: W,
    top: titleTop + 120,
    textAlign: 'center' as const,
    ...displayFace(p.font, { italic: true, weight: 400 }),
    fontSize: HERO,
    lineHeight: 1,
    letterSpacing: '-0.025em',
    whiteSpace: 'nowrap' as const,
    paddingBottom: HERO * 0.12,
  };
  const feats = [p.feature1, p.feature2, p.feature3];

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.familjen }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: 0.04 + build * 0.03, size: 44, y: -frame * 0.15, color: '255,232,224' }}
        lift={hexA(p.sunrise, 0.05)}
        glows={[
          { x: cx, y: phoneCY, size: mix(900, 1500, build), color: hexA(p.accent, 0.4), opacity: keys(frame, [0, HIT, HIT + 40, END], [0.35, 0.9, 0.6, 0.55]) },
          { x: cx - 380, y: 300, size: 1000, color: hexA(p.accent, 0.25), opacity: 0.4 + 0.2 * Math.sin(frame / 40) },
        ]}
        grain={0}
        vignette={0.5}
      />

      {/* Sunrise flood from below after the alarm hits */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse 120% 60% at 50% ${mix(130, 100, sun)}%, ${hexA(p.sunrise, 0.75)} 0%, ${hexA(p.accent, 0.35)} 38%, transparent 70%)`,
          opacity: sun * 0.75 * (0.92 + 0.08 * Math.sin(frame / 45)),
          mixBlendMode: 'screen',
        }}
      />

      <AbsoluteFill style={{ scale: String(push), opacity: 1 - outro }}>
        <Dust frame={frame} width={W} height={H} count={60} color={frame < HIT ? p.accent : p.sunrise} seed={9} speed={mix(0.5, 1.2, build)} opacity={0.4} />
        <Streaks frame={frame} start={HIT - T.beats(2)} dur={T.beats(2)} direction="in" count={110} width={W} height={H} cx={cx} cy={phoneCY} seed={2} intensity={0.6} color={p.accent} highlight={p.pop} />
        <Streaks frame={frame} start={HIT} dur={50} direction="out" count={170} width={W} height={H} cx={cx} cy={phoneCY} seed={12} intensity={1.1} color={p.pop} highlight="#ffffff" />

        {/* Eyebrow */}
        <div
          style={{
            position: 'absolute',
            top: 170,
            width: W,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 18,
            fontFamily: FONTS.spacemono,
            fontSize: 34,
            letterSpacing: '0.32em',
            textTransform: 'uppercase',
            color: p.textColor,
            opacity: prog(frame, 10, 30),
            translate: `0 ${mix(16, 0, prog(frame, 10, 30))}px`,
          }}
        >
          <span style={{ display: 'inline-flex', flexDirection: 'column', gap: 8 }}>
            {[0, 1].map((i) => (
              <i key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: p.accent, opacity: colonOn, boxShadow: `0 0 12px ${p.accent}` }} />
            ))}
          </span>
          {p.eyebrow}
        </div>

        {/* Ring waves from the phone on the hit */}
        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          {[0, 1, 2].map((i) => {
            const t = prog(frame, HIT + i * 10, 70, ease.out);
            const on = frame >= HIT + i * 10;
            return (
              <rect
                key={i}
                x={cx - phoneW / 2 - t * 260}
                y={phoneCY - phoneH / 2 - t * 260}
                width={phoneW + t * 520}
                height={phoneH + t * 520}
                rx={phoneH * 0.14 + t * 200}
                fill="none"
                stroke={i === 1 ? p.pop : p.accent}
                strokeWidth={mix(8, 1, t)}
                opacity={on ? (1 - t) * 0.8 : 0}
              />
            );
          })}
        </svg>

        {/* The phone on its dock */}
        <div style={{ position: 'absolute', left: phoneX + phoneW * 0.08, top: phoneY + phoneH * 0.86, width: phoneW * 0.84, height: phoneH * 0.2, borderRadius: phoneH * 0.1, background: `linear-gradient(180deg, ${p.surface}, ${hexA('#000000', 0.6)})`, boxShadow: `0 30px 60px rgba(0,0,0,0.5)` }} />
        <div
          style={{
            position: 'absolute',
            left: phoneX,
            top: phoneY,
            width: phoneW,
            height: phoneH,
            borderRadius: phoneH * 0.12,
            background: `linear-gradient(160deg, #ffffff 0%, ${p.textColor} 40%, ${hexA(p.textColor, 0.8)} 100%)`,
            boxShadow: `0 40px 90px rgba(0,0,0,0.55), 0 0 ${80 + ring * 80}px ${hexA(frame >= HIT ? p.pop : p.accent, 0.25 + ring * 0.3)}`,
            rotate: `${Math.sin(frame * 2.3) * 1.4 * ring}deg`,
            opacity: clamp(enter * 1.3),
            filter: enter < 1 ? `blur(${(1 - enter) * 14}px)` : undefined,
          }}
        >
          <div style={{ position: 'absolute', inset: phoneH * 0.065, borderRadius: phoneH * 0.08, overflow: 'hidden', background: `radial-gradient(ellipse 70% 70% at 45% 45%, ${hexA(p.accent, 0.14)} 0%, transparent 80%), #0E0306` }}>
            <div style={{ position: 'absolute', left: '10%', top: '16%', opacity: 1 - shotIn, scale: String(1 + flash * 0.04) }}>
              <LedClock time={time} c={p.accent} height={phoneH * 0.5} colon={frame >= HIT && frame < HIT + 60 ? 1 : colonOn} glow={1 + flash * 1.5 + ring * 0.5} />
            </div>
            {/* alarm dot + label */}
            <div style={{ position: 'absolute', right: '7%', top: '15%', display: 'flex', alignItems: 'center', gap: 12, opacity: 1 - shotIn }}>
              <span style={{ fontFamily: FONTS.spacemono, fontSize: phoneH * 0.055, letterSpacing: '0.14em', color: p.pop, opacity: frame >= HIT ? 1 : 0.6 }}>{p.timeAfter}</span>
              <span style={{ width: phoneH * 0.06, height: phoneH * 0.06, borderRadius: '50%', background: p.pop, boxShadow: `0 0 ${phoneH * (0.05 + ring * 0.12)}px ${p.pop}` }} />
            </div>
            <div style={{ position: 'absolute', left: '10%', bottom: '10%', fontFamily: FONTS.spacemono, fontSize: phoneH * 0.055, letterSpacing: '0.18em', color: p.accent, opacity: 0.55 * (1 - shotIn) }}>
              {frame >= HIT ? 'GOOD MORNING · 4°C · CLEAR' : 'ALARM IN 1 MIN · CHARGING 82%'}
            </div>
            {p.screenshot && <Img src={p.screenshot} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: shotIn }} />}
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.03) 32%, transparent 33%)' }} />
          </div>
        </div>

        {/* Story captions under the phone: before the alarm, then right after it */}
        {frame < MOVE + 10 && (
          <>
            <WordsIn
              text={p.teaser}
              frame={frame}
              start={30}
              stagger={5}
              style={{ position: 'absolute', top: phoneCY + phoneH / 2 + 150, left: 90, right: 90, justifyContent: 'center', ...displayFace(p.font, { italic: true, weight: 400 }), fontSize: 92, letterSpacing: '-0.015em', opacity: 1 - prog(frame, HIT - 12, 12, ease.in) }}
            />
            <WordsIn
              text={p.morning}
              frame={frame}
              start={HIT + 14}
              stagger={6}
              style={{ position: 'absolute', top: phoneCY + phoneH / 2 + 150, left: 90, right: 90, justifyContent: 'center', ...displayFace(p.font, { italic: true, weight: 400 }), fontSize: 120, letterSpacing: '-0.015em', color: p.pop, opacity: 1 - prog(frame, MOVE - 10, 18, ease.in) }}
            />
          </>
        )}

        {/* Headline */}
        <div
          style={{
            position: 'absolute',
            top: titleTop,
            width: W,
            textAlign: 'center',
            ...displayFace(p.font, { italic: false, weight: 400 }),
            fontSize: 120,
            lineHeight: 1,
            letterSpacing: '-0.02em',
            opacity: prog(frame, TITLE - 6, 26),
            translate: `0 ${mix(30, 0, prog(frame, TITLE - 6, 30))}px`,
            filter: frame < TITLE + 20 ? `blur(${(1 - prog(frame, TITLE - 6, 26)) * 10}px)` : undefined,
          }}
        >
          {p.lead}
        </div>
        {frame >= TITLE && (
          <>
            <SweepReveal frame={frame} start={TITLE + 4} dur={36} style={{ ...heroBlock, color: p.accent }}>
              {p.hero}
            </SweepReveal>
            <Glint frame={frame} start={CTA + T.beats(1)} dur={50} style={heroBlock}>
              {p.hero}
            </Glint>
          </>
        )}

        {/* Features on beats */}
        <div style={{ position: 'absolute', top: titleTop + 120 + HERO + 6, left: 150, right: 150, display: 'flex', flexDirection: 'column', gap: 18 }}>
          {feats.map((f, i) => {
            const t = prog(frame, FEAT + i * T.beat, 26);
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'baseline', gap: 28, opacity: t, translate: `${mix(-30, 0, t)}px 0`, filter: t < 1 ? `blur(${(1 - t) * 8}px)` : undefined, borderBottom: `1px solid ${hexA(p.textColor, 0.14)}`, paddingBottom: 16 }}>
                <span style={{ fontFamily: FONTS.spacemono, fontSize: 30, color: p.accent, letterSpacing: '0.1em' }}>0{i + 1}</span>
                <span style={{ fontSize: 48, fontWeight: 500, letterSpacing: '-0.01em' }}>{f}</span>
              </div>
            );
          })}
        </div>

        {/* CTA on bar 4 */}
        <div style={{ position: 'absolute', top: 1625, width: W, display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              fontSize: 44,
              fontWeight: 700,
              padding: '26px 54px',
              borderRadius: 999,
              color: p.textColor,
              background: `linear-gradient(180deg, ${p.accent}, ${hexA(p.accent, 0.82)})`,
              boxShadow: `0 0 0 1px ${hexA('#ffffff', 0.2)} inset, 0 20px 60px ${hexA(p.accent, 0.45)}`,
              scale: String(prog(frame, CTA, 26, ease.backOut)),
              opacity: clamp(prog(frame, CTA, 10)),
              whiteSpace: 'nowrap',
            }}
          >
            {p.cta} →
          </div>
        </div>

        {/* Wordmark + URL */}
        <div style={{ position: 'absolute', top: 1760, width: W, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 22, opacity: prog(frame, CTA + T.beats(2), 30), translate: `0 ${mix(16, 0, prog(frame, CTA + T.beats(2), 30))}px` }}>
          <span style={{ ...displayFace(p.font, { italic: true, weight: 400 }), fontSize: 64, letterSpacing: '-0.02em' }}>{p.brand}</span>
          <span style={{ fontFamily: FONTS.spacemono, fontSize: 30, letterSpacing: '0.16em', opacity: 0.75 }}>{p.url}</span>
        </div>
      </AbsoluteFill>

      {/* Amber flash on the hit, screen-blended */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${(phoneCY / H) * 100}%, ${hexA('#ffffff', flash * 0.9)} 0%, ${hexA(p.pop, flash * 0.7)} 25%, transparent 65%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.06} vignette={0.45} frame={frame} />
    </AbsoluteFill>
  );
}
