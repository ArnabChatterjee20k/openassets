import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS, type FontKey } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, FilmOverlay, Glint, Streaks, SweepReveal, WordsIn, clamp, displayFace, ease, gradientText, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Premiere Countdown',
  category: 'countdown',
  description:
    'A film-leader countdown reimagined in bioluminescence: a glowing ring sweeps 5-4-3-2-1 on the beat, then bursts into bubbles as your episode title, poster and "watch now" CTA land. Square, for feeds and stories.',
  tags: ['countdown', 'premiere', 'episode', 'film leader', 'youtube'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  label: text('Label').default('World premiere'),
  date: text('Date & time').default('Fri 19 Dec · 18:00 GMT'),
  title: text('Title').default('Tidepool Tales'),
  episode: text('Episode line').default('Episode 1 · Ottie & the Lighthouse'),
  cta: text('Call to action').default('Watch on YouTube  →'),
  footer: text('Footer').default('Made with Inkfish'),
  poster: image('Poster / thumbnail (optional)').default(''),
  font: font('Title font').default('dmserif'),
  background: color().default('#021B26'),
  accent: color('Glow').default('#2EF2C4'),
  accent2: color('Current').default('#1B7FA6'),
  pop: color('Pop').default('#FF7A59'),
  textColor: color('Text').default('#E6FFFA'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'ink-gold': { background: '#0D0D0F', accent: '#C9A45C', accent2: '#6E6A62', pop: '#E8D9B5', textColor: '#F3EDE2', font: 'bodoni', label: 'Festival screening', title: 'The Long Tide', episode: 'Short film · 7 minutes', cta: 'Get tickets  →' },
  'desert-dusk': { background: '#2B1B2E', accent: '#FF8E5E', accent2: '#E5487A', pop: '#FFD27F', textColor: '#FFE9D6', label: 'Season 2 drops', title: 'Sandcastle Club', episode: 'Ep. 1 · The Big Dig', cta: 'Watch now  →' },
  'ultraviolet': { background: '#12001F', accent: '#B026FF', accent2: '#FF2E88', pop: '#FFD600', textColor: '#FBEFFF', font: 'instrument', label: 'Live in', date: 'Sat 20 Dec · 20:00 CET', title: 'Neon Reef', episode: 'Music video · premiere' },
};

type P = z.infer<typeof schema>;

const DIGIT0 = T.beats(2); // 60: first digit
const STEP = T.beats(2); // a digit every two beats
const HIT = T.bars(3); // 360: bar 4 downbeat
const TITLE = HIT + 6;

function Leader({ p, frame, cx, cy }: { p: P; frame: number; cx: number; cy: number }) {
  const draw = prog(frame, 6, 50, ease.inOutSoft);
  const idx = Math.floor((frame - DIGIT0) / STEP); // 0..4
  const local = frame - DIGIT0 - idx * STEP;
  const sweep = frame < DIGIT0 ? 0 : frame >= HIT ? 1 : local / STEP;
  const exit = prog(frame, HIT - 4, 26, ease.in);
  const R = 300;
  const C = 2 * Math.PI * R;
  const a = sweep * 360;
  const n = 5 - idx;
  const digitIn = prog(frame, DIGIT0 + idx * STEP, 12, ease.out);
  const digitOut = prog(frame, DIGIT0 + idx * STEP + STEP - 10, 10, ease.in);
  const ring = prog(frame, DIGIT0 + idx * STEP, 40, ease.out);
  const showDigit = frame >= DIGIT0 - 2 && frame < HIT;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - exit, scale: String(1 + exit * 0.25), filter: exit > 0 ? `blur(${exit * 12}px)` : undefined }}>
      {/* sweep wedge */}
      <div
        style={{
          position: 'absolute',
          left: cx - R,
          top: cy - R,
          width: R * 2,
          height: R * 2,
          borderRadius: '50%',
          background: `conic-gradient(from 0deg, ${hexA(p.accent, 0.04)} 0deg, ${hexA(p.accent, 0.26)} ${a}deg, transparent ${a}deg)`,
        }}
      />
      <svg style={{ position: 'absolute', inset: 0 }} width={1080} height={1080}>
        <defs>
          <filter id="pc-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {/* crosshair */}
        <g stroke={hexA(p.textColor, 0.22)} strokeWidth={2} opacity={draw}>
          <line x1={cx - R - 60} y1={cy} x2={cx + R + 60} y2={cy} />
          <line x1={cx} y1={cy - R - 60} x2={cx} y2={cy + R + 60} />
        </g>
        {/* rings, drawn on */}
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={p.accent} strokeWidth={5} strokeDasharray={C} strokeDashoffset={C * (1 - draw)} transform={`rotate(-90 ${cx} ${cy})`} filter="url(#pc-glow)" />
        <circle cx={cx} cy={cy} r={R - 44} fill="none" stroke={hexA(p.textColor, 0.3)} strokeWidth={2} strokeDasharray={`${(C * 0.86) / 72} ${(C * 0.86) / 72}`} opacity={draw} />
        {/* ticks round the outside, one per 6° */}
        {Array.from({ length: 60 }, (_, i) => {
          const t = (i / 60) * Math.PI * 2 - Math.PI / 2;
          const big = i % 12 === 0;
          const lit = i / 60 <= sweep;
          return (
            <line
              key={i}
              x1={cx + Math.cos(t) * (R + 14)}
              y1={cy + Math.sin(t) * (R + 14)}
              x2={cx + Math.cos(t) * (R + (big ? 40 : 26))}
              y2={cy + Math.sin(t) * (R + (big ? 40 : 26))}
              stroke={lit ? p.accent : hexA(p.textColor, 0.25)}
              strokeWidth={big ? 4 : 2}
              opacity={draw}
            />
          );
        })}
        {/* sweep hand */}
        {frame >= DIGIT0 && frame < HIT && (
          <line x1={cx} y1={cy} x2={cx + Math.cos((a * Math.PI) / 180 - Math.PI / 2) * R} y2={cy + Math.sin((a * Math.PI) / 180 - Math.PI / 2) * R} stroke={p.accent} strokeWidth={4} filter="url(#pc-glow)" />
        )}
        {/* the per-digit pulse, starting outside the digit */}
        {showDigit && <circle cx={cx} cy={cy} r={R + 10 + ring * 160} fill="none" stroke={p.accent} strokeWidth={mix(6, 0.5, ring)} opacity={(1 - ring) * 0.6} />}
      </svg>
      {showDigit && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            ...displayFace(p.font as FontKey, { italic: false }),
            fontSize: 380,
            lineHeight: 1,
            letterSpacing: '-0.04em',
            paddingTop: 70,
          }}
        >
          <span
            style={{
              ...gradientText(`linear-gradient(165deg, #ffffff 0%, ${p.textColor} 45%, ${p.accent} 110%)`, 420),
              paddingBottom: 0,
              scale: String(mix(1.3, 1, digitIn) * mix(1, 0.88, digitOut)),
              opacity: digitIn * (1 - digitOut),
              filter: `blur(${mix(16, 0, digitIn) + digitOut * 12}px) drop-shadow(0 0 40px ${hexA(p.accent, 0.4)})`,
              display: 'inline-block',
            }}
          >
            {n}
          </span>
        </div>
      )}
    </div>
  );
}

/** Glowing bubbles: a burst at the hit that arcs out, slows, then floats up. Plus a steady ambient rise. */
function Bubbles({ p, frame, cx, cy }: { p: P; frame: number; cx: number; cy: number }) {
  const out = [];
  // ambient
  for (let i = 0; i < 26; i++) {
    const sp = 0.6 + rand(i * 3.3) * 1.4;
    const y = 1100 - ((frame * sp + rand(i * 7.1) * 1200) % 1200);
    const x = rand(i * 1.7) * 1080 + Math.sin(frame / 30 + i) * 10;
    const r = 3 + rand(i * 9.2) * 9;
    out.push(<circle key={`a${i}`} cx={x} cy={y} r={r} fill={hexA(p.accent, 0.05)} stroke={hexA(p.textColor, 0.35)} strokeWidth={1.4} />);
  }
  // burst
  if (frame >= HIT) {
    const t = (frame - HIT) / FPS;
    for (let i = 0; i < 46; i++) {
      const ang = rand(i * 5.1 + 2) * Math.PI * 2;
      const v = 500 + rand(i * 2.9) * 900;
      const k = 3.2;
      const travel = (v * (1 - Math.exp(-k * t))) / k;
      const rise = 36 * t * t + 24 * t;
      const x = cx + Math.cos(ang) * travel + Math.sin(t * 3 + i) * 8;
      const y = cy + Math.sin(ang) * travel * 0.85 - rise;
      const r = (6 + rand(i * 4.4) * 20) * Math.min(1, t * 6);
      // fade early near the header so the date stays readable
      const fade = (1 - clamp((t - 1.6) / 1.0)) * clamp((y - 220) / 80);
      out.push(
        <g key={`b${i}`} opacity={fade}>
          <circle cx={x} cy={y} r={r} fill={hexA(p.accent, 0.12)} stroke={i % 7 === 0 ? p.pop : p.accent} strokeWidth={2} />
          <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.22} fill="#ffffff" opacity={0.7} />
        </g>,
      );
    }
  }
  return (
    <svg style={{ position: 'absolute', inset: 0, filter: `drop-shadow(0 0 6px ${hexA(p.accent, 0.6)})` }} width={1080} height={1080}>
      {out}
    </svg>
  );
}

export default function PremiereCountdown(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const end = video.durationInFrames;
  const cx = W / 2;
  const cy = H / 2 + 40;
  const dark = (() => {
    const n = parseInt(p.background.slice(1), 16);
    return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
  })();

  const build = prog(frame, 0, HIT, ease.inSoft);
  const flash = keys(frame, [HIT - 2, HIT + 2, HIT + 30], [0, 1, 0], [ease.out, ease.outSoft]);
  const shock = prog(frame, HIT, 60, ease.out);
  const shake = frame >= HIT && frame < HIT + 16 ? Math.sin(frame * 2.1) * (1 - (frame - HIT) / 16) * 9 : 0;
  const push = mix(1, 1.05, prog(frame, HIT, end - HIT, ease.inOutSoft));
  const outro = prog(frame, end - 30, 30, ease.in);

  const hasPoster = !!p.poster;
  const titleSize = p.title.length > 14 ? 112 : 140;
  const titleTop = hasPoster ? 640 : 420;
  const titleStyle = {
    position: 'absolute' as const,
    left: 60,
    width: W - 120,
    top: titleTop,
    textAlign: 'center' as const,
    ...displayFace(p.font as FontKey, { italic: false }),
    fontSize: titleSize,
    lineHeight: 1,
    letterSpacing: '-0.03em',
    whiteSpace: 'nowrap' as const,
  };
  const headerIn = prog(frame, 4, 30, ease.out);

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: 0.05, size: 40, y: -frame * 0.15, color: dark ? '230,255,250' : '20,20,40' }}
        lift={hexA(p.accent, 0.05)}
        glows={[
          { x: cx, y: cy, size: mix(700, 1300, build), color: hexA(p.accent, 0.3), opacity: keys(frame, [0, HIT, HIT + 40, end], [0.4, 1, 0.75, 0.6]) },
          { x: 0, y: H, size: 1200, color: hexA(p.accent2, 0.5), opacity: 0.6 + 0.25 * Math.sin(frame / 40) },
          { x: W, y: 0, size: 900, color: hexA(p.accent2, 0.35), opacity: 0.5 },
        ]}
        grain={0}
        vignette={0.55}
      />

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px ${shake * 0.5}px`, opacity: 1 - outro }}>
        <Bubbles p={p} frame={frame} cx={cx} cy={cy} />
        <Streaks frame={frame} start={HIT - T.beats(2)} dur={T.beats(2)} direction="in" count={120} width={W} height={H} cx={cx} cy={cy} seed={7} intensity={0.7} color={p.accent} highlight="#ffffff" />
        <Leader p={p} frame={frame} cx={cx} cy={cy} />

        {/* hit */}
        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          <circle cx={cx} cy={cy} r={340 + shock * 600} fill="none" stroke={p.accent} strokeWidth={mix(10, 1, shock)} opacity={frame >= HIT ? (1 - shock) * 0.8 : 0} />
        </svg>
        <Streaks frame={frame} start={HIT} dur={46} direction="out" count={150} width={W} height={H} cx={cx} cy={cy} seed={13} intensity={1} color={p.accent} highlight="#ffffff" />

        {/* poster */}
        {hasPoster && frame >= HIT && (
          <Img
            src={p.poster}
            style={{
              position: 'absolute',
              left: cx - 300,
              top: 250,
              width: 600,
              height: 338,
              objectFit: 'cover',
              borderRadius: 24,
              border: `2px solid ${hexA(p.accent, 0.6)}`,
              boxShadow: `0 30px 80px rgba(0,0,0,0.5), 0 0 60px ${hexA(p.accent, 0.35)}`,
              opacity: prog(frame, HIT + 4, 20),
              scale: String(mix(0.85, 1, prog(frame, HIT + 4, 40))),
              translate: `0 ${Math.sin(frame / 40) * 5}px`,
            }}
          />
        )}

        {/* title + episode + CTA */}
        {frame >= HIT && (
          <>
            <SweepReveal frame={frame} start={TITLE} dur={34} style={titleStyle}>
              <span style={gradientText(`linear-gradient(165deg, #ffffff 0%, ${p.textColor} 50%, ${p.accent} 130%)`, titleSize)}>{p.title}</span>
            </SweepReveal>
            <Glint frame={frame} start={T.bars(4)} dur={44} style={titleStyle}>
              {p.title}
            </Glint>
          </>
        )}
        <WordsIn
          text={p.episode}
          frame={frame}
          start={HIT + 26}
          stagger={4}
          style={{ position: 'absolute', left: 60, width: W - 120, top: titleTop + titleSize * 1.12, justifyContent: 'center', fontFamily: FONTS.bricolage, fontSize: 46, fontWeight: 500, opacity: 0.88 }}
        />
        <div style={{ position: 'absolute', width: W, top: titleTop + titleSize * 1.12 + 100, display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              fontFamily: FONTS.bricolage,
              fontWeight: 700,
              fontSize: 40,
              padding: '20px 40px',
              borderRadius: 999,
              whiteSpace: 'pre',
              color: dark ? p.background : '#ffffff',
              background: `linear-gradient(180deg, ${p.accent}, ${hexA(p.accent, 0.85)})`,
              boxShadow: `0 0 0 1px ${hexA('#ffffff', 0.25)} inset, 0 18px 50px ${hexA(p.accent, 0.4)}`,
              scale: String(prog(frame, HIT + T.beats(2), 24, ease.backOut)),
              opacity: clamp(prog(frame, HIT + T.beats(2), 10)),
            }}
          >
            {p.cta}
          </div>
        </div>

        {/* header: label + date, held through the countdown */}
        <div style={{ position: 'absolute', top: 92, width: W, textAlign: 'center', opacity: headerIn, translate: `0 ${mix(-24, 0, headerIn)}px` }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 16, fontFamily: FONTS.mono, fontSize: 30, letterSpacing: '0.32em', textTransform: 'uppercase', color: p.accent }}>
            <span style={{ width: 16, height: 16, borderRadius: 8, background: p.pop, boxShadow: `0 0 16px ${p.pop}`, opacity: frame % 60 < 40 ? 1 : 0.3 }} />
            {p.label}
          </div>
          <div style={{ fontFamily: FONTS.bricolage, fontSize: 44, fontWeight: 600, marginTop: 12, opacity: 0.92 }}>{p.date}</div>
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: 84,
            width: W,
            textAlign: 'center',
            fontFamily: FONTS.mono,
            fontSize: 24,
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            opacity: 0.6 * prog(frame, 20, 30),
          }}
        >
          {p.footer}
        </div>
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 52%, ${hexA('#ffffff', flash)} 0%, ${hexA(p.accent, flash * 0.6)} 24%, transparent 62%)`,
          mixBlendMode: 'screen',
        }}
      />
      <FilmOverlay grain={0.06} vignette={0.45} frame={frame} />
    </AbsoluteFill>
  );
}
