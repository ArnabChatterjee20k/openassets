import type { CSSProperties } from 'react';
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, image, num, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, WordsIn, clamp, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: '10K Thank You',
  category: 'thank-you',
  description:
    'Square thank-you post for a user milestone: a counter rolls up to 10,000 along a blueprint dimension line, then THANKS hits in 3D arcade type with a pixel-confetti burst, a personal message and a team signature with optional photo.',
  tags: ['thank you', 'milestone', 'community', 'social', 'confetti', 'blueprint'],
};

// 60 fps, 120 BPM: 1 beat = 30 frames, 1 bar = 120. 4 bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  count: num(10, 1000000, 10, 'Milestone number').default(10000),
  countLabel: text('Counter label').default('people shortening safely'),
  hero: text('Hero word (3D type)').default('THANKS'),
  message: textarea().default('You shortened 1.2M links. We blocked 8,413 bad ones before anyone clicked.'),
  signature: text().default('— Mara, Theo & the Kerf team'),
  photo: image('Team photo (optional)').default(''),
  background: color().default('#0F3B8C'),
  surface: color('Panel').default('#134AA8'),
  textColor: color('Text').default('#EAF2FF'),
  line: color('Drafting lines').default('#FFFFFF'),
  accent2: color('Grid / secondary').default('#7FB2FF'),
  pop: color('Confetti pop').default('#FFDD00'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'night-shift': { background: '#0A1630', surface: '#11244D', accent2: '#4F7CC4' },
  brutal: { background: '#FFFDF2', surface: '#FFE45C', textColor: '#000000', line: '#000000', accent2: '#5C8AFF', pop: '#FF5C8A' },
  moss: { background: '#0E1A14', surface: '#18291F', textColor: '#EAF2DC', line: '#EAF2DC', accent2: '#4E8A5B', pop: '#B5E550', count: 500, countLabel: 'teams on the beta', hero: 'TY!', message: 'Your bug reports shaped every scan rule we ship.' },
};

type P = z.infer<typeof schema>;

const S = 1080;
const PAD = 90;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/**
 * Pixel confetti with linear drag: pieces shoot up, hang near the top and drift
 * down at terminal velocity instead of dropping off-screen in a second.
 */
function Confetti({ frame, start, count, seed, p, power = 1 }: { frame: number; start: number; count: number; seed: number; p: P; power?: number }) {
  const t = (frame - start) / FPS;
  if (t < 0) return null;
  const k = 1.5; // drag per second
  const g = 620; // gravity px/s² (terminal fall ≈ 410 px/s)
  const colors = [p.pop, p.line, p.accent2, p.pop];
  return (
    <svg width={S} height={S} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      {Array.from({ length: count }, (_, i) => {
        const r = (n: number) => rand(seed * 97 + i * 13.1 + n);
        const left = i % 2 === 0;
        const x0 = left ? 60 : S - 60;
        const ang = (left ? -1 : 1) * (0.18 + r(1) * 0.55); // radians from vertical, inward
        const v = (2000 + r(2) * 1400) * power;
        const vx = Math.abs(Math.sin(ang) * v);
        const vxs = left ? vx : -vx;
        const vy = -Math.cos(ang) * v;
        const e = 1 - Math.exp(-k * t);
        const x = x0 + (vxs / k) * e + Math.sin(t * (2 + r(3) * 3) + i) * 18 * Math.min(1, t);
        const y = S + 20 + (vy / k) * e + (g / k) * (t - e / k);
        const size = 14 + r(4) * 16;
        const spin = (r(5) - 0.5) * 900 * t;
        const star = r(6) > 0.72;
        const fade = clamp(1 - (t - 4.2) / 0.8);
        if (y > S + 60) return null;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${spin})`} opacity={fade}>
            {star ? (
              // 8-bit plus-star
              <path d={`M${-size / 6},${-size / 2}h${size / 3}v${size / 3}h${size / 3}v${size / 3}h${-size / 3}v${size / 3}h${-size / 3}v${-size / 3}h${-size / 3}v${-size / 3}h${size / 3}z`} fill={colors[i % colors.length]} />
            ) : (
              <rect x={-size / 2} y={-size / 4} width={size} height={size / 2} fill={colors[i % colors.length]} />
            )}
          </g>
        );
      })}
    </svg>
  );
}

export default function TenKThankYou(p: P) {
  const frame = useCurrentFrame();
  const end = video.durationInFrames;
  const dark = isDark(p.background);

  const HIT = T.bars(1);
  const SIGN = T.bars(2);
  const BURST2 = T.bars(2) + T.beats(2);

  // Counter rolls up through bar 1 with a beat-synced tick (brief scale pulse per beat).
  const roll = prog(frame, 8, HIT - 44, ease.inOutSoft);
  const value = Math.round(p.count * roll);
  const beatPulse = frame < HIT - 30 ? keys(frame % T.beat, [0, 4, 20], [1.06, 1.06, 1], ease.out) : 1;
  const lift = prog(frame, HIT - 26, 26, ease.inOut); // counter clears the stage just before THANKS lands
  const counterSize = mix(170, 96, lift);
  const counterY = mix(330, 118, lift);

  const flash = keys(frame, [HIT - 2, HIT + 2, HIT + 26], [0, 1, 0], [ease.out, ease.outSoft]);
  const heroIn = prog(frame, HIT, 18, ease.out);
  const heroSize = p.hero.length > 6 ? 170 : 210;
  const heroY = 300;
  const shock = prog(frame, HIT, 56, ease.out);
  const shake = frame >= HIT && frame < HIT + 12 ? Math.sin(frame * 2.9) * (1 - (frame - HIT) / 12) * 9 : 0;
  const push = mix(1, 1.04, prog(frame, 0, end, ease.inOutSoft));
  const outro = prog(frame, end - 30, 30, ease.in);

  const dimT = prog(frame, 20, 70, ease.inOutSoft);
  const dimY = counterY + counterSize * 0.62 + 34;
  const dimHalf = (S / 2 - PAD) * dimT;

  const drift = frame * 0.2;
  const grid: CSSProperties = {
    position: 'absolute',
    inset: -60,
    backgroundImage: [
      `linear-gradient(${hexA(p.accent2, dark ? 0.3 : 0.35)} 2px, transparent 2px)`,
      `linear-gradient(90deg, ${hexA(p.accent2, dark ? 0.3 : 0.35)} 2px, transparent 2px)`,
      `linear-gradient(${hexA(p.accent2, dark ? 0.13 : 0.18)} 1px, transparent 1px)`,
      `linear-gradient(90deg, ${hexA(p.accent2, dark ? 0.13 : 0.18)} 1px, transparent 1px)`,
    ].join(','),
    backgroundSize: '216px 216px, 216px 216px, 43.2px 43.2px, 43.2px 43.2px',
    backgroundPosition: `${drift}px 0, ${drift}px 0, ${drift}px 0, ${drift}px 0`,
    maskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 35%, transparent 100%)',
    WebkitMaskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 35%, transparent 100%)',
  };
  const heroBlock: CSSProperties = { position: 'absolute', left: 0, width: S, top: heroY, textAlign: 'center', fontFamily: FONTS.nabla, fontSize: heroSize, lineHeight: 1, whiteSpace: 'nowrap' };

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, overflow: 'hidden' }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={false}
        lift={dark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.5)'}
        glows={[
          { x: S / 2, y: S * 0.4, size: 1300, color: hexA(p.accent2, dark ? 0.4 : 0.3), opacity: 0.55 + 0.35 * heroIn + 0.08 * Math.sin(frame / 40) },
          { x: S, y: S, size: 1000, color: hexA(p.pop, 0.12), opacity: 0.6 },
        ]}
        grain={0}
        vignette={dark ? 0.45 : 0.1}
      >
        <div style={grid} />
      </Backdrop>

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px ${shake * 0.5}px`, opacity: 1 - outro }}>
        <Dust frame={frame} width={S} height={S} count={36} color={p.accent2} seed={3} speed={0.6} opacity={0.35} maxSize={5} />

        {/* the number, rolling up */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            width: S,
            top: counterY - counterSize / 2,
            textAlign: 'center',
            fontFamily: FONTS.rubikmono,
            fontSize: counterSize,
            lineHeight: 1,
            letterSpacing: '-0.03em',
            scale: String(beatPulse),
            opacity: clamp(prog(frame, 4, 14)),
          }}
        >
          {value.toLocaleString('en-US')}
        </div>
        {/* dimension line measuring the milestone */}
        <svg width={S} height={S} style={{ position: 'absolute', inset: 0 }}>
          <g stroke={p.line} strokeWidth={2.4} fill="none" opacity={clamp(dimT * 3)}>
            <line x1={S / 2 - dimHalf} y1={dimY - 14} x2={S / 2 - dimHalf} y2={dimY + 14} />
            <line x1={S / 2 + dimHalf} y1={dimY - 14} x2={S / 2 + dimHalf} y2={dimY + 14} />
            <line x1={S / 2 - dimHalf} y1={dimY} x2={S / 2 + dimHalf} y2={dimY} />
            <path d={`M${S / 2 - dimHalf + 20},${dimY - 8} L${S / 2 - dimHalf},${dimY} L${S / 2 - dimHalf + 20},${dimY + 8}`} fill={p.line} />
            <path d={`M${S / 2 + dimHalf - 20},${dimY - 8} L${S / 2 + dimHalf},${dimY} L${S / 2 + dimHalf - 20},${dimY + 8}`} fill={p.line} />
          </g>
        </svg>
        <div
          style={{
            position: 'absolute',
            left: 0,
            width: S,
            top: dimY + 26,
            textAlign: 'center',
            fontFamily: FONTS.pressstart,
            fontSize: mix(30, 22, lift),
            textTransform: 'uppercase',
            color: p.accent2,
            opacity: clamp(prog(frame, 50, 20)),
          }}
        >
          {p.countLabel}
        </div>

        {/* bar 1: a pixel tally fills as the number rolls (each cell = 1/60 of the milestone) */}
        {lift < 1 && (
          <div
            style={{
              position: 'absolute',
              left: S / 2 - (12 * 58 - 14) / 2,
              top: 600,
              display: 'grid',
              gridTemplateColumns: 'repeat(12, 44px)',
              gap: 14,
              opacity: (1 - lift) * clamp(prog(frame, 14, 20)),
              translate: `0 ${lift * 40}px`,
            }}
          >
            {Array.from({ length: 60 }, (_, i) => {
              const filled = i < Math.round(roll * 60);
              const last = filled && i === Math.round(roll * 60) - 1;
              return (
                <div
                  key={i}
                  style={{
                    width: 44,
                    height: 44,
                    border: `2px solid ${hexA(p.line, filled ? 1 : 0.35)}`,
                    background: last ? p.pop : filled ? hexA(p.line, 0.88) : 'transparent',
                    boxShadow: filled ? `4px 4px 0 ${hexA('#000000', 0.25)}` : undefined,
                  }}
                />
              );
            })}
          </div>
        )}

        {/* shockwave + hero word */}
        <svg width={S} height={S} style={{ position: 'absolute', inset: 0 }}>
          <circle cx={S / 2} cy={heroY + heroSize / 2} r={420 + shock * 500} fill="none" stroke={p.line} strokeWidth={mix(8, 1, shock)} opacity={frame >= HIT ? (1 - shock) * 0.7 : 0} />
        </svg>
        {frame >= HIT - 2 && (
          <div
            style={{
              ...heroBlock,
              scale: String(mix(1.5, 1, heroIn)),
              opacity: clamp(heroIn * 2),
              filter: heroIn < 1 ? `blur(${(1 - heroIn) * 16}px)` : undefined,
              translate: `0 ${Math.sin(frame / 34) * 5}px`,
            }}
          >
            {p.hero}
          </div>
        )}
        <Glint frame={frame} start={T.bars(3)} dur={44} style={heroBlock}>
          {p.hero}
        </Glint>

        <WordsIn
          text={p.message.toUpperCase()}
          frame={frame}
          start={HIT + 22}
          stagger={4}
          style={{ position: 'absolute', left: PAD, width: S - PAD * 2, top: heroY + heroSize + 50, justifyContent: 'center', textAlign: 'center', fontFamily: FONTS.rubikmono, fontSize: 40, lineHeight: 1.3 }}
        />

        {/* signature row */}
        {(() => {
          const t = prog(frame, SIGN, 30, ease.out);
          return (
            <div
              style={{
                position: 'absolute',
                left: PAD,
                right: PAD,
                bottom: 104,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 24,
                opacity: clamp(t * 1.5),
                translate: `0 ${mix(30, 0, t)}px`,
              }}
            >
              {p.photo && (
                <div style={{ width: 96, height: 96, border: `3px solid ${p.line}`, boxShadow: `6px 6px 0 ${p.pop}`, overflow: 'hidden', flex: 'none' }}>
                  <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              )}
              <div
                style={{
                  fontFamily: FONTS.pressstart,
                  fontSize: p.signature.length > 30 ? 24 : 28,
                  lineHeight: 1.5,
                  padding: '18px 24px',
                  border: `3px solid ${p.line}`,
                  background: hexA(p.surface, 0.9),
                  boxShadow: `8px 8px 0 ${hexA('#000000', 0.3)}`,
                }}
              >
                {p.signature}
              </div>
            </div>
          );
        })()}

        <Confetti frame={frame} start={HIT} count={90} seed={1} p={p} />
        <Confetti frame={frame} start={BURST2} count={40} seed={2} p={p} power={0.8} />
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 36%, ${hexA('#ffffff', flash * 0.85)} 0%, ${hexA(p.pop, flash * 0.35)} 28%, transparent 62%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.06} vignette={dark ? 0.4 : 0.1} frame={frame} />
    </AbsoluteFill>
  );
}
