import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, FilmOverlay, Glint, SweepReveal, WordsIn, bezierPoint, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Holiday Greeting',
  category: 'greeting',
  description:
    'Vertical season’s greeting from a product team: a voice command asks for the card, then a cursor draws the greeting in a huge editorial italic, sparkles burst, and a thank-you note and team sign-off rise through falling lilac snow.',
  tags: ['greeting', 'holiday', 'story', 'thank you', 'customers', 'vertical'],
};

// 60 fps, 120 BPM: 1 beat = 30 frames, 1 bar = 120. Four bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('Season’s greetings · 2026'),
  command: text('Voice command').default('Hey Sotto, wish everyone happy holidays'),
  line1: text('Greeting line 1').default('Happy'),
  line2: text('Greeting line 2 (italic)').default('holidays,'),
  recipient: text().default('dear early users.'),
  message: textarea().default('You handed us 1.2 million chores this year. Take a real break. We’ll mind the Mac.'),
  signature: text().default('Ana, Jun & the Sotto team'),
  photo: image('Team photo (optional)').default(''),
  background: color().default('#E9E3F5'),
  ink: color('Text').default('#231942'),
  accent: color().default('#5E4AE3'),
  accent2: color('Blush').default('#F49CBB'),
  pop: color('Spark').default('#2EC4B6'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'ink-gold': { background: '#0D0D0F', ink: '#F3EDE2', accent: '#C9A45C', accent2: '#6E6A62', pop: '#E8D9B5' },
  'new-year': {
    background: '#FFEDE1', ink: '#3D0E2A', accent: '#FF4F6D', accent2: '#FFB627', pop: '#7B2CBF',
    eyebrow: 'Happy new year · 2027', command: 'Hey Sotto, toast the new year for us', line1: 'Here’s to', line2: '2027,', recipient: 'friends of Sotto.',
    message: 'Fewer clicks, more of what matters. Thanks for building the year with us.',
  },
  'nordic-frost': { background: '#E9EEF1', ink: '#17242E', accent: '#2F6F8F', accent2: '#A7C4D4', pop: '#E4572E' },
};

type P = z.infer<typeof schema>;

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

const HIT = T.bars(1); // the greeting is drawn
const NOTE = T.bars(2); // message
const SIGN = T.bars(3); // sign-off

const sparkPath = (r: number) => `M0 ${-r} Q0 0 ${r} 0 Q0 0 0 ${r} Q0 0 ${-r} 0 Q0 0 0 ${-r}Z`;

export default function HolidayGreeting(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = lum(p.background) < 110;
  const hasPhoto = !!p.photo;
  const end = video.durationInFrames;

  // Layout: with a photo, the arch takes the top and everything shifts down.
  const L = hasPhoto
    ? { line1: 760, s1: 190, line2: 930, s2: 170, swoosh: 1110, recip: 1190, msg: 1280, sign: 1600 }
    : { line1: 640, s1: 270, line2: 880, s2: 230, swoosh: 1130, recip: 1240, msg: 1345, sign: 1650 };

  const pillIn = prog(frame, 6, 30, ease.out);
  const pillOut = prog(frame, HIT - 8, 20, ease.in);
  const typedN = Math.floor(clamp((frame - 22) / (HIT - 40)) * p.command.length);
  const flash = keys(frame, [HIT - 2, HIT + 3, HIT + 28], [0, 1, 0], [ease.out, ease.outSoft]);
  const push = mix(1, 1.05, prog(frame, HIT, end - HIT, ease.inOutSoft));
  const outro = prog(frame, end - 30, 30, ease.inOut);
  const draw = prog(frame, HIT, 42, ease.inOutSoft);

  // The cursor that "writes" the greeting rides the swoosh path.
  const swooshD = `M120 ${L.swoosh} C 330 ${L.swoosh - 70}, 620 ${L.swoosh + 50}, 940 ${L.swoosh - 30}`;
  const [cx, cy] = bezierPoint(draw, [120, L.swoosh], [330, L.swoosh - 70], [620, L.swoosh + 50], [940, L.swoosh - 30]);
  const cursorOn = frame >= HIT - 4 && frame < HIT + 70;

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink, fontFamily: FONTS.familjen }}>
      <Backdrop
        base={p.background}
        frame={frame}
        lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.6)'}
        grid={{ opacity: dark ? 0.05 : 0.09, size: 40, y: -frame * 0.15, color: dark ? '255,255,255' : '35,25,66' }}
        glows={[
          { x: W * 0.8, y: H * 0.22, size: 1300, color: hexA(p.accent2, dark ? 0.3 : 0.85), opacity: 0.7 + 0.2 * Math.sin(frame / 40) },
          { x: W * 0.1, y: H * 0.75, size: 1200, color: hexA(p.accent, dark ? 0.3 : 0.32), opacity: 0.7 },
          { x: W / 2, y: L.line1 + 150, size: mix(500, 1600, prog(frame, HIT, 50)), color: hexA(p.accent2, 0.9), opacity: frame >= HIT ? (1 - prog(frame, HIT, 50)) * 0.9 : 0 },
        ]}
        grain={0}
        vignette={dark ? 0.5 : 0.08}
      />

      {/* Lilac snow: falls with a little sway, never stops */}
      <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
        {Array.from({ length: 70 }, (_, i) => {
          const d = 0.35 + rand(i * 2.7) * 0.65;
          const y = ((rand(i * 5.1) * (H + 80) + frame * (0.9 + d * 1.8)) % (H + 80)) - 40;
          const x = rand(i * 9.3) * W + Math.sin(frame / (30 + d * 30) + i) * 14 * d;
          return <circle key={i} cx={x} cy={y} r={1.5 + d * 4.5} fill={i % 4 === 0 ? p.accent2 : dark ? p.ink : '#FFFFFF'} opacity={0.35 + d * 0.5} />;
        })}
      </svg>

      <AbsoluteFill style={{ scale: String(push), opacity: 1 - outro }}>
        {/* Eyebrow */}
        <div style={{ position: 'absolute', width: W, top: 150, textAlign: 'center', fontFamily: FONTS.spacemono, fontSize: 30, letterSpacing: '0.32em', textTransform: 'uppercase', color: p.accent, opacity: prog(frame, 4, 24) }}>
          {p.eyebrow}
        </div>

        {/* ── Bar 1: the voice command ── */}
        {frame < HIT + 14 && (
          <div style={{ position: 'absolute', inset: 0, opacity: pillIn * (1 - pillOut), translate: `0 ${mix(40, 0, pillIn) - pillOut * 80}px`, filter: pillOut > 0 ? `blur(${pillOut * 12}px)` : undefined }}>
            <div
              style={{
                position: 'absolute',
                left: 110,
                width: 860,
                top: 720,
                height: 120,
                borderRadius: 60,
                background: `linear-gradient(90deg, ${p.accent}, ${p.accent2})`,
                boxShadow: `0 30px 80px ${hexA(p.accent, 0.35)}`,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '0 40px',
                boxSizing: 'border-box',
              }}
            >
              <svg width={44} height={50} viewBox="0 0 40 44" style={{ marginRight: 20 }}>
                <rect x={13} y={2} width={14} height={26} rx={7} fill="#FFFFFF" />
                <path d="M6 20a14 14 0 0 0 28 0M20 34v8" stroke="#FFFFFF" strokeWidth={3.5} fill="none" strokeLinecap="round" />
              </svg>
              {Array.from({ length: 34 }, (_, i) => {
                const a = 0.15 + 0.85 * Math.abs(Math.sin(frame / 7 + i * 0.8) * Math.sin(frame / 12 + i * 0.4));
                return <div key={i} style={{ width: 8, height: 8 + a * 64, borderRadius: 4, background: '#FFFFFF', opacity: 0.55 + a * 0.45 }} />;
              })}
            </div>
            <div style={{ position: 'absolute', left: 100, right: 100, top: 900, textAlign: 'center', ...displayFace('instrument', { italic: true }), fontSize: 84, lineHeight: 1.08, letterSpacing: '-0.015em' }}>
              “{p.command.slice(0, typedN)}
              <span style={{ color: p.accent, fontStyle: 'normal', opacity: Math.floor(frame / 15) % 2 === 0 && typedN < p.command.length ? 1 : 0 }}>|</span>
              {typedN >= p.command.length ? '”' : ''}
            </div>
          </div>
        )}

        {/* ── Bar 2: the greeting is written ── */}
        {hasPhoto && frame >= HIT - 2 && (
          <div
            style={{
              position: 'absolute',
              left: (W - 440) / 2,
              top: 250,
              width: 440,
              height: 480,
              borderRadius: '220px 220px 28px 28px',
              overflow: 'hidden',
              border: `6px solid ${dark ? p.accent : '#FBF9FF'}`,
              boxShadow: `0 30px 80px ${hexA(p.ink, 0.25)}`,
              opacity: prog(frame, HIT + 4, 24),
              translate: `0 ${mix(50, 0, prog(frame, HIT + 4, 36)) + Math.sin(frame / 34) * 5}px`,
            }}
          >
            <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        )}
        {frame >= HIT - 2 && (
          <>
            <SweepReveal frame={frame} start={HIT + 2} dur={34} style={{ position: 'absolute', left: 0, width: W, top: L.line1, textAlign: 'center' }}>
              <div style={{ ...displayFace('instrument', { italic: false }), fontSize: L.s1, lineHeight: 1, letterSpacing: '-0.03em', color: p.ink, whiteSpace: 'nowrap' }}>{p.line1}</div>
            </SweepReveal>
            <SweepReveal frame={frame} start={HIT + 12} dur={36} style={{ position: 'absolute', left: 0, width: W, top: L.line2, textAlign: 'center' }}>
              <div style={{ ...displayFace('instrument', { italic: true }), fontSize: L.s2, lineHeight: 1, letterSpacing: '-0.03em', color: p.accent, whiteSpace: 'nowrap' }}>{p.line2}</div>
            </SweepReveal>
            <Glint frame={frame} start={SIGN + T.beat} dur={44} style={{ position: 'absolute', left: 0, width: W, top: L.line2, textAlign: 'center', ...displayFace('instrument', { italic: true }), fontSize: L.s2, lineHeight: 1, letterSpacing: '-0.03em' }}>
              {p.line2}
            </Glint>

            <svg style={{ position: 'absolute', inset: 0, overflow: 'visible' }} width={W} height={H}>
              {/* the swoosh the cursor draws, ending in a click ring */}
              <path d={swooshD} stroke={p.accent} strokeWidth={7} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${draw} 1`} />
              <circle cx={940} cy={L.swoosh - 30} r={mix(6, 30, prog(frame, HIT + 42, 22, ease.backOut))} fill="none" stroke={p.accent2} strokeWidth={5} opacity={prog(frame, HIT + 40, 6)} />
              <circle cx={940} cy={L.swoosh - 30} r={11} fill={p.pop} style={{ scale: String(prog(frame, HIT + 46, 16, ease.backOut)), transformOrigin: `940px ${L.swoosh - 30}px` }} />
              {cursorOn && (
                <path
                  transform={`translate(${cx} ${cy - 4}) scale(1.5)`}
                  d="M0 0 L0 34 L9 26 L16 41 L23 38 L16 23 L28 23 Z"
                  fill={p.ink}
                  stroke={dark ? p.background : '#FFFFFF'}
                  strokeWidth={2.4}
                  strokeLinejoin="round"
                  opacity={prog(frame, HIT - 4, 6) * (1 - prog(frame, HIT + 56, 14))}
                />
              )}
              {/* sparkle burst on the downbeat: arcs out with drag, hangs, drifts */}
              {Array.from({ length: 22 }, (_, i) => {
                const t = (frame - HIT) / FPS;
                if (t < 0) return null;
                const a = rand(i * 4.4) * Math.PI * 2;
                const v = 500 + rand(i * 8.1) * 700;
                // Start outside the type so sparks never sit on the letters.
                const dist = 300 + (v / 3) * (1 - Math.exp(-3 * t));
                const x = W / 2 + Math.cos(a) * dist;
                const y = L.line1 + L.s1 * 0.6 + Math.sin(a) * dist * 0.8 + t * t * 30;
                const life = 1 - prog(frame, HIT + 90 + (i % 5) * 20, 40, ease.in);
                const r = 10 + rand(i * 2.2) * 18;
                return (
                  <path key={i} d={sparkPath(r)} transform={`translate(${x} ${y}) rotate(${frame * (i % 2 ? 2 : -2)})`} fill={[p.accent2, p.accent, p.pop][i % 3]} opacity={life * clamp(t * 8)} />
                );
              })}
            </svg>
          </>
        )}

        {/* ── Bar 3: the note ── */}
        <div style={{ position: 'absolute', width: W, top: L.recip, textAlign: 'center', ...displayFace('instrument', { italic: true }), fontSize: 72, color: p.ink, opacity: prog(frame, NOTE - 6, 24), translate: `0 ${mix(26, 0, prog(frame, NOTE - 6, 30))}px` }}>
          {p.recipient}
        </div>
        <WordsIn
          text={p.message}
          frame={frame}
          start={NOTE + 10}
          stagger={3}
          style={{ position: 'absolute', left: 120, width: W - 240, top: L.msg, justifyContent: 'center', textAlign: 'center', fontSize: 50, lineHeight: 1.35, fontWeight: 500, color: hexA(p.ink, 0.86) }}
        />

        {/* ── Bar 4: the sign-off ── */}
        <div style={{ position: 'absolute', width: W, top: L.sign, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, opacity: prog(frame, SIGN, 24), translate: `0 ${mix(30, 0, prog(frame, SIGN, 34))}px` }}>
          <div style={{ width: mix(0, 160, prog(frame, SIGN + 6, 30, ease.inOutSoft)), height: 2, background: p.accent }} />
          <div style={{ ...displayFace('instrument', { italic: true }), fontSize: 64, color: p.ink, textAlign: 'center', padding: '0 80px' }}>— {p.signature}</div>
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 38%, ${hexA('#FFFFFF', flash * 0.9)} 0%, ${hexA(p.accent2, flash * 0.6)} 30%, transparent 62%)`, pointerEvents: 'none' }} />
      <FilmOverlay grain={0.05} vignette={dark ? 0.45 : 0.1} frame={frame} />
    </AbsoluteFill>
  );
}
