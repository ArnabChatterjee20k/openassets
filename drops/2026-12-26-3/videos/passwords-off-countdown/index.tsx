import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, FilmOverlay, Streaks, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, shade, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Passwords Off Countdown',
  category: 'countdown',
  description: 'Vertical deadline countdown on a giant combination padlock. The wheel turns on every beat, the shackle drops a notch, and at zero it slams shut. Stop at any number for a daily "3 days left" post.',
  tags: ['countdown', 'deadline', 'security', 'padlock', 'story', 'rollout'],
};

// 60 fps, 120 BPM: 1 beat = 30 frames.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.beats(18) };

export const schema = z.object({
  line1: text('Headline, line 1').default('Passwords'),
  line2: text('Headline, line 2').default('close in'),
  from: num(3, 9, 1, 'Count from').default(5),
  stopAt: num(0, 8, 1, 'Stop at (0 = locked)').default(0),
  unit: text('Unit').default('days'),
  unitOne: text('Unit, singular').default('day'),
  doneLine: text('Line 2 at zero').default('are now'),
  doneWord: text('Wheel at zero').default('closed'),
  date: text('Date').default('Friday 15 January, 09:00'),
  cta: text('Call to action').default('Set up your passkey'),
  brand: text('Brand').default('Crimp'),
  font: font().default('unbounded'),
  background: color().default('#2A0A10'),
  lock: color('Padlock').default('#E3173E'),
  wheel: color('Wheel').default('#FFE8E0'),
  digit: color('Digits').default('#3F1019'),
  spark: color('Bubbles and flash').default('#F7B32B'),
  textColor: color('Text').default('#FFE8E0'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'three-days-left': { stopAt: 3, from: 7 },
  'early-access': { line1: 'Early access', line2: 'ends in', from: 6, unit: 'hours', unitOne: 'hour', doneLine: 'is now', doneWord: 'full', date: 'Tuesday 2 February, 18:00', cta: 'See the waitlist', background: '#0D1B1E', lock: '#3FA7A0', wheel: '#EAF4EF', digit: '#0D1B1E', spark: '#D4FF3A', textColor: '#EAF4EF' },
  'code-freeze': { line1: 'Code freeze', line2: 'starts in', from: 5, stopAt: 1, doneWord: 'frozen', date: 'Friday 18 December, 17:00', cta: 'Merge today', background: '#E9EEF1', lock: '#2F6F8F', wheel: '#FFFFFF', digit: '#17242E', spark: '#E4572E', textColor: '#17242E', font: 'archivo' },
  'gold-night': { background: '#0D0D0F', lock: '#B98A3A', wheel: '#F3EDE2', digit: '#1C1C20', spark: '#E8D9B5', textColor: '#F3EDE2', font: 'dmserif' },
};

type P = z.infer<typeof schema>;

const BODY = { x: 90, y: 700, w: 900, h: 800 };
const WIN = { x: 60, y: 264, w: 780, h: 362 }; // inside the body
const LEG = 250; // half the shackle's width
const TUBE = 112;

const luma = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};
const glyph = (f: P['font']) => (f === 'unbounded' ? 0.82 : f === 'dmserif' ? 0.52 : 0.7);
const fit = (s: string, w: number, max: number, f: P['font']) => Math.min(max, w / (Math.max(1, s.length) * glyph(f)));

export default function PasswordsOffCountdown(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = luma(p.background) < 130;
  const cx = W / 2;

  const from = p.from;
  const stop = Math.min(p.stopAt, from - 1);
  const steps = from - stop;
  const landAt = (k: number) => T.beats(2 + k); // k = 1..steps
  const HIT = landAt(steps) + T.beat; // one held beat after the last number
  const shuts = stop === 0;
  const end = video.durationInFrames;

  // ── Wheel and shackle ──
  let turned = 0;
  for (let k = 1; k <= steps; k++) turned += prog(frame, landAt(k) - 10, 18, ease.backOut);
  const last = Math.min(steps, Math.max(0, Math.floor(frame / T.beat) - 2));
  const sinceStep = last > 0 ? frame - landAt(last) : 999;
  const done = shuts ? prog(frame, HIT - 4, 22, ease.backOut) : 0;
  const pos = turned + done; // rows scrolled
  const since = frame - HIT;
  const hit = since >= 0;

  // Up in the air at the start, one notch lower per turn, then a wind-up and a slam.
  const notch = mix(shuts ? 46 : 60, 196, clamp(1 - turned / from));
  const windUp = shuts ? keys(frame, [HIT - 26, HIT - 7, HIT], [notch, notch + 74, 0], [ease.inOut, ease.in]) : notch;
  // Tug tests in the hold: someone tries the shackle, and it stays put.
  const tug = [6, 7, 10, 11].reduce((m, b) => {
    const t = frame - HIT - T.beats(b);
    return t < 0 || t > 24 ? m : Math.max(m, Math.exp(-t / 9) * Math.abs(Math.sin(t / 2.6)));
  }, 0);
  const lift = tug * (shuts ? 20 : 12) + (frame > HIT - 26 && shuts ? windUp : notch) + (hit && shuts ? Math.exp(-since / 6) * Math.abs(Math.sin(since / 3)) * 26 : 0);
  const click = sinceStep < 24 ? Math.exp(-sinceStep / 5) : 0;
  const slam = hit ? Math.exp(-since / 9) : 0;
  const power = shuts ? 1 : 0.35;
  const intro = prog(frame, 0, 34, ease.out);
  const amp = click * 7 + slam * 30 * power + tug * 6;
  const sheen = mix(-40, 140, ((((frame - HIT - T.beats(4)) % T.beats(4)) + T.beats(4)) % T.beats(4)) / 50);
  const shake = `${(rand(frame * 1.7) - 0.5) * amp}px ${(rand(frame * 2.3) - 0.5) * amp + slam * 16 * power}px`;
  const flash = keys(frame, [HIT - 1, HIT + 2, HIT + 26], [0, power, 0], [ease.out, ease.outSoft]);
  const outro = prog(frame, end - 26, 26, ease.in);
  const breathe = Math.sin(frame / 26) * 0.5 + 0.5;

  const rows = Array.from({ length: steps + 1 }, (_, i) => String(from - i));
  if (shuts) rows.push(p.doneWord);
  const value = from - Math.round(turned);
  const showDone = shuts && hit;
  const line2 = showDone ? p.doneLine : p.line2;
  const headInk = luma(p.lock) > 165 ? shade(p.digit, -0.2) : '#FFFFFF';
  const headSize = Math.min(fit(p.line1, 790, 98, p.font), fit(p.line2, 790, 98, p.font), fit(p.doneLine, 790, 98, p.font));

  const legY = BODY.y - 130 - lift; // where the arc starts
  const shackle = `M${cx - LEG} ${BODY.y + 60}V${legY}A${LEG} ${LEG} 0 0 1 ${cx + LEG} ${legY}V${BODY.y + 50 - lift}`;

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.sora }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={false}
        lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.6)'}
        glows={dark ? [{ x: cx, y: 820, size: 1700, color: hexA(p.lock, 0.55), opacity: 0.6 + breathe * 0.15 + click * 0.25 + slam * 0.4 }] : []}
        grain={0}
        vignette={dark ? 0.5 : 0.08}
      />
      {/* Sunburst; it ticks round with the wheel, then drifts. */}
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: (dark ? 0.26 : 0.16) * intro }}>
        <defs>
          <radialGradient id="po-fade" gradientUnits="userSpaceOnUse" cx={cx} cy={1000} r="1250">
            <stop offset="0.25" stopColor={p.lock} />
            <stop offset="1" stopColor={p.lock} stopOpacity="0" />
          </radialGradient>
        </defs>
        <g transform={`rotate(${pos * 7.5 + frame * 0.05} ${cx} 1000)`}>
          <path
            fill="url(#po-fade)"
            d={Array.from({ length: 24 }, (_, i) => {
              const a = (i / 24) * Math.PI * 2;
              return `M${cx} 1000L${cx + Math.cos(a - 0.065) * 1900} ${1000 + Math.sin(a - 0.065) * 1900}L${cx + Math.cos(a + 0.065) * 1900} ${1000 + Math.sin(a + 0.065) * 1900}Z`;
            }).join('')}
          />
        </g>
      </svg>

      <AbsoluteFill style={{ translate: shake, opacity: 1 - outro, scale: String(mix(0.94, 1, intro) * mix(1, 1.025, prog(frame, HIT, end - HIT, ease.inOutSoft)) * mix(1, 0.96, outro)) }}>
        <AbsoluteFill style={{ translate: `0 ${mix(500, 0, intro)}px` }}>
          {/* Fizz escaping through the open side: less of it with every notch. */}
          {Array.from({ length: 46 }, (_, i) => {
            const life = 70 + rand(i * 3.3) * 60;
            const t = ((frame + rand(i * 7.1) * life) % life) / life;
            const gate = clamp(lift / 196) * (shuts && frame > HIT - 6 ? 0 : 1);
            if (i / 46 > gate || lift < 20) return null;
            const r = (7 + rand(i * 5.7) ** 2 * 26) * Math.sin(Math.PI * Math.min(1, t * 1.1 + 0.05));
            const x = cx + LEG + (rand(i * 2.2) - 0.5) * 90 + (rand(i * 9.4) - 0.2) * 260 * t + Math.sin(frame / 10 + i) * 8;
            const y = BODY.y - 6 - ease.outSoft(t) * (120 + rand(i * 4.4) * 460);
            return <div key={i} style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle at 34% 28%, ${shade(p.spark, 0.85)} 0%, ${shade(p.spark, 0.15)} 28%, ${p.spark} 60%, ${shade(p.spark, -0.35)} 100%)` }} />;
          })}

          <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
            <defs>
              <linearGradient id="po-body" x1="0.1" y1="0" x2="0.7" y2="1">
                <stop offset="0" stopColor={shade(p.lock, 0.3)} />
                <stop offset="0.4" stopColor={p.lock} />
                <stop offset="1" stopColor={shade(p.lock, -0.42)} />
              </linearGradient>
              <linearGradient id="po-bezel" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#FFFFFF" />
                <stop offset="0.4" stopColor="#A39BA0" />
                <stop offset="0.6" stopColor="#F6F2F3" />
                <stop offset="1" stopColor="#6F676C" />
              </linearGradient>
              <linearGradient id="po-gel" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
                <stop offset="1" stopColor="#fff" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            <path d={shackle} fill="none" stroke={dark ? '#1A0508' : shade(p.digit, -0.2)} strokeWidth={TUBE + 14} />
            {/* Chrome tube: nested strokes from the dark edge to the lit core, all following the bend. */}
            {([[TUBE, '#5B5459'], [TUBE - 16, '#837B80'], [TUBE - 34, '#ABA3A8'], [TUBE - 54, '#CFC8CC'], [TUBE - 76, '#EFEAEC']] as const).map(([w, c]) => (
              <path key={w} d={shackle} fill="none" stroke={c} strokeWidth={w} />
            ))}
            <path d={`M${cx - LEG - 24} ${BODY.y - 40}V${legY}A${LEG + 24} ${LEG + 24} 0 0 1 ${cx + LEG * 0.6} ${legY - LEG * 0.9}`} fill="none" stroke="#fff" strokeWidth="13" strokeLinecap="round" />
            <path d={`M${cx + LEG - 26} ${BODY.y - 40 - lift * 0.9}V${legY}A${LEG - 26} ${LEG - 26} 0 0 0 ${cx} ${legY - LEG + 26}`} fill="none" stroke={shade(p.lock, 0.1)} strokeOpacity="0.55" strokeWidth="9" strokeLinecap="round" />
            {/* Sockets */}
            {[-1, 1].map((s) => (
              <rect key={s} x={cx + s * LEG - 84} y={BODY.y - 26} width="168" height="60" rx="22" fill="url(#po-bezel)" />
            ))}
          </svg>

          {/* Body */}
          <div style={{ position: 'absolute', left: BODY.x, top: BODY.y, width: BODY.w, height: BODY.h, scale: `${1 + slam * 0.022 * power} ${1 - slam * 0.03 * power - click * 0.006}`, transformOrigin: '50% 100%' }}>
            <div style={{ position: 'absolute', inset: 0, top: 40, borderRadius: 120, background: '#000', opacity: dark ? 0.55 : 0.3, filter: 'blur(50px)' }} />
            <svg width={BODY.w} height={BODY.h} style={{ position: 'absolute', inset: 0 }}>
              <rect width={BODY.w} height={BODY.h} rx="118" fill="url(#po-bezel)" />
              <rect x="14" y="14" width={BODY.w - 28} height={BODY.h - 28} rx="106" fill="url(#po-body)" />
              <rect x="44" y="28" width={BODY.w - 88} height="150" rx="75" fill="url(#po-gel)" />
              {[[74, BODY.h - 74], [BODY.w - 74, BODY.h - 74]].map(([x, y]) => (
                <g key={x}>
                  <circle cx={x} cy={y} r="20" fill="url(#po-bezel)" />
                  <path d={`M${x - 10} ${y + 6}L${x + 10} ${y - 6}`} stroke="#5B5459" strokeWidth="5" strokeLinecap="round" />
                </g>
              ))}
            </svg>

            {/* Headline on the enamel */}
            <div style={{ position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center', ...displayFace(p.font), fontSize: headSize, lineHeight: 1.03, letterSpacing: p.font === 'unbounded' ? '-0.045em' : '-0.02em', color: headInk, textShadow: luma(p.lock) > 165 ? undefined : `0 4px 0 ${hexA(shade(p.lock, -0.6), 0.5)}` }}>
              <div>{p.line1}</div>
              <div key={line2} style={{ opacity: showDone ? prog(frame, HIT, 14) : 1, translate: `0 ${showDone ? mix(26, 0, prog(frame, HIT, 22)) : 0}px` }}>{line2}</div>
            </div>

            {/* Number wheel */}
            <div style={{ position: 'absolute', left: WIN.x - 14, top: WIN.y - 14, width: WIN.w + 28, height: WIN.h + 28, borderRadius: 74, background: 'linear-gradient(135deg, #6F676C, #F6F2F3 40%, #A39BA0 60%, #FFFFFF)' }} />
            <div style={{ position: 'absolute', left: WIN.x, top: WIN.y, width: WIN.w, height: WIN.h, borderRadius: 62, overflow: 'hidden', background: p.wheel }}>
              {/* Knurled grip at both ends turns with the numbers. */}
              {[0, 1].map((side) => (
                <div key={side} style={{ position: 'absolute', [side ? 'right' : 'left']: 0, top: 0, bottom: 0, width: 74, background: shade(p.wheel, -0.2) }}>
                  {Array.from({ length: 26 }, (_, i) => {
                    const a = ((((i - pos * 6.5) % 26) + 26) % 26) / 26;
                    const th = (a - 0.5) * Math.PI;
                    return <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: WIN.h / 2 + (Math.sin(th) * WIN.h) / 2 - 5, height: 9 * Math.cos(th) + 1, background: shade(p.wheel, -0.55), opacity: 0.55 }} />;
                  })}
                </div>
              ))}
              {rows.map((r, i) => {
                const d = i - pos;
                if (Math.abs(d) > 1.35) return null;
                const th = d * 1.02;
                const word = i > steps;
                const fs = word ? fit(r, WIN.w - 190, 250, p.font) : 330;
                return (
                  <div key={i} style={{ position: 'absolute', left: 74, right: 74, top: 0, height: WIN.h, display: 'grid', placeItems: 'center', translate: `0 ${Math.sin(th) * WIN.h * 0.82}px`, scale: `1 ${Math.max(0.05, Math.cos(th))}`, ...displayFace(p.font), fontSize: fs, lineHeight: 1, letterSpacing: '-0.04em', color: word ? p.lock : p.digit }}>
                    <span style={{ translate: `0 ${-fs * 0.02}px`, scale: String(1 + (i === steps && !shuts && hit ? Math.sin(since / 15) * 0.02 : 0)) }}>{r}</span>
                  </div>
                );
              })}
              {/* Round shading and glass */}
              <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${hexA(shade(p.digit, -0.4), 0.78)} 0%, ${hexA(p.digit, 0.12)} 24%, transparent 42%, transparent 62%, ${hexA(p.digit, 0.16)} 80%, ${hexA(shade(p.digit, -0.4), 0.7)} 100%)` }} />
              <div style={{ position: 'absolute', left: 40, right: 40, top: 16, height: 62, borderRadius: 40, background: 'linear-gradient(180deg, rgba(255,255,255,0.55), rgba(255,255,255,0.03))' }} />
            </div>

            {/* A band of light crosses the enamel once a bar */}
            {frame > HIT + T.beats(4) && <div style={{ position: 'absolute', inset: 14, borderRadius: 106, background: `linear-gradient(112deg, transparent ${sheen - 14}%, rgba(255,255,255,0.34) ${sheen}%, transparent ${sheen + 14}%)` }} />}

            {/* Unit, then the brand once it is shut */}
            <div style={{ position: 'absolute', left: 110, right: 110, bottom: 42, height: 96, display: 'grid', placeItems: 'center' }}>
              <div style={{ gridArea: '1 / 1', ...displayFace(p.font, { weight: 700 }), fontSize: 76, lineHeight: 1, letterSpacing: '-0.03em', color: headInk, opacity: shuts ? 1 - prog(frame, HIT - 6, 10) : 1 }}>{value === 1 ? p.unitOne : p.unit}</div>
              <div style={{ gridArea: '1 / 1', opacity: shuts ? prog(frame, HIT + 14, 20) : 0, translate: `0 ${mix(24, 0, prog(frame, HIT + 14, 26))}px`, color: headInk, ...displayFace(p.font, { weight: 700 }), fontSize: 64, lineHeight: 1, letterSpacing: '-0.03em' }}>
                {p.logo ? <Img src={p.logo} style={{ height: 88, maxWidth: 560, objectFit: 'contain' }} /> : p.brand}
              </div>
            </div>
          </div>
        </AbsoluteFill>

        {/* Impact */}
        {hit && (
          <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
            {[0, 8].map((d, i) => {
              const u = prog(frame, HIT + d, 52);
              const g = u * (640 - i * 180);
              return <rect key={d} x={BODY.x - g} y={BODY.y - g} width={BODY.w + g * 2} height={BODY.h + g * 2} rx={118 + g} fill="none" stroke={i ? p.textColor : p.spark} strokeWidth={mix(i ? 8 : 24, 0.5, u)} opacity={(1 - u) * 0.9 * power} />;
            })}
          </svg>
        )}
        {shuts && <Streaks frame={frame} start={HIT} dur={46} direction="out" count={120} cx={cx} cy={BODY.y} width={W} height={H} seed={4} intensity={dark ? 1 : 0.35} color={p.spark} highlight={p.textColor} />}

        {/* Date from the start, action after the hit */}
        <WordsIn text={p.date} frame={frame} start={T.beat} stagger={4} style={{ position: 'absolute', left: 60, width: W - 120, top: 1556, justifyContent: 'center', fontWeight: 600, fontSize: Math.min(60, 940 / (p.date.length * 0.6)) }} />
        <div style={{ position: 'absolute', left: 0, width: W, top: 1664, display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              padding: '34px 62px', borderRadius: 999, fontWeight: 800, fontSize: Math.min(56, 820 / (p.cta.length * 0.62)), lineHeight: 1.1, whiteSpace: 'nowrap',
              color: dark ? p.background : '#FFFFFF', background: dark ? `linear-gradient(180deg, #FFFFFF 0%, ${p.wheel} 45%, ${shade(p.wheel, -0.15)} 100%)` : `linear-gradient(180deg, ${shade(p.lock, 0.3)}, ${p.lock} 50%, ${shade(p.lock, -0.2)})`,
              boxShadow: `inset 0 4px 0 rgba(255,255,255,0.75), 0 26px 60px ${hexA(p.lock, 0.45)}`,
              scale: String(prog(frame, HIT + T.beats(2), 26, ease.backOut) * (1 + 0.025 * Math.max(0, Math.sin(((frame - HIT) / (T.beat * 2)) * Math.PI)) * (frame > HIT + T.beats(3) ? 1 : 0))),
              opacity: clamp(prog(frame, HIT + T.beats(2), 8)),
            }}
          >
            {p.cta}
          </div>
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%, ${hexA('#ffffff', flash * 0.85)} 0%, ${hexA(p.spark, flash * 0.55)} 24%, transparent 62%)`, mixBlendMode: dark ? 'screen' : 'normal' }} />
      <FilmOverlay grain={dark ? 0.06 : 0.04} vignette={dark ? 0.32 : 0.05} frame={frame} />
    </AbsoluteFill>
  );
}
