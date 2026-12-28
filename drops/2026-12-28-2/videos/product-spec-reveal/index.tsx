import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, shade, tempo, typed } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Product Spec Reveal',
  category: 'tech',
  description: 'A gadget drafts itself as a blueprint, three specs snap on in time with the beat, then it switches on and becomes the real thing with name, price and call to action.',
  tags: ['tech', 'product', 'specs', 'gadget', 'blueprint', 'launch', 'holiday', 'hardware'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120 frames.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  brand: text('Brand').default('Dado'),
  drawing: text('Drawing label').default('Drawing 07: star lamp'),
  spec1: text('Spec 1').default('1,200 lm'),
  spec1Label: text('Spec 1 label').default('warm to daylight'),
  spec2: text('Spec 2').default('14 hours'),
  spec2Label: text('Spec 2 label').default('on one USB-C charge'),
  spec3: text('Spec 3').default('3 minutes'),
  spec3Label: text('Spec 3 label').default('to build, no tools'),
  dimension: text('Dimension').default('Ø 300 mm'),
  product: text('Product name').default('Polaris'),
  tagline: text().default('The star lamp you build together.'),
  price: text('Price').default('$89'),
  offer: text('Offer note').default('25% off until Dec 24'),
  cta: text('Call to action').default('Order by Dec 19 at dado.shop'),
  font: font('Headline font').default('shoulders'),
  background: color().default('#0F4491'),
  surface: color('Lift').default('#2068C6'),
  line: color('Line & text').default('#EFF5FF'),
  faint: color('Faint line').default('#8FC1F5'),
  pop: color('Light').default('#FFD91A'),
  productImage: image('Product photo, transparent PNG (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'graphite-speaker': {
    brand: 'Hollow', drawing: 'Drawing 12: night light', spec1: '16 colours', spec1Label: 'and one good white', spec2: '40 nights', spec2Label: 'between charges', spec3: '210 g', spec3Label: 'lighter than a mug', dimension: 'Ø 180 mm',
    product: 'Ember', tagline: 'The night light that packs flat.', price: '$49', offer: 'Free gift wrap', cta: 'Reserve yours at hollow.co', background: '#17191C', surface: '#3A3F45', line: '#F4EFE6', faint: '#8E959C', pop: '#FF7A2E',
  },
  'cherry-cola': { background: '#4A0D1A', surface: '#A3162F', line: '#FFEDE4', faint: '#F0A08C', pop: '#F7B32B' },
  'tracing-paper': { background: '#E9EDEA', surface: '#FFFFFF', line: '#143A63', faint: '#86A8C4', pop: '#F2A900' },
};

type P = z.infer<typeof schema>;

const HIT = T.bars(2);
const luma = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

// Lamp elevation, drawn around the star's centre.
const R = 232;
const IN = R * 0.47;
const STAR = Array.from({ length: 10 }, (_, i): [number, number] => {
  const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
  const r = i % 2 ? IN : R;
  return [Math.cos(a) * r, Math.sin(a) * r];
});
const FLOOR = 400;
const starPath = `M${STAR.map((q) => q.map((v) => v.toFixed(1)).join(',')).join('L')}Z`;
const stemPath = `M-9,${IN + 8} V${FLOOR - 34} M9,${IN + 8} V${FLOOR - 34}`;
const basePath = `M-118,${FLOOR} V${FLOOR - 14} Q-118,${FLOOR - 34} -96,${FLOOR - 34} H96 Q118,${FLOOR - 34} 118,${FLOOR - 14} V${FLOOR} Z`;
const cordPath = `M118,${FLOOR - 8} C190,${FLOOR - 8} 178,${FLOOR - 96} 236,${FLOOR - 80} S262,${FLOOR - 8} 330,${FLOOR - 8} H366`;
const plugPath = `M366,${FLOOR - 24} h44 q6,0 6,6 v20 q0,6 -6,6 h-44 Z M416,${FLOOR - 15} h20 v14 h-20`;

/** A stroke that draws itself between two frames. */
function Draw({ d, at, dur, frame, w = 4, c }: { d: string; at: number; dur: number; frame: number; w?: number; c: string }) {
  const t = prog(frame, at, dur, ease.inOutSoft);
  if (t <= 0) return null;
  return <path d={d} pathLength={1} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${t} 1.01`} />;
}

function Lamp({ frame, p, on }: { frame: number; p: P; on: number }) {
  const solid = prog(frame, HIT - 2, 10, ease.out);
  const drift = frame * 0.12;
  return (
    <svg width={1} height={1} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      {/* Construction: circles and axes the star is struck from. They stay, quietly, after the hit. */}
      <g opacity={mix(0.75, 0.3, solid)}>
        {[R, IN, R * 1.32].map((r, i) => {
          const t = prog(frame, i * 8, 44, ease.inOutSoft);
          return <circle key={r} r={r} pathLength={1} fill="none" stroke={i === 2 ? p.faint : p.line} strokeWidth={i === 2 ? 2.4 : 3.5} strokeDasharray={i === 2 ? '0.012 0.009' : `${t} 1.01`} opacity={i === 2 ? t * 0.7 : 1} transform={`rotate(${-90 + (i === 2 ? drift : 0)})`} />;
        })}
        {[0, 1, 2, 3, 4].map((i) => {
          const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
          const t = prog(frame, 14 + i * 5, 26, ease.out);
          return <line key={i} x1={-Math.cos(a) * R * 0.6 * t} y1={-Math.sin(a) * R * 0.6 * t} x2={Math.cos(a) * R * 1.42 * t} y2={Math.sin(a) * R * 1.42 * t} stroke={p.faint} strokeWidth={2.4} strokeDasharray="22 7 4 7" />;
        })}
        <line x1={-560 * prog(frame, 40, 40)} x2={560 * prog(frame, 40, 40)} y1={FLOOR + 2} y2={FLOOR + 2} stroke={p.faint} strokeWidth={2} />
      </g>

      {/* The real thing: fades up under the line work on the hit */}
      <g opacity={solid}>
        <ellipse cx={0} cy={FLOOR + 10} rx={330} ry={26} fill={p.pop} opacity={0.35 * on} style={{ filter: 'blur(14px)' }} />
        <path d={cordPath} fill="none" stroke={p.line} strokeWidth={9} strokeLinecap="round" />
        <path d={plugPath} fill={p.line} />
        <rect x={-9} y={0} width={18} height={FLOOR - 30} fill={p.line} />
        <path d={basePath} fill={p.line} />
        <path d={`M-118,${FLOOR} V${FLOOR - 12} H118 V${FLOOR} Z`} fill={shade(p.line, -0.22)} />
        {STAR.map((a, i) => {
          const b = STAR[(i + 1) % 10];
          // Folded facets: each arm has a lit and a shaded half.
          const base = i % 2 ? shade(p.pop, 0.42) : p.pop;
          return <polygon key={i} points={`0,0 ${a.join(',')} ${b.join(',')}`} fill={shade(base, -0.45 * (1 - on))} stroke={shade(p.pop, -0.16)} strokeWidth={1.5} strokeLinejoin="round" />;
        })}
      </g>

      <g opacity={1 - solid * 0.85}>
        <Draw d={starPath} at={T.beat} dur={50} frame={frame} w={6} c={p.line} />
        {STAR.map((a, i) => (
          <Draw key={i} d={`M0,0 L${a.join(',')}`} at={T.beats(2) + i * 2} dur={18} frame={frame} w={i % 2 ? 2 : 3} c={p.line} />
        ))}
        <Draw d={stemPath} at={T.beats(2)} dur={30} frame={frame} w={5} c={p.line} />
        <Draw d={basePath} at={T.beats(2) + 12} dur={34} frame={frame} w={6} c={p.line} />
        <Draw d={cordPath} at={T.beats(3)} dur={34} frame={frame} w={5} c={p.line} />
        <Draw d={plugPath} at={T.beats(3) + 18} dur={20} frame={frame} w={4} c={p.line} />
      </g>
    </svg>
  );
}

/** A dimension line with slashed ticks that snaps open from its middle. */
function Dim({ x1, y1, x2, y2, t, c }: { x1: number; y1: number; x2: number; y2: number; t: number; c: string }) {
  const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2];
  const at = (x: number, y: number): [number, number] => [mix(mx, x, t), mix(my, y, t)];
  const a = at(x1, y1);
  const b = at(x2, y2);
  if (t <= 0) return null;
  return (
    <g stroke={c} strokeLinecap="round">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} strokeWidth={3} />
      {[a, b].map(([x, y], i) => (
        <line key={i} x1={x - 11} y1={y + 11} x2={x + 11} y2={y - 11} strokeWidth={5} />
      ))}
    </g>
  );
}

export default function ProductSpecReveal(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const end = video.durationInFrames;
  const dark = luma(p.background) < 140;

  // The switch: on, a dip, on for good. After that it breathes.
  // On the last bar it surges once more, so the closing hold has an event of its own.
  const surge = keys(frame, [T.bars(4) - 2, T.bars(4) + 5, T.bars(4) + 44], [0, 1, 0], [ease.out, ease.inOut]);
  const ring = prog(frame, T.bars(4), 60);
  const on = frame < HIT ? 0 : keys(frame, [HIT, HIT + 4, HIT + 9, HIT + 13, HIT + 26], [0, 1, 0.35, 1.1, 1], ease.linear) * (1 + Math.sin(frame / 22) * 0.05 + surge * 0.7);
  const slide = prog(frame, HIT + 4, 54, ease.out);
  const lampX = mix(W / 2, 1430, slide);
  const lampY = mix(420, 436, slide);
  const push = mix(1, 1.05, prog(frame, 0, HIT, ease.inOutSoft)) * mix(1, 0.97, slide) + prog(frame, HIT + 60, 240, ease.linear) * 0.03 + surge * 0.035;
  const shake = frame >= HIT && frame < HIT + 20 ? Math.exp(-(frame - HIT) / 6) * Math.sin(frame * 2.1) * 12 : 0;
  const flash = keys(frame, [HIT - 1, HIT + 2, HIT + 30], [0, 1, 0], [ease.out, ease.outSoft]);
  const outro = prog(frame, end - 32, 32, ease.inOut);
  const specsOut = prog(frame, HIT - 10, 12, ease.in);

  const name = p.product.toUpperCase();
  const wide = !['shoulders', 'bebas', 'anton'].includes(p.font);
  const nameSize = Math.min(340, 960 / (name.length * (wide ? 0.72 : 0.47)));
  const nameStyle = { position: 'absolute' as const, left: 120, top: 300, ...displayFace(p.font), fontSize: nameSize, lineHeight: 0.9, whiteSpace: 'nowrap' as const, letterSpacing: '-0.01em' };
  const nameBottom = 300 + nameSize * 0.9;

  const specs = [
    { v: p.spec1, l: p.spec1Label, at: T.bars(1), x: 120, y: 236, from: [640, 300], to: [W / 2 - R * 0.8, 340] },
    { v: p.spec2, l: p.spec2Label, at: T.bars(1) + T.beat, x: 120, y: 650, from: [640, 714], to: [W / 2 - 130, 420 + FLOOR - 18] },
    { v: p.spec3, l: p.spec3Label, at: T.bars(1) + T.beats(2), x: 1330, y: 236, from: [1300, 300], to: [W / 2 + R * 0.55, 330] },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.line, fontFamily: FONTS.outfit }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={false}
        lift={hexA(p.surface, 0.5)}
        glows={
          dark
            ? [
                { x: lampX, y: lampY, size: 1500, color: hexA(p.surface, 0.9), opacity: 0.7 + 0.15 * Math.sin(frame / 40) },
                { x: lampX, y: lampY, size: 1700, color: hexA(p.pop, 0.55), opacity: on * 0.55 },
              ]
            : []
        }
        grain={0}
        vignette={0}
      />
      {/* Drafting grid drifts slowly so no hold is ever frozen */}
      <AbsoluteFill
        style={{
          opacity: dark ? 0.24 : 0.4,
          backgroundImage: [0.45, 1].flatMap((k) => [`linear-gradient(${hexA(p.faint, k)} 1.5px, transparent 1.5px)`, `linear-gradient(90deg, ${hexA(p.faint, k)} 1.5px, transparent 1.5px)`]).join(','),
          backgroundSize: '48px 48px, 48px 48px, 240px 240px, 240px 240px',
          backgroundPosition: `${-frame * 0.25}px ${-frame * 0.12}px`,
        }}
      />

      <AbsoluteFill style={{ opacity: 1 - outro, translate: `${shake}px ${shake * 0.6}px` }}>
        <Dust frame={frame} width={W} height={H} count={46} color={dark ? p.line : p.faint} seed={7} opacity={0.4} speed={0.8} maxSize={5} />

        {/* Rays behind the lit star */}
        {on > 0 && (
          <svg width={W} height={H} style={{ position: 'absolute', inset: 0, mixBlendMode: dark ? 'screen' : 'multiply', opacity: on * (dark ? 0.32 : 0.3) }}>
            <defs>
              <radialGradient id="psr-ray" gradientUnits="userSpaceOnUse" cx={0} cy={0} r={820}>
                <stop offset="0.22" stopColor={p.pop} stopOpacity="0.9" />
                <stop offset="1" stopColor={p.pop} stopOpacity="0" />
              </radialGradient>
            </defs>
            <g transform={`translate(${lampX} ${lampY}) rotate(${frame * 0.22}) scale(${prog(frame, HIT, 40)})`}>
              {Array.from({ length: 20 }, (_, i) => (
                <polygon key={i} points="0,0 820,-42 820,42" fill="url(#psr-ray)" transform={`rotate(${i * 18})`} opacity={i % 2 ? 0.45 : 0.9} />
              ))}
            </g>
          </svg>
        )}
        {ring > 0 && (
          <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
            <circle cx={lampX} cy={lampY} r={mix(R * 1.05, 900, ring)} fill="none" stroke={p.pop} strokeWidth={mix(9, 1, ring)} opacity={(1 - ring) * 0.8} />
          </svg>
        )}
        <Streaks frame={frame} start={HIT} dur={46} direction="out" count={dark ? 130 : 0} width={W} height={H} cx={W / 2} cy={lampY} seed={4} intensity={0.9} color={p.pop} highlight={p.line} />

        <div style={{ position: 'absolute', left: lampX, top: lampY, scale: String(push) }}>
          {p.productImage ? (
            <>
              {/* A photo is traced first: a pale one-colour print wiped upward, then full colour on the hit. */}
              <Img
                src={p.productImage}
                style={{
                  position: 'absolute', left: -380, top: -330, width: 760, height: 760, objectFit: 'contain',
                  filter: frame < HIT ? 'grayscale(1) contrast(1.3) brightness(1.2)' : `drop-shadow(0 30px 50px ${hexA('#000000', 0.35)})`,
                  mixBlendMode: frame < HIT ? 'luminosity' : 'normal',
                  opacity: frame < HIT ? 0.6 : 1,
                  clipPath: `inset(${100 - prog(frame, 20, 90, ease.inOutSoft) * 100}% 0 0 0)`,
                }}
              />
              <svg width={1} height={1} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
                {[[-400, -350, 1, 1], [400, -350, -1, 1], [-400, 450, 1, -1], [400, 450, -1, -1]].map(([x, y, sx, sy], i) => (
                  <path key={i} d={`M${x},${y + sy * 70} V${y} H${x + sx * 70}`} fill="none" stroke={p.line} strokeWidth={5} opacity={prog(frame, i * 6, 20) * (1 - slide)} />
                ))}
              </svg>
            </>
          ) : (
            <Lamp frame={frame} p={p} on={on} />
          )}
        </div>

        {/* Bars 1–2: overall dimensions, then a spec per beat */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: 1 - specsOut }}>
          <Dim x1={W / 2 - R} y1={930} x2={W / 2 + R} y2={930} t={prog(frame, T.bars(1) - 4, 24)} c={p.line} />
          {specs.map((s, i) => {
            const t = prog(frame, s.at + 3, 18);
            return t > 0 ? (
              <g key={i} stroke={p.line} strokeWidth={3} fill={p.line}>
                <line x1={s.from[0]} y1={s.from[1]} x2={mix(s.from[0], s.to[0], t)} y2={mix(s.from[1], s.to[1], t)} />
                <circle cx={mix(s.from[0], s.to[0], t)} cy={mix(s.from[1], s.to[1], t)} r={8} />
              </g>
            ) : null;
          })}
        </svg>
        <div style={{ position: 'absolute', left: W / 2 - 300, width: 600, textAlign: 'center', top: 950, fontFamily: FONTS.mono, fontSize: 44, opacity: prog(frame, T.bars(1) + 6, 14) * (1 - specsOut) }}>{p.dimension}</div>
        {specs.map((s, i) => {
          const t = prog(frame, s.at, 20, ease.out);
          return (
            <div key={i} style={{ position: 'absolute', left: s.x, top: s.y, width: 520, opacity: clamp(t * 1.6) * (1 - specsOut), translate: `${(i === 2 ? 1 : -1) * ((1 - t) * 60 + specsOut * 60)}px 0`, filter: t < 1 ? `blur(${(1 - t) * 10}px)` : undefined }}>
              <div style={{ ...displayFace(p.font), fontSize: s.v.length > 10 ? 104 : 128, lineHeight: 0.95, whiteSpace: 'nowrap' }}>{s.v}</div>
              <div style={{ fontSize: 44, lineHeight: 1.2, marginTop: 10 }}>{s.l}</div>
            </div>
          );
        })}

        {/* Header: brand and what's being drawn */}
        <div style={{ position: 'absolute', left: 120, top: 104, display: 'flex', alignItems: 'baseline', gap: 28, whiteSpace: 'nowrap' }}>
          <span style={{ ...displayFace(p.font), fontSize: 60, lineHeight: 1, opacity: prog(frame, 4, 20) }}>{p.brand.toUpperCase()}</span>
          <span style={{ fontFamily: FONTS.mono, fontSize: 34, opacity: 1 - prog(frame, HIT - 6, 10) }}>{typed(frame, 12, FPS, 30, p.drawing)}</span>
        </div>

        {/* Bar 3: name */}
        {frame >= HIT && (
          <>
            <SweepReveal frame={frame} start={HIT + 4} dur={32} style={nameStyle}>{name}</SweepReveal>
            {dark && <Glint frame={frame} start={T.bars(4)} dur={46} style={nameStyle}>{name}</Glint>}
            <WordsIn text={p.tagline} frame={frame} start={HIT + T.beat} style={{ position: 'absolute', left: 124, top: nameBottom + 30, width: 960, fontSize: 56, lineHeight: 1.2 }} />
          </>
        )}

        {/* Bar 4: price, on the dimension line */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <Dim x1={124} y1={nameBottom + 150} x2={1000} y2={nameBottom + 150} t={prog(frame, T.bars(3) - 10, 30)} c={p.line} />
        </svg>
        <div style={{ position: 'absolute', left: 124, top: nameBottom + 184, display: 'flex', alignItems: 'center', gap: 36, whiteSpace: 'nowrap' }}>
          <span style={{ ...displayFace(p.font), fontSize: 150, lineHeight: 0.9, display: 'inline-block', scale: String(mix(0.6, 1, prog(frame, T.bars(3), 24, ease.backOut))), transformOrigin: '0 60%', opacity: prog(frame, T.bars(3), 8) }}>{p.price}</span>
          <span style={{ fontSize: 48, fontWeight: 500, opacity: prog(frame, T.bars(3) + T.beat, 18), translate: `${(1 - prog(frame, T.bars(3) + T.beat, 24)) * 30}px 0` }}>{p.offer}</span>
        </div>

        {/* Bar 4, beat 3: call to action */}
        <div
          style={{
            position: 'absolute', left: 124, top: nameBottom + 350, padding: '24px 44px', fontSize: 46, fontWeight: 800, whiteSpace: 'nowrap',
            background: p.line, color: dark ? p.background : '#FFFFFF',
            clipPath: `inset(0 ${100 - prog(frame, T.bars(3) + T.beats(2), 28, ease.inOutSoft) * 100}% 0 0)`,
          }}
        >
          {p.cta}
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at ${W / 2}px ${lampY}px, ${hexA('#FFFDF0', flash)} 0%, ${hexA('#FFFDF0', flash * 0.85)} 26%, ${hexA(p.faint, flash * 0.5)} 52%, ${hexA(p.faint, 0)} 88%)`, mixBlendMode: dark ? 'screen' : 'normal' }} />
      <AbsoluteFill style={{ background: p.background, opacity: outro * 0.6 }} />
      <FilmOverlay grain={0.05} vignette={dark ? 0.32 : 0.08} frame={frame} />
    </AbsoluteFill>
  );
}
