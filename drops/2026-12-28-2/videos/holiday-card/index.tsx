import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, FilmOverlay, Glint, Streaks, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, shade, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Holiday Card',
  category: 'greeting',
  description: 'Story-format season’s greeting: a compass strikes a snowflake arm by arm on the beat, a star lights at its centre and the greeting stacks in, with your message and an optional team photo.',
  tags: ['holiday', 'greeting', 'christmas', 'new year', 'snowflake', 'story', 'vertical', 'team'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  line1: text('Greeting, line 1').default('Happy'),
  line2: text('Greeting, line 2').default('holidays'),
  to: text('To').default('To the Alvarez family,'),
  message: textarea().default('Thanks for building with us this year. May every screw fit and the cocoa stay hot while you look for the last one.'),
  from: text('Signed').default('From everyone at Dado'),
  photo: image('Team photo (optional)').default(''),
  font: font('Greeting font').default('shoulders'),
  background: color().default('#0F4491'),
  surface: color('Lift').default('#2068C6'),
  line: color('Line & text').default('#EFF5FF'),
  faint: color('Faint line').default('#8FC1F5'),
  pop: color('Star').default('#FFD91A'),
  snow: num(0, 60, 5, 'Snow').default(35),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'new-year': { line1: 'Hello', line2: '2027', to: 'To our first 10,000 builders,', message: 'Twelve new plans are on the drawing board. The first one lands on January 14.', background: '#101114', surface: '#34363C', line: '#F3EDE2', faint: '#9A8F78', pop: '#E9BE5A' },
  'cherry-cola': { background: '#5A0F1F', surface: '#B51E38', line: '#FFEDE4', faint: '#F3A794', pop: '#F7B32B' },
  'spruce-thanks': { line1: 'Warm', line2: 'wishes', to: 'To Priya and the studio crew,', message: 'Eleven launches, one office plant, zero regrets. See you on January 5.', from: 'From Marcus and Lena', background: '#123A2C', surface: '#2B7455', line: '#F1F5E4', faint: '#8FC7A4', pop: '#FFB23F' },
  frost: { background: '#E8EEF2', surface: '#FFFFFF', line: '#173A5E', faint: '#86A8C4', pop: '#F2A900' },
};

type P = z.infer<typeof schema>;

const HIT = T.bars(1);
const PULSE = T.bars(3);
const R = 316;

const luma = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

/** One snowflake arm pointing up: a tapered spine and three pairs of branches. */
const armPath = (() => {
  const b = (y: number, l: number) => `M0,${-R * y} l${l * 0.82},${-l * 0.58} M0,${-R * y} l${-l * 0.82},${-l * 0.58}`;
  return `M0,-60 V${-R} ${b(0.44, R * 0.27)} ${b(0.64, R * 0.24)} ${b(0.83, R * 0.14)}`;
})();

const starPts = (r: number) =>
  Array.from({ length: 10 }, (_, i): [number, number] => {
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const k = i % 2 ? r * 0.47 : r;
    return [Math.cos(a) * k, Math.sin(a) * k];
  });

function Star({ r, pop }: { r: number; pop: string }) {
  const s = starPts(r);
  return (
    <>
      {s.map((a, i) => (
        <polygon key={i} points={`0,0 ${a.join(',')} ${s[(i + 1) % 10].join(',')}`} fill={i % 2 ? shade(pop, 0.45) : pop} stroke={shade(pop, -0.12)} strokeWidth={1.2} strokeLinejoin="round" />
      ))}
    </>
  );
}

/** Falling flakes: small six-line asterisks at three depths. */
function Snow({ frame, W, H, n, c }: { frame: number; W: number; H: number; n: number; c: string }) {
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
      {Array.from({ length: n }, (_, i) => {
        const r = (k: number) => rand(i * 9.17 + k * 3.1);
        const depth = 0.35 + r(1) * 0.65;
        const y = ((r(2) * (H + 120) + frame * (1.1 + depth * 1.9)) % (H + 120)) - 60;
        const x = r(3) * W + Math.sin(frame / (40 + r(4) * 40) + i) * 26 * depth;
        const s = 7 + depth * 15;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${frame * (r(5) - 0.5) * 1.6 + i * 20})`} stroke={c} strokeWidth={1.4 + depth * 1.6} strokeLinecap="round" opacity={0.18 + depth * 0.4}>
            {[0, 60, 120].map((a) => (
              <line key={a} x1={-s} x2={s} transform={`rotate(${a})`} />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

export default function HolidayCard(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const cx = W / 2;
  const end = video.durationInFrames;
  const dark = luma(p.background) < 140;
  const photo = !!p.photo;
  // Drafted in the middle of the frame, then lifted on the hit to make room for the greeting.
  const CY = mix(860, 500, prog(frame, HIT - 3, 34, ease.out));

  const on = frame < HIT ? 0 : keys(frame, [HIT, HIT + 4, HIT + 9, HIT + 14, HIT + 24], [0, 1, 0.4, 1.1, 1], ease.linear) * (1 + Math.sin(frame / 20) * 0.06);
  const flash = keys(frame, [HIT - 1, HIT + 2, HIT + 28], [0, 0.95, 0], [ease.out, ease.outSoft]);
  const pulse = prog(frame, PULSE, 50, ease.out);
  const outro = prog(frame, end - 32, 32, ease.inOut);
  // The flake turns slowly, then clicks round one arm on the second pulse.
  const spin = prog(frame, HIT, end - HIT, ease.linear) * 14 + prog(frame, PULSE, 44, ease.backOut) * 60;
  const kick = 1 + keys(frame, [HIT - 2, HIT + 5, HIT + 34], [0, 0.07, 0], [ease.out, ease.inOut]) + keys(frame, [PULSE - 2, PULSE + 6, PULSE + 36], [0, 0.05, 0], [ease.out, ease.inOut]);

  // Compass: one sweep for the outer circle, a second for the inner one.
  const sweep1 = prog(frame, 6, 48, ease.inOutSoft);
  const sweep2 = prog(frame, 40, 32, ease.inOutSoft);
  const second = frame >= 40;
  const armR = mix(R, R * 0.58, prog(frame, 34, 14, ease.inOut));
  const angle = -90 + (second ? sweep2 : sweep1) * 360;
  const compassOut = prog(frame, 68, 12, ease.in);

  const condensed = ['shoulders', 'bebas', 'anton'].includes(p.font);
  const em = (s: string) => Math.max(1.6, [...s].reduce((w, c) => w + (c === ' ' ? 0.2 : c === 'I' || c === '1' ? 0.3 : c === 'M' || c === 'W' ? 0.7 : 0.49), 0)) * (condensed ? 1 : 1.45);
  const colW = W - 160;
  const L1 = p.line1.toUpperCase();
  const L2 = p.line2.toUpperCase();
  const s1 = Math.min(390, colW / em(L1));
  const s2 = Math.min(390, colW / em(L2));
  const y1 = 880;
  const y2 = y1 + s1 * 0.85;
  const yMsg = y2 + s2 * 0.88 + 34;
  const word = (top: number, size: number) => ({ position: 'absolute' as const, left: 0, width: W, top, textAlign: 'center' as const, ...displayFace(p.font), fontSize: size, lineHeight: 0.88, letterSpacing: '-0.01em', whiteSpace: 'nowrap' as const });

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.line, fontFamily: FONTS.outfit }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={false}
        lift={hexA(p.surface, 0.45)}
        glows={
          dark
            ? [
                { x: cx, y: CY, size: 1500, color: hexA(p.surface, 0.95), opacity: 0.75 + 0.12 * Math.sin(frame / 38) },
                { x: cx, y: CY, size: 1300, color: hexA(p.pop, 0.5), opacity: on * 0.5 + (1 - pulse) * (frame >= PULSE ? 0.4 : 0) },
              ]
            : []
        }
        grain={0}
        vignette={0}
      />
      <AbsoluteFill
        style={{
          opacity: dark ? 0.2 : 0.36,
          backgroundImage: [0.45, 1].flatMap((k) => [`linear-gradient(${hexA(p.faint, k)} 1.5px, transparent 1.5px)`, `linear-gradient(90deg, ${hexA(p.faint, k)} 1.5px, transparent 1.5px)`]).join(','),
          backgroundSize: '45px 45px, 45px 45px, 225px 225px, 225px 225px',
          backgroundPosition: `0 ${-frame * 0.2}px`,
        }}
      />
      {/* The snow thins out behind the message, so nothing crosses the small type. */}
      <AbsoluteFill style={{ maskImage: `linear-gradient(black ${yMsg - 160}px, rgba(0,0,0,${1 - prog(frame, HIT + T.beat, 50) * 0.88}) ${yMsg - 10}px)`, WebkitMaskImage: `linear-gradient(black ${yMsg - 160}px, rgba(0,0,0,${1 - prog(frame, HIT + T.beat, 50) * 0.88}) ${yMsg - 10}px)` }}>
        <Snow frame={frame} W={W} H={H} n={p.snow} c={dark ? p.line : p.faint} />
      </AbsoluteFill>

      <AbsoluteFill style={{ opacity: 1 - outro }}>
        <Streaks frame={frame} start={HIT} dur={44} direction="out" count={dark ? 110 : 0} width={W} height={H} cx={cx} cy={CY} seed={8} intensity={0.8} color={p.pop} highlight={p.line} />

        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <radialGradient id="hc-glow">
              <stop offset="0" stopColor={p.pop} stopOpacity="0.85" />
              <stop offset="0.4" stopColor={p.pop} stopOpacity="0.25" />
              <stop offset="1" stopColor={p.pop} stopOpacity="0" />
            </radialGradient>
            <clipPath id="hc-photo">
              <circle r={R * 0.58 - 8} />
            </clipPath>
          </defs>
          <g transform={`translate(${cx} ${CY}) scale(${kick})`}>
            {/* Construction */}
            <g fill="none" stroke={p.faint} opacity={mix(1, 0.6, prog(frame, HIT, 30))}>
              <circle r={R} pathLength={1} strokeWidth={3} strokeDasharray={`${sweep1} 1.01`} transform="rotate(-90)" />
              <circle r={R * 0.58} pathLength={1} strokeWidth={3} strokeDasharray={`${second ? sweep2 : 0} 1.01`} transform="rotate(-90)" />
              <circle r={R * 1.16} strokeWidth={2.4} strokeDasharray="16 12" opacity={prog(frame, 50, 30)} transform={`rotate(${frame * 0.12})`} />
              {[0, 30, 60, 90, 120, 150].map((a, i) => {
                const t = prog(frame, 44 + i * 4, 22);
                return <line key={a} x1={-R * 1.26 * t} x2={R * 1.26 * t} strokeWidth={2} strokeDasharray="26 8 5 8" transform={`rotate(${a + (frame >= HIT ? spin : 0)})`} opacity={0.7} />;
              })}
            </g>

            {/* Rings thrown off by the light */}
            {[HIT, PULSE].map((at) => {
              const t = prog(frame, at, 56);
              return frame >= at ? <circle key={at} r={R * mix(1.18, 2.3, t)} fill="none" stroke={p.pop} strokeWidth={mix(9, 1, t)} opacity={(1 - t) * 0.8} /> : null;
            })}

            {/* Arms land in opposite pairs, one pair per half beat, before the hit */}
            <g transform={`rotate(${spin})`} fill="none" stroke={p.line} strokeWidth={15} strokeLinecap="round">
              {[0, 180, 60, 240, 120, 300].map((a, i) => {
                const at = T.beats(2) + Math.floor(i / 2) * (T.beat / 2);
                const t = prog(frame, at, 16, ease.backOut);
                return frame >= at ? <path key={a} d={armPath} transform={`rotate(${a}) translate(0 ${(1 - t) * -90}) scale(${mix(0.8, 1, t)})`} opacity={clamp(t * 2)} /> : null;
              })}
            </g>

            {photo ? (
              <g transform={`scale(${prog(frame, HIT - 4, 26, ease.backOut)})`}>
                <circle r={R * 0.58} fill={p.line} />
                <g clipPath="url(#hc-photo)">
                  <foreignObject x={-R * 0.58} y={-R * 0.58} width={R * 1.16} height={R * 1.16}>
                    <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  </foreignObject>
                </g>
                <g transform={`translate(${R * 0.4} ${R * 0.44}) rotate(12)`}>
                  <Star r={74} pop={p.pop} />
                </g>
              </g>
            ) : (
              <>
                <circle r={R * 1.15} fill="url(#hc-glow)" opacity={on * (dark ? 0.9 : 0.6)} />
                {/* Unlit, the star is only a drawing; the hit fills it in. */}
                <path d={`M${starPts(104).map((q) => q.join(',')).join('L')}Z`} pathLength={1} strokeDasharray={`${prog(frame, 62, 44, ease.inOutSoft)} 1.01`} fill={frame > 84 ? p.background : 'none'} stroke={p.line} strokeWidth={5} strokeLinejoin="round" />
                {frame >= HIT && (
                  <g transform={`scale(${mix(0.7, 1, prog(frame, HIT, 26, ease.backOut)) * (1 + Math.sin(frame / 26) * 0.02)}) rotate(${Math.sin(frame / 34) * 3})`}>
                    <Star r={112} pop={p.pop} />
                  </g>
                )}
              </>
            )}

            {/* The compass arm: pivot, bar and pencil point */}
            <g transform={`rotate(${angle})`} opacity={prog(frame, 0, 10) * (1 - compassOut)}>
              <line x1={0} x2={armR} stroke={p.line} strokeWidth={9} strokeLinecap="round" />
              <circle r={17} fill={p.background} stroke={p.line} strokeWidth={7} />
              <polygon points={`${armR + 4},-15 ${armR + 4},15 ${armR - 46},15 ${armR - 46},-15`} fill={p.line} />
              <polygon points={`${armR - 15},14 ${armR + 4},14 ${armR - 5},42`} fill={p.pop} />
            </g>
          </g>
        </svg>

        {/* The greeting: two fitted lines, landing a beat apart */}
        {frame >= HIT && (
          <>
            <SweepReveal frame={frame} start={HIT + 2} dur={28} style={word(y1, s1)}>{L1}</SweepReveal>
            <SweepReveal frame={frame} start={HIT + T.beat / 2} dur={30} style={word(y2, s2)}>{L2}</SweepReveal>
            {dark && (
              <>
                <Glint frame={frame} start={PULSE + 6} dur={44} style={word(y1, s1)}>{L1}</Glint>
                <Glint frame={frame} start={PULSE + 14} dur={44} style={word(y2, s2)}>{L2}</Glint>
              </>
            )}
          </>
        )}

        <WordsIn text={p.to} frame={frame} start={HIT + T.beats(3)} stagger={3} style={{ position: 'absolute', left: 90, width: W - 180, top: yMsg, justifyContent: 'center', fontSize: 54, fontWeight: 800, lineHeight: 1.2 }} />
        <WordsIn text={p.message} frame={frame} start={T.bars(2)} stagger={3} style={{ position: 'absolute', left: 90, width: W - 180, top: yMsg + 82, justifyContent: 'center', textAlign: 'center', fontSize: 48, lineHeight: 1.32 }} />

        <div style={{ position: 'absolute', left: 0, width: W, top: yMsg + 312, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, whiteSpace: 'nowrap', opacity: prog(frame, PULSE, 24), translate: `0 ${(1 - prog(frame, PULSE, 30)) * 24}px` }}>
          {[0, 1].map((k) => (
            <span key={k} style={{ order: k * 2, width: 90 * prog(frame, PULSE, 34), height: 3, background: p.line }} />
          ))}
          <span style={{ order: 1, fontFamily: FONTS.mono, fontSize: 38 }}>{p.from}</span>
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${CY}px, ${hexA('#FFFDF0', flash)} 0%, ${hexA('#FFFDF0', flash * 0.8)} 20%, ${hexA(p.faint, flash * 0.5)} 46%, ${hexA(p.faint, 0)} 80%)`, mixBlendMode: dark ? 'screen' : 'normal' }} />
      <FilmOverlay grain={0.05} vignette={dark ? 0.3 : 0.06} frame={frame} />
    </AbsoluteFill>
  );
}
