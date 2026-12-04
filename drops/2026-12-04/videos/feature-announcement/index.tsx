import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, FilmOverlay, Glint, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Feature Announcement',
  category: 'announcement',
  description:
    'Announce a new feature: crates trundle down a green belt, a "NEW" stamp slams on the beat, the feature name sweeps in, then the belt splits into three lines while benefit chips pop and the CTA lands.',
  tags: ['announcement', 'feature', 'release', 'saas', 'product update'],
};

// 60 fps on a 120 BPM grid: beat = 30 frames, bar = 120. Five bars = 10 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  teaser: text('Opening line').default('Something new is rolling down the line…'),
  eyebrow: text().default('Millrun 2.0 · Dec 4'),
  titleA: text('Title').default('Parallel'),
  titleB: text('Title (italic, accent)').default('Lines'),
  subtitle: text().default('Run three agent lines side by side. Same queue, a third of the wait.'),
  stamp: text('Stamp').default('NEW'),
  chip1: text('Chip 1').default('3× more PRs a day'),
  chip2: text('Chip 2').default('Auto-merge on green'),
  chip3: text('Chip 3').default('Budgets per line'),
  cta: text('Call to action').default('Try it today  →  millrun.dev/2.0'),
  note: text('Handwritten note').default('one queue, three lines!'),
  screenshot: image('Screenshot (optional)').default(''),
  background: color().default('#FFF8E1'),
  surface: color('Panel').default('#FFE9A8'),
  ink: color('Ink').default('#1C2B1A'),
  accent: color('Accent (crates)').default('#FF7A00'),
  accent2: color('Belt').default('#2BB24C'),
  pop: color('Stamp').default('#FF3D7F'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'mid-century': { background: '#F4E9D8', surface: '#E6D3B3', ink: '#2E2A24', accent: '#D96C3D', accent2: '#2C7873', pop: '#E9B44C' },
  'night-shift': { background: '#0E1A14', surface: '#18291F', ink: '#EAF2DC', accent: '#FF9F43', accent2: '#B5E550', pop: '#FF3D7F', eyebrow: 'Millrun 2.1 · Overnight runs', titleA: 'Night', titleB: 'Shift', subtitle: 'Queue tickets at 6 pm. Wake up to merged, tested pull requests.', chip1: 'Runs 7 pm – 7 am', chip2: 'Morning digest', chip3: 'Pager only on red', note: 'shipping while you sleep' },
  bauhaus: { background: '#F2EBDD', surface: '#E4D9C4', ink: '#111111', accent: '#D9381E', accent2: '#1D4E9E', pop: '#F2B90F', titleA: 'Test', titleB: 'Bench', eyebrow: 'New station', subtitle: 'A dedicated agent that writes and runs tests before anything merges.', chip1: '92% coverage', chip2: 'Flaky-test triage', chip3: 'Runs in 4 min', note: 'nothing merges red' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
};

// Beats
const SPLIT = T.bars(2); // bar 3: the belt splits
const HIT = T.bars(1); // bar 2 downbeat: stamp + title
const CTA = T.bars(3); // bar 4
const END = video.durationInFrames;
const OUT = END - 42;

// Belt geometry
const TRUNK_END = 820;
const BRANCH = 92; // vertical spread of the three branches
const CRATE = 66;
const GAP = 210;
const SPEED = 4.2;

/** Point on the belt: trunk (x < TRUNK_END) then a smooth branch k ∈ {-1, 0, 1}. */
function beltPoint(x: number, y0: number, k: number, split: number): [number, number] {
  if (x <= TRUNK_END) return [x, y0];
  const u = clamp((x - TRUNK_END) / 520);
  const s = u * u * (3 - 2 * u);
  // branches fan downward only, so nothing rises into the copy above
  return [x, y0 + (k + 1) * BRANCH * split * s];
}

function Belt({ p, frame, y0, split, enter }: { p: P; frame: number; y0: number; split: number; enter: number }) {
  const W = 1920;
  const paths = [-1, 0, 1].map((k) => {
    const pts: string[] = [];
    for (let x = -80; x <= W + 80; x += 20) {
      const [px, py] = beltPoint(x, y0, k, split);
      pts.push(`${px},${py}`);
    }
    return `M${pts.join(' L')}`;
  });
  const dash = -frame * SPEED;
  const total = W + 400;
  const crates = Array.from({ length: 12 }, (_, i) => {
    const x = ((frame * SPEED + i * GAP) % total) - 160;
    const k = [0, -1, 1][i % 3];
    const [cx, cy] = beltPoint(x, y0, k, split);
    // slope of the branch for a little tilt
    const [, cy2] = beltPoint(x + 10, y0, k, split);
    const tilt = Math.atan2(cy2 - cy, 10) * (180 / Math.PI);
    return { cx, cy, tilt, i };
  });
  return (
    <svg width={W} height={1080} style={{ position: 'absolute', left: 0, top: 0, translate: `${mix(-W, 0, enter)}px 0`, overflow: 'visible' }}>
      {/* legs */}
      {[110, 780].map((x) => (
        <rect key={x} x={x - 8} y={y0 + 20} width={16} height={1080 - y0} rx={5} fill={p.ink} />
      ))}
      {paths.map((d, i) => (
        <g key={i}>
          <path d={d} fill="none" stroke={p.ink} strokeWidth={58} strokeLinecap="round" strokeLinejoin="round" />
          <path d={d} fill="none" stroke={p.accent2} strokeWidth={44} strokeLinecap="round" strokeLinejoin="round" />
          <path d={d} fill="none" stroke={p.ink} strokeOpacity={0.45} strokeWidth={9} strokeDasharray="2 34" strokeDashoffset={dash} strokeLinecap="round" />
        </g>
      ))}
      {crates.map(({ cx, cy, tilt, i }) => (
        <g key={i} transform={`translate(${cx} ${cy - 22}) rotate(${tilt + (i % 2 ? -3 : 2)})`}>
          <rect x={-CRATE / 2 + 7} y={-CRATE + 7} width={CRATE} height={CRATE} rx={11} fill={p.ink} />
          <rect x={-CRATE / 2} y={-CRATE} width={CRATE} height={CRATE} rx={11} fill={p.accent} stroke={p.ink} strokeWidth={5} />
          <rect x={-8} y={-CRATE} width={16} height={CRATE} fill={isDark(p.background) ? p.ink : p.background} stroke={p.ink} strokeWidth={4} />
        </g>
      ))}
    </svg>
  );
}

function Chip({ label, frame, at, p, fs }: { label: string; frame: number; at: number; p: P; fs: number }) {
  if (!label) return null;
  const t = prog(frame, at, 24, ease.backOut);
  const dark = isDark(p.background);
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 16,
        padding: '16px 30px',
        borderRadius: 999,
        background: dark ? p.surface : p.background,
        border: `5px solid ${p.ink}`,
        boxShadow: `7px 7px 0 ${p.ink}`,
        fontFamily: FONTS.outfit,
        fontWeight: 800,
        fontSize: fs,
        color: p.ink,
        whiteSpace: 'nowrap',
        scale: String(mix(0.4, 1, t)),
        opacity: clamp(prog(frame, at, 8)),
        rotate: `${mix(-8, 0, t)}deg`,
      }}
    >
      <span style={{ width: 22, height: 22, borderRadius: 99, background: p.accent2, border: `4px solid ${p.ink}` }} />
      {label}
    </div>
  );
}

export default function FeatureAnnouncement(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = isDark(p.background);
  const hasImg = !!p.screenshot;

  const enter = prog(frame, 0, 40, ease.out);
  const split = prog(frame, SPLIT, 50, ease.inOutSoft);
  const out = prog(frame, OUT, 42, ease.in);
  const push = mix(1, 1.04, prog(frame, 0, END, ease.inOutSoft));
  // Stamp impact: drops from big, a little camera shake after.
  const stampT = prog(frame, HIT - 8, 10, ease.in);
  const shakeAmt = frame >= HIT ? Math.exp(-(frame - HIT) / 6) * 10 : 0;
  const shake = `${Math.sin(frame * 2.3) * shakeAmt}px ${Math.cos(frame * 1.7) * shakeAmt}px`;
  const ring = prog(frame, HIT, 40, ease.out);

  const TITLE = Math.max(p.titleA.length + p.titleB.length, 8) > 14 ? 150 : 188;
  const align = hasImg ? 'flex-start' : 'center';
  const colX = hasImg ? 120 : 0;
  const colW = hasImg ? 900 : W;
  const titleTop = hasImg ? 210 : 175;
  const beltY = 836;
  const stampX = hasImg ? colX + 820 : W / 2 + Math.min(720, (p.titleA.length + p.titleB.length + 1) * TITLE * 0.27);
  const stampY = titleTop + 10;
  const titleStyle = {
    ...displayFace('fraunces'),
    fontSize: TITLE,
    lineHeight: 1,
    letterSpacing: '-0.035em',
    whiteSpace: 'nowrap' as const,
    color: p.ink,
  };

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink, fontFamily: FONTS.outfit }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.08 : 0.15, size: 44, y: -frame * 0.15, color: dark ? '234,242,220' : '28,43,26' }}
        lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.6)'}
        glows={[
          { x: W * 0.5, y: H * 0.3, size: 1500, color: hexA(p.accent, dark ? 0.3 : 0.2), opacity: 0.7 + 0.2 * Math.sin(frame / 40) },
          { x: W * 0.15, y: H * 0.95, size: 1100, color: hexA(p.accent2, dark ? 0.25 : 0.18), opacity: 0.8 },
        ]}
        grain={0}
        vignette={dark ? 0.5 : 0.12}
      />

      <AbsoluteFill style={{ scale: String(push), translate: shake }}>
        {/* Vintage crate-label sunburst behind the title, slowly turning */}
        <div
          style={{
            position: 'absolute',
            left: (hasImg ? colX + 380 : W / 2) - 900,
            top: titleTop + 90 - 900,
            width: 1800,
            height: 1800,
            borderRadius: '50%',
            background: `repeating-conic-gradient(from ${frame * 0.12}deg, ${hexA(p.surface, dark ? 0.55 : 0.9)} 0deg 7deg, transparent 7deg 15deg)`,
            maskImage: 'radial-gradient(circle, black 8%, transparent 52%)',
            WebkitMaskImage: 'radial-gradient(circle, black 8%, transparent 52%)',
            opacity: prog(frame, 10, 60) * (1 - out),
          }}
        />

        <Belt p={p} frame={frame} y0={beltY} split={split} enter={enter} />

        {/* Handwritten note on the split, with a drawn arrow */}
        {p.note && (
          <div
            style={{
              position: 'absolute',
              left: TRUNK_END - 560,
              top: beltY + 60,
              fontFamily: FONTS.caveat,
              fontWeight: 700,
              fontSize: 58,
              color: p.ink,
              rotate: '-4deg',
              opacity: prog(frame, SPLIT + 40, 20) * (1 - out),
              translate: `0 ${mix(16, 0, prog(frame, SPLIT + 40, 24))}px`,
              whiteSpace: 'nowrap',
            }}
          >
            {p.note}
            {/* arrow from the end of the note up to the split point */}
            <svg width={160} height={110} style={{ position: 'absolute', right: -150, top: -40, overflow: 'visible' }}>
              <path d="M 6 70 C 60 72 100 50 118 6" fill="none" stroke={p.ink} strokeWidth={5} strokeLinecap="round" strokeDasharray={200} strokeDashoffset={200 * (1 - prog(frame, SPLIT + 46, 20, ease.inOut))} />
              <path d="M 98 18 L 118 4 L 126 28" fill="none" stroke={p.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={prog(frame, SPLIT + 62, 6)} />
            </svg>
          </div>
        )}

        {/* Bar 1 teaser: words roll in, then lift away just before the stamp */}
        {frame < HIT && p.teaser && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              width: W,
              top: 380,
              display: 'flex',
              justifyContent: 'center',
              opacity: 1 - prog(frame, HIT - 16, 14, ease.in),
              translate: `0 ${-prog(frame, HIT - 16, 14, ease.in) * 50}px`,
              filter: `blur(${prog(frame, HIT - 16, 14, ease.in) * 12}px)`,
            }}
          >
            <WordsIn
              text={p.teaser}
              frame={frame}
              start={12}
              stagger={5}
              dur={26}
              style={{ ...displayFace('fraunces', { italic: true, weight: 600 }), fontStyle: 'italic', fontSize: 88, letterSpacing: '-0.03em', justifyContent: 'center', maxWidth: 1820 }}
            />
          </div>
        )}

        {/* Copy column */}
        <div style={{ position: 'absolute', left: colX, width: colW, top: titleTop - 90, display: 'flex', flexDirection: 'column', alignItems: align, opacity: 1 - out, translate: `0 ${-out * 40}px` }}>
          {/* Eyebrow chip */}
          <div
            style={{
              fontFamily: FONTS.caveat,
              fontWeight: 700,
              fontSize: 54,
              padding: '0 26px 6px',
              borderRadius: 16,
              background: p.surface,
              border: `4px solid ${p.ink}`,
              rotate: '-2deg',
              opacity: prog(frame, T.beats(2), 16),
              translate: `0 ${mix(-30, 0, prog(frame, T.beats(2), 24, ease.backOut))}px`,
            }}
          >
            {p.eyebrow}
          </div>

          {/* Title */}
          <div style={{ position: 'relative', marginTop: 18, height: TITLE * 1.15 }}>
            {frame >= HIT - 2 && (
              <>
                <SweepReveal frame={frame} start={HIT} dur={30} style={titleStyle}>
                  {p.titleA} <span style={{ ...displayFace('fraunces', { italic: true }), fontStyle: 'italic', color: p.accent, textShadow: `6px 6px 0 ${p.ink}` }}>{p.titleB}</span>
                </SweepReveal>
                <div style={{ position: 'absolute', inset: 0 }}>
                  <Glint frame={frame} start={CTA} dur={44} style={titleStyle}>
                    {p.titleA} {p.titleB}
                  </Glint>
                </div>
              </>
            )}
          </div>

          <WordsIn
            text={p.subtitle}
            frame={frame}
            start={HIT + 26}
            stagger={3}
            style={{ maxWidth: hasImg ? 860 : 1640, justifyContent: align, textAlign: hasImg ? 'left' : 'center', fontSize: 48, lineHeight: 1.3, fontWeight: 500, marginTop: 14 }}
          />

          {/* Benefit chips land on the beats of bar 3 */}
          <div style={{ display: 'flex', gap: 26, marginTop: 34, flexWrap: 'wrap', justifyContent: align, maxWidth: hasImg ? 900 : 1700 }}>
            <Chip label={p.chip1} frame={frame} at={SPLIT + T.beats(1)} p={p} fs={44} />
            <Chip label={p.chip2} frame={frame} at={SPLIT + T.beats(2)} p={p} fs={44} />
            <Chip label={p.chip3} frame={frame} at={SPLIT + T.beats(3)} p={p} fs={44} />
          </div>
        </div>

        {/* Optional screenshot on a lemon card, right column */}
        {hasImg && (
          <div
            style={{
              position: 'absolute',
              left: 1100,
              top: 150,
              width: 700,
              height: 460,
              borderRadius: 32,
              background: p.surface,
              border: `6px solid ${p.ink}`,
              boxShadow: `14px 14px 0 ${p.ink}`,
              padding: 22,
              rotate: `${mix(6, 2, prog(frame, HIT + 20, 40, ease.out))}deg`,
              translate: `0 ${mix(700, 0, prog(frame, HIT + 20, 40, ease.out)) + Math.sin(frame / 34) * 6 - out * 60}px`,
              opacity: 1 - out,
            }}
          >
            <Img src={p.screenshot} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 16, border: `4px solid ${p.ink}` }} />
          </div>
        )}

        {/* NEW stamp slams on the bar-2 downbeat */}
        {frame >= HIT - 8 && (
          <>
            <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
              <circle cx={stampX} cy={stampY} r={130 + ring * 200} fill="none" stroke={p.pop} strokeWidth={mix(14, 1, ring)} opacity={frame >= HIT ? (1 - ring) * 0.8 : 0} />
              {Array.from({ length: 10 }, (_, i) => {
                const a = (i / 10) * Math.PI * 2 + 0.3;
                const r0 = 140 + ring * 60;
                const r1 = r0 + 40 * (1 - ring);
                return (
                  <line key={i} x1={stampX + Math.cos(a) * r0} y1={stampY + Math.sin(a) * r0} x2={stampX + Math.cos(a) * r1} y2={stampY + Math.sin(a) * r1} stroke={p.ink} strokeWidth={7} strokeLinecap="round" opacity={frame >= HIT ? 1 - ring : 0} />
                );
              })}
            </svg>
            <div
              style={{
                position: 'absolute',
                left: stampX - 115,
                top: stampY - 115,
                width: 230,
                height: 230,
                borderRadius: '50%',
                background: p.pop,
                border: `7px solid ${p.ink}`,
                boxShadow: `9px 9px 0 ${p.ink}`,
                display: 'grid',
                placeItems: 'center',
                ...displayFace('fraunces'),
                fontSize: p.stamp.length > 4 ? 52 : 74,
                color: dark ? p.ink === '#EAF2DC' ? '#0E1A14' : p.background : p.background,
                letterSpacing: '-0.02em',
                scale: String(mix(2.6, 1, stampT) * (1 + 0.04 * Math.sin(frame / 18) * prog(frame, HIT + 20, 20))),
                rotate: `${mix(-40, -12, stampT)}deg`,
                opacity: clamp(stampT * 3) * (1 - out),
              }}
            >
              {p.stamp}
            </div>
          </>
        )}

        {/* CTA pill lands on the bar-4 downbeat */}
        <div style={{ position: 'absolute', left: colX, width: colW, top: hasImg ? 640 : 610, display: 'flex', justifyContent: hasImg ? 'flex-start' : 'center' }}>
          <div
            style={{
              padding: '22px 46px',
              borderRadius: 999,
              background: dark ? p.accent : p.ink,
              color: dark ? '#14140F' : p.background,
              border: `5px solid ${p.ink}`,
              boxShadow: `8px 8px 0 ${p.accent}`,
              fontFamily: FONTS.outfit,
              fontWeight: 800,
              fontSize: 46,
              whiteSpace: 'pre',
              scale: String(prog(frame, CTA, 26, ease.backOut) * (1 - out * 0.2)),
              opacity: clamp(prog(frame, CTA, 10)) * (1 - out),
            }}
          >
            {p.cta}
          </div>
        </div>
      </AbsoluteFill>

      {/* A soft warm bloom on the hit */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${(stampX / W) * 100}% ${(stampY / H) * 100}%, ${hexA(p.surface, keys(frame, [HIT - 1, HIT + 2, HIT + 24], [0, 0.9, 0], [ease.out, ease.outSoft]))} 0%, transparent 45%)`,
          pointerEvents: 'none',
        }}
      />
      <FilmOverlay grain={0.05} vignette={dark ? 0.4 : 0.1} frame={frame} />
    </AbsoluteFill>
  );
}
