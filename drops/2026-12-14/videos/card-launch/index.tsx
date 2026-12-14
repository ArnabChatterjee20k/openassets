import type { CSSProperties } from 'react';
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, FilmOverlay, SweepReveal, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Card Launch',
  category: 'launch',
  description:
    'Vertical launch film for a new debit card: Memphis shapes drop on the beat, the card spins in and lands with a coin burst, the name sweeps in, three feature chips land on beats, then the CTA and ship date stamp. Optional app screenshot swaps in on a phone.',
  tags: ['launch', 'fintech', 'card', 'vertical', 'story', 'memphis', 'brutalist'],
};

// 60 fps, 120 BPM: beat = 30 frames, bar = 120. 10 s = 5 bars.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  beatWords: text('Opening words (one per beat)').default('Tap. Split. Save.'),
  eyebrow: text().default('New · Pinch Card'),
  lead: text('Headline line 1').default('Meet the'),
  product: text('Product name').default('Pinch Card'),
  feature1: text('Feature 1').default('0% fees abroad'),
  feature2: text('Feature 2').default('Split a bill in 3 taps'),
  feature3: text('Feature 3').default('Spare change to Pots'),
  cta: text('Call to action').default('Order free · pinch.money'),
  date: text('Ship date').default('Ships Jan 12'),
  cardLast4: text('Card last 4').default('2048'),
  screenshot: image('App screenshot (optional)').default(''),
  font: font('Headline font').default('archivo'),
  paper: color('Background').default('#FFF6E9'),
  surface: color().default('#FFE3D3'),
  ink: color().default('#1A1A2E'),
  card: color('Card').default('#FF6F91'),
  accent2: color('Second colour').default('#00B3A4'),
  pop: color('Pop').default('#FFC93C'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  teal: { card: '#00B3A4', accent2: '#FF6F91', product: 'Pinch Teal' },
  candy: { paper: '#FDF3F8', surface: '#F7DDEB', ink: '#3A1F4A', card: '#8A7BFF', accent2: '#4FD1C5', pop: '#FF7EB6', product: 'Pinch Lilac', date: 'Ships Feb 1' },
  acid: { paper: '#0B0B0B', surface: '#1A1A1A', ink: '#F0FFE0', card: '#C6FF00', accent2: '#FF00E5', pop: '#00F0FF', eyebrow: 'Drop 002 · Night Card', product: 'Night Card' },
};

type P = z.infer<typeof schema>;

const B = T.beat;
const LAND = T.bars(1); // card lands on the downbeat of bar 2
const MOVE = T.bars(2) - 12; // layout moves up into bar 3
const FEAT = T.bars(2); // chips on beats of bar 3
const CTA = T.bars(3); // CTA on bar 4
const STAMP = T.bars(3) + B;
const GLINT = T.bars(4);
const ENDCARD = T.bars(5) - 54;

/** The debit card, drawn in HTML at 760 × 480. */
function Card({ p, style }: { p: P; style?: CSSProperties }) {
  const ink = p.ink;
  return (
    <div style={{ position: 'absolute', width: 760, height: 480, ...style }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 40, background: ink, translate: '22px 22px' }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: 40, background: p.card, border: `7px solid ${ink}`, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 60, top: 46, ...displayFace('archivo'), fontSize: 76, letterSpacing: '-0.04em', color: ink }}>pinch</div>
        <div style={{ position: 'absolute', left: 64, top: 170, width: 112, height: 86, borderRadius: 16, background: p.pop, border: `6px solid ${ink}` }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 34, height: 5, background: ink }} />
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: 46, width: 5, background: ink }} />
        </div>
        <svg style={{ position: 'absolute', right: 70, top: 60 }} width={110} height={110} viewBox="0 0 110 110">
          {[22, 46, 70].map((r) => (
            <path key={r} d={`M${20 + r * 0.6} ${55 - r * 0.8} A${r} ${r} 0 0 1 ${20 + r * 0.6} ${55 + r * 0.8}`} fill="none" stroke={ink} strokeWidth={10} strokeLinecap="round" />
          ))}
        </svg>
        <svg style={{ position: 'absolute', left: 250, top: 190 }} width={420} height={70} viewBox="0 0 420 70">
          <polyline points={Array.from({ length: 13 }, (_, i) => `${10 + i * 33},${i % 2 ? 12 : 58}`).join(' ')} fill="none" stroke={p.paper} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />
        </svg>
        <div style={{ position: 'absolute', left: 64, bottom: 92, fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 44, letterSpacing: '0.08em', color: ink }}>•••• •••• {p.cardLast4}</div>
        <div style={{ position: 'absolute', left: 64, bottom: 46, fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 26, letterSpacing: '0.22em', color: ink }}>DEBIT · 12/30</div>
        <div style={{ position: 'absolute', right: 60, bottom: 46, display: 'flex' }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: p.accent2, border: `6px solid ${ink}` }} />
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: p.pop, border: `6px solid ${ink}`, marginLeft: -26 }} />
        </div>
      </div>
    </div>
  );
}

/** A phone frame for the optional app screenshot. */
function Phone({ p, style }: { p: P; style?: CSSProperties }) {
  return (
    <div style={{ position: 'absolute', width: 340, height: 700, ...style }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 54, background: p.ink, translate: '20px 20px' }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: 54, background: p.ink, padding: 14 }}>
        <Img src={p.screenshot} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 42, display: 'block' }} />
      </div>
    </div>
  );
}

export default function CardLaunch(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const ink = p.ink;
  const dark = parseInt(p.paper.slice(1, 3), 16) < 100;

  // --- Card: spins in from above, lands on the downbeat, then moves up and shrinks.
  const DROP = B * 3 - 10;
  const drop = prog(frame, DROP, LAND - DROP, ease.inSoft);
  const settle = prog(frame, LAND, 26, ease.backOut);
  const move = prog(frame, MOVE, 34, ease.inOut);
  const cardY = frame < LAND ? mix(-300, 760, drop) : mix(760, 520, move);
  const cardScale = frame < LAND ? 1 : mix(mix(1.08, 1, settle), 0.74, move);
  const spin = frame < LAND ? mix(720, 0, drop) : 0;
  const tilt = frame < LAND ? mix(-30, -6, drop) : mix(-6, -4, move) + Math.sin(frame / 50) * 1.5;
  const blur = frame < LAND ? Math.abs(Math.sin((spin * Math.PI) / 180)) * 6 + (1 - drop) * 4 : 0;
  const shakeAmt = frame >= LAND && frame < LAND + 20 ? (1 - (frame - LAND) / 20) * 16 : 0;
  const shakeX = Math.sin(frame * 2.7) * shakeAmt;
  const shakeY = Math.cos(frame * 3.1) * shakeAmt * 0.6;
  const flash = keys(frame, [LAND - 1, LAND + 2, LAND + 24], [0, 1, 0], [ease.out, ease.outSoft]);
  const ring = prog(frame, LAND, 50, ease.out);
  const phoneIn = p.screenshot ? prog(frame, MOVE + 10, 30, ease.out) : 0;
  const stampHit = frame >= STAMP && frame < STAMP + 14 ? (1 - (frame - STAMP) / 14) * 8 : 0;

  // --- Headline block (lives under the card).
  const headTop = frame < MOVE ? 1150 : mix(1150, 800, move);
  const prodSize = Math.min(150, 940 / Math.max(4, p.product.length * 0.64));

  // --- End card wipe.
  const wipe = prog(frame, ENDCARD, 30, ease.inOut);
  const endMark = prog(frame, ENDCARD + 16, 24, ease.backOut);

  // --- Memphis shapes drop in on beats 0–3 of bar 1, then bob.
  const shape = (i: number) => prog(frame, 6 + i * B, 24, ease.backOut);
  const bob = (i: number) => Math.sin(frame / 38 + i * 1.7) * 10;

  const coins = Array.from({ length: 16 }, (_, i) => {
    const a = -Math.PI / 2 + (rand(i * 3.3) - 0.5) * Math.PI * 1.5;
    const v = 26 + rand(i * 5.1) * 24;
    const t = Math.max(0, frame - LAND);
    const k = 0.06;
    const g = 0.7;
    const decay = (1 - Math.exp(-k * t)) / k;
    const x = 540 + Math.cos(a) * v * decay;
    const y = 760 + Math.sin(a) * v * decay + (g / k) * (t - decay);
    return { x, y, r: 26 + rand(i * 7.7) * 22, rot: t * (4 + rand(i) * 6) * (i % 2 ? 1 : -1), on: frame >= LAND && y < H + 100 };
  });

  const confetti = Array.from({ length: 22 }, (_, i) => {
    const sp = 0.8 + rand(i * 4.4) * 1.2;
    const y = ((rand(i * 2.2) * (H + 200) + frame * sp) % (H + 200)) - 100;
    const x = rand(i * 9.1) * W + Math.sin(frame / 40 + i) * 30;
    return { x, y, c: [p.card, p.accent2, p.pop, ink][i % 4], kind: i % 3, s: 14 + rand(i * 6.6) * 18, rot: frame * (1 + rand(i) * 2) + i * 40 };
  });
  const confettiOn = prog(frame, LAND + 30, 60);

  const words = p.beatWords.split(/\s+/).filter(Boolean).slice(0, 3);
  const features = [p.feature1, p.feature2, p.feature3];
  const featColors = [p.pop, p.accent2, p.card];

  return (
    <AbsoluteFill style={{ background: p.paper, color: ink, overflow: 'hidden' }}>
      <Backdrop
        base={p.paper}
        frame={frame}
        grid={{ opacity: dark ? 0.12 : 0.18, size: 44, y: -frame * 0.15, color: dark ? '240,255,224' : '26,26,46', fade: 0.95 }}
        lift={dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.6)'}
        glows={[]}
        grain={0}
        vignette={dark ? 0.4 : 0}
      />

      {/* Memphis set dressing */}
      <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
        <g transform={`translate(860 ${300 + bob(0)}) scale(${shape(0)})`}>
          <circle r={230} fill={p.surface} stroke={ink} strokeWidth={6} />
        </g>
        <g transform={`translate(150 ${1500 + bob(1)}) rotate(${-14 + Math.sin(frame / 60) * 6}) scale(${shape(1)})`}>
          <polygon points="0,-120 110,80 -110,80" fill={p.accent2} stroke={ink} strokeWidth={6} strokeLinejoin="round" />
        </g>
        <g transform={`translate(70 ${250 + bob(2)}) scale(${shape(2)})`}>
          <polyline points={Array.from({ length: 9 }, (_, i) => `${i * 34},${i % 2 ? -26 : 26}`).join(' ')} fill="none" stroke={ink} strokeWidth={14} strokeLinecap="square" />
        </g>
        <g transform={`translate(800 ${1640 + bob(3)}) scale(${shape(3)})`}>
          {Array.from({ length: 20 }, (_, i) => (
            <circle key={i} cx={(i % 5) * 40} cy={Math.floor(i / 5) * 40} r={8} fill={ink} />
          ))}
        </g>
        <g transform={`translate(980 ${1100 + bob(4)}) rotate(${frame * 0.6}) scale(${shape(3)})`}>
          <path d="M-60 0 a60 60 0 0 1 120 0 z" fill={p.pop} stroke={ink} strokeWidth={6} />
        </g>
      </svg>

      {/* Ambient confetti after the landing */}
      <svg style={{ position: 'absolute', inset: 0, opacity: confettiOn * 0.9 }} width={W} height={H}>
        {confetti.map((c, i) =>
          c.kind === 0 ? (
            <circle key={i} cx={c.x} cy={c.y} r={c.s * 0.5} fill={c.c} />
          ) : c.kind === 1 ? (
            <rect key={i} x={c.x} y={c.y} width={c.s * 1.6} height={c.s * 0.5} fill={c.c} transform={`rotate(${c.rot} ${c.x} ${c.y})`} />
          ) : (
            <polygon key={i} points={`${c.x},${c.y - c.s * 0.7} ${c.x + c.s * 0.7},${c.y + c.s * 0.5} ${c.x - c.s * 0.7},${c.y + c.s * 0.5}`} fill={c.c} transform={`rotate(${c.rot} ${c.x} ${c.y})`} />
          ),
        )}
      </svg>

      {/* Bar 1: the product's verbs cut in on beats 0–2 */}
      {words.map((w, i) => {
        const at = 4 + i * B;
        const inT = prog(frame, at, 12, ease.out);
        // The last word holds until the card lands on it.
        const end = i === words.length - 1 ? LAND - 2 : at + B;
        const outT = prog(frame, end - 8, 8, ease.in);
        if (frame < at || frame > end) return null;
        const size = Math.min(300, 960 / Math.max(3, w.length * 0.66));
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 860 - size / 2,
              textAlign: 'center',
              ...displayFace(p.font),
              fontSize: size,
              lineHeight: 1,
              letterSpacing: '-0.05em',
              color: [p.card, p.accent2, p.pop][i % 3],
              WebkitTextStroke: `8px ${ink}`,
              paintOrder: 'stroke fill',
              textShadow: `16px 16px 0 ${ink}`,
              scale: String(mix(1.5, 1, inT) * mix(1, 0.8, outT)),
              rotate: `${(i % 2 ? 4 : -4) * (1 - inT * 0.5)}deg`,
              opacity: clamp(inT * 2) * (1 - outT),
            }}
          >
            {w}
          </div>
        );
      })}

      <AbsoluteFill style={{ translate: `${shakeX + stampHit * Math.sin(frame * 3)}px ${shakeY}px` }}>
        {/* Landing shockwave */}
        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          <circle cx={540} cy={760} r={420 + ring * 380} fill="none" stroke={ink} strokeWidth={mix(14, 2, ring)} opacity={frame >= LAND ? 1 - ring : 0} />
          <circle cx={540} cy={760} r={440 + prog(frame, LAND + 5, 50) * 300} fill="none" stroke={p.card} strokeWidth={8} opacity={frame >= LAND + 5 ? 1 - prog(frame, LAND + 5, 50) : 0} />
        </svg>

        {/* Card (or phone with the screenshot from bar 3) */}
        <div
          style={{
            position: 'absolute',
            left: 540 - 380,
            top: cardY - 240,
            width: 760,
            height: 480,
            perspective: 1800,
            opacity: frame < DROP ? 0 : 1 - phoneIn,
          }}
        >
          <div style={{ position: 'absolute', inset: 0, scale: String(cardScale * (1 - phoneIn * 0.3)), rotate: `${tilt}deg`, transform: `rotateY(${spin}deg)`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
            <Card p={p} />
            {/* glint */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 40,
                overflow: 'hidden',
                pointerEvents: 'none',
                background: `linear-gradient(110deg, transparent ${mix(-30, 130, prog(frame, GLINT, 44, ease.inOut)) - 8}%, ${hexA('#FFFFFF', 0.6)} ${mix(-30, 130, prog(frame, GLINT, 44, ease.inOut))}%, transparent ${mix(-30, 130, prog(frame, GLINT, 44, ease.inOut)) + 8}%)`,
              }}
            />
          </div>
        </div>
        {p.screenshot && phoneIn > 0 && (
          <Phone p={p} style={{ left: 540 - 170, top: 520 - 330, scale: String(mix(0.6, 0.86, phoneIn)), rotate: `${mix(14, -4, phoneIn)}deg`, opacity: clamp(phoneIn * 1.5) }} />
        )}

        {/* Ship-date stamp, lands on beat 2 of bar 4 */}
        {p.date && (
          <div
            style={{
              position: 'absolute',
              left: 760,
              top: 220,
              width: 250,
              height: 250,
              borderRadius: '50%',
              background: p.pop,
              border: `6px solid ${ink}`,
              boxShadow: `12px 12px 0 ${ink}`,
              display: 'grid',
              placeItems: 'center',
              textAlign: 'center',
              ...displayFace('archivo'),
              fontSize: 46,
              lineHeight: 0.95,
              letterSpacing: '-0.03em',
              color: ink,
              padding: 26,
              scale: String(mix(2.2, 1, prog(frame, STAMP, 14, ease.in)) * (frame >= STAMP ? 1 : 0)),
              rotate: `${mix(-40, 12, prog(frame, STAMP, 14, ease.in))}deg`,
              opacity: clamp(prog(frame, STAMP, 6, ease.linear) * 2),
            }}
          >
            {p.date}
          </div>
        )}

        {/* Coin burst on landing */}
        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          {coins.map(
            (c, i) =>
              c.on && (
                <g key={i} transform={`translate(${c.x} ${c.y}) rotate(${c.rot}) scale(${Math.abs(Math.cos((c.rot * Math.PI) / 360)) * 0.7 + 0.3} 1)`}>
                  <circle r={c.r} fill={p.pop} stroke={ink} strokeWidth={5} />
                  <circle r={c.r * 0.6} fill="none" stroke={ink} strokeWidth={3} />
                </g>
              ),
          )}
        </svg>

        {/* Headline */}
        {frame >= LAND && (
          <div style={{ position: 'absolute', left: 80, right: 80, top: headTop, textAlign: 'center' }}>
            <div
              style={{
                fontFamily: FONTS.spacemono,
                fontWeight: 700,
                fontSize: 36,
                letterSpacing: '0.24em',
                textTransform: 'uppercase',
                opacity: prog(frame, LAND + 6, 20),
                translate: `0 ${(1 - prog(frame, LAND + 6, 24)) * 20}px`,
              }}
            >
              <span style={{ background: ink, color: p.paper, padding: '8px 18px' }}>{p.eyebrow}</span>
            </div>
            <SweepReveal frame={frame} start={LAND + 8} dur={30} style={{ ...displayFace(p.font), fontSize: 92, letterSpacing: '-0.03em', lineHeight: 1, marginTop: 34 }}>
              {p.lead}
            </SweepReveal>
            <SweepReveal frame={frame} start={LAND + 16} dur={34} style={{ ...displayFace(p.font), fontSize: prodSize, letterSpacing: '-0.04em', lineHeight: 1, marginTop: 6 }}>
              <span style={{ background: p.card, padding: '0 18px', boxShadow: `12px 12px 0 ${ink}`, border: `6px solid ${ink}`, display: 'inline-block' }}>{p.product}</span>
            </SweepReveal>
          </div>
        )}

        {/* Feature chips on the beats of bar 3 */}
        {features.map((f, i) => {
          if (!f) return null;
          const t = prog(frame, FEAT + i * B, 22, ease.backOut);
          const top = 1196 + i * 134;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 100,
                right: 100,
                top,
                height: 108,
                display: 'flex',
                alignItems: 'center',
                gap: 28,
                padding: '0 28px',
                background: p.paper,
                border: `6px solid ${ink}`,
                boxShadow: `12px 12px 0 ${ink}`,
                fontFamily: FONTS.spacemono,
                fontWeight: 700,
                fontSize: 46,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                opacity: clamp(t * 3),
                translate: `${(1 - t) * (i % 2 ? 300 : -300)}px 0`,
                rotate: `${(1 - t) * (i % 2 ? 6 : -6)}deg`,
              }}
            >
              <span style={{ flex: 'none', width: 64, height: 64, background: featColors[i], border: `5px solid ${ink}`, display: 'grid', placeItems: 'center', ...displayFace('archivo'), fontSize: 36, borderRadius: i === 1 ? '50%' : 8 }}>{i + 1}</span>
              {f}
            </div>
          );
        })}

        {/* CTA */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1626, display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              padding: '30px 48px',
              background: ink,
              color: p.paper,
              border: `6px solid ${ink}`,
              boxShadow: `14px 14px 0 ${p.card}`,
              fontFamily: FONTS.spacemono,
              fontWeight: 700,
              fontSize: 46,
              whiteSpace: 'nowrap',
              scale: String(prog(frame, CTA, 24, ease.backOut)),
              opacity: clamp(prog(frame, CTA, 8, ease.linear)),
            }}
          >
            {p.cta} →
          </div>
        </div>
      </AbsoluteFill>

      {/* Flash on landing */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, ${hexA(p.pop, flash * 0.9)} 0%, ${hexA(p.paper, flash * 0.6)} 35%, transparent 70%)` }} />

      {/* End card: a coral slab wipes up with the wordmark */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: H * wipe, background: p.card, borderTop: wipe > 0 && wipe < 1 ? `10px solid ${ink}` : undefined }} />
      {frame >= ENDCARD + 16 && (
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
          <div style={{ scale: String(endMark * mix(1, 1.05, prog(frame, ENDCARD + 16, 54, ease.inOutSoft))) }}>
            <div style={{ ...displayFace('archivo'), fontSize: 220, letterSpacing: '-0.05em', color: ink, lineHeight: 1 }}>pinch</div>
            <svg width={420} height={60} viewBox="0 0 420 60" style={{ display: 'block', margin: '18px auto 0' }}>
              <polyline
                points={Array.from({ length: 13 }, (_, i) => `${10 + i * 33},${i % 2 ? 10 : 50}`).join(' ')}
                fill="none"
                stroke={p.paper}
                strokeWidth={12}
                strokeLinecap="square"
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1 - prog(frame, ENDCARD + 24, 26, ease.inOutSoft)}
              />
            </svg>
            <div style={{ marginTop: 30, fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 44, color: ink, letterSpacing: '0.1em' }}>{p.cta}</div>
          </div>
        </div>
      )}
      <FilmOverlay grain={0.04} vignette={0} frame={frame} />
    </AbsoluteFill>
  );
}
