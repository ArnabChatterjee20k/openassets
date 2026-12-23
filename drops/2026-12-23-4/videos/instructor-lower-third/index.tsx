import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, select, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, shade, tempo } from '@/kit';
import { SoftMesh } from './softmesh';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Instructor Lower Third',
  category: 'lower-third',
  description: 'Name tag for course videos: a wire cube renders into a chrome star, a silver gel bar slides out with the instructor and role, and a lesson tab shows progress through the course.',
  tags: ['lower third', 'instructor', 'course', 'lesson', 'name tag', 'youtube', 'overlay'],
};

// 60 fps, 120 BPM: one beat = 30 frames, four bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  name: text('Name').default('Tamsin Oyelaran'),
  role: text('Role').default('3D artist, your instructor'),
  lesson: text('Lesson tab (empty to hide)').default('Lesson 11: Soft light, hard shadow'),
  done: num(0, 100, 1, 'Course progress %').default(46),
  photo: image('Headshot (optional)').default(''),
  footage: image('Video still (optional)').default(''),
  backdrop: select(['lesson screen', 'flat key colour'], 'Backdrop').default('lesson screen'),
  keyColor: color('Key colour').default('#00C853'),
  font: font('Name font').default('fredoka'),
  bar: color('Bar').default('#E6E9EF'),
  accent: color('Accent').default('#3D5AFE'),
  pop: color('Spark').default('#FF3DB4'),
  textColor: color('Text').default('#101219'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'aqua-gel': { bar: '#3D5AFE', accent: '#1B2FB8', textColor: '#F6F8FF', name: 'Ravi Lindqvist', role: 'Guest critic, week 5', lesson: 'Critique Club: motion homework', done: 80 },
  'night-class': { bar: '#2D0F47', accent: '#B026FF', pop: '#FFD600', textColor: '#FBEFFF', font: 'unbounded', name: 'Halcyon Reis', role: 'VJ and course lead', lesson: 'Session 4: Lasers and haze', done: 33 },
  'key-overlay': { backdrop: 'flat key colour', lesson: '', name: 'Tamsin Oyelaran', role: 'Softbody, office hours' },
  citrus: { bar: '#FFF4D6', accent: '#FF7A00', pop: '#FF3D7F', textColor: '#3A1B00', name: 'Benedetta Okonjo', role: 'Packshot studio lead', lesson: 'Lesson 3: Glaze and droplets', done: 30 },
};

type P = z.infer<typeof schema>;

const IN = 8;
const RENDER = T.beats(1); // cube turns to chrome, bar slides out
const NAME = T.beats(2);
const TAB = T.bars(1);
const OUT = T.bars(3) + T.beats(2);

const dark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};
/** Rough text width in em per character, enough to size the bar. */
const em = (f: P['font']) => (f === 'unbounded' ? 0.78 : 0.51);

/** Stand-in footage: the kind of screen recording this sits on, a model being lit in a 3D app. */
function LessonScreen({ frame, p, W, H }: { frame: number; p: P; W: number; H: number }) {
  const orbit = frame * 0.006;
  const light = 0.5 + 0.5 * Math.sin(frame / 40);
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, #8E97A8 0%, #A9B1C0 48%, #6C7587 52%, #4A5263 100%)' }}>
      <div style={{ position: 'absolute', left: W * 0.5 - 900, top: H * 0.52 - 620, width: 1800, height: 1240, background: `radial-gradient(ellipse, ${hexA('#FFFFFF', 0.4 + light * 0.18)} 0%, transparent 62%)` }} />
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id="lt-floor" gradientUnits="userSpaceOnUse" x1="0" y1={H * 0.52} x2="0" y2={H}>
            <stop offset="0" stopColor="#E6EAF2" stopOpacity="0" />
            <stop offset="0.4" stopColor="#E6EAF2" stopOpacity="0.4" />
            <stop offset="1" stopColor="#E6EAF2" stopOpacity="0.5" />
          </linearGradient>
          <filter id="lt-blur" x="-40%" y="-100%" width="180%" height="300%">
            <feGaussianBlur stdDeviation="22" />
          </filter>
        </defs>
        <g stroke="url(#lt-floor)" strokeWidth={2.5} fill="none">
          {Array.from({ length: 41 }, (_, i) => {
            const k = i - 20 + ((orbit * 3) % 1);
            return <path key={i} d={`M${W / 2 + k * 84},${H * 0.52} L${W / 2 + k * 420},${H + 20}`} />;
          })}
          {[0.02, 0.07, 0.15, 0.27, 0.44, 0.67, 0.95].map((k) => (
            <path key={k} d={`M0,${H * (0.52 + 0.48 * k)} L${W},${H * (0.52 + 0.48 * k) + 0.01}`} />
          ))}
        </g>
        <ellipse cx={W * 0.53} cy={H * 0.79} rx={330} ry={48} fill="#1B202C" opacity="0.5" filter="url(#lt-blur)" />
      </svg>
      <SoftMesh size={760} res={900} round={0.34} star={0} yaw={-0.7 - orbit * 0.8} pitch={0.4} wipe={-1.25} wireColor="#262C3D" matte="#CBD0DA" chrome={{ light: '#F7F9FD', mid: '#AEB9D4', dark: '#1B2030', bounce: '#7E8AA6', pop: '#C7CEDC' }} line="#FFFFFF" style={{ position: 'absolute', left: W * 0.53 - 380, top: H * 0.46 - 380 }} />
      {/* app furniture: tool rail, outliner, light sliders */}
      <div style={{ position: 'absolute', left: 36, top: 40, width: 84, height: 470, borderRadius: 24, background: hexA('#2A303D', 0.72), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-evenly' }}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <span key={i} style={{ width: 44, height: 44, borderRadius: i % 2 ? 22 : 12, background: i === 2 ? p.accent : hexA('#E6EAF2', 0.42) }} />
        ))}
      </div>
      <div style={{ position: 'absolute', right: 36, top: 40, width: 360, borderRadius: 24, background: hexA('#2A303D', 0.72), padding: 30, fontFamily: FONTS.outfit, fontWeight: 500, fontSize: 28, color: '#E6EAF2' }}>
        {['Key light', 'Fill', 'Rim'].map((l, i) => {
          const v = [0.45 + light * 0.4, 0.35, 0.7][i];
          return (
            <div key={l} style={{ marginBottom: i < 2 ? 26 : 0 }}>
              {l}
              <div style={{ marginTop: 12, height: 12, borderRadius: 6, background: hexA('#E6EAF2', 0.25) }}>
                <div style={{ width: `${v * 100}%`, height: '100%', borderRadius: 6, background: i ? hexA('#E6EAF2', 0.7) : p.accent }} />
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

export default function InstructorLowerThird(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const night = dark(p.bar);

  // Entrances land on beats; the exit plays the same moves backwards, quicker.
  const badge = prog(frame, IN, 26, ease.backOut) * (1 - prog(frame, OUT + 34, 18, ease.in));
  const slide = prog(frame, RENDER, 34, ease.out) * (1 - prog(frame, OUT + 14, 24, ease.inOut));
  const tab = prog(frame, TAB, 28, ease.out) * (1 - prog(frame, OUT, 18, ease.in));
  const copyOut = prog(frame, OUT + 6, 14, ease.in);
  const turn = prog(frame, RENDER - 8, 26, ease.inOut);
  const pulse = keys(frame, [RENDER - 2, RENDER + 6, RENDER + 40], [0, 1, 0], [ease.out, ease.out]);
  const fill = mix(Math.max(0, p.done - 14), p.done, prog(frame, TAB + 10, T.bars(2), ease.outSoft));

  const NAME_SIZE = p.name.length > 18 ? 86 : 104;
  const nameSize = p.font === 'unbounded' ? NAME_SIZE * 0.78 : NAME_SIZE;
  const roleSize = 50;
  const copyW = Math.min(1330, Math.max(p.name.length * em(p.font) * nameSize, p.role.length * 0.51 * roleSize) + 30);

  const B = 258; // badge
  const barH = 200;
  const x = 110;
  const y = H - 142 - B;
  const barX = B * 0.5;
  const barW = B * 0.5 + 44 + copyW + 72;
  const sheen = mix(-20, 120, prog(frame, TAB, 54, ease.inOut));
  const sheen2 = mix(-20, 120, prog(frame, TAB + T.bars(1), 54, ease.inOut));

  return (
    <AbsoluteFill style={{ overflow: 'hidden', color: p.textColor }}>
      {p.footage ? (
        <Img src={p.footage} style={{ width: W, height: H, objectFit: 'cover', scale: String(mix(1, 1.05, frame / video.durationInFrames)) }} />
      ) : p.backdrop === 'flat key colour' ? (
        <AbsoluteFill style={{ background: p.keyColor }} />
      ) : (
        <>
          <LessonScreen frame={frame} p={p} W={W} H={H} />
          <FilmOverlay grain={0.05} vignette={0.32} frame={frame} />
        </>
      )}

      <div style={{ position: 'absolute', left: x, top: y, height: B, width: barX + barW, translate: `0 ${Math.sin(frame / 50) * 3}px` }}>
        {/* lesson tab, slides out from under the bar */}
        {p.lesson && (
          <div style={{ position: 'absolute', left: B + 26, top: B / 2 + barH / 2 - 14, height: 112, overflow: 'hidden', width: Math.min(barW - B * 0.5 - 96, p.lesson.length * 24 + 100), minWidth: 420 }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: '0 0 34px 34px', background: `linear-gradient(180deg, ${shade(p.accent, -0.2)}, ${p.accent})`, translate: `0 ${(tab - 1) * 100}%`, color: dark(p.accent) ? '#F8FAFF' : '#101219' }}>
              <div style={{ position: 'absolute', left: 36, right: 30, top: 22, fontFamily: FONTS.outfit, fontWeight: 500, fontSize: 44, lineHeight: 1.1, whiteSpace: 'nowrap' }}>{p.lesson}</div>
              <div style={{ position: 'absolute', left: 36, right: 36, bottom: 17, height: 9, borderRadius: 5, background: hexA('#FFFFFF', 0.28) }}>
                <div style={{ width: `${fill}%`, height: '100%', borderRadius: 5, background: '#FFFFFF' }} />
                <div style={{ position: 'absolute', left: `${fill}%`, top: '50%', width: 21, height: 21, marginLeft: -10, marginTop: -10.5, borderRadius: '50%', background: p.pop, boxShadow: `0 0 0 ${4 + Math.sin(frame / 12) * 2}px ${hexA(p.pop, 0.35)}` }} />
              </div>
            </div>
          </div>
        )}

        {/* gel bar */}
        <div style={{ position: 'absolute', left: barX, top: (B - barH) / 2, width: barW * slide, height: barH, borderRadius: barH / 2, overflow: 'hidden', opacity: slide > 0.01 ? 1 : 0, boxShadow: `0 26px 60px ${hexA('#0B0E16', 0.42)}` }}>
          <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${shade(p.bar, night ? 0.24 : 0.7)} 0%, ${p.bar} 46%, ${shade(p.bar, night ? -0.14 : -0.09)} 54%, ${shade(p.bar, night ? 0.12 : 0.55)} 100%)` }} />
          <div style={{ position: 'absolute', left: 40, right: 40, top: 9, height: 50, borderRadius: 40, background: `linear-gradient(180deg, ${hexA('#FFFFFF', night ? 0.34 : 0.95)}, ${hexA('#FFFFFF', 0)})` }} />
          {[sheen, sheen2].map((s, i) => (
            <div key={i} style={{ position: 'absolute', top: -20, bottom: -20, left: `${s}%`, width: 150, background: `linear-gradient(90deg, transparent, ${hexA('#FFFFFF', night ? 0.4 : 0.95)}, transparent)`, transform: 'skewX(-22deg)' }} />
          ))}
          <div style={{ position: 'absolute', inset: 0, borderRadius: barH / 2, boxShadow: `inset 0 0 0 4px ${hexA('#FFFFFF', night ? 0.3 : 0.9)}` }} />
          <div style={{ position: 'absolute', left: B * 0.5 + 44, top: 0, width: copyW + 40, height: barH, display: 'flex', flexDirection: 'column', justifyContent: 'center', opacity: 1 - copyOut, translate: `${copyOut * -50}px 0` }}>
            <SweepReveal frame={frame} start={NAME - 18} dur={24} blur={14} scaleFrom={1.06} style={{ ...displayFace(p.font), fontSize: nameSize, lineHeight: 1.08, letterSpacing: '-0.025em', whiteSpace: 'nowrap', transformOrigin: '0 50%' }}>
              {p.name}
            </SweepReveal>
            <WordsIn text={p.role} frame={frame} start={NAME} stagger={3} dur={20} rise={20} style={{ flexWrap: 'nowrap', whiteSpace: 'nowrap', fontFamily: FONTS.outfit, fontWeight: 500, fontSize: roleSize, lineHeight: 1.15 }} />
          </div>
        </div>

        {/* badge */}
        <div style={{ position: 'absolute', left: 0, top: 0, width: B, height: B, scale: String(badge), opacity: clamp(badge * 3) }}>
          <svg width={B} height={B} style={{ position: 'absolute', overflow: 'visible' }}>
            <circle cx={B / 2} cy={B / 2} r={B / 2 + 6 + prog(frame, RENDER, 40) * 110} fill="none" stroke={p.pop} strokeWidth={mix(12, 1, prog(frame, RENDER, 40))} opacity={frame >= RENDER ? (1 - prog(frame, RENDER, 40)) * 0.9 : 0} />
          </svg>
          <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: `conic-gradient(from ${frame * 0.9}deg, #FFFFFF, #97A1B4, #F6F8FC, #7D879B, #FFFFFF, #A9B2C3, #FFFFFF)`, boxShadow: `0 22px 50px ${hexA('#0B0E16', 0.45)}` }} />
          <div style={{ position: 'absolute', inset: 13, borderRadius: '50%', overflow: 'hidden', background: `radial-gradient(circle at 40% 28%, ${shade(p.accent, 0.5)}, ${p.accent} 62%, ${shade(p.accent, -0.35)})` }}>
            {p.photo && <Img src={p.photo} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', clipPath: `circle(${turn * 72}% at 50% 50%)`, scale: String(mix(1.25, 1, turn)) }} />}
          </div>
          <SoftMesh
            size={B * 1.02}
            res={560}
            round={turn}
            star={clamp(turn * 1.6 - 0.6)}
            yaw={mix(-0.7 - frame * 0.02, -0.25, turn) + Math.sin(frame / 34) * 0.35 * turn}
            pitch={mix(0.45, 0.12, turn)}
            roll={0.13 * turn}
            zoom={0.96}
            wipe={mix(1.2, -1.25, turn)}
            lean={2.86}
            wires={4}
            wireColor="#262C3D"
            matte="#D5DAE3"
            chrome={{ light: '#FBFCFF', mid: shade(p.accent, 0.62), dark: shade(p.accent, -0.78), bounce: shade(p.accent, 0.2), pop: p.pop }}
            line={p.pop}
            style={{ position: 'absolute', left: -B * 0.01, top: -B * 0.01, transformOrigin: '86% 86%', scale: String(p.photo ? mix(1, 0.42, turn) : 1 + pulse * 0.12) }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
}
