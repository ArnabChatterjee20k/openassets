import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, FilmOverlay, Glint, SweepReveal, WordsIn, clamp, displayFace, ease, gradientText, hexA, keys, mix, prog, rand, tempo, typed } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Holiday Greeting',
  category: 'greeting',
  description:
    'Square holiday card for customers: “# Happy holidays” types in markdown, the # flips into a gold eight-point star with a burst, the greeting re-sets huge, then a personal message, signature and optional team photo under a slow snow of tiny gold #s.',
  tags: ['greeting', 'holiday', 'season', 'customers', 'square', 'card'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  typedLine: text('Typed markdown line').default('# Happy holidays'),
  line1: text('Headline line 1').default('Happy'),
  line2: text('Headline line 2').default('Holidays'),
  recipient: text('Greeting').default('To everyone at Lumen & Co.,'),
  message: textarea().default('Thanks for letting us serve your site all year. Here’s to a calm, well-read 2027.'),
  signature: text('Signed').default('— Priya, Theo & the Hashmark crew'),
  photo: image('Team photo (optional)').default(''),
  display: font('Headline font').default('climate'),
  background: color().default('#0D0D0F'),
  accent: color().default('#C9A45C'),
  pop: color('Highlight').default('#E8D9B5'),
  muted: color('Secondary').default('#6E6A62'),
  textColor: color('Text').default('#F3EDE2'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'cherry cola': { background: '#2A0A10', accent: '#F7B32B', pop: '#F5C6AA', muted: '#E3173E', textColor: '#FFE8E0', line1: 'Season’s', line2: 'Greetings' },
  frost: { background: '#E9EEF1', accent: '#2F6F8F', pop: '#E4572E', muted: '#A7C4D4', textColor: '#17242E', display: 'archivo' },
  forest: { background: '#0E1A14', accent: '#B5E550', pop: '#FF9F43', muted: '#4E8A5B', textColor: '#EAF2DC', line1: 'Happy', line2: 'New Year', typedLine: '# Happy new year', message: 'A whole year of agents reading you right. Thank you for building with us.' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

// Beat map
const TYPE = T.beats(1);
const FLIP = T.beats(3); // the # becomes a star
const MSG = T.bars(1) + T.beats(1);
const SIGN = T.bars(2) + T.beats(1);
const GLINT = T.bars(3);
const OUT = T.bars(4) - 30;

/** Eight-point star path (two overlapping squares, drawn as one outline). */
function starPath(cx: number, cy: number, R: number, r: number) {
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 8;
    const k = i % 2 ? r : R;
    pts.push(`${(cx + Math.cos(a) * k).toFixed(1)},${(cy + Math.sin(a) * k).toFixed(1)}`);
  }
  return `M${pts.join('L')}Z`;
}

/** Slow snow of tiny #s and dots that drifts down and sways. */
function Snow({ frame, W, H, p }: { frame: number; W: number; H: number; p: P }) {
  return (
    <>
      {Array.from({ length: 46 }, (_, i) => {
        const r = (k: number) => rand(i * 9.13 + k * 3.7);
        const depth = 0.35 + r(1) * 0.65;
        const y = ((r(2) * (H + 80) + frame * (0.5 + depth * 1.1)) % (H + 80)) - 40;
        const x = r(3) * W + Math.sin(frame / (40 + r(4) * 40) + r(5) * 6) * 18 * depth;
        const hash = i % 3 === 0;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              fontFamily: FONTS.spacemono,
              fontWeight: 700,
              fontSize: 10 + depth * 18,
              lineHeight: 1,
              color: i % 4 === 0 ? p.pop : p.accent,
              opacity: (hash ? 0.55 : 0.4) * depth,
              filter: depth > 0.85 ? 'blur(1.5px)' : undefined,
              rotate: `${frame * (r(6) - 0.5) * 1.5}deg`,
            }}
          >
            {hash ? '#' : '•'}
          </div>
        );
      })}
    </>
  );
}

/** Gold dust burst from the star at the flip: drag-damped, then drifting down. */
function Burst({ frame, cx, cy, p }: { frame: number; cx: number; cy: number; p: P }) {
  const t = (frame - FLIP) / FPS;
  if (t < 0 || t > 4) return null;
  return (
    <>
      {Array.from({ length: 70 }, (_, i) => {
        const r = (k: number) => rand(i * 4.71 + k * 1.3);
        const a = r(1) * Math.PI * 2;
        const v = 380 + r(2) * 520;
        const drag = 3.2;
        const travel = (v / drag) * (1 - Math.exp(-drag * t));
        const x = cx + Math.cos(a) * travel;
        const y = cy + Math.sin(a) * travel + 60 * t * t * 0.5 + 30 * t;
        const s = 3 + r(3) * 6;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x - s / 2,
              top: y - s / 2,
              width: s,
              height: s,
              borderRadius: i % 3 === 0 ? 1 : '50%',
              background: i % 4 === 0 ? p.pop : p.accent,
              boxShadow: `0 0 ${s * 2}px ${hexA(p.accent, 0.8)}`,
              opacity: clamp(1 - t / 3.4) * (0.6 + 0.4 * Math.sin(frame / 5 + i)),
              rotate: `${frame * 6 + i * 20}deg`,
            }}
          />
        );
      })}
    </>
  );
}

export default function HolidayGreeting(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = isDark(p.background);
  const hasPhoto = !!p.photo;

  // Layout (1080 square): star / photo up top, headline, message, signature.
  const starY = hasPhoto ? 200 : 210;
  const headTop = hasPhoto ? 330 : 320;
  const longest = Math.max(p.line1.length, p.line2.length, 4);
  const HEAD = Math.min(150, (W - 220) / (longest * 0.95));
  // The typed line is left-anchored at its final centred position so it doesn't drift while typing.
  const typeSize = 64;
  const typeLeft = W / 2 - (p.typedLine.length * typeSize * 0.6) / 2;
  const msgTop = headTop + HEAD * 2.15 + 40;

  // Typed markdown line, centred, before the flip
  const shown = typed(frame, TYPE, FPS, 16, p.typedLine);
  const typedOut = prog(frame, FLIP, 16, ease.in);
  const flipT = prog(frame, FLIP - 6, 26, ease.inOut);
  const star = prog(frame, FLIP + 6, 26, ease.backOut);
  const flash = keys(frame, [FLIP + 4, FLIP + 8, FLIP + 34], [0, 1, 0], [ease.out, ease.outSoft]);
  const ring = prog(frame, FLIP + 6, 50, ease.out);
  const starTo = prog(frame, FLIP + 30, 34, ease.inOutSoft); // star rises to its place above the headline
  const sy = mix(H / 2, starY, starTo);
  const hashX = typeLeft + typeSize * 0.3; // the star is born where the # was
  const sx = mix(hashX, W / 2, starTo);
  const starSpin = frame * 0.25 + mix(-180, 0, star);
  const photoIn = prog(frame, SIGN, 30, ease.out);
  const push = mix(1, 1.04, prog(frame, 0, T.bars(4), ease.inOutSoft));
  const outro = prog(frame, OUT, 30, ease.inOut);
  const gradient = `linear-gradient(160deg, ${p.textColor} 0%, ${p.pop} 45%, ${p.accent} 110%)`;
  const headStyle = {
    position: 'absolute' as const,
    left: 0,
    width: W,
    textAlign: 'center' as const,
    ...displayFace(p.display),
    fontSize: HEAD,
    lineHeight: 1,
    letterSpacing: '-0.02em',
    textTransform: 'uppercase' as const,
    whiteSpace: 'nowrap' as const,
  };

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.familjen }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={false}
        lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.5)'}
        glows={[
          { x: frame >= FLIP ? sx : W / 2, y: sy, size: mix(500, 1300, star), color: hexA(p.accent, dark ? 0.4 : 0.25), opacity: 0.5 + 0.25 * Math.sin(frame / 36) },
          { x: W * 0.1, y: H * 1.05, size: 1100, color: hexA(p.muted, dark ? 0.35 : 0.2), opacity: 0.7 },
          { x: W * 0.95, y: -60, size: 900, color: hexA(p.pop, dark ? 0.16 : 0.12), opacity: 0.7 },
        ]}
        grain={0}
        vignette={dark ? 0.55 : 0.1}
      />
      <AbsoluteFill style={{ opacity: prog(frame, 0, 40) }}>
        <Snow frame={frame} W={W} H={H} p={p} />
      </AbsoluteFill>

      <AbsoluteFill style={{ scale: String(push), opacity: 1 - outro }}>
        {/* Thin gold frame, like a printed card */}
        <div style={{ position: 'absolute', inset: 46, border: `1.5px solid ${hexA(p.accent, 0.5 * prog(frame, 10, 40))}` }} />
        <div style={{ position: 'absolute', inset: 58, border: `1px solid ${hexA(p.accent, 0.22 * prog(frame, 18, 40))}` }} />

        {/* Beat 1: the markdown line types in */}
        {frame < FLIP + 20 && (
          <div
            style={{
              position: 'absolute',
              left: typeLeft,
              top: H / 2 - 40,
              fontFamily: FONTS.spacemono,
              fontWeight: 700,
              fontSize: typeSize,
              whiteSpace: 'pre',
              opacity: 1 - typedOut,
              filter: typedOut > 0 ? `blur(${typedOut * 12}px)` : undefined,
            }}
          >
            {/* the # is drawn separately so it can flip into the star */}
            <span style={{ color: 'transparent' }}>{shown.slice(0, 1)}</span>
            {shown.slice(1)}
            {frame < FLIP && Math.floor(frame / 15) % 2 === 0 && <span style={{ color: p.accent }}>▍</span>}
          </div>
        )}
        {frame >= TYPE && frame < FLIP + 10 && shown.length > 0 && (
          <div
            style={{
              position: 'absolute',
              left: typeLeft,
              top: H / 2 - 40,
              fontFamily: FONTS.spacemono,
              fontWeight: 700,
              fontSize: typeSize,
              color: p.accent,
              scale: `${Math.cos(flipT * Math.PI)} 1`,
              opacity: flipT < 0.5 ? 1 : 0,
            }}
          >
            #
          </div>
        )}

        {/* The star: flips out of the #, bursts, then rises above the headline */}
        {frame >= FLIP && (
          <>
            <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
              <circle cx={hashX} cy={H / 2} r={90 + ring * 520} fill="none" stroke={p.accent} strokeWidth={mix(6, 0.5, ring)} opacity={(1 - ring) * 0.7} />
            </svg>
            <Burst frame={frame} cx={hashX} cy={H / 2} p={p} />
            <svg
              style={{
                position: 'absolute',
                left: sx - 90,
                top: sy - 90,
                width: 180,
                height: 180,
                overflow: 'visible',
                scale: String(star * mix(1.4, hasPhoto ? 0.45 : 0.8, starTo) * (hasPhoto ? mix(1, 0.7, photoIn) : 1)),
                translate: hasPhoto ? `${photoIn * 120}px ${photoIn * 70}px` : undefined,
                rotate: `${starSpin}deg`,
                filter: `drop-shadow(0 0 24px ${hexA(p.accent, 0.7)})`,
              }}
              viewBox="0 0 180 180"
            >
              <defs>
                <linearGradient id="hg-star" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor={p.pop} />
                  <stop offset="0.55" stopColor={p.accent} />
                  <stop offset="1" stopColor={p.accent} />
                </linearGradient>
              </defs>
              <path d={starPath(90, 90, 88, 38)} fill="url(#hg-star)" />
              <path d={starPath(90, 90, 52, 24)} fill={hexA('#FFFFFF', 0.25)} />
            </svg>
          </>
        )}

        {/* Optional team photo in a gold roundel; the star tucks into its corner */}
        {hasPhoto && frame >= SIGN - 4 && (
          <div
            style={{
              position: 'absolute',
              left: W / 2 - 95,
              top: starY - 95,
              width: 190,
              height: 190,
              borderRadius: '50%',
              overflow: 'hidden',
              border: `5px solid ${p.accent}`,
              boxShadow: `0 0 50px ${hexA(p.accent, 0.45)}`,
              opacity: photoIn,
              scale: String(mix(0.7, 1, photoIn)),
              zIndex: -1,
            }}
          >
            <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        )}

        {/* Headline re-set huge */}
        {frame >= FLIP + 6 && (
          <>
            <SweepReveal frame={frame} start={FLIP + 10} dur={30} style={{ ...headStyle, top: headTop }}>
              <span style={gradientText(gradient, HEAD)}>{p.line1}</span>
            </SweepReveal>
            <SweepReveal frame={frame} start={FLIP + 18} dur={30} style={{ ...headStyle, top: headTop + HEAD * 1.05 }}>
              <span style={gradientText(gradient, HEAD)}>{p.line2}</span>
            </SweepReveal>
            <Glint frame={frame} start={GLINT} dur={44} style={{ ...headStyle, top: headTop }}>
              {p.line1}
            </Glint>
            <Glint frame={frame} start={GLINT + 6} dur={44} style={{ ...headStyle, top: headTop + HEAD * 1.05 }}>
              {p.line2}
            </Glint>
          </>
        )}

        {/* Bar 2: the personal message */}
        <div style={{ position: 'absolute', left: 120, width: W - 240, top: msgTop, textAlign: 'center' }}>
          <WordsIn text={p.recipient} frame={frame} start={MSG} stagger={3} style={{ justifyContent: 'center', fontSize: 44, fontWeight: 700, color: p.accent }} />
          <WordsIn
            text={p.message}
            frame={frame}
            start={MSG + 18}
            stagger={3}
            style={{ justifyContent: 'center', fontSize: 44, lineHeight: 1.3, marginTop: 14, color: hexA(p.textColor, 0.88) }}
          />
        </div>

        {/* Bar 3: signature */}
        <div
          style={{
            position: 'absolute',
            width: W,
            top: H - 150,
            textAlign: 'center',
            fontFamily: FONTS.spacemono,
            fontSize: 28,
            letterSpacing: '0.08em',
            color: hexA(p.textColor, 0.75),
            opacity: prog(frame, SIGN, 24),
            translate: `0 ${mix(16, 0, prog(frame, SIGN, 30))}px`,
          }}
        >
          {p.signature}
        </div>
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 50%, ${hexA('#FFFFFF', flash * 0.85)} 0%, ${hexA(p.accent, flash * 0.6)} 20%, transparent 55%)`,
          mixBlendMode: dark ? 'screen' : 'multiply',
          pointerEvents: 'none',
        }}
      />
      <FilmOverlay grain={dark ? 0.06 : 0.035} vignette={dark ? 0.45 : 0.08} frame={frame} />
    </AbsoluteFill>
  );
}
