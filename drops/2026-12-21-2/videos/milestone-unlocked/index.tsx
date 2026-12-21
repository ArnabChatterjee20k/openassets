import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Grain, clamp, displayFace, ease, hexA, keys, mix, prog, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Milestone Unlocked',
  category: 'milestone',
  description:
    'Shareable 9:16 story for a fitness milestone: scan slices stack into a torso, "WEEK 12" stamps in, then the big number slams onto a brutalist slab and counts down to your result. Stat chips, an optional progress photo and the next-scan CTA land on the beat.',
  tags: ['milestone', 'fitness', 'story', 'progress', 'neo-brutalist', 'results'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120 frames. 4 bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('Milestone unlocked'),
  week: text('Stamp').default('Week 12'),
  value: text('Big number').default('−6.1'),
  unit: text('Unit').default('cm'),
  metric: text('What changed').default('off your waist'),
  stat1: text('Stat 1').default('Shoulders +2.4 cm'),
  stat2: text('Stat 2').default('12-week scan streak'),
  cta: text('Call to action').default('Scan #13 due Mon 29 Dec'),
  photo: image('Progress photo (optional)').default(''),
  background: color().default('#FFFDF2'),
  surface: color('Slab').default('#FFE45C'),
  ink: color('Ink').default('#000000'),
  accent: color('Now').default('#FF5C8A'),
  accent2: color('Before / scan').default('#5C8AFF'),
  pop: color('Spark').default('#00D1A0'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  strength: { eyebrow: 'New personal record', week: 'Week 20', value: '+12.5', unit: 'kg', metric: 'on your deadlift', stat1: 'Back width +1.8 cm', stat2: '20-week scan streak', cta: 'Log it in Plinth' },
  acid: { background: '#0B0B0B', surface: '#C6FF00', ink: '#F0FFE0', accent: '#FF00E5', accent2: '#00F0FF', pop: '#C6FF00' },
  bauhaus: { background: '#F2EBDD', surface: '#F2B90F', ink: '#111111', accent: '#D9381E', accent2: '#1D4E9E', pop: '#F2B90F', week: 'Day 90', value: '−4.3', metric: 'off your hips' },
};

type P = z.infer<typeof schema>;

// Torso half-width by height (0 = neck, 1 = hips).
const NOW: [number, number][] = [[0, 0.2], [0.07, 0.22], [0.14, 0.6], [0.24, 0.98], [0.36, 0.96], [0.5, 0.82], [0.64, 0.64], [0.72, 0.62], [0.84, 0.7], [0.94, 0.7], [1, 0.6]];
const BEFORE: [number, number][] = [[0, 0.2], [0.07, 0.22], [0.14, 0.54], [0.24, 0.86], [0.36, 0.94], [0.5, 0.98], [0.64, 0.98], [0.72, 0.96], [0.84, 0.88], [0.94, 0.78], [1, 0.66]];
const halfW = (prof: [number, number][], t: number) => {
  for (let i = 0; i < prof.length - 1; i++) {
    const [a, ra] = prof[i];
    const [b, rb] = prof[i + 1];
    if (t <= b) {
      const u = (t - a) / (b - a);
      return ra + (rb - ra) * u * u * (3 - 2 * u);
    }
  }
  return prof[prof.length - 1][1];
};
const RINGS = 12;

/** The scan-slice torso: rings stack up one by one, a scan bar keeps sweeping it. */
function Torso({ frame, p, cx, top, h, w }: { frame: number; p: P; cx: number; top: number; h: number; w: number }) {
  const sw = 6;
  const ghost = prog(frame, T.beats(2.5), 30);
  const outline = (prof: [number, number][]) => {
    const N = 40;
    const side = Array.from({ length: N + 1 }, (_, i) => [halfW(prof, i / N) * w, top + (i / N) * h] as const);
    return `M${side.map(([x, y]) => `${cx + x},${y}`).join(' L')} L${side
      .slice()
      .reverse()
      .map(([x, y]) => `${cx - x},${y}`)
      .join(' L')} Z`;
  };
  const allIn = prog(frame, RINGS * 7 - 6, 20);
  // Scan bar: sweeps the torso once per beat-pair after the build.
  const sweepU = ((frame - 100) / (T.beat * 2)) % 1;
  const sweepY = top + h * (0.05 + Math.max(0, sweepU) * 0.92);
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      {/* Week 1 ghost, wider at the waist, dashed */}
      <path d={outline(BEFORE)} fill={hexA(p.accent2, 0.14 * ghost)} stroke={p.accent2} strokeWidth={sw * 0.8} strokeDasharray="14 12" opacity={ghost} strokeDashoffset={-frame * 0.6} />
      {/* Body silhouette fills in once all rings have landed */}
      <path d={outline(NOW)} fill={p.accent} stroke={p.ink} strokeWidth={sw} strokeLinejoin="round" opacity={allIn} />
      {Array.from({ length: RINGS }, (_, i) => {
        // Bottom ring first: the scan builds the body upward.
        const k = RINGS - 1 - i;
        const t = 0.08 + (i / (RINGS - 1)) * 0.9;
        const at = 6 + k * 7;
        const s = prog(frame, at, 16, ease.backOut);
        const rx = halfW(NOW, t) * w * s;
        const y = top + t * h + (1 - prog(frame, at, 14)) * 40;
        return (
          <g key={i} opacity={clamp(s * 2)}>
            <ellipse cx={cx} cy={y} rx={rx} ry={rx * 0.2} fill={hexA(p.accent, 1 - allIn)} stroke={p.ink} strokeWidth={sw * 0.75} />
          </g>
        );
      })}
      {/* neck cap */}
      <ellipse cx={cx} cy={top + h * 0.03} rx={0.2 * w} ry={0.04 * w} fill={p.accent} stroke={p.ink} strokeWidth={sw} opacity={allIn} />
      {/* live scan bar */}
      {frame > 100 && (
        <g>
          <rect x={cx - w * 1.3} y={sweepY - 3} width={w * 2.6} height={6} fill={p.accent2} />
          <rect x={cx - w * 1.3} y={sweepY - 40} width={w * 2.6} height={40} fill={hexA(p.accent2, 0.18)} />
        </g>
      )}
    </svg>
  );
}

/** Flat neo-brutalist slab: hard outline + offset ink shadow. */
function Slab({ style, bg, ink, off = 14, children }: { style: CSSProperties; bg: string; ink: string; off?: number; children?: ReactNode }) {
  return <div style={{ position: 'absolute', background: bg, border: `6px solid ${ink}`, boxShadow: `${off}px ${off}px 0 ${ink}`, boxSizing: 'border-box', ...style }}>{children}</div>;
}

function formatCount(target: string, t: number) {
  const n = parseFloat(target.replace('−', '-').replace(',', '.'));
  if (!Number.isFinite(n)) return target;
  const decimals = (target.split(/[.,]/)[1] ?? '').length;
  const v = n * t;
  const abs = Math.abs(v).toFixed(decimals);
  const sign = target.trim().startsWith('+') ? '+' : n < 0 ? '−' : '';
  return sign + abs;
}

export default function MilestoneUnlocked(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const HIT = T.bars(1);
  const end = video.durationInFrames;
  const hasPhoto = !!p.photo;
  const dark = parseInt(p.background.slice(1, 3), 16) < 90;

  // Camera: slow push, shake on the stamp and the hit.
  const shakeAmt = keys(frame, [T.beats(3), T.beats(3) + 2, T.beats(3) + 12], [0, 10, 0], [ease.out, ease.out]) + keys(frame, [HIT, HIT + 2, HIT + 16], [0, 18, 0], [ease.out, ease.out]);
  const shakeX = Math.sin(frame * 2.7) * shakeAmt;
  const shakeY = Math.cos(frame * 3.3) * shakeAmt;
  const push = mix(1, 1.04, prog(frame, 0, end, ease.inOutSoft));

  // Torso moves from hero (bar 1) to the upper half (after the hit).
  const move = prog(frame, HIT - 6, 34, ease.inOut);
  const tH = mix(760, 520, move);
  const tW = tH * 0.36;
  const tCx = mix(540, hasPhoto ? 340 : 540, move);
  const tTop = mix(560, 440, move);

  // Stamp.
  const STAMP = T.beats(3);
  const stampIn = prog(frame, STAMP, 14, ease.snap);
  // Big number slab.
  const slabIn = prog(frame, HIT, 22, ease.out);
  const count = prog(frame, HIT + 8, 46, ease.out);
  // Bar 3: stats + photo. Bar 4: spark + CTA.
  const S1 = T.bars(2);
  const S2 = T.bars(2) + T.beat;
  const SPARK = T.bars(3);
  const CTA = T.bars(3) + T.beats(0.5);
  const exit = prog(frame, end - 36, 36, ease.in);
  const flash = keys(frame, [HIT - 2, HIT + 1, HIT + 14], [0, 1, 0], [ease.out, ease.outSoft]);

  const valueSize = p.value.length > 5 ? 220 : 280;

  return (
    <AbsoluteFill style={{ background: p.background, color: p.ink, fontFamily: FONTS.spacemono, overflow: 'hidden' }}>
      {/* Paper: drifting dot grid + a ruler down the left edge */}
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(circle, ${hexA(p.ink, dark ? 0.25 : 0.16)} 2.2px, transparent 3.2px)`,
          backgroundSize: '44px 44px',
          backgroundPosition: `0px ${-frame * 0.4}px`,
        }}
      />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 45% at 50% 42%, ${hexA(p.accent2, 0.16)} 0%, transparent 70%)` }} />

      <AbsoluteFill style={{ scale: String(push), translate: `${shakeX}px ${shakeY + exit * 120}px`, opacity: 1 - exit }}>
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          {Array.from({ length: 48 }, (_, i) => {
            const y = 120 + i * 36 - ((frame * 0.8) % 36);
            return <line key={i} x1={0} y1={y} x2={i % 5 === 0 ? 44 : 24} y2={y} stroke={p.ink} strokeWidth={3} opacity={0.55} />;
          })}
        </svg>

        {/* Square shockwaves on the hit: brutalist, not soft */}
        {[0, 8].map((d) => {
          const s = prog(frame, HIT + d, 50, ease.out);
          if (frame < HIT + d || s >= 1) return null;
          const size = mix(300, 1700, s);
          return <div key={d} style={{ position: 'absolute', left: 540 - size / 2, top: 1250 - size / 2, width: size, height: size, border: `${mix(14, 2, s)}px solid ${d ? p.accent2 : p.ink}`, opacity: 1 - s, rotate: `${mix(0, 12, s)}deg` }} />;
        })}

        <Torso frame={frame} p={p} cx={tCx} top={tTop} h={tH} w={tW} />

        {/* Optional progress photo: a hard-shadow print beside the torso */}
        {hasPhoto && (
          <div
            style={{
              position: 'absolute',
              left: 600,
              top: 450,
              width: 380,
              height: 500,
              rotate: `${mix(14, 4, prog(frame, HIT + 10, 30, ease.backOut))}deg`,
              translate: `${mix(500, 0, prog(frame, HIT + 10, 30, ease.out))}px 0`,
              background: '#FFFFFF',
              border: `6px solid ${p.ink}`,
              boxShadow: `16px 16px 0 ${p.ink}`,
              padding: 16,
              boxSizing: 'border-box',
            }}
          >
            <Img src={p.photo} style={{ width: '100%', height: '82%', objectFit: 'cover', border: `4px solid ${p.ink}`, boxSizing: 'border-box' }} />
            <div style={{ marginTop: 12, fontSize: 30, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#000' }}>{p.week}</div>
          </div>
        )}

        {/* Eyebrow */}
        <div style={{ position: 'absolute', top: 150, width: W, display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              padding: '10px 26px',
              background: p.ink,
              color: p.background,
              fontSize: 40,
              fontWeight: 700,
              letterSpacing: '0.24em',
              textTransform: 'uppercase',
              opacity: prog(frame, 4, 16),
              clipPath: `inset(0 ${(1 - prog(frame, 4, 26, ease.out)) * 100}% 0 0)`,
            }}
          >
            {p.eyebrow}
          </div>
        </div>

        {/* WEEK stamp slams in on beat 4 */}
        <div style={{ position: 'absolute', top: 250, width: W, display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
          <div
            style={{
              ...displayFace('archivo'),
              fontSize: p.week.length > 8 ? 130 : 160,
              lineHeight: 1,
              letterSpacing: '-0.04em',
              textTransform: 'uppercase',
              padding: '10px 36px 18px',
              background: p.surface,
              color: dark ? p.background : p.ink,
              border: `8px solid ${p.ink}`,
              boxShadow: `${mix(0, 18, stampIn)}px ${mix(0, 18, stampIn)}px 0 ${p.ink}`,
              rotate: `${mix(-14, -3, stampIn)}deg`,
              scale: String(mix(1.8, 1, stampIn)),
              opacity: clamp(stampIn * 3),
              whiteSpace: 'nowrap',
            }}
          >
            {p.week}
          </div>
        </div>

        {/* The big number slab */}
        <Slab
          bg={p.ink}
          ink={p.accent}
          off={mix(0, 22, slabIn)}
          style={{ left: 80, width: 920, top: 1050, height: 400, translate: `0 ${mix(1000, 0, slabIn)}px`, opacity: frame < HIT ? 0 : 1, rotate: `${mix(6, 0, slabIn)}deg`, padding: '28px 48px', border: `8px solid ${p.accent}` }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 20, color: p.background }}>
            <span style={{ ...displayFace('archivo'), fontSize: valueSize, lineHeight: 1, letterSpacing: '-0.05em', color: p.surface }}>{formatCount(p.value, count)}</span>
            <span style={{ ...displayFace('archivo'), fontSize: 100, textTransform: 'uppercase', color: p.background }}>{p.unit}</span>
          </div>
          <div style={{ marginTop: 18, fontSize: 46, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: p.background, opacity: prog(frame, HIT + 30, 16) }}>{p.metric}</div>
        </Slab>

        {/* Bar 4 moment: a "PR!" starburst stamps onto the slab's corner */}
        {frame >= SPARK && (
          <div style={{ position: 'absolute', left: 860, top: 1000, width: 0, height: 0, scale: String(prog(frame, SPARK, 18, ease.backOut)) }}>
            <svg width={260} height={260} viewBox="-130 -130 260 260" style={{ position: 'absolute', left: -130, top: -130, overflow: 'visible' }}>
              <polygon
                transform={`rotate(${(frame - SPARK) * 0.6})`}
                points={Array.from({ length: 24 }, (_, i) => {
                  const a = (i / 24) * Math.PI * 2;
                  const r = i % 2 ? 78 : 118;
                  return `${Math.cos(a) * r},${Math.sin(a) * r}`;
                }).join(' ')}
                fill={p.pop}
                stroke={p.ink}
                strokeWidth={7}
                strokeLinejoin="round"
              />
            </svg>
            <div style={{ position: 'absolute', left: -100, width: 200, top: -40, textAlign: 'center', ...displayFace('archivo'), fontSize: 66, lineHeight: 1.2, color: p.ink, rotate: '-10deg' }}>PR!</div>
          </div>
        )}
        {/* Expanding square echo of the spark */}
        {frame >= SPARK && prog(frame, SPARK, 40) < 1 && (
          <div style={{ position: 'absolute', left: 860 - mix(60, 420, prog(frame, SPARK, 40)), top: 1000 - mix(60, 420, prog(frame, SPARK, 40)), width: mix(120, 840, prog(frame, SPARK, 40)), height: mix(120, 840, prog(frame, SPARK, 40)), border: `${mix(10, 2, prog(frame, SPARK, 40))}px solid ${p.pop}`, opacity: 1 - prog(frame, SPARK, 40), rotate: '45deg' }} />
        )}

        {/* Stat chips on the beats of bar 3 */}
        {[
          { label: p.stat1, at: S1, y: 1500, dot: p.accent },
          { label: p.stat2, at: S2, y: 1600, dot: p.pop },
        ].map((c, i) =>
          c.label ? (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: i ? undefined : 80,
                right: i ? 80 : undefined,
                top: c.y,
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                padding: '16px 26px',
                background: p.background,
                border: `5px solid ${p.ink}`,
                boxShadow: `10px 10px 0 ${p.ink}`,
                fontSize: 44,
                fontWeight: 700,
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
                scale: String(prog(frame, c.at, 18, ease.backOut)),
                opacity: clamp(prog(frame, c.at, 8)),
                rotate: `${i ? 1.5 : -1.5}deg`,
              }}
            >
              <span style={{ width: 26, height: 26, borderRadius: '50%', background: c.dot, border: `4px solid ${p.ink}` }} />
              {c.label}
            </div>
          ) : null,
        )}

        {/* CTA */}
        <div style={{ position: 'absolute', top: 1720, width: W, display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              padding: '22px 40px',
              background: p.accent,
              color: p.ink,
              border: `6px solid ${p.ink}`,
              boxShadow: `12px 12px 0 ${p.ink}`,
              fontSize: 44,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              whiteSpace: 'nowrap',
              scale: String(prog(frame, CTA, 20, ease.backOut)),
              opacity: clamp(prog(frame, CTA, 8)),
            }}
          >
            {p.cta} →
          </div>
        </div>
      </AbsoluteFill>

      {/* Hit flash: a flat block of the slab colour, multiplied, for a print feel */}
      <AbsoluteFill style={{ background: p.surface, opacity: flash * 0.55, mixBlendMode: dark ? 'screen' : 'multiply' }} />
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        <Grain opacity={0.06} frame={frame} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
