import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Grain, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, tempo, typed } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Channel Intro',
  category: 'intro',
  description:
    'Neo-brutalist 16:9 intro for a fitness channel: a yellow slab wipes in, a scan line sweeps down and builds a torso from contour slices, the channel name slams on with a hard shadow, then the episode chip, title and an optional host photo land on the beat.',
  tags: ['intro', 'youtube', 'fitness', 'episode', 'neo-brutalist', 'opener'],
};

// 60 fps, 120 BPM: 1 beat = 30 frames, 1 bar = 120 frames. 3 bars = 6 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(3) };

export const schema = z.object({
  brand: text('Channel name').default('Plinth'),
  tagline: text().default('Your body, in 3D. Every week.'),
  episode: text('Episode chip').default('Ep. 14'),
  title: text('Episode title').default('Cutting without losing strength'),
  host: image('Host photo (optional)').default(''),
  hostName: text('Host name').default('with coach Dani Ortega'),
  background: color().default('#FFFDF2'),
  surface: color('Slab').default('#FFE45C'),
  ink: color('Ink').default('#000000'),
  accent: color('Accent').default('#FF5C8A'),
  accent2: color('Scan').default('#5C8AFF'),
  pop: color('Spark').default('#00D1A0'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  blueprint: { background: '#0F3B8C', surface: '#FFFFFF', ink: '#0A1F4D', accent: '#FFDD00', accent2: '#7FB2FF', pop: '#FFDD00' },
  'citrus-pop': { surface: '#FF7A00', background: '#FFF8E1', ink: '#1C2B1A', accent: '#FF3D7F', accent2: '#2BB24C', pop: '#2BB24C', episode: 'Ep. 15', title: 'What a 12-week cut really looks like' },
  memphis: { surface: '#00B3A4', background: '#FFF6E9', ink: '#1A1A2E', accent: '#FFC93C', accent2: '#FF6F91', pop: '#FF6F91', brand: 'Rep Lab', tagline: 'Science-based training, scanned.' },
};

type P = z.infer<typeof schema>;

const NOW: [number, number][] = [[0, 0.2], [0.07, 0.22], [0.14, 0.6], [0.24, 0.98], [0.36, 0.96], [0.5, 0.82], [0.64, 0.64], [0.72, 0.62], [0.84, 0.7], [0.94, 0.7], [1, 0.6]];
const halfW = (t: number) => {
  for (let i = 0; i < NOW.length - 1; i++) {
    const [a, ra] = NOW[i];
    const [b, rb] = NOW[i + 1];
    if (t <= b) {
      const u = (t - a) / (b - a);
      return ra + (rb - ra) * u * u * (3 - 2 * u);
    }
  }
  return NOW[NOW.length - 1][1];
};

const SLAB_W = 1140;
const RINGS = 14;

export default function ChannelIntro(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const end = video.durationInFrames;
  const hasHost = !!p.host;
  const dark = parseInt(p.background.slice(1, 3), 16) < 90;

  // Beats: 0 slab wipe, 1 scan sweep, 3 brand slam, bar 2 episode, bar 3 hold + exit.
  const WIPE = 0;
  const SCAN = T.beats(1);
  const SLAM = T.beats(3);
  const EP = T.bars(1) + T.beats(0.5);
  const TITLE = EP + 14;
  const HOST = T.bars(1) + T.beats(2);
  const EXIT = end - 42;

  const wipe = prog(frame, WIPE, 26, ease.out);
  const slam = prog(frame, SLAM, 14, ease.snap);
  const shakeAmt = keys(frame, [SLAM, SLAM + 2, SLAM + 16], [0, 14, 0], [ease.out, ease.out]);
  const shakeX = Math.sin(frame * 2.9) * shakeAmt;
  const shakeY = Math.cos(frame * 3.7) * shakeAmt;
  const exitWipe = prog(frame, EXIT, 36, ease.inOut);

  // Torso placement on the right.
  const tCx = hasHost ? 1420 : 1530;
  const tTop = 170;
  const tH = 720;
  const tW = tH * 0.34;
  const scanU = prog(frame, SCAN, 60, ease.inOutSoft);
  const scanY = tTop - 30 + scanU * (tH + 60);
  // After the build the scan bar keeps sweeping, once per two beats.
  const liveU = ((frame - (SCAN + 70)) / (T.beat * 2)) % 1;
  const liveY = tTop + 0.05 * tH + Math.max(0, liveU) * tH * 0.92;

  const outline = (() => {
    const N = 40;
    const side = Array.from({ length: N + 1 }, (_, i) => [halfW(i / N) * tW, tTop + (i / N) * tH] as const);
    return `M${side.map(([x, y]) => `${tCx + x},${y}`).join(' L')} L${side
      .slice()
      .reverse()
      .map(([x, y]) => `${tCx - x},${y}`)
      .join(' L')} Z`;
  })();
  // The silhouette fills behind the rings once the sweep has passed.
  const fillIn = prog(frame, SCAN + 50, 20);

  const brandSize = p.brand.length > 8 ? 190 : 250;

  return (
    <AbsoluteFill style={{ background: p.background, color: p.ink, fontFamily: FONTS.spacemono, overflow: 'hidden' }}>
      {/* Paper grid that drifts */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${hexA(p.ink, dark ? 0.12 : 0.07)} 2px, transparent 2px), linear-gradient(90deg, ${hexA(p.ink, dark ? 0.12 : 0.07)} 2px, transparent 2px)`,
          backgroundSize: '60px 60px',
          backgroundPosition: `${-frame * 0.3}px ${-frame * 0.5}px`,
        }}
      />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 40% 60% at ${(tCx / W) * 100}% 50%, ${hexA(p.accent2, 0.2)} 0%, transparent 70%)` }} />

      <AbsoluteFill style={{ translate: `${shakeX}px ${shakeY}px` }}>
        {/* ── Torso on the right, built by the scan ── */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <clipPath id="ci-built">
              <rect x={0} y={0} width={W} height={Math.max(0, scanY)} />
            </clipPath>
          </defs>
          {/* plinth under the torso */}
          <g opacity={prog(frame, SCAN, 20)}>
            <rect x={tCx - 250 + 12} y={tTop + tH + 12} width={500} height={70} fill={p.ink} />
            <rect x={tCx - 250} y={tTop + tH} width={500} height={70} fill={p.surface} stroke={p.ink} strokeWidth={6} />
            {Array.from({ length: 11 }, (_, i) => (
              <line key={i} x1={tCx - 225 + i * 45} y1={tTop + tH} x2={tCx - 225 + i * 45} y2={tTop + tH + (i % 5 === 0 ? 34 : 20)} stroke={p.ink} strokeWidth={4} />
            ))}
          </g>
          <g clipPath="url(#ci-built)">
            <path d={outline} fill={hexA(p.accent, fillIn)} stroke={p.ink} strokeWidth={6} strokeLinejoin="round" />
            {Array.from({ length: RINGS }, (_, i) => {
              const t = 0.08 + (i / (RINGS - 1)) * 0.9;
              const rx = halfW(t) * tW;
              return <ellipse key={i} cx={tCx} cy={tTop + t * tH} rx={rx} ry={rx * 0.2} fill="none" stroke={p.ink} strokeWidth={4} />;
            })}
            <ellipse cx={tCx} cy={tTop + 0.03 * tH} rx={0.2 * tW} ry={0.04 * tW} fill={p.accent} stroke={p.ink} strokeWidth={6} />
          </g>
          {/* the building sweep, then the live sweep */}
          {frame >= SCAN && scanU < 1 && (
            <g>
              <rect x={tCx - 340} y={scanY - 60} width={680} height={60} fill={hexA(p.accent2, 0.25)} />
              <rect x={tCx - 340} y={scanY - 4} width={680} height={8} fill={p.accent2} />
            </g>
          )}
          {frame > SCAN + 70 && frame < EXIT && (
            <g>
              <rect x={tCx - 320} y={liveY - 36} width={640} height={36} fill={hexA(p.accent2, 0.18)} />
              <rect x={tCx - 320} y={liveY - 3} width={640} height={6} fill={p.accent2} />
            </g>
          )}
          {/* measurement callout: waist line + label tick */}
          <g opacity={prog(frame, SLAM + 10, 16)}>
            <line x1={tCx - tW * 0.62 - 40} y1={tTop + 0.72 * tH} x2={tCx + tW * 0.62 + 40} y2={tTop + 0.72 * tH} stroke={p.ink} strokeWidth={5} />
            <circle cx={tCx + tW * 0.62 + 40} cy={tTop + 0.72 * tH} r={12} fill={p.pop} stroke={p.ink} strokeWidth={5} />
          </g>
        </svg>
        {!hasHost && (
          <div
            style={{
              position: 'absolute',
              right: 80,
              top: tTop + 0.72 * tH - 110,
              padding: '8px 16px',
              background: p.background,
              border: `5px solid ${p.ink}`,
              boxShadow: `8px 8px 0 ${p.ink}`,
              fontSize: 44,
              fontWeight: 700,
              whiteSpace: 'nowrap',
              textTransform: 'uppercase',
              opacity: prog(frame, SLAM + 14, 14),
              translate: `${mix(30, 0, prog(frame, SLAM + 14, 20))}px 0`,
            }}
          >
            −6.1 cm
          </div>
        )}

        {/* ── Host photo, hard-shadow print ── */}
        {hasHost && (
          <div
            style={{
              position: 'absolute',
              left: 1500,
              top: 380,
              width: 340,
              height: 440,
              background: '#FFFFFF',
              border: `6px solid ${p.ink}`,
              boxShadow: `16px 16px 0 ${p.ink}`,
              padding: 14,
              boxSizing: 'border-box',
              rotate: `${mix(12, 3, prog(frame, HOST, 24, ease.backOut))}deg`,
              translate: `${mix(520, 0, prog(frame, HOST, 26, ease.out))}px 0`,
            }}
          >
            <Img src={p.host} style={{ width: '100%', height: '84%', objectFit: 'cover', border: `4px solid ${p.ink}`, boxSizing: 'border-box' }} />
            <div style={{ marginTop: 10, fontSize: 22, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#000', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.hostName}</div>
          </div>
        )}

        {/* ── The yellow slab wipes in from the left ── */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: SLAB_W,
            height: H,
            background: p.surface,
            borderRight: `10px solid ${p.ink}`,
            boxShadow: `18px 0 0 ${p.ink}`,
            translate: `${mix(-SLAB_W - 40, 0, wipe) + mix(0, -SLAB_W - 40, exitWipe)}px 0`,
          }}
        >
          {/* ruler ticks along the slab's top and bottom edge */}
          <svg width={SLAB_W} height={H} style={{ position: 'absolute', inset: 0 }}>
            {Array.from({ length: 58 }, (_, i) => {
              const x = i * 20 - ((frame * 0.6) % 20);
              const l = i % 5 === 0 ? 34 : 16;
              return (
                <g key={i} stroke={p.ink} strokeWidth={3}>
                  <line x1={x} y1={0} x2={x} y2={l} />
                  <line x1={x} y1={H} x2={x} y2={H - l} />
                </g>
              );
            })}
          </svg>

          {/* Scan readout: counts up while the torso builds, then settles as a label */}
          <div style={{ position: 'absolute', left: 126, top: 110, display: 'flex', alignItems: 'center', gap: 18, fontSize: 44, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: p.ink, opacity: prog(frame, 6, 14) }}>
            <span style={{ width: 30, height: 30, borderRadius: '50%', background: p.accent, border: `5px solid ${p.ink}`, opacity: Math.floor(frame / 20) % 2 === 0 ? 1 : 0.25 }} />
            {scanU < 1 ? `Scanning ${String(Math.round(scanU * 100)).padStart(3, '0')}%` : 'Scan complete'}
          </div>
          {/* Until the slam, a huge outlined percentage fills the slab */}
          {frame < SLAM + 4 && (
            <div
              style={{
                position: 'absolute',
                left: 110,
                top: 220,
                ...displayFace('archivo'),
                fontSize: 420,
                lineHeight: 1,
                letterSpacing: '-0.05em',
                color: 'transparent',
                WebkitTextStroke: `6px ${p.ink}`,
                opacity: prog(frame, 10, 20) * (1 - prog(frame, SLAM - 4, 8)),
                whiteSpace: 'nowrap',
              }}
            >
              {Math.round(scanU * 100)}%
            </div>
          )}

          {/* Brand slam */}
          <div
            style={{
              position: 'absolute',
              left: 120,
              top: 250,
              ...displayFace('archivo'),
              fontSize: brandSize,
              lineHeight: 0.9,
              letterSpacing: '-0.05em',
              textTransform: 'uppercase',
              color: p.ink,
              textShadow: `${mix(0, 14, slam)}px ${mix(0, 14, slam)}px 0 ${p.accent}`,
              scale: String(mix(1.6, 1, slam)),
              transformOrigin: 'left center',
              filter: slam < 1 ? `blur(${(1 - slam) * 14}px)` : undefined,
              opacity: clamp(slam * 3),
              whiteSpace: 'nowrap',
            }}
          >
            {p.brand}
          </div>
          {/* Tagline types on */}
          <div style={{ position: 'absolute', left: 126, top: 250 + brandSize * 0.98, fontSize: 48, fontWeight: 700, color: p.ink, whiteSpace: 'nowrap' }}>
            {typed(frame, SLAM + 16, FPS, 34, p.tagline)}
            <span style={{ opacity: frame > SLAM + 10 && Math.floor(frame / 15) % 2 === 0 ? 1 : 0 }}>▌</span>
          </div>

          {/* Episode chip + title */}
          <div
            style={{
              position: 'absolute',
              left: 126,
              top: 730,
              padding: '10px 24px',
              background: p.accent,
              border: `6px solid ${p.ink}`,
              boxShadow: `10px 10px 0 ${p.ink}`,
              ...displayFace('archivo'),
              fontSize: 48,
              textTransform: 'uppercase',
              color: p.ink,
              scale: String(prog(frame, EP, 18, ease.backOut)),
              opacity: clamp(prog(frame, EP, 8)),
              rotate: '-2deg',
              whiteSpace: 'nowrap',
            }}
          >
            {p.episode}
          </div>
          <WordsIn
            text={p.title}
            frame={frame}
            start={TITLE}
            stagger={5}
            style={{ position: 'absolute', left: 126, top: 840, width: SLAB_W - 220, fontSize: p.title.length > 34 ? 46 : 54, fontWeight: 700, textTransform: 'uppercase', color: p.ink, lineHeight: 1.15 }}
          />
        </div>

        {/* Square shockwave off the slam */}
        {frame >= SLAM && prog(frame, SLAM, 44) < 1 && (
          <div
            style={{
              position: 'absolute',
              left: 120 - mix(0, 160, prog(frame, SLAM, 44)),
              top: 250 - mix(0, 160, prog(frame, SLAM, 44)),
              width: 900 + mix(0, 320, prog(frame, SLAM, 44)),
              height: brandSize + mix(0, 320, prog(frame, SLAM, 44)),
              border: `${mix(10, 2, prog(frame, SLAM, 44))}px solid ${p.ink}`,
              opacity: 1 - prog(frame, SLAM, 44),
            }}
          />
        )}

        {/* Exit: an accent panel wipes up over everything on the last beats */}
        <div style={{ position: 'absolute', left: 0, top: H * (1 - exitWipe), width: W, height: H, background: p.accent, borderTop: `10px solid ${p.ink}` }} />
        {exitWipe > 0.6 && (
          <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', ...displayFace('archivo'), fontSize: 120, letterSpacing: '-0.04em', textTransform: 'uppercase', color: p.ink, opacity: prog(frame, EXIT + 22, 12) }}>
            {p.brand}
          </div>
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        <Grain opacity={0.06} frame={frame} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
