import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, num, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, WordsIn, clamp, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Beta Thank-You',
  category: 'thank-you',
  description:
    'Vertical thank-you story for beta testers: a session counter rolls up, THANK YOU stamps in on the downbeat with pixel confetti, then a team photo in a CRT frame, a note from the team, a signature and the ship date.',
  tags: ['thank you', 'community', 'beta', 'story', 'vertical', 'crt'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  count: num(0, 999999, 1, 'Counter').default(4812),
  countLabel: text('Counter label').default('beta sessions streamed'),
  line1: text('Headline line 1').default('THANK'),
  line2: text('Headline line 2').default('YOU'),
  note: textarea('Note').default('You found the bugs, named the features and streamed from the couch, the train and one very cold garage.'),
  signature: text().default('— Maya, Jonas & the Farside crew'),
  chip: text('Chip').default('v1.0 ships Dec 16'),
  photo: image('Team photo (optional)').default(''),
  background: color().default('#2A0A10'),
  surface: color().default('#3F1019'),
  accent: color().default('#E3173E'),
  glow: color('Phosphor glow').default('#F5C6AA'),
  cursor: color('Cursor').default('#F7B32B'),
  textColor: color('Text').default('#FFE8E0'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'deep-sea': { background: '#021B26', surface: '#06303F', accent: '#2EF2C4', glow: '#A8F5E6', cursor: '#FF7A59', textColor: '#E6FFFA' },
  'ink-gold': { background: '#0D0D0F', surface: '#1C1C20', accent: '#C9A45C', glow: '#E8D9B5', cursor: '#C9A45C', textColor: '#F3EDE2' },
  'one-year': { count: 52418, countLabel: 'hours of remote work', line1: 'ONE', line2: 'YEAR', note: 'A year ago Farside was a hack on a train. Thanks for every bug report, feature idea and kind word.', chip: 'Anniversary week: Pro is 50% off' },
};

type P = z.infer<typeof schema>;

/** Pixel heart (11×9 grid) used when there's no photo. */
const HEART = ['01100000110', '11110001111', '11111011111', '11111111111', '01111111110', '00111111100', '00011111000', '00001110000', '00000100000'];

export default function BetaThankYou(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const cx = W / 2;
  const end = video.durationInFrames;
  const HIT = T.bars(1);
  const BAR3 = T.bars(2);
  const BAR4 = T.bars(3);

  // CRT boot + power-off.
  const bootY = prog(frame, 2, 20, ease.out);
  const offY = prog(frame, end - 24, 14, ease.in);
  const offX = prog(frame, end - 12, 11, ease.in);
  const sy = Math.max(0.003, bootY * (1 - offY));
  const sx = Math.max(0.002, 1 - offX * 0.995);

  // Counter: rolls during bar 1, then shrinks to the top on the downbeat.
  const roll = prog(frame, 10, T.bars(1) - 24, ease.out);
  const shown = Math.round(p.count * roll).toLocaleString('en-US');
  const up = prog(frame, HIT - 18, 26, ease.inOut);
  const countSize = mix(260, 130, up);
  const countY = mix(760, 230, up);

  const flash = keys(frame, [HIT - 2, HIT + 2, HIT + 26], [0, 1, 0], [ease.out, ease.outSoft]);
  const stamp = prog(frame, HIT + 2, 16, ease.out);
  const push = mix(1, 1.04, prog(frame, 0, end, ease.inOutSoft));
  const shake = frame >= HIT + 2 && frame < HIT + 16 ? Math.sin(frame * 2.1) * (1 - (frame - HIT - 2) / 14) * 9 : 0;

  const HEAD = Math.round(Math.min(300, 960 / (Math.max(3, p.line1.length, p.line2.length) * 0.5)));
  const headTop = 430;

  const photoT = prog(frame, BAR3, 34, ease.out);
  const chipT = prog(frame, BAR4, 24, ease.backOut);
  const sigT = prog(frame, BAR3 + T.beats(3), 26, ease.out);

  // Pixel confetti: two bursts, linear drag + terminal fall so pieces arc, hang and drift.
  const burst = (start: number, n: number, seed: number, ox: number, oy: number, power: number) =>
    Array.from({ length: n }, (_, i) => {
      const t = frame - start;
      if (t < 0) return null;
      const r = (k: number) => rand(i * 7.31 + seed * 13 + k);
      const ang = -Math.PI / 2 + (r(1) - 0.5) * Math.PI * 1.3;
      const sp = (14 + r(2) * 22) * power;
      const k = 0.06;
      const ex = (1 - Math.exp(-k * t)) / k;
      const vt = 1.6 + r(3) * 1.6;
      const x = ox + Math.cos(ang) * sp * ex + Math.sin(t / (14 + r(4) * 10) + r(5) * 6) * 18;
      const y = oy + Math.sin(ang) * sp * ex + vt * (t - ex);
      const size = 10 + Math.round(r(6) * 3) * 6;
      const c = [p.accent, p.cursor, p.glow, p.textColor][i % 4];
      const fade = 1 - prog(frame, start + 150, 60, ease.in);
      if (y > H + 40) return null;
      return <div key={`${seed}-${i}`} style={{ position: 'absolute', left: x, top: y, width: size, height: size, background: c, opacity: fade, rotate: `${Math.round((t * (r(7) - 0.5) * 8) / 90) * 90}deg`, boxShadow: `0 0 ${size}px ${hexA(c, 0.5)}` }} />;
    });

  const headBlock = (line: string, i: number) => ({
    position: 'absolute' as const,
    left: 0,
    width: W,
    top: headTop + i * HEAD * 0.86,
    textAlign: 'center' as const,
    fontFamily: FONTS.vt323,
    fontSize: HEAD,
    lineHeight: 1,
    whiteSpace: 'nowrap' as const,
    key: line + i,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#050203' }}>
      <AbsoluteFill style={{ scale: `${sx} ${sy}`, filter: frame < 22 || frame > end - 24 ? `brightness(${1 + (1 - bootY) * 2 + offY * 2})` : undefined }}>
        <Backdrop
          base={p.background}
          frame={frame}
          grid={{ opacity: 0.07, size: 40, y: -frame * 0.15, color: '255,232,224' }}
          lift={hexA(p.glow, 0.08)}
          glows={[
            { x: cx, y: 620, size: mix(900, 1600, prog(frame, HIT - 30, 60)), color: hexA(p.accent, 0.5), opacity: 0.6 + 0.2 * Math.sin(frame / 40) },
            { x: 120, y: 1500, size: 1100, color: hexA(p.glow, 0.22), opacity: 0.6 },
            { x: 980, y: 1100, size: 900, color: hexA(p.cursor, 0.16), opacity: prog(frame, BAR3, 60) * 0.8 },
          ]}
          grain={0}
          vignette={0.45}
        />
        <AbsoluteFill style={{ scale: String(push), translate: `${shake}px ${shake * 0.4}px` }}>
          <Dust frame={frame} width={W} height={H} count={50} color={p.glow} seed={9} speed={0.7} opacity={0.35} maxSize={5} />

          {/* Counter */}
          <div style={{ position: 'absolute', left: 0, width: W, top: countY - countSize / 2, textAlign: 'center', fontFamily: FONTS.vt323, fontSize: countSize, lineHeight: 1, color: p.cursor, textShadow: `0 0 ${countSize * 0.12}px ${hexA(p.cursor, 0.6)}`, whiteSpace: 'nowrap' }}>
            {shown}
            {frame < HIT && <span style={{ display: 'inline-block', width: countSize * 0.28, height: countSize * 0.7, marginLeft: countSize * 0.06, background: p.textColor, verticalAlign: '-0.06em', opacity: frame % T.beat < T.beat / 2 ? 1 : 0 }} />}
          </div>
          <div style={{ position: 'absolute', left: 0, width: W, top: countY + countSize * 0.5 + mix(24, 4, up), textAlign: 'center', fontFamily: FONTS.silkscreen, fontSize: 44, letterSpacing: '0.12em', color: hexA(p.textColor, 0.8), textTransform: 'uppercase', opacity: prog(frame, 20, 20) }}>
            {p.countLabel}
          </div>

          {/* Downbeat: THANK / YOU stamps in */}
          {frame >= HIT &&
            [p.line1, p.line2].map((line, i) => {
              const t = prog(frame, HIT + 2 + i * 6, 16, ease.out);
              const { key, ...st } = headBlock(line, i);
              return (
                <div key={key} style={{ ...st, scale: String(mix(1.6, 1, t)), opacity: clamp(t * 2), filter: t < 1 ? `blur(${(1 - t) * 14}px)` : undefined }}>
                  <span style={{ color: p.textColor, textShadow: `0 0 40px ${hexA(p.glow, 0.5)}, 12px 12px 0 ${p.accent}` }}>{line}</span>
                </div>
              );
            })}
          {[p.line1, p.line2].map((line, i) => {
            const { key, ...st } = headBlock(line, i);
            return (
              <Glint key={key} frame={frame} start={BAR4 + 10 + i * 6} dur={44} style={st}>
                {line}
              </Glint>
            );
          })}
          {/* stamp ring */}
          <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
            <rect x={cx - 480 - stamp * 120} y={headTop - 40 - stamp * 120} width={960 + stamp * 240} height={HEAD * 1.9 + stamp * 240} fill="none" stroke={p.accent} strokeWidth={mix(10, 1, stamp)} opacity={frame >= HIT + 2 ? (1 - stamp) * 0.8 : 0} />
          </svg>

          {/* Bar 3: photo in a CRT frame, or a pixel heart */}
          {frame >= BAR3 && (
            <div style={{ position: 'absolute', left: cx - 270, top: 990, width: 540, height: 360, opacity: photoT, translate: `0 ${mix(60, 0, photoT) + Math.sin(frame / 30) * 4}px`, filter: photoT < 1 ? `blur(${(1 - photoT) * 12}px)` : undefined }}>
              <div style={{ position: 'absolute', inset: 0, borderRadius: 40, background: `linear-gradient(160deg, ${p.glow}, ${hexA(p.glow, 0.7)})`, boxShadow: `0 30px 80px rgba(0,0,0,0.5), 16px 16px 0 ${p.accent}` }} />
              <div style={{ position: 'absolute', left: 30, top: 28, right: 30, bottom: 70, borderRadius: 26, background: '#14050A', overflow: 'hidden', display: 'grid', placeItems: 'center' }}>
                {p.photo ? (
                  <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(11, 18px)', gap: 3, scale: String(1 + Math.max(0, Math.sin((frame / T.beat) * Math.PI)) * 0.06) }}>
                    {HEART.join('')
                      .split('')
                      .map((c, i) => (
                        <div key={i} style={{ width: 18, height: 18, background: c === '1' ? (i % 7 === 0 ? p.cursor : p.accent) : 'transparent', boxShadow: c === '1' ? `0 0 10px ${hexA(p.accent, 0.6)}` : undefined }} />
                      ))}
                  </div>
                )}
                <div style={{ position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.25) 0 2px, transparent 2px 6px)' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55) 100%)' }} />
              </div>
              <div style={{ position: 'absolute', right: 44, bottom: 26, width: 18, height: 18, borderRadius: '50%', background: p.cursor, boxShadow: `0 0 16px ${p.cursor}` }} />
              <div style={{ position: 'absolute', left: 44, bottom: 30, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ width: 90, height: 4, background: hexA('#14050A', 0.35) }} />
                <div style={{ width: 60, height: 4, background: hexA('#14050A', 0.35) }} />
              </div>
            </div>
          )}

          {/* Note, word by word */}
          {frame >= BAR3 && (
            <WordsIn
              text={p.note}
              frame={frame}
              start={BAR3 + 18}
              stagger={3}
              style={{ position: 'absolute', left: 100, width: W - 200, top: 1395, justifyContent: 'center', textAlign: 'center', fontFamily: FONTS.mono, fontSize: 44, lineHeight: 1.4, color: p.textColor, rowGap: 4 }}
            />
          )}
          <div style={{ position: 'absolute', left: 0, width: W, top: 1662, textAlign: 'center', fontFamily: FONTS.vt323, fontSize: 60, color: p.glow, opacity: sigT, translate: `0 ${mix(20, 0, sigT)}px` }}>
            {p.signature}
          </div>

          {/* Bar 4: ship-date chip */}
          {frame >= BAR4 && p.chip && (
            <div style={{ position: 'absolute', left: 0, width: W, top: 1745, display: 'flex', justifyContent: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontFamily: FONTS.silkscreen, fontSize: 36, letterSpacing: '0.06em', padding: '14px 26px', color: p.background, background: p.cursor, boxShadow: `8px 8px 0 ${p.accent}`, textTransform: 'uppercase', scale: String(mix(0.5, 1, chipT)), opacity: clamp(prog(frame, BAR4, 8)), whiteSpace: 'nowrap' }}>
                {p.chip}
              </div>
            </div>
          )}

          {/* Confetti on the downbeat and a smaller burst on bar 4 */}
          {burst(HIT + 4, 70, 1, cx, 640, 1)}
          {burst(BAR4 + 6, 34, 2, cx, 600, 0.7)}
        </AbsoluteFill>

        <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 32%, ${hexA('#ffffff', flash * 0.9)} 0%, ${hexA(p.accent, flash * 0.6)} 25%, transparent 62%)`, mixBlendMode: 'screen' }} />
        <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent ${((frame * 6) % 2400) - 400}px, ${hexA(p.glow, 0.06)} ${((frame * 6) % 2400) - 200}px, transparent ${(frame * 6) % 2400}px)` }} />
        <AbsoluteFill style={{ backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0 2px, transparent 2px 5px)' }} />
        <FilmOverlay grain={0.06} vignette={0.5} frame={frame} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
