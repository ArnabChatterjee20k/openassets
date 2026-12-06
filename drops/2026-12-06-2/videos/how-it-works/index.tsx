import type { CSSProperties } from 'react';
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, num, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, FilmOverlay, Glint, SweepReveal, clamp, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'How It Works',
  category: 'tech',
  description:
    'Product explainer for a personalised-video app in three steps: type the name (it lights up like a marquee), add a photo and a good deed, then Santa’s voice says it while the HD render fills. Ends on a price CTA.',
  tags: ['explainer', 'how it works', 'product demo', 'steps', 'santa', 'christmas', '16:9'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  eyebrow: text().default('Sleighmail · How it works'),
  title: text().default('Santa, personalised.'),
  childName: text('Child’s name').default('Maya'),
  step1: text('Step 1').default('Type their name'),
  step2: text('Step 2').default('Add a photo & a good deed'),
  step3: text('Step 3').default('Santa says it. For real.'),
  goodDeed: text('Good deed').default('Shared her sled with Leo'),
  age: text('Age chip').default('Turning 6'),
  photo: image('Child photo (optional)').default(''),
  mentions: num(1, 12, 1, 'Name mentions').default(6),
  cta: text('CTA headline').default('Ready in 10 minutes'),
  price: text('Price pill').default('Make their video · $9.99'),
  url: text('URL').default('sleighmail.com'),
  background: color().default('#FFEDE1'),
  surface: color('Card').default('#FFF8F4'),
  ink: color('Text').default('#3D0E2A'),
  accent: color().default('#FF4F6D'),
  accent2: color('Marquee').default('#7B2CBF'),
  pop: color('Bulbs').default('#FFB627'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'cherry-night': { background: '#2A0A10', surface: '#3F1019', ink: '#FFE8E0', accent: '#FF3D5E', accent2: '#5C0F22', pop: '#F7B32B' },
  frost: { background: '#E9EEF1', surface: '#FAFCFD', ink: '#17242E', accent: '#E4572E', accent2: '#2F6F8F', pop: '#FFD27F', childName: 'Theodore', goodDeed: 'Helped Grandpa shovel snow', age: 'Turning 8' },
  candy: { background: '#FDF3F8', surface: '#FFFFFF', ink: '#3A1F4A', accent: '#FF7EB6', accent2: '#8A7BFF', pop: '#FFD54F', childName: 'Leo', goodDeed: 'Read to his little sister', age: 'Turning 5' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** Falling snow with sideways drift; loops vertically. */
function Snow({ frame, W, H, color, edge = 'transparent', count = 70, seed = 3 }: { frame: number; W: number; H: number; color: string; edge?: string; count?: number; seed?: number }) {
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from({ length: count }, (_, i) => {
        const r = (k: number) => rand(i * 9.13 + seed * 3.1 + k);
        const depth = 0.35 + r(1) * 0.65;
        const s = 3 + depth * 9;
        const y = (((r(2) * (H + 40) + frame * (0.6 + depth * 1.4)) % (H + 40)) + H + 40) % (H + 40) - 20;
        const x = r(3) * W + Math.sin(frame / (40 + r(4) * 40) + r(5) * 6) * 26 * depth;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: color, opacity: 0.45 + depth * 0.5, boxShadow: `0 0 0 1.5px ${edge}`, filter: depth > 0.85 ? 'blur(2px)' : undefined }} />;
      })}
    </AbsoluteFill>
  );
}

/** A row/ring of marquee bulbs that chase. */
function Bulbs({ pts, frame, r, p, on = 1 }: { pts: [number, number][]; frame: number; r: number; p: P; on?: number }) {
  const step = Math.floor(frame / 6);
  return (
    <svg style={{ position: 'absolute', inset: 0, overflow: 'visible', width: '100%', height: '100%' }}>
      {pts.map(([x, y], i) => {
        const shown = clamp(on * pts.length - i);
        if (shown <= 0) return null;
        const lit = (i + step) % 3 !== 0;
        return (
          <g key={i} opacity={shown}>
            {lit && <circle cx={x} cy={y} r={r * 2.8} fill={hexA(p.pop, 0.35)} />}
            <circle cx={x} cy={y} r={r} fill={lit ? '#FFF6D8' : hexA(p.pop, 0.5)} stroke={hexA(p.ink, 0.45)} strokeWidth={r * 0.25} />
          </g>
        );
      })}
    </svg>
  );
}

function ring(x: number, y: number, w: number, h: number, gap: number): [number, number][] {
  const out: [number, number][] = [];
  const nx = Math.round(w / gap), ny = Math.round(h / gap);
  for (let i = 0; i < nx; i++) out.push([x + (w * i) / nx, y]);
  for (let i = 0; i < ny; i++) out.push([x + w, y + (h * i) / ny]);
  for (let i = 0; i < nx; i++) out.push([x + w - (w * i) / nx, y + h]);
  for (let i = 0; i < ny; i++) out.push([x, y + h - (h * i) / ny]);
  return out;
}

export default function HowItWorks(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const end = video.durationInFrames;
  const dark = isDark(p.background);
  const NAME = p.childName.toUpperCase();
  const light = '#FFF4F0';

  // Beat grid
  const S1 = T.bars(1), S2 = T.bars(2), S3 = T.bars(3), CTA = T.bars(4);
  const LIGHT_UP = S1 + T.beats(2); // the name lights up on beat 3 of bar 2

  const push = mix(1, 1.04, prog(frame, 0, end, ease.inOutSoft));
  const flash = keys(frame, [LIGHT_UP - 1, LIGHT_UP + 2, LIGHT_UP + 26], [0, 0.5, 0], [ease.out, ease.outSoft]);
  const shake = frame >= LIGHT_UP && frame < LIGHT_UP + 14 ? Math.sin(frame * 2.3) * (1 - (frame - LIGHT_UP) / 14) * 6 : 0;
  const outro = prog(frame, end - 24, 24, ease.in);

  // --- Bar 1: title -------------------------------------------------------
  const titleOut = prog(frame, S1 - 14, 14, ease.in);
  const titleSize = p.title.length > 26 ? 112 : 140;

  // --- Bars 2-4: steps ----------------------------------------------------
  const stepsIn = prog(frame, S1 - 4, 26, ease.out);
  const stepsOut = prog(frame, CTA - 10, 16, ease.in);
  const active = frame < S2 ? 0 : frame < S3 ? 1 : 2;
  const stepLabels = [p.step1, p.step2, p.step3];

  const card = { x: 820, y: 170, w: 960, h: 700 };
  /** Envelope for a step's panel content: rise in at the bar, lift out just before the next. */
  const panel = (start: number): CSSProperties => {
    const a = prog(frame, start + 2, 22, ease.out);
    const b = prog(frame, start + T.bar - 12, 12, ease.in);
    const v = a * (1 - b);
    return { position: 'absolute', inset: 0, opacity: v, translate: `0 ${mix(40, 0, a) - b * 30}px`, filter: v < 0.98 ? `blur(${(1 - v) * 10}px)` : undefined };
  };

  // Step 1: typing then marquee
  const typedLen = Math.floor(clamp((frame - (S1 + 10)) / 34) * NAME.length);
  const typedName = NAME.slice(0, typedLen);
  const caret = Math.floor(frame / 15) % 2 === 0;
  const lit = prog(frame, LIGHT_UP, 18, ease.out);
  const nameSize = Math.min(170, 760 / Math.max(3, NAME.length * 0.8));

  // Step 3: voice + render
  const beatPhase = ((frame - S3) % T.beat) / T.beat;
  const beatPulse = frame >= S3 ? Math.exp(-beatPhase * 5) : 0;
  const render = clamp((frame - (S3 + 16)) / (T.bar - 34));
  const renderPct = Math.round(ease.inOutSoft(render) * 100);

  // --- Bar 5: CTA ---------------------------------------------------------
  const ctaPill = prog(frame, CTA + T.beat, 22, ease.backOut);
  const urlIn = prog(frame, CTA + T.beats(2), 24, ease.out);

  const label: CSSProperties = { fontFamily: FONTS.vt323, textTransform: 'uppercase', letterSpacing: '0.24em', color: p.ink };

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink, fontFamily: FONTS.outfit }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.06 : 0.12, size: 40, y: -frame * 0.15, color: dark ? '255,255,255' : '61,14,42' }}
        lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.6)'}
        glows={[
          { x: 1300, y: 520, size: 1500, color: hexA(p.accent, dark ? 0.35 : 0.25), opacity: 0.8 + Math.sin(frame / 40) * 0.1 },
          { x: 200, y: 1100, size: 1400, color: hexA(p.accent2, dark ? 0.4 : 0.2), opacity: 0.8 },
          { x: 1800, y: -100, size: 900, color: hexA(p.pop, 0.3), opacity: 0.7 },
        ]}
        grain={0}
        vignette={dark ? 0.45 : 0.08}
      />
      <Snow frame={frame} W={W} H={H} color={dark ? hexA('#FFFFFF', 0.7) : '#FFFFFF'} edge={dark ? 'transparent' : hexA(p.accent2, 0.16)} />

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px ${shake * 0.4}px`, opacity: 1 - outro }}>
        {/* ---------------- Bar 1: title ---------------- */}
        {frame < S1 + 2 && (
          <AbsoluteFill style={{ opacity: 1 - titleOut, translate: `0 ${-titleOut * 40}px`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            {/* giant outlined ghost of the name, drifting behind the title */}
            <div
              style={{
                position: 'absolute',
                top: 300,
                left: 0,
                width: W,
                textAlign: 'center',
                fontFamily: FONTS.bungee,
                fontSize: 520,
                lineHeight: 1,
                color: 'transparent',
                WebkitTextStroke: `4px ${hexA(p.accent, 0.22)}`,
                whiteSpace: 'nowrap',
                translate: `${mix(60, -60, prog(frame, 0, S1, ease.linear))}px 0`,
                opacity: prog(frame, 0, 40),
              }}
            >
              {NAME}
            </div>
            <div style={{ ...label, fontSize: 48, opacity: prog(frame, 4, 24), translate: `0 ${mix(20, 0, prog(frame, 4, 30))}px` }}>{p.eyebrow}</div>
            <SweepReveal frame={frame} start={16} dur={32} style={{ marginTop: 24 }}>
              <div style={{ fontFamily: FONTS.bungee, fontSize: titleSize, lineHeight: 0.98, maxWidth: 1500, textAlign: 'center', letterSpacing: '-0.01em', textTransform: 'uppercase', color: p.ink, textShadow: `8px 8px 0 ${p.accent}`, textWrap: 'balance' }}>{p.title}</div>
            </SweepReveal>
            <div style={{ position: 'relative', width: 900, height: 40, marginTop: 40 }}>
              <Bulbs pts={Array.from({ length: 22 }, (_, i) => [20 + i * 40, 20] as [number, number])} frame={frame} r={9} p={p} on={prog(frame, 40, 40, ease.inOutSoft)} />
            </div>
          </AbsoluteFill>
        )}

        {/* ---------------- Bars 2-4: steps ---------------- */}
        {frame >= S1 - 4 && frame < CTA + 8 && (
          <AbsoluteFill style={{ opacity: stepsIn * (1 - stepsOut) }}>
            <div style={{ ...label, position: 'absolute', left: 140, top: 92, fontSize: 46 }}>{p.eyebrow}</div>
            {/* step rail */}
            {stepLabels.map((s, i) => {
              const on = i === active;
              const done = i < active;
              const k = prog(frame, [S1, S2, S3][i], 20, ease.backOut);
              const y = 300 + i * 190;
              return (
                <div key={i} style={{ position: 'absolute', left: 140, top: y, width: 620, display: 'flex', alignItems: 'center', gap: 32, opacity: on ? 1 : done ? 0.55 : 0.35, translate: `${on ? 0 : -6}px 0` }}>
                  <div
                    style={{
                      width: 104,
                      height: 104,
                      flex: 'none',
                      borderRadius: '50%',
                      display: 'grid',
                      placeItems: 'center',
                      fontFamily: FONTS.bungee,
                      fontSize: 52,
                      color: on ? light : p.ink,
                      background: on ? p.accent : 'transparent',
                      border: `5px solid ${p.ink}`,
                      boxShadow: on ? `6px 6px 0 ${p.ink}` : undefined,
                      scale: String(on ? mix(0.85, 1, k) : 1),
                    }}
                  >
                    {done ? '✓' : i + 1}
                  </div>
                  <div style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.01em' }}>{s}</div>
                </div>
              );
            })}

            {/* app card */}
            <div style={{ position: 'absolute', left: card.x + 18, top: card.y + 20, width: card.w, height: card.h, borderRadius: 44, background: p.ink }} />
            <div style={{ position: 'absolute', left: card.x, top: card.y, width: card.w, height: card.h, borderRadius: 44, background: p.surface, border: `5px solid ${p.ink}`, overflow: 'hidden' }}>
              {/* window bar */}
              <div style={{ height: 76, borderBottom: `4px solid ${hexA(p.ink, 0.12)}`, display: 'flex', alignItems: 'center', padding: '0 36px', gap: 14 }}>
                {[p.accent, p.pop, p.accent2].map((c, i) => (
                  <div key={i} style={{ width: 20, height: 20, borderRadius: '50%', background: c }} />
                ))}
                <div style={{ marginLeft: 'auto', fontFamily: FONTS.vt323, fontSize: 40, letterSpacing: '0.12em', color: hexA(p.ink, 0.8) }}>
                  STEP {active + 1} / 3
                </div>
              </div>
              <div style={{ position: 'absolute', left: 0, right: 0, top: 76, bottom: 0 }}>
                {/* Step 1 */}
                {frame < S2 + 2 && (
                  <div style={panel(S1)}>
                    {/* marquee lights around the name */}
                    <div style={{ position: 'absolute', left: 80, top: 50, width: 800, height: 300, borderRadius: 30, background: lit > 0 ? `linear-gradient(160deg, ${p.accent2}, ${p.ink})` : hexA(p.ink, 0.05), opacity: mix(0.4, 1, lit), boxShadow: lit > 0 ? `0 0 ${80 * lit}px ${hexA(p.accent, 0.5)}` : undefined }} />
                    <div style={{ position: 'absolute', left: 0, top: 0, width: card.w, height: 400 }}>
                      <Bulbs pts={ring(100, 70, 760, 260, 44)} frame={frame} r={10} p={p} on={lit} />
                    </div>
                    <div style={{ ...label, position: 'absolute', left: 0, right: 0, top: 96, textAlign: 'center', fontSize: 44, color: p.pop, opacity: lit, paddingLeft: '0.24em' }}>★ STARRING ★</div>
                    <div
                      style={{
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        top: 140,
                        height: 180,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: FONTS.bungee,
                        fontSize: nameSize,
                        lineHeight: 1,
                        whiteSpace: 'nowrap',
                        color: lit > 0 ? light : hexA(p.ink, 0.15),
                        WebkitTextStroke: lit > 0 ? `3px ${p.accent}` : undefined,
                        textShadow: lit > 0 ? `0 0 ${14 * lit}px ${p.accent}, 0 0 ${50 * lit}px ${p.accent}` : undefined,
                        scale: String(mix(1.12, 1, lit)),
                      }}
                    >
                      {lit > 0 ? NAME : typedName || ' '}
                    </div>
                    {/* the input field */}
                    <div style={{ position: 'absolute', left: 80, right: 80, top: 402, fontFamily: FONTS.vt323, fontSize: 44, letterSpacing: '0.16em', color: hexA(p.ink, 0.75) }}>CHILD’S FIRST NAME</div>
                    <div style={{ position: 'absolute', left: 80, right: 80, top: 456, height: 110, borderRadius: 24, border: `4px solid ${p.ink}`, background: dark ? hexA('#000000', 0.2) : '#FFFFFF', display: 'flex', alignItems: 'center', padding: '0 34px', fontSize: 64, fontWeight: 800 }}>
                      {p.childName.slice(0, Math.max(typedLen, lit > 0 ? p.childName.length : 0))}
                      <span style={{ width: 5, height: 64, marginLeft: 6, background: p.accent, opacity: caret && lit === 0 ? 1 : 0 }} />
                      <span style={{ marginLeft: 'auto', fontSize: 40, color: p.accent, opacity: lit }}>✓</span>
                    </div>
                  </div>
                )}

                {/* Step 2 */}
                {frame >= S2 - 2 && frame < S3 + 2 && (
                  <div style={panel(S2)}>
                    {(() => {
                      const drop = prog(frame, S2 + 6, 28, ease.backOut);
                      const chip1 = prog(frame, S2 + T.beat, 20, ease.backOut);
                      const chip2 = prog(frame, S2 + T.beats(2), 20, ease.backOut);
                      return (
                        <>
                          <div
                            style={{
                              position: 'absolute',
                              left: 90,
                              top: 70,
                              width: 330,
                              height: 410,
                              background: '#FFF8F2',
                              padding: 22,
                              rotate: `${mix(-14, -5, drop)}deg`,
                              translate: `0 ${mix(-200, 0, drop)}px`,
                              opacity: clamp(drop * 2),
                              boxShadow: `10px 12px 0 ${hexA(p.ink, 0.9)}`,
                              WebkitMaskImage: 'radial-gradient(circle at 10px 10px, transparent 7px, black 7.5px), linear-gradient(black, black)',
                              WebkitMaskSize: '20px 20px, calc(100% - 20px) calc(100% - 20px)',
                              WebkitMaskPosition: '-10px -10px, center',
                              WebkitMaskRepeat: 'repeat, no-repeat',
                            }}
                          >
                            <div style={{ width: '100%', height: '100%', overflow: 'hidden', background: `linear-gradient(170deg, ${p.accent}, ${p.accent2})`, display: 'grid', placeItems: 'center', position: 'relative' }}>
                              {p.photo ? (
                                <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                              ) : (
                                <div style={{ fontFamily: FONTS.bungee, fontSize: 170, color: light, textShadow: `6px 6px 0 ${p.ink}` }}>{NAME.slice(0, 1)}</div>
                              )}
                              <div style={{ position: 'absolute', left: 0, right: 0, bottom: 10, textAlign: 'center', fontFamily: FONTS.vt323, fontSize: 30, color: light, letterSpacing: '0.12em' }}>N. POLE · 99¢</div>
                            </div>
                          </div>
                          <div style={{ position: 'absolute', left: 480, top: 90, right: 70 }}>
                            <div style={{ fontFamily: FONTS.vt323, fontSize: 44, letterSpacing: '0.16em', color: hexA(p.ink, 0.8) }}>THIS YEAR, {NAME}…</div>
                            <div style={{ marginTop: 26, display: 'inline-flex', alignItems: 'center', gap: 16, padding: '22px 30px', borderRadius: 26, background: p.accent, color: light, fontSize: 46, fontWeight: 800, lineHeight: 1.15, border: `4px solid ${p.ink}`, boxShadow: `6px 6px 0 ${p.ink}`, scale: String(chip1), transformOrigin: 'left center' }}>
                              ♥ {p.goodDeed}
                            </div>
                            <div style={{ marginTop: 30, display: 'inline-flex', alignItems: 'center', gap: 14, padding: '18px 28px', borderRadius: 999, background: p.pop, color: p.ink, fontSize: 44, fontWeight: 800, border: `4px solid ${p.ink}`, scale: String(chip2), transformOrigin: 'left center' }}>
                              ★ {p.age}
                            </div>
                          </div>
                          <div style={{ position: 'absolute', left: 90, right: 90, bottom: 56, height: 14, borderRadius: 99, background: `repeating-linear-gradient(-45deg, ${p.accent} 0 16px, transparent 16px 24px, ${p.accent2} 24px 40px, transparent 40px 48px)`, opacity: 0.85 }} />
                        </>
                      );
                    })()}
                  </div>
                )}

                {/* Step 3 */}
                {frame >= S3 - 2 && (
                  <div style={panel(S3)}>
                    <div style={{ position: 'absolute', left: 80, top: 60, display: 'flex', alignItems: 'center', gap: 18 }}>
                      <div style={{ width: 26, height: 26, borderRadius: '50%', background: p.accent, opacity: Math.floor(frame / 20) % 2 ? 1 : 0.35, boxShadow: `0 0 16px ${p.accent}` }} />
                      <div style={{ fontFamily: FONTS.vt323, fontSize: 46, letterSpacing: '0.16em' }}>SANTA’S VOICE · LIVE</div>
                    </div>
                    {/* waveform: peaks on each beat */}
                    <div style={{ position: 'absolute', left: 80, right: 80, top: 140, height: 220, display: 'flex', alignItems: 'center', gap: 8 }}>
                      {Array.from({ length: 52 }, (_, i) => {
                        const c = Math.abs(i - 26) / 26;
                        const h = 14 + (0.25 + 0.75 * Math.abs(Math.sin(i * 0.7 + frame * 0.21))) * (1 - c * 0.7) * (60 + beatPulse * 150);
                        const hot = Math.abs(i - 26) < 8 && beatPulse > 0.4;
                        return <div key={i} style={{ flex: 1, height: h, borderRadius: 99, background: hot ? p.accent : hexA(p.accent2, 0.75) }} />;
                      })}
                    </div>
                    <div
                      style={{
                        position: 'absolute',
                        left: 80,
                        top: 392,
                        padding: '14px 28px',
                        borderRadius: 999,
                        background: p.ink,
                        color: dark ? p.background : light,
                        fontFamily: FONTS.vt323,
                        fontSize: 44,
                        letterSpacing: '0.14em',
                        scale: String(prog(frame, S3 + T.beat, 20, ease.backOut)),
                        transformOrigin: 'left center',
                      }}
                    >
                      SAYS “{NAME}” ×{p.mentions}
                    </div>
                    {/* render bar */}
                    <div style={{ position: 'absolute', left: 80, right: 80, top: 500, display: 'flex', justifyContent: 'space-between', fontFamily: FONTS.vt323, fontSize: 44, letterSpacing: '0.12em', color: hexA(p.ink, 0.85) }}>
                      <span>{renderPct < 100 ? 'RENDERING HD' : 'READY ★'}</span>
                      <span>{renderPct}%</span>
                    </div>
                    <div style={{ position: 'absolute', left: 80, right: 80, top: 550, height: 30, borderRadius: 99, border: `4px solid ${p.ink}`, overflow: 'hidden', background: dark ? hexA('#000000', 0.25) : '#FFFFFF' }}>
                      <div style={{ width: `${renderPct}%`, height: '100%', background: `repeating-linear-gradient(-45deg, ${p.accent} 0 14px, ${hexA(p.accent, 0.75)} 14px 28px)`, backgroundPosition: `${frame * 1.5}px 0` }} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </AbsoluteFill>
        )}

        {/* ---------------- Bar 5: CTA ---------------- */}
        {frame >= CTA - 4 && (
          <AbsoluteFill style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ ...label, fontSize: 44, opacity: prog(frame, CTA, 20), paddingLeft: '0.24em' }}>★ {NAME}’S VIDEO ★</div>
            <div style={{ position: 'relative', marginTop: 20 }}>
              <SweepReveal frame={frame} start={CTA + 2} dur={28}>
                <div style={{ fontFamily: FONTS.bungee, fontSize: p.cta.length > 20 ? 118 : 140, lineHeight: 1, textTransform: 'uppercase', color: p.ink, textShadow: `8px 8px 0 ${p.accent}`, whiteSpace: 'nowrap' }}>{p.cta}</div>
              </SweepReveal>
              <Glint frame={frame} start={CTA + T.beats(3)} dur={40} style={{ position: 'absolute', inset: 0, fontFamily: FONTS.bungee, fontSize: p.cta.length > 20 ? 118 : 140, lineHeight: 1, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                {p.cta}
              </Glint>
            </div>
            <div
              style={{
                marginTop: 56,
                padding: '26px 56px',
                borderRadius: 999,
                background: p.accent,
                color: light,
                fontSize: 56,
                fontWeight: 800,
                border: `5px solid ${p.ink}`,
                boxShadow: `8px 8px 0 ${p.ink}`,
                scale: String(ctaPill),
                opacity: clamp(ctaPill * 3),
              }}
            >
              {p.price}
            </div>
            <div style={{ marginTop: 40, fontFamily: FONTS.vt323, fontSize: 48, letterSpacing: '0.2em', opacity: urlIn, translate: `0 ${mix(16, 0, urlIn)}px` }}>{p.url}</div>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 140, height: 40 }}>
              <Bulbs pts={Array.from({ length: 34 }, (_, i) => [W / 2 - 33 * 26 + i * 52, 20] as [number, number])} frame={frame} r={9} p={p} on={prog(frame, CTA, 40, ease.inOutSoft)} />
            </div>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 120, height: 40 }}>
              <Bulbs pts={Array.from({ length: 34 }, (_, i) => [W / 2 - 33 * 26 + i * 52, 20] as [number, number])} frame={frame + 3} r={9} p={p} on={prog(frame, CTA + 10, 40, ease.inOutSoft)} />
            </div>
          </AbsoluteFill>
        )}
      </AbsoluteFill>

      {/* airmail stripe frame */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 22, background: `repeating-linear-gradient(-45deg, ${p.accent} 0 22px, #FFF8F2 22px 32px, ${p.accent2} 32px 54px, #FFF8F2 54px 64px)`, backgroundPosition: `${frame * 1.2}px 0` }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${card.x + card.w / 2}px 360px, ${hexA('#FFFFFF', flash)} 0%, transparent 50%)`, mixBlendMode: 'screen', pointerEvents: 'none' }} />
      <FilmOverlay grain={0.045} vignette={dark ? 0.4 : 0.12} frame={frame} />
    </AbsoluteFill>
  );
}
