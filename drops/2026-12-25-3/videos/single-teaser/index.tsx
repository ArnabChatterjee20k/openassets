import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Dust, FilmOverlay, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, shade, tempo } from '@/kit';
import { Cover, Disc, POT, isDark } from './art';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Single Teaser',
  category: 'intro',
  description: 'Vertical release teaser: the song plays as a waveform, stands up into a pot, is fired and becomes the cover. The record slides out, then title, date and pre-save. Loops.',
  tags: ['music', 'single', 'teaser', 'release', 'intro', 'story', 'reel', 'vertical', 'vinyl'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  hook: text('First line').default('Turn this up.'),
  hook2: text('Second line').default('Something is in the kiln.'),
  artist: text('Artist').default('Marla Teja'),
  title: text('Single title').default('Kiln'),
  date: text('Release date').default('Out Friday 29 January'),
  cta: text('Call to action').default('Pre-save, link in bio'),
  length: text('Song length').default('3:24'),
  cover: image('Your cover (optional)').default(''),
  font: font('Title font').default('fraunces'),
  dark: color('Dark room').default('#26120B'),
  background: color('Wall').default('#F1E4D3'),
  ink: color('Text').default('#3B1F14'),
  accent: color('Title & button').default('#C8553D'),
  sleeve: color('Sleeve').default('#4F6D58'),
  bars: color('Waveform & cover pot').default('#F1E4D3'),
  record: color('Record').default('#C8553D'),
  spot: color('Fire & label').default('#F2A541'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'dusk-tour': {
    hook: 'Close your eyes.', hook2: 'The tide is coming in.', artist: 'Ivo Lanterna', title: 'Low Tide', date: 'Out Friday 12 February', length: '4:08', font: 'youngserif',
    dark: '#1B0F1F', background: '#2B1B2E', ink: '#FFE9D6', accent: '#FF8E5E', sleeve: '#E5487A', bars: '#FFE9D6', record: '#FF8E5E', spot: '#FFD27F',
  },
  'cherry-single': {
    hook: 'You know this one.', hook2: 'Not like this, though.', artist: 'The Night Clerks', title: 'Vacant', date: 'Out now, everywhere', cta: 'Listen, link in bio', length: '2:51', font: 'gloock',
    dark: '#1E070B', background: '#E3173E', ink: '#FFE8E0', accent: '#FFE8E0', sleeve: '#F5C6AA', bars: '#8E1730', record: '#2A0A10', spot: '#F7B32B',
  },
  'riso-pop': {
    hook: 'Hands ready?', hook2: 'Clap on two and four.', artist: 'Pocket Choir', title: 'Doorbell', date: 'Out Friday 5 February', length: '2:06', font: 'bricolage',
    dark: '#8E1259', background: '#F4EFE6', ink: '#3A1030', accent: '#D91E85', sleeve: '#FF48B0', bars: '#FFF6D8', record: '#0078BF', spot: '#FFE800',
  },
};

type P = z.infer<typeof schema>;

const TURN = T.beats(3); // the waveform starts to stand up
const FIRE = T.bars(2); // the hit
const TITLE = T.bars(3);
const OUT = T.bars(5) - 32;

const COVER = 640;
const HERO = 1.25; // cover scale right after the hit
const BURST = 1.95; // cover scale at the hit: matches the big pot before it

const mixHex = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], clamp(t)))).join(',')})`;
};

/** Bars 1-2: the waveform, then the same bars standing up as a pot and heating through. */
function Waveform({ frame, p, cx, cy }: { frame: number; p: P; cx: number; cy: number }) {
  const turn = prog(frame, TURN, T.beats(2), ease.inOut);
  const heat = prog(frame, T.beats(4.5), T.beats(3.5), ease.inOut);
  // Geometry eases from a wide waveform to exactly the pot printed on the cover.
  const big = COVER * HERO * BURST;
  const pitch = mix(66, big * 0.0435, turn);
  const thick = mix(40, big * 0.03, turn);
  const reach = mix(330, big * 0.25, turn);
  const beat = (frame % T.beat) / T.beat;
  const kick = Math.exp(-beat * 4.5);
  const settle = prog(frame, T.beats(5), T.beats(1.5), ease.inOutSoft);
  return (
    <svg width="100%" height="100%" viewBox={`0 0 ${cx * 2} ${cy * 2}`} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      <defs>
        {/* Light rolling round the pot as the wheel turns. */}
        <linearGradient id="tz-roll" gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={-reach} y2={reach}>
          {[0, 0.25, 0.5, 0.75, 1].map((s) => {
            const lit = 0.5 + 0.5 * Math.cos(s * Math.PI * 2 - (frame / T.beat) * Math.PI);
            return <stop key={s} offset={s} stopColor={mixHex(shade(p.bars, -0.38), p.bars, mix(1, lit, settle))} />;
          })}
        </linearGradient>
      </defs>
      <g transform={`translate(${cx} ${cy}) rotate(${turn * 90})`}>
        {POT.map((w, i) => {
          const enter = prog(frame, i * 2, 22, ease.backOut);
          const chatter = 0.5 + 0.5 * Math.sin(frame * 0.21 + i * 2.3) * Math.cos(frame * 0.083 + i * 1.1);
          // Loud and jumpy at first; the wheel steadies it into the pot.
          const live = mix(0.35 + chatter * 0.5 + kick * 0.42 * (0.5 + 0.5 * Math.sin(i * 1.7 + Math.floor(frame / T.beat))), 1, settle);
          const breathe = 1 + settle * (1 - heat) * 0.05 * Math.sin(frame * 0.2 - i * 0.55);
          const h = Math.max(thick / 2, reach * w * live * enter * breathe);
          const x = (i - (POT.length - 1) / 2) * pitch;
          return (
            <g key={i} opacity={clamp(enter * 2)}>
              <rect x={x - thick / 2} y={-h} width={thick} height={h * 2} rx={thick / 2} fill="url(#tz-roll)" />
              <rect x={x - thick / 2} y={-h} width={thick} height={h * 2} rx={thick / 2} fill={mixHex(p.spot, '#FFF6E4', heat ** 4)} opacity={clamp(heat * 1.5 - (i / POT.length) * 0.5)} />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

export default function SingleTeaser(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const cx = W / 2;
  const potY = H * 0.53;
  const lit = frame >= FIRE;

  const heat = prog(frame, T.beats(4.5), T.beats(3.5), ease.inOut);
  const flash = keys(frame, [FIRE - 3, FIRE + 1, FIRE + 30], [0, 1, 0], [ease.out, ease.outSoft]);

  // Cover: fills the frame at the hit, drops back to the wall, then moves up for the title.
  const drop = prog(frame, FIRE, 44, ease.out);
  const lift = prog(frame, TITLE - 14, 40, ease.inOut);
  const coverScale = mix(mix(HERO * BURST, HERO, drop), 1, lift);
  const coverY = mix(potY, 790, lift);
  const sway = Math.sin((frame - FIRE) / 46) * 1.1 * prog(frame, FIRE + 40, 60);
  // The record rises out of the sleeve on the next beat, and keeps turning.
  const slide = prog(frame, FIRE + T.beat, 46, ease.backOut);
  const peek = mix(0, 318, slide) + Math.sin(frame / 34) * 5 * slide;
  const spin = (frame - FIRE) * 1.5 + prog(frame, FIRE + T.beat, 80) * 160;

  const titleSize = Math.min(400, (W - 150) / (Math.max(4, p.title.length) * 0.56));
  const titleTop = 1190 + (400 - titleSize) * 0.4;
  const onAccent = isDark(p.accent) ? '#FFF6EA' : p.background;
  const iris = mix(1500, 0, prog(frame, OUT, 30, ease.inOutSoft));
  const elapsed = Math.floor((frame / FPS) * 1.0);

  return (
    <AbsoluteFill style={{ background: p.dark, fontFamily: FONTS.outfit, overflow: 'hidden' }}>
      {/* ── Dark room: bars 1-2 ── */}
      {!lit && (
        <AbsoluteFill>
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 45% at 50% 54%, ${hexA(p.accent, 0.3 + 0.12 * Math.exp(-((frame % T.beat) / T.beat) * 4))}, transparent 75%)` }} />
          {/* Fire climbing from below */}
          <AbsoluteFill style={{ background: `radial-gradient(ellipse ${mix(80, 130, heat)}% ${mix(12, 78, heat)}% at 50% 104%, ${hexA(p.spot, 0.25 + heat * 0.7)} 0%, ${hexA(p.accent, 0.2 + heat * 0.5)} 45%, transparent 78%)` }} />
          <Dust frame={frame * (1 + heat * 0.6)} width={W} height={H} count={64} color={p.spot} seed={4} speed={mix(2.2, 3.4, heat)} opacity={mix(0.3, 0.95, heat)} maxSize={9} />
          <AbsoluteFill style={{ scale: String(mix(1, 1.05, heat)) }}>
            <Waveform frame={frame} p={p} cx={cx} cy={potY} />
          </AbsoluteFill>
          {/* One line of copy per bar */}
          {[p.hook, p.hook2].map((line, k) => {
            const start = k ? TURN + T.beat : 4;
            const end = k ? FIRE - 14 : TURN - 4;
            if (frame < start || frame > end + 14) return null;
            const size = Math.min(150, 1500 / Math.max(10, line.length));
            return (
              <div key={k} style={{ position: 'absolute', left: 80, right: 80, top: 230, opacity: 1 - prog(frame, end, 12, ease.in), translate: `0 ${-prog(frame, end, 12, ease.in) * 40}px` }}>
                <WordsIn text={line} frame={frame} start={start} stagger={5} dur={18} rise={46} style={{ justifyContent: 'center', ...displayFace(p.font), fontSize: size, lineHeight: 1, letterSpacing: '-0.035em', color: isDark(p.bars) ? '#FFF6EA' : p.bars }} />
              </div>
            );
          })}
          {/* Player line */}
          <div style={{ position: 'absolute', left: 110, right: 110, top: 1640, color: isDark(p.bars) ? '#FFF6EA' : p.bars, opacity: prog(frame, 8, 20) * (1 - prog(frame, FIRE - 20, 16, ease.in)) }}>
            <div style={{ height: 8, borderRadius: 4, background: hexA('#FFFFFF', 0.2) }}>
              <div style={{ width: `${2 + (frame / FIRE) * 14}%`, height: 8, borderRadius: 4, background: p.spot }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 26, fontSize: 46, fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>
              <span>{`0:0${elapsed}`}</span>
              <span>{p.artist}</span>
              <span>{p.length}</span>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* ── The wall: bars 3-5, closed by an iris back to the dark so it loops ── */}
      {lit && (
        <AbsoluteFill style={{ background: p.background, clipPath: iris < 1500 ? `circle(${iris}px at ${cx}px ${coverY - 80}px)` : undefined }}>
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 45% at 50% 32%, ${hexA('#FFFFFF', isDark(p.background) ? 0.1 : 0.55)}, transparent 75%)` }} />
          {/* Last embers, drifting across the wall for the rest of the film */}
          <Dust frame={frame} width={W} height={H} count={30} color={p.spot} seed={9} speed={2.4} opacity={0.8} maxSize={11} />
          {/* Sun behind the record */}
          <div
            style={{
              position: 'absolute', left: cx - 440, top: coverY - 770, width: 880, height: 880, borderRadius: '50%',
              background: `linear-gradient(180deg, ${p.spot}, ${hexA(p.spot, 0.45)})`,
              scale: String(prog(frame, FIRE + T.beat - 6, 50, ease.backOut) * (1 + Math.sin(frame / 38) * 0.012)),
            }}
          />
          <div style={{ position: 'absolute', left: cx - COVER / 2, top: coverY - COVER / 2, width: COVER, height: COVER, scale: String(coverScale), rotate: `${sway + mix(0, -2, drop)}deg` }}>
            <div style={{ position: 'absolute', left: 14, top: 14 - peek, filter: `drop-shadow(0 10px 22px ${hexA('#1A0A06', 0.35)})` }}>
              <Disc size={COVER - 28} clay={p.record} label={p.spot} mark={isDark(p.spot) ? '#FFF6EA' : '#3B1F14'} angle={spin} />
            </div>
            <div style={{ filter: `drop-shadow(0 26px 34px ${hexA('#1A0A06', 0.38)})` }}>
              <Cover size={COVER} sleeve={p.sleeve} bars={p.bars} spot={p.spot} title={p.title} artist={p.artist} font={p.font} image={p.cover} />
            </div>
            {/* A slow sheen across the board during the hold */}
            <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(112deg, transparent ${mix(-40, 120, prog(frame, TITLE + T.beats(3), 60, ease.inOut)) - 14}%, rgba(255,255,255,0.32) ${mix(-40, 120, prog(frame, TITLE + T.beats(3), 60, ease.inOut))}%, transparent ${mix(-40, 120, prog(frame, TITLE + T.beats(3), 60, ease.inOut)) + 14}%)` }} />
          </div>

          {frame >= TITLE - 4 && (
            <>
              <SweepReveal frame={frame} start={TITLE} dur={30} blur={14} scaleFrom={1.12} style={{ position: 'absolute', left: 0, right: 0, top: titleTop, height: titleSize * 1.12, textAlign: 'center' }}>
                <div style={{ ...displayFace(p.font), fontSize: titleSize, lineHeight: 1, letterSpacing: '-0.045em', color: p.accent, whiteSpace: 'nowrap' }}>{p.title}</div>
              </SweepReveal>
              <WordsIn text={`${p.artist}, the new single`} frame={frame} start={TITLE + T.beats(0.5)} style={{ position: 'absolute', left: 60, right: 60, top: 1152, justifyContent: 'center', fontSize: 50, fontWeight: 500, color: p.ink }} />
              <WordsIn text={p.date} frame={frame} start={TITLE + T.beat} stagger={4} style={{ position: 'absolute', left: 60, right: 60, top: 1578, justifyContent: 'center', ...displayFace('fraunces', { weight: 600 }), fontSize: 70, letterSpacing: '-0.02em', color: p.ink }} />
              <div style={{ position: 'absolute', left: 0, right: 0, top: 1690, display: 'flex', justifyContent: 'center' }}>
                <div
                  style={{
                    padding: '28px 54px', borderRadius: 28, background: p.accent, color: onAccent, fontSize: 52, fontWeight: 800, lineHeight: 1, whiteSpace: 'nowrap',
                    boxShadow: `0 10px 0 ${shade(p.accent, isDark(p.accent) ? -0.35 : -0.2)}`,
                    opacity: prog(frame, TITLE + T.beats(2), 8),
                    scale: String(mix(0.7, 1, prog(frame, TITLE + T.beats(2), 24, ease.backOut)) * (1 + 0.025 * Math.max(0, Math.sin(((frame - TITLE) / T.beats(2)) * Math.PI * 2)) * prog(frame, TITLE + T.beats(3), 10))),
                  }}
                >
                  {p.cta}
                </div>
              </div>
            </>
          )}
        </AbsoluteFill>
      )}

      {/* Kiln door opens */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 53%, ${hexA('#FFF8EA', flash)} 0%, ${hexA('#FFEDC8', flash)} 42%, ${hexA('#FFD08A', flash)} 90%)` }} />
      <FilmOverlay grain={lit ? 0.16 : 0.1} vignette={lit ? 0.06 : 0.45} frame={frame} />
    </AbsoluteFill>
  );
}
