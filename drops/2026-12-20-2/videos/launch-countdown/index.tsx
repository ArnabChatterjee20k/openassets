import type { CSSProperties } from 'react';
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, num, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Dust, FilmOverlay, Glint, Streaks, WordsIn, clamp, ease, hexA, keys, mix, prog, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Launch Countdown',
  category: 'countdown',
  description:
    'Vertical Product Hunt launch countdown: chunky arcade digits slam in one per second on a Swiss grid while a segment bar fills; on zero Mynah pops in with a red burst, "We’re live", the date and the upvote CTA.',
  tags: ['countdown', 'launch', 'product hunt', 'story', 'vertical', 'voice'],
};

// 60 fps, 120 BPM: beat = 30 frames, bar = 120. Five bars = 10 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  eyebrow: text().default('Launching on Product Hunt'),
  from: num(3, 9, 1, 'Count from').default(5),
  live: text('Live title').default('We’re live'),
  product: text('Product line').default('Mynah 1.0 — talk to your Mac'),
  date: text('Date / time').default('Tue 30 Dec · 00:01 PT'),
  cta: text('Call to action').default('Upvote Mynah ▲'),
  url: text('Link').default('producthunt.com/mynah'),
  logo: image('Logo or product shot (optional)').default(''),
  background: color().default('#F5F5F0'),
  surface: color('Panels').default('#E6E6E1'),
  ink: color('Ink').default('#0A0A0A'),
  accent: color('Accent (Mynah)').default('#E3000F'),
  grid: color('Grid lines').default('#8C8C88'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'night-before': { background: '#0A0A0A', surface: '#1A1A1A', ink: '#F5F5F0', accent: '#E3000F', grid: '#3A3A38' },
  blueprint: { background: '#0F3B8C', surface: '#134AA8', ink: '#EAF2FF', accent: '#FFDD00', grid: '#7FB2FF' },
  'quick-three': { from: 3, eyebrow: 'Mynah 1.1 drops in', live: 'Out now', product: 'Voice macros for every Mac app', date: 'Mon 12 Jan · 09:00 CET', cta: 'Update in the menu bar', url: 'mynah.app/1.1' },
  neo: { background: '#FFFDF2', surface: '#FFE45C', ink: '#000000', accent: '#FF5C8A', grid: '#C8C2A0' },
};

type P = z.infer<typeof schema>;

const NABLA_CSS = `@font-palette-values --mynah-flat { font-family: 'Nabla'; override-colors: ${Array.from({ length: 32 }, (_, i) => `${i} currentColor`).join(', ')}; }`;
const arcade = (face: string, side: string, size: number, depth = 0.07): CSSProperties =>
  ({
    fontFamily: FONTS.nabla,
    fontPalette: '--mynah-flat',
    color: face,
    fontSize: size,
    lineHeight: 1,
    textShadow: Array.from({ length: Math.round(size * depth) }, (_, i) => `${i + 1}px ${i + 1}px 0 ${side}`).join(', '),
    textTransform: 'uppercase',
    letterSpacing: '0.01em',
    whiteSpace: 'nowrap',
  }) as CSSProperties;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

function Mynah({ p, frame, talk }: { p: P; frame: number; talk: number }) {
  const blink = [420, 520].some((b) => frame >= b && frame < b + 6) ? 0.12 : 1;
  const jaw = talk * Math.abs(Math.sin(frame / 3.4)) * 16;
  return (
    <svg width="100%" height="100%" viewBox="-130 -140 260 260" style={{ overflow: 'visible', display: 'block' }}>
      <path d="M-8,-96 C-12,-120 -28,-128 -40,-130" fill="none" stroke={p.ink} strokeWidth={8} strokeLinecap="round" />
      <path d="M8,-96 C10,-122 22,-132 38,-136" fill="none" stroke={p.ink} strokeWidth={8} strokeLinecap="round" />
      <circle r={100} fill={p.accent} stroke={p.ink} strokeWidth={5} />
      <ellipse cx={-34} cy={-46} rx={34} ry={16} fill="#ffffff" opacity={0.22} transform="rotate(-25 -34 -46)" />
      <g transform={`translate(0 -18) scale(1 ${blink}) translate(0 18)`}>
        <rect x={-52} y={-42} width={46} height={46} rx={8} fill="#FCFCF8" stroke={p.ink} strokeWidth={5} />
        <rect x={10} y={-42} width={46} height={46} rx={8} fill="#FCFCF8" stroke={p.ink} strokeWidth={5} />
        <rect x={-34} y={-30} width={16} height={22} rx={3} fill={p.ink} />
        <rect x={28} y={-30} width={16} height={22} rx={3} fill={p.ink} />
      </g>
      {/* front-facing beak, opens when he talks */}
      <path d="M-18,16 L18,16 L0,34 Z" fill={p.ink} />
      <path d={`M-14,${36} L14,${36} L0,${46 + jaw} Z`} fill={p.ink} />
    </svg>
  );
}

export default function LaunchCountdown(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = isDark(p.background);
  const END = video.durationInFrames;
  const N = Math.round(p.from);
  const STEP = T.beats(2); // one digit per second
  const START = T.beats(2);
  const LIVE = Math.max(START + N * STEP, T.bars(3)); // the hit, on a bar line
  const startAt = LIVE - N * STEP;
  const PAD = 90;

  const digitIdx = Math.floor((frame - startAt) / STEP); // 0..N-1
  const counting = frame >= startAt && frame < LIVE;
  const current = N - digitIdx;
  const local = frame - (startAt + digitIdx * STEP);

  const flash = keys(frame, [LIVE - 2, LIVE + 2, LIVE + 30], [0, 1, 0], [ease.out, ease.outSoft]);
  const push = mix(1, 1.05, prog(frame, 0, LIVE, ease.inSoft)) * (1 - prog(frame, LIVE, 20, ease.out) * 0.04) + flash * 0.01;
  const shake = frame >= LIVE && frame < LIVE + 18 ? Math.sin(frame * 2.1) * (1 - (frame - LIVE) / 18) * 10 : 0;
  const exit = prog(frame, END - 30, 30, ease.in);
  const after = frame >= LIVE;

  // Digit motion: slam in from big+blur, hold with a breathe, drop out.
  const dIn = prog(local, 0, 14, ease.out);
  const dOut = prog(local, STEP - 10, 10, ease.in);
  const DIG = 760;
  const digitBlock: CSSProperties = {
    position: 'absolute',
    left: 0,
    width: W,
    top: 560,
    textAlign: 'center',
    ...arcade(p.accent, p.ink, DIG, 0.05),
  };

  // Red block wipe that sweeps behind each digit on the beat.
  const wipe = counting ? prog(local, 0, 18, ease.out) : 0;
  const wipeOut = counting ? prog(local, 18, STEP - 18, ease.inOutSoft) : 0;

  const cols = 6;
  const gx = (i: number) => PAD + ((W - PAD * 2) * i) / cols;

  // After the hit.
  const pop = prog(frame, LIVE, 30, ease.backOut);
  const talk = after ? clamp(prog(frame, LIVE + 10, 10)) : 0;
  const LIVE_SIZE = p.live.length > 9 ? 150 : 190;

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink, overflow: 'hidden' }}>
      <style>{NABLA_CSS}</style>
      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px 0`, opacity: 1 - exit }}>
        {/* grid */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          {Array.from({ length: cols + 1 }, (_, i) => (
            <line key={i} x1={gx(i)} y1={0} x2={gx(i)} y2={H * prog(frame, i * 3, 36, ease.inOutSoft)} stroke={hexA(p.grid, dark ? 0.35 : 0.4)} strokeWidth={1.5} />
          ))}
          {Array.from({ length: 14 }, (_, i) => {
            const y = ((i * 150 + frame * 0.5) % (H + 150)) - 75;
            return <line key={i} x1={0} y1={y} x2={W} y2={y} stroke={hexA(p.grid, 0.14)} strokeWidth={1} />;
          })}
          <line x1={0} y1={250} x2={W * prog(frame, 6, 40, ease.inOutSoft)} y2={250} stroke={p.ink} strokeWidth={3} />
        </svg>
        <Dust frame={frame} width={W} height={H} count={40} color={dark ? p.ink : p.grid} seed={9} speed={0.7} opacity={0.35} maxSize={5} />

        {/* header */}
        <div style={{ position: 'absolute', left: PAD, top: 150, display: 'flex', alignItems: 'center', gap: 22, fontFamily: FONTS.pressstart, fontSize: 34, letterSpacing: '0.04em', textTransform: 'uppercase', opacity: prog(frame, 8, 20), translate: `${mix(-30, 0, prog(frame, 8, 30))}px 0` }}>
          <span style={{ width: 26, height: 26, borderRadius: 13, background: p.accent, opacity: frame % 60 < 40 || after ? 1 : 0.25 }} />
          {after ? 'Live now' : p.eyebrow}
        </div>
        <div style={{ position: 'absolute', right: PAD, top: 290, fontFamily: FONTS.pressstart, fontSize: 28, opacity: prog(frame, 20, 20) * 0.75 }}>
          {p.date}
        </div>

        {/* ── Countdown ── */}
        {counting && (
          <>
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 640,
                height: 640,
                width: W,
                background: p.accent,
                opacity: 0.12 + 0.1 * (1 - wipeOut),
                clipPath: `inset(0 ${(1 - wipe) * 100}% 0 ${wipeOut * 100}%)`,
              }}
            />
            <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
              {(() => {
                const t = prog(local, 0, 44, ease.out);
                return <circle cx={W / 2} cy={960} r={420 + t * 380} fill="none" stroke={p.accent} strokeWidth={mix(10, 1, t)} opacity={(1 - t) * 0.7} />;
              })()}
            </svg>
            <div style={{ ...digitBlock, scale: String(mix(1.3, 1, dIn) * mix(1, 0.88, dOut) * (1 + Math.sin(local / 8) * 0.006)), opacity: dIn * (1 - dOut), filter: `blur(${mix(16, 0, dIn) + dOut * 12}px)` }}>{current}</div>
          </>
        )}

        {/* segment bar fills one block per digit */}
        <div style={{ position: 'absolute', left: PAD, right: PAD, top: 1420, display: 'flex', gap: 14, opacity: 1 - prog(frame, LIVE, 20) }}>
          {Array.from({ length: N }, (_, i) => {
            const on = prog(frame, startAt + i * STEP, 12, ease.out);
            return <div key={i} style={{ flex: 1, height: 44, border: `3px solid ${p.ink}`, background: on > 0 ? hexA(p.accent, on) : 'transparent', borderRadius: 6 }} />;
          })}
        </div>
        <div style={{ position: 'absolute', left: PAD, top: 1500, width: W - PAD * 2, fontFamily: FONTS.rubikmono, fontSize: 46, lineHeight: 1.3, textWrap: 'balance', opacity: prog(frame, 30, 24) * (1 - prog(frame, LIVE, 20)) }}>{p.product}</div>

        {/* ── The hit ── */}
        <Streaks frame={frame} start={LIVE} dur={50} direction="out" count={140} width={W} height={H} cx={W / 2} cy={700} seed={7} intensity={dark ? 1 : 0.8} color={p.accent} highlight={dark ? '#ffffff' : p.accent} />
        {after && (
          <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
            {[0, 8].map((d) => {
              const t = prog(frame, LIVE + d, 60, ease.out);
              return <circle key={d} cx={W / 2} cy={700} r={260 + t * 900} fill="none" stroke={d ? p.ink : p.accent} strokeWidth={mix(d ? 4 : 14, 1, t)} opacity={(1 - t) * 0.8} />;
            })}
          </svg>
        )}
        {after && (
          <>
            <div style={{ position: 'absolute', left: W / 2 - 230, top: 700 - 250, width: 460, height: 460, scale: String(pop * (1 + Math.sin((frame - LIVE) / 20) * 0.015)), translate: `0 ${Math.sin(frame / 24) * 8}px` }}>
              <Mynah p={p} frame={frame} talk={talk} />
            </div>
            {/* voice bars */}
            <div style={{ position: 'absolute', left: 0, width: W, top: 980, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, height: 120 }}>
              {Array.from({ length: 11 }, (_, i) => {
                const base = 1 - Math.abs(i - 5) / 6;
                const h = 12 + talk * base * 100 * (0.4 + 0.6 * Math.abs(Math.sin(frame / 5 + i * 0.8)));
                return <div key={i} style={{ width: 16, height: h, borderRadius: 8, background: i === 5 ? p.accent : p.ink, scale: `1 ${prog(frame, LIVE + 6 + Math.abs(i - 5) * 2, 16, ease.backOut)}` }} />;
              })}
            </div>
            <div style={{ position: 'absolute', left: 0, width: W, top: 1150, textAlign: 'center', ...arcade(p.accent, p.ink, LIVE_SIZE), opacity: prog(frame, LIVE + 10, 12), scale: String(mix(1.2, 1, prog(frame, LIVE + 10, 26, ease.out))), filter: `blur(${mix(12, 0, prog(frame, LIVE + 10, 20))}px)` }}>
              {p.live}
            </div>
            <Glint frame={frame} start={LIVE + T.bars(1)} dur={44} style={{ position: 'absolute', left: 0, width: W, top: 1150, textAlign: 'center', ...arcade('#ffffff', 'transparent', LIVE_SIZE), textShadow: 'none' }}>
              {p.live}
            </Glint>
            <WordsIn text={p.product} frame={frame} start={LIVE + T.beats(1)} style={{ position: 'absolute', left: W / 2 - 400, width: 800, top: 1150 + LIVE_SIZE + 50, justifyContent: 'center', fontFamily: FONTS.rubikmono, fontSize: 46, lineHeight: 1.3, textAlign: 'center' }} />
            {p.logo && <Img src={p.logo} style={{ position: 'absolute', left: W / 2 - 70, top: 330, width: 140, height: 90, objectFit: 'contain', opacity: prog(frame, LIVE + 20, 20) }} />}
            <div style={{ position: 'absolute', left: 0, width: W, top: 1560, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
              <div
                style={{
                  padding: '30px 54px',
                  background: p.ink,
                  color: p.background,
                  borderRadius: 14,
                  boxShadow: `12px 12px 0 ${p.accent}`,
                  fontFamily: FONTS.rubikmono,
                  fontSize: 48,
                  whiteSpace: 'nowrap',
                  opacity: clamp(prog(frame, LIVE + T.beats(2), 10)),
                  scale: String(prog(frame, LIVE + T.beats(2), 26, ease.backOut) * (1 + keys(frame, [LIVE + T.bars(1) + T.beats(2), LIVE + T.bars(1) + T.beats(2) + 6, LIVE + T.bars(1) + T.beats(2) + 20], [0, 0.05, 0]))),
                }}
              >
                {p.cta}
              </div>
              <div style={{ fontFamily: FONTS.pressstart, fontSize: 28, opacity: prog(frame, LIVE + T.beats(3), 20) }}>{p.url}</div>
            </div>
          </>
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: p.accent, opacity: flash * (dark ? 0.5 : 0.35), mixBlendMode: dark ? 'screen' : 'multiply', pointerEvents: 'none' }} />
      <FilmOverlay grain={dark ? 0.06 : 0.04} vignette={dark ? 0.45 : 0.12} frame={frame} />
    </AbsoluteFill>
  );
}
