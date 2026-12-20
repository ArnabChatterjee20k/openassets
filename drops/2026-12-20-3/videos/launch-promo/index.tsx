import type { CSSProperties } from 'react';
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Launch Promo',
  category: 'promo',
  description: 'Rave-flyer promo for a fast dev tool: an FPS counter climbs 24 → 120 on the beat while background code stutters then goes silky, "120 FPS" slams in, three specs land on beats beside an editor frame, then the offer and CTA.',
  tags: ['promo', 'launch', 'developer', 'editor', 'performance', 'saas'],
};

const FPS = 60;
const T = tempo(FPS, 120); // 1 beat = 30 frames, 1 bar = 120
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('Frames per second'),
  fps: text('Hit number').default('120'),
  unit: text('Hit unit').default('FPS'),
  tagline: text().default('Scroll, type, search. Never drop a frame.'),
  spec1: text('Spec 1').default('Opens in 90 ms'),
  spec2: text('Spec 2').default('140 MB idle'),
  spec3: text('Spec 3').default('Every extension you use'),
  product: text('Product').default('Torque 1.0'),
  endEyebrow: text('End eyebrow').default('Out 14 Jan · macOS · Linux · Windows'),
  offer: text().default('Pro free for launch week'),
  cta: text('Call to action').default('torque.dev/download'),
  fileName: text('Editor tab').default('main.rs'),
  screenshot: image('Screenshot (optional)').default(''),
  font: font('Display font').default('anton'),
  background: color().default('#0B0B0B'),
  surface: color('Panel').default('#1A1A1A'),
  textColor: color('Text').default('#F0FFE0'),
  accent: color().default('#C6FF00'),
  accent2: color('Overprint').default('#FF00E5'),
  pop: color().default('#00F0FF'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  ultraviolet: { background: '#12001F', surface: '#24003D', textColor: '#FBEFFF', accent: '#B026FF', accent2: '#FF2E88', pop: '#FFD600' },
  lava: { background: '#1A0A06', surface: '#2E120B', textColor: '#FFEDE0', accent: '#FF4D00', accent2: '#FFB000', pop: '#FF2E63', offer: '30% off Pro, first year' },
  memory: { eyebrow: 'Megabytes at idle', fps: '140', unit: 'MB', tagline: 'A tenth of the RAM. All of your setup.', spec1: '120 fps scrolling', spec2: 'Native on macOS, Linux, Windows', spec3: 'Imports your settings.json', font: 'shoulders' },
};

type P = z.infer<typeof schema>;

const HIT = T.bars(1);
const SPECS = T.bars(2);
const END = T.bars(3);

/** Code rows as coloured bars; scroll is quantised to `rate` updates per second to show stutter vs smooth. */
function CodeColumn({ frame, x, w, rate, p, opacity, seed }: { frame: number; x: number; w: number; rate: number; p: P; opacity: number; seed: number }) {
  const t = Math.floor((frame / FPS) * rate) / rate; // quantised time
  const rowH = 34;
  const off = (t * 220) % rowH;
  const first = Math.floor((t * 220) / rowH);
  const tones = [hexA(p.textColor, 0.5), p.accent, p.accent2, p.pop, hexA(p.textColor, 0.25)];
  return (
    <div style={{ position: 'absolute', left: x, top: 0, width: w, height: 1080, overflow: 'hidden', opacity }}>
      {Array.from({ length: 36 }, (_, i) => {
        const n = first + i;
        const indent = Math.floor(rand(n * 1.7 + seed) * 4);
        return (
          <div key={i} style={{ position: 'absolute', top: i * rowH - off, left: 0, height: rowH, display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 44, fontFamily: FONTS.mono, fontSize: 16, color: hexA(p.textColor, 0.3), textAlign: 'right' }}>{(n % 999) + 1}</span>
            <span style={{ width: 18 + indent * 30 }} />
            {Array.from({ length: 1 + Math.floor(rand(n * 3.1 + seed) * 4) }, (_, k) => (
              <span key={k} style={{ width: 30 + rand(n * 5.3 + k + seed) * 110, height: 11, borderRadius: 3, background: tones[Math.floor(rand(n * 2.9 + k * 7 + seed) * tones.length)] }} />
            ))}
          </div>
        );
      })}
    </div>
  );
}

export default function LaunchPromo(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const cx = W / 2;
  const cy = H / 2;
  const end = video.durationInFrames;

  // Bar 1: counter climbs on each beat, then the hit.
  const steps = [24, 30, 60, 90];
  const beatIdx = Math.min(3, Math.floor(frame / T.beat));
  const shown = frame < HIT ? steps[beatIdx] : 120;
  const beatPunch = frame < HIT ? 1 - prog(frame, beatIdx * T.beat, 14, ease.out) : 0;
  const rate = frame < HIT ? steps[beatIdx] : 120;

  const flash = keys(frame, [HIT - 2, HIT + 2, HIT + 28], [0, 1, 0], [ease.out, ease.outSoft]);
  const shock = prog(frame, HIT, 60, ease.out);
  const shake = frame >= HIT && frame < HIT + 18 ? (1 - (frame - HIT) / 18) * 10 : 0;
  const push = mix(1, 1.04, prog(frame, 0, end, ease.inOutSoft));
  const outro = prog(frame, end - 24, 24, ease.in);

  // Phase envelopes
  const counterOut = prog(frame, SPECS - 12, 22, ease.inOut);
  const specsIn = prog(frame, SPECS, 26, ease.out);
  const specsOut = prog(frame, END - 10, 20, ease.in);
  const endIn = prog(frame, END, 30, ease.out);

  const disp = (size: number): CSSProperties => ({ ...displayFace(p.font), fontSize: size, lineHeight: 0.86, textTransform: 'uppercase', letterSpacing: '-0.005em', whiteSpace: 'nowrap' });
  const label: CSSProperties = { fontFamily: FONTS.mono, fontSize: 30, letterSpacing: '0.32em', textTransform: 'uppercase', color: p.accent };

  const HERO = p.fps.length + p.unit.length > 7 ? 330 : 400;
  const heroStyle: CSSProperties = { ...disp(HERO), position: 'absolute', left: 0, width: W, top: cy - HERO * 0.5 - 30, textAlign: 'center' };
  const specs = [p.spec1, p.spec2, p.spec3];
  // editor frame geometry
  const edW = 640;
  const edH = 420;
  const edX = W - 130 - edW;
  const edY = cy - edH / 2 - 20;
  // Specs fit the column left of the editor (Anton caps ≈ 0.46em per character).
  const specCol = edX - 150 - 70;
  const specSize = Math.round(Math.min(124, specCol / (Math.max(...specs.map((s) => s.length)) * 0.46)));
  const specGap = specSize + 60;
  const specTop = cy - 30 - (specGap * 3) / 2;
  const endPush = mix(1, 1.05, prog(frame, END, end - END, ease.inOutSoft));

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.familjen }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: 0.07, size: 44, y: -frame * 0.15, color: '240,255,224' }}
        glows={[
          { x: cx, y: cy, size: mix(800, 1700, prog(frame, 0, HIT, ease.inSoft)), color: hexA(p.accent, 0.28), opacity: keys(frame, [0, HIT, HIT + 40, end], [0.3, 1, 0.65, 0.6]) },
          { x: cx + 620, y: cy + 260, size: 1200, color: hexA(p.accent2, 0.35), opacity: 0.45 + 0.25 * Math.sin(frame / 40) },
          { x: cx - 700, y: cy - 300, size: 1000, color: hexA(p.pop, 0.2), opacity: 0.5 },
        ]}
        grain={0}
        vignette={0.5}
      />

      <AbsoluteFill style={{ scale: String(push), translate: `${Math.sin(frame * 2.1) * shake}px ${Math.cos(frame * 1.7) * shake}px`, opacity: 1 - outro }}>
        {/* Background code: stutters at low fps, glides at 120 */}
        <CodeColumn frame={frame} x={60} w={520} rate={rate} p={p} seed={1} opacity={0.16 * (1 - specsIn) + 0.06} />
        <CodeColumn frame={frame} x={W - 560} w={520} rate={rate} p={p} seed={9} opacity={0.16 * (1 - specsIn) * (1 - endIn) + 0.04 * (1 - specsIn)} />
        <Dust frame={frame} width={W} height={H} count={50} color={p.accent} seed={4} opacity={0.35} />

        {/* ── Bar 1–2: counter ── */}
        <div style={{ position: 'absolute', inset: 0, opacity: 1 - counterOut, translate: `0 ${-counterOut * 120}px`, scale: String(mix(1, 0.85, counterOut)) }}>
          <div style={{ ...label, position: 'absolute', width: W, top: cy - HERO * 0.5 - 110, textAlign: 'center', opacity: prog(frame, 4, 20) }}>{p.eyebrow}</div>
          {frame < HIT ? (
            <div style={{ ...heroStyle, color: hexA(p.textColor, 0.35 + beatIdx * 0.15), scale: String(1 + beatPunch * 0.12), filter: `blur(${beatPunch * 6}px)` }}>
              {shown}
              <span style={{ fontSize: HERO * 0.35, marginLeft: 24 }}>{p.unit}</span>
            </div>
          ) : (
            <>
              <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
                <circle cx={cx} cy={cy - 30} r={420 + shock * 900} fill="none" stroke={p.accent} strokeWidth={mix(12, 1, shock)} opacity={(1 - shock) * 0.8} />
                <circle cx={cx} cy={cy - 30} r={420 + prog(frame, HIT + 5, 70) * 700} fill="none" stroke={p.accent2} strokeWidth={4} opacity={(1 - prog(frame, HIT + 5, 70)) * 0.6} />
              </svg>
              <SweepReveal frame={frame} start={HIT} dur={14} blur={10} scaleFrom={1.25} style={heroStyle}>
                <span style={{ color: p.accent, textShadow: `16px 16px 0 ${p.accent2}` }}>
                  {p.fps}
                  <span style={{ fontSize: HERO * 0.35, marginLeft: 24 }}>{p.unit}</span>
                </span>
              </SweepReveal>
              <Glint frame={frame} start={HIT + T.beats(2)} dur={40} style={heroStyle}>
                {p.fps}
                <span style={{ fontSize: HERO * 0.35, marginLeft: 24 }}>{p.unit}</span>
              </Glint>
              <WordsIn
                text={p.tagline}
                frame={frame}
                start={HIT + T.beat}
                style={{ position: 'absolute', width: W, top: cy + HERO * 0.5, justifyContent: 'center', fontSize: 52, fontWeight: 500 }}
              />
            </>
          )}
          <Streaks frame={frame} start={HIT} dur={50} direction="out" count={160} width={W} height={H} cy={cy - 30} seed={7} intensity={1.1} color={p.accent} highlight={p.accent2} />
        </div>

        {/* ── Bar 3: specs land on beats + editor frame ── */}
        {frame >= SPECS - 2 && frame < END + 12 && (
          <div style={{ position: 'absolute', inset: 0, opacity: 1 - specsOut, translate: `${-specsOut * 80}px 0` }}>
            {specs.map((s, i) => {
              const at = SPECS + i * T.beat;
              const t = prog(frame, at, 16, ease.out);
              const hitNow = keys(frame, [at, at + 3, at + 16], [0, 1, 0]);
              return (
                <div key={i} style={{ position: 'absolute', left: 150, top: specTop + i * specGap, opacity: clamp(t * 1.5), translate: `${(1 - t) * -60}px 0`, filter: t < 1 ? `blur(${(1 - t) * 10}px)` : undefined }}>
                  <div style={{ fontFamily: FONTS.mono, fontSize: 26, letterSpacing: '0.3em', color: i === 1 ? p.pop : p.accent, marginBottom: 8 }}>{`0${i + 1} /`}</div>
                  <div style={{ ...disp(specSize), color: p.textColor, textShadow: `${6 + hitNow * 8}px ${6 + hitNow * 8}px 0 ${hexA(p.accent2, 0.9)}` }}>{s}</div>
                </div>
              );
            })}
            <div
              style={{
                position: 'absolute',
                left: edX,
                top: edY,
                width: edW,
                height: edH,
                rotate: `${mix(6, -3, specsIn)}deg`,
                translate: `${(1 - specsIn) * 300}px ${Math.sin(frame / 30) * 6}px`,
                opacity: specsIn,
              }}
            >
              <div style={{ position: 'absolute', inset: 0, translate: '22px 22px', background: p.accent2, borderRadius: 18 }} />
              <div style={{ position: 'absolute', inset: 0, background: p.surface, borderRadius: 18, overflow: 'hidden', border: `2px solid ${hexA(p.textColor, 0.14)}` }}>
                <div style={{ height: 52, display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px', background: 'rgba(0,0,0,0.3)' }}>
                  {[p.accent2, p.accent, hexA(p.textColor, 0.3)].map((c, i) => (
                    <span key={i} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
                  ))}
                  <span style={{ marginLeft: 14, fontFamily: FONTS.mono, fontSize: 20, padding: '6px 16px', borderTop: `3px solid ${p.accent}`, background: p.surface }}>{p.fileName}</span>
                </div>
                {p.screenshot ? (
                  <Img src={p.screenshot} style={{ position: 'absolute', top: 52, left: 0, width: edW, height: edH - 52, objectFit: 'cover' }} />
                ) : (
                  <div style={{ position: 'absolute', top: 52, left: 0, right: 0, bottom: 0 }}>
                    <CodeColumn frame={frame} x={0} w={edW} rate={120} p={p} seed={21} opacity={0.95} />
                  </div>
                )}
              </div>
              {/* live fps chip */}
              <div style={{ position: 'absolute', right: -30, top: -40, padding: '8px 18px', background: p.accent, color: p.background, rotate: '4deg', display: 'flex', alignItems: 'flex-end', gap: 10, boxShadow: `8px 8px 0 ${p.background}` }}>
                <span style={{ ...disp(84), color: p.background }}>{Math.round(mix(118, 120, (Math.sin(frame / 7) + 1) / 2))}</span>
                <span style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 24, paddingBottom: 10 }}>FPS</span>
              </div>
            </div>
          </div>
        )}

        {/* ── Bar 4: end card ── */}
        {frame >= END && (
          <div style={{ position: 'absolute', inset: 0, scale: String(endPush) }}>
            <div style={{ ...label, position: 'absolute', width: W, top: 230, textAlign: 'center', opacity: endIn, translate: `0 ${(1 - endIn) * 16}px` }}>{p.endEyebrow}</div>
            <SweepReveal frame={frame} start={END + 4} dur={30} style={{ ...disp(p.product.length > 12 ? 200 : 260), position: 'absolute', width: W, top: 300, textAlign: 'center' }}>
              <span style={{ color: p.textColor, textShadow: `12px 12px 0 ${p.accent2}` }}>{p.product}</span>
            </SweepReveal>
            <Glint frame={frame} start={END + T.beats(2)} dur={40} style={{ ...disp(p.product.length > 12 ? 200 : 260), position: 'absolute', width: W, top: 300, textAlign: 'center' }}>
              {p.product}
            </Glint>
            <div
              style={{
                position: 'absolute',
                width: W,
                top: 780,
                textAlign: 'center',
                fontSize: 48,
                fontWeight: 700,
                color: p.pop,
                opacity: prog(frame, END + T.beats(2), 20),
                translate: `0 ${(1 - prog(frame, END + T.beats(2), 24)) * 20}px`,
              }}
            >
              {p.offer}
            </div>
            <div style={{ position: 'absolute', width: W, top: 620, display: 'flex', justifyContent: 'center' }}>
              <div
                style={{
                  padding: '22px 44px',
                  fontFamily: FONTS.mono,
                  fontWeight: 700,
                  fontSize: 44,
                  color: p.background,
                  background: p.accent,
                  boxShadow: `10px 10px 0 ${p.accent2}`,
                  scale: String(prog(frame, END + T.beat, 24, ease.backOut)),
                  opacity: prog(frame, END + T.beat, 8),
                  display: 'flex',
                  alignItems: 'center',
                  gap: 18,
                }}
              >
                {p.cta}
                <span style={{ width: 22, height: 48, background: p.background, opacity: Math.floor(frame / 15) % 2 ? 0.15 : 1 }} />
              </div>
            </div>
          </div>
        )}

        {/* Hazard tape, always scrolling */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 60,
            background: `repeating-linear-gradient(-45deg, ${p.accent} 0 30px, ${p.background} 30px 60px)`,
            backgroundPosition: `${frame * 2}px 0`,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <span style={{ background: p.background, color: p.accent, padding: '6px 28px', fontFamily: FONTS.mono, fontWeight: 700, fontSize: 24, letterSpacing: '0.3em' }}>
            {`${p.product.toUpperCase()} · NATIVE · RUST · GPU`}
          </span>
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 46%, ${hexA('#ffffff', flash * 0.9)} 0%, ${hexA(p.accent, flash * 0.6)} 25%, transparent 62%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.06} vignette={0.45} frame={frame} />
    </AbsoluteFill>
  );
}
