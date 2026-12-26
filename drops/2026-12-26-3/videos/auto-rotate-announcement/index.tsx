import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, FilmOverlay, Glint, Streaks, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, shade, tempo } from '@/kit';
import { Cap } from './cap';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Auto-Rotate Announcement',
  category: 'announcement',
  description: 'Security feature announcement: a secret leaks out of a config file as bubbles, a giant bottle cap slams it shut and stops the clock, then your feature name, three steps and a date.',
  tags: ['announcement', 'security', 'feature', 'api keys', 'saas', 'product update'],
};

// 60 fps, 120 BPM: 1 beat = 30 frames, 1 bar = 120 frames.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(6) };

export const schema = z.object({
  file: text('File name').default('config/prod.env'),
  secretName: text('Secret name').default('PAYMENTS_KEY'),
  secret: text('Secret (use a fake one)').default('key_live_9fA27xQe4'),
  warning: text('Warning label').default('Pushed to a public repo'),
  seconds: num(5, 90, 1, 'Seconds on the clock').default(41),
  eyebrow: text().default('New in Crimp'),
  title: text('Feature name').default('Auto-Rotate'),
  sentence: textarea().default('A leaked key is dead in 41 seconds, and its replacement is already live.'),
  step1: text('Step 1').default('Find'),
  step2: text('Step 2').default('Revoke'),
  step3: text('Step 3').default('Reissue'),
  cta: text('Date and link').default('Live 26 January · crimp.example'),
  font: font('Title font').default('unbounded'),
  background: color().default('#2A0A10'),
  surface: color('Panel').default('#3F1019'),
  accent: color('Cap').default('#E3173E'),
  leak: color('Leak').default('#F7B32B'),
  textColor: color('Text').default('#FFE8E0'),
  logo: image('Logo on the cap (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'storm-teal': { background: '#0D1B1E', surface: '#16302F', accent: '#3FA7A0', leak: '#D4FF3A', textColor: '#EAF4EF' },
  'passkey-launch': {
    file: 'signup.form', secretName: 'password', secret: 'Summer2019!again', warning: 'Seen in 4 breaches', seconds: 12, title: 'Passkeys', sentence: 'Sign in with your face or your finger. There is no password left to steal.',
    step1: 'Tap', step2: 'Look', step3: 'Done', cta: 'Rolling out 2 February', background: '#1B0B2E', surface: '#331556', accent: '#FF2E88', leak: '#FFD600', textColor: '#FBEFFF',
  },
  'paper-red': { background: '#F5EBDD', surface: '#FFFFFF', accent: '#E3000F', leak: '#F29A1F', textColor: '#2A0A10', font: 'archivo' },
  'ink-gold': { background: '#0D0D0F', surface: '#1C1C20', accent: '#B98A3A', leak: '#FF5A36', textColor: '#F3EDE2', font: 'dmserif' },
};

type P = z.infer<typeof schema>;

const LEAK = T.bars(1);
const HIT = T.bars(2);
const ROLL = HIT + T.beats(2);
const TITLE = T.bars(3);
const STEPS = TITLE + T.beats(2);
const CTA = STEPS + T.beats(4);
const EXIT = T.bars(6) - 50;

const PANEL = { x: 150, y: 560, w: 1620, h: 210 };
const ADV = 0.612; // Space Mono advance width, em
const luma = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

function Bubble({ x, y, r, c, ch, o = 1 }: { x: number; y: number; r: number; c: string; ch?: string; o?: number }) {
  return (
    <div
      style={{
        position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', opacity: o,
        background: `radial-gradient(circle at 34% 28%, ${shade(c, 0.85)} 0%, ${shade(c, 0.2)} 24%, ${c} 58%, ${shade(c, -0.35)} 100%)`,
        boxShadow: `0 0 ${r * 0.9}px ${hexA(c, 0.35)}`,
        display: 'grid', placeItems: 'center', fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: r * 1.15, lineHeight: 1, color: shade(c, -0.78),
      }}
    >
      {ch}
    </div>
  );
}

/** Enamel-sign sunburst behind the cap. */
function Rays({ cx, cy, frame, c, o }: { cx: number; cy: number; frame: number; c: string; o: number }) {
  const n = 26;
  const d = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + frame * 0.0016;
    const h = Math.PI / n / 1.1;
    return `M${cx} ${cy}L${cx + Math.cos(a - h / 2) * 2200} ${cy + Math.sin(a - h / 2) * 2200}L${cx + Math.cos(a + h / 2) * 2200} ${cy + Math.sin(a + h / 2) * 2200}Z`;
  }).join('');
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: o }}>
      <defs>
        <radialGradient id="ar-fade" gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r="1250">
          <stop offset="0.2" stopColor={c} stopOpacity="1" />
          <stop offset="1" stopColor={c} stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d={d} fill="url(#ar-fade)" />
    </svg>
  );
}

export default function AutoRotateAnnouncement(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const cx = W / 2;
  const cy = H / 2;
  const dark = luma(p.background) < 130;
  const warnInk = luma(p.leak) > 120 ? '#2A0A10' : '#FFFFFF';

  // ── The leak ──
  const chars = p.secretName.length + 1 + p.secret.length;
  const size = Math.min(76, (PANEL.w - 130) / (chars * ADV));
  const cw = size * ADV;
  const x0 = PANEL.x + 65;
  const lineY = PANEL.y + 138;
  // The file starts centred, then sinks to make room for the leak.
  const lift = mix(-125, 0, prog(frame, LEAK - 24, 34, ease.inOut)) + mix(60, 0, prog(frame, 0, 26));
  const typedN = Math.floor(clamp((frame - 6) / 72) * chars);
  const exposed = prog(frame, T.beats(3), 14, ease.backOut);
  const suck = prog(frame, HIT - 16, 16, ease.in);
  const pull = (x: number, y: number) => [mix(x, cx, suck), mix(y, cy, suck)] as const;
  const secretX = (i: number) => x0 + (p.secretName.length + 1 + i + 0.5) * cw;

  const loose = [...p.secret].map((ch, i) => {
    const start = LEAK - 8 + rand(i * 3.7 + 2) * 62;
    const t = clamp((frame - start) / 110);
    const wob = Math.sin(frame / 11 + i * 2.1) * 16 * clamp(t * 4);
    // Letters fan out over the frame in three staggered rows, so each stays readable.
    const slot = 230 + ((i + 0.5) / p.secret.length) * 1460;
    const x = mix(secretX(i), slot, ease.outSoft(t)) + wob;
    const y = lineY - ease.outSoft(t) * (235 + ((i * 2) % 3) * 135 + rand(i * 5.3) * 60);
    return { ch, start, t, x, y, r: mix(cw * 0.5, 38 + rand(i * 2.9) * 20, ease.out(clamp(t * 3))) };
  });
  const fizz = Array.from({ length: 90 }, (_, i) => {
    const start = LEAK + 6 + rand(i * 1.7 + 9) * 86;
    const t = clamp((frame - start) / 100);
    const x = secretX(rand(i * 4.3) * p.secret.length) + (rand(i * 6.1) - 0.5) * 520 * t + Math.sin(frame / 9 + i) * 9;
    const y = lineY - 30 - ease.outSoft(t) * (130 + rand(i * 8.9) * 560);
    return { start, t, x, y, r: (5 + rand(i * 7.7) ** 2 * 26) * clamp(t * 6) };
  });
  const clock = Math.min(p.seconds, Math.round(p.seconds * ease.inSoft(clamp((frame - LEAK) / (HIT - LEAK - 18)))));
  const mmss = `00:${String(clock).padStart(2, '0')}`;
  const mm = p.seconds >= 60 && clock >= 60 ? `01:${String(clock - 60).padStart(2, '0')}` : mmss;

  // ── The cap ──
  const drop = prog(frame, HIT - 15, 15, ease.in);
  const since = Math.max(0, frame - HIT);
  const ring = frame >= HIT ? Math.exp(-since / 9) * Math.cos(since / 3.2) : 0;
  const roll = prog(frame, ROLL, 56, ease.inOut);
  const exit = prog(frame, EXIT, 44, ease.inSoft);
  const R = 340;
  const capX = mix(mix(cx, 480, roll), W + R * 1.6, exit);
  // One full turn on the way over, so the mark lands upright.
  const spin = -360 * roll + (exit > 0 ? ((capX - 480) / R) * (180 / Math.PI) : 0) + Math.sin(frame / 50) * 2.5 * roll * (1 - exit);
  const flip = prog(frame, ROLL + 8, 44, ease.inOut); // the face turns over from the time to the mark
  const faceScale = Math.abs(Math.cos(flip * Math.PI));
  const capScale = mix(5, 1, drop) * (1 + ring * 0.07) * mix(1, 0.98, roll);
  const quake = since > 0 ? Math.exp(-since / 10) : 0;
  const build = prog(frame, LEAK, HIT - LEAK - 16, ease.inSoft);
  const amp = quake * 26 + build * 5 * (frame < HIT ? 1 : 0);
  const shake = `${(rand(frame * 1.3) - 0.5) * amp}px ${(rand(frame * 2.9) - 0.5) * amp}px`;
  const flash = keys(frame, [HIT - 1, HIT + 2, HIT + 26], [0, 1, 0], [ease.out, ease.outSoft]);

  // ── The announcement ──
  const tx = 900;
  const glyphW = p.font === 'unbounded' ? 0.8 : p.font === 'dmserif' ? 0.5 : 0.68;
  const titleSize = Math.min(150, (W - tx - 90) / (Math.max(5, p.title.length) * glyphW));
  const titleStyle = { position: 'absolute' as const, left: tx - titleSize * 0.04, top: 330, width: W - tx - 40, ...displayFace(p.font), fontSize: titleSize, lineHeight: 1.12, letterSpacing: p.font === 'unbounded' ? '-0.045em' : '-0.02em', whiteSpace: 'nowrap' as const };
  const wipe = exit > 0 ? `inset(0 0 0 ${Math.max(0, capX)}px)` : undefined; // the cap rolls the copy away

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.sora }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.06 : 0.12, size: 44, y: -frame * 0.3, color: dark ? '255,232,224' : '42,10,16' }}
        lift={dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.5)'}
        glows={
          dark
            ? [
                { x: mix(cx + 200, capX, prog(frame, HIT, 10)), y: cy, size: 1700, color: hexA(frame < HIT ? p.leak : p.accent, 0.4), opacity: frame < HIT ? 0.15 + build * 0.7 : 0.8 + 0.15 * Math.sin(frame / 34) },
                { x: 200, y: 1000, size: 1200, color: hexA(p.accent, 0.35), opacity: 0.5 + 0.2 * Math.sin(frame / 40) },
              ]
            : []
        }
        grain={0}
        vignette={dark ? 0.5 : 0.08}
      />
      {frame >= HIT && <Rays cx={capX} cy={cy} frame={frame} c={p.accent} o={(dark ? 0.24 : 0.16) * prog(frame, HIT, 20) * (1 - exit * 0.6)} />}

      <AbsoluteFill style={{ translate: shake, scale: String(frame < HIT ? mix(1, 1.05, prog(frame, 0, HIT, ease.inOutSoft)) : 1) }}>
        {frame < HIT + 2 && (
          <>
            {/* Config file */}
            <div
              style={{
                position: 'absolute', left: PANEL.x, top: PANEL.y, width: PANEL.w, height: PANEL.h, borderRadius: 34, overflow: 'hidden',
                background: `linear-gradient(180deg, ${shade(p.surface, dark ? 0.12 : 0)} 0%, ${p.surface} 40%, ${shade(p.surface, dark ? -0.2 : -0.04)} 100%)`,
                boxShadow: `inset 0 2px 0 ${hexA('#ffffff', dark ? 0.25 : 0.9)}, 0 50px 90px rgba(0,0,0,${dark ? 0.45 : 0.16})`,
                opacity: prog(frame, 0, 16) * (1 - suck), translate: `0 ${lift}px`, scale: String(mix(1, 0.3, suck)), transformOrigin: `${cx - PANEL.x}px ${cy - PANEL.y}px`,
              }}
            >
              <div style={{ position: 'absolute', left: 65, top: 28, fontFamily: FONTS.spacemono, fontSize: 34, opacity: 0.7 }}>{p.file}</div>
              <div style={{ position: 'absolute', left: 65, top: 138 - size * 0.62, fontFamily: FONTS.spacemono, fontSize: size, lineHeight: 1.24, whiteSpace: 'pre' }}>
                {`${p.secretName}=`.slice(0, typedN)}
                {frame < T.beats(3) && <span style={{ position: 'absolute', left: typedN * cw + 4, top: size * 0.12, width: cw * 0.7, height: size, background: p.textColor, opacity: frame % 24 < 15 ? 0.9 : 0 }} />}
              </div>
              {/* Sockets the letters have left */}
              {loose.map((b, i) => (
                <div key={i} style={{ position: 'absolute', left: secretX(i) - PANEL.x - cw * 0.36, top: 138 + size * 0.38, width: cw * 0.72, height: 7, borderRadius: 4, background: p.leak, opacity: clamp((frame - b.start) / 8) * 0.8 }} />
              ))}
            </div>
            {/* Warning tag drops in when the key is spotted */}
            <div style={{ position: 'absolute', right: W - PANEL.x - PANEL.w + 40, top: PANEL.y - 36 + lift, padding: '14px 30px', borderRadius: 999, background: p.leak, color: warnInk, fontWeight: 800, fontSize: 40, scale: String(exposed * (1 - suck)), rotate: `${mix(-8, -2, exposed)}deg`, boxShadow: '0 14px 30px rgba(0,0,0,0.3)' }}>{p.warning}</div>
            {fizz.map((b, i) => {
              if (b.t <= 0) return null;
              const [x, y] = pull(b.x, b.y);
              return <Bubble key={i} x={x} y={y} r={b.r * mix(1, 0.5, suck)} c={p.leak} o={0.9} />;
            })}
            {loose.map((b, i) => {
              if (p.secretName.length + 1 + i >= typedN) return null;
              const [x, y] = pull(b.x, b.y);
              if (b.t <= 0) {
                const hot = prog(frame, T.beats(3) + i, 10);
                return (
                  <span key={i} style={{ position: 'absolute', left: b.x - cw / 2, top: lineY - size * 0.62 + lift, width: cw, textAlign: 'center', fontFamily: FONTS.spacemono, fontWeight: hot > 0.5 ? 700 : 400, fontSize: size, lineHeight: 1.24, color: hot > 0 ? p.leak : p.textColor, translate: `${hot * (rand(frame * 0.7 + i) - 0.5) * 5}px ${hot * (rand(frame * 0.9 + i * 3) - 0.5) * 6}px` }}>
                    {b.ch}
                  </span>
                );
              }
              return <Bubble key={i} x={x} y={y} r={b.r * mix(1, 0.5, suck)} c={p.leak} ch={b.ch} />;
            })}
            {/* The clock is running */}
            <div style={{ position: 'absolute', left: 0, width: W, top: 832, textAlign: 'center', ...displayFace(p.font), fontSize: 130, lineHeight: 1, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums', opacity: prog(frame, LEAK, 14) * (1 - suck), scale: String(mix(0.86, 1, prog(frame, LEAK, 20, ease.backOut)) + build * 0.12) }}>{mm}</div>
          </>
        )}

        {/* Impact */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          {[0, 7].map((d, i) => {
            const u = prog(frame, HIT + d, 54);
            return frame >= HIT + d ? <circle key={d} cx={cx} cy={cy} r={R + u * (1050 - i * 260)} fill="none" stroke={i ? p.textColor : p.leak} strokeWidth={mix(i ? 8 : 26, 0.5, u)} opacity={(1 - u) * 0.85} /> : null;
          })}
        </svg>
        <Streaks frame={frame} start={HIT} dur={50} direction="out" count={170} width={W} height={H} seed={8} intensity={dark ? 1.1 : 0.4} color={p.leak} highlight={p.textColor} />
        {/* A few bubbles squirt out from under the rim, then it is quiet */}
        {frame >= HIT &&
          Array.from({ length: 34 }, (_, i) => {
            const a = rand(i * 3.1) * Math.PI * 2;
            const u = clamp(since / (34 + rand(i) * 40));
            const d = R * 0.9 + ease.out(u) * (160 + rand(i * 5.9) * 620);
            return u < 1 ? <Bubble key={i} x={cx + Math.cos(a) * d} y={cy + Math.sin(a) * d + u * u * 120} r={(8 + rand(i * 7) * 24) * (1 - u * u)} c={p.leak} /> : null;
          })}

        {/* Copy */}
        {frame >= TITLE - 8 && (
          <AbsoluteFill style={{ clipPath: wipe }}>
            <div style={{ position: 'absolute', left: tx, top: 262, fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 44, color: dark ? p.leak : p.accent, opacity: prog(frame, TITLE - 4, 20), translate: `${mix(-30, 0, prog(frame, TITLE - 4, 26))}px 0` }}>{p.eyebrow}</div>
            <SweepReveal frame={frame} start={TITLE} dur={34} style={titleStyle}>
              {p.title}
            </SweepReveal>
            <Glint frame={frame} start={CTA + T.beats(1)} dur={46} style={titleStyle}>
              {p.title}
            </Glint>
            <WordsIn text={p.sentence} frame={frame} start={TITLE + 20} stagger={3} style={{ position: 'absolute', left: tx, top: 340 + titleSize * 1.2, width: 900, fontSize: 48, lineHeight: 1.36, rowGap: 0 }} />
            <div style={{ position: 'absolute', left: tx, top: 672, display: 'flex', alignItems: 'center' }}>
              {[p.step1, p.step2, p.step3].filter(Boolean).map((s, i) => {
                const at = STEPS + T.beats(i);
                const u = prog(frame, at, 22, ease.backOut);
                // Each step lights in turn, again and again, so the hold stays alive.
                const lit = clamp(1 - Math.abs(((frame - CTA) / T.beat) % 6 - i * 2 - 1)) * (frame > CTA ? 1 : 0);
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
                    {i > 0 && <div style={{ width: 44, height: 6, background: hexA(p.textColor, 0.45), scale: `${prog(frame, at - 6, 14)} 1`, transformOrigin: '0 50%' }} />}
                    <div style={{ scale: String(u), opacity: clamp(u * 3), padding: '16px 34px', borderRadius: 999, fontWeight: 600, fontSize: 44, lineHeight: 1.15, whiteSpace: 'nowrap', color: p.textColor, background: hexA(p.accent, 0.16 + lit * 0.6), boxShadow: `inset 0 0 0 3px ${p.accent}` }}>{s}</div>
                  </div>
                );
              })}
            </div>
            <div
              style={{
                position: 'absolute', left: tx, top: 798, padding: '22px 44px', borderRadius: 999, fontWeight: 800, fontSize: 44, lineHeight: 1.1, whiteSpace: 'nowrap',
                color: dark ? p.background : '#FFFFFF', background: dark ? `linear-gradient(180deg, #FFFFFF 0%, ${p.textColor} 45%, ${shade(p.textColor, -0.14)} 100%)` : `linear-gradient(180deg, ${shade(p.accent, 0.3)}, ${p.accent} 50%, ${shade(p.accent, -0.2)})`,
                boxShadow: `inset 0 3px 0 rgba(255,255,255,0.7), 0 22px 50px ${hexA(p.accent, 0.4)}`,
                scale: String(prog(frame, CTA, 26, ease.backOut)), opacity: clamp(prog(frame, CTA, 8)), transformOrigin: '20% 50%',
              }}
            >
              {p.cta}
            </div>
          </AbsoluteFill>
        )}

        {/* The cap itself */}
        {frame >= HIT - 15 && (
          <>
            <div style={{ position: 'absolute', left: capX - R, top: cy - R + mix(170, 34, drop), width: R * 2, height: R * 2, borderRadius: '50%', background: '#000', opacity: mix(0, dark ? 0.5 : 0.28, drop), filter: 'blur(34px)', scale: String(mix(1.6, 1, drop)) }} />
            <svg width={R * 2.1} height={R * 2.1} viewBox="-357 -357 714 714" style={{ position: 'absolute', left: capX - R * 1.05, top: cy - R * 1.05, scale: String(capScale), opacity: clamp(drop * 6), overflow: 'visible' }}>
              <defs>
                <path id="ar-circle" d="M0 218A218 218 0 1 1 0.01 218" />
                <clipPath id="ar-face">
                  <circle r="168" />
                </clipPath>
              </defs>
              <Cap r={R} color={p.accent} face={dark ? p.textColor : '#FFF9EF'} spin={spin} id="ar-cap">
                <g transform={`rotate(${spin + frame * 0.12})`}>
                  <text fontFamily={FONTS.spacemono} fontWeight="700" fontSize="44" fill="#FFFFFF" letterSpacing="6">
                    <textPath href="#ar-circle">{'SEALED ★ SEALED ★ SEALED ★ SEALED ★'}</textPath>
                  </text>
                </g>
                <g transform={`rotate(${spin}) scale(${Math.max(0.02, faceScale)} 1)`}>
                  {flip < 0.5 ? (
                    <text textAnchor="middle" y="38" style={displayFace(p.font)} fontSize="108" letterSpacing="-5" fill={shade(p.accent, -0.65)}>
                      {`${p.seconds}s`}
                    </text>
                  ) : p.logo ? (
                    <foreignObject x="-120" y="-120" width="240" height="240">
                      <Img src={p.logo} style={{ width: 240, height: 240, objectFit: 'contain' }} />
                    </foreignObject>
                  ) : (
                    <path d="M-27 2A52 52 0 1 1 27 2L50 104H-50Z" fill={shade(p.accent, -0.65)} transform="translate(0 -6)" />
                  )}
                </g>
              </Cap>
            </svg>
          </>
        )}
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, ${hexA('#ffffff', flash * 0.9)} 0%, ${hexA(p.leak, flash * 0.6)} 26%, transparent 66%)`, mixBlendMode: dark ? 'screen' : 'normal' }} />
      <FilmOverlay grain={dark ? 0.06 : 0.04} vignette={dark ? 0.35 : 0.05} frame={frame} />
    </AbsoluteFill>
  );
}
