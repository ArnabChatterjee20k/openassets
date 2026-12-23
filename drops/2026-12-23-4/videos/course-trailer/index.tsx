import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Dust, FilmOverlay, Glint, Streaks, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, shade, tempo } from '@/kit';
import { SoftMesh } from './softmesh';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Course Trailer',
  category: 'launch',
  description: 'Vertical course launch trailer: a grey wireframe cube inflates week by week, a render line turns it into a chrome star, and the course name, facts, price and deadline land on the beat.',
  tags: ['course', 'trailer', 'launch', 'education', 'reels', 'story', '3d', 'chrome'],
};

// 60 fps, 120 BPM: one beat = 30 frames, five bars = 10 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  hook: text('Opening line').default('Everyone starts with the grey cube'),
  note: text('Handwritten note').default('hello, day 1'),
  counter: text('Counter label').default('Week'),
  steps: text('Six steps (comma separated)').default('Shapes, Materials, Light, Camera, Motion, Render'),
  course: text('Course name').default('Softbody'),
  tagline: text().default('Learn 3D in six weeks'),
  instructor: text('Instructor line').default('with Tamsin Oyelaran'),
  fact1: text('Fact 1').default('24'),
  fact1Label: text('Fact 1 label').default('lessons'),
  fact2: text('Fact 2').default('9 h'),
  fact2Label: text('Fact 2 label').default('of video'),
  fact3: text('Fact 3').default('1'),
  fact3Label: text('Fact 3 label').default('certificate'),
  cta: text('Call to action').default('Enroll for $149'),
  deadline: text().default('Doors close Sunday 10 January'),
  photo: image('Instructor photo (optional)').default(''),
  font: font('Title font').default('fredoka'),
  background: color('Room').default('#DADDE3'),
  field: color('Reveal colour').default('#3D5AFE'),
  pop: color('Spark').default('#FF3DB4'),
  ink: color('Text on room').default('#101219'),
  textColor: color('Text on reveal').default('#F6F8FF'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  lilac: { background: '#E9E3F5', field: '#5E4AE3', pop: '#2EC4B6', ink: '#231942', hook: 'Every character starts as a blob', course: 'Clay Club', tagline: 'Sculpt a character by March', instructor: 'with Noor Adeyemi-Lund', fact1: '18', fact2: '6', fact2Label: 'live clinics', cta: 'Join for $120', deadline: 'Starts Monday 1 February' },
  citrus: { background: '#FFF1CC', field: '#FF6A00', pop: '#FFE14D', ink: '#3A1B00', textColor: '#FFFBF0', hook: 'Your first lemon will look like this', note: 'it is fine', counter: 'Lesson', steps: 'Peel, Pulp, Glaze, Droplets, Light, Packshot', course: 'Juicy', tagline: 'Food renders in ten lessons', instructor: 'by Render School', fact1: '10', fact2: '3', fact2Label: 'free to try', cta: 'Start free', deadline: 'First three lessons on us' },
  'night-class': { background: '#1D0B2E', field: '#B026FF', pop: '#FFD600', ink: '#FBEFFF', textColor: '#FFFFFF', font: 'unbounded', hook: 'Your first loop will be a cube', note: 'ours was too', steps: 'Loops, Beat sync, Lasers, Haze, Mapping, Showtime', course: 'Night Class', tagline: 'Club visuals in six weeks', instructor: 'with VJ Halcyon Reis', fact1: '12', fact2: '1', fact2Label: 'real gig', cta: 'Reserve for $210', deadline: 'Thursdays from 14 January' },
};

type P = z.infer<typeof schema>;

const GROW = T.bars(1); // the cube starts to inflate
const TICK = T.beats(4) / 6; // six weeks across one bar
const HIT = T.bars(2); // chrome, colour field, title
const FACTS = T.bars(3);
const CTA = T.bars(3) + T.beats(3);

const ROUND = [0, 0.16, 0.36, 0.6, 1, 1, 1];
const STAR = [0, 0, 0, 0, 0, 0.55, 1];

const dark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

export default function CourseTrailer(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const END = video.durationInFrames;
  const night = dark(p.background);
  const steel = night ? shade(p.background, 0.32) : '#A3ACBC';
  const steps = p.steps.split(',').map((s) => s.trim()).filter(Boolean);

  // Growth: each tick eases to the next shape with a squashy settle.
  const g = clamp((frame - GROW) / TICK, 0, 6);
  const week = Math.min(5, Math.floor(g));
  const within = g >= 6 ? 1 : ease.backOut(clamp((g - week) * 1.35));
  const round = clamp(mix(ROUND[week], ROUND[week + 1], within));
  const star = clamp(mix(STAR[week], STAR[week + 1], within), 0, 1.04);
  const sinceTick = frame >= GROW && frame < HIT ? (frame - GROW) % TICK : 99;
  const thump = Math.exp(-sinceTick / 5) * 0.07;

  const flash = keys(frame, [HIT - 3, HIT + 2, HIT + 34], [0, 1, 0], [ease.out, ease.outSoft]);
  const out = prog(frame, END - 34, 32, ease.inOut);
  const burst = prog(frame, HIT - 1, 40, ease.out) * (1 - out);
  const rise = prog(frame, HIT, 44, ease.out);
  const drop = prog(frame, 0, 34, ease.backOut);
  const shake = frame >= HIT ? Math.sin(frame * 2.1) * Math.max(0, 1 - (frame - HIT) / 20) * 12 : 0;

  const size = 980;
  const cx = W / 2;
  const cy = mix(1060, 520, rise);
  const wipe = mix(1.2, -1.25, prog(frame, HIT - 26, 32, ease.inOut));
  // Slow turntable, then it faces us as the points grow, then one whole spin on the hit.
  const table = -0.62 - frame * 0.0085 + (1 - drop) * -1.4;
  const yaw = mix(table, -0.32, prog(frame, GROW + TICK * 2.7, TICK * 1.6, ease.inOut)) - (1 - prog(frame, HIT - 4, 64, ease.out)) * (frame >= HIT - 4 ? Math.PI * 2 : 0) + (frame >= HIT ? Math.sin((frame - HIT) / 46) * 0.3 : 0);
  const pitch = mix(0.46, 0.12, clamp(star)) + Math.sin(frame / 52) * 0.05;
  const scale = mix(0.5, 1, drop) * (1 + thump) * (1 + flash * 0.09) * (1 - out);

  const len = p.course.length;
  const TITLE = Math.min(p.font === 'unbounded' ? 176 : 244, 960 / (len * (p.font === 'unbounded' ? 0.8 : 0.545)));
  // Smaller titles sit lower, so the tagline never floats away from them.
  const title = { position: 'absolute' as const, left: 0, width: W, top: 912 + Math.max(0, 226 - TITLE) * 0.75, textAlign: 'center' as const, ...displayFace(p.font), fontSize: TITLE, lineHeight: 1.1, letterSpacing: '-0.03em', whiteSpace: 'nowrap' as const };
  const stage = 1 - prog(frame, HIT - 8, 14, ease.in);
  // Sized so a 34-character hook breaks into two even lines, with no word left alone.
  const hookSize = p.hook.length > 38 ? 96 : p.hook.length > 30 ? 108 : 132;
  return (
    <AbsoluteFill style={{ background: p.background, color: p.ink, overflow: 'hidden' }}>
      {/* silver room: drifting light bands, floor grid rolling toward the viewer */}
      <AbsoluteFill style={{ background: `linear-gradient(${104 + Math.sin(frame / 60) * 7}deg, ${hexA('#FFFFFF', night ? 0.05 : 0.8)} 0%, ${hexA('#FFFFFF', 0)} 30%, ${hexA(shade(p.background, -0.4), 0.26)} 52%, ${hexA('#FFFFFF', night ? 0.06 : 0.65)} 68%, ${hexA(shade(p.background, -0.4), 0.22)} 100%)` }} />
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id="ct-fade" gradientUnits="userSpaceOnUse" x1="0" y1="1120" x2="0" y2={H}>
            <stop offset="0" stopColor={steel} stopOpacity="0" />
            <stop offset="0.3" stopColor={steel} stopOpacity="0.8" />
            <stop offset="1" stopColor={steel} stopOpacity="1" />
          </linearGradient>
          <filter id="ct-soft" x="-40%" y="-100%" width="180%" height="300%">
            <feGaussianBlur stdDeviation="24" />
          </filter>
        </defs>
        <g stroke="url(#ct-fade)" strokeWidth={3} fill="none">
          {Array.from({ length: 25 }, (_, i) => (
            <path key={i} d={`M${cx + (i - 12) * 62},1120 L${cx + (i - 12) * 330},${H + 40}`} />
          ))}
          {Array.from({ length: 12 }, (_, i) => {
            const k = (i + ((frame / 60) % 1)) / 12;
            const y = 1120 + 840 * k ** 2.2;
            return <path key={i} d={`M-20,${y} L${W + 20},${y + 0.01}`} opacity={clamp(k * 2.4)} />;
          })}
        </g>
        <ellipse cx={cx} cy={1470} rx={330 * scale * (1 + thump)} ry={48 * scale} fill={shade(p.background, -0.85)} opacity={0.34 * stage} filter="url(#ct-soft)" />
        {/* colour field: a disc that bursts open behind the star */}
        <circle cx={cx} cy={mix(mix(1060, 760, rise), 520, out)} r={burst * 1560} fill={p.field} />
      </svg>

      {/* inside the field: rings like a CD, breathing light */}
      <AbsoluteFill style={{ opacity: clamp(burst * 1.6 - 0.6) }}>
        <div style={{ position: 'absolute', left: cx - 900, top: 560 - 900, width: 1800, height: 1800, borderRadius: '50%', background: `radial-gradient(circle, ${hexA(shade(p.field, 0.6), 0.75)} 0%, ${hexA(shade(p.field, 0.35), 0.3)} 34%, transparent 66%)`, scale: String(1 + Math.sin(frame / 30) * 0.05) }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 900, background: `linear-gradient(180deg, transparent, ${hexA(shade(p.field, -0.45), 0.75)})` }} />
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          {[0, 1, 2, 3].map((i) => {
            const k = (i + ((frame - HIT) / 120) + 40) % 4;
            return <circle key={i} cx={cx} cy={560} r={360 + k * 210} fill="none" stroke="#FFFFFF" strokeWidth={2.5} opacity={0.32 * Math.sin((k / 4) * Math.PI)} />;
          })}
          <circle cx={cx} cy={560} r={420 + prog(frame, HIT, 50) * 900} fill="none" stroke="#FFFFFF" strokeWidth={mix(16, 1, prog(frame, HIT, 50))} opacity={frame >= HIT ? (1 - prog(frame, HIT, 50)) * 0.9 : 0} />
        </svg>
        <Dust frame={frame} width={W} height={H} count={44} color="#FFFFFF" seed={4} speed={1.3} opacity={0.6} maxSize={7} />
      </AbsoluteFill>
      <Streaks frame={frame} start={HIT} dur={44} direction="out" count={130} width={W} height={H} cx={cx} cy={620} seed={6} color="#FFFFFF" highlight={p.pop} />

      {/* the model */}
      <SoftMesh
        size={size}
        res={1240}
        round={round}
        star={star}
        yaw={yaw}
        pitch={pitch}
        roll={0.13 * clamp(star)}
        zoom={0.98}
        wipe={wipe}
        lean={2.86}
        wires={6}
        wireColor={night ? '#16071F' : '#262C3D'}
        matte={night ? '#A894BD' : '#CBD0DA'}
        chrome={{ light: '#F7F9FD', mid: shade(p.field, 0.6), dark: shade(p.field, -0.8), bounce: shade(p.field, 0.12), pop: p.pop }}
        line={p.pop}
        style={{ position: 'absolute', left: cx - size / 2 + shake, top: cy - size / 2 + (1 - drop) * -240 +Math.sin(frame / 34) * 10, scale: String(scale) }}
      />

      {/* bar 1: the hook, with a teacher's note */}
      {frame < GROW + 12 && (
        <div style={{ opacity: 1 - prog(frame, GROW - 12, 14, ease.in), translate: `0 ${prog(frame, GROW - 12, 14, ease.in) * -40}px` }}>
          <WordsIn text={p.hook} frame={frame} start={6} stagger={5} dur={24} rise={50} style={{ position: 'absolute', left: 90, width: 900, top: 176, rowGap: 0, ...displayFace(p.font), fontSize: p.font === 'unbounded' ? hookSize * 0.74 : hookSize, lineHeight: 1.04, letterSpacing: '-0.025em' }} />
          <div style={{ position: 'absolute', left: 96, top: 1500, rotate: '-5deg', fontFamily: FONTS.caveat, fontWeight: 700, fontSize: 104, lineHeight: 1, opacity: prog(frame, 48, 12), translate: `0 ${mix(24, 0, prog(frame, 48, 20))}px` }}>{p.note}</div>
          <svg viewBox="0 0 120 120" style={{ position: 'absolute', left: 250, top: 1360, width: 130, height: 130, overflow: 'visible' }}>
            <path d="M12,112 C10,60 40,28 96,16 M62,6 L98,15 L76,46" fill="none" stroke={p.pop} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${prog(frame, 58, 22, ease.inOut)} 2`} opacity={frame > 62 ? 1 : 0} />
          </svg>
        </div>
      )}

      {/* bar 2: week counter, one tick per shape */}
      {frame >= GROW && frame < HIT + 6 && (
        <div style={{ position: 'absolute', left: 90, right: 90, top: 170, opacity: stage }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 34, ...displayFace(p.font), letterSpacing: '-0.03em', lineHeight: 1 }}>
            <span style={{ fontSize: 132 }}>{p.counter}</span>
            <span style={{ fontSize: 270, color: p.field, display: 'inline-block', translate: `0 ${mix(70, 0, ease.out(clamp(sinceTick / 9)))}px`, opacity: clamp(sinceTick / 3 + 0.2) }}>{week + 1}</span>
          </div>
          <div style={{ fontFamily: FONTS.outfit, fontWeight: 500, fontSize: 76, lineHeight: 1.1, marginTop: 6, translate: `${mix(46, 0, ease.out(clamp(sinceTick / 12)))}px 0` }}>{steps[week % Math.max(1, steps.length)]}</div>
          <div style={{ display: 'flex', gap: 16, marginTop: 36 }}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <span key={i} style={{ flex: 1, height: 20, borderRadius: 10, background: hexA(steel, 0.6), overflow: 'hidden' }}>
                <span style={{ display: 'block', height: '100%', borderRadius: 10, width: `${clamp(g - i) * 100}%`, background: i === 5 ? p.pop : p.field }} />
              </span>
            ))}
          </div>
        </div>
      )}

      {/* bars 3 to 5: the offer */}
      {frame >= HIT - 2 && (
        <AbsoluteFill style={{ color: p.textColor, opacity: 1 - prog(frame, END - 40, 20, ease.in), translate: `0 ${prog(frame, END - 40, 26, ease.in) * 70}px` }}>
          <SweepReveal frame={frame} start={HIT} dur={26} blur={22} scaleFrom={1.2} style={title}>
            <span style={{ textShadow: `0 10px 0 ${hexA(shade(p.field, -0.5), 0.55)}` }}>{p.course}</span>
          </SweepReveal>
          <Glint frame={frame} start={FACTS + T.beats(2)} dur={46} style={title}>
            {p.course}
          </Glint>
          <WordsIn text={p.tagline} frame={frame} start={HIT + T.beats(1)} stagger={4} style={{ position: 'absolute', left: 0, width: W, top: 1172, justifyContent: 'center', fontFamily: FONTS.outfit, fontWeight: 500, fontSize: p.tagline.length > 26 ? 62 : 72, lineHeight: 1.1 }} />
          <div style={{ position: 'absolute', left: 0, width: W, top: p.photo ? 1262 : 1258, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, fontFamily: FONTS.caveat, fontWeight: 700, fontSize: 74, lineHeight: 1.1, opacity: prog(frame, HIT + T.beats(2), 16), translate: `0 ${mix(26, 0, prog(frame, HIT + T.beats(2), 24))}px` }}>
            {p.photo && <Img src={p.photo} style={{ width: 118, height: 118, borderRadius: '50%', objectFit: 'cover', boxShadow: '0 0 0 7px #F6F8FF' }} />}
            {p.instructor}
          </div>

          <div style={{ position: 'absolute', left: 70, right: 70, top: p.photo ? 1412 : 1394, display: 'flex' }}>
            {[[p.fact1, p.fact1Label], [p.fact2, p.fact2Label], [p.fact3, p.fact3Label]].map(([v, l], i) => {
              const at = FACTS + T.beats(i) - 2;
              const t = prog(frame, at, 24, ease.backOut);
              return (
                <div key={i} style={{ flex: 1, textAlign: 'center', borderLeft: i ? `4px solid ${hexA('#FFFFFF', 0.35 * clamp(t))}` : undefined }}>
                  <div style={{ ...displayFace(p.font), fontSize: p.font === 'unbounded' ? 90 : 124, lineHeight: 1, letterSpacing: '-0.02em', scale: String(t), opacity: clamp(t * 2) }}>{v}</div>
                  <div style={{ fontFamily: FONTS.outfit, fontWeight: 500, fontSize: 48, lineHeight: 1.2, opacity: prog(frame, at + 6, 14) }}>{l}</div>
                </div>
              );
            })}
          </div>

          <div style={{ position: 'absolute', left: 0, width: W, top: 1628, display: 'flex', justifyContent: 'center' }}>
            <div
              style={{
                position: 'relative', overflow: 'hidden', padding: '26px 74px 28px', borderRadius: 999, ...displayFace(p.font), fontSize: p.font === 'unbounded' ? 58 : 78, lineHeight: 1.1, color: '#101219', whiteSpace: 'nowrap',
                background: 'linear-gradient(180deg, #FFFFFF 0%, #DDE2EB 46%, #C3CAD8 54%, #F4F6FB 100%)',
                boxShadow: `0 24px 60px ${hexA(shade(p.field, -0.7), 0.55)}, inset 0 0 0 4px #FFFFFF`,
                scale: String(prog(frame, CTA, 26, ease.backOut) * (1 + Math.max(0, Math.sin(((frame - CTA) / T.beat) * Math.PI * 2)) * 0.018)),
                opacity: clamp(prog(frame, CTA, 8)),
              }}
            >
              {p.cta}
              <span style={{ position: 'absolute', top: 0, bottom: 0, width: 110, left: `${mix(-30, 130, prog(frame, CTA + T.beats(1), 40, ease.inOut))}%`, background: 'linear-gradient(90deg, transparent, #FFFFFF, transparent)', transform: 'skewX(-20deg)' }} />
            </div>
          </div>
          <div style={{ position: 'absolute', left: 0, width: W, top: 1786, textAlign: 'center', fontFamily: FONTS.outfit, fontWeight: 500, fontSize: 48, lineHeight: 1, opacity: prog(frame, CTA + 14, 18), translate: `0 ${mix(20, 0, prog(frame, CTA + 14, 24))}px` }}>{p.deadline}</div>
        </AbsoluteFill>
      )}

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, ${hexA('#FFFFFF', flash)} 0%, ${hexA('#FFFFFF', flash * 0.5)} 34%, transparent 78%)`, pointerEvents: 'none' }} />
      <FilmOverlay grain={0.05} vignette={0.12} frame={frame} />
    </AbsoluteFill>
  );
}
