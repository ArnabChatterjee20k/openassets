import type { CSSProperties } from 'react';
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: "Season's Greetings",
  category: 'greeting',
  description:
    "Story-format holiday card a business sends its customers: a neon shop sign flickers on tube by tube, the customer's name sweeps in with a confetti burst, then a thank-you note, sign-off and a mint “settled” tag.",
  tags: ['greeting', 'holiday', 'neon', 'story', 'vertical', 'customers', 'thank you'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  line1: text('Sign line 1').default("Season's"),
  line2: text('Sign line 2').default('Greetings'),
  to: text('To (customer)').default('Mama Nkechi Foods'),
  message: textarea('Message').default('Thank you for 1,284 orders and every early payment this year. Here’s to a sweeter 2027.'),
  from: text('Signed').default('— with love, Team Tola'),
  tag: text('Tag').default('✓ 2026 settled'),
  photo: image('Logo or photo (optional)').default(''),
  wall: color('Wall').default('#F7DDEB'),
  board: color('Sign board').default('#3A1F4A'),
  ink: color('Ink').default('#3A1F4A'),
  neon: color('Neon 1').default('#FF7EB6'),
  neon2: color('Neon 2').default('#8A7BFF'),
  pop: color('Tag / sparks').default('#4FD1C5'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'new-year': { line1: 'Happy', line2: 'New Year', to: 'Adaeze Fabrics', message: 'Thank you for trading with us in 2026. May every invoice in 2027 be paid on time.', tag: '✓ Books closed' },
  night: { wall: '#2B1B2E', board: '#160C17', ink: '#FFE9D6', neon: '#FF8E5E', neon2: '#E5487A', pop: '#FFD27F' },
  mint: { wall: '#DDF5F2', board: '#123B3A', ink: '#123B3A', neon: '#4FD1C5', neon2: '#FF7EB6', pop: '#FFC46B', to: 'Kibo Distributors' },
  citrus: { wall: '#FFE9A8', board: '#1C2B1A', ink: '#1C2B1A', neon: '#FF7A00', neon2: '#FF3D7F', pop: '#2BB24C', line1: 'Merry', line2: 'Christmas', to: 'Kumasi Pharma' },
};

type P = z.infer<typeof schema>;

/** Neon tube brightness: off, a stuttering strike, then on with rare deterministic dips. */
function tube(frame: number, at: number, seed: number) {
  if (frame < at) return 0;
  const k = frame - at;
  if (k < 16) return [0, 1, 1, 0, 0, 0.6, 1, 0, 1, 1, 1, 0.3, 1, 1, 1, 1][k];
  const dip = Math.floor((frame + seed * 37) / 6);
  return rand(dip * 1.7 + seed) > 0.965 ? 0.35 : 1;
}

function NeonText({ children, size, c, on, style }: { children: string; size: number; c: string; on: number; style?: CSSProperties }) {
  const lit = on > 0.05;
  return (
    <div
      style={{
        ...displayFace('bungee'),
        fontSize: size,
        lineHeight: 1,
        textTransform: 'uppercase',
        whiteSpace: 'nowrap',
        color: lit ? mixHex('#FFF6FB', c, 0.25) : hexA(c, 0.16),
        WebkitTextStroke: `${size * 0.035}px ${lit ? c : hexA(c, 0.4)}`,
        paintOrder: 'stroke fill',
        textShadow: lit ? `0 0 ${size * 0.06}px ${c}, 0 0 ${size * 0.18}px ${hexA(c, 0.9 * on)}, 0 0 ${size * 0.45}px ${hexA(c, 0.6 * on)}` : 'none',
        opacity: lit ? 0.75 + on * 0.25 : 1,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

const mixHex = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `rgb(${ch(16)}, ${ch(8)}, ${ch(0)})`;
};

/** Confetti burst from (x, y): drag + terminal velocity so pieces arc up, hang and drift down. */
function Burst({ frame, at, count, x, y, colors, W, H, seed }: { frame: number; at: number; count: number; x: number; y: number; colors: string[]; W: number; H: number; seed: number }) {
  const t = (frame - at) / FPS;
  if (t < 0) return null;
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const r = (k: number) => rand(i * 7.31 + k * 1.7 + seed * 13);
        const ang = -Math.PI / 2 + (r(1) - 0.5) * Math.PI * 1.5;
        const speed = 1300 + r(2) * 1700;
        const drag = 2.1;
        const g = 1300;
        const decay = (1 - Math.exp(-drag * t)) / drag;
        const px = x + Math.cos(ang) * speed * decay + Math.sin(t * 2.6 + i) * 26 * clamp(t);
        const py = y + Math.sin(ang) * speed * decay + (g / drag) * (t - decay);
        if (py > H + 60 || px < -60 || px > W + 60) return null;
        const w = 14 + r(4) * 16;
        const flutter = Math.cos(t * (7 + r(6) * 9) + i);
        const shape = r(7);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: px,
              top: py,
              width: w,
              height: shape > 0.75 ? w : w * 0.42,
              borderRadius: shape > 0.88 ? '50%' : 4,
              background: colors[i % colors.length],
              rotate: `${(r(5) - 0.5) * 900 * t}deg`,
              scale: `1 ${flutter}`,
              filter: `brightness(${0.8 + 0.3 * Math.abs(flutter)})`,
            }}
          />
        );
      })}
    </>
  );
}

export default function SeasonsGreetings(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const cx = W / 2;
  const HIT = T.bars(1);
  const END = video.durationInFrames;

  // The sign hangs centred for bar 1, then rises on the downbeat to make room for the name.
  const rise = prog(frame, HIT - 24, 44, ease.inOut);
  const boardY = mix(600, 330, rise);
  const boardH = 640;
  const boardW = 920;
  const boardScale = mix(1.08, 1, rise);
  const hasPhoto = !!p.photo;
  const nameY = hasPhoto ? 1240 : 1110;
  const NAME = Math.min(118, 940 / Math.max(6, p.to.length * 0.78));

  const s1 = Math.min(150, 760 / Math.max(4, p.line1.length * 0.86));
  const s2 = Math.min(150, 760 / Math.max(4, p.line2.length * 0.86));
  const on1 = tube(frame, T.beats(1) - 6, 1);
  const on2 = tube(frame, T.beats(2) - 6, 2);
  const onB = tube(frame, T.beats(3) - 6, 3);

  const boardIn = prog(frame, 0, 34, ease.out);
  const sway = Math.sin(frame / 50) * 0.6 * boardIn + (frame >= HIT ? Math.exp(-(frame - HIT) / 18) * Math.sin((frame - HIT) / 3) * 2.2 : 0);
  const flash = keys(frame, [HIT - 2, HIT + 2, HIT + 26], [0, 0.7, 0], [ease.out, ease.outSoft]);
  const outro = prog(frame, END - 30, 30, ease.inOut);
  const push = mix(1, 1.04, prog(frame, 0, END, ease.inOutSoft));
  const glowAll = Math.max(on1, on2);

  const nameBlock: CSSProperties = {
    position: 'absolute',
    left: 0,
    width: W,
    top: nameY,
    textAlign: 'center',
    ...displayFace('bungee'),
    fontSize: NAME,
    lineHeight: 1.05,
    textTransform: 'uppercase',
    whiteSpace: 'nowrap',
  };

  return (
    <AbsoluteFill style={{ backgroundColor: p.wall, color: p.ink, fontFamily: FONTS.outfit }}>
      <Backdrop
        base={p.wall}
        frame={frame}
        grid={{ opacity: 0.14, size: 40, y: -frame * 0.12, color: '58,31,74' }}
        lift="rgba(255,255,255,0.55)"
        glows={[
          { x: cx, y: boardY + boardH / 2, size: 1500, color: hexA(p.neon, 0.55), opacity: 0.25 + glowAll * 0.6 },
          { x: cx - 380, y: 1650, size: 1100, color: hexA(p.neon2, 0.4), opacity: 0.55 },
          { x: cx + 420, y: 200, size: 900, color: hexA(p.pop, 0.35), opacity: 0.45 },
        ]}
        grain={0}
        vignette={0.12}
      />
      {/* wall tiles: faint running-bond grout lines like a shopfront */}
      <svg style={{ position: 'absolute', inset: 0, opacity: 0.12 }} width={W} height={H}>
        {Array.from({ length: 24 }, (_, r) => (
          <g key={r} stroke={p.ink} strokeWidth={2}>
            <line x1={0} x2={W} y1={r * 84} y2={r * 84} />
            {Array.from({ length: 6 }, (_, c) => (
              <line key={c} x1={c * 200 + (r % 2) * 100} x2={c * 200 + (r % 2) * 100} y1={r * 84} y2={r * 84 + 84} />
            ))}
          </g>
        ))}
      </svg>
      <Dust frame={frame} width={W} height={H} count={40} color={p.neon} seed={3} opacity={0.55} speed={0.7} />

      <AbsoluteFill style={{ opacity: 1 - outro, scale: String(push) }}>
        {/* tag */}
        <div style={{ position: 'absolute', width: W, top: mix(330, 140, rise), display: 'flex', justifyContent: 'center', opacity: prog(frame, 10, 24), translate: `0 ${mix(-20, 0, prog(frame, 10, 30))}px` }}>
          <div style={{ fontFamily: FONTS.vt323, fontSize: 48, letterSpacing: '0.18em', textTransform: 'uppercase', padding: '6px 26px 8px', borderRadius: 999, background: p.ink, color: p.wall }}>Tola · Business Money</div>
        </div>

        {/* hanging sign board */}
        <div style={{ position: 'absolute', left: cx - boardW / 2, top: boardY, width: boardW, height: boardH, transformOrigin: '50% -60px', rotate: `${sway}deg`, scale: String(boardScale), opacity: boardIn, translate: `0 ${mix(-80, 0, boardIn)}px` }}>
          <svg style={{ position: 'absolute', left: 0, top: -70, overflow: 'visible' }} width={boardW} height={80}>
            <line x1={boardW * 0.22} y1={70} x2={boardW / 2} y2={0} stroke={p.ink} strokeWidth={5} />
            <line x1={boardW * 0.78} y1={70} x2={boardW / 2} y2={0} stroke={p.ink} strokeWidth={5} />
            <circle cx={boardW / 2} cy={0} r={10} fill={p.ink} />
          </svg>
          <div style={{ position: 'absolute', inset: 0, borderRadius: 44, background: p.board, border: `5px solid ${p.ink}`, boxShadow: `16px 20px 0 ${hexA(p.ink, 0.85)}` }} />
          {[
            [36, 36],
            [boardW - 36, 36],
            [36, boardH - 36],
            [boardW - 36, boardH - 36],
          ].map(([x, y], i) => (
            <div key={i} style={{ position: 'absolute', left: x - 9, top: y - 9, width: 18, height: 18, borderRadius: '50%', background: hexA('#ffffff', 0.25) }} />
          ))}
          {/* neon border tube */}
          <div
            style={{
              position: 'absolute',
              inset: 46,
              borderRadius: 30,
              border: `7px solid ${onB > 0.05 ? p.neon2 : hexA(p.neon2, 0.25)}`,
              boxShadow: onB > 0.05 ? `0 0 18px ${p.neon2}, 0 0 50px ${hexA(p.neon2, 0.7 * onB)}, inset 0 0 18px ${hexA(p.neon2, 0.6 * onB)}` : 'none',
            }}
          />
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 34 }}>
            <NeonText size={s1} c={p.neon} on={on1}>
              {p.line1}
            </NeonText>
            <NeonText size={s2} c={p.neon} on={on2}>
              {p.line2}
            </NeonText>
            {/* a small sparkle tube under the words */}
            <svg width={300} height={40} style={{ overflow: 'visible' }}>
              <path d="M10 20 Q 80 -8 150 20 T 290 20" fill="none" stroke={onB > 0.05 ? p.pop : hexA(p.pop, 0.25)} strokeWidth={7} strokeLinecap="round" style={{ filter: onB > 0.05 ? `drop-shadow(0 0 10px ${p.pop})` : undefined }} />
            </svg>
          </div>
        </div>

        {/* optional logo/photo in a neon ring, hung under the sign */}
        {hasPhoto && (
          <div
            style={{
              position: 'absolute',
              left: cx - 120,
              top: boardY + boardH - 40,
              width: 240,
              height: 240,
              borderRadius: '50%',
              padding: 9,
              background: p.neon,
              boxShadow: `0 0 40px ${hexA(p.neon, 0.8)}, 8px 10px 0 ${p.ink}`,
              scale: String(prog(frame, HIT - 10, 26, ease.backOut)),
            }}
          >
            <Img src={p.photo} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', border: `6px solid ${p.board}` }} />
          </div>
        )}

        {/* customer name lands on the downbeat with the confetti */}
        <div style={{ position: 'absolute', width: W, top: nameY - 74, textAlign: 'center', fontFamily: FONTS.vt323, fontSize: 52, letterSpacing: '0.24em', textTransform: 'uppercase', opacity: prog(frame, HIT - 14, 20) }}>To our friends at</div>
        <SweepReveal frame={frame} start={HIT - 4} dur={30} style={nameBlock}>
          <span style={{ color: p.ink, textShadow: `5px 7px 0 ${hexA(p.neon, 0.7)}` }}>{p.to}</span>
        </SweepReveal>
        <Glint frame={frame} start={T.bars(3)} dur={44} style={nameBlock}>
          {p.to}
        </Glint>

        <WordsIn
          text={p.message}
          frame={frame}
          start={HIT + T.beats(2)}
          stagger={4}
          style={{ position: 'absolute', left: 110, width: W - 220, top: nameY + NAME * 1.05 + 60, justifyContent: 'center', textAlign: 'center', fontSize: 52, lineHeight: 1.32, fontWeight: 500 }}
        />

        <div style={{ position: 'absolute', width: W, top: 1600, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
          <div style={{ fontFamily: FONTS.vt323, fontSize: 56, opacity: prog(frame, T.bars(2) + T.beats(2), 26), translate: `0 ${mix(18, 0, prog(frame, T.bars(2) + T.beats(2), 30))}px` }}>{p.from}</div>
          <div
            style={{
              fontFamily: FONTS.outfit,
              fontWeight: 800,
              fontSize: 44,
              padding: '12px 32px',
              borderRadius: 999,
              background: p.pop,
              color: p.ink,
              border: `4px solid ${p.ink}`,
              boxShadow: `6px 8px 0 ${p.ink}`,
              scale: String(prog(frame, T.bars(3) - T.beats(1), 22, ease.backOut)),
              rotate: '-3deg',
            }}
          >
            {p.tag}
          </div>
        </div>
      </AbsoluteFill>

      <Burst frame={frame} at={HIT} count={150} x={cx} y={boardY + boardH * 0.55} colors={[p.neon, p.neon2, p.pop, '#FFF6FB']} W={W} H={H} seed={1} />
      <Burst frame={frame} at={T.bars(3)} count={70} x={cx} y={nameY} colors={[p.neon2, p.pop, p.neon]} W={W} H={H} seed={2} />

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${boardY + boardH / 2}px, ${hexA('#ffffff', flash)} 0%, ${hexA(p.neon, flash * 0.5)} 25%, transparent 60%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.04} vignette={0.15} frame={frame} />
    </AbsoluteFill>
  );
}
