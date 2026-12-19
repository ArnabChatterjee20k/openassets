import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Launch: Day 31',
  category: 'launch',
  description:
    'Vertical launch film for Kiln: a day counter races to 30 while session tiles crumble to ash, the 30 gets slashed, then the product name slams in on a flash and the counter keeps going in amber. Tagline, archived-session cards (or your product shot) and an install CTA land on the beat.',
  tags: ['launch', 'vertical', 'story', 'reels', 'kiln', 'countdown'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  setup: text('Setup line').default('Claude Code deletes your sessions after'),
  unit: text('Counter unit').default('DAYS'),
  limit: text('Limit number').default('30'),
  product: text('Product name').default('KILN'),
  keptTo: text('Counter runs to').default('412'),
  tagline: text().default('Keep every session. Search it. Resume it.'),
  session1: text('Session card 1').default('auth-refactor · 287 days ago'),
  session2: text('Session card 2').default('migrate to bun · 164 days ago'),
  session3: text('Session card 3').default('fix flaky e2e · 412 days ago'),
  cta: text('Call to action').default('brew install kiln'),
  subline: text('Under the CTA').default('Live on Product Hunt today'),
  productImage: image('Product shot (optional, replaces the cards)').default(''),
  font: font('Display font').default('dela'),
  background: color().default('#1A0A06'),
  surface: color().default('#2E120B'),
  accent: color().default('#FF4D00'),
  accent2: color('Kept glow').default('#FFB000'),
  pop: color('Slash').default('#FF2E63'),
  textColor: color('Text').default('#FFEDE0'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  gold: { background: '#0D0D0F', surface: '#1C1C20', accent: '#C9A45C', accent2: '#E8D9B5', pop: '#E3173E', textColor: '#F3EDE2', font: 'bodoni', product: 'Kiln' },
  acid: { background: '#0B0B0B', surface: '#1A1A1A', accent: '#C6FF00', accent2: '#00F0FF', pop: '#FF00E5', textColor: '#F0FFE0' },
  ultraviolet: { background: '#12001F', surface: '#24003D', accent: '#B026FF', accent2: '#FFD600', pop: '#FF2E88', textColor: '#FBEFFF', subline: 'Free for 90 days · kiln.dev' },
};

type P = z.infer<typeof schema>;

const num = (s: string, d: number) => {
  const n = Number(s.replace(/[^0-9]/g, ''));
  return Number.isFinite(n) && n > 0 ? n : d;
};

export default function LaunchDay31(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const cx = W / 2;
  const end = video.durationInFrames;

  const LIMIT = num(p.limit, 30);
  const KEPT = num(p.keptTo, 412);
  const SLASH = T.bars(1); // downbeat of bar 2: the limit is slashed
  const IMPACT = T.bars(1) + T.beats(2); // beat 3 of bar 2: flash, product slams in
  const TAG = T.bars(2); // downbeat of bar 3
  const CARDS = T.bars(2) + T.beats(1);
  const CTA = T.bars(3) + T.beats(1);
  const GLINT = T.bars(4);

  // ── Act 1: counting to the limit ──
  const countT = prog(frame, 16, SLASH - 22, ease.inSoft);
  const day = Math.max(1, Math.round(countT * LIMIT));
  const act1Out = prog(frame, IMPACT - 6, 14, ease.in);
  const slashT = prog(frame, SLASH, 10, ease.out);
  const shake = frame >= SLASH && frame < SLASH + 18 ? (rand(frame) - 0.5) * 22 * (1 - (frame - SLASH) / 18) : 0;
  const digitSize = 520;
  const tiles = 30;

  // ── Act 2: impact ──
  const flash = keys(frame, [IMPACT - 2, IMPACT + 2, IMPACT + 28], [0, 1, 0], [ease.out, ease.outSoft]);
  const shock = prog(frame, IMPACT, 60, ease.out);
  const after = frame >= IMPACT;
  const keptT = prog(frame, IMPACT + 10, T.bars(1) + T.beats(2), ease.outSoft);
  const keptDay = LIMIT + 1 + Math.round(keptT * (KEPT - LIMIT - 1));
  const push = mix(1, 1.05, prog(frame, IMPACT, end - IMPACT, ease.inOutSoft));
  const outro = prog(frame, end - 40, 40, ease.inOut);
  // Heavy gothic runs ~1em per glyph: fit the name inside the side margins.
  const titleSize = Math.min(280, Math.floor((W - 180) / Math.max(1, p.product.length * 1.02)));
  const titleY = 440;

  const cards = [p.session1, p.session2, p.session3].filter(Boolean);

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.familjen }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: 0.06, size: 46, y: -frame * 0.2 }}
        glows={[
          { x: cx, y: H * 0.42, size: mix(900, 1700, countT), color: hexA(after ? p.accent : p.pop, after ? 0.32 : 0.18 * countT), opacity: 0.9 },
          { x: W * 0.1, y: H * 0.85, size: 1200, color: hexA(p.accent2, 0.22), opacity: after ? 0.7 + 0.2 * Math.sin(frame / 40) : 0.2 },
          { x: W * 0.95, y: H * 0.2, size: 1000, color: hexA(p.accent, 0.25), opacity: 0.5 + 0.2 * Math.sin(frame / 50) },
        ]}
        grain={0}
        vignette={0.5}
      />

      {/* ── Act 1 ── */}
      {frame < IMPACT + 10 && (
        <AbsoluteFill style={{ opacity: 1 - act1Out, translate: `${shake}px ${shake * 0.6}px`, scale: String(mix(1, 1.12, act1Out)) }}>
          <WordsIn
            text={p.setup}
            frame={frame}
            start={4}
            stagger={5}
            style={{ position: 'absolute', left: 110, width: W - 220, top: 330, justifyContent: 'center', textAlign: 'center', fontSize: 62, fontWeight: 700, lineHeight: 1.15 }}
          />
          {/* the racing counter */}
          <div
            style={{
              position: 'absolute',
              width: W,
              top: 560,
              textAlign: 'center',
              ...displayFace(p.font),
              fontSize: digitSize,
              lineHeight: 1,
              letterSpacing: '-0.05em',
              fontVariantNumeric: 'tabular-nums',
              color: frame >= SLASH ? hexA(p.textColor, 0.55) : p.textColor,
              textShadow: `0 16px 0 ${hexA(frame >= SLASH ? p.pop : p.accent, 0.9)}`,
              scale: String(1 + (frame % T.beat < 6 && frame < SLASH ? 0.03 : 0)),
            }}
          >
            {frame >= SLASH ? LIMIT : day}
          </div>
          <div style={{ position: 'absolute', width: W, top: 1110, textAlign: 'center', fontFamily: FONTS.chakra, fontWeight: 700, fontSize: 64, letterSpacing: '0.5em', color: p.accent2 }}>{p.unit}</div>
          {/* the slash */}
          <div
            style={{
              position: 'absolute',
              left: cx - 420,
              top: 820,
              width: 840 * slashT,
              height: 44,
              background: p.pop,
              rotate: '-18deg',
              transformOrigin: 'left center',
              borderRadius: 22,
              boxShadow: `0 0 60px ${hexA(p.pop, 0.9)}`,
            }}
          />
          {/* session tiles: lit as days pass, turn to ash at the slash */}
          <div style={{ position: 'absolute', left: 150, top: 1290, width: W - 300, display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 20 }}>
            {Array.from({ length: tiles }, (_, i) => {
              const lit = i < (countT * tiles);
              const ash = prog(frame, SLASH + i * 0.8, 26, ease.in);
              const fall = ash * (80 + rand(i * 3.3) * 160);
              return (
                <div
                  key={i}
                  style={{
                    height: 92,
                    borderRadius: 18,
                    background: lit ? `linear-gradient(150deg, ${hexA('#ffffff', 0.35)}, ${mix(0, 1, 1 - ash) > 0.5 ? p.accent : '#6B5A52'} 45%)` : hexA(p.textColor, 0.06),
                    border: `2px solid ${hexA(lit ? p.accent : p.textColor, lit ? 0.6 : 0.12)}`,
                    boxShadow: lit && ash < 0.5 ? `0 0 30px ${hexA(p.accent, 0.45)}` : undefined,
                    opacity: 1 - ash * 0.9,
                    translate: `${(rand(i * 7.1) - 0.5) * ash * 60}px ${fall}px`,
                    rotate: `${(rand(i * 1.7) - 0.5) * ash * 70}deg`,
                    filter: ash > 0 ? `grayscale(${ash}) blur(${ash * 4}px)` : undefined,
                  }}
                />
              );
            })}
          </div>
        </AbsoluteFill>
      )}

      {/* ── Act 2 ── */}
      <AbsoluteFill style={{ scale: String(push), opacity: 1 - outro }}>
        <Dust frame={frame} width={W} height={H} count={60} color={p.accent2} seed={4} speed={after ? 1.3 : 0.5} opacity={after ? 0.5 : 0.2} />
        <Streaks frame={frame} start={IMPACT} dur={50} direction="out" count={160} width={W} height={H} cy={titleY + titleSize / 2} seed={13} intensity={1.1} color={p.accent} highlight={p.accent2} />
        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          <circle cx={cx} cy={titleY + titleSize / 2} r={360 + shock * 900} fill="none" stroke={p.accent} strokeWidth={mix(12, 1, shock)} opacity={after ? (1 - shock) * 0.8 : 0} />
        </svg>

        {after && (
          <>
            {/* product name: slam + sweep */}
            <SweepReveal frame={frame} start={IMPACT} dur={22} blur={20} scaleFrom={1.35} style={{ position: 'absolute', width: W, top: titleY, textAlign: 'center' }}>
              <div style={{ ...displayFace(p.font), fontSize: titleSize, lineHeight: 1, letterSpacing: '-0.04em', color: p.textColor, textShadow: `0 18px 0 ${p.accent}, 0 0 80px ${hexA(p.accent, 0.5)}`, whiteSpace: 'nowrap' }}>
                {p.product}
              </div>
            </SweepReveal>
            <Glint frame={frame} start={GLINT} dur={44} style={{ position: 'absolute', width: W, top: titleY, textAlign: 'center', ...displayFace(p.font), fontSize: titleSize, lineHeight: 1, letterSpacing: '-0.04em', whiteSpace: 'nowrap' }}>
              {p.product}
            </Glint>

            {/* the counter keeps going */}
            <div
              style={{
                position: 'absolute',
                width: W,
                top: titleY + titleSize + 60,
                textAlign: 'center',
                fontFamily: FONTS.chakra,
                fontWeight: 700,
                fontSize: 92,
                letterSpacing: '0.06em',
                color: p.accent2,
                textShadow: `0 0 40px ${hexA(p.accent2, 0.6)}`,
                opacity: prog(frame, IMPACT + 8, 16),
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              <span style={{ color: hexA(p.textColor, 0.5), textDecoration: 'line-through', textDecorationColor: p.pop, textDecorationThickness: 8, marginRight: 34 }}>{`D${LIMIT}`}</span>
              {`D+${keptDay}`}
            </div>

            <WordsIn
              text={p.tagline}
              frame={frame}
              start={TAG}
              stagger={5}
              style={{ position: 'absolute', left: 100, width: W - 200, top: titleY + titleSize + 210, justifyContent: 'center', fontSize: 60, fontWeight: 700, lineHeight: 1.18 }}
            />

            {/* archived sessions (or a product shot) */}
            {p.productImage ? (
              <Img
                src={p.productImage}
                style={{
                  position: 'absolute',
                  left: 120,
                  top: 1180,
                  width: W - 240,
                  height: 380,
                  objectFit: 'contain',
                  opacity: prog(frame, CARDS, 24),
                  translate: `0 ${mix(60, 0, prog(frame, CARDS, 36)) + Math.sin(frame / 30) * 6}px`,
                  filter: `drop-shadow(0 30px 60px ${hexA(p.accent, 0.4)})`,
                }}
              />
            ) : (
              cards.map((c, i) => {
                const t = prog(frame, CARDS + i * 6, 26, ease.out);
                const [title, age] = c.split('·').map((s) => s.trim());
                return (
                  <div
                    key={i}
                    style={{
                      position: 'absolute',
                      left: 130 + i * 24,
                      width: W - 260 - i * 48,
                      top: 1190 + i * 128,
                      height: 108,
                      borderRadius: 24,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 26,
                      padding: '0 34px',
                      background: hexA(p.surface, 0.9),
                      border: `1px solid ${hexA(p.accent2, 0.35)}`,
                      boxShadow: `0 20px 50px rgba(0,0,0,0.45), inset 0 1px 0 ${hexA('#ffffff', 0.08)}`,
                      opacity: t,
                      translate: `${mix(i % 2 ? 80 : -80, 0, t)}px ${Math.sin(frame / 40 + i) * 4}px`,
                    }}
                  >
                    <span style={{ width: 20, height: 20, rotate: '45deg', background: p.accent2, boxShadow: `0 0 20px ${p.accent2}`, flexShrink: 0 }} />
                    <span style={{ fontFamily: FONTS.chakra, fontWeight: 700, fontSize: 44, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flex: 1 }}>{title}</span>
                    {age && <span style={{ fontSize: 34, color: hexA(p.textColor, 0.6), whiteSpace: 'nowrap' }}>{age}</span>}
                  </div>
                );
              })
            )}

            {/* CTA */}
            <div style={{ position: 'absolute', width: W, top: 1600, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
              <div
                style={{
                  fontFamily: FONTS.chakra,
                  fontWeight: 700,
                  fontSize: 54,
                  padding: '24px 50px',
                  borderRadius: 16,
                  color: p.background,
                  background: p.accent,
                  boxShadow: `8px 8px 0 ${p.accent2}, 0 20px 60px ${hexA(p.accent, 0.45)}`,
                  scale: String(prog(frame, CTA, 26, ease.backOut)),
                  opacity: clamp(prog(frame, CTA, 10)),
                  whiteSpace: 'pre',
                }}
              >
                {`$ ${p.cta}`}
              </div>
              <div style={{ fontSize: 44, fontWeight: 500, color: hexA(p.textColor, 0.78), opacity: prog(frame, CTA + 10, 20), translate: `0 ${mix(16, 0, prog(frame, CTA + 10, 24))}px` }}>{p.subline}</div>
            </div>
          </>
        )}
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 30%, ${hexA('#ffffff', flash)} 0%, ${hexA(p.accent, flash * 0.7)} 30%, transparent 70%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.06} vignette={0.4} frame={frame} />
    </AbsoluteFill>
  );
}
