import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Listening Milestone',
  category: 'milestone',
  description:
    'Shareable 9:16 story for a listening milestone: year rings draw in, the minutes counter rolls up on the downbeat, then your top artist, a bar chart of every year before it, and a share CTA.',
  tags: ['milestone', 'music', 'year in review', 'story', 'stats', 'share'],
};

// 60 fps on a 120 BPM grid: beat = 30 frames, bar = 120. Five bars = 10 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  eyebrow: text().default('Your 2026 on Backspin'),
  value: num(100, 999999, 1, 'Milestone number').default(50000),
  unit: text('Milestone unit').default('minutes listened'),
  delta: text('Comparison chip (empty to hide)').default('+18% vs 2025'),
  artistLabel: text('Card label').default('Top artist'),
  artist: text('Top artist').default('Marisol Vega'),
  artistMeta: text('Artist detail').default('1,284 plays · #1 since March'),
  artistPhoto: image('Artist photo (optional)').default(''),
  chartTitle: text('Chart title').default('and every year before it'),
  firstYear: num(1990, 2030, 1, 'First year in chart').default(2019),
  yearly: text('Minutes per year, in thousands').default('12, 19, 22, 28, 31, 40, 41, 50'),
  closer: text('Closing line').default('That’s 34 days of music.'),
  cta: text('Call to action').default('Share your Replay'),
  url: text('URL').default('backspin.fm/replay'),
  font: font('Display font').default('dmserif'),
  background: color().default('#F1E4D3'),
  surface: color('Paper / sun').default('#E5CDB2'),
  ink: color('Text').default('#3B1F14'),
  accent: color('This year').default('#C8553D'),
  accent2: color('Past years').default('#4F6D58'),
  pop: color('Label / highlight').default('#F2A541'),
  vinyl: color('Record').default('#2A1710'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  dusk: { background: '#2B1B2E', surface: '#45293F', ink: '#FFE9D6', accent: '#FF8E5E', accent2: '#E5487A', pop: '#FFD27F', vinyl: '#120A14' },
  matcha: { background: '#EEF1E6', surface: '#DCE3CC', ink: '#1E2A1A', accent: '#6A8D3A', accent2: '#C9A227', pop: '#E85D3F', vinyl: '#1E2A1A', font: 'fraunces' },
  'hours-milestone': { value: 1000, unit: 'hours of music', eyebrow: 'Backspin · All-time', closer: 'Since your first play in 2019.', chartTitle: 'hours, year by year', yearly: '62, 98, 115, 140, 151, 196, 205, 250' },
  riso: { background: '#F4EFE6', surface: '#EAE2D3', ink: '#1F2A6B', accent: '#FF48B0', accent2: '#0078BF', pop: '#FFE800', vinyl: '#1F2A6B', font: 'gloock' },
};

type P = z.infer<typeof schema>;

const W = video.width;
const H = video.height;
const B1 = T.bars(1); // counter downbeat
const B2 = T.bars(2); // artist card
const B3 = T.bars(3); // chart
const B4 = T.bars(4); // closer + CTA
const PAPER = '#FFF3E4';
const REC_Y = 720; // record centre in the opening scene
const NUM_Y = 1170; // counter top

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
};

/** Record with year rings that draw themselves in, inside out. `rot` spins the label. */
function Record({ cx, cy, R, rings, draw, rot, p, hit }: { cx: number; cy: number; R: number; rings: number; draw: number; rot: number; p: P; hit: number }) {
  const rOf = (i: number) => R * (0.4 + (i / Math.max(1, rings - 1)) * 0.5); // i=0 innermost (oldest)
  return (
    <svg style={{ position: 'absolute', left: cx - R * 1.6, top: cy - R * 1.6 }} width={R * 3.2} height={R * 3.2} viewBox={`${-R * 1.6} ${-R * 1.6} ${R * 3.2} ${R * 3.2}`}>
      <circle r={R} fill={p.vinyl} />
      {Array.from({ length: 22 }, (_, i) => (
        <circle key={i} r={R * (0.36 + i * 0.027)} fill="none" stroke={PAPER} strokeOpacity={0.05} strokeWidth={1.2} />
      ))}
      {Array.from({ length: rings }, (_, i) => {
        const newest = i === rings - 1;
        const t = clamp(draw * rings - i);
        const r = rOf(i);
        const c = 2 * Math.PI * r;
        return (
          <circle
            key={i}
            r={r}
            fill="none"
            stroke={newest ? p.accent : p.accent2}
            strokeWidth={newest ? R * 0.05 + hit * R * 0.03 : R * 0.014}
            strokeOpacity={newest ? 1 : 0.55 + (i / rings) * 0.45}
            strokeDasharray={`${c * ease.out(t)} ${c}`}
            transform="rotate(-90)"
            strokeLinecap="round"
          />
        );
      })}
      {/* sheen */}
      <path d={`M0 0 L${-R * 0.85} ${-R * 0.5} A${R} ${R} 0 0 1 ${-R * 0.4} ${-R * 0.92} Z`} fill={PAPER} opacity={0.08} />
      <g transform={`rotate(${rot})`}>
        <circle r={R * 0.28} fill={p.pop} />
        <path d={`M0 0 L${R * 0.28} 0 A${R * 0.28} ${R * 0.28} 0 0 1 0 ${R * 0.28} Z`} fill={p.accent} opacity={0.9} />
        <circle r={R * 0.03} fill={p.vinyl} />
      </g>
    </svg>
  );
}

export default function ListeningMilestone(p: P) {
  const frame = useCurrentFrame();
  const end = video.durationInFrames;
  const dark = isDark(p.background);
  const yearly = p.yearly
    .split(/[,\s]+/)
    .map(Number)
    .filter((n) => Number.isFinite(n) && n >= 0)
    .slice(0, 10);
  const years = Math.max(2, yearly.length);

  // global life
  const push = mix(1, 1.04, prog(frame, 0, end, ease.inOutSoft));
  const outro = prog(frame, end - 24, 24, ease.in);
  const flash = keys(frame, [B1 - 2, B1 + 3, B1 + 30], [0, 1, 0], [ease.out, ease.outSoft]);
  const shock = prog(frame, B1, 54, ease.out);
  const spin = frame * 2.4;

  // Scene A (bars 1–2): record + counter.
  const aOut = prog(frame, B2 - 10, 18, ease.in);
  const ringsDraw = prog(frame, 8, B1 - 16, ease.inOutSoft);
  const count = Math.round(p.value * prog(frame, B1, T.beats(3), ease.out));
  const numSize = String(p.value).length > 5 ? 230 : 280;

  // Scene B (bars 3–4): artist card, then the chart.
  const bIn = prog(frame, B2, 30, ease.out);
  const bOut = prog(frame, B4 - 10, 18, ease.in);
  const photoR = 190;

  // Scene C (bar 5): closer + CTA.
  const cIn = prog(frame, B4, 26, ease.out);
  const ctaPop = prog(frame, B4 + T.beats(1), 24, ease.backOut);

  const initials = p.artist
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

  const chartTop = 1180;
  const chartH = 380;
  const maxV = Math.max(1, ...yearly);
  const barGap = 18;
  const barW = (W - 200 - barGap * (years - 1)) / years;

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink, fontFamily: FONTS.bricolage }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.06 : 0.1, size: 40, y: -frame * 0.15, color: dark ? '255,255,255' : '59,31,20' }}
        lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,250,240,0.7)'}
        glows={[]}
        grain={0}
        vignette={dark ? 0.4 : 0.12}
      >
        {/* flat sun and a ground band, breathing slowly */}
        <div
          style={{
            position: 'absolute',
            left: W / 2 - 520,
            top: 700 - 520 + Math.sin(frame / 50) * 8,
            width: 1040,
            height: 1040,
            borderRadius: '50%',
            background: p.surface,
          }}
        />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 70, background: p.accent }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 70, height: 16, background: p.pop }} />
      </Backdrop>

      <AbsoluteFill style={{ scale: String(push * (1 + outro * 0.03)), opacity: 1 - outro, filter: outro > 0.01 ? `blur(${outro * 10}px)` : undefined }}>
        <Dust frame={frame} width={W} height={H} count={36} color={dark ? p.pop : p.accent2} seed={4} speed={0.7} opacity={dark ? 0.5 : 0.35} maxSize={5} />

        {/* Eyebrow lives through the whole piece */}
        <div
          style={{
            position: 'absolute',
            top: 150,
            width: W,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 18,
            fontFamily: FONTS.mono,
            fontWeight: 700,
            fontSize: 34,
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            opacity: prog(frame, 6, 20),
            translate: `0 ${mix(20, 0, prog(frame, 6, 26))}px`,
          }}
        >
          <span style={{ width: 54, height: 5, background: p.accent }} />
          {p.eyebrow}
          <span style={{ width: 54, height: 5, background: p.accent }} />
        </div>

        {/* ---------- Scene A ---------- */}
        {frame < B2 + 10 && (
          <AbsoluteFill style={{ opacity: 1 - aOut, translate: `0 ${-aOut * 80}px`, filter: aOut > 0.01 ? `blur(${aOut * 14}px)` : undefined }}>
            <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
              <circle cx={W / 2} cy={REC_Y} r={360 + shock * 420} fill="none" stroke={p.accent} strokeWidth={mix(12, 1, shock)} opacity={frame >= B1 ? (1 - shock) * 0.8 : 0} />
            </svg>
            <div style={{ position: 'absolute', inset: 0, scale: String(mix(0.86, 1, prog(frame, 0, 60, ease.out)) * (1 + keys(frame, [B1, B1 + 6, B1 + 30], [0, 0.04, 0]))) }}>
              <Record cx={W / 2} cy={REC_Y} R={350} rings={years} draw={ringsDraw} rot={spin} p={p} hit={keys(frame, [B1, B1 + 4, B1 + 40], [0, 1, 0])} />
            </div>
            {frame >= B1 - 2 && (
              <>
                <div
                  style={{
                    position: 'absolute',
                    top: NUM_Y,
                    width: W,
                    textAlign: 'center',
                    ...displayFace(p.font),
                    fontSize: numSize,
                    lineHeight: 1,
                    letterSpacing: '-0.04em',
                    color: p.accent,
                    fontVariantNumeric: 'tabular-nums',
                    opacity: prog(frame, B1, 8),
                    scale: String(mix(1.25, 1, prog(frame, B1, 24, ease.out))),
                    filter: `blur(${mix(14, 0, prog(frame, B1, 20))}px)`,
                  }}
                >
                  {count.toLocaleString('en-US')}
                </div>
                <WordsIn
                  text={p.unit}
                  frame={frame}
                  start={B1 + 14}
                  style={{ position: 'absolute', top: NUM_Y + numSize * 1.08, width: W, justifyContent: 'center', ...displayFace(p.font, { italic: true }), fontSize: 84, color: p.ink }}
                />
                {p.delta && (
                  <div style={{ position: 'absolute', top: NUM_Y + numSize * 1.08 + 150, width: W, display: 'flex', justifyContent: 'center' }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 16,
                        padding: '18px 34px',
                        borderRadius: 999,
                        fontFamily: FONTS.mono,
                        fontWeight: 700,
                        fontSize: 40,
                        color: p.ink,
                        background: dark ? p.surface : '#FFF6EA',
                        border: `4px solid ${p.ink}`,
                        boxShadow: `8px 9px 0 ${p.ink}`,
                        scale: String(prog(frame, B1 + T.beats(2), 22, ease.backOut)),
                        opacity: clamp(prog(frame, B1 + T.beats(2), 10)),
                      }}
                    >
                      <span style={{ width: 22, height: 22, borderRadius: '50%', background: p.accent }} />
                      {p.delta}
                    </div>
                  </div>
                )}
              </>
            )}
          </AbsoluteFill>
        )}

        {/* ---------- Scene B ---------- */}
        {frame >= B2 - 2 && frame < B4 + 10 && (
          <AbsoluteFill style={{ opacity: bIn * (1 - bOut), translate: `0 ${mix(70, 0, bIn) - bOut * 80}px`, filter: bOut > 0.01 ? `blur(${bOut * 14}px)` : undefined }}>
            {/* photo in year rings */}
            <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
              {[0, 1, 2].map((i) => (
                <circle
                  key={i}
                  cx={W / 2}
                  cy={520}
                  r={photoR + 26 + i * 22}
                  fill="none"
                  stroke={i === 0 ? p.accent : p.accent2}
                  strokeWidth={i === 0 ? 10 : 4}
                  strokeDasharray={`${2 * Math.PI * (photoR + 26 + i * 22) * prog(frame, B2 + 4 + i * 5, 40, ease.out)} 9999`}
                  transform={`rotate(${-90 + frame * (0.3 + i * 0.15)} ${W / 2} 520)`}
                  opacity={1 - i * 0.25}
                />
              ))}
            </svg>
            <div
              style={{
                position: 'absolute',
                left: W / 2 - photoR,
                top: 520 - photoR,
                width: photoR * 2,
                height: photoR * 2,
                borderRadius: '50%',
                overflow: 'hidden',
                background: p.accent2,
                display: 'grid',
                placeItems: 'center',
                scale: String(mix(0.7, 1, prog(frame, B2, 30, ease.backOut))),
              }}
            >
              {p.artistPhoto ? (
                <Img src={p.artistPhoto} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ ...displayFace(p.font, { italic: true }), fontSize: 170, color: PAPER, lineHeight: 1, marginTop: 10 }}>{initials}</span>
              )}
            </div>
            <div style={{ position: 'absolute', top: 790, width: W, textAlign: 'center', fontFamily: FONTS.mono, fontWeight: 700, fontSize: 34, letterSpacing: '0.3em', textTransform: 'uppercase', color: dark ? p.pop : p.accent, opacity: prog(frame, B2 + 10, 20) }}>
              № 1 · {p.artistLabel}
            </div>
            <SweepReveal frame={frame} start={B2 + 12} dur={30} style={{ position: 'absolute', top: 840, width: W, textAlign: 'center' }}>
              <div style={{ ...displayFace(p.font), fontSize: p.artist.length > 14 ? 96 : 124, lineHeight: 1.05, letterSpacing: '-0.03em', color: p.ink }}>{p.artist}</div>
            </SweepReveal>
            <WordsIn text={p.artistMeta} frame={frame} start={B2 + 30} style={{ position: 'absolute', top: 1000, width: W, justifyContent: 'center', fontSize: 46, opacity: 0.85 }} />

            {/* chart: every year before it */}
            <div
              style={{
                position: 'absolute',
                top: chartTop - 20,
                width: W,
                textAlign: 'center',
                ...displayFace(p.font, { italic: true }),
                fontSize: 70,
                color: p.accent2,
                opacity: prog(frame, B3, 20),
                translate: `0 ${mix(24, 0, prog(frame, B3, 26))}px`,
              }}
            >
              {p.chartTitle}
            </div>
            <div style={{ position: 'absolute', left: 100, top: chartTop + 90, width: W - 200, height: chartH, display: 'flex', alignItems: 'flex-end', gap: barGap }}>
              {Array.from({ length: years }, (_, i) => {
                const v = yearly[i] ?? 0;
                const last = i === years - 1;
                const g = prog(frame, B3 + 8 + i * 5, 34, last ? ease.backOut : ease.out);
                return (
                  <div key={i} style={{ width: barW, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center' }}>
                    <div style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 30, marginBottom: 8, opacity: clamp(g * 1.5), color: last ? p.accent : p.ink }}>{v}k</div>
                    <div
                      style={{
                        width: '100%',
                        height: (chartH - 50) * (v / maxV) * g,
                        background: last ? p.accent : p.accent2,
                        opacity: last ? 1 : 0.55 + (i / years) * 0.45,
                        borderRadius: '10px 10px 0 0',
                        boxShadow: last ? `6px 6px 0 ${p.ink}` : undefined,
                      }}
                    />
                  </div>
                );
              })}
            </div>
            <div style={{ position: 'absolute', left: 100, top: chartTop + 90 + chartH + 4, width: W - 200, height: 4, background: p.ink, scale: `${prog(frame, B3, 30, ease.inOutSoft)} 1`, transformOrigin: 'left' }} />
            <div style={{ position: 'absolute', left: 100, top: chartTop + 90 + chartH + 22, width: W - 200, display: 'flex', gap: barGap }}>
              {Array.from({ length: years }, (_, i) => (
                <div key={i} style={{ width: barW, textAlign: 'center', fontFamily: FONTS.mono, fontWeight: 700, fontSize: years > 8 ? 24 : 30, color: p.ink, opacity: prog(frame, B3 + 12 + i * 5, 20) }}>
                  ’{String(p.firstYear + i).slice(2)}
                </div>
              ))}
            </div>
          </AbsoluteFill>
        )}

        {/* ---------- Scene C ---------- */}
        {frame >= B4 - 2 && (
          <AbsoluteFill style={{ opacity: cIn, translate: `0 ${mix(60, 0, cIn)}px` }}>
            <div style={{ position: 'absolute', inset: 0, scale: String(mix(0.8, 1, cIn)) }}>
              <Record cx={W / 2} cy={640} R={270} rings={years} draw={1} rot={spin} p={p} hit={0} />
            </div>
            <SweepReveal frame={frame} start={B4 + 4} dur={30} style={{ position: 'absolute', top: 1020, left: 100, width: W - 200, textAlign: 'center' }}>
              <div style={{ ...displayFace(p.font), fontSize: 120, lineHeight: 1.02, letterSpacing: '-0.03em', color: p.ink }}>{p.closer}</div>
            </SweepReveal>
            <Glint frame={frame} start={B4 + T.beats(2)} dur={40} style={{ position: 'absolute', top: 1020, left: 100, width: W - 200, textAlign: 'center', ...displayFace(p.font), fontSize: 120, lineHeight: 1.02, letterSpacing: '-0.03em' }}>
              {p.closer}
            </Glint>
            <div style={{ position: 'absolute', top: 1440, width: W, display: 'flex', justifyContent: 'center' }}>
              <div
                style={{
                  padding: '30px 56px',
                  borderRadius: 999,
                  background: dark ? p.accent : p.ink,
                  color: dark ? p.background : PAPER,
                  fontWeight: 800,
                  fontSize: 52,
                  boxShadow: `10px 12px 0 ${dark ? p.pop : p.accent}`,
                  scale: String(ctaPop),
                  opacity: clamp(ctaPop * 2),
                  whiteSpace: 'nowrap',
                }}
              >
                {p.cta} →
              </div>
            </div>
            <div style={{ position: 'absolute', top: 1610, width: W, textAlign: 'center', fontFamily: FONTS.mono, fontSize: 40, letterSpacing: '0.06em', opacity: prog(frame, B4 + T.beats(1) + 10, 20) * 0.85 }}>{p.url}</div>
          </AbsoluteFill>
        )}
      </AbsoluteFill>

      {/* downbeat bloom: warm paper light, not a white-out */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 33%, ${hexA(dark ? p.pop : '#FFF8EC', flash * 0.9)} 0%, ${hexA(p.pop, flash * 0.35)} 30%, transparent 65%)`, pointerEvents: 'none' }} />
      <FilmOverlay grain={0.05} vignette={dark ? 0.35 : 0.12} frame={frame} />
    </AbsoluteFill>
  );
}
