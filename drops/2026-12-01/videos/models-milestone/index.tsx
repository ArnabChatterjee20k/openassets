import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Models Milestone',
  category: 'milestone',
  description:
    'A 9:16 community milestone story: six Bauhaus model tiles drop onto a grid on the beat, a counter rolls up and lands on the downbeat with a flash and square shockwave, then a thank-you, optional community photo and a share CTA.',
  tags: ['milestone', 'counter', 'story', 'community', 'thank you', 'bauhaus'],
};

const FPS = 60;
const T = tempo(FPS, 120); // 1 beat = 30 frames, 1 bar = 120
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text('Handwritten eyebrow').default('Tessel community'),
  count: num(1, 9999999, 1, 'Milestone number').default(100000),
  suffix: text('After the number').default(''),
  label: text('What was counted').default('models trained on iPad'),
  message: text().default('Thank you, teachers, students and tinkerers.'),
  note: text('Handwritten sign-off').default('from the whole Tessel team'),
  cta: text('Call to action').default('Share yours  #TrainedOnTessel'),
  photo: image('Community photo (optional)').default(''),
  font: font('Number font').default('fraunces'),
  background: color().default('#F2EBDD'),
  surface: color().default('#E4D9C4'),
  ink: color().default('#111111'),
  accent: color().default('#D9381E'),
  accent2: color().default('#1D4E9E'),
  pop: color().default('#F2B90F'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  riso: { background: '#F4EFE6', surface: '#EAE2D3', ink: '#1F2A6B', accent: '#FF48B0', accent2: '#0078BF', pop: '#FFE800' },
  blueprint: { background: '#0F3B8C', surface: '#134AA8', ink: '#EAF2FF', accent: '#FF6B4A', accent2: '#7FB2FF', pop: '#FFDD00', font: 'youngserif' },
  classroom: { count: 2500, label: 'classrooms teaching ML with Tessel', message: 'From one Year 9 class to every continent.', eyebrow: 'Tessel for Education', cta: 'Bring Tessel to your school', background: '#EEF1E6', surface: '#DCE3CC', ink: '#1E2A1A', accent: '#6A8D3A', accent2: '#C9A227', pop: '#E85D3F' },
};

type P = z.infer<typeof schema>;

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

/** The six model glyphs, in a 100-unit box. */
function Shape({ i, p, fg }: { i: number; p: P; fg: string }) {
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

export default function ModelsMilestone(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = lum(p.background) < 128;
  const end = video.durationInFrames;

  const HIT = T.bars(1); // counter lands on the bar-2 downbeat
  const ROLL = T.beats(3);
  const MSG = T.bars(2);
  const CTA = T.bars(3);
  const EXIT = end - T.beats(2);

  const tileFills = [p.accent, p.accent2, p.pop, dark ? p.surface : p.ink, p.accent2, p.accent];
  const tileFg = (i: number) => (i === 2 ? '#111111' : i === 3 && !dark ? p.background : '#F7F1E4');

  // Grid geometry
  const tile = 230;
  const gap = 26;
  const gx = (W - (tile * 3 + gap * 2)) / 2;
  const gy = 320;

  // Counter
  const rollT = prog(frame, ROLL, HIT - ROLL, ease.inOutSoft);
  const value = Math.round(p.count * rollT);
  const numText = value.toLocaleString('en-US') + (frame >= HIT ? p.suffix : '');
  const finalText = p.count.toLocaleString('en-US') + p.suffix;
  const NUM = finalText.length > 9 ? 140 : finalText.length > 7 ? 160 : 190;
  const numY = gy + tile * 2 + gap + 200;
  const flash = keys(frame, [HIT - 2, HIT + 3, HIT + 30], [0, 1, 0], [ease.out, ease.outSoft]);
  const shock = prog(frame, HIT, 50, ease.out);
  const hitPunch = keys(frame, [HIT - 1, HIT + 4, HIT + 22], [1, 1.12, 1], [ease.out, ease.backOut]);
  const shake = frame >= HIT && frame < HIT + 14 ? Math.sin(frame * 2.3) * (1 - (frame - HIT) / 14) * 10 : 0;

  const push = mix(1, 1.04, prog(frame, 0, end, ease.inOutSoft));
  // Copy fades first, then the tiles fall through the empty frame.
  const exit = prog(frame, EXIT - 14, 30, ease.in);
  const hasPhoto = !!p.photo;

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink, fontFamily: FONTS.outfit }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.1 : 0.16, size: 44, y: -frame * 0.15, color: dark ? '255,255,255' : '17,17,17', fade: 0.95 }}
        lift={dark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.55)'}
        glows={[]}
        grain={0}
        vignette={dark ? 0.4 : 0.08}
      />

      {/* Bauhaus field: a big cropped disc and a slowly turning quarter-arc */}
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: 1 - exit }}>
        <circle cx={W + 40} cy={-60} r={mix(260, 380, prog(frame, 0, 40, ease.out))} fill={p.accent} opacity={0.95} />
        <g transform={`translate(${-60} ${H + 60}) rotate(${-frame * 0.12})`}>
          <path d={`M0 0 L0 ${-430} A430 430 0 0 1 430 0 Z`} fill={p.accent2} opacity={mix(0.6, 1, prog(frame, 0, 40, ease.out))} />
        </g>
        <rect x={W - 160} y={H - 190} width={90} height={90} fill={p.pop} transform={`rotate(${12 + Math.sin(frame / 50) * 4} ${W - 115} ${H - 145})`} opacity={prog(frame, 30, 30)} />
      </svg>

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px 0` }}>
        <Dust frame={frame} width={W} height={H} count={26} color={p.pop} seed={4} speed={0.6} opacity={0.35} maxSize={5} />

        {/* eyebrow */}
        <div
          style={{
            position: 'absolute',
            top: 170,
            width: W,
            textAlign: 'center',
            fontFamily: FONTS.caveat,
            fontWeight: 700,
            fontSize: 72,
            color: dark ? p.pop : p.accent,
            opacity: prog(frame, T.beat, 20) * (1 - exit),
            translate: `0 ${mix(24, 0, prog(frame, T.beat, 26))}px`,
            rotate: '-2deg',
          }}
        >
          {p.eyebrow}
        </div>

        {/* six tiles drop onto the grid, one per half-beat */}
        {tileFills.map((fill, i) => {
          const c = i % 3;
          const r = Math.floor(i / 3);
          const at = i * (T.beat / 2);
          const land = prog(frame, at, 22, ease.backOut);
          const fall = prog(frame, EXIT + 6 + i * 4, 34, ease.in);
          const bounce = keys(frame, [HIT - 1, HIT + 4 + i * 2, HIT + 24 + i * 2], [0, -26, 0], [ease.out, ease.backOut]);
          const x = gx + c * (tile + gap);
          const y = gy + r * (tile + gap) + mix(-700, 0, land) + bounce + fall * 1300;
          const rot = mix(i % 2 ? 24 : -24, 0, land) + Math.sin((frame + i * 20) / 45) * 1.5 + fall * (i % 2 ? 40 : -40);
          const isPhoto = i === 0 && hasPhoto;
          return (
            <div key={i} style={{ position: 'absolute', left: x, top: y, width: tile, height: tile, rotate: `${rot}deg`, opacity: frame < at ? 0 : 1 }}>
              <div style={{ position: 'absolute', left: 12, top: 12, width: tile, height: tile, background: dark ? '#0A0A0A' : p.ink, opacity: 0.9 }} />
              <div style={{ position: 'absolute', inset: 0, background: fill, overflow: 'hidden' }}>
                {isPhoto ? (
                  <Img src={p.photo} style={{ position: 'absolute', left: tile * 0.14, top: tile * 0.14, width: tile * 0.72, height: tile * 0.72, borderRadius: '50%', objectFit: 'cover', border: `8px solid #F7F1E4` }} />
                ) : (
                  <svg viewBox="0 0 100 100" style={{ position: 'absolute', inset: tile * 0.1, width: tile * 0.8, height: tile * 0.8 }}>
                    <Shape i={i} p={p} fg={tileFg(i)} />
                  </svg>
                )}
              </div>
            </div>
          );
        })}

        {/* square shockwave from the counter */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {frame >= HIT && (
            <rect
              x={W / 2 - (300 + shock * 520)}
              y={numY - (110 + shock * 360)}
              width={(300 + shock * 520) * 2}
              height={(110 + shock * 360) * 2}
              fill="none"
              stroke={p.accent}
              strokeWidth={mix(14, 1, shock)}
              opacity={(1 - shock) * 0.9}
              transform={`rotate(${shock * 8} ${W / 2} ${numY})`}
            />
          )}
        </svg>

        {/* counter */}
        {(() => {
          const style = {
            position: 'absolute' as const,
            left: 0,
            width: W,
            top: numY - NUM * 0.62,
            textAlign: 'center' as const,
            ...displayFace(p.font),
            fontSize: NUM,
            lineHeight: 1.1,
            letterSpacing: '-0.045em',
            whiteSpace: 'nowrap' as const,
            fontVariantNumeric: 'tabular-nums' as const,
          };
          const vis = prog(frame, ROLL - 6, 14);
          return (
            <>
              <div style={{ ...style, color: p.ink, opacity: vis * (1 - exit), scale: String(hitPunch), filter: frame < HIT ? `blur(${mix(6, 0, rollT)}px)` : undefined }}>{numText}</div>
              <Glint frame={frame} start={MSG} dur={44} style={{ ...style, opacity: 1 - exit }}>
                {numText}
              </Glint>
            </>
          );
        })()}

        {/* label under the number, with a hand-drawn underline */}
        <WordsIn
          text={p.label}
          frame={frame}
          start={HIT + 8}
          style={{ position: 'absolute', top: numY + NUM * 0.5, width: W - 160, left: 80, justifyContent: 'center', fontSize: 56, fontWeight: 500, opacity: 1 - exit }}
        />
        <svg width={W} height={60} style={{ position: 'absolute', left: 0, top: numY + NUM * 0.5 + 78, opacity: 1 - exit }}>
          <path
            d={`M${W / 2 - 230} 30 C ${W / 2 - 80} 14, ${W / 2 + 90} 44, ${W / 2 + 230} 22`}
            fill="none"
            stroke={p.accent}
            strokeWidth={9}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - prog(frame, HIT + 30, 26, ease.inOut)}
          />
        </svg>

        {/* message + handwritten sign-off */}
        <WordsIn
          text={p.message}
          frame={frame}
          start={MSG}
          stagger={5}
          style={{ position: 'absolute', top: 1340, width: W - 200, left: 100, justifyContent: 'center', ...displayFace('fraunces', { weight: 600 }), fontSize: 66, lineHeight: 1.12, letterSpacing: '-0.02em', opacity: 1 - exit }}
        />
        <div
          style={{
            position: 'absolute',
            top: 1530,
            width: W,
            textAlign: 'center',
            fontFamily: FONTS.caveat,
            fontWeight: 700,
            fontSize: 58,
            color: dark ? p.pop : p.accent2,
            rotate: '-3deg',
            opacity: prog(frame, MSG + T.beats(2), 20) * (1 - exit),
            translate: `0 ${mix(18, 0, prog(frame, MSG + T.beats(2), 24))}px`,
          }}
        >
          {p.note}
        </div>

        {/* CTA pops on bar 4 */}
        <div style={{ position: 'absolute', top: 1650, width: W, display: 'flex', justifyContent: 'center', opacity: 1 - exit }}>
          <div
            style={{
              fontWeight: 800,
              fontSize: 46,
              padding: '24px 46px',
              border: `5px solid ${dark ? '#0A0A0A' : p.ink}`,
              background: p.pop,
              color: '#111111',
              boxShadow: `10px 10px 0 ${dark ? '#0A0A0A' : p.ink}`,
              whiteSpace: 'pre',
              scale: String(prog(frame, CTA, 24, ease.backOut)),
              opacity: clamp(prog(frame, CTA, 8)),
            }}
          >
            {p.cta}
          </div>
        </div>
      </AbsoluteFill>

      {/* hit flash: a warm paper bloom on light palettes */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${(numY / H) * 100}%, ${hexA(p.pop, flash * 0.85)} 0%, ${hexA(p.pop, flash * 0.25)} 30%, transparent 65%)`, mixBlendMode: dark ? 'screen' : 'multiply' }} />
      <FilmOverlay grain={0.05} vignette={dark ? 0.4 : 0.1} frame={frame} />
    </AbsoluteFill>
  );
}
