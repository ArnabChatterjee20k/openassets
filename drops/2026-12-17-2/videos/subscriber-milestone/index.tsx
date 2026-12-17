import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Subscriber Milestone',
  category: 'milestone',
  description: 'Story-format newsletter milestone: the subscriber count rolls up on the beat, a postmark slams onto it, letters burst out, then a thank-you note signed with your face and newsletter name.',
  tags: ['milestone', 'newsletter', 'subscribers', 'story', 'vertical', 'thank you'],
};

// 60 fps on a 120 BPM grid: beat = 30 frames, bar = 120 frames. 4 bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('We just hit'),
  count: num(100, 1000000, 100, 'Milestone number').default(10000),
  unit: text('Unit').default('subscribers'),
  message: textarea().default('Thank you for reading every Sunday. Issue #112 lands in your inbox this week.'),
  newsletter: text('Newsletter name').default('The Slow Kitchen'),
  author: text('Signed').default('— Ana, writing from Lisbon'),
  postmark: text('Postmark ring text').default('DOVECOTE POST · MILESTONE ·'),
  avatar: image('Your photo (optional)').default(''),
  font: font('Number font').default('fraunces'),
  background: color().default('#2B1B2E'),
  surface: color('Envelopes').default('#45293F'),
  textColor: color('Text').default('#FFE9D6'),
  accent: color().default('#FF8E5E'),
  accent2: color('Postmark').default('#E5487A'),
  pop: color('Spark').default('#FFD27F'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  terracotta: { background: '#F1E4D3', surface: '#E5CDB2', textColor: '#3B1F14', accent: '#C8553D', accent2: '#4F6D58', pop: '#F2A541' },
  'first-thousand': { count: 1000, eyebrow: 'Our first', message: 'A thousand of you said yes to a stranger’s Sunday letter. I don’t take that lightly.', postmark: 'DOVECOTE POST · DAY 214 ·' },
  'deep-sea': { background: '#021B26', surface: '#06303F', textColor: '#E6FFFA', accent: '#2EF2C4', accent2: '#FF7A59', pop: '#FFD27F', font: 'gloock', count: 50000, newsletter: 'Undercurrent', author: '— the Undercurrent team' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

function Envelope({ w, body, line, seal }: { w: number; body: string; line: string; seal: string }) {
  return (
    <svg viewBox="0 0 120 80" width={w} height={(w * 80) / 120} style={{ display: 'block', overflow: 'visible' }}>
      <rect x="1" y="1" width="118" height="78" rx="6" fill={body} stroke={line} strokeWidth="2" />
      <path d="M4 6 L60 46 L116 6" fill="none" stroke={line} strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="60" cy="46" r="8" fill={seal} />
    </svg>
  );
}

/** Letters that burst out of the impact point, slow down with drag, then drift up like paper in warm air. */
function LetterBurst({ frame, at, count, cx, cy, p, seed }: { frame: number; at: number; count: number; cx: number; cy: number; p: P; seed: number }) {
  const t = (frame - at) / FPS;
  if (t < 0) return null;
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const r = (k: number) => rand(i * 9.13 + seed * 3.7 + k);
        const ang = (i / count) * Math.PI * 2 + r(1) * 0.5;
        const speed = 1500 + r(2) * 1300;
        const drag = 3.2;
        const d = (1 - Math.exp(-drag * t)) / drag;
        const lift = -70 * t; // warm-air drift upward once they've slowed
        const x = cx + Math.cos(ang) * speed * d + Math.sin(t * 2 + i) * 20;
        const y = cy + Math.sin(ang) * speed * d * 0.9 + lift;
        const rot = (r(3) - 0.5) * 80 + Math.sin(t * 3 + i) * 18;
        const w = 70 + r(4) * 70;
        const fade = clamp(1.2 - t * 0.28);
        return (
          <div key={i} style={{ position: 'absolute', left: x - w / 2, top: y - w / 3, rotate: `${rot}deg`, opacity: fade * clamp(t * 8), scale: String(mix(0.4, 1, clamp(t * 4))) }}>
            <Envelope w={w} body={i % 3 === 0 ? p.textColor : p.surface} line={i % 3 === 0 ? p.surface : hexA(p.textColor, 0.5)} seal={i % 2 ? p.accent2 : p.accent} />
          </div>
        );
      })}
    </>
  );
}

function Postmark({ p, size, ring }: { p: P; size: number; ring: string }) {
  return (
    <svg viewBox="-200 -200 400 400" width={size} height={size} style={{ display: 'block', overflow: 'visible' }}>
      <defs>
        <path id="sm-ring" d="M0 0 m -148 0 a 148 148 0 1 1 296 0 a 148 148 0 1 1 -296 0" />
      </defs>
      <g fill="none" stroke={p.accent2} strokeLinecap="round">
        <circle r="188" strokeWidth="12" />
        <circle r="118" strokeWidth="5" />
      </g>
      <text fontFamily={FONTS.outfit} fontWeight={800} fontSize="34" letterSpacing="7" fill={p.accent2}>
        <textPath href="#sm-ring">{ring}</textPath>
      </text>
    </svg>
  );
}

export default function SubscriberMilestone(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = isDark(p.background);
  const end = video.durationInFrames;
  const HIT = T.bars(1); // postmark lands on the downbeat of bar 2
  const NOTE = T.bars(2);
  const cx = W / 2;
  const numY = 880;

  // Counter rolls through bar 1 and lands exactly on the hit, with a beat bump on each quarter.
  const roll = prog(frame, 6, HIT - 6, ease.inOutSoft);
  const shown = Math.round(p.count * roll);
  const beatBump = frame < HIT ? keys(frame % T.beat, [0, 4, 18], [1.04, 1.06, 1], [ease.out, ease.inOutSoft]) : 1;
  const label = shown.toLocaleString('en-US');
  const finalLabel = p.count.toLocaleString('en-US');
  const NUM = finalLabel.length > 7 ? 200 : finalLabel.length > 5 ? 250 : 300;

  const slam = prog(frame, HIT - 12, 12, ease.in); // stamp comes down
  const settle = prog(frame, HIT, 26, ease.backOut);
  const flash = keys(frame, [HIT - 1, HIT + 2, HIT + 30], [0, 1, 0], [ease.out, ease.outSoft]);
  const shake = frame >= HIT && frame < HIT + 18 ? Math.sin(frame * 2.3) * (1 - (frame - HIT) / 18) * 16 : 0;
  const ring = prog(frame, HIT, 50, ease.out);
  const push = mix(1, 1.05, prog(frame, 0, end, ease.inOutSoft));
  const outro = prog(frame, end - 36, 36, ease.inOut);
  const cardIn = prog(frame, NOTE + 10, 36, ease.out);
  const hasAvatar = !!p.avatar;

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.outfit }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.06 : 0.1, size: 44, y: -frame * 0.15, color: dark ? '255,233,214' : '59,31,20' }}
        lift={dark ? 'rgba(255,233,214,0.05)' : 'rgba(255,255,255,0.5)'}
        glows={[
          { x: cx, y: numY, size: mix(900, 1500, roll), color: hexA(p.accent, dark ? 0.4 : 0.3), opacity: keys(frame, [0, HIT, HIT + 40, end], [0.5, 1, 0.75, 0.7]) },
          { x: W * 0.1, y: H * 0.95, size: 1400, color: hexA(p.accent2, 0.35), opacity: 0.55 + 0.25 * Math.sin(frame / 40) },
          { x: W * 0.95, y: H * 0.1, size: 1000, color: hexA(p.pop, 0.25), opacity: 0.6 },
        ]}
        grain={0}
        vignette={dark ? 0.5 : 0.1}
      />

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px ${shake * 0.6}px`, opacity: 1 - outro }}>
        <Dust frame={frame} width={W} height={H} count={60} color={p.pop} seed={4} speed={0.9} opacity={dark ? 0.45 : 0.6} />

        {/* Slow parade of envelopes floating up the background during the count */}
        {Array.from({ length: 9 }, (_, i) => {
          const r = (k: number) => rand(i * 4.7 + k);
          const y = H + 200 - ((frame * (1.2 + r(1) * 1.4) + r(2) * H * 1.3) % (H + 400));
          return (
            <div key={i} style={{ position: 'absolute', left: r(3) * (W - 160), top: y, rotate: `${(r(4) - 0.5) * 40 + Math.sin(frame / 50 + i) * 6}deg`, opacity: 0.35 }}>
              <Envelope w={90 + r(5) * 60} body={p.surface} line={hexA(p.textColor, 0.35)} seal={p.accent} />
            </div>
          );
        })}

        {/* Eyebrow */}
        <div
          style={{
            position: 'absolute',
            width: W,
            top: numY - NUM * 0.5 - 150,
            textAlign: 'center',
            fontFamily: FONTS.caveat,
            fontWeight: 700,
            fontSize: 96,
            color: p.accent,
            rotate: '-3deg',
            opacity: prog(frame, 0, 24),
            translate: `0 ${mix(24, 0, prog(frame, 0, 30))}px`,
          }}
        >
          {p.eyebrow}
        </div>

        {/* The number */}
        <div
          style={{
            position: 'absolute',
            width: W,
            top: numY - NUM * 0.55,
            textAlign: 'center',
            ...displayFace(p.font),
            fontSize: NUM,
            lineHeight: 1,
            letterSpacing: '-0.04em',
            fontVariantNumeric: 'tabular-nums',
            color: p.textColor,
            scale: String(beatBump * (frame >= HIT ? mix(1.08, 1, settle) : 1)),
            opacity: prog(frame, 0, 16),
            filter: `blur(${mix(14, 0, prog(frame, 0, 24))}px)`,
          }}
        >
          {frame >= HIT ? finalLabel : label}
        </div>
        <Glint frame={frame} start={T.bars(3)} dur={44} style={{ position: 'absolute', width: W, top: numY - NUM * 0.55, textAlign: 'center', ...displayFace(p.font), fontSize: NUM, lineHeight: 1, letterSpacing: '-0.04em' }}>
          {finalLabel}
        </Glint>

        {/* Unit in handwriting, revealed by the stamp */}
        {frame >= HIT && (
          <SweepReveal frame={frame} start={HIT + 6} dur={30} style={{ position: 'absolute', width: W, top: numY + NUM * 0.5, textAlign: 'center', fontFamily: FONTS.caveat, fontWeight: 700, fontSize: 120, color: p.accent, rotate: '-2deg' }}>
            {p.unit}
          </SweepReveal>
        )}

        {/* Shockwave rings start outside the number */}
        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          <circle cx={cx} cy={numY} r={420 + ring * 520} fill="none" stroke={p.accent} strokeWidth={mix(10, 1, ring)} opacity={frame >= HIT ? (1 - ring) * 0.7 : 0} />
          <circle cx={cx} cy={numY} r={400 + prog(frame, HIT + 5, 60) * 380} fill="none" stroke={p.pop} strokeWidth={mix(4, 0.5, prog(frame, HIT + 5, 60))} opacity={frame >= HIT + 5 ? (1 - prog(frame, HIT + 5, 60)) * 0.6 : 0} />
        </svg>

        <LetterBurst frame={frame} at={HIT} count={16} cx={cx} cy={numY} p={p} seed={1} />
        <LetterBurst frame={frame} at={T.bars(3)} count={8} cx={cx} cy={numY - 40} p={p} seed={7} />

        {/* Postmark: drops from above and slams on the downbeat, rotated like a real hand stamp */}
        {frame >= HIT - 12 && (
          <div
            style={{
              position: 'absolute',
              left: cx + 150 - 200,
              top: 340 - 200 + mix(-260, 0, slam),
              opacity: mix(0, 0.9, slam) * (1 - prog(frame, end - 60, 40) * 0.3),
              scale: String(mix(1.7, 1, slam) * (frame >= HIT ? mix(0.94, 1, settle) : 1)),
              rotate: `${mix(-30, -14, slam)}deg`,
              mixBlendMode: dark ? 'normal' : 'multiply',
            }}
          >
            <Postmark p={p} size={400} ring={p.postmark} />
            {/* wavy cancellation lines trailing out of the ring */}
            <svg viewBox="0 0 420 140" width={380} height={127} style={{ position: 'absolute', left: 330, top: 140, overflow: 'visible' }}>
              {[0, 1, 2].map((i) => (
                <path key={i} d={`M0 ${20 + i * 46} q 26 -18 52 0 t 52 0 t 52 0 t 52 0 t 52 0 t 52 0`} fill="none" stroke={p.accent2} strokeWidth="11" strokeLinecap="round" />
              ))}
            </svg>
          </div>
        )}

        {/* Thank-you card rises on bar 3 */}
        <div
          style={{
            position: 'absolute',
            left: 90,
            width: W - 180,
            top: 1290,
            padding: '56px 60px 52px',
            borderRadius: 28,
            background: dark ? hexA(p.textColor, 0.96) : '#FFF8EE',
            color: dark ? p.background : p.textColor,
            boxShadow: `14px 14px 0 ${p.accent2}, 0 40px 90px rgba(0,0,0,0.35)`,
            opacity: cardIn,
            translate: `0 ${mix(120, 0, cardIn)}px`,
            rotate: `${mix(4, -1.5, cardIn)}deg`,
            filter: `blur(${mix(12, 0, cardIn)}px)`,
          }}
        >
          {/* airmail edge */}
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 16, borderRadius: '28px 28px 0 0', background: `repeating-linear-gradient(-45deg, ${p.accent2} 0 22px, transparent 22px 44px, ${p.accent} 44px 66px, transparent 66px 88px)` }} />
          <WordsIn text={p.message} frame={frame} start={NOTE + 22} stagger={3} style={{ fontSize: 52, lineHeight: 1.3, fontWeight: 500 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 28, marginTop: 44, opacity: prog(frame, NOTE + T.beats(2), 24), translate: `0 ${mix(20, 0, prog(frame, NOTE + T.beats(2), 30))}px` }}>
            {hasAvatar && (
              <div style={{ width: 132, height: 132, padding: 8, background: '#FFF8EE', boxShadow: `0 0 0 3px ${p.accent2}`, rotate: '-4deg', flexShrink: 0 }}>
                <Img src={p.avatar} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            )}
            <div>
              <div style={{ ...displayFace(p.font), fontSize: 64, lineHeight: 1, letterSpacing: '-0.02em' }}>{p.newsletter}</div>
              <div style={{ fontFamily: FONTS.caveat, fontWeight: 700, fontSize: 54, color: dark ? p.accent2 : p.accent, marginTop: 10 }}>{p.author}</div>
            </div>
          </div>
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${(numY / H) * 100}%, ${hexA('#ffffff', flash * 0.9)} 0%, ${hexA(p.accent, flash * 0.6)} 25%, transparent 60%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.06} vignette={dark ? 0.4 : 0.12} frame={frame} />
    </AbsoluteFill>
  );
}
