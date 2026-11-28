import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, num, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, FilmOverlay, SweepReveal, WordsIn, clamp, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Code Freeze Holidays',
  category: 'greeting',
  description:
    'Square holiday greeting from an engineering team during code freeze: deterministic snow, a neon-line "Happy Holidays" that lands on the downbeat, a frosted team photo, your message and a "prod is green" status pill.',
  tags: ['greeting', 'holidays', 'code freeze', 'team', 'square', 'snow'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('Code freeze · Dec 20 – Jan 5'),
  days: num(5, 24, 1, 'Freeze length (days)').default(17),
  daysLabel: text('Count label').default('days frozen'),
  fromDate: text('Calendar start').default('DEC 20'),
  toDate: text('Calendar end').default('JAN 5'),
  line1: text('Title line 1').default('HAPPY'),
  line2: text('Title line 2').default('HOLIDAYS'),
  message: textarea().default('Prod stays green while you’re away. See you in January.'),
  signoff: text('Signed').default('— the Coldrun team'),
  status: text('Status pill').default('prod · 0 incidents · frozen'),
  photo: image('Team photo (optional)').default(''),
  background: color().default('#E9EEF1'),
  ink: color('Text').default('#17242E'),
  accent: color('Title').default('#2F6F8F'),
  accent2: color('Frost').default('#A7C4D4'),
  pop: color('Spark').default('#E4572E'),
  snow: num(0, 200, 10, 'Snowflakes').default(120),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'night-shift': { background: '#101B23', ink: '#E9EEF1', accent: '#7FC4E4', accent2: '#2F6F8F', pop: '#FF6B3D' },
  'new-year': { line1: 'HAPPY', line2: 'NEW YEAR', eyebrow: 'Freeze lifts · Jan 5', message: 'Thanks for shipping with us in 2026. Here’s to a calm, replayable 2027.', status: '2026 · 1.2B runs · 0 escapes' },
  'ink-gold': { background: '#0D0D0F', ink: '#F3EDE2', accent: '#C9A45C', accent2: '#6E6A62', pop: '#E8D9B5', snow: 60 },
  riso: { background: '#F4EFE6', ink: '#1F2A6B', accent: '#FF48B0', accent2: '#0078BF', pop: '#FFE800' },
};

type P = z.infer<typeof schema>;

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

const HIT = T.beats(4); // 120: title lands on the bar-2 downbeat
const MSG = T.bars(2); // 240: photo + message
const SIGN = T.bars(3); // 360: sign-off
const END = T.bars(4);

/** Deterministic snowfall: drift with sway, three depth layers, big flakes drawn as six-armed stars. */
function Snow({ f, n, W, H, c, layer }: { f: number; n: number; W: number; H: number; c: string; layer: 'back' | 'front' }) {
  return (
    <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
      {Array.from({ length: n }, (_, i) => {
        const r = (k: number) => rand(i * 9.13 + k * 3.7);
        const depth = 0.3 + r(1) * 0.7;
        if ((layer === 'front') !== depth > 0.82) return null;
        const speed = 0.6 + depth * 1.9;
        const y = ((r(2) * (H + 80) + f * speed) % (H + 80)) - 40;
        const x = r(3) * W + Math.sin(f / (40 + r(4) * 40) + r(5) * 6) * 26 * depth;
        const s = 2 + depth * 6;
        const o = 0.35 + depth * 0.6;
        if (depth > 0.82) {
          const rot = f * (r(6) - 0.5) * 1.6;
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`} stroke={c} strokeWidth={2.4} strokeLinecap="round" opacity={o}>
              {[0, 60, 120].map((a) => (
                <line key={a} x1={-s * 1.6} y1={0} x2={s * 1.6} y2={0} transform={`rotate(${a})`} />
              ))}
            </g>
          );
        }
        return <circle key={i} cx={x} cy={y} r={s * 0.5} fill={c} opacity={o} />;
      })}
    </svg>
  );
}

export default function CodeFreezeHolidays(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = lum(p.background) < 120;
  const snowC = dark ? '#E9F3F8' : '#FFFFFF';
  const hasPhoto = !!p.photo;

  const flash = keys(frame, [HIT - 1, HIT + 3, HIT + 26], [0, 0.6, 0], [ease.out, ease.outSoft]);
  const ring = prog(frame, HIT, 50, ease.out);
  const exit = prog(frame, END - 30, 30, ease.inOut);
  const push = mix(1.03, 1, prog(frame, 0, END, ease.outSoft));
  const breathe = Math.sin(frame / 50);

  // Title geometry: shrinks a little and rides up when the photo row needs room.
  const longest = Math.max(p.line1.length, p.line2.length);
  const fit = Math.min(1, 9 / Math.max(6, longest));
  const s1 = (hasPhoto ? 150 : 176) * fit;
  const s2 = (hasPhoto ? 124 : 146) * fit;
  const titleTop = hasPhoto ? 200 : 250;
  const rise = mix(0, hasPhoto ? -10 : -30, prog(frame, MSG, 40, ease.inOutSoft));

  // Snowbank grows slowly as the freeze goes on.
  const bank = mix(40, 90, prog(frame, 0, END, ease.outSoft));
  const sign = prog(frame, SIGN, 30, ease.out);

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.06 : 0.1, size: 40, y: -frame * 0.1, color: dark ? '255,255,255' : '23,36,46' }}
        lift={dark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.8)'}
        glows={[
          { x: W / 2, y: titleTop + 120, size: 1300, color: hexA(p.accent2, dark ? 0.35 : 0.55), opacity: keys(frame, [0, HIT, HIT + 40, END], [0.4, 0.7, 1, 0.85]) },
          { x: W * 0.85, y: H * 0.9, size: 900, color: hexA(p.pop, 0.18), opacity: 0.5 + 0.2 * breathe },
        ]}
        grain={0}
        vignette={dark ? 0.45 : 0.1}
      />
      <Snow f={frame} n={p.snow} W={W} H={H} c={dark ? snowC : p.accent2} layer="back" />

      <AbsoluteFill style={{ scale: String(push), opacity: 1 - exit }}>
        {/* eyebrow */}
        <div
          style={{
            position: 'absolute',
            width: W,
            top: 110,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 16,
            fontFamily: FONTS.spacemono,
            fontWeight: 700,
            fontSize: 30,
            letterSpacing: '0.26em',
            textTransform: 'uppercase',
            color: p.accent,
            opacity: prog(frame, 10, 24),
            translate: `0 ${mix(20, 0, prog(frame, 10, 30))}px`,
            filter: `blur(${mix(8, 0, prog(frame, 10, 24))}px)`,
          }}
        >
          <span style={{ width: 40, height: 3, background: p.pop }} />
          {p.eyebrow}
          <span style={{ width: 40, height: 3, background: p.pop }} />
        </div>

        {/* Bar 1 build-up: the freeze calendar frosts over day by day, then lifts away as the title lands. */}
        {frame < HIT + 10 && (
          <div
            style={{
              position: 'absolute',
              width: W,
              top: 410,
              opacity: 1 - prog(frame, HIT - 14, 18, ease.in),
              translate: `0 ${-prog(frame, HIT - 14, 18, ease.in) * 60}px`,
              filter: `blur(${prog(frame, HIT - 14, 18, ease.in) * 12}px)`,
            }}
          >
            <div style={{ textAlign: 'center', fontFamily: FONTS.syne, fontWeight: 700, fontSize: 76, letterSpacing: '-0.04em', color: p.ink, opacity: prog(frame, 16, 20), whiteSpace: 'nowrap' }}>
              {Math.round(mix(0, p.days, prog(frame, 24, 80, ease.inOutSoft)))} {p.daysLabel}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 34 }}>
              {Array.from({ length: p.days }, (_, i) => {
                const t = prog(frame, 24 + i * (78 / p.days), 14, ease.backOut);
                const last = i === p.days - 1;
                return (
                  <div
                    key={i}
                    style={{
                      width: Math.min(44, 900 / p.days - 10),
                      height: Math.min(44, 900 / p.days - 10),
                      borderRadius: 9,
                      background: t > 0.05 ? (last ? p.pop : i % 3 === 1 ? p.accent : p.accent2) : 'transparent',
                      border: `2px solid ${hexA(p.ink, 0.15)}`,
                      scale: String(mix(0.6, 1, t)),
                      opacity: 0.35 + t * 0.65,
                    }}
                  />
                );
              })}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', width: Math.min(44, 900 / p.days - 10) * p.days + 10 * (p.days - 1), margin: '18px auto 0', fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 24, letterSpacing: '0.14em', color: hexA(p.ink, 0.6), opacity: prog(frame, 30, 20) }}>
              <span>{p.fromDate}</span>
              <span>DEPLOYS PAUSED</span>
              <span>{p.toDate}</span>
            </div>
          </div>
        )}

        {/* shockwave behind the title */}
        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          <ellipse cx={W / 2} cy={titleTop + s1} rx={420 + ring * 380} ry={200 + ring * 200} fill="none" stroke={p.accent} strokeWidth={mix(5, 0.5, ring)} opacity={frame >= HIT ? (1 - ring) * 0.5 : 0} />
        </svg>

        {/* the title: two Monoton lines, the second a beat later */}
        <div style={{ position: 'absolute', inset: 0, translate: `0 ${rise}px` }}>
          <SweepReveal frame={frame} start={HIT - 8} dur={28} style={{ position: 'absolute', left: 0, width: W, top: titleTop, textAlign: 'center', fontFamily: FONTS.monoton, fontSize: s1, lineHeight: 1, color: p.accent, whiteSpace: 'nowrap' }}>
            {p.line1}
          </SweepReveal>
          <SweepReveal frame={frame} start={HIT + 10} dur={30} style={{ position: 'absolute', left: 0, width: W, top: titleTop + s1 * 1.02, textAlign: 'center', fontFamily: FONTS.monoton, fontSize: s2, lineHeight: 1, color: p.pop === '#FFE800' ? p.accent2 : p.ink, whiteSpace: 'nowrap' }}>
            {p.line2}
          </SweepReveal>
          {/* a frost glint sweeps the title on the bar-3 downbeat */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              width: W,
              top: titleTop - 20,
              height: s1 + s2 + 60,
              background: `linear-gradient(105deg, transparent ${mix(-30, 130, prog(frame, MSG - 20, 50, ease.inOut)) - 10}%, ${hexA(dark ? '#FFFFFF' : '#FFFFFF', 0.75)} ${mix(-30, 130, prog(frame, MSG - 20, 50, ease.inOut))}%, transparent ${mix(-30, 130, prog(frame, MSG - 20, 50, ease.inOut)) + 10}%)`,
              mixBlendMode: dark ? 'plus-lighter' : 'soft-light',
              opacity: frame > MSG - 20 && frame < MSG + 32 ? 1 : 0,
            }}
          />
        </div>

        {/* photo + message row */}
        {hasPhoto && (
          <div
            style={{
              position: 'absolute',
              left: 110,
              top: 590,
              width: 250,
              height: 250,
              borderRadius: '50%',
              padding: 8,
              background: `conic-gradient(from ${frame * 0.8}deg, ${p.accent2}, ${p.accent}, ${p.accent2}, ${p.pop}, ${p.accent2})`,
              boxShadow: `0 24px 60px ${hexA(p.accent, 0.3)}`,
              scale: String(prog(frame, MSG, 30, ease.backOut)),
              opacity: clamp(prog(frame, MSG, 12)),
            }}
          >
            <Img src={p.photo} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', border: `6px solid ${p.background}` }} />
          </div>
        )}
        <WordsIn
          text={p.message}
          frame={frame}
          start={MSG + 8}
          stagger={4}
          style={{
            position: 'absolute',
            left: hasPhoto ? 400 : 120,
            width: hasPhoto ? 580 : W - 240,
            top: hasPhoto ? 620 : 640,
            justifyContent: hasPhoto ? 'flex-start' : 'center',
            textAlign: hasPhoto ? 'left' : 'center',
            fontFamily: FONTS.syne,
            fontWeight: 700,
            fontSize: hasPhoto ? 46 : 52,
            lineHeight: 1.22,
            letterSpacing: '-0.02em',
            color: p.ink,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: hasPhoto ? 400 : 0,
            width: hasPhoto ? 580 : W,
            top: hasPhoto ? 790 : 800,
            textAlign: hasPhoto ? 'left' : 'center',
            fontFamily: FONTS.syne,
            fontWeight: 600,
            fontSize: 40,
            color: p.accent,
            opacity: sign,
            translate: `${mix(-20, 0, sign)}px 0`,
          }}
        >
          {p.signoff}
        </div>

        {/* status pill, pops on a beat in bar 4 */}
        <div style={{ position: 'absolute', width: W, top: 900, display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              padding: '14px 26px',
              borderRadius: 999,
              background: dark ? hexA('#FFFFFF', 0.08) : hexA('#FFFFFF', 0.85),
              border: `1px solid ${hexA(p.ink, 0.14)}`,
              fontFamily: FONTS.spacemono,
              fontWeight: 700,
              fontSize: 26,
              letterSpacing: '0.08em',
              color: p.ink,
              scale: String(prog(frame, SIGN + T.beat, 24, ease.backOut)),
              opacity: clamp(prog(frame, SIGN + T.beat, 10)),
            }}
          >
            <span style={{ width: 14, height: 14, borderRadius: '50%', background: '#3DBE8B', boxShadow: `0 0 ${10 + 6 * breathe}px #3DBE8B` }} />
            {p.status}
          </div>
        </div>
      </AbsoluteFill>

      {/* snowbank + front snow */}
      <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
        <path d={`M0 ${H} L0 ${H - bank * 0.7} C ${W * 0.25} ${H - bank * 1.25}, ${W * 0.55} ${H - bank * 0.5}, ${W * 0.78} ${H - bank} S ${W} ${H - bank * 0.6}, ${W} ${H - bank * 0.8} L ${W} ${H} Z`} fill={dark ? hexA('#E9F3F8', 0.9) : '#FBFDFE'} />
        <path d={`M0 ${H - bank * 0.7} C ${W * 0.25} ${H - bank * 1.25}, ${W * 0.55} ${H - bank * 0.5}, ${W * 0.78} ${H - bank}`} fill="none" stroke={hexA(p.accent2, 0.8)} strokeWidth={3} />
      </svg>
      <Snow f={frame} n={p.snow} W={W} H={H} c={dark ? snowC : hexA(p.accent, 0.55)} layer="front" />

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${titleTop + 120}px, ${hexA(dark ? '#FFFFFF' : p.accent2, flash)} 0%, transparent 55%)`, mixBlendMode: dark ? 'screen' : 'multiply' }} />
      <FilmOverlay grain={0.045} vignette={dark ? 0.35 : 0.08} frame={frame} />
    </AbsoluteFill>
  );
}
