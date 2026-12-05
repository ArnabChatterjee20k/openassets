import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Beta Thank-You',
  category: 'thank-you',
  description:
    'Vertical thank-you for beta testers: a key slides into a padlock, turns on the beat and the lock bursts open in key-glyph confetti; THANK YOU slams in with the tester\'s name, a personal note, a stat chip and a signature. Optional avatar in a HUD hex frame.',
  tags: ['thank you', 'beta', 'customers', 'story', 'gratitude', 'community'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('Deadbolt beta · closed'),
  line1: text('Headline line 1').default('Thank'),
  line2: text('Headline line 2 (accent)').default('You'),
  name: text('Recipient name').default('Mara Okafor'),
  message: textarea().default('You filed 37 bug reports before anyone else saw the app. Deadbolt 1.0 ships tomorrow because of you.'),
  stat: text('Stat chip').default('4,812 vaults sealed in beta'),
  signature: text().default('Ines & the Deadbolt crew'),
  footer: text('Footer').default('your lifetime licence is in your inbox'),
  avatar: image('Avatar (optional)').default(''),
  font: font('Display font').default('chakra'),
  background: color().default('#0B0B0B'),
  textColor: color('Text').default('#F0FFE0'),
  accent: color().default('#C6FF00'),
  accent2: color('Second colour').default('#FF00E5'),
  pop: color('HUD cyan').default('#00F0FF'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  ultraviolet: { background: '#12001F', textColor: '#FBEFFF', accent: '#B026FF', accent2: '#FF2E88', pop: '#FFD600' },
  blueprint: { background: '#0F3B8C', textColor: '#EAF2FF', accent: '#FFFFFF', accent2: '#FFDD00', pop: '#7FB2FF', font: 'unbounded' },
  team: { eyebrow: 'Deadbolt 1.0 · shipped', line1: 'Thanks,', line2: 'Team', name: 'Everyone who shipped 1.0', message: '14 months, 2,301 commits and zero leaked secrets. Take Friday off. Seriously.', stat: '0 plaintext secrets, ever', signature: 'Jonas, CEO', footer: 'drinks at halle 4 · 19:00' },
};

type P = z.infer<typeof schema>;

const TURN = T.beats(2);
const OPEN = T.beats(3);
const HEAD = T.bars(1);
const NOTE = T.bars(2);
const SIGN = T.bars(3);

/** Confetti of tiny HUD glyphs with drag: arcs high, hangs, drifts down. */
function Confetti({ frame, start, cx, cy, p, count = 70, seed = 1 }: { frame: number; start: number; cx: number; cy: number; p: P; count?: number; seed?: number }) {
  const t = (frame - start) / FPS;
  if (t < 0) return null;
  const glyphs = ['✦', '*', '●', '▲', '◆', '+'];
  const cols = [p.accent, p.accent2, p.pop, p.textColor];
  const k = 2.2; // drag
  const g = 900; // gravity px/s²
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const r = (n: number) => rand(i * 7.31 + seed * 13 + n);
        const a = -Math.PI / 2 + (r(1) - 0.5) * 2.2;
        const v = 1000 + r(2) * 1100;
        const vx = Math.cos(a) * v;
        const vy = Math.sin(a) * v;
        const e = (1 - Math.exp(-k * t)) / k;
        const x = cx + vx * e + Math.sin(t * 3 + r(3) * 6) * 30 * t;
        const y = cy + (vy + g / k) * e - (g / k) * t;
        const o = clamp(1 - (t - 2.2) / 1.2);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              fontFamily: FONTS.sora,
              fontWeight: 800,
              fontSize: 24 + r(4) * 34,
              color: cols[i % cols.length],
              rotate: `${(r(5) - 0.5) * 720 * t}deg`,
              opacity: o,
              textShadow: `0 0 12px ${cols[i % cols.length]}`,
            }}
          >
            {glyphs[i % glyphs.length]}
          </div>
        );
      })}
    </>
  );
}

/** Padlock outline + key; `open` lifts the shackle, `turn` rotates the key. */
function Lock({ p, open, slide, turn, glow }: { p: P; open: number; slide: number; turn: number; glow: number }) {
  return (
    <svg width={460} height={520} viewBox="-230 -300 460 520" style={{ overflow: 'visible' }}>
      {/* shackle */}
      <g transform={`translate(${open * 60} ${-open * 70}) rotate(${open * 18} 110 -40)`}>
        <path d="M-110,-20 V-110 A110,110 0 0 1 110,-110 V-20" fill="none" stroke={p.textColor} strokeWidth={34} strokeLinecap="round" />
        <path d="M-110,-20 V-110 A110,110 0 0 1 110,-110 V-20" fill="none" stroke={p.background} strokeWidth={14} strokeLinecap="round" opacity={0.65} />
      </g>
      {/* body */}
      <rect x={-180} y={-40} width={360} height={260} rx={44} fill={hexA(p.textColor, 0.06)} stroke={p.textColor} strokeWidth={8} />
      <rect x={-150} y={-12} width={300} height={204} rx={28} fill="none" stroke={hexA(p.textColor, 0.25)} strokeWidth={2} strokeDasharray="6 10" />
      {/* keyhole glow */}
      <circle cx={0} cy={60} r={60 + glow * 40} fill={hexA(p.accent, 0.25 + glow * 0.4)} style={{ filter: 'blur(18px)' }} />
      <circle cx={0} cy={55} r={26} fill={p.accent} />
      <path d="M-12,70 L12,70 L20,128 L-20,128 Z" fill={p.accent} />
      {/* key: slides in from the left, then turns (foreshortened) */}
      <g transform={`translate(${mix(-560, 0, slide)} 70)`} opacity={clamp(slide * 3)}>
        <g transform={`scale(1 ${mix(1, 0.25, turn)})`}>
          <rect x={-300} y={-10} width={300} height={20} rx={6} fill={p.accent2} />
          <path d="M-90,10 h22 v20 h-22 z M-50,10 h16 v14 h-16 z" fill={p.accent2} />
          <circle cx={-330} cy={0} r={46} fill="none" stroke={p.accent2} strokeWidth={20} />
        </g>
      </g>
    </svg>
  );
}

export default function BetaThankYou(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const end = video.durationInFrames;
  const cx = W / 2;

  const slide = prog(frame, 6, 44, ease.out);
  const turn = prog(frame, TURN, 16, ease.inOut);
  const open = prog(frame, OPEN, 22, ease.backOut);
  const flash = keys(frame, [OPEN - 2, OPEN + 2, OPEN + 26], [0, 1, 0], [ease.out, ease.outSoft]);
  const shock = prog(frame, OPEN, 60, ease.out);
  const shake = frame >= OPEN && frame < OPEN + 16 ? (1 - (frame - OPEN) / 16) * 9 : 0;

  // After the hit, the lock shrinks up to become a header badge.
  const up = prog(frame, HEAD - 14, 34, ease.inOut);
  const lockY = mix(900, 360, up);
  const lockS = mix(1.45, 0.48, up);
  const push = mix(1, 1.04, prog(frame, 0, end, ease.inOutSoft));
  const outro = prog(frame, end - 30, 30, ease.in);
  const glow = 0.5 + 0.5 * Math.sin(frame / 14);

  const HEADSIZE = Math.max(p.line1.length, p.line2.length) > 6 ? 200 : 260;
  const hasAvatar = !!p.avatar;

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, overflow: 'hidden' }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: 0.07, size: 44, y: -frame * 0.15, color: '240,255,224' }}
        lift="rgba(240,255,224,0.04)"
        glows={[
          { x: cx, y: lockY, size: 1300, color: hexA(p.accent2, 0.3), opacity: 0.6 + 0.3 * Math.sin(frame / 40) },
          { x: cx, y: H * 0.95, size: 1500, color: hexA(p.accent, 0.2), opacity: keys(frame, [0, OPEN, OPEN + 40, end], [0.2, 0.4, 1, 0.8]) },
        ]}
        grain={0}
        vignette={0.5}
      />

      <AbsoluteFill style={{ scale: String(push), opacity: 1 - outro, translate: `${shake * (rand(frame * 2.3) - 0.5) * 2}px ${shake * (rand(frame * 5.1) - 0.5) * 2}px` }}>
        <Dust frame={frame} width={W} height={H} count={45} color={p.accent} seed={3} opacity={0.35} maxSize={4} />
        <Streaks frame={frame} start={OPEN} dur={50} direction="out" count={150} width={W} height={H} cx={cx} cy={950} seed={7} intensity={1} color={p.accent} highlight={p.pop} />

        {/* eyebrow above the lock in act 1 */}
        <div style={{ position: 'absolute', width: W, top: mix(360, 110, up), textAlign: 'center', fontFamily: FONTS.majormono, fontSize: 34, letterSpacing: '0.28em', color: p.accent, opacity: prog(frame, 4, 24) }}>
          ⌐ {p.eyebrow.toLowerCase()} ¬
        </div>

        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          <circle cx={cx} cy={950} r={300 + shock * 900} fill="none" stroke={p.accent} strokeWidth={mix(10, 1, shock)} opacity={frame >= OPEN ? (1 - shock) * 0.8 : 0} />
          <circle cx={cx} cy={950} r={300 + prog(frame, OPEN + 5, 70) * 700} fill="none" stroke={p.accent2} strokeWidth={3} opacity={frame >= OPEN + 5 ? (1 - prog(frame, OPEN + 5, 70)) * 0.6 : 0} />
        </svg>

        <div style={{ position: 'absolute', left: cx - 230, top: lockY - 300, width: 460, height: 520, scale: String(lockS), transformOrigin: '50% 57.7%' }}>
          <Lock p={p} open={open} slide={slide} turn={turn} glow={glow} />
        </div>

        <Confetti frame={frame} start={OPEN} cx={cx} cy={860} p={p} />

        {/* Bar 2: THANK / YOU */}
        {[p.line1, p.line2].map((t, i) => {
          const k = prog(frame, HEAD + i * 6, 22, ease.out);
          const style = {
            position: 'absolute' as const,
            width: W,
            top: 540 + i * HEADSIZE * 0.9,
            textAlign: 'center' as const,
            ...displayFace(p.font),
            fontSize: HEADSIZE,
            lineHeight: 1,
            letterSpacing: '-0.03em',
            textTransform: 'uppercase' as const,
            whiteSpace: 'nowrap' as const,
          };
          return (
            <div key={i}>
              <div style={{ ...style, color: 'transparent', WebkitTextStroke: `2px ${i ? p.accent2 : hexA(p.textColor, 0.3)}`, translate: `${mix(0, 14, prog(frame, HEAD + i * 6 + 4, 26))}px ${mix(0, 12, prog(frame, HEAD + i * 6 + 4, 26))}px`, opacity: prog(frame, HEAD + i * 6 + 4, 20) }}>{t}</div>
              <div style={{ ...style, color: i ? p.accent : p.textColor, scale: String(mix(1.45, 1, k)), opacity: clamp(k * 1.5), filter: `blur(${mix(18, 0, k)}px)`, textShadow: i ? `0 0 60px ${hexA(p.accent, 0.4)}` : undefined }}>{t}</div>
              {i === 1 && (
                <Glint frame={frame} start={SIGN} dur={44} style={style}>
                  {t}
                </Glint>
              )}
            </div>
          );
        })}

        {/* recipient: name pill (+ optional avatar in a hex frame) on beat 2 of bar 2 */}
        <div style={{ position: 'absolute', width: W, top: 540 + HEADSIZE * 1.95, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28, opacity: prog(frame, HEAD + T.beats(2), 20), translate: `0 ${mix(30, 0, prog(frame, HEAD + T.beats(2), 26))}px` }}>
          {hasAvatar && (
            <div style={{ width: 132, height: 132, padding: 5, background: p.accent, clipPath: 'polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%)', flex: 'none' }}>
              <Img src={p.avatar} style={{ width: '100%', height: '100%', objectFit: 'cover', clipPath: 'polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%)' }} />
            </div>
          )}
          <div style={{ padding: '18px 36px', border: `2px solid ${p.accent}`, clipPath: 'polygon(18px 0, 100% 0, 100% calc(100% - 18px), calc(100% - 18px) 100%, 0 100%, 0 18px)', background: hexA(p.accent, 0.08), fontFamily: FONTS.chakra, fontWeight: 700, fontSize: p.name.length > 18 ? 48 : 62, letterSpacing: '0.02em', whiteSpace: 'nowrap', maxWidth: hasAvatar ? 760 : 920, overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {p.name}
          </div>
        </div>

        {/* Bar 3: the note and a stat */}
        <WordsIn
          text={p.message}
          frame={frame}
          start={NOTE}
          stagger={3}
          style={{ position: 'absolute', left: 90, width: W - 180, top: 540 + HEADSIZE * 1.95 + 160, justifyContent: 'center', textAlign: 'center', fontFamily: FONTS.sora, fontSize: 48, lineHeight: 1.35, rowGap: 4, opacity: 0.9 }}
        />
        <div style={{ position: 'absolute', width: W, top: 1550, display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              padding: '16px 30px',
              background: hexA(p.textColor, 0.06),
              border: `1px solid ${hexA(p.textColor, 0.16)}`,
              borderRadius: 999,
              fontFamily: FONTS.majormono,
              fontSize: 34,
              letterSpacing: '0.06em',
              whiteSpace: 'nowrap',
              scale: String(prog(frame, NOTE + T.beats(3), 24, ease.backOut)),
              opacity: clamp(prog(frame, NOTE + T.beats(3), 8) * 1.2),
            }}
          >
            <span style={{ width: 16, height: 16, borderRadius: '50%', background: p.pop, boxShadow: `0 0 16px ${p.pop}`, opacity: 0.6 + 0.4 * Math.sin(frame / 6) }} />
            {p.stat.toLowerCase()}
          </div>
        </div>

        {/* Bar 4: signature + footer */}
        <div style={{ position: 'absolute', width: W, top: 1670, textAlign: 'center', fontFamily: FONTS.sora, fontWeight: 600, fontSize: 46, opacity: prog(frame, SIGN, 24), translate: `0 ${mix(20, 0, prog(frame, SIGN, 30))}px` }}>
          — {p.signature}
        </div>
        <div style={{ position: 'absolute', width: W, top: 1760, textAlign: 'center', fontFamily: FONTS.majormono, fontSize: 28, letterSpacing: '0.16em', color: p.accent, opacity: prog(frame, SIGN + T.beat, 24) }}>
          {p.footer.toLowerCase()}
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 49%, ${hexA('#ffffff', flash)} 0%, ${hexA(p.accent, flash * 0.6)} 25%, transparent 62%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.07} vignette={0.45} frame={frame} />
    </AbsoluteFill>
  );
}
