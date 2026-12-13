import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Recap Show Intro',
  category: 'intro',
  description:
    'Magazine-cover intro for a year-end recap show or podcast: a record slides from its sleeve while the years flip by, the masthead slams in on the downbeat, then issue, episode title and host.',
  tags: ['intro', 'podcast', 'music', 'year in review', 'show opener', 'youtube'],
};

// 60 fps, 120 BPM: beat = 30 frames, bar = 120. Four bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  masthead: text('Masthead').default('Backspin'),
  issue: text('Issue chip').default('Issue 12 · Year-end 2026'),
  title: text('Episode title').default('The 2026 Replay Show'),
  subtitle: text('Subtitle').default('Ten years of your most-played songs, counted down.'),
  host: text('Host line').default('Hosted by Inés Duarte · Ep. 48'),
  yearFrom: num(1990, 2029, 1, 'Ticker starts at').default(2016),
  yearTo: num(1991, 2030, 1, 'Ticker ends at').default(2026),
  cover: image('Cover photo for the sleeve (optional)').default(''),
  font: font('Display font').default('dmserif'),
  background: color().default('#F1E4D3'),
  surface: color('Paper / sun').default('#E5CDB2'),
  ink: color('Text').default('#3B1F14'),
  accent: color('Accent').default('#C8553D'),
  accent2: color('Sleeve').default('#4F6D58'),
  pop: color('Label / highlight').default('#F2A541'),
  vinyl: color('Record').default('#2A1710'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'ink-gold': { background: '#0D0D0F', surface: '#1C1C20', ink: '#F3EDE2', accent: '#C9A45C', accent2: '#6E6A62', pop: '#E8D9B5', vinyl: '#050506', font: 'bodoni' },
  'mid-century': { background: '#F4E9D8', surface: '#E6D3B3', ink: '#2E2A24', accent: '#D96C3D', accent2: '#2C7873', pop: '#E9B44C', font: 'fraunces' },
  podcast: { masthead: 'Side B', issue: 'Season 3 · Episode 1', title: 'Songs That Built 2026', subtitle: 'Producers on the records you replayed most.', host: 'With Kofi Mensah & Lu Han' },
  dusk: { background: '#2B1B2E', surface: '#45293F', ink: '#FFE9D6', accent: '#FF8E5E', accent2: '#E5487A', pop: '#FFD27F', vinyl: '#120A14' },
};

type P = z.infer<typeof schema>;

const W = video.width;
const H = video.height;
const HIT = T.bars(1); // masthead downbeat
const B2 = T.bars(2); // title
const B3 = T.bars(3); // glint + exit
const PAPER = '#FFF3E4';
const S = 470; // sleeve size
const SX = 190; // sleeve left
const SY = 470; // sleeve top
const R = 220; // record radius

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
};

function Record({ rot, p }: { rot: number; p: P }) {
  const rings = 6;
  return (
    <svg width={R * 2} height={R * 2} viewBox={`${-R} ${-R} ${R * 2} ${R * 2}`} style={{ display: 'block' }}>
      <circle r={R} fill={p.vinyl} />
      {Array.from({ length: 22 }, (_, i) => (
        <circle key={i} r={R * (0.36 + i * 0.027)} fill="none" stroke={PAPER} strokeOpacity={0.06} strokeWidth={1.2} />
      ))}
      {Array.from({ length: rings }, (_, i) => (
        <circle
          key={i}
          r={R * (0.42 + (i / (rings - 1)) * 0.48)}
          fill="none"
          stroke={i === rings - 1 ? p.accent : p.accent2}
          strokeWidth={i === rings - 1 ? R * 0.045 : R * 0.013}
          strokeOpacity={i === rings - 1 ? 1 : 0.5 + (i / rings) * 0.5}
        />
      ))}
      <path d={`M0 0 L${-R * 0.85} ${-R * 0.5} A${R} ${R} 0 0 1 ${-R * 0.4} ${-R * 0.92} Z`} fill={PAPER} opacity={0.09} />
      <g transform={`rotate(${rot})`}>
        <circle r={R * 0.3} fill={p.pop} />
        <path d={`M0 0 L${R * 0.3} 0 A${R * 0.3} ${R * 0.3} 0 0 1 0 ${R * 0.3} Z`} fill={p.accent} />
        <circle r={R * 0.03} fill={p.vinyl} />
      </g>
    </svg>
  );
}

function Sleeve({ p, year }: { p: P; year: number }) {
  return (
    <div style={{ width: S, height: S, position: 'relative', overflow: 'hidden', background: p.accent2, boxShadow: `14px 16px 0 ${hexA(p.ink, 0.85)}, 0 30px 60px ${hexA('#000000', 0.2)}` }}>
      {p.cover ? (
        <>
          <Img src={p.cover} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1) contrast(1.1)' }} />
          {/* duotone: multiply the sleeve colour over the greyscale photo */}
          <div style={{ position: 'absolute', inset: 0, background: p.accent2, mixBlendMode: 'multiply' }} />
          <div style={{ position: 'absolute', inset: 0, background: p.pop, mixBlendMode: 'screen', opacity: 0.25 }} />
        </>
      ) : (
        <>
          <div style={{ position: 'absolute', right: -S * 0.2, bottom: -S * 0.2, width: S * 0.75, height: S * 0.75, borderRadius: '50%', background: p.accent }} />
          <div style={{ position: 'absolute', left: S * 0.05, bottom: -S * 0.12, ...displayFace('dmserif', { italic: true }), fontSize: S * 0.7, lineHeight: 1, letterSpacing: '-0.05em', color: PAPER }}>
            ’{String(year).slice(2)}
          </div>
        </>
      )}
      <div style={{ position: 'absolute', left: 0, right: 0, top: S * 0.07, height: S * 0.035, background: p.accent }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: S * 0.125, height: S * 0.012, background: p.pop }} />
      <div style={{ position: 'absolute', left: S * 0.07, top: S * 0.19, fontFamily: FONTS.mono, fontWeight: 700, fontSize: 22, letterSpacing: '0.26em', color: PAPER, lineHeight: 1.5 }}>
        REPLAY
        <br />
        <span style={{ opacity: 0.75 }}>
          {p.yearFrom}–{p.yearTo}
        </span>
      </div>
      <div style={{ position: 'absolute', inset: 0, boxShadow: `inset 0 0 40px ${hexA('#000000', 0.2)}` }} />
    </div>
  );
}

export default function RecapShowIntro(p: P) {
  const frame = useCurrentFrame();
  const end = video.durationInFrames;
  const dark = isDark(p.background);
  const from = Math.min(p.yearFrom, p.yearTo - 1);
  const span = p.yearTo - from;

  // Bar 1: camera starts close on the record and pulls back on the downbeat.
  const pull = prog(frame, HIT - 6, 40, ease.out);
  const cam = mix(1.32, 1, pull) * mix(1, 1.035, prog(frame, HIT, end - HIT, ease.inOutSoft));
  const shake = frame >= HIT && frame < HIT + 14 ? Math.sin(frame * 3.1) * (1 - (frame - HIT) / 14) * 6 : 0;
  const flash = keys(frame, [HIT - 2, HIT + 3, HIT + 30], [0, 1, 0], [ease.out, ease.outSoft]);
  const shock = prog(frame, HIT, 50, ease.out);
  const outro = prog(frame, end - 30, 30, ease.in);

  const sleeveIn = prog(frame, 0, 34, ease.out);
  const slide = prog(frame, 14, 56, ease.inOutSoft); // record slides out of the sleeve
  const recX = SX + S / 2 + mix(0, S * 0.8, slide);
  const recY = SY + S / 2;
  const rot = frame * mix(0.6, 3.2, prog(frame, 30, 60, ease.inOut));

  // Year ticker: flips from `from` to `yearTo` across bar 1, landing on the downbeat.
  const tick = clamp((frame - 12) / (HIT - 18));
  const year = from + Math.min(span, Math.floor(ease.inOutSoft(tick) * span + 0.0001));
  const tickerOut = prog(frame, B2 - 14, 18, ease.in);
  const flip = ((frame - 12) % 8) / 8;

  const mastSize = p.masthead.length > 9 ? 230 : 300;
  const mastBlock = {
    position: 'absolute' as const,
    left: 0,
    width: W,
    top: 96,
    textAlign: 'center' as const,
    ...displayFace(p.font),
    fontSize: mastSize,
    lineHeight: 0.9,
    letterSpacing: '-0.045em',
    whiteSpace: 'nowrap' as const,
  };
  const colX = 1120;
  const colW = W - colX - 120;

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink, fontFamily: FONTS.bricolage }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.06 : 0.1, size: 40, y: -frame * 0.15, color: dark ? '255,255,255' : '59,31,20' }}
        lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,250,240,0.7)'}
        glows={[]}
        grain={0}
        vignette={dark ? 0.45 : 0.12}
      >
        <div
          style={{
            position: 'absolute',
            left: recX - 520,
            top: recY - 520 + Math.sin(frame / 45) * 6,
            width: 1040,
            height: 1040,
            borderRadius: '50%',
            background: p.surface,
          }}
        />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 46, background: p.accent }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 46, height: 12, background: p.pop }} />
      </Backdrop>

      <AbsoluteFill
        style={{
          scale: String(cam * (1 + outro * 0.04)),
          transformOrigin: `${recX}px ${recY}px`,
          translate: `${shake}px ${shake * 0.6}px`,
          opacity: 1 - outro,
          filter: outro > 0.01 ? `blur(${outro * 12}px)` : undefined,
        }}
      >
        <Dust frame={frame} width={W} height={H} count={40} color={dark ? p.pop : p.accent2} seed={9} speed={0.8} opacity={dark ? 0.5 : 0.3} maxSize={5} />

        {/* shockwave from the record on the downbeat */}
        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          <circle cx={recX} cy={recY} r={R + 30 + shock * 700} fill="none" stroke={p.accent} strokeWidth={mix(10, 1, shock)} opacity={frame >= HIT ? (1 - shock) * 0.7 : 0} />
        </svg>

        {/* record (behind) and sleeve */}
        <div style={{ position: 'absolute', left: recX - R, top: recY - R, opacity: sleeveIn }}>
          <Record rot={rot} p={p} />
        </div>
        <div style={{ position: 'absolute', left: SX, top: SY, translate: `${mix(-260, 0, sleeveIn)}px 0`, opacity: sleeveIn, rotate: `${mix(-6, 0, sleeveIn)}deg` }}>
          <Sleeve p={p} year={p.yearTo} />
        </div>

        {/* masthead slams in on the downbeat */}
        {frame >= HIT - 2 && (
          <div style={{ translate: `0 ${mix(-60, 0, prog(frame, HIT, 22, ease.out))}px` }}>
            <SweepReveal frame={frame} start={HIT} dur={22} blur={18} scaleFrom={1.12} style={mastBlock}>
              <span style={{ color: p.ink }}>{p.masthead}</span>
            </SweepReveal>
            <Glint frame={frame} start={B3} dur={48} style={mastBlock}>
              {p.masthead}
            </Glint>
          </div>
        )}
        {/* rule under the masthead with the issue chip */}
        <div style={{ position: 'absolute', left: 120, right: 120, top: 96 + mastSize * 0.98, height: 4, background: p.ink, scale: `${prog(frame, HIT + 8, 30, ease.inOutSoft)} 1` }} />
        <div style={{ position: 'absolute', top: 96 + mastSize * 0.98 - 28, width: W, display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              padding: '12px 30px',
              borderRadius: 999,
              background: p.accent,
              color: PAPER,
              fontFamily: FONTS.mono,
              fontWeight: 700,
              fontSize: 26,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
              boxShadow: `5px 6px 0 ${p.ink}`,
              scale: String(prog(frame, HIT + T.beats(1), 22, ease.backOut)),
              opacity: clamp(prog(frame, HIT + T.beats(1), 8)),
            }}
          >
            {p.issue}
          </div>
        </div>

        {/* bar 3: episode title, subtitle, host */}
        {frame >= B2 - 4 && (
          <div style={{ position: 'absolute', left: colX, top: 490, width: colW }}>
            <SweepReveal frame={frame} start={B2} dur={30}>
              <div style={{ ...displayFace(p.font), fontSize: p.title.length > 22 ? 96 : 116, lineHeight: 0.98, letterSpacing: '-0.03em', color: p.ink }}>{p.title}</div>
            </SweepReveal>
            <div style={{ width: 220, height: 6, background: p.accent, marginTop: 26, scale: `${prog(frame, B3, 34, ease.inOutSoft)} 1`, transformOrigin: 'left' }} />
            <WordsIn text={p.subtitle} frame={frame} start={B2 + 22} stagger={3} style={{ marginTop: 26, fontSize: 46, lineHeight: 1.25, opacity: 0.9 }} />
            <div
              style={{
                marginTop: 30,
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                fontFamily: FONTS.mono,
                fontWeight: 700,
                fontSize: 30,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                opacity: prog(frame, B2 + T.beats(2), 20),
                translate: `${mix(-20, 0, prog(frame, B2 + T.beats(2), 26))}px 0`,
              }}
            >
              <span style={{ width: 16, height: 16, borderRadius: '50%', background: p.accent, boxShadow: `0 0 0 ${4 + 3 * Math.sin(frame / 8)}px ${hexA(p.accent, 0.25)}` }} />
              {p.host}
            </div>
          </div>
        )}
      </AbsoluteFill>

      {/* bar 1–2: the years flip by on the right, outside the camera zoom so they never crop */}
      <AbsoluteFill style={{ opacity: 1 - outro }}>
        {frame < B2 + 6 && (
          <div
            style={{
              position: 'absolute',
              left: colX,
              top: 470,
              width: colW,
              opacity: prog(frame, 8, 16) * (1 - tickerOut),
              translate: `0 ${-tickerOut * 50}px`,
              filter: tickerOut > 0.01 ? `blur(${tickerOut * 12}px)` : undefined,
            }}
          >
            <div style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 30, letterSpacing: '0.3em', textTransform: 'uppercase', color: dark ? p.pop : p.accent }}>Now replaying</div>
            <div
              style={{
                ...displayFace(p.font, { italic: true }),
                fontSize: 300,
                lineHeight: 1,
                letterSpacing: '-0.04em',
                color: year === p.yearTo ? p.accent : p.ink,
                fontVariantNumeric: 'tabular-nums',
                translate: `0 ${frame < HIT - 6 ? (1 - ease.out(flip)) * 14 : 0}px`,
                scale: String(1 + keys(frame, [HIT, HIT + 5, HIT + 30], [0, 0.06, 0])),
                transformOrigin: 'left center',
              }}
            >
              {year}
            </div>
            {/* progress of the years: one tick per year */}
            <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
              {Array.from({ length: span + 1 }, (_, i) => (
                <div key={i} style={{ width: 34, height: 10, borderRadius: 5, background: from + i <= year ? (from + i === p.yearTo ? p.accent : p.accent2) : hexA(p.ink, 0.15) }} />
              ))}
            </div>
          </div>
        )}
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at ${(recX / W) * 100}% ${(recY / H) * 100}%, ${hexA(dark ? p.pop : '#FFF8EC', flash * 0.9)} 0%, ${hexA(p.pop, flash * 0.35)} 30%, transparent 65%)`, pointerEvents: 'none' }} />
      <FilmOverlay grain={0.05} vignette={dark ? 0.4 : 0.12} frame={frame} />
    </AbsoluteFill>
  );
}
