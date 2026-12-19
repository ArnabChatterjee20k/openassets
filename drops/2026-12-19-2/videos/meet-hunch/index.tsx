import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Meet Hunch',
  category: 'intro',
  description:
    'Product intro: a draft ad asks "is this any good?", gets scanned, and the sunset gauge sweeps up to its score on the beat with a pop. Then the product name sweeps in with the tagline and a CTA.',
  tags: ['intro', 'product', 'saas', 'ads', 'score', 'explainer'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120 frames. 4 bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('Meet'),
  product: text('Product name').default('Hunch'),
  tagline: text().default('Score your ads before you spend a dollar.'),
  cta: text('Call to action').default('Try it free  ·  hunch.ai'),
  noteBefore: text('Note before score').default('is this any good?'),
  noteAfter: text('Note after score').default('ship it!'),
  score: num(0, 100, 1, 'Score').default(92),
  adBrand: text('Ad · brand').default('Knitwell'),
  adHeadline: text('Ad · headline').default('Winter Sale: 30% off cozy knits'),
  adImage: image('Ad image (optional)').default(''),
  font: font('Title font').default('fredoka'),
  background: color().default('#FFEDE1'),
  surface: color().default('#FFD3C2'),
  ink: color('Text').default('#3D0E2A'),
  accent: color().default('#FF4F6D'),
  accent2: color('Second accent').default('#7B2CBF'),
  pop: color().default('#FFB627'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  lilac: { background: '#E9E3F5', surface: '#D6CCEC', ink: '#231942', accent: '#5E4AE3', accent2: '#F49CBB', pop: '#2EC4B6', score: 88 },
  dusk: { background: '#2B1B2E', surface: '#45293F', ink: '#FFE9D6', accent: '#FF8E5E', accent2: '#E5487A', pop: '#FFD27F' },
  citrus: { background: '#FFF8E1', surface: '#FFE9A8', ink: '#1C2B1A', accent: '#FF7A00', accent2: '#2BB24C', pop: '#FF3D7F', font: 'shrikhand', product: 'Hunch', noteAfter: 'winner!' },
};

type P = z.infer<typeof schema>;

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

// Timeline (frames)
const CARD_IN = 6;
const NOTE_IN = T.beats(2);
const SCAN = T.beats(3);
const GAUGE_IN = T.bars(1);
const HIT = T.bars(1) + T.beats(1.5); // needle lands on the off-beat before beat 6
const MOVE = T.bars(2);
const TITLE = T.bars(2) + 16;
const CTA = T.bars(3);
const GLINT = T.bars(3) + T.beats(1);
const END = T.bars(4);

/** The sunset creative inside the mock ad. */
function SunsetArt({ w, h, p }: { w: number; h: number; p: P }) {
  const r = w * 0.28;
  const sy = h * 0.8;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: 'block' }}>
      <defs>
        <linearGradient id="mh-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.accent2} />
          <stop offset="0.55" stopColor={p.accent} />
          <stop offset="1" stopColor={p.pop} />
        </linearGradient>
        <clipPath id="mh-sun">
          <circle cx={w / 2} cy={sy} r={r} />
        </clipPath>
      </defs>
      <rect width={w} height={h} fill="url(#mh-sky)" />
      <circle cx={w / 2} cy={sy} r={r} fill="#FFF3D6" />
      <g clipPath="url(#mh-sun)">
        {[0.15, 0.32, 0.5].map((k, i) => (
          <rect key={k} x={0} y={sy - r * k - 4} width={w} height={5 + i * 3} fill={p.accent} />
        ))}
      </g>
      <path d={`M0 ${sy} Q ${w * 0.25} ${sy - h * 0.08} ${w * 0.5} ${sy} T ${w} ${sy - h * 0.03} V ${h} H 0 Z`} fill={p.accent2} />
      <path d={`M0 ${h * 0.92} Q ${w * 0.4} ${h * 0.82} ${w * 0.75} ${h * 0.92} T ${w} ${h * 0.88} V ${h} H 0 Z`} fill={p.ink} opacity={0.5} />
    </svg>
  );
}

function Gauge({ cx, cy, r, value, p, glow }: { cx: number; cy: number; r: number; value: number; p: P; glow: number }) {
  const sw = r * 0.2;
  const bands = 5;
  const a = Math.PI * (1 - clamp(value / 100));
  const arc = (a0: number, a1: number, rr: number) =>
    `M${cx + Math.cos(a0) * rr},${cy - Math.sin(a0) * rr} A${rr},${rr} 0 0 1 ${cx + Math.cos(a1) * rr},${cy - Math.sin(a1) * rr}`;
  const colors = [p.accent2, mixHex(p.accent2, p.accent, 0.5), p.accent, mixHex(p.accent, p.pop, 0.5), p.pop];
  return (
    <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      {/* faint full track, then the lit bands up to the value */}
      {colors.map((c, i) => {
        const a0 = Math.PI - (i / bands) * Math.PI - 0.025;
        const a1 = Math.PI - ((i + 1) / bands) * Math.PI + 0.025;
        const lit = clamp((value / 100 - i / bands) * bands);
        const aLit = a0 - (a0 - a1) * lit;
        return (
          <g key={i}>
            <path d={arc(a0, a1, r)} stroke={hexA(p.ink, 0.08)} strokeWidth={sw} fill="none" strokeLinecap="round" />
            {lit > 0.01 && <path d={arc(a0, aLit, r)} stroke={c} strokeWidth={sw} fill="none" strokeLinecap="round" style={{ filter: glow > 0 ? `drop-shadow(0 0 ${glow * 24}px ${hexA(c, 0.8)})` : undefined }} />}
          </g>
        );
      })}
      {/* ticks */}
      {Array.from({ length: 11 }, (_, i) => {
        const t = Math.PI - (i / 10) * Math.PI;
        const r1 = r - sw * 0.9;
        const r2 = r1 - (i % 5 === 0 ? r * 0.1 : r * 0.05);
        return <line key={i} x1={cx + Math.cos(t) * r1} y1={cy - Math.sin(t) * r1} x2={cx + Math.cos(t) * r2} y2={cy - Math.sin(t) * r2} stroke={hexA(p.ink, 0.5)} strokeWidth={i % 5 === 0 ? 4 : 2} strokeLinecap="round" />;
      })}
      {/* needle */}
      <g transform={`translate(${cx} ${cy}) rotate(${(-a * 180) / Math.PI})`}>
        <path d={`M0 ${-r * 0.045} L${r * 0.72} 0 L0 ${r * 0.045} Z`} fill={p.ink} />
      </g>
      <circle cx={cx} cy={cy} r={r * 0.09} fill={p.accent} stroke={p.ink} strokeWidth={r * 0.025} />
    </svg>
  );
}

function mixHex(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round((((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t)).toString(16).padStart(2, '0');
  return `#${ch(16)}${ch(8)}${ch(0)}`;
}

/** Four-point sparkle that flies out from the hit. */
function Spark({ x, y, s, c, rot }: { x: number; y: number; s: number; c: string; rot: number }) {
  return (
    <svg style={{ position: 'absolute', left: x - s, top: y - s, width: s * 2, height: s * 2, overflow: 'visible', rotate: `${rot}deg` }} viewBox="-10 -10 20 20">
      <path d="M0 -10 Q1.5 -1.5 10 0 Q1.5 1.5 0 10 Q-1.5 1.5 -10 0 Q-1.5 -1.5 0 -10Z" fill={c} />
    </svg>
  );
}

export default function MeetHunch(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = lum(p.background) < 120;

  // Layout A (bars 1–2): card + gauge side by side. Layout B (bars 3–4): they
  // tuck to the right as a badge and the title takes the left.
  const mv = prog(frame, MOVE, 44, ease.inOut);
  const cardW = 470;
  const cardH = 600;
  const cardX = mix(700, 1395, mv);
  const cardY = mix(540, 560, mv);
  const cardS = mix(1, 0.82, mv);
  const gR = mix(210, 120, mv);
  const gX = mix(1290, 1395 + cardW * 0.82 * 0.5 - 10, mv);
  const gY = mix(620, 560 - cardH * 0.82 * 0.5 + 40, mv);

  // Card entrance and gauge fill
  const cardIn = prog(frame, CARD_IN, 34, ease.out);
  const gaugeIn = prog(frame, GAUGE_IN - 6, 26, ease.backOut);
  const fill = keys(frame, [GAUGE_IN, HIT - 4, HIT + 6, HIT + 22], [0, p.score + 6, p.score - 2, p.score], [ease.inOutSoft, ease.out, ease.inOutSoft]);
  const shown = Math.round(clamp(fill, 0, 100));
  const hitT = prog(frame, HIT, 50, ease.out);
  const flash = keys(frame, [HIT - 2, HIT + 2, HIT + 30], [0, 1, 0], [ease.out, ease.outSoft]);
  const shake = frame >= HIT && frame < HIT + 14 ? Math.sin(frame * 2.1) * (1 - (frame - HIT) / 14) * 8 : 0;
  const push = mix(1, 1.04, prog(frame, 0, END, ease.inOutSoft));
  const outro = prog(frame, END - 30, 30, ease.inOut);
  const breathe = Math.sin(frame / 36);

  const noteSwap = frame >= HIT;
  const noteIn = noteSwap ? prog(frame, HIT + 4, 20, ease.backOut) : prog(frame, NOTE_IN, 22, ease.out);
  const noteOut = prog(frame, MOVE - 10, 16, ease.in);
  const scanY = prog(frame, SCAN, T.beats(1.8), ease.inOutSoft);
  const scanOn = frame >= SCAN && frame < HIT - 2 ? 1 : 0;
  const scoreScale = frame >= HIT ? mix(1.35, 1, prog(frame, HIT, 22, ease.out)) : 1;

  const TITLE_SIZE = p.product.length > 8 ? 170 : 230;
  const titleBlock = {
    position: 'absolute' as const,
    left: 150,
    top: 300,
    ...displayFace(p.font),
    fontSize: TITLE_SIZE,
    lineHeight: 1,
    letterSpacing: '-0.035em',
    whiteSpace: 'nowrap' as const,
    color: p.ink,
  };

  const sparks = Array.from({ length: 14 }, (_, i) => {
    const ang = (i / 14) * Math.PI * 2 + rand(i * 2.7) * 0.4;
    const d = mix(gR * 0.4, gR * (1.6 + rand(i * 5.1) * 0.8), hitT);
    return { x: gX + Math.cos(ang) * d, y: gY - gR * 0.3 + Math.sin(ang) * d * 0.8, s: (10 + rand(i * 3.3) * 14) * (1 - hitT), c: [p.pop, p.accent, p.accent2][i % 3], rot: hitT * 180 * (i % 2 ? 1 : -1) };
  });

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink, fontFamily: FONTS.outfit }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.08 : 0.14, size: 44, y: -frame * 0.15, color: dark ? '255,255,255' : '61,14,42' }}
        lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.55)'}
        glows={[]}
        grain={0}
        vignette={0}
      />
      {/* Sunrise bands: the kit's motif, rising through bar 1 and breathing after */}
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        {[1.0, 0.78, 0.58].map((k, i) => {
          const rise = prog(frame, i * 6, 90, ease.out);
          return <circle key={k} cx={mix(W * 0.5, W * 0.72, mv)} cy={mix(H * 1.6, H * 1.12, rise) + breathe * 6} r={760 * k} fill={[hexA(p.surface, 0.7), p.surface, hexA(p.pop, 0.45)][i]} />;
        })}
      </svg>

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px ${shake * 0.4}px`, opacity: 1 - outro }}>
        <Dust frame={frame} width={W} height={H} count={40} color={p.accent} seed={4} speed={0.7} opacity={dark ? 0.5 : 0.35} maxSize={7} />

        {/* the ad card */}
        <div
          style={{
            position: 'absolute',
            left: cardX - cardW / 2,
            top: cardY - cardH / 2,
            width: cardW,
            height: cardH,
            scale: String(cardS * mix(1.08, 1, cardIn)),
            rotate: `${mix(-3, -4, mv) + mix(6, 0, cardIn)}deg`,
            opacity: cardIn,
            filter: cardIn < 1 ? `blur(${(1 - cardIn) * 14}px)` : undefined,
            translate: `0 ${(1 - cardIn) * 40 + breathe * 5}px`,
            borderRadius: 30,
            background: dark ? p.surface : '#FFFAF6',
            border: `4px solid ${p.ink}`,
            boxShadow: `12px 14px 0 ${p.ink}, 0 40px 80px ${hexA(p.ink, 0.18)}`,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ height: cardH * 0.6, position: 'relative', overflow: 'hidden' }}>
            {p.adImage ? <Img src={p.adImage} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <SunsetArt w={cardW} h={cardH * 0.6} p={p} />}
            {/* scan line */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: `${scanY * 100}%`,
                height: 10,
                background: `linear-gradient(90deg, transparent, #FFFFFF, transparent)`,
                boxShadow: `0 0 30px 8px ${hexA('#FFFFFF', 0.6)}`,
                opacity: scanOn * 0.9,
              }}
            />
          </div>
          <div style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 14, flex: 1, justifyContent: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 24 }}>
              <span style={{ width: 30, height: 30, borderRadius: '50%', background: p.accent }} />
              <b style={{ fontWeight: 800 }}>{p.adBrand}</b>
              <span style={{ opacity: 0.6 }}>· Sponsored</span>
            </div>
            <div style={{ ...displayFace('fredoka'), fontSize: 38, lineHeight: 1.05 }}>{p.adHeadline}</div>
            <div style={{ alignSelf: 'flex-start', fontSize: 22, fontWeight: 800, padding: '10px 24px', borderRadius: 999, background: p.ink, color: p.background }}>Shop now</div>
          </div>
        </div>

        {/* handwritten note beside the card (bars 1–2) */}
        <div
          style={{
            position: 'absolute',
            left: 700 - cardW / 2 - 420,
            top: 230,
            width: 360,
            zIndex: 2,
            fontFamily: FONTS.caveat,
            fontWeight: 700,
            fontSize: 66,
            lineHeight: 1,
            color: noteSwap ? p.accent : p.accent2,
            rotate: '-7deg',
            textAlign: 'right',
            opacity: clamp(noteIn * 1.4) * (1 - noteOut),
            scale: String(noteSwap ? mix(0.6, 1, noteIn) : 1),
            translate: `0 ${noteSwap ? 0 : (1 - noteIn) * 20}px`,
            clipPath: noteSwap ? undefined : `inset(0 ${(1 - noteIn) * 100}% 0 0)`,
          }}
        >
          {noteSwap ? p.noteAfter : p.noteBefore}
          <svg width={140} height={90} viewBox="0 0 140 90" style={{ display: 'block', marginLeft: 'auto', marginTop: 4, overflow: 'visible' }}>
            <path d="M20 10 C 60 10, 100 30, 128 70" fill="none" stroke="currentColor" strokeWidth={5} strokeLinecap="round" strokeDasharray={200} strokeDashoffset={200 * (1 - clamp(noteIn))} />
            <path d="M108 66 L130 74 L132 50" fill="none" stroke="currentColor" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={noteIn > 0.8 ? 1 : 0} />
          </svg>
        </div>

        {/* gauge: plate + arc + number */}
        <div style={{ position: 'absolute', inset: 0, opacity: clamp(gaugeIn * 1.5), scale: String(mix(0.7, 1, gaugeIn)), transformOrigin: `${gX}px ${gY}px`, translate: `0 ${Math.sin(frame / 30 + 1.2) * 7 * prog(frame, HIT, 40)}px`, rotate: `${Math.sin(frame / 45) * 1.2 * prog(frame, HIT, 40)}deg` }}>
          <div
            style={{
              position: 'absolute',
              left: gX - gR * 1.3,
              top: gY - gR * 1.32,
              width: gR * 2.6,
              height: gR * 1.9,
              borderRadius: gR * 0.4,
              background: dark ? p.surface : '#FFFAF6',
              border: `4px solid ${p.ink}`,
              boxShadow: `10px 12px 0 ${p.ink}`,
              rotate: `${mix(0, 6, mv)}deg`,
            }}
          />
          <div style={{ position: 'absolute', inset: 0, rotate: `${mix(0, 6, mv)}deg`, transformOrigin: `${gX}px ${gY}px` }}>
            <Gauge cx={gX} cy={gY} r={gR} value={fill} p={p} glow={frame >= HIT ? 1 - hitT * 0.6 : 0} />
            <div
              style={{
                position: 'absolute',
                left: gX - gR,
                width: gR * 2,
                top: gY - gR * 0.62,
                textAlign: 'center',
                ...displayFace('fredoka'),
                fontSize: gR * 0.44,
                lineHeight: 1,
                scale: String(scoreScale),
                color: frame >= HIT ? p.accent : p.ink,
              }}
            >
              {shown}
            </div>
            <div style={{ position: 'absolute', left: gX - gR, width: gR * 2, top: gY + gR * 0.16, textAlign: 'center', fontWeight: 800, fontSize: Math.max(18, gR * 0.11), letterSpacing: '0.2em', textTransform: 'uppercase', opacity: 0.7 }}>
              Hunch score
            </div>
          </div>
        </div>

        {/* the hit: shockwave rings + sparks */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {frame >= HIT && (
            <>
              <circle cx={gX} cy={gY - gR * 0.3} r={gR * 1.2 + hitT * 520} fill="none" stroke={p.accent} strokeWidth={mix(12, 1, hitT)} opacity={(1 - hitT) * 0.7} />
              <circle cx={gX} cy={gY - gR * 0.3} r={gR * 1.1 + prog(frame, HIT + 6, 60) * 380} fill="none" stroke={p.pop} strokeWidth={mix(6, 1, prog(frame, HIT + 6, 60))} opacity={(1 - prog(frame, HIT + 6, 60)) * 0.8} />
            </>
          )}
        </svg>
        {frame >= HIT && frame < HIT + 52 && sparks.map((s, i) => <Spark key={i} {...s} />)}

        {/* Title side (bars 3–4) */}
        {frame >= TITLE - 8 && (
          <>
            <div
              style={{
                position: 'absolute',
                left: 156,
                top: 250,
                fontFamily: FONTS.outfit,
                fontWeight: 800,
                fontSize: 34,
                letterSpacing: '0.32em',
                textTransform: 'uppercase',
                color: p.accent,
                opacity: prog(frame, TITLE - 8, 24),
                translate: `0 ${mix(16, 0, prog(frame, TITLE - 8, 24))}px`,
              }}
            >
              {p.eyebrow}
            </div>
            <SweepReveal frame={frame} start={TITLE} dur={34} style={titleBlock}>
              {p.product}
            </SweepReveal>
            <Glint frame={frame} start={GLINT} dur={44} style={{ ...titleBlock, color: '#FFFFFF' }}>
              {p.product}
            </Glint>
            {/* hand-drawn underline in the second accent */}
            <svg width={560} height={40} viewBox="0 0 560 40" style={{ position: 'absolute', left: 150, top: 300 + TITLE_SIZE * 1.02, overflow: 'visible' }}>
              <path d="M6 26 C 140 8, 300 6, 550 18" fill="none" stroke={p.accent2} strokeWidth={10} strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - prog(frame, TITLE + 24, 30, ease.inOutSoft))} />
            </svg>
            <WordsIn
              text={p.tagline}
              frame={frame}
              start={TITLE + 30}
              stagger={4}
              style={{ position: 'absolute', left: 156, top: 300 + TITLE_SIZE * 1.02 + 70, width: 820, fontFamily: FONTS.outfit, fontWeight: 500, fontSize: 54, lineHeight: 1.15 }}
            />
            <div
              style={{
                position: 'absolute',
                left: 156,
                top: 300 + TITLE_SIZE * 1.02 + 230,
                fontWeight: 800,
                fontSize: 40,
                padding: '22px 44px',
                borderRadius: 999,
                color: '#FFF8F3',
                background: p.accent,
                border: `4px solid ${p.ink}`,
                boxShadow: `8px 10px 0 ${p.ink}`,
                whiteSpace: 'pre',
                scale: String(prog(frame, CTA, 26, ease.backOut)),
                transformOrigin: 'left center',
                opacity: clamp(prog(frame, CTA, 10)),
              }}
            >
              {p.cta}
            </div>
          </>
        )}
      </AbsoluteFill>

      {/* bloom on the hit */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${(gX / W) * 100}% ${((gY - gR * 0.3) / H) * 100}%, ${hexA('#FFFFFF', flash * 0.9)} 0%, ${hexA(p.pop, flash * 0.5)} 18%, transparent 50%)`,
          mixBlendMode: dark ? 'screen' : 'normal',
          pointerEvents: 'none',
        }}
      />
      <FilmOverlay grain={0.045} vignette={dark ? 0.45 : 0.12} frame={frame} />
    </AbsoluteFill>
  );
}
