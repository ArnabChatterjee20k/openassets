import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, FilmOverlay, Glint, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: "You're Registered",
  category: 'greeting',
  description: 'Story-format registration greeting: "Hi Priya" rises, an admission ticket slides up into a spotlit arch and gets stamped ADMIT ONE on the beat, then the event title, date and an "Add to calendar" button.',
  tags: ['webinar', 'registration', 'greeting', 'confirmation', 'story', 'vertical', 'ticket'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  greeting: text().default('Hi Priya,'),
  subline: text().default('your seat is saved.'),
  eventLabel: text('Ticket label').default('Sala Live · No. 07'),
  title: text('Event title').default('The Pipeline Playbook'),
  when: text('Date & time').default('Thu 21 Jan · 11:00 ET'),
  seat: text('Seat / ref').default('Seat 0412'),
  stamp: text('Stamp').default('ADMIT ONE'),
  cta: text('Button').default('Add to calendar'),
  photo: image('Host photo or logo (optional)').default(''),
  background: color().default('#E9E3F5'),
  surface: color().default('#D6CCEC'),
  ink: color('Text').default('#231942'),
  accent: color().default('#5E4AE3'),
  light: color('Spotlight').default('#F49CBB'),
  pop: color('Sparkle').default('#2EC4B6'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  gala: { background: '#0D0D0F', surface: '#1C1C20', ink: '#F3EDE2', accent: '#C9A45C', light: '#E8D9B5', pop: '#E3173E', greeting: 'Dear Marcus,', subline: 'you’re on the list.', eventLabel: 'Annual Summit · Members', title: 'An Evening of Revenue', when: 'Fri 12 Feb · 18:30 GMT', seat: 'Table 9', stamp: 'VIP', cta: 'Save the date' },
  sorbet: { background: '#FFEDE1', surface: '#FFD3C2', ink: '#3D0E2A', accent: '#FF4F6D', light: '#FFB627', pop: '#7B2CBF', greeting: 'Hey Sam,', subline: 'you’re in for Day 3.', eventLabel: 'Launch Week', title: 'Launch Week Live', when: 'Wed 10 Mar · 9:00 PT', seat: 'Pass 3/5', cta: 'Set a reminder' },
  terracotta: { background: '#F1E4D3', surface: '#E5CDB2', ink: '#3B1F14', accent: '#C8553D', light: '#F2A541', pop: '#4F6D58', greeting: 'Hola Lucía,', subline: 'nos vemos pronto.', eventLabel: 'Taller en vivo', title: 'Ventas sin fricción', when: 'Jue 4 Mar · 17:00 CET', seat: 'Plaza 0088', stamp: 'ADMITIDA', cta: 'Añadir al calendario' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};
function mixHex(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')}`;
}

const STAMP = T.beats(3); // frame 90: stamp hits on beat 4
const TITLE = T.bars(1) + T.beats(1); // 150
const CTA = T.bars(2) + T.beats(1); // 270

/** Four-point sparkle path centred on 0,0 with radius r. */
const sparkle = (r: number) => `M0,${-r} Q${r * 0.14},${-r * 0.14} ${r},0 Q${r * 0.14},${r * 0.14} 0,${r} Q${-r * 0.14},${r * 0.14} ${-r},0 Q${-r * 0.14},${-r * 0.14} 0,${-r} Z`;

function Ticket({ p, frame }: { p: P; frame: number }) {
  const dark = isDark(p.background);
  const body = dark ? p.surface : '#FBF8FF';
  const W = 640;
  const H = 370;
  const notch = 34;
  const perfX = 452;
  const stampK = prog(frame, STAMP, 16, ease.snap);
  const stampOn = frame >= STAMP - 4;
  const initials = p.title
    .split(' ')
    .filter((w) => w.length > 2)
    .map((w) => w[0])
    .join('')
    .slice(0, 2);
  return (
    <div style={{ position: 'relative', width: W, height: H }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <defs>
          <mask id="yr-notch">
            <rect width={W} height={H} rx="26" fill="#fff" />
            <circle cx="0" cy={H / 2} r={notch} fill="#000" />
            <circle cx={W} cy={H / 2} r={notch} fill="#000" />
            <circle cx={perfX} cy="0" r="16" fill="#000" />
            <circle cx={perfX} cy={H} r="16" fill="#000" />
          </mask>
        </defs>
        <g transform="translate(12 12)" mask="url(#yr-notch)">
          <rect width={W} height={H} fill={p.ink} />
        </g>
        <g mask="url(#yr-notch)">
          <rect width={W} height={H} fill={body} />
          <rect x={perfX} width={W - perfX} height={H} fill={p.light} />
        </g>
        <rect width={W} height={H} rx="26" fill="none" stroke={p.ink} strokeWidth="4" mask="url(#yr-notch)" />
        <line x1={perfX} y1="24" x2={perfX} y2={H - 24} stroke={p.ink} strokeWidth="4" strokeDasharray="4 14" strokeLinecap="round" />
      </svg>
      {/* main body copy */}
      <div style={{ position: 'absolute', left: 56, top: 44, width: perfX - 90, color: p.ink }}>
        <div style={{ fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 24, letterSpacing: '0.2em', textTransform: 'uppercase', color: dark ? p.accent : p.accent, whiteSpace: 'nowrap' }}>{p.eventLabel}</div>
        <div style={{ ...displayFace('gloock'), fontSize: p.title.length > 22 ? 46 : 54, lineHeight: 1.02, marginTop: 16, letterSpacing: '-0.01em' }}>{p.title}</div>
        <div style={{ fontFamily: FONTS.spacemono, fontSize: 27, marginTop: 22, letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>{p.when}</div>
      </div>
      {/* stub: arch-cropped host photo or monogram, and the seat */}
      <div style={{ position: 'absolute', left: perfX + 30, top: 40, width: W - perfX - 60, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        <div style={{ width: 112, height: 136, borderRadius: '56px 56px 10px 10px', overflow: 'hidden', background: p.accent, border: `4px solid ${p.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...displayFace('gloock'), fontSize: 54, color: '#FBF8FF' }}>
          {p.photo ? <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
        </div>
        <div style={{ fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 22, letterSpacing: '0.1em', color: p.ink, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{p.seat}</div>
      </div>
      {/* the stamp slams on */}
      {stampOn && (
        <div
          style={{
            position: 'absolute',
            left: 170,
            top: 268,
            padding: '8px 22px',
            border: `5px solid ${p.accent}`,
            borderRadius: 12,
            fontFamily: FONTS.spacemono,
            fontWeight: 700,
            fontSize: 40,
            letterSpacing: '0.16em',
            color: p.accent,
            rotate: '-7deg',
            scale: String(mix(2.2, 1, stampK)),
            opacity: clamp(stampK * 3) * 0.92,
            mixBlendMode: dark ? 'screen' : 'multiply',
            whiteSpace: 'nowrap',
          }}
        >
          {p.stamp}
        </div>
      )}
    </div>
  );
}

export default function YoureRegistered(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const end = video.durationInFrames;
  const dark = isDark(p.background);

  const outro = prog(frame, end - 30, 30, ease.in);
  const push = mix(1, 1.04, prog(frame, 0, end, ease.inOutSoft));
  const shake = frame >= STAMP && frame < STAMP + 12 ? Math.sin((frame - STAMP) * 2.6) * (1 - (frame - STAMP) / 12) * 10 : 0;
  const flash = keys(frame, [STAMP - 1, STAMP + 2, STAMP + 26], [0, 0.7, 0], [ease.out, ease.outSoft]);

  // Arch geometry.
  const AW = 860;
  const AH = 900;
  const AX = (W - AW) / 2;
  const AY = 470;
  const archIn = prog(frame, 0, 46, ease.out);
  const ticketK = prog(frame, T.beats(1), 52, ease.out);
  const ticketY = mix(H + 100, AY + AH * 0.6, ticketK);
  const bob = Math.sin(frame / 34) * 6 * prog(frame, STAMP + 20, 40);

  const archPath = (i: number) => `M${i},${AH} L${i},${AW / 2} A${AW / 2 - i},${AW / 2 - i} 0 0 1 ${AW - i},${AW / 2} L${AW - i},${AH} Z`;
  const deep = mixHex(p.accent, '#000000', 0.45);

  const ctaK = prog(frame, CTA, 26, ease.backOut);
  const ctaStyle = {
    position: 'absolute' as const,
    left: 0,
    width: W,
    top: 1640,
    display: 'flex',
    justifyContent: 'center',
  };

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink }}>
      <AbsoluteFill style={{ scale: String(push), translate: `${shake * 0.5}px ${shake}px`, opacity: 1 - outro }}>
        <Backdrop
          base={p.background}
          frame={frame}
          grid={{ opacity: dark ? 0.08 : 0.16, size: 46, y: -frame * 0.15, color: dark ? '255,255,255' : '35,25,66' }}
          lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.6)'}
          glows={[
            { x: W / 2, y: AY + AH * 0.6, size: 1500, color: hexA(p.light, dark ? 0.4 : 0.6), opacity: 0.8 + 0.2 * Math.sin(frame / 45) },
            { x: W * 0.1, y: 200, size: 1000, color: hexA(p.accent, dark ? 0.3 : 0.18), opacity: 0.9 },
          ]}
          grain={0}
          vignette={dark ? 0.5 : 0.1}
        />

        {/* greeting */}
        <div style={{ position: 'absolute', left: 90, top: 150, width: W - 180 }}>
          <SweepReveal frame={frame} start={6} dur={36} style={{ ...displayFace('gloock'), fontSize: p.greeting.length > 12 ? 118 : 140, lineHeight: 1, letterSpacing: '-0.02em', color: p.ink }}>
            {p.greeting}
          </SweepReveal>
          <WordsIn text={p.subline} frame={frame} start={T.beats(1)} stagger={5} style={{ marginTop: 22, fontFamily: FONTS.syne, fontWeight: 700, fontSize: 58, lineHeight: 1.15, color: dark ? p.accent : p.accent }} />
        </div>

        {/* arch niche */}
        <div style={{ position: 'absolute', left: AX, top: AY, width: AW, height: AH, opacity: archIn, translate: `0 ${mix(60, 0, archIn)}px` }}>
          <svg viewBox={`0 0 ${AW} ${AH}`} width={AW} height={AH} style={{ overflow: 'visible' }}>
            <defs>
              <linearGradient id="yr-n" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={deep} />
                <stop offset="0.8" stopColor={p.accent} />
                <stop offset="1" stopColor={mixHex(p.accent, p.light, 0.4)} />
              </linearGradient>
              <linearGradient id="yr-beam" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ffffff" stopOpacity="0.8" />
                <stop offset="1" stopColor={p.light} stopOpacity="0.1" />
              </linearGradient>
              <filter id="yr-soft" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="14" />
              </filter>
              <clipPath id="yr-clip">
                <path d={archPath(70)} />
              </clipPath>
            </defs>
            <path d={archPath(0)} transform="translate(16 16)" fill={hexA(p.ink, dark ? 0.45 : 0.9)} />
            <path d={archPath(0)} fill={p.surface} stroke={p.ink} strokeWidth="4" />
            <path d={archPath(35)} fill={mixHex(p.surface, p.background, 0.5)} stroke={p.ink} strokeWidth="3" />
            <path d={archPath(70)} fill="url(#yr-n)" stroke={p.ink} strokeWidth="4" />
            <g clipPath="url(#yr-clip)">
              {Array.from({ length: 40 }, (_, i) => (
                <circle key={i} cx={90 + rand(i * 3.3) * 680} cy={(((rand(i * 7.1) * 900 - frame * (0.2 + rand(i) * 0.4)) % 900) + 900) % 900} r={1 + rand(i * 1.7) * 2.6} fill="#ffffff" opacity={0.2 + rand(i * 5.1) * 0.5} />
              ))}
              <polygon points={`${AW / 2 - 40},40 ${AW / 2 + 40},40 ${AW - 40},${AH} 40,${AH}`} fill="url(#yr-beam)" opacity={0.45 + 0.08 * Math.sin(frame / 40) + flash * 0.5} filter="url(#yr-soft)" style={{ mixBlendMode: 'screen' }} />
              <ellipse cx={AW / 2} cy={AH - 40} rx={330} ry={80} fill={p.light} opacity={0.55} filter="url(#yr-soft)" />
            </g>
          </svg>
        </div>

        {/* ticket rises into the arch */}
        <div style={{ position: 'absolute', left: (W - 652) / 2, top: ticketY - 185 + bob, rotate: `${mix(-14, -4, ticketK)}deg`, scale: '1.08' }}>
          <Ticket p={p} frame={frame} />
        </div>

        {/* sparkles bursting off the stamp, then drifting */}
        <svg style={{ position: 'absolute', inset: 0, overflow: 'visible' }} width={W} height={H}>
          {Array.from({ length: 14 }, (_, i) => {
            const t = (frame - STAMP) / FPS;
            if (t < 0) return null;
            const a = rand(i * 2.7) * Math.PI * 2;
            const v = 320 + rand(i * 4.1) * 380;
            const drag = 2.4;
            const d = (v * (1 - Math.exp(-drag * t))) / drag;
            const x = W / 2 + Math.cos(a) * d;
            const y = AY + AH * 0.6 + Math.sin(a) * d * 0.8 - t * 30;
            const s = (10 + rand(i * 9.2) * 18) * clamp(t * 6) * (0.7 + 0.3 * Math.sin(frame / 8 + i));
            const col = i % 3 === 0 ? p.pop : i % 3 === 1 ? p.light : '#FBF8FF';
            return <path key={i} d={sparkle(s)} transform={`translate(${x} ${y}) rotate(${frame * 0.8 + i * 30})`} fill={col} stroke={p.ink} strokeWidth={1.5} opacity={clamp(3.2 - t * 0.5)} />;
          })}
        </svg>

        {/* event title + date */}
        <div style={{ position: 'absolute', left: 90, width: W - 180, top: 1405, textAlign: 'center' }}>
          <div style={{ fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 44, letterSpacing: '0.12em', textTransform: 'uppercase', opacity: prog(frame, TITLE, 24), translate: `0 ${mix(20, 0, prog(frame, TITLE, 30))}px` }}>{p.when}</div>
        </div>

        <div style={{ ...ctaStyle, top: 1500, opacity: clamp(ctaK * 2), scale: String(mix(0.8, 1, ctaK)) }}>
          <div style={{ position: 'relative' }}>
            <span style={{ display: 'inline-block', padding: '26px 56px', borderRadius: 999, fontFamily: FONTS.syne, fontWeight: 800, fontSize: 52, color: isDark(p.accent) ? '#FBF8FF' : p.ink, background: p.accent, border: `4px solid ${p.ink}`, boxShadow: `10px 10px 0 ${p.ink}`, whiteSpace: 'nowrap' }}>{p.cta} →</span>
            <Glint frame={frame} start={CTA + T.beats(2)} dur={40} style={{ position: 'absolute', inset: 0, borderRadius: 999, background: 'linear-gradient(105deg, transparent, #fff, transparent)' }}>
              {' '}
            </Glint>
          </div>
        </div>

        <div style={{ position: 'absolute', left: 0, width: W, top: 1690, textAlign: 'center', fontFamily: FONTS.spacemono, fontSize: 36, letterSpacing: '0.2em', textTransform: 'uppercase', opacity: prog(frame, CTA + T.beats(3), 30) * 0.8 }}>
          — {p.eventLabel} —
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${AY + AH * 0.6}px, ${hexA('#ffffff', flash)} 0%, transparent 55%)`, mixBlendMode: 'screen', pointerEvents: 'none' }} />
      <FilmOverlay grain={0.045} vignette={dark ? 0.4 : 0.18} frame={frame} />
    </AbsoluteFill>
  );
}
