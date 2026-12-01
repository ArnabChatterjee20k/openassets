import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, FilmOverlay, Glint, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Tutorial Intro',
  category: 'intro',
  description:
    'A 16:9 YouTube tutorial-series intro: six Bauhaus model tiles slam onto a grid on the half-beats, the grid slides aside on the downbeat as the series name and episode title sweep in, with an optional host photo set into the first tile.',
  tags: ['intro', 'youtube', 'tutorial', 'episode', 'education', 'bauhaus'],
};

const FPS = 60;
const T = tempo(FPS, 120); // 1 beat = 30 frames, 1 bar = 120
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(3) };

export const schema = z.object({
  series: text('Series name').default('Tessel Tutorials'),
  episode: text('Episode label').default('Episode 12'),
  title: text('Episode title').default('Train a sound classifier'),
  host: text('Handwritten host line').default('with Ms. Okafor, Year 9 science'),
  url: text('URL / handle').default('tessel.app/learn'),
  hostPhoto: image('Host photo (optional)').default(''),
  font: font('Title font').default('fraunces'),
  background: color().default('#F2EBDD'),
  surface: color().default('#E4D9C4'),
  ink: color().default('#111111'),
  accent: color().default('#D9381E'),
  accent2: color().default('#1D4E9E'),
  pop: color().default('#F2B90F'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'object-detection': { episode: 'Episode 13', title: 'Count apples with object detection', host: 'with Dev from the Tessel team' },
  blueprint: { background: '#0F3B8C', surface: '#134AA8', ink: '#EAF2FF', accent: '#FF6B4A', accent2: '#7FB2FF', pop: '#FFDD00', font: 'youngserif' },
  terracotta: { background: '#F1E4D3', surface: '#E5CDB2', ink: '#3B1F14', accent: '#C8553D', accent2: '#4F6D58', pop: '#F2A541', title: 'Your first hand-pose game', episode: 'Episode 14' },
};

type P = z.infer<typeof schema>;

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

function Shape({ i, fg }: { i: number; fg: string }) {
  switch (i) {
    case 0:
      return <circle cx={50} cy={50} r={32} fill={fg} />;
    case 1:
      return <rect x={20} y={20} width={60} height={60} fill={fg} />;
    case 2:
      return <polygon points="50,16 86,82 14,82" fill={fg} />;
    case 3:
      return <path d="M14 66 A36 36 0 0 1 86 66 Z" fill={fg} />;
    case 4:
      return (
        <g fill={fg}>
          <rect x={16} y={54} width={18} height={30} />
          <rect x={41} y={36} width={18} height={48} />
          <rect x={66} y={18} width={18} height={66} />
        </g>
      );
    default:
      return <path d="M18 82 L18 18 A64 64 0 0 1 82 82 Z" fill={fg} />;
  }
}

export default function TutorialIntro(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = lum(p.background) < 128;
  const end = video.durationInFrames;
  const shadow = dark ? '#081A40' : p.ink;

  const HIT = T.bars(1); // downbeat of bar 2: grid slides aside, title arrives
  const GLINT = T.bars(2);
  const OUT = end - 34;

  const fills = [p.accent, p.accent2, p.pop, dark ? p.surface : p.ink, p.accent2, p.accent];
  const fg = (i: number) => (i === 2 ? '#111111' : i === 3 && !dark ? p.background : '#F7F1E4');

  // Grid: centred and big during bar 1, then slides right and settles smaller.
  const slide = prog(frame, HIT - 4, 34, ease.inOut);
  const tile = mix(240, 200, slide);
  const gap = mix(22, 18, slide);
  const gridW = tile * 3 + gap * 2;
  const gridH = tile * 2 + gap;
  const gx = mix((W - gridW) / 2, W - 150 - gridW, slide);
  const gy = mix((H - gridH) / 2, (H - gridH) / 2 + 10, slide);

  const flash = keys(frame, [HIT - 2, HIT + 3, HIT + 28], [0, 1, 0], [ease.out, ease.outSoft]);
  const out = prog(frame, OUT, end - OUT, ease.in);
  const push = mix(1, 1.035, prog(frame, 0, end, ease.inOutSoft));

  // A per-slam shake that decays quickly
  let shake = 0;
  for (let i = 0; i < 6; i++) {
    const at = i * (T.beat / 2) + 12;
    const d = frame - at;
    if (d >= 0 && d < 10) shake += Math.sin(d * 2.6) * (1 - d / 10) * 5;
  }

  const TITLE = p.title.length > 26 ? 104 : 124;
  const colX = 150;
  const colW = gx - colX - 90;

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink, fontFamily: FONTS.outfit }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.1 : 0.15, size: 40, x: -frame * 0.1, y: -frame * 0.15, color: dark ? '255,255,255' : '17,17,17', fade: 0.95 }}
        lift={dark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.55)'}
        glows={[]}
        grain={0}
        vignette={dark ? 0.4 : 0.08}
      />

      {/* Bauhaus field */}
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: 1 - out }}>
        <circle cx={-40} cy={H + 40} r={mix(150, 230, prog(frame, HIT, 40, ease.out))} fill={p.accent2} />
        <rect x={W - 70} y={-40} width={70} height={mix(160, 420, prog(frame, HIT, 30, ease.out))} fill={p.accent} />
        <circle cx={W * 0.5} cy={-30} r={mix(90, 0, prog(frame, HIT - 10, 30, ease.in))} fill={p.pop} />
        <g transform={`translate(${W - 60} ${H + 40}) rotate(${frame * 0.25})`} opacity={prog(frame, HIT + 6, 24)}>
          <path d="M0 0 L0 -190 A190 190 0 0 1 190 0 Z" fill={p.pop} />
        </g>
      </svg>

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px ${shake * 0.4}px` }}>
        {/* six tiles slam in on the half-beats */}
        {fills.map((fill, i) => {
          const c = i % 3;
          const r = Math.floor(i / 3);
          const at = i * (T.beat / 2);
          const slam = prog(frame, at, 14, ease.out);
          const exit = prog(frame, OUT + i * 3, 26, ease.in);
          const pulse = keys(frame, [HIT - 1, HIT + 5 + i * 2, HIT + 26 + i * 2], [1, 1.08, 1], [ease.out, ease.backOut]);
          const x = gx + c * (tile + gap);
          const y = gy + r * (tile + gap) - exit * 900;
          const rot = mix(i % 2 ? 10 : -10, 0, slam) + Math.sin((frame + i * 17) / 50) * 1.2;
          const isPhoto = i === 0 && !!p.hostPhoto;
          const shadowOff = mix(0, 12, slam);
          return (
            <div key={i} style={{ position: 'absolute', left: x, top: y, width: tile, height: tile, rotate: `${rot}deg`, scale: String(mix(1.5, 1, slam) * pulse), opacity: frame < at ? 0 : clamp(slam * 2) }}>
              <div style={{ position: 'absolute', left: shadowOff, top: shadowOff, width: tile, height: tile, background: shadow }} />
              <div style={{ position: 'absolute', inset: 0, background: fill, overflow: 'hidden' }}>
                {isPhoto ? (
                  <Img src={p.hostPhoto} style={{ position: 'absolute', left: tile * 0.1, top: tile * 0.1, width: tile * 0.8, height: tile * 0.8, borderRadius: '50%', objectFit: 'cover', border: '7px solid #F7F1E4' }} />
                ) : (
                  <svg viewBox="0 0 100 100" style={{ position: 'absolute', left: tile * 0.1, top: tile * 0.1, width: tile * 0.8, height: tile * 0.8 }}>
                    <Shape i={i} fg={fg(i)} />
                  </svg>
                )}
              </div>
            </div>
          );
        })}

        {/* series wordmark */}
        <div style={{ position: 'absolute', left: colX, top: 250, opacity: 1 - out }}>
          <SweepReveal frame={frame} start={HIT + 2} dur={30} blur={10} scaleFrom={1.04}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
              <svg width={58} height={58} viewBox="0 0 100 100">
                <circle cx={26} cy={26} r={22} fill={p.accent} />
                <rect x={54} y={4} width={44} height={44} fill={p.accent2} />
                <polygon points="26,52 50,96 2,96" fill={p.pop} />
                <path d="M54 92 A22 22 0 0 1 98 92 Z" fill={dark ? '#F7F1E4' : p.ink} />
              </svg>
              <span style={{ ...displayFace('fraunces', { weight: 600 }), fontSize: 54, letterSpacing: '-0.02em' }}>{p.series}</span>
            </div>
          </SweepReveal>
        </div>

        {/* episode label in handwriting */}
        <div
          style={{
            position: 'absolute',
            left: colX,
            top: 360,
            fontFamily: FONTS.caveat,
            fontWeight: 700,
            fontSize: 70,
            color: dark ? p.pop : p.accent,
            rotate: '-3deg',
            opacity: prog(frame, HIT + 14, 16) * (1 - out),
            translate: `${mix(-30, 0, prog(frame, HIT + 14, 26))}px 0`,
          }}
        >
          {p.episode}
        </div>

        {/* title */}
        {(() => {
          const style = {
            position: 'absolute' as const,
            left: colX,
            top: 450,
            width: Math.max(600, colW),
            ...displayFace(p.font),
            fontSize: TITLE,
            lineHeight: 0.98,
            letterSpacing: '-0.035em',
          };
          return (
            <>
              <WordsIn text={p.title} frame={frame} start={HIT + 18} stagger={5} dur={22} rise={40} style={{ ...style, opacity: 1 - out }} />
              <Glint frame={frame} start={GLINT} dur={40} style={{ ...style, display: 'flex', flexWrap: 'wrap', columnGap: '0.28em', opacity: frame >= GLINT && frame <= GLINT + 40 ? 0.7 * (1 - out) : 0 }}>
                {p.title}
              </Glint>
            </>
          );
        })()}

        {/* hand-drawn underline on bar 3 + host line */}
        <svg width={760} height={50} style={{ position: 'absolute', left: colX - 6, top: 450 + TITLE * 2 + 18, opacity: 1 - out }}>
          <path
            d="M6 30 C 180 12, 420 40, 740 18"
            fill="none"
            stroke={p.accent}
            strokeWidth={10}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - prog(frame, GLINT - 10, 26, ease.inOut)}
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            left: colX,
            top: 450 + TITLE * 2 + 82,
            display: 'flex',
            alignItems: 'baseline',
            gap: 34,
            opacity: prog(frame, GLINT, 20) * (1 - out),
            translate: `0 ${mix(18, 0, prog(frame, GLINT, 26))}px`,
          }}
        >
          <span style={{ fontFamily: FONTS.caveat, fontWeight: 700, fontSize: 60, color: dark ? p.ink : p.accent2 }}>{p.host}</span>
          <span style={{ fontWeight: 500, fontSize: 44, opacity: 0.75 }}>{p.url}</span>
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 72% 50%, ${hexA(p.pop, flash * 0.75)} 0%, ${hexA(p.pop, flash * 0.2)} 30%, transparent 62%)`, mixBlendMode: dark ? 'screen' : 'multiply' }} />
      <FilmOverlay grain={0.05} vignette={dark ? 0.4 : 0.1} frame={frame} />
    </AbsoluteFill>
  );
}
