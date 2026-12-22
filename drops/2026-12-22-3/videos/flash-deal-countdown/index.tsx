import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Flash Deal Countdown',
  category: 'countdown',
  description: 'Story-format flash-deal countdown: a retro clock dial ticks down one number per second, then bursts into a juicy discount with promo code and CTA.',
  tags: ['countdown', 'flash sale', 'deal', 'story', 'food'],
};

// 60 fps, 120 BPM: one beat = 30 frames. Each digit holds two beats (one real second). Five bars = 10 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  eyebrow: text().default('Flash deal · Tonight only'),
  headline: text().default('Midnight Munchies'),
  from: num(3, 9, 1, 'Count down from').default(5),
  deal: text('Deal').default('50% OFF'),
  details: text('Details').default('Every order, 11 PM – 1 AM'),
  code: text('Promo code (empty to hide)').default('MUNCH50'),
  cta: text('Call to action').default('Open Brasa  →'),
  dishImage: image('Dish photo (optional)').default(''),
  font: font('Display font').default('shrikhand'),
  background: color().default('#1A0A06'),
  surface: color().default('#2E120B'),
  accent: color().default('#FF4D00'),
  accent2: color('Second color').default('#FFB000'),
  pop: color('Pop').default('#FF2E63'),
  textColor: color('Text').default('#FFEDE0'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'cherry-cola': { background: '#2A0A10', surface: '#3F1019', accent: '#E3173E', accent2: '#F5C6AA', pop: '#F7B32B', textColor: '#FFE8E0', deal: '2 FOR 1', details: 'All burgers, 9 – 11 PM', code: 'DOUBLEUP' },
  'ultraviolet-club': { background: '#12001F', surface: '#24003D', accent: '#B026FF', accent2: '#FFD600', pop: '#FF2E88', textColor: '#FBEFFF', headline: 'Late Night Drop', from: 3 },
  'mid-century': { background: '#F4E9D8', surface: '#E6D3B3', accent: '#D96C3D', accent2: '#2C7873', pop: '#E9B44C', textColor: '#2E2A24', font: 'fraunces', headline: 'Lunch Rush', eyebrow: 'Flash deal · Today 12–2', deal: '$0 DELIVERY', details: 'On orders over $15', code: 'LUNCH0' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

const STEP = T.beats(2); // one digit per second
const COUNT_START = T.beats(2);

export default function FlashDealCountdown(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = isDark(p.background);
  const n = Math.round(p.from);
  const HIT = COUNT_START + n * STEP; // the zero: flash + deal
  const END = video.durationInFrames;
  const cx = W / 2;
  const cy = 900;
  const R = 330;

  const counting = frame >= COUNT_START && frame < HIT;
  const idx = Math.floor((frame - COUNT_START) / STEP);
  const digit = n - idx;
  const local = frame - (COUNT_START + idx * STEP);
  const remain = clamp(1 - (frame - COUNT_START) / (HIT - COUNT_START));

  const flash = keys(frame, [HIT - 2, HIT + 3, HIT + 34], [0, 1, 0], [ease.out, ease.outSoft]);
  const shock = prog(frame, HIT, 60, ease.out);
  const dialOut = prog(frame, HIT - 6, 20, ease.in);
  const dealIn = prog(frame, HIT + 2, 26, ease.backOut);
  const outro = prog(frame, END - 30, 30, ease.in);
  const shake = frame >= HIT && frame < HIT + 16 ? Math.sin(frame * 2.1) * (1 - (frame - HIT) / 16) * 10 : 0;
  const push = mix(1, 1.05, prog(frame, 0, END, ease.inOutSoft));
  // Shrikhand is wide: fit the deal inside the safe width.
  const DEAL = Math.min(230, Math.round((W - 200) / (p.deal.length * 0.68)));
  const HEAD = p.headline.length > 16 ? 118 : 140;

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, overflow: 'hidden' }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.06 : 0.1, size: 46, y: -frame * 0.15, color: dark ? '255,237,224' : '46,18,11' }}
        lift={dark ? 'rgba(255,200,160,0.06)' : 'rgba(255,255,255,0.6)'}
        glows={[
          { x: cx, y: cy, size: mix(1100, 1700, prog(frame, HIT, 40)), color: hexA(p.accent, dark ? 0.45 : 0.25), opacity: 0.7 + 0.2 * Math.sin(frame / 30) },
          { x: 120, y: 1750, size: 1200, color: hexA(p.accent2, dark ? 0.22 : 0.2), opacity: 0.8 },
        ]}
        grain={0}
        vignette={dark ? 0.5 : 0.1}
      />

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px ${shake * 0.5}px`, opacity: 1 - outro }}>
        {/* sunburst rays behind the dial, slowly turning */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <g transform={`rotate(${frame * 0.12} ${cx} ${cy})`} opacity={(dark ? 0.16 : 0.25) + flash * 0.3}>
            {Array.from({ length: 32 }, (_, i) => {
              const a0 = (i / 32) * Math.PI * 2;
              const a1 = a0 + Math.PI / 32;
              const L = 1400;
              return <polygon key={i} points={`${cx},${cy} ${cx + Math.cos(a0) * L},${cy + Math.sin(a0) * L} ${cx + Math.cos(a1) * L},${cy + Math.sin(a1) * L}`} fill={p.accent2} />;
            })}
          </g>
          {/* 70s stripes across the bottom third */}
          {[p.accent, p.accent2, p.pop].map((c, i) => (
            <path
              key={i}
              d={`M-80,${1800 + i * 52} C300,${1760 + i * 52} 700,${1690 + i * 52} 1160,${1590 + i * 52}`}
              fill="none"
              stroke={c}
              strokeWidth={42}
              pathLength={1}
              strokeDasharray={`${prog(frame, 6 + i * 5, 50, ease.out)} 1`}
            />
          ))}
        </svg>
        <Dust frame={frame} width={W} height={H} count={50} color={p.accent2} seed={8} speed={0.9} opacity={0.4} maxSize={6} />

        {/* header */}
        <div style={{ position: 'absolute', top: 170, width: W, textAlign: 'center' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
              padding: '12px 28px',
              borderRadius: 999,
              border: `2px solid ${hexA(p.accent2, 0.6)}`,
              fontFamily: FONTS.outfit,
              fontWeight: 800,
              fontSize: 34,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: p.accent2,
              opacity: prog(frame, 4, 20),
              translate: `0 ${mix(-24, 0, prog(frame, 4, 26))}px`,
            }}
          >
            <span style={{ width: 16, height: 16, borderRadius: 8, background: p.pop, boxShadow: `0 0 16px ${p.pop}`, opacity: 0.55 + 0.45 * Math.sin(frame / 7) }} />
            {p.eyebrow}
          </div>
          <SweepReveal frame={frame} start={12} dur={34} style={{ marginTop: 34, ...displayFace(p.font), fontSize: HEAD, lineHeight: 1.05, letterSpacing: p.font === 'shrikhand' ? '-0.01em' : '-0.035em' }}>
            <span style={{ color: p.textColor, textShadow: `8px 8px 0 ${p.accent}` }}>{p.headline}</span>
          </SweepReveal>
        </div>

        {/* the dial */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: 1 - dialOut, scale: String(mix(1, 0.85, dialOut)), transformOrigin: `${cx}px ${cy}px` }}>
          <circle cx={cx} cy={cy} r={R + 24} fill={p.surface} opacity={prog(frame, 20, 30)} />
          <circle cx={cx} cy={cy} r={R + 24} fill="none" stroke={hexA(p.textColor, 0.15)} strokeWidth={3} />
          {Array.from({ length: 60 }, (_, i) => {
            const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
            const big = i % 5 === 0;
            const r1 = R + 4;
            const r2 = R - (big ? 30 : 14);
            const lit = i / 60 < remain;
            return <line key={i} x1={cx + Math.cos(a) * r1} y1={cy + Math.sin(a) * r1} x2={cx + Math.cos(a) * r2} y2={cy + Math.sin(a) * r2} stroke={lit ? p.accent2 : hexA(p.textColor, 0.18)} strokeWidth={big ? 7 : 3} strokeLinecap="round" />;
          })}
          {/* remaining-time arc */}
          <circle
            cx={cx}
            cy={cy}
            r={R - 54}
            fill="none"
            stroke={p.accent}
            strokeWidth={22}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={`${remain * prog(frame, 20, 40)} 1`}
            transform={`rotate(-90 ${cx} ${cy})`}
          />
          {/* per-digit stripe ring, starting outside the digit */}
          {counting && (
            <circle cx={cx} cy={cy} r={R + 40 + prog(frame, COUNT_START + idx * STEP, 40) * 260} fill="none" stroke={[p.accent, p.accent2, p.pop][idx % 3]} strokeWidth={mix(14, 1, prog(frame, COUNT_START + idx * STEP, 40))} opacity={1 - prog(frame, COUNT_START + idx * STEP, 40)} />
          )}
        </svg>

        {/* digit */}
        {counting && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              width: W,
              top: cy - 230,
              height: 460,
              display: 'grid',
              placeItems: 'center',
              ...displayFace(p.font),
              fontSize: 380,
              lineHeight: 1,
              color: p.textColor,
              textShadow: `12px 12px 0 ${p.accent}`,
              scale: String(mix(1.4, 1, prog(frame, COUNT_START + idx * STEP, 12, ease.out)) * mix(1, 0.85, prog(local, STEP - 10, 10, ease.in))),
              opacity: prog(local, 0, 4) * (1 - prog(local, STEP - 5, 5, ease.in)),
              filter: `blur(${mix(14, 0, prog(local, 0, 10)) + prog(local, STEP - 5, 5) * 10}px)`,
            }}
          >
            {digit}
          </div>
        )}

        {/* shockwave + burst at zero */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          {frame >= HIT && (
            <>
              <circle cx={cx} cy={cy} r={R + shock * 900} fill="none" stroke={p.accent2} strokeWidth={mix(16, 1, shock)} opacity={1 - shock} />
              <circle cx={cx} cy={cy} r={R * 0.6 + prog(frame, HIT + 5, 70) * 800} fill="none" stroke={p.pop} strokeWidth={mix(8, 1, prog(frame, HIT + 5, 70))} opacity={1 - prog(frame, HIT + 5, 70)} />
            </>
          )}
          {/* confetti with drag: arcs up, hangs, drifts down */}
          {frame >= HIT &&
            Array.from({ length: 46 }, (_, i) => {
              const t = (frame - HIT) / FPS;
              const a = -Math.PI / 2 + (rand(i * 2.3) - 0.5) * 2.6;
              const v = 900 + rand(i * 5.1) * 900;
              const k = 2.6;
              const dx = (Math.cos(a) * v * (1 - Math.exp(-k * t))) / k;
              const dy = (Math.sin(a) * v * (1 - Math.exp(-k * t))) / k + 140 * t + rand(i) * 30 * t;
              const x = cx + dx + Math.sin(t * 3 + i) * 20;
              const y = cy + dy;
              const s = 14 + rand(i * 9.7) * 14;
              return <rect key={i} x={x - s / 2} y={y - s / 4} width={s} height={s / 2} rx={3} fill={[p.accent, p.accent2, p.pop, p.textColor][i % 4]} transform={`rotate(${t * 360 * (0.5 + rand(i * 4.4)) + i * 30} ${x} ${y})`} opacity={clamp(4.5 - t)} />;
            })}
        </svg>
        <Streaks frame={frame} start={HIT} dur={46} direction="out" count={150} width={W} height={H} cx={cx} cy={cy} seed={12} intensity={1} color={p.accent} highlight={p.accent2} />

        {/* optional dish photo: a round plate behind the deal */}
        {p.dishImage && (
          <div
            style={{
              position: 'absolute',
              left: cx - 230,
              top: cy - 400,
              width: 460,
              height: 460,
              borderRadius: '50%',
              overflow: 'hidden',
              border: `10px solid ${p.accent2}`,
              boxShadow: `14px 14px 0 ${p.accent}`,
              scale: String(prog(frame, HIT + 6, 30, ease.backOut)),
              opacity: clamp(prog(frame, HIT + 6, 10)),
              rotate: `${Math.sin(frame / 40) * 3}deg`,
            }}
          >
            <Img src={p.dishImage} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        )}

        {/* the deal slams in */}
        {frame >= HIT && (
          <>
            {(() => {
              const style = {
                position: 'absolute' as const,
                left: 0,
                width: W,
                top: (p.dishImage ? cy + 90 : cy - DEAL * 0.62),
                textAlign: 'center' as const,
                ...displayFace(p.font),
                fontSize: DEAL,
                lineHeight: 1.05,
                whiteSpace: 'nowrap' as const,
                letterSpacing: p.font === 'shrikhand' ? '-0.01em' : '-0.04em',
              };
              return (
                <div style={{ position: 'absolute', inset: 0, rotate: '-5deg', scale: String(mix(1.7, 1, dealIn)), opacity: clamp(dealIn * 2), transformOrigin: `${cx}px ${cy}px` }}>
                  <div style={style}>
                    <span style={{ color: p.textColor, textShadow: `12px 12px 0 ${p.accent}, 22px 22px 0 ${p.pop}` }}>{p.deal}</span>
                  </div>
                  <Glint frame={frame} start={HIT + T.bars(1)} dur={44} style={style}>
                    {p.deal}
                  </Glint>
                </div>
              );
            })()}
            <WordsIn
              text={p.details}
              frame={frame}
              start={HIT + T.beats(1)}
              style={{ position: 'absolute', width: W - 160, left: 80, top: (p.dishImage ? cy + 90 + DEAL * 1.2 : cy + DEAL * 0.55), justifyContent: 'center', fontFamily: FONTS.fraunces, fontStyle: 'italic', fontSize: 60, textAlign: 'center' }}
            />
          </>
        )}

        {/* code + CTA */}
        <div style={{ position: 'absolute', top: 1330, width: W, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
          {p.code && (
            <div
              style={{
                padding: '18px 40px',
                borderRadius: 24,
                border: `4px dashed ${p.accent2}`,
                background: hexA(p.background, 0.7),
                fontFamily: FONTS.outfit,
                fontWeight: 500,
                fontSize: 48,
                letterSpacing: '0.14em',
                scale: String(prog(frame, HIT + T.beats(2), 24, ease.backOut)),
                opacity: clamp(prog(frame, HIT + T.beats(2), 8)),
              }}
            >
              CODE <b style={{ fontWeight: 800, color: p.accent2 }}>{p.code}</b>
            </div>
          )}
          <div
            style={{
              padding: '26px 60px',
              borderRadius: 999,
              background: p.accent,
              color: dark ? p.background : '#FFF8F0',
              fontFamily: FONTS.outfit,
              fontWeight: 800,
              fontSize: 52,
              whiteSpace: 'pre',
              boxShadow: `0 24px 60px ${hexA(p.accent, 0.45)}`,
              scale: String(prog(frame, HIT + T.beats(4), 24, ease.backOut) * (1 + Math.max(0, Math.sin((frame - HIT) / 9)) * 0.03 * (frame > HIT + T.beats(5) ? 1 : 0))),
              opacity: clamp(prog(frame, HIT + T.beats(4), 8)),
            }}
          >
            {p.cta}
          </div>
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at ${cx}px ${cy}px, ${hexA('#FFF6EE', flash * 0.8)} 0%, ${hexA(p.accent, flash * 0.5)} 25%, transparent 60%)`, mixBlendMode: 'screen', pointerEvents: 'none' }} />
      <FilmOverlay grain={0.05} vignette={dark ? 0.45 : 0.1} frame={frame} />
    </AbsoluteFill>
  );
}
