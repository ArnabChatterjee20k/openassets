import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Meet Stampwell',
  category: 'intro',
  description: 'Product intro: founder questions flip on the beat (LLC? C-corp? EIN?), three step cards slide in (Pick, Sign, Filed), a seal slams onto the last one, then the brand, tagline and CTA land.',
  tags: ['intro', 'product', 'explainer', 'incorporation', 'saas', '16:9'],
};

// 60 fps, 120 BPM: beat = 30 frames, bar = 120. 5 bars = 10 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  q1: text('Question 1').default('LLC?'),
  q2: text('Question 2').default('C-CORP?'),
  q3: text('Question 3').default('DELAWARE?'),
  q4: text('Question 4').default('EIN?'),
  step1: text('Step 1 title').default('Pick'),
  step1Body: text('Step 1 detail').default('LLC or C-corp, any state'),
  step2: text('Step 2 title').default('Sign'),
  step2Body: text('Step 2 detail').default('One e-signature, every doc'),
  step3: text('Step 3 title').default('Filed'),
  step3Body: text('Step 3 detail').default('State, EIN and bank, done'),
  brand: text('Brand').default('Stampwell'),
  tagline: text().default('Your LLC or Delaware C-corp, filed today.'),
  cta: text('Call to action').default('stampwell.co · start free'),
  productImage: image('Product shot (optional)').default(''),
  font: font('Display font').default('syne'),
  background: color().default('#0B0B0B'),
  surface: color('Card').default('#1A1A1A'),
  accent: color().default('#C6FF00'),
  accent2: color('Overprint').default('#FF00E5'),
  pop: color('Pop').default('#00F0FF'),
  textColor: color('Text').default('#F0FFE0'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  ultraviolet: { background: '#12001F', surface: '#24003D', accent: '#B026FF', accent2: '#FF2E88', pop: '#FFD600', textColor: '#FBEFFF' },
  riso: { background: '#F4EFE6', surface: '#FFFFFF', accent: '#FF48B0', accent2: '#0078BF', pop: '#FFE800', textColor: '#1F2A6B' },
  llc: { q1: 'WYOMING?', q2: 'TAXES?', q3: 'AGENT?', q4: 'EIN?', tagline: 'Your LLC, live in 24 hours.', step3Body: 'Articles, EIN and agent, done' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

function Seal({ size, ink, id }: { size: number; ink: string; id: string }) {
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} style={{ overflow: 'visible', display: 'block' }}>
      <defs>
        <path id={`${id}-arc`} d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        <filter id={`${id}-ink`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={4} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={3} />
        </filter>
      </defs>
      <g filter={`url(#${id}-ink)`} fill="none" stroke={ink}>
        <circle cx={100} cy={100} r={95} strokeWidth={6} />
        <circle cx={100} cy={100} r={62} strokeWidth={3} />
        <text fill={ink} stroke="none" style={{ fontFamily: FONTS.majormono, fontSize: 17, letterSpacing: 2.2 }}>
          <textPath href={`#${id}-arc`}>stampwell · filed · approved · stampwell · filed · approved ·</textPath>
        </text>
        <path d="M70 96 l20 20 l42 -44" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
        <text x={100} y={146} textAnchor="middle" fill={ink} stroke="none" style={{ fontFamily: FONTS.syne, fontWeight: 800, fontSize: 21, letterSpacing: 3 }}>
          FILED
        </text>
      </g>
    </svg>
  );
}

/** One giant question word, punched in on its beat and blurred out on the next. */
function Question({ word, at, frame, p, outline, dark, W }: { word: string; at: number; frame: number; p: P; outline: boolean; dark: boolean; W: number }) {
  const local = frame - at;
  if (local < 0 || local > T.beat + 8) return null;
  const inT = prog(frame, at, 10, ease.out);
  const outT = prog(frame, at + T.beat - 4, 10, ease.in);
  const size = Math.min(300, (W - 280) / Math.max(3, word.length * 1.12));
  const face = { ...displayFace(p.font), fontSize: size, lineHeight: 1, letterSpacing: '-0.04em', whiteSpace: 'nowrap' as const };
  return (
    <AbsoluteFill style={{ display: 'grid', placeItems: 'center', opacity: 1 - outT, scale: String(mix(1.25, 1, inT) * mix(1, 0.92, outT)), filter: `blur(${(1 - inT) * 16 + outT * 12}px)` }}>
      <div style={{ position: 'relative' }}>
        <div style={{ ...face, position: 'absolute', left: 14, top: 12, color: p.accent2, mixBlendMode: dark ? 'screen' : 'multiply' }}>{word}</div>
        <div style={{ ...face, position: 'relative', color: outline ? 'transparent' : dark ? p.accent : p.textColor, WebkitTextStroke: outline ? `4px ${dark ? p.accent : p.textColor}` : undefined }}>{word}</div>
      </div>
    </AbsoluteFill>
  );
}

function StepCard({ n, title, body, x, y, w, h, at, frame, p, dark, stamped }: { n: string; title: string; body: string; x: number; y: number; w: number; h: number; at: number; frame: number; p: P; dark: boolean; stamped: number }) {
  const t = prog(frame, at, 26, ease.out);
  const lit = stamped;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        padding: 44,
        boxSizing: 'border-box',
        background: lit > 0 ? `color-mix(in srgb, ${p.accent} ${lit * 100}%, ${p.surface})` : p.surface,
        border: `2px solid ${hexA(p.textColor, dark ? 0.18 : 0.8)}`,
        boxShadow: `14px 14px 0 ${p.accent2}`,
        opacity: clamp(t * 1.5),
        translate: `0 ${mix(120, 0, t)}px`,
        filter: t < 1 ? `blur(${(1 - t) * 12}px)` : undefined,
        color: lit > 0.5 ? p.background : p.textColor,
      }}
    >
      <div style={{ fontFamily: FONTS.majormono, fontSize: 44, letterSpacing: '0.1em', color: lit > 0.5 ? p.background : dark ? p.accent : p.accent2 }}>{n}</div>
      <div style={{ ...displayFace(p.font), fontSize: 104, letterSpacing: '-0.04em', lineHeight: 1, marginTop: 40 }}>{title}</div>
      <div style={{ fontFamily: FONTS.bricolage, fontSize: 44, lineHeight: 1.2, marginTop: 22, opacity: 0.85 }}>{body}</div>
    </div>
  );
}

export default function MeetStampwell(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = isDark(p.background);
  const end = video.durationInFrames;

  // Timeline (beats): bar 1 questions · bar 2 step cards · bar 3 downbeat seal on card 3 · bar 3.5 brand · bar 5 hold + exit.
  const CARDS = T.bars(1);
  const HIT = T.bars(2);
  const CARDS_OUT = HIT + T.beats(2);
  const BRAND = HIT + T.beats(3);
  const flash = keys(frame, [HIT - 1, HIT + 2, HIT + 30], [0, 1, 0], [ease.out, ease.outSoft]);
  const shakeAmt = frame >= HIT ? Math.max(0, 1 - (frame - HIT) / 16) : 0;
  const shake = `${Math.sin(frame * 2.3) * 16 * shakeAmt}px ${Math.cos(frame * 2.9) * 10 * shakeAmt}px`;
  const push = mix(1, 1.05, prog(frame, 0, end, ease.inOutSoft));
  const outro = prog(frame, end - 36, 36, ease.in);

  // Step card geometry
  const cw = 500, ch = 440, gap = 70;
  const left = (W - (cw * 3 + gap * 2)) / 2;
  const cy = 330;
  const cardsOut = prog(frame, CARDS_OUT, 26, ease.in);
  const c3x = left + (cw + gap) * 2;
  const sealX = c3x + cw - 80, sealY = cy + 90;
  const sealT = prog(frame, HIT - 12, 12, ease.in);
  const SEAL = 260;
  const shock = prog(frame, HIT, 46, ease.out);

  const hasImg = !!p.productImage;
  const brandSize = Math.min(240, (hasImg ? 920 : 1560) / Math.max(4, p.brand.length * 1.0));
  const brandLeft = hasImg ? 860 : 0;
  const brandW = hasImg ? W - 860 - 120 : W;
  const brandTop = 350;
  const brandBlock = { position: 'absolute' as const, left: brandLeft, width: brandW, top: brandTop, textAlign: (hasImg ? 'left' : 'center') as 'left' | 'center', ...displayFace(p.font), fontSize: brandSize, lineHeight: 1, letterSpacing: '-0.045em', whiteSpace: 'nowrap' as const };

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.08 : 0.14, size: 44, y: -frame * 0.15, color: dark ? '240,255,224' : '20,20,20' }}
        glows={[
          { x: W * 0.5, y: H * 0.5, size: 1500, color: hexA(p.accent, dark ? 0.22 : 0.16), opacity: 0.6 + 0.3 * Math.sin(frame / 40) },
          { x: W * 0.12, y: H * 1.0, size: 1400, color: hexA(p.accent2, dark ? 0.3 : 0.14), opacity: 0.8 },
          { x: frame >= HIT ? sealX : W * 0.9, y: frame >= HIT ? sealY : 0, size: mix(600, 1400, prog(frame, HIT, 60)), color: hexA(p.accent, dark ? 0.35 : 0.2), opacity: frame >= HIT ? 0.9 * (1 - prog(frame, BRAND, 60)) + 0.2 : 0.2 },
        ]}
        grain={0}
        vignette={dark ? 0.5 : 0.1}
      />

      <AbsoluteFill style={{ scale: String(push * mix(1, 0.96, outro)), translate: shake, opacity: 1 - outro, filter: outro > 0 ? `blur(${outro * 10}px)` : undefined }}>
        <Dust frame={frame} width={W} height={H} count={60} color={p.accent} seed={3} opacity={dark ? 0.35 : 0.5} />

        {/* corner labels: bar counter + brand mark */}
        <div style={{ position: 'absolute', left: 120, top: 92, fontFamily: FONTS.majormono, fontSize: 36, letterSpacing: '0.16em', color: dark ? p.accent : p.textColor, opacity: prog(frame, 0, 20) }}>
          {p.brand.toLowerCase()}
        </div>
        <div style={{ position: 'absolute', right: 120, top: 92, fontFamily: FONTS.majormono, fontSize: 36, letterSpacing: '0.16em', color: p.textColor, opacity: prog(frame, 0, 20) * 0.8 }}>
          {frame < CARDS ? 'founders ask' : frame < BRAND ? 'how it works' : 'filed today'}
        </div>

        {/* Bar 1 — the questions every founder googles, one per beat */}
        {[p.q1, p.q2, p.q3, p.q4].map((q, i) => (
          <Question key={i} word={q} at={i * T.beat} frame={frame} p={p} outline={i % 2 === 1} dark={dark} W={W} />
        ))}

        {/* Bar 2 — three steps, one per beat, joined by a line that draws */}
        {frame >= CARDS && frame < CARDS_OUT + 30 && (
          <div style={{ position: 'absolute', inset: 0, opacity: 1 - cardsOut, translate: `0 ${-cardsOut * 80}px`, filter: cardsOut > 0 ? `blur(${cardsOut * 14}px)` : undefined }}>
            <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
              <line x1={left + cw * 0.5} y1={cy + ch + 70} x2={left + cw * 0.5 + (cw + gap) * 2 * prog(frame, CARDS + 20, 70, ease.inOutSoft)} y2={cy + ch + 70} stroke={dark ? p.accent : p.textColor} strokeWidth={4} strokeDasharray="2 14" strokeLinecap="round" />
              {[0, 1, 2].map((i) => (
                <circle key={i} cx={left + cw * 0.5 + (cw + gap) * i} cy={cy + ch + 70} r={14 * prog(frame, CARDS + i * T.beat + 10, 16, ease.backOut)} fill={i === 2 && frame >= HIT ? p.pop : dark ? p.accent : p.textColor} />
              ))}
            </svg>
            <StepCard n="01" title={p.step1} body={p.step1Body} x={left} y={cy} w={cw} h={ch} at={CARDS} frame={frame} p={p} dark={dark} stamped={0} />
            <StepCard n="02" title={p.step2} body={p.step2Body} x={left + cw + gap} y={cy} w={cw} h={ch} at={CARDS + T.beat} frame={frame} p={p} dark={dark} stamped={0} />
            <StepCard n="03" title={p.step3} body={p.step3Body} x={c3x} y={cy} w={cw} h={ch} at={CARDS + T.beats(2)} frame={frame} p={p} dark={dark} stamped={prog(frame, HIT, 8, ease.out)} />

            {/* seal slams onto card 03 on the bar-3 downbeat */}
            {frame >= HIT - 12 && (
              <div style={{ position: 'absolute', left: sealX - SEAL / 2, top: sealY - SEAL / 2, rotate: '-14deg', scale: String(frame < HIT ? mix(2.6, 1, sealT) : 1), opacity: clamp(sealT * 1.5) }}>
                <Seal size={SEAL} ink={frame >= HIT ? (dark ? p.background : p.accent2) : p.accent} id="ms-seal" />
              </div>
            )}
            <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
              <circle cx={sealX} cy={sealY} r={SEAL * 0.55 + shock * 700} fill="none" stroke={p.accent} strokeWidth={mix(10, 1, shock)} opacity={frame >= HIT ? (1 - shock) * 0.8 : 0} />
            </svg>
          </div>
        )}
        <Streaks frame={frame} start={HIT} dur={44} direction="out" count={150} width={W} height={H} cx={sealX} cy={sealY} seed={21} color={p.accent} highlight={dark ? '#ffffff' : p.accent2} intensity={dark ? 1 : 0.6} />

        {/* Bars 3.5–5 — brand lockup */}
        {frame >= BRAND && (
          <>
            {/* a giant seal watermark turns slowly behind the lockup: life in the hold */}
            <div
              style={{
                position: 'absolute',
                left: (hasImg ? brandLeft + brandW * 0.5 : W / 2) - 380,
                top: brandTop + brandSize * 0.5 - 380,
                rotate: `${(frame - BRAND) * 0.18 - 20}deg`,
                scale: String(mix(1.3, 1, prog(frame, BRAND, 60))),
                opacity: prog(frame, BRAND, 40) * (dark ? 0.14 : 0.18),
              }}
            >
              <Seal size={760} ink={p.accent} id="ms-wm" />
            </div>
            {hasImg && (
              <Img
                src={p.productImage}
                style={{
                  position: 'absolute',
                  left: 140,
                  top: 230,
                  width: 640,
                  height: 560,
                  objectFit: 'contain',
                  opacity: prog(frame, BRAND, 30),
                  translate: `0 ${mix(50, 0, prog(frame, BRAND, 40)) + Math.sin(frame / 34) * 6}px`,
                  filter: `drop-shadow(18px 18px 0 ${p.accent2})`,
                }}
              />
            )}
            <SweepReveal frame={frame} start={BRAND} dur={34} style={brandBlock}>
              <span style={{ color: dark ? p.textColor : p.textColor }}>{p.brand}</span>
            </SweepReveal>
            <div style={{ ...brandBlock, color: p.accent2, mixBlendMode: dark ? 'screen' : 'multiply', translate: '10px 10px', opacity: prog(frame, BRAND + 20, 20) * 0.9, zIndex: -1 }}>{p.brand}</div>
            <Glint frame={frame} start={T.bars(4)} dur={44} style={brandBlock}>
              {p.brand}
            </Glint>
            <WordsIn
              text={p.tagline}
              frame={frame}
              start={BRAND + 24}
              stagger={4}
              style={{ position: 'absolute', left: hasImg ? brandLeft : 160, width: hasImg ? brandW : W - 320, top: brandTop + brandSize * 1.12, justifyContent: hasImg ? 'flex-start' : 'center', fontFamily: FONTS.bricolage, fontWeight: 600, fontSize: 56, letterSpacing: '-0.015em' }}
            />
            <div style={{ position: 'absolute', left: hasImg ? brandLeft : 0, width: hasImg ? brandW : W, top: brandTop + brandSize * 1.12 + 110, display: 'flex', justifyContent: hasImg ? 'flex-start' : 'center' }}>
              <div
                style={{
                  fontFamily: FONTS.majormono,
                  fontSize: 40,
                  letterSpacing: '0.06em',
                  padding: '22px 40px',
                  color: dark ? p.background : '#FFFFFF',
                  background: dark ? p.accent : p.textColor,
                  boxShadow: `12px 12px 0 ${p.accent2}`,
                  whiteSpace: 'nowrap',
                  scale: String(prog(frame, T.bars(3) + T.beats(2), 24, ease.backOut)),
                  opacity: clamp(prog(frame, T.bars(3) + T.beats(2), 8)),
                }}
              >
                {p.cta}
              </div>
            </div>
          </>
        )}
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at ${(sealX / W) * 100}% ${(sealY / H) * 100}%, ${hexA('#ffffff', flash * (dark ? 0.85 : 0.5))} 0%, ${hexA(p.accent, flash * 0.6)} 25%, transparent 60%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.06} vignette={dark ? 0.4 : 0.1} frame={frame} />
    </AbsoluteFill>
  );
}
