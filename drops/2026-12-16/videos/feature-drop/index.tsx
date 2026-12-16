import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS, type FontKey } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Feature Drop',
  category: 'announcement',
  description:
    'Feature announcement for an AI animation product: a photophore trail lights up on the beat, then a flash reveals the new feature as a live preview (a character speaking in five languages) beside a magazine-style cover line, three feature lines and a CTA.',
  tags: ['announcement', 'feature', 'product update', 'saas', 'animation'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  label: text('Plate label').default('PL. 09 · New in Inkfish'),
  headline: text('Headline (*word* = italic accent)').default('Lip-sync in *40* languages.'),
  feature1: text('Feature 1').default('One voice, re-voiced in 40 languages'),
  feature2: text('Feature 2').default('Mouths re-animated to every word'),
  feature3: text('Feature 3').default('Free on every plan from 6 January'),
  cta: text('Call to action').default('Try it  →  inkfish.studio/lipsync'),
  languages: text('Languages (comma separated)').default('EN, ES, FR, DE, PT'),
  lines: text('Subtitle per language (| separated)').default("Hi! I'm Ottie.|¡Hola! Soy Ottie.|Salut, moi c'est Ottie.|Hallo! Ich bin Ottie.|Olá! Eu sou o Ottie."),
  screenshot: image('Screenshot (optional)').default(''),
  font: font('Headline font').default('dmserif'),
  background: color().default('#021B26'),
  surface: color('Panels').default('#06303F'),
  accent: color('Glow').default('#2EF2C4'),
  accent2: color('Current').default('#1B7FA6'),
  pop: color('Pop').default('#FF7A59'),
  textColor: color('Text').default('#E6FFFA'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'ink-gold': { background: '#0D0D0F', surface: '#1C1C20', accent: '#C9A45C', accent2: '#6E6A62', pop: '#E8D9B5', textColor: '#F3EDE2', font: 'bodoni', label: 'Studio notes · December' },
  'desert-dusk': { background: '#2B1B2E', surface: '#45293F', accent: '#FF8E5E', accent2: '#E5487A', pop: '#FFD27F', textColor: '#FFE9D6', headline: 'Your characters now *sing*.', feature1: 'Original songs, written to your script', feature2: 'Mouths and dance cycles on the beat', feature3: 'In beta for Studio plans today', cta: 'Join the beta  →  inkfish.studio/sing' },
  'lilac-haze': { background: '#1A1433', surface: '#2A2150', accent: '#B9A8FF', accent2: '#5E4AE3', pop: '#2EC4B6', textColor: '#F2EEFF', font: 'instrument', label: 'Changelog · v2.4' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

const IMPACT = T.bars(1); // 120: bar 2 downbeat
const FEAT = T.bars(2); // 240: feature lines, one per beat
const OUTRO = T.bars(3); // 360

/** The preview card: a character speaking, subtitles and a language rail, or the user's screenshot. */
function Preview({ p, frame, x, y, w }: { p: P; frame: number; x: number; y: number; w: number }) {
  const h = w * 0.5 + 250; // chrome + video frame + language rail + waveform
  const langs = p.languages.split(',').map((s) => s.trim()).filter(Boolean);
  const subs = p.lines.split('|');
  // the language switches every beat once the card is up
  const li = Math.max(0, Math.floor((frame - IMPACT - 20) / T.beat)) % Math.max(1, langs.length);
  const switchT = prog(frame, IMPACT + 20 + Math.floor((frame - IMPACT - 20) / T.beat) * T.beat, 10, ease.out);
  const talking = frame > IMPACT + 20;
  const mouth = talking ? 0.25 + 0.75 * Math.abs(Math.sin(frame / 4.2 + Math.sin(frame / 11) * 1.4)) : 0.2;
  const blinkOn = frame % 150 > 142;
  const enter = prog(frame, IMPACT + 2, 44, ease.out);
  const vh = w * 0.5; // video frame height inside the card
  const sub = subs[li] ?? subs[0] ?? '';
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 28,
        background: `linear-gradient(180deg, ${hexA(p.surface, 0.96)}, ${hexA(p.background, 0.96)})`,
        border: `1px solid ${hexA(p.textColor, 0.16)}`,
        boxShadow: `0 40px 120px rgba(0,0,0,0.5), 0 0 0 1px ${hexA(p.accent, 0.25)}, 0 0 80px ${hexA(p.accent, 0.18)}`,
        opacity: clamp(enter * 1.4),
        translate: `0 ${mix(160, 0, enter) + Math.sin(frame / 50) * 6}px`,
        rotate: `${mix(6, -1.5, enter)}deg`,
        scale: String(mix(0.9, 1, enter)),
        filter: enter < 1 ? `blur(${(1 - enter) * 14}px)` : undefined,
        overflow: 'hidden',
      }}
    >
      {/* window chrome */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '20px 26px', fontFamily: FONTS.mono, fontSize: 22, color: hexA(p.textColor, 0.7), letterSpacing: '0.08em' }}>
        <span style={{ width: 14, height: 14, borderRadius: 7, background: p.pop, boxShadow: `0 0 12px ${p.pop}`, opacity: frame % 60 < 40 ? 1 : 0.35 }} />
        <span>ottie_intro.ink</span>
        <span style={{ marginLeft: 'auto', color: p.accent }}>LIP-SYNC · {langs[li] ?? ''}</span>
      </div>
      {/* the video frame */}
      <div style={{ position: 'absolute', left: 26, right: 26, top: 66, height: vh, borderRadius: 16, overflow: 'hidden', background: `radial-gradient(ellipse at 50% 30%, ${hexA(p.accent2, 0.9)}, ${p.background} 80%)` }}>
        {p.screenshot ? (
          <Img src={p.screenshot} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <svg viewBox="0 0 400 210" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
            {/* sea floor + bubbles */}
            <ellipse cx="200" cy="230" rx="260" ry="60" fill={hexA(p.background, 0.7)} />
            {Array.from({ length: 10 }, (_, i) => {
              const yy = 210 - (((frame * (0.6 + rand(i) * 0.8) + rand(i * 3) * 210) % 230));
              return <circle key={i} cx={30 + rand(i * 7) * 340} cy={yy} r={1.5 + rand(i * 2) * 3} fill="none" stroke={hexA(p.textColor, 0.5)} strokeWidth="1" />;
            })}
            {/* Ottie, talking */}
            <g transform={`translate(200 ${82 + Math.sin(frame / 18) * 3}) scale(0.78)`}>
              {[-3, -1, 1, 3].map((k) => (
                <path key={k} d={`M${k * 12},40 q${k * 6},${30 + Math.sin(frame / 10 + k) * 6} ${k * 12 + Math.sin(frame / 12 + k) * 8},${50}`} stroke={p.accent} strokeWidth="13" fill="none" strokeLinecap="round" />
              ))}
              <ellipse cx="0" cy="0" rx="62" ry="58" fill={p.accent} />
              <ellipse cx="-18" cy="-26" rx="18" ry="10" fill="#ffffff" opacity="0.3" />
              {[-1, 1].map((s) => (
                <g key={s} transform={`translate(${s * 22} 4)`}>
                  <ellipse rx="13" ry={blinkOn ? 1.5 : 15} fill="#F2FFFC" />
                  {!blinkOn && <circle cx={s * -2} cy="2" r="7.5" fill="#04202A" />}
                </g>
              ))}
              <ellipse cx="0" cy="34" rx={9 + mouth * 3} ry={2 + mouth * 9} fill="#04202A" />
              <ellipse cx="0" cy={36 + mouth * 4} rx={5} ry={mouth * 3} fill={p.pop} />
              <ellipse cx="-40" cy="24" rx="9" ry="5" fill={p.pop} opacity="0.5" />
              <ellipse cx="40" cy="24" rx="9" ry="5" fill={p.pop} opacity="0.5" />
            </g>
          </svg>
        )}
        {/* subtitle */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 18,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <span
            style={{
              fontFamily: FONTS.bricolage,
              fontWeight: 600,
              fontSize: 34,
              color: '#F2FFFC',
              padding: '6px 18px',
              borderRadius: 10,
              background: 'rgba(2,16,22,0.72)',
              opacity: talking ? clamp(switchT * 1.5) : 0,
              translate: `0 ${(1 - switchT) * 10}px`,
            }}
          >
            {sub}
          </span>
        </div>
      </div>
      {/* language rail */}
      <div style={{ position: 'absolute', left: 26, right: 26, top: 66 + vh + 22, display: 'flex', gap: 12 }}>
        {langs.map((l, i) => {
          const on = i === li && talking;
          return (
            <span
              key={l + i}
              style={{
                fontFamily: FONTS.mono,
                fontSize: 24,
                letterSpacing: '0.1em',
                padding: '8px 16px',
                borderRadius: 999,
                color: on ? p.background : hexA(p.textColor, 0.75),
                background: on ? p.accent : hexA(p.textColor, 0.07),
                border: `1px solid ${on ? p.accent : hexA(p.textColor, 0.15)}`,
                boxShadow: on ? `0 0 24px ${hexA(p.accent, 0.6)}` : undefined,
              }}
            >
              {l}
            </span>
          );
        })}
      </div>
      {/* waveform track */}
      <div style={{ position: 'absolute', left: 26, right: 26, bottom: 24, height: 56, display: 'flex', alignItems: 'center', gap: 4 }}>
        {Array.from({ length: 64 }, (_, i) => {
          const amp = talking ? 0.2 + 0.8 * Math.abs(Math.sin(i * 0.7 + frame / 6) * Math.sin(i * 0.23 + frame / 17)) : 0.12;
          const played = i / 64 < ((frame - IMPACT) % T.bars(1)) / T.bars(1);
          return <span key={i} style={{ flex: 1, height: `${amp * 100}%`, borderRadius: 3, background: played ? p.accent : hexA(p.textColor, 0.22) }} />;
        })}
      </div>
    </div>
  );
}

function CoverLine({ text: t, p }: { text: string; p: P }) {
  return (
    <>
      {t.split('*').map((s, i) =>
        i % 2 ? (
          <span key={i} style={{ ...displayFace(p.font as FontKey, { italic: true }), color: p.accent, textShadow: `0 0 40px ${hexA(p.accent, 0.5)}` }}>
            {s}
          </span>
        ) : (
          <span key={i}>{s}</span>
        ),
      )}
    </>
  );
}

export default function FeatureDrop(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const end = video.durationInFrames;
  const dark = isDark(p.background);

  const build = prog(frame, 0, IMPACT, ease.inSoft);
  const flash = keys(frame, [IMPACT - 2, IMPACT + 2, IMPACT + 28], [0, 1, 0], [ease.out, ease.outSoft]);
  const shock = prog(frame, IMPACT, 60, ease.out);
  const push = mix(1, 1.045, prog(frame, IMPACT, end - IMPACT, ease.inOutSoft));
  const shake = frame >= IMPACT && frame < IMPACT + 14 ? Math.sin(frame * 2.3) * (1 - (frame - IMPACT) / 14) * 7 : 0;
  const outro = prog(frame, end - 30, 30, ease.in);

  // Bar 1: the trail of beads across the frame lights up one big bead per beat.
  const trailY = H * 0.5;
  const beads = 25;
  const trailFade = 1 - prog(frame, IMPACT - 6, 20, ease.in);

  const L = 150; // left margin
  const headSize = p.headline.length > 30 ? 104 : 124;
  const headTop = 330;
  const headStyle = {
    position: 'absolute' as const,
    left: L,
    top: headTop,
    width: 860,
    ...displayFace(p.font as FontKey, { italic: false }),
    fontSize: headSize,
    lineHeight: 1.0,
    letterSpacing: '-0.03em',
    color: p.textColor,
  };
  const features = [p.feature1, p.feature2, p.feature3].filter(Boolean);
  const featTop = headTop + headSize * 2.25;

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: 0.05, size: 44, y: -frame * 0.15, color: dark ? '230,255,250' : '20,20,40' }}
        lift={hexA(p.accent, 0.04)}
        glows={[
          { x: W * 0.72, y: H * 0.5, size: mix(600, 1500, build), color: hexA(p.accent, 0.28), opacity: keys(frame, [0, IMPACT, IMPACT + 40, end], [0.3, 1, 0.65, 0.55]) },
          { x: W * 0.12, y: H * 1.05, size: 1500, color: hexA(p.accent2, 0.5), opacity: 0.6 + 0.25 * Math.sin(frame / 45) },
          { x: W * 0.95, y: -H * 0.1, size: 1100, color: hexA(p.accent2, 0.3), opacity: prog(frame, IMPACT, 60) * 0.8 },
        ]}
        grain={0}
        vignette={0.5}
      />

      {/* light shafts from the surface, swaying */}
      {[0.2, 0.46, 0.78].map((x, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: W * x,
            top: -200,
            width: 170,
            height: H + 400,
            rotate: `${14 - i * 5 + Math.sin(frame / 70 + i) * 2}deg`,
            transformOrigin: 'top center',
            background: `linear-gradient(180deg, ${hexA(p.textColor, 0.06)}, transparent 75%)`,
            filter: 'blur(24px)',
          }}
        />
      ))}

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px ${shake * 0.6}px`, opacity: 1 - outro }}>
        <Dust frame={frame} width={W} height={H} count={60} color={p.accent} seed={9} speed={0.7} opacity={0.4} maxSize={5} />

        {/* Bar 1: label types on, photophore trail lights beat by beat */}
        <div
          style={{
            position: 'absolute',
            left: L,
            top: 200,
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            fontFamily: FONTS.mono,
            fontSize: 30,
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            color: p.accent,
            opacity: prog(frame, 8, 20),
            translate: `${mix(-20, 0, prog(frame, 8, 30))}px 0`,
          }}
        >
          <span style={{ width: 16, height: 16, borderRadius: 8, background: p.pop, boxShadow: `0 0 18px ${p.pop}` }} />
          {p.label.slice(0, Math.max(0, Math.floor((frame - 8) / 2)))}
        </div>
        <div style={{ position: 'absolute', left: L, top: 258, height: 2, width: 860, background: hexA(p.textColor, 0.25), scale: `${prog(frame, 14, 50, ease.inOutSoft)} 1`, transformOrigin: 'left' }} />

        <svg style={{ position: 'absolute', inset: 0, opacity: trailFade, filter: `drop-shadow(0 0 10px ${p.accent})` }} width={W} height={H}>
          {Array.from({ length: beads }, (_, i) => {
            const bx = L + (i / (beads - 1)) * (W - L * 2);
            const by = trailY + Math.sin(i * 0.5 + frame / 30) * 30;
            const big = i % 6 === 0;
            const litAt = (i / (beads - 1)) * T.beats(4);
            const on = prog(frame, litAt, 14, ease.out);
            const beatHit = big ? keys(frame, [litAt, litAt + 3, litAt + 24], [0, 1, 0]) : 0;
            return (
              <g key={i}>
                {big && <circle cx={bx} cy={by} r={18 + beatHit * 40} fill="none" stroke={p.accent} strokeWidth={2} opacity={beatHit * 0.7} />}
                <circle cx={bx} cy={by} r={(big ? 12 : 5) * mix(0.3, 1, on) * (1 + beatHit * 0.4)} fill={p.accent} opacity={mix(0.15, big ? 1 : 0.6, on)} />
              </g>
            );
          })}
        </svg>
        <Streaks frame={frame} start={IMPACT - T.beats(2)} dur={T.beats(2)} direction="in" count={120} width={W} height={H} cx={W * 0.72} cy={H * 0.5} seed={4} intensity={0.8} color={p.accent} highlight="#ffffff" />

        {/* Bar 2 downbeat: shockwave + the preview card */}
        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          <circle cx={W * 0.72} cy={H * 0.5} r={300 + shock * 900} fill="none" stroke={p.accent} strokeWidth={mix(8, 1, shock)} opacity={frame >= IMPACT ? (1 - shock) * 0.7 : 0} />
        </svg>
        <Streaks frame={frame} start={IMPACT} dur={46} direction="out" count={160} width={W} height={H} cx={W * 0.72} cy={H * 0.5} seed={12} intensity={1} color={p.accent} highlight="#ffffff" />
        {frame >= IMPACT && <Preview p={p} frame={frame} x={1050} y={150} w={760} />}

        {/* cover line */}
        {frame >= IMPACT && (
          <>
            <SweepReveal frame={frame} start={IMPACT + 6} dur={36} style={headStyle}>
              <CoverLine text={p.headline} p={p} />
            </SweepReveal>
            <Glint frame={frame} start={OUTRO} dur={44} style={headStyle}>
              {p.headline.replace(/\*/g, '')}
            </Glint>
          </>
        )}

        {/* Bar 3: features land one per beat */}
        {features.map((f, i) => {
          const at = FEAT + i * T.beat;
          const dot = prog(frame, at, 16, ease.backOut);
          return (
            <div key={i} style={{ position: 'absolute', left: L, top: featTop + i * 74, display: 'flex', alignItems: 'center', gap: 22 }}>
              <span style={{ width: 16, height: 16, borderRadius: 8, background: p.accent, boxShadow: `0 0 18px ${p.accent}`, scale: String(dot) }} />
              <WordsIn text={f} frame={frame} start={at + 2} stagger={3} style={{ fontFamily: FONTS.bricolage, fontSize: 44, fontWeight: 500, opacity: 0.9, maxWidth: 800 }} />
            </div>
          );
        })}

        {/* Bar 4: CTA on beat 2 */}
        <div style={{ position: 'absolute', left: L, top: featTop + features.length * 74 + 40 }}>
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 32,
              padding: '20px 36px',
              borderRadius: 999,
              whiteSpace: 'pre',
              color: dark ? p.background : '#ffffff',
              background: `linear-gradient(180deg, ${p.accent}, ${hexA(p.accent, 0.85)})`,
              boxShadow: `0 0 0 1px ${hexA('#ffffff', 0.25)} inset, 0 18px 50px ${hexA(p.accent, 0.4)}`,
              scale: String(prog(frame, OUTRO + T.beat, 24, ease.backOut)),
              opacity: clamp(prog(frame, OUTRO + T.beat, 10)),
              transformOrigin: 'left center',
            }}
          >
            {p.cta}
          </div>
        </div>
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 72% 50%, ${hexA('#ffffff', flash)} 0%, ${hexA(p.accent, flash * 0.6)} 22%, transparent 60%)`,
          mixBlendMode: 'screen',
        }}
      />
      <FilmOverlay grain={0.06} vignette={0.45} frame={frame} />
    </AbsoluteFill>
  );
}
