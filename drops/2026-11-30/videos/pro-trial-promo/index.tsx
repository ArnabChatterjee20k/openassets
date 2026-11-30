import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Pro Trial Promo',
  category: 'promo',
  description:
    'Promo film for a mail app: a messy inbox of tilted mail cards rains in while the unread counter climbs; on the downbeat everything snaps into four tidy lanes, the counter slams to 0, then the Pro offer, promo code and CTA land on the beat.',
  tags: ['promo', 'offer', 'email', 'saas', 'memphis', 'trial'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120 frames. 4 bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  counterLabel: text('Counter label').default('unread'),
  counterValue: num(10, 99999, 1, 'Unread count').default(1284),
  headline: text().default('Inbox, kempt.'),
  highlight: text('Highlighted word').default('kempt'),
  body: textarea().default('Receipts file themselves, newsletters wait for your 8 am digest and cold pitches stay muted.'),
  offerLead: text('Offer lead').default('Kempt Pro'),
  offer: text('Offer').default('3 months free'),
  code: text('Promo code').default('TIDY90'),
  cta: text('Call to action').default('Start free · kempt.mail/pro'),
  lane1: text('Lane 1').default('Humans'),
  lane2: text('Lane 2').default('Receipts'),
  lane3: text('Lane 3').default('Newsletters'),
  lane4: text('Lane 4').default('Pitches'),
  font: font('Headline font').default('chakra'),
  background: color().default('#FFF6E9'),
  surface: color('Cards').default('#FFE3D3'),
  ink: color('Ink').default('#1A1A2E'),
  accent: color().default('#FF6F91'),
  accent2: color('Second color').default('#00B3A4'),
  pop: color('Pop').default('#FFC93C'),
  productImage: image('App screenshot (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  riso: { background: '#F4EFE6', surface: '#EAE2D3', ink: '#1F2A6B', accent: '#FF48B0', accent2: '#0078BF', pop: '#FFE800' },
  acid: { background: '#0B0B0B', surface: '#1A1A1A', ink: '#F0FFE0', accent: '#C6FF00', accent2: '#FF00E5', pop: '#00F0FF', offer: '50% off a year', code: 'KEMPT50' },
  bauhaus: { font: 'archivo', background: '#F2EBDD', surface: '#E4D9C4', ink: '#111111', accent: '#D9381E', accent2: '#1D4E9E', pop: '#F2B90F', headline: 'Sorted on arrival.', highlight: 'Sorted' },
};

type P = z.infer<typeof schema>;

const HIT = T.bars(1);
const OFFER = T.bars(2);
const CTA = T.bars(3);
const END = video.durationInFrames;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
};

// Mail that lands in the messy inbox; `lane` decides where it gets sorted.
const MAIL: { s: string; lane: number }[] = [
  { s: 'Lunch Thursday?', lane: 0 },
  { s: 'Order #4471 shipped', lane: 1 },
  { s: 'Design Weekly #212', lane: 2 },
  { s: 'Quick 15 min call?', lane: 3 },
  { s: 'Re: offer letter', lane: 0 },
  { s: 'Invoice INV-2209', lane: 1 },
  { s: 'The Sunday Edit', lane: 2 },
  { s: 'Boost your SEO 300%', lane: 3 },
  { s: 'Photos from Sat!', lane: 0 },
  { s: 'Your ride receipt', lane: 1 },
  { s: 'Product digest', lane: 2 },
  { s: 'Partnership idea', lane: 3 },
];

// Lanes block geometry (right half).
const LX = 1060;
const LW = 720;
const LH = 118;
const LSTEP = 150;
const LY = 540 - (LSTEP * 3 + LH) / 2;

export default function ProTrialPromo(p: P) {
  const frame = useCurrentFrame();
  const W = 1920;
  const H = 1080;
  const dark = isDark(p.background);
  const card = dark ? p.surface : '#FFFDF8';
  const laneTint = [p.accent, p.pop, p.accent2, p.surface];
  const laneNames = [p.lane1, p.lane2, p.lane3, p.lane4];
  const laneCounts = [3, 14, 8, 27];

  // Camera: slow push, shake on the hit, exit.
  const push = mix(1, 1.04, prog(frame, 0, END, ease.inOutSoft));
  const shakeK = Math.exp(-Math.max(0, frame - HIT) / 7) * (frame >= HIT ? 1 : 0);
  const shake = `${Math.sin(frame * 2.3) * 12 * shakeK}px ${Math.cos(frame * 1.9) * 9 * shakeK}px`;
  const outro = prog(frame, END - 30, 30, ease.in);
  const flash = keys(frame, [HIT - 1, HIT + 2, HIT + 22], [0, 1, 0], [ease.out, ease.outSoft]);

  // Counter card: climbs during bar 1, slams to 0, then shrinks into the top-left chip.
  const climb = prog(frame, 6, HIT - 14, ease.inOutSoft);
  const count = frame >= HIT ? 0 : Math.round(p.counterValue * climb);
  const dock = prog(frame, HIT + 6, 24, ease.inOut);
  // A fresh message drops into lane 1 during the hold: proof it keeps sorting.
  const PING = CTA - 36;
  const pingFly = prog(frame, PING - 24, 24, ease.inOutSoft);
  const pingPop = keys(frame, [PING, PING + 5, PING + 20], [0, 1, 0], [ease.out, ease.outSoft]);
  const counterIn = prog(frame, 0, 20, ease.out);
  const tension = frame > HIT - 26 && frame < HIT ? prog(frame, HIT - 26, 26, ease.in) : 0;

  const TITLE = 168;
  const headY = 236;
  const hi = p.highlight ? p.headline.indexOf(p.highlight) : -1;
  const swipe = prog(frame, HIT + 34, 18, ease.out);
  const headline =
    hi < 0 ? (
      p.headline
    ) : (
      <>
        {p.headline.slice(0, hi)}
        <span style={{ position: 'relative', display: 'inline-block' }}>
          <span style={{ position: 'absolute', left: '-0.05em', right: '-0.05em', bottom: '0.08em', height: '0.4em', background: p.accent, zIndex: -1, rotate: '-1.5deg', scale: `${swipe} 1`, transformOrigin: 'left center' }} />
          {p.highlight}
        </span>
        {p.headline.slice(hi + p.highlight.length)}
      </>
    );
  const titleBlock = {
    position: 'absolute' as const,
    left: 140,
    top: headY,
    width: 840,
    ...displayFace(p.font),
    fontSize: TITLE,
    lineHeight: 0.92,
    letterSpacing: '-0.03em',
    color: p.ink,
    isolation: 'isolate' as const,
  };

  const bodyOut = prog(frame, OFFER - 14, 14, ease.in);
  const imgIn = p.productImage ? prog(frame, OFFER + 6, 30, ease.out) : 0;
  const lanesOut = p.productImage ? prog(frame, OFFER - 6, 22, ease.in) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink, fontFamily: FONTS.sora }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.1 : 0.13, size: 44, y: -frame * 0.15, color: dark ? '255,255,255' : '26,26,46', fade: 0.95 }}
        lift={dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.5)'}
        glows={[]}
        grain={0}
        vignette={dark ? 0.4 : 0.05}
      />

      <AbsoluteFill style={{ scale: String(push * mix(1, 0.96, outro)), translate: frame >= END - 30 ? `0 ${outro * 60}px` : shake, opacity: 1 - outro, filter: outro > 0.02 ? `blur(${outro * 10}px)` : undefined }}>
        {/* Memphis furniture that drifts the whole time */}
        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          <g style={{ translate: `0 ${Math.sin(frame / 50) * 10}px` }}>
            <circle cx={-40} cy={H + 40} r={mix(0, 330, prog(frame, 0, 40, ease.backOut)) + (frame >= HIT ? Math.sin((frame - HIT) / 30) * 8 : 0)} fill={p.accent} stroke={p.ink} strokeWidth={6} />
          </g>
          <path
            d={Array.from({ length: 41 }, (_, i) => `${i ? 'L' : 'M'}${1450 + i * 10} ${84 + Math.sin(i / 3 + frame / 9) * 18 * (frame >= HIT ? mix(1, 0.15, prog(frame, HIT, 20)) : 1)}`).join(' ')}
            fill="none"
            stroke={p.accent2}
            strokeWidth={10}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={prog(frame, 8, 20)}
          />
          <g transform={`translate(1810 960) rotate(${frame * 0.6})`} opacity={prog(frame, 14, 20)}>
            <polygon points="0,-46 40,24 -40,24" fill="none" stroke={p.ink} strokeWidth={6} strokeLinejoin="round" />
          </g>
          <circle cx={1840} cy={210} r={18} fill={p.pop} stroke={p.ink} strokeWidth={5} opacity={prog(frame, 20, 16)} />
          {Array.from({ length: 10 }, (_, i) => {
            const x = 60 + rand(i * 3.1) * 1800;
            const y = rand(i * 7.3) < 0.5 ? 40 + rand(i * 2.2) * 60 : H - 40 - rand(i * 5.5) * 50;
            const a = rand(i * 9.9) * 6.28 + frame / 60;
            return <line key={i} x1={x} y1={y} x2={x + Math.cos(a) * 26} y2={y + Math.sin(a) * 26} stroke={i % 2 ? p.ink : p.accent2} strokeWidth={6} strokeLinecap="round" opacity={prog(frame, 10 + i * 2, 14)} />;
          })}
        </svg>
        <Dust frame={frame} width={W} height={H} count={26} color={p.accent} seed={4} speed={0.7} opacity={0.4} maxSize={5} />

        {/* Lanes: HUD brackets draw during the tension, lanes pop on the hit */}
        <div style={{ position: 'absolute', inset: 0, translate: `${lanesOut * 1000}px 0` }}>
          <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
            {(() => {
              const k = prog(frame, HIT - 40, 34, ease.out);
              const s = 46 * k;
              const x0 = LX - 26;
              const y0 = LY - 26;
              const x1 = LX + LW + 26;
              const y1 = LY + LSTEP * 3 + LH + 26;
              const c = (ax: number, ay: number, sx: number, sy: number) => `M${ax} ${ay + sy * s} L${ax} ${ay} L${ax + sx * s} ${ay}`;
              return <path d={[c(x0, y0, 1, 1), c(x1, y0, -1, 1), c(x0, y1, 1, -1), c(x1, y1, -1, -1)].join(' ')} fill="none" stroke={p.accent2} strokeWidth={8} strokeLinecap="square" opacity={k} />;
            })()}
            {frame < HIT + 10 &&
              [0, 1, 2, 3].map((i) => (
                <rect key={i} x={LX} y={LY + i * LSTEP} width={LW} height={LH} rx={26} fill="none" stroke={hexA(p.ink, 0.35)} strokeWidth={3} strokeDasharray="14 12" strokeDashoffset={-frame * 1.5} opacity={prog(frame, HIT - 30 + i * 4, 16) * (1 - prog(frame, HIT, 10))} />
              ))}
          </svg>
          <div style={{ position: 'absolute', left: LX, top: LY - 74, fontFamily: FONTS.majormono, fontSize: 34, letterSpacing: '0.06em', opacity: prog(frame, HIT - 30, 20) }}>
            auto-sort <span style={{ color: p.accent }}>●</span> {frame >= HIT ? 'done' : 'sorting'}
          </div>
          {laneNames.map((name, i) => {
            const at = HIT + 4 + i * 5;
            const k = prog(frame, at, 22, ease.backOut);
            const n = Math.round(laneCounts[i] * prog(frame, at + 6, 50, ease.out)) + (i === 0 && frame >= PING ? 1 : 0);
            const bump = i === 0 ? pingPop : 0;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: LX,
                  top: LY + i * LSTEP,
                  width: LW,
                  height: LH,
                  display: 'flex',
                  alignItems: 'center',
                  background: card,
                  border: `5px solid ${p.ink}`,
                  borderRadius: 26,
                  overflow: 'hidden',
                  scale: String(mix(0.6, 1, k) * (1 + bump * 0.05)),
                  opacity: clamp(prog(frame, at, 8) * 1.2),
                  boxShadow: `12px 12px 0 ${bump > 0.05 ? p.accent : p.ink}`,
                }}
              >
                <div style={{ width: LH, alignSelf: 'stretch', background: laneTint[i], borderRight: `5px solid ${p.ink}`, flex: 'none' }} />
                <div style={{ flex: 1, paddingLeft: 34, fontWeight: 600, fontSize: 50, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: p.ink }}>{name}</div>
                <div style={{ ...displayFace('chakra'), fontSize: 66, paddingRight: 38, color: p.ink }}>{n}</div>
              </div>
            );
          })}
        </div>

        {/* The mess: mail cards rain in, jitter, then fly into their lanes */}
        {MAIL.map((m, i) => {
          const enter = i * 7;
          if (frame < enter || frame > HIT + 26) return null;
          const rx = 120 + rand(i * 4.7 + 1) * 1440;
          const ry = 170 + rand(i * 8.3 + 2) * 700;
          const rot = (rand(i * 2.9) - 0.5) * 50;
          const fall = prog(frame, enter, 30, ease.out);
          const jit = tension * 6;
          const fly = prog(frame, HIT + (i % 4) * 2, 16, ease.snap);
          const tx = LX + 40;
          const ty = LY + m.lane * LSTEP + LH / 2 - 40;
          const x = mix(rx, tx, fly) + Math.sin(frame * 1.7 + i) * jit;
          const y = mix(mix(-220, ry, fall), ty, fly) + Math.cos(frame * 2.1 + i) * jit;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                width: 360,
                height: 82,
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                padding: '0 22px',
                background: card,
                border: `4px solid ${p.ink}`,
                borderRadius: 18,
                boxShadow: `8px 8px 0 ${p.ink}`,
                rotate: `${mix(rot + (1 - fall) * 30, 0, fly)}deg`,
                scale: String(mix(1, 0.4, fly)),
                opacity: 1 - prog(frame, HIT + 12, 12),
                whiteSpace: 'nowrap',
              }}
            >
              <span style={{ width: 22, height: 22, borderRadius: '50%', background: laneTint[m.lane], border: `3px solid ${p.ink}`, flex: 'none' }} />
              <span style={{ fontWeight: 600, fontSize: 30, color: p.ink }}>{m.s}</span>
            </div>
          );
        })}

        {/* The incoming message during the hold, filed straight into lane 1 */}
        {frame >= PING - 24 && frame < PING + 4 && !p.productImage && (
          <div
            style={{
              position: 'absolute',
              left: mix(1500, LX + 40, pingFly),
              top: mix(-120, LY + LH / 2 - 40, pingFly),
              width: 360,
              height: 82,
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              padding: '0 22px',
              background: card,
              border: `4px solid ${p.ink}`,
              borderRadius: 18,
              boxShadow: `8px 8px 0 ${p.ink}`,
              rotate: `${mix(14, 0, pingFly)}deg`,
              scale: String(mix(1, 0.4, prog(frame, PING - 8, 10, ease.in))),
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{ width: 22, height: 22, borderRadius: '50%', background: p.accent, border: `3px solid ${p.ink}`, flex: 'none' }} />
            <span style={{ fontWeight: 600, fontSize: 30, color: p.ink }}>Dinner Friday?</span>
          </div>
        )}

        {/* Shockwave rings from the counter on the hit */}
        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          {[0, 6].map((d, k) => {
            const r = prog(frame, HIT + d, 50, ease.out);
            return frame >= HIT + d ? <circle key={k} cx={420} cy={500} r={180 + r * 900} fill="none" stroke={k ? p.accent2 : p.accent} strokeWidth={mix(18, 2, r)} opacity={(1 - r) * 0.8} /> : null;
          })}
        </svg>

        {/* Optional product shot in a hard-shadow device frame */}
        {p.productImage && (
          <div
            style={{
              position: 'absolute',
              left: 1060,
              top: 150,
              width: 720,
              height: 780,
              border: `6px solid ${p.ink}`,
              borderRadius: 40,
              background: card,
              boxShadow: `16px 16px 0 ${p.accent}`,
              overflow: 'hidden',
              translate: `${(1 - imgIn) * 900}px ${Math.sin(frame / 40) * 6}px`,
              rotate: `${(1 - imgIn) * 8}deg`,
            }}
          >
            <Img src={p.productImage} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        )}

        {/* Headline + body after the hit; offer + code in bar 3; CTA in bar 4 */}
        {frame >= HIT && (
          <>
            <SweepReveal frame={frame} start={HIT + 16} dur={30} style={titleBlock}>
              {headline}
            </SweepReveal>
            <Glint frame={frame} start={CTA + 30} dur={44} style={{ ...titleBlock, isolation: undefined }}>
              {p.headline}
            </Glint>
          </>
        )}
        <div style={{ opacity: 1 - bodyOut, translate: `0 ${-bodyOut * 24}px` }}>
          <WordsIn text={p.body} frame={frame} start={HIT + 30} stagger={3} style={{ position: 'absolute', left: 140, top: 560, width: 800, fontSize: 46, lineHeight: 1.38, color: hexA(p.ink, 0.86) }} />
        </div>

        {frame >= OFFER - 4 && (
          <div style={{ position: 'absolute', left: 140, top: 548, width: 860 }}>
            <div style={{ ...displayFace('chakra'), fontSize: 56, letterSpacing: '0.02em', color: p.ink, opacity: prog(frame, OFFER, 16), translate: `0 ${mix(20, 0, prog(frame, OFFER, 20))}px` }}>{p.offerLead}</div>
            <div style={{ ...displayFace('chakra'), fontSize: 112, lineHeight: 1, letterSpacing: '-0.03em', color: p.accent, WebkitTextStroke: `3px ${p.ink}`, marginTop: 6 }}>
              <SweepReveal frame={frame} start={OFFER + 4} dur={26}>
                {p.offer}
              </SweepReveal>
            </div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 18,
                marginTop: 26,
                padding: '14px 26px',
                border: `4px dashed ${p.ink}`,
                borderRadius: 14,
                background: p.pop,
                color: '#1A1A2E',
                ...displayFace('chakra'),
                fontSize: 50,
                letterSpacing: '0.12em',
                rotate: '-2deg',
                scale: String(prog(frame, OFFER + T.beat, 20, ease.backOut)),
                opacity: clamp(prog(frame, OFFER + T.beat, 8)),
              }}
            >
              <span style={{ fontFamily: FONTS.majormono, fontWeight: 400, fontSize: 30, letterSpacing: '0.06em', opacity: 0.8 }}>code</span>
              {p.code}
            </div>
          </div>
        )}

        <div
          style={{
            position: 'absolute',
            left: 140,
            top: 900,
            padding: '20px 40px',
            borderRadius: 16,
            background: p.ink,
            color: p.background,
            fontWeight: 600,
            fontSize: 44,
            boxShadow: `10px 10px 0 ${p.accent}`,
            whiteSpace: 'nowrap',
            transformOrigin: 'left center',
            scale: String(prog(frame, CTA, 22, ease.backOut)),
            opacity: clamp(prog(frame, CTA, 8)),
          }}
        >
          {p.cta} →
        </div>

        {/* Unread counter: the HUD that climbs, slams to 0, then docks top-left */}
        <div
          style={{
            position: 'absolute',
            left: 140,
            top: mix(330, 84, dock),
            width: 600,
            height: 250,
            transformOrigin: 'left top',
            scale: String(mix(1, 0.52, dock) * mix(0.9, 1, counterIn) * (1 + keys(frame, [HIT, HIT + 4, HIT + 18], [0, 0.08, 0]))),
            opacity: counterIn,
            translate: `${Math.sin(frame * 3.1) * tension * 5}px 0`,
            background: p.ink,
            borderRadius: 30,
            boxShadow: `14px 14px 0 ${frame >= HIT ? p.accent2 : p.accent}`,
            padding: '26px 40px',
            boxSizing: 'border-box',
          }}
        >
          <div style={{ fontFamily: FONTS.majormono, fontSize: 40, color: hexA(p.background, 0.8), letterSpacing: '0.08em' }}>{p.counterLabel}</div>
          <div style={{ ...displayFace('chakra'), fontSize: 150, lineHeight: 1, letterSpacing: '-0.03em', color: frame >= HIT ? p.pop : p.background }}>{count.toLocaleString('en-US')}</div>
        </div>
      </AbsoluteFill>

      {/* Hit flash: a bloom of paper-white from the counter */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at 22% 46%, ${hexA('#FFFDF8', flash * 0.9)} 0%, ${hexA(p.pop, flash * 0.5)} 30%, transparent 65%)`, pointerEvents: 'none' }} />
      <FilmOverlay grain={0.04} vignette={dark ? 0.4 : 0.12} frame={frame} />
    </AbsoluteFill>
  );
}
