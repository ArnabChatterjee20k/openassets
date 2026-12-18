import { ChatCircleDotsIcon, CodeIcon, CompassIcon, ArrowsSplitIcon } from '@phosphor-icons/react/ssr';
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, SweepReveal, WordsIn, bezierPoint, clamp, displayFace, ease, hexA, keys, mix, prog, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Launch Week Promo',
  category: 'promo',
  description:
    'Launch-week discount promo for a Mac app: three app tiles send neon lanes into a fork node that bursts on the downbeat, "40% OFF" lights up in disco neon, the old price is struck and the new one pops, then code chip and CTA land on the beat.',
  tags: ['promo', 'sale', 'discount', 'launch week', 'macos', 'neon'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120 frames, 4 bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('Launch week · Dec 18–24'),
  title: text('Big offer').default('40% OFF'),
  oldPrice: text('Old price').default('$19'),
  newPrice: text('New price').default('$11.40'),
  tagline: textarea().default('Every Mac app, its own proxy. No domain lists. No TUN.'),
  code: text('Promo code').default('TRAILHEAD'),
  cta: text('Call to action').default('Get Waymark  →'),
  url: text('URL').default('waymark.app'),
  deadline: text('Deadline chip').default('Ends Dec 24'),
  app1: text('App 1').default('Slack'),
  app2: text('App 2').default('Safari'),
  app3: text('App 3').default('Xcode'),
  exit1: text('Exit 1').default('FRA'),
  exit2: text('Exit 2').default('TYO'),
  exit3: text('Exit 3').default('DIRECT'),
  font: font('Display font').default('monoton'),
  background: color().default('#0E1A14'),
  surface: color().default('#18291F'),
  textColor: color('Text').default('#EAF2DC'),
  accent: color('Lane 1 / accent').default('#B5E550'),
  pop: color('Lane 2 / price').default('#FF9F43'),
  accent2: color('Lane 3').default('#6FE3B4'),
  logo: image('App icon in the fork node (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  ultraviolet: { background: '#12001F', surface: '#24003D', textColor: '#FBEFFF', accent: '#B026FF', pop: '#FFD600', accent2: '#FF2E88' },
  dusk: { background: '#2B1B2E', surface: '#45293F', textColor: '#FFE9D6', accent: '#FF8E5E', pop: '#FFD27F', accent2: '#E5487A', title: '30% OFF', newPrice: '$13.30' },
  syne: { font: 'syne', title: '40% off', eyebrow: 'Black Friday week' },
  'deep-sea': { background: '#021B26', surface: '#06303F', textColor: '#E6FFFA', accent: '#2EF2C4', pop: '#FF7A59', accent2: '#7FB2FF' },
};

type P = z.infer<typeof schema>;

// Diagram geometry (left half of the frame).
const ROWS = [330, 540, 750];
const TILE = 128;
const AX = 250; // tile centre x
const HUB: [number, number] = [600, 540];
const EX = 870;

type Seg = [[number, number], [number, number], [number, number], [number, number]];
const inSeg = (i: number): Seg => [[AX + TILE / 2, ROWS[i]], [AX + TILE / 2 + 130, ROWS[i]], [HUB[0] - 150, HUB[1]], HUB];
const outSeg = (i: number): Seg => [HUB, [HUB[0] + 150, HUB[1]], [EX - 130, ROWS[i]], [EX, ROWS[i]]];
const d = (s: Seg) => `M${s[0][0]},${s[0][1]} C${s[1][0]},${s[1][1]} ${s[2][0]},${s[2][1]} ${s[3][0]},${s[3][1]}`;

/** Neon tube lane: glow + coloured tube + dark core, revealed by `t` (0..1). */
function Lane({ seg, c, bg, t }: { seg: Seg; c: string; bg: string; t: number }) {
  if (t <= 0) return null;
  const dash = { pathLength: 1, strokeDasharray: '1 1', strokeDashoffset: 1 - t };
  return (
    <g>
      <path d={d(seg)} fill="none" stroke={c} strokeWidth={30} opacity={0.35} filter="url(#lp-glow)" {...dash} />
      <path d={d(seg)} fill="none" stroke={c} strokeWidth={14} strokeLinecap="round" {...dash} />
      <path d={d(seg)} fill="none" stroke={bg} strokeWidth={5} strokeLinecap="round" {...dash} />
    </g>
  );
}

export default function LaunchWeekPromo(p: P) {
  const frame = useCurrentFrame();
  const W = video.width;
  const H = video.height;
  const end = video.durationInFrames;
  const HIT = T.bars(1); // bar 2 downbeat: lanes reach the fork
  const lanes = [p.accent, p.pop, p.accent2];
  const apps = [
    { G: ChatCircleDotsIcon, label: p.app1 },
    { G: CompassIcon, label: p.app2 },
    { G: CodeIcon, label: p.app3 },
  ];
  const exits = [p.exit1, p.exit2, p.exit3];

  const build = prog(frame, 0, HIT, ease.inSoft);
  const flash = keys(frame, [HIT - 2, HIT + 2, HIT + 30], [0, 1, 0], [ease.out, ease.outSoft]);
  const shock = prog(frame, HIT, 60, ease.out);
  const shake = frame >= HIT && frame < HIT + 16 ? Math.sin(frame * 2.3) * (1 - (frame - HIT) / 16) * 9 : 0;
  const push = mix(1, 1.045, prog(frame, 0, end, ease.inOutSoft));
  const outro = prog(frame, end - 30, 30, ease.inOut);
  const breathe = 0.5 + 0.5 * Math.sin(frame / 22);

  // Text column on the right.
  const CX = 1010;
  const colW = W - CX - 110;
  const mono = p.font === 'monoton';
  const titleSize = Math.min(mono ? 200 : 230, colW / (Math.max(p.title.length, 4) * (mono ? 0.84 : 0.74)));
  const titleBlock = {
    position: 'absolute' as const,
    left: CX,
    top: 250,
    width: colW + 40,
    ...displayFace(p.font),
    fontSize: titleSize,
    lineHeight: 1.05,
    letterSpacing: mono ? '0.01em' : '-0.04em',
    whiteSpace: 'nowrap' as const,
  };
  const strike = prog(frame, HIT + T.beats(2), 18, ease.inOut);
  const priceIn = prog(frame, HIT + T.beats(2) + 6, 26, ease.backOut);
  const CTA_AT = T.bars(3);

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.syne }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: 0.06 + build * 0.03, size: 44, y: -frame * 0.15, color: '234,242,220' }}
        glows={[
          { x: HUB[0], y: HUB[1], size: mix(600, 1500, build), color: hexA(p.accent, 0.32), opacity: keys(frame, [0, HIT, HIT + 40, end], [0.3, 1, 0.75, 0.65]) },
          { x: 1500, y: 380, size: 1300, color: hexA(p.pop, 0.2), opacity: prog(frame, HIT, 60) * (0.6 + breathe * 0.3) },
          { x: 120, y: 1000, size: 1100, color: hexA(p.accent2, 0.25), opacity: 0.6 },
        ]}
        grain={0}
        vignette={0.5}
      />

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px ${shake * 0.4}px`, opacity: 1 - outro }}>
        <Dust frame={frame} width={W} height={H} count={60} color={p.accent} seed={9} speed={mix(0.5, 1.2, build)} opacity={0.4} />
        <Streaks frame={frame} start={HIT - 50} dur={50} direction="in" count={90} width={W} height={H} cx={HUB[0]} cy={HUB[1]} seed={4} intensity={0.6} color={p.accent} highlight="#ffffff" />

        {/* ── Route diagram ── */}
        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          <defs>
            <filter id="lp-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
          </defs>
          {lanes.map((c, i) => (
            <Lane key={`in${i}`} seg={inSeg(i)} c={c} bg={p.background} t={prog(frame, 16 + i * T.beat, HIT - 16 - i * T.beat, ease.inOutSoft)} />
          ))}
          {lanes.map((c, i) => (
            <Lane key={`out${i}`} seg={outSeg(i)} c={c} bg={p.background} t={prog(frame, HIT + i * 6, 30, ease.out)} />
          ))}
          {/* exits: ringed terminus dots */}
          {lanes.map((c, i) => {
            const s = prog(frame, HIT + 24 + i * 6, 18, ease.backOut);
            return (
              <g key={`ex${i}`} transform={`translate(${EX} ${ROWS[i]}) scale(${s})`}>
                <circle r={22} fill={p.background} stroke={c} strokeWidth={8} />
                <circle r={8} fill={c} />
              </g>
            );
          })}
          {/* packets riding each lane once it is live */}
          {frame > HIT + 30 &&
            lanes.map((c, i) =>
              [0, 0.5].map((off) => {
                const u = (((frame - HIT - 30) / (70 + i * 14) + off) % 1 + 1) % 1;
                const [x, y] = u < 0.5 ? bezierPoint(u * 2, ...inSeg(i)) : bezierPoint((u - 0.5) * 2, ...outSeg(i));
                return <circle key={`${i}-${off}`} cx={x} cy={y} r={7} fill="#ffffff" opacity={0.9} style={{ filter: `drop-shadow(0 0 10px ${c})` }} />;
              }),
            )}
          {/* hub shockwaves */}
          <circle cx={HUB[0]} cy={HUB[1]} r={95 + shock * 700} fill="none" stroke={p.accent} strokeWidth={mix(10, 1, shock)} opacity={frame >= HIT ? (1 - shock) * 0.8 : 0} />
          <circle cx={HUB[0]} cy={HUB[1]} r={95 + prog(frame, HIT + 5, 60) * 450} fill="none" stroke={p.pop} strokeWidth={3} opacity={frame >= HIT + 5 ? (1 - prog(frame, HIT + 5, 60)) * 0.6 : 0} />
        </svg>
        <Streaks frame={frame} start={HIT} dur={44} direction="out" count={150} width={W} height={H} cx={HUB[0]} cy={HUB[1]} seed={12} intensity={1} color={p.accent} highlight={p.pop} />

        {/* fork node: lights on the hit */}
        {(() => {
          const on = prog(frame, HIT, 20, ease.out);
          const s = mix(0.6, 1, prog(frame, 8, 40, ease.backOut)) * (1 + Math.abs(Math.sin(Math.min(1, Math.max(0, (frame - HIT) / 20)) * Math.PI)) * 0.12);
          return (
            <div
              style={{
                position: 'absolute',
                left: HUB[0] - 86,
                top: HUB[1] - 86,
                width: 172,
                height: 172,
                borderRadius: '50%',
                background: `radial-gradient(circle at 40% 35%, ${p.surface}, ${p.background})`,
                border: `9px solid ${on > 0 ? p.accent : hexA(p.accent, 0.35)}`,
                boxShadow: `0 0 ${mix(10, 70, on)}px ${hexA(p.accent, mix(0.2, 0.7, on))}, inset 0 0 30px ${hexA(p.accent, 0.25 * on)}`,
                display: 'grid',
                placeItems: 'center',
                scale: String(s),
                opacity: prog(frame, 4, 20),
                overflow: 'hidden',
              }}
            >
              {p.logo ? (
                <Img src={p.logo} style={{ width: 112, height: 112, objectFit: 'contain', borderRadius: 26 }} />
              ) : (
                <ArrowsSplitIcon size={96} weight="bold" color={on > 0 ? p.accent : hexA(p.accent, 0.5)} style={{ rotate: '-90deg' }} />
              )}
            </div>
          );
        })()}

        {/* app tiles pop in on beats 1-2-3 */}
        {apps.map(({ G, label }, i) => {
          const s = prog(frame, 4 + i * T.beat, 22, ease.backOut);
          return (
            <div key={i} style={{ position: 'absolute', left: AX - TILE / 2, top: ROWS[i] - TILE / 2, width: TILE, scale: String(s), opacity: clamp(s * 2) }}>
              <div
                style={{
                  width: TILE,
                  height: TILE,
                  borderRadius: 34,
                  background: `linear-gradient(160deg, ${p.surface}, ${p.background})`,
                  border: `3px solid ${hexA(lanes[i], 0.7)}`,
                  boxShadow: `0 18px 40px rgba(0,0,0,0.45), 0 0 30px ${hexA(lanes[i], 0.25)}, inset 0 1px 0 rgba(255,255,255,0.08)`,
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <G size={68} weight="fill" color={lanes[i]} />
              </div>
              <div style={{ position: 'absolute', top: TILE + 10, left: -60, right: -60, textAlign: 'center', fontFamily: FONTS.spacemono, fontSize: 26, letterSpacing: '0.16em', textTransform: 'uppercase', color: hexA(p.textColor, 0.75) }}>{label}</div>
            </div>
          );
        })}

        {/* exit labels above each terminus */}
        {exits.map((label, i) => {
          const t = prog(frame, HIT + 30 + i * 6, 20);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                right: W - EX - 26,
                // the bottom lane arrives from above, so its label sits below the dot
                top: i === 2 ? ROWS[i] + 34 : ROWS[i] - 74,
                fontFamily: FONTS.spacemono,
                fontWeight: 700,
                fontSize: 30,
                letterSpacing: '0.12em',
                color: lanes[i],
                opacity: t,
                translate: `0 ${(1 - t) * 12}px`,
                whiteSpace: 'nowrap',
              }}
            >
              {label}
            </div>
          );
        })}

        {/* ── Offer column ── */}
        <div
          style={{
            position: 'absolute',
            left: CX,
            top: 196,
            fontFamily: FONTS.spacemono,
            fontSize: 30,
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            color: p.accent,
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            opacity: prog(frame, T.beats(2), 20),
            translate: `${mix(-20, 0, prog(frame, T.beats(2), 26))}px 0`,
          }}
        >
          <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.pop, boxShadow: `0 0 16px ${p.pop}`, opacity: 0.5 + breathe * 0.5 }} />
          {p.eyebrow}
        </div>

        {frame >= HIT && (
          <>
            <SweepReveal frame={frame} start={HIT + 2} dur={30} style={titleBlock}>
              <span style={{ color: p.textColor, textShadow: `0 0 ${titleSize * 0.12}px ${hexA(p.accent, 0.9)}, 0 0 ${titleSize * 0.35}px ${hexA(p.accent, 0.45)}` }}>{p.title}</span>
            </SweepReveal>
            <Glint frame={frame} start={T.bars(3) + T.beats(2)} dur={40} style={titleBlock}>
              {p.title}
            </Glint>
          </>
        )}

        {/* price: old struck through on beat 3, new pops right after */}
        <div style={{ position: 'absolute', left: CX, top: 250 + titleSize * 1.1 + 24, display: 'flex', alignItems: 'baseline', gap: 36 }}>
          <div style={{ position: 'relative', fontFamily: FONTS.syne, fontWeight: 700, fontSize: 84, color: hexA(p.textColor, 0.55), opacity: prog(frame, HIT + 20, 20) }}>
            {p.oldPrice}
            <div style={{ position: 'absolute', left: -8, right: -8, top: '52%', height: 8, borderRadius: 4, background: p.pop, scale: `${strike} 1`, transformOrigin: 'left', rotate: '-8deg' }} />
          </div>
          <div style={{ fontFamily: FONTS.syne, fontWeight: 800, fontSize: 118, letterSpacing: '-0.03em', color: p.pop, scale: String(priceIn), opacity: clamp(priceIn * 2), transformOrigin: 'left bottom', textShadow: `0 0 40px ${hexA(p.pop, 0.45)}` }}>{p.newPrice}</div>
        </div>

        <WordsIn
          text={p.tagline}
          frame={frame}
          start={T.bars(2)}
          stagger={4}
          style={{ position: 'absolute', left: CX, top: 250 + titleSize * 1.1 + 180, width: colW, fontFamily: FONTS.syne, fontSize: 46, lineHeight: 1.25, color: hexA(p.textColor, 0.88) }}
        />

        {/* bar 4: code chip + CTA on the downbeat, deadline chip on beat 2 */}
        <div style={{ position: 'absolute', left: CX, top: 880, display: 'flex', alignItems: 'center', gap: 22 }}>
          <div
            style={{
              padding: '22px 40px',
              borderRadius: 999,
              fontFamily: FONTS.syne,
              fontWeight: 800,
              fontSize: 40,
              color: p.background,
              maxWidth: colW - 220,
              background: `linear-gradient(180deg, ${p.accent}, ${hexA(p.accent, 0.85)})`,
              boxShadow: `0 0 0 1px ${hexA('#ffffff', 0.25)} inset, 0 18px 50px ${hexA(p.accent, 0.35)}`,
              whiteSpace: 'pre',
              scale: String(prog(frame, CTA_AT, 26, ease.backOut)),
              opacity: clamp(prog(frame, CTA_AT, 10)),
            }}
          >
            {p.cta}
          </div>
          <div
            style={{
              fontFamily: FONTS.spacemono,
              fontSize: 32,
              letterSpacing: '0.08em',
              color: hexA(p.textColor, 0.85),
              whiteSpace: 'nowrap',
              opacity: prog(frame, CTA_AT + 8, 18),
              translate: `${(1 - prog(frame, CTA_AT + 8, 26)) * -16}px 0`,
            }}
          >
            {p.url}
          </div>
        </div>
        <div style={{ position: 'absolute', left: CX, top: 790, display: 'flex', gap: 18 }}>
          {[
            { label: `CODE  ${p.code}`, at: T.bars(2) + T.beats(2), c: p.accent },
            { label: p.deadline, at: CTA_AT + T.beats(1), c: p.pop },
          ].map(
            (chip, i) =>
              chip.label.trim() && (
                <div
                  key={i}
                  style={{
                    padding: '12px 24px',
                    borderRadius: 14,
                    border: `2px dashed ${hexA(chip.c, 0.7)}`,
                    background: hexA(p.surface, 0.8),
                    fontFamily: FONTS.spacemono,
                    fontWeight: 700,
                    fontSize: 30,
                    letterSpacing: '0.1em',
                    color: chip.c,
                    whiteSpace: 'pre',
                    opacity: prog(frame, chip.at, 16),
                    translate: `0 ${(1 - prog(frame, chip.at, 24)) * 24}px`,
                  }}
                >
                  {chip.label}
                </div>
              ),
          )}
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at ${(HUB[0] / W) * 100}% 50%, ${hexA('#ffffff', flash * 0.9)} 0%, ${hexA(p.accent, flash * 0.5)} 20%, transparent 55%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.06} vignette={0.45} frame={frame} />
    </AbsoluteFill>
  );
}
