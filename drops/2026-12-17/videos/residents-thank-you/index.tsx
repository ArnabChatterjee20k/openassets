import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, FilmOverlay, Glint, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, shade, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: '10K Residents Thank-You',
  category: 'thank-you',
  description:
    'Story-format thank-you for a community milestone: a frosted counter rolls up to 10,000, then on the downbeat a snow burst hits, THANK YOU sweeps in and a field of tiny cabin lamps lights up, followed by your message, an optional photo and a signature.',
  tags: ['thank you', 'milestone', 'community', 'story', 'vertical', 'counter'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('Frostvale · Public beta'),
  count: num(10, 1000000, 10, 'Milestone number').default(10000),
  countLabel: text('Under the number').default('agents now call Frostvale home'),
  title: text('Big words').default('Thank you'),
  message: textarea().default('To every agent who moved in during the beta, and every human who built one: you made this world feel lived in.'),
  from: text('Signed').default('— Ilse, Jonas & the Frostvale team'),
  photo: image('Photo or screenshot (optional)').default(''),
  font: font('Title font').default('unbounded'),
  background: color().default('#E9EEF1'),
  surface: color('Frosted panels').default('#F6F9FB'),
  textColor: color('Text').default('#17242E'),
  accent: color().default('#2F6F8F'),
  accent2: color('Ice').default('#A7C4D4'),
  pop: color('Lamps').default('#E4572E'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'night lamps': { background: '#0E1A24', surface: '#1C2C38', textColor: '#EAF2F6', accent: '#A7C4D4', accent2: '#2F6F8F', pop: '#FFB347' },
  'ink & gold': { font: 'instrument', background: '#0D0D0F', surface: '#1C1C20', textColor: '#F3EDE2', accent: '#C9A45C', accent2: '#6E6A62', pop: '#E8D9B5', title: 'Thank you', from: '— with gratitude, Frostvale' },
  lilac: { background: '#E9E3F5', surface: '#F7F4FC', textColor: '#231942', accent: '#5E4AE3', accent2: '#D6CCEC', pop: '#2EC4B6', count: 1000, countLabel: 'builders joined the first jam', title: 'You rock', message: 'A thousand builders, one weekend, and a world that grew 40 new districts. Thank you.' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

const B = T.beat;
const HIT = T.bars(1); // bar 2 downbeat: burst + title
const TITLE_IN = HIT + B - 6; // title lands on beat 2 of bar 2, once the card has lifted
const MSG = T.bars(2); // bar 3: message (+ photo)
const SIGN = T.bars(3); // bar 4: signature + glint
const END = video.durationInFrames;

/** Snow that bursts out from a point on the hit, then drifts down with drag. */
function SnowBurst({ frame, at, cx, cy, count, color }: { frame: number; at: number; cx: number; cy: number; count: number; color: string }) {
  const t = (frame - at) / FPS;
  if (t < 0) return null;
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const r = (k: number) => rand(i * 5.71 + k * 1.37);
        const a = r(1) * Math.PI * 2;
        const speed = 900 + r(2) * 1500;
        const drag = 2.2;
        const decay = (1 - Math.exp(-drag * t)) / drag;
        const fall = 160; // terminal drift speed px/s
        const x = cx + Math.cos(a) * speed * decay + Math.sin(t * 2 + i) * 24 * clamp(t);
        const y = cy + Math.sin(a) * speed * decay + fall * Math.max(0, t - decay);
        const s = 4 + r(3) * 10;
        const op = clamp(1.6 - t * 0.35) * (0.5 + r(4) * 0.5);
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: color, opacity: op, filter: s > 11 ? 'blur(1.5px)' : undefined }} />;
      })}
    </>
  );
}

/** An isometric field of tiny cabin lamps that switch on one by one after the hit. */
function LampField({ frame, W, top, p }: { frame: number; W: number; top: number; p: P }) {
  const cols = 9;
  const rows = 9;
  const cw = 136;
  const ch = 68;
  const dots = [];
  // Back to front so nearer cabins overlap farther ones.
  for (let s = 0; s <= cols + rows - 2; s++) {
    for (let r = 0; r < rows; r++) {
      const c = s - r;
      if (c < 0 || c >= cols) continue;
      const x = W / 2 + (c - r) * (cw / 2);
      const y = top + (c + r) * (ch / 2);
      if (x < -60 || x > W + 60) continue;
      const k = r * cols + c;
      const on = prog(frame, HIT + 8 + rand(k * 3.3) * T.bars(1.6), 14, ease.out);
      const flick = 0.8 + 0.2 * Math.sin(frame / (9 + rand(k) * 9) + k);
      const roof = shade(p.accent, -0.35);
      dots.push(
        <g key={k} transform={`translate(${x} ${y})`}>
          {/* a plot tile with a tiny cabin */}
          <path d="M0,-30 L60,0 L0,30 L-60,0 Z" fill={hexA(p.surface, 0.9)} stroke={hexA(p.accent, 0.4)} strokeWidth={1.5} />
          <path d="M-16,-4 L0,4 L0,-18 L-16,-26 Z" fill={shade(p.accent, -0.15)} />
          <path d="M0,4 L16,-4 L16,-26 L0,-18 Z" fill={p.accent} />
          <path d="M-18,-25 L0,-16 L0,-34 L-9,-44 Z" fill={roof} />
          <path d="M0,-16 L18,-25 L9,-44 L0,-34 Z" fill={shade(roof, 0.2)} />
          {/* lamp light spilling on the snow + halo */}
          <ellipse cx={-14} cy={10} rx={on * 34} ry={on * 14} fill={p.pop} opacity={on * 0.3 * flick} />
          <circle cx={-8} cy={-12} r={on * 30} fill={p.pop} opacity={on * 0.28 * flick} />
          <path d="M-13,-18 L-3,-13 L-3,-3 L-13,-8 Z" fill={on > 0.05 ? p.pop : shade(p.accent, -0.5)} opacity={0.6 + 0.4 * on * flick} />
          <path d="M3,-13 L13,-18 L13,-8 L3,-3 Z" fill={on > 0.05 ? p.pop : shade(p.accent, -0.3)} opacity={on > 0.05 ? 0.75 * flick : 0.5} />
        </g>,
      );
    }
  }
  return (
    <svg width={W} height={1920} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      {dots}
    </svg>
  );
}

function formatCount(n: number) {
  return Math.round(n).toLocaleString('en-US');
}

export default function ResidentsThankYou(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = isDark(p.background);
  const cx = W / 2;
  const hasPhoto = !!p.photo;

  // Counter rolls during bar 1 and lands on the downbeat.
  const roll = prog(frame, 16, HIT - 16, ease.inOutSoft);
  const value = p.count * roll;
  const cardIn = prog(frame, 4, 30, ease.out);
  const landPop = keys(frame, [HIT - 2, HIT + 4, HIT + 20], [1, 1.06, 1], [ease.out, ease.outSoft]);
  // After the hit the counter card moves up and shrinks to make room.
  const lift = prog(frame, HIT + 4, 26, ease.inOutSoft);
  const cardY = mix(720, 345, lift);
  const cardScale = mix(1, 0.74, lift) * landPop;

  const flash = keys(frame, [HIT - 1, HIT + 2, HIT + 26], [0, dark ? 0.35 : 0.7, 0], [ease.out, ease.outSoft]);
  const exit = prog(frame, END - 32, 32, ease.in);
  const breathe = 1 + Math.sin(frame / 50) * 0.01;

  const words = p.title.trim().split(/\s+/);
  const longest = Math.max(...words.map((w) => w.length));
  const TITLE = Math.min(hasPhoto ? 160 : 200, Math.floor(880 / (longest * (p.font === 'unbounded' ? 0.95 : 0.6))));
  const titleTop = hasPhoto ? 580 : 600;
  const titleH = TITLE * 0.95 * words.length;
  const photoTop = titleTop + titleH + 40;
  const photoSize = 250;
  const msgTop = hasPhoto ? photoTop + photoSize + 44 : titleTop + titleH + 70;
  const titleStyle = {
    position: 'absolute' as const,
    left: 0,
    width: W,
    top: titleTop,
    textAlign: 'center' as const,
    ...displayFace(p.font),
    fontSize: TITLE,
    lineHeight: 0.95,
    letterSpacing: p.font === 'unbounded' ? '-0.04em' : '-0.01em',
    textTransform: p.font === 'unbounded' ? ('uppercase' as const) : undefined,
  };

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, overflow: 'hidden', color: p.textColor, fontFamily: FONTS.sora }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.07 : 0.14, size: 40, y: -frame * 0.15, color: dark ? '255,255,255' : '23,36,46' }}
        lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)'}
        glows={[
          { x: cx, y: 700, size: 1500, color: hexA(p.accent2, dark ? 0.4 : 0.9), opacity: keys(frame, [0, HIT, HIT + 40, END], [0.6, 0.8, 1, 0.9]) },
          { x: cx, y: 1750, size: 1300, color: hexA(p.pop, dark ? 0.35 : 0.22), opacity: prog(frame, HIT, 120) },
        ]}
        grain={0}
        vignette={dark ? 0.45 : 0.1}
      />

      <AbsoluteFill style={{ opacity: 1 - exit, scale: String(breathe), filter: exit > 0.01 ? `blur(${exit * 10}px)` : undefined }}>
        {/* lamp field across the bottom third */}
        <div style={{ position: 'absolute', inset: 0, opacity: mix(0.45, 1, prog(frame, HIT - 10, 30)) * (hasPhoto ? 0.35 : 1), translate: `0 ${mix(80, 0, prog(frame, 0, 60, ease.out)) + Math.sin(frame / 60) * 6}px` }}>
          <LampField frame={frame} W={W} top={1500} p={p} />
        </div>

        {/* eyebrow */}
        <div
          style={{
            position: 'absolute',
            width: W,
            top: 130,
            textAlign: 'center',
            fontFamily: FONTS.spacemono,
            fontWeight: 700,
            fontSize: 34,
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            color: p.accent,
            opacity: prog(frame, 4, 24),
            translate: `0 ${mix(24, 0, prog(frame, 4, 30))}px`,
          }}
        >
          {p.eyebrow}
        </div>

        {/* frosted counter card */}
        <div
          style={{
            position: 'absolute',
            left: cx - 430,
            width: 860,
            top: cardY - 170,
            height: 340,
            borderRadius: 48,
            background: dark ? hexA('#FFFFFF', 0.06) : hexA(p.surface, 0.75),
            border: `2.5px solid ${dark ? hexA(p.textColor, 0.2) : '#17242E'}`,
            boxShadow: dark ? '0 30px 80px rgba(0,0,0,0.4)' : `10px 10px 0 #17242E, 0 40px 80px ${hexA(p.accent, 0.18)}`,
            backdropFilter: 'blur(18px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: cardIn,
            scale: String(mix(0.9, 1, cardIn) * cardScale),
            filter: cardIn < 1 ? `blur(${(1 - cardIn) * 12}px)` : undefined,
          }}
        >
          <div style={{ ...displayFace('unbounded'), fontSize: 150, lineHeight: 1, letterSpacing: '-0.05em', fontVariantNumeric: 'tabular-nums', color: p.accent }}>{formatCount(value)}</div>
          <div style={{ marginTop: 22, fontSize: 40, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ width: 16, height: 16, borderRadius: '50%', background: p.pop, boxShadow: `0 0 16px ${p.pop}` }} />
            {p.countLabel}
          </div>
        </div>

        {/* THANK YOU on the downbeat */}
        <SweepReveal frame={frame} start={TITLE_IN} dur={30} style={titleStyle}>
          {words.map((w, i) => (
            <div key={i} style={{ color: i === words.length - 1 ? p.accent : p.textColor }}>
              {w}
            </div>
          ))}
        </SweepReveal>
        <Glint frame={frame} start={SIGN + 10} dur={46} style={titleStyle}>
          {words.map((w, i) => (
            <div key={i}>{w}</div>
          ))}
        </Glint>

        {hasPhoto && (
          <div
            style={{
              position: 'absolute',
              left: cx - photoSize / 2,
              top: photoTop,
              width: photoSize,
              height: photoSize,
              borderRadius: 40,
              padding: 10,
              background: dark ? hexA('#FFFFFF', 0.08) : p.surface,
              border: `2.5px solid ${dark ? hexA(p.textColor, 0.2) : '#17242E'}`,
              boxShadow: dark ? '0 20px 60px rgba(0,0,0,0.45)' : '8px 8px 0 #17242E',
              rotate: `${mix(-8, -3, prog(frame, MSG - 10, 30, ease.backOut))}deg`,
              opacity: prog(frame, MSG - 10, 20),
              scale: String(mix(0.7, 1, prog(frame, MSG - 10, 28, ease.backOut))),
            }}
          >
            <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 30 }} />
          </div>
        )}

        <WordsIn
          text={p.message}
          frame={frame}
          start={MSG}
          stagger={3}
          style={{ position: 'absolute', left: 110, width: W - 220, top: msgTop, justifyContent: 'center', textAlign: 'center', fontSize: 48, lineHeight: 1.36, fontWeight: 600 }}
        />

        <div
          style={{
            position: 'absolute',
            width: W,
            top: msgTop + (hasPhoto ? 290 : 330),
            textAlign: 'center',
            fontFamily: FONTS.spacemono,
            fontSize: 34,
            letterSpacing: '0.06em',
            color: dark ? p.textColor : '#17242E',
            opacity: prog(frame, SIGN, 30) * 0.9,
            translate: `0 ${mix(20, 0, prog(frame, SIGN, 34))}px`,
          }}
        >
          {p.from}
        </div>
      </AbsoluteFill>

      <SnowBurst frame={frame} at={HIT} cx={cx} cy={720} count={140} color={dark ? p.accent2 : '#FFFFFF'} />
      {frame >= HIT && frame < HIT + 48 && (
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <circle cx={cx} cy={720} r={mix(500, 1000, ease.out((frame - HIT) / 48))} fill="none" stroke={p.accent} strokeWidth={mix(8, 1, (frame - HIT) / 48)} opacity={1 - (frame - HIT) / 48} />
        </svg>
      )}
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 720px, ${hexA('#FFFFFF', flash)} 0%, transparent 60%)`, pointerEvents: 'none' }} />
      <FilmOverlay grain={dark ? 0.05 : 0.035} vignette={dark ? 0.4 : 0.12} frame={frame} />
    </AbsoluteFill>
  );
}
