import type { ReactNode } from 'react';
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, Glint, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, tempo, typed } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Launch Promo',
  category: 'promo',
  description:
    'Beat-synced promo for an AI search launch: Bauhaus shapes drop on the beat and become a search bar, the query types, results deal in and the top match is ringed with its score; an iris wipe reveals the product name, stat chips and CTA.',
  tags: ['promo', 'launch', 'ai', 'search', 'bauhaus', 'product'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120 frames, 4 bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('Open weights · out today'),
  product: text('Product name').default('Magpie-1.2B'),
  tagline: text().default('Find it by describing it.'),
  query: text('Search query').default('red chair by a window'),
  score: text('Top match score').default('0.92'),
  stat1: text('Stat 1').default('1.2B params'),
  stat2: text('Stat 2').default('8 GB VRAM'),
  stat3: text('Stat 3').default('Apache 2.0'),
  cta: text('Call to action').default('Download at magpie.dev  →'),
  matchImage: image('Top match photo (optional)').default(''),
  font: font('Title font').default('shrikhand'),
  background: color().default('#F2EBDD'),
  ink: color().default('#111111'),
  accent: color('Accent (image)').default('#D9381E'),
  accent2: color('Accent 2 (text)').default('#1D4E9E'),
  pop: color('Pop (query)').default('#F2B90F'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  riso: { background: '#F4EFE6', ink: '#1F2A6B', accent: '#FF48B0', accent2: '#0078BF', pop: '#FFE800', query: 'pink neon sign at night', score: '0.89' },
  swiss: { background: '#F5F5F0', ink: '#0A0A0A', accent: '#E3000F', accent2: '#0A0A0A', pop: '#E3000F', font: 'fraunces', eyebrow: 'Now available' },
  blueprint: { background: '#0F3B8C', ink: '#EAF2FF', accent: '#FF5A36', accent2: '#7FB2FF', pop: '#FFDD00', cta: 'pip install magpie-embed  →' },
};

type P = z.infer<typeof schema>;

const W = 1920;
const H = 1080;
const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

// Timeline (frames)
const LAND = [T.beats(1), T.beats(2), T.beats(3)]; // shapes land on beats 2-4 of bar 1
const MORPH = T.beats(3) + 12; // shapes leave for their bar-2 roles
const BAR2 = T.bars(1);
const DEAL = BAR2 + T.beats(2); // results deal in on beat 3
const MATCH = BAR2 + T.beats(3); // top match ringed on beat 4
const WIPE = T.bars(2); // iris wipe on the downbeat of bar 3
const BAR4 = T.bars(3);

// Bar-2 layout
const BAR = { x: 960 - 560, y: 250, w: 1120, h: 112 };
const TILE = 250;
const GAP = 36;
const GX = 960 - (TILE * 3 + GAP * 2) / 2;
const GY = 404;
const tileXY = (i: number) => [GX + (i % 3) * (TILE + GAP), GY + Math.floor(i / 3) * (TILE + GAP)] as const;

/** Six little "photos", each a Bauhaus composition. Tile 0 is the match: a red chair under a window. */
function TileArt({ i, p }: { i: number; p: P }) {
  const { accent: A, accent2: B, pop: Y, ink: K } = p;
  const L = lum(p.background) > 140 ? p.background : '#F2EBDD';
  const D = lum(p.ink) < 120 ? p.ink : '#111111';
  const art: ReactNode[] = [
    <g key={0}>
      <rect width="100" height="100" fill={L} />
      <rect x="44" y="12" width="44" height="46" fill={B} />
      <path d="M66 12v46M44 35h44" stroke={L} strokeWidth="4" />
      <rect x="0" y="80" width="100" height="20" fill={hexA(D, 0.12)} />
      <path d="M18 34h12v34h22v12h-4v14h-6V80H26v14h-6V80h-2z" fill={A} />
    </g>,
    <g key={1}>
      <rect width="100" height="100" fill={B} />
      <circle cx="50" cy="56" r="30" fill={A} />
      <rect x="0" y="78" width="100" height="22" fill={D} />
    </g>,
    <g key={2}>
      <rect width="100" height="100" fill={Y} />
      <path d="M10 90 50 18 90 90z" fill={D} />
      <circle cx="74" cy="26" r="11" fill={L} />
    </g>,
    <g key={3}>
      <rect width="100" height="100" fill={L} />
      <path d="M0 100a50 50 0 0 1 100 0z" fill={B} />
      <rect x="40" y="14" width="20" height="38" fill={A} />
    </g>,
    <g key={4}>
      <rect width="100" height="100" fill={A} />
      <rect x="14" y="14" width="40" height="40" fill={L} />
      <circle cx="66" cy="66" r="22" fill={Y} />
    </g>,
    <g key={5}>
      <rect width="100" height="100" fill={D} />
      {[0, 1, 2, 3].map((k) => (
        <rect key={k} x={12 + k * 20} y="20" width="12" height="60" fill={k === 1 ? Y : L} />
      ))}
    </g>,
  ];
  void K;
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ display: 'block' }}>
      {art[i]}
    </svg>
  );
}

/** One of the three primaries: 0 circle, 1 square, 2 triangle. */
function Shape({ kind, size, fill }: { kind: number; size: number; fill: string }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={{ display: 'block', overflow: 'visible' }}>
      {kind === 0 && <circle cx="50" cy="50" r="50" fill={fill} />}
      {kind === 1 && <rect width="100" height="100" fill={fill} />}
      {kind === 2 && <path d="M50 2 100 96H0z" fill={fill} />}
    </svg>
  );
}

function Chip({ label, frame, at, p }: { label: string; frame: number; at: number; p: P }) {
  const t = prog(frame, at, 20, ease.backOut);
  if (!label) return null;
  return (
    <span
      style={{
        display: 'inline-block',
        fontFamily: FONTS.outfit,
        fontWeight: 800,
        fontSize: 46,
        letterSpacing: '0.02em',
        padding: '18px 34px',
        borderRadius: 999,
        background: lum(p.background) > 140 ? p.background : '#F2EBDD',
        color: '#111111',
        border: '5px solid #111111',
        boxShadow: '8px 8px 0 #111111',
        scale: String(t),
        opacity: clamp(t * 2),
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </span>
  );
}

export default function LaunchPromo(p: P) {
  const frame = useCurrentFrame();
  const end = video.durationInFrames;
  const colors = [p.accent, p.accent2, p.pop];
  const dark = lum(p.background) < 120;
  const push = mix(1, 1.04, prog(frame, 0, WIPE, ease.inOutSoft));
  const push2 = mix(1.04, 1, prog(frame, WIPE, 60, ease.out)) * mix(1, 1.03, prog(frame, WIPE + 60, end - WIPE - 60, ease.inOutSoft));
  const outro = prog(frame, end - 24, 24, ease.in);
  const morph = prog(frame, MORPH, 26, ease.inOut);

  // Bar-1 shape positions → bar-2 roles: circle becomes the big background disc,
  // square the cobalt block, triangle the query icon in the search bar.
  const from = [
    { x: 620, y: 560, s: 230 },
    { x: 960, y: 560, s: 230 },
    { x: 1300, y: 560, s: 230 },
  ];
  const to = [
    { x: 1730, y: 150, s: 720 },
    { x: 200, y: 930, s: 420 },
    { x: BAR.x + 64, y: BAR.y + BAR.h / 2 - 2, s: 58 },
  ];

  // Iris wipe from the top match into a full field of accent
  const [mx, my] = tileXY(0);
  const iris = prog(frame, WIPE - 4, 34, ease.inOut);
  const irisR = mix(0, 2400, iris);
  const titleSize = p.product.length > 12 ? 190 : 240;
  const onAccent = lum(p.accent) > 150 ? '#111111' : lum(p.background) > 140 ? p.background : '#F2EBDD';

  const titleBlock = {
    position: 'absolute' as const,
    left: 0,
    width: W,
    top: 330,
    textAlign: 'center' as const,
    ...displayFace(p.font),
    fontSize: titleSize,
    lineHeight: 1.05,
    letterSpacing: p.font === 'shrikhand' ? '-0.01em' : '-0.035em',
    whiteSpace: 'nowrap' as const,
  };

  return (
    <AbsoluteFill style={{ background: p.background, overflow: 'hidden' }}>
      {/* paper: soft light + parallax dot grid */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 60% at 50% 45%, ${hexA('#ffffff', dark ? 0.06 : 0.4)}, transparent 70%)` }} />
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(circle, ${hexA(p.ink, dark ? 0.18 : 0.12)} 1.4px, transparent 2px)`,
          backgroundSize: '40px 40px',
          backgroundPosition: `0px ${-frame * 0.2}px`,
        }}
      />

      {frame < WIPE + 40 && (
        <AbsoluteFill style={{ scale: String(push) }}>
          {/* ── Bar 1: the three primaries drop on the beat, then take their roles ── */}
          {[0, 1, 2].map((k) => {
            const land = LAND[k];
            const fall = prog(frame, land - 18, 18, ease.in);
            const squash = keys(frame, [land, land + 5, land + 18], [0, 1, 0], [ease.out, ease.backOut]);
            const f = from[k];
            const t = to[k];
            const x = mix(f.x, t.x, morph);
            const y = mix(mix(-300, f.y, fall), t.y, morph);
            const s = mix(f.s, t.s, morph);
            const sx = 1 + squash * 0.16;
            const sy = 1 - squash * 0.2;
            const shadow = mix(18, k === 2 ? 0 : 26, morph);
            const bob = morph >= 1 && k < 2 ? Math.sin((frame - MORPH) / 40 + k) * 8 : 0;
            if (frame < land - 18) return null;
            return (
              <div key={k} style={{ position: 'absolute', left: x - s / 2, top: y - s / 2 + bob, width: s, height: s, transformOrigin: '50% 100%', scale: `${sx} ${sy}`, zIndex: k === 2 ? 5 : 0 }}>
                <div style={{ position: 'absolute', left: shadow, top: shadow }}>
                  <Shape kind={k} size={s} fill={p.ink} />
                </div>
                <div style={{ position: 'absolute', inset: 0 }}>
                  <Shape kind={k} size={s} fill={colors[k]} />
                </div>
              </div>
            );
          })}
          {/* landing ink ticks */}
          {[0, 1, 2].map((k) => {
            const t = prog(frame, LAND[k], 16, ease.out);
            if (frame < LAND[k] || t >= 1 || frame > MORPH) return null;
            const f = from[k];
            return (
              <svg key={k} style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
                {[-1, 1].map((d) => (
                  <line key={d} x1={f.x + d * (f.s / 2 + 20 + t * 40)} y1={f.y + f.s / 2 - 10} x2={f.x + d * (f.s / 2 + 50 + t * 60)} y2={f.y + f.s / 2 - 40 - t * 10} stroke={p.ink} strokeWidth={8} strokeLinecap="round" opacity={1 - t} />
                ))}
              </svg>
            );
          })}
          {/* opening beat: the floor line draws out from the centre, the shapes land on it */}
          <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
            <line
              x1={960 - mix(0, 620, prog(frame, 2, 26, ease.out))}
              x2={960 + mix(0, 620, prog(frame, 2, 26, ease.out))}
              y1={from[0].y + from[0].s / 2 + 2}
              y2={from[0].y + from[0].s / 2 + 2}
              stroke={p.ink}
              strokeWidth={8}
              strokeLinecap="round"
              opacity={1 - prog(frame, MORPH - 6, 12)}
            />
          </svg>
          <div
            style={{
              position: 'absolute',
              width: W,
              top: 180,
              textAlign: 'center',
              fontFamily: FONTS.outfit,
              fontWeight: 800,
              fontSize: 40,
              letterSpacing: '0.3em',
              textTransform: 'uppercase',
              color: p.ink,
              opacity: prog(frame, 6, 18) * (1 - prog(frame, MORPH - 6, 12)),
              translate: `0 ${mix(18, 0, prog(frame, 6, 24))}px`,
            }}
          >
            One space for every search
          </div>
          {/* a label lands with each shape */}
          {['Image', 'Text', 'Query'].map((label, k) => (
            <div
              key={label}
              style={{
                position: 'absolute',
                left: from[k].x - 200,
                width: 400,
                top: from[k].y + from[k].s / 2 + 40,
                textAlign: 'center',
                fontFamily: FONTS.fraunces,
                fontStyle: 'italic',
                fontWeight: 600,
                fontSize: 60,
                color: p.ink,
                opacity: prog(frame, LAND[k] + 2, 12) * (1 - prog(frame, MORPH - 6, 12)),
                translate: `0 ${mix(24, 0, prog(frame, LAND[k] + 2, 20))}px`,
              }}
            >
              {label}
            </div>
          ))}

          {/* ── Bar 2: search bar, typed query, results, top match ── */}
          {frame >= MORPH && (
            <>
              <div
                style={{
                  position: 'absolute',
                  left: BAR.x,
                  top: BAR.y,
                  width: BAR.w,
                  height: BAR.h,
                  borderRadius: BAR.h / 2,
                  background: lum(p.background) > 140 ? '#FBF7EF' : hexA('#ffffff', 0.1),
                  border: `6px solid ${p.ink}`,
                  boxShadow: `10px 10px 0 ${p.ink}`,
                  boxSizing: 'border-box',
                  opacity: prog(frame, MORPH + 6, 16),
                  scale: `${mix(0.6, 1, prog(frame, MORPH + 6, 24, ease.out))} 1`,
                  zIndex: 1,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: BAR.x + 118,
                  top: BAR.y,
                  height: BAR.h,
                  display: 'flex',
                  alignItems: 'center',
                  fontFamily: FONTS.outfit,
                  fontWeight: 500,
                  fontSize: 50,
                  color: p.ink,
                  zIndex: 2,
                }}
              >
                {typed(frame, BAR2 + 4, FPS, 30, p.query)}
                <span style={{ width: 4, height: 56, marginLeft: 6, background: p.ink, opacity: Math.floor(frame / 15) % 2 || frame < DEAL ? 1 : 0 }} />
              </div>
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const [x, y] = tileXY(i);
                const at = DEAL + i * 4;
                const t = prog(frame, at, 22, ease.backOut);
                const dim = i === 0 ? 0 : prog(frame, MATCH, 16) * 0.45;
                if (frame < at) return null;
                return (
                  <div key={i} style={{ position: 'absolute', left: x, top: y, width: TILE, height: TILE, scale: String(mix(0.6, 1, t)), opacity: clamp(t * 1.6) * (1 - dim), rotate: `${mix(i % 2 ? 6 : -6, 0, t)}deg`, zIndex: 1 }}>
                    <div style={{ position: 'absolute', inset: 0, borderRadius: 18, overflow: 'hidden', border: `5px solid ${p.ink}` }}>
                      {i === 0 && p.matchImage ? <Img src={p.matchImage} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <TileArt i={i} p={p} />}
                    </div>
                  </div>
                );
              })}
              {/* top match: ink ring draws on, score chip pops */}
              {frame >= MATCH && (
                <>
                  <svg style={{ position: 'absolute', inset: 0, zIndex: 3 }} width={W} height={H}>
                    <rect
                      x={mx - 16}
                      y={my - 16}
                      width={TILE + 32}
                      height={TILE + 32}
                      rx={28}
                      fill="none"
                      stroke={p.ink}
                      strokeWidth={10}
                      pathLength={1}
                      strokeDasharray="1 1"
                      strokeDashoffset={1 - prog(frame, MATCH, 16, ease.out)}
                    />
                  </svg>
                  <div style={{ position: 'absolute', left: mx + TILE - 70, top: my - 50, zIndex: 4, scale: String(prog(frame, MATCH + 6, 18, ease.backOut)), opacity: clamp(prog(frame, MATCH + 6, 8)) }}>
                    <span style={{ fontFamily: FONTS.outfit, fontWeight: 800, fontSize: 54, padding: '12px 26px', borderRadius: 999, background: p.pop, color: '#111111', border: '5px solid #111111', boxShadow: '6px 6px 0 #111111' }}>{p.score}</span>
                  </div>
                </>
              )}
            </>
          )}
        </AbsoluteFill>
      )}

      {/* ── Bar 3: iris wipe into the accent field, title, tagline, stat chips ── */}
      <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
        <circle cx={mx + TILE / 2} cy={my + TILE / 2} r={irisR} fill={p.accent} />
      </svg>
      {frame >= WIPE && (
        <AbsoluteFill style={{ scale: String(push2), opacity: 1 - outro }}>
          {/* drifting ink dot grid + a slowly turning dashed ring keep the hold alive */}
          <AbsoluteFill
            style={{
              backgroundImage: `radial-gradient(circle, ${hexA('#111111', 0.14)} 1.6px, transparent 2.2px)`,
              backgroundSize: '44px 44px',
              backgroundPosition: `${frame * 0.25}px ${-frame * 0.35}px`,
              opacity: prog(frame, WIPE + 10, 30),
            }}
          />
          <svg style={{ position: 'absolute', left: 60, top: 40, rotate: `${frame * 0.4}deg` }} width={260} height={260} viewBox="0 0 260 260">
            <circle cx="130" cy="130" r="110" fill="none" stroke={onAccent} strokeWidth="10" strokeDasharray="22 26" opacity={0.55 * prog(frame, WIPE + 24, 30)} />
          </svg>
          {/* corner geometry keeps the field alive */}
          <div style={{ position: 'absolute', left: -90, top: 760 + Math.sin(frame / 36) * 10, width: 360, height: 360, background: p.accent2, rotate: `${12 + Math.sin(frame / 50) * 3}deg`, translate: `${mix(-400, 0, prog(frame, WIPE + 10, 30))}px 0` }} />
          <div style={{ position: 'absolute', right: 70, top: 70 + Math.sin(frame / 30) * 8, translate: `${mix(400, 0, prog(frame, WIPE + 16, 30))}px 0`, rotate: `${Math.sin(frame / 44) * 6}deg` }}>
            <Shape kind={2} size={200} fill={p.pop} />
          </div>
          <div style={{ position: 'absolute', right: -160, bottom: -160, width: 520, height: 520, borderRadius: '50%', border: `14px solid ${onAccent}`, opacity: 0.5 * prog(frame, WIPE + 20, 30), scale: String(mix(0.7, 1, prog(frame, WIPE + 20, 40))) }} />

          <div
            style={{
              position: 'absolute',
              width: W,
              top: 250,
              textAlign: 'center',
              fontFamily: FONTS.outfit,
              fontWeight: 800,
              fontSize: 40,
              letterSpacing: '0.3em',
              textTransform: 'uppercase',
              color: onAccent,
              opacity: prog(frame, WIPE + 14, 20),
              translate: `0 ${mix(16, 0, prog(frame, WIPE + 14, 24))}px`,
            }}
          >
            {p.eyebrow}
          </div>
          <SweepReveal frame={frame} start={WIPE + 8} dur={32} style={titleBlock}>
            <span style={{ color: onAccent, textShadow: `10px 10px 0 ${hexA('#111111', 0.9)}` }}>{p.product}</span>
          </SweepReveal>
          <Glint frame={frame} start={BAR4 + T.beats(1)} dur={44} style={titleBlock}>
            {p.product}
          </Glint>
          <WordsIn
            text={p.tagline}
            frame={frame}
            start={WIPE + 30}
            style={{ position: 'absolute', width: W, top: 330 + titleSize * 1.08, justifyContent: 'center', fontFamily: FONTS.fraunces, fontStyle: 'italic', fontWeight: 600, fontSize: 64, color: onAccent }}
          />
          <div style={{ position: 'absolute', width: W, top: 330 + titleSize * 1.08 + 120 + Math.sin(frame / 34) * 5, display: 'flex', justifyContent: 'center', gap: 34 }}>
            <Chip label={p.stat1} frame={frame} at={WIPE + T.beats(1)} p={p} />
            <Chip label={p.stat2} frame={frame} at={WIPE + T.beats(2)} p={p} />
            <Chip label={p.stat3} frame={frame} at={WIPE + T.beats(3)} p={p} />
          </div>

          {/* ── Bar 4: CTA lands on the downbeat ── */}
          <div style={{ position: 'absolute', width: W, top: 330 + titleSize * 1.08 + 270, display: 'flex', justifyContent: 'center' }}>
            <span
              style={{
                fontFamily: FONTS.outfit,
                fontWeight: 800,
                fontSize: 52,
                padding: '24px 52px',
                borderRadius: 999,
                background: p.pop,
                color: '#111111',
                border: '6px solid #111111',
                boxShadow: '10px 10px 0 #111111',
                whiteSpace: 'pre',
                scale: String(prog(frame, BAR4, 24, ease.backOut) * (1 + Math.sin(Math.max(0, frame - BAR4 - 24) / 14) * 0.012)),
                opacity: clamp(prog(frame, BAR4, 10)),
              }}
            >
              {p.cta}
            </span>
          </div>
        </AbsoluteFill>
      )}
      {/* outro: fade to paper */}
      <AbsoluteFill style={{ background: p.background, opacity: outro }} />
      <FilmOverlay grain={0.05} vignette={dark ? 0.45 : 0.18} frame={frame} />
    </AbsoluteFill>
  );
}
