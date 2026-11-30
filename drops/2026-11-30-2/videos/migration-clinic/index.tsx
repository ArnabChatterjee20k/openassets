import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, SweepReveal, WordsIn, bezierPoint, clamp, displayFace, ease, hexA, keys, mix, prog, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Migration Clinic',
  category: 'event',
  description:
    'Webinar announcement for a live migration clinic: a copier scan bar wipes in the dusk, the title lands on the downbeat with a flash, agenda rows tick in on the beat, the host photo gets "scanned" in, and the save-a-seat CTA pops.',
  tags: ['event', 'webinar', 'live', 'announcement', 'saas', 'email'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120. Five bars = 10 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  eyebrow: text().default('Live clinic · Ep. 04'),
  title: text().default('Scanners back online.'),
  subtitle: text().default('Fix scan-to-email on Microsoft 365 in 30 minutes, live.'),
  date: text('Date').default('Thu · Dec 11'),
  time: text('Time').default('11:00 ET'),
  agenda1: text('Agenda 1').default('Why basic SMTP AUTH is going away'),
  agenda2: text('Agenda 2').default('Point 40 copiers at one relay'),
  agenda3: text('Agenda 3').default('Live Q&A with real devices'),
  host: text('Host name').default('Maya Rios'),
  hostRole: text('Host role').default('Head of Support, Tonerpost'),
  hostPhoto: image('Host photo (optional)').default(''),
  cta: text('Call to action').default('Save a seat · tonerpost.io/clinic'),
  background: color().default('#2B1B2E'),
  surface: color().default('#45293F'),
  textColor: color('Text').default('#FFE9D6'),
  accent: color('Scan light').default('#FF8E5E'),
  accent2: color('Alert').default('#E5487A'),
  pop: color('Sun').default('#FFD27F'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'msp-edition': {
    eyebrow: 'MSP office hours · Ep. 05',
    title: '400 printers, zero tickets.',
    subtitle: 'Bulk-migrate every client tenant off basic auth.',
    date: 'Tue · Jan 13',
    time: '14:00 GMT',
    agenda1: 'Per-tenant OAuth in one click',
    agenda2: 'Bulk SMTP settings by model',
    agenda3: 'Billing it as a project',
    host: 'Dev Okafor',
    hostRole: 'Partner Engineer, Tonerpost',
  },
  midcentury: { background: '#F4E9D8', surface: '#E6D3B3', textColor: '#2E2A24', accent: '#D96C3D', accent2: '#2C7873', pop: '#E9B44C' },
  cherry: { background: '#2A0A10', surface: '#3F1019', textColor: '#FFE8E0', accent: '#E3173E', accent2: '#F5C6AA', pop: '#F7B32B' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

const W = 1920;
const H = 1080;
const HIT = T.bars(1); // title lands on bar 2's downbeat
const AGENDA = T.bars(2);
const CTA = T.bars(3);
const EXIT = T.bars(5) - 44;
const SUN = { x: 1560, y: 770, r: 300 };

/** Glowing horizontal scan bar spanning `width`, centred on `y`. */
function ScanBar({ x, y, width, p, thick = 6 }: { x: number; y: number; width: number; p: P; thick?: number }) {
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y - thick * 8, width, height: thick * 16, background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${hexA(p.accent, 0.55)}, transparent 70%)`, mixBlendMode: 'screen' }} />
      <div style={{ position: 'absolute', left: x, top: y - thick / 2, width, height: thick, borderRadius: thick, background: `linear-gradient(90deg, transparent, ${p.accent} 12%, ${p.pop} 50%, ${p.accent} 88%, transparent)`, boxShadow: `0 0 ${thick * 4}px ${p.accent}` }} />
    </>
  );
}

/** The 70s striped sun that anchors the right side. */
function Sun({ frame, p, reveal }: { frame: number; p: P; reveal: number }) {
  const cx = SUN.x;
  const cy = SUN.y;
  const r = SUN.r;
  const breathe = 1 + Math.sin(frame / 50) * 0.01;
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      <defs>
        <linearGradient id="mc-sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.pop} />
          <stop offset="0.5" stopColor={p.accent} />
          <stop offset="1" stopColor={p.accent2} />
        </linearGradient>
        <clipPath id="mc-reveal">
          <rect x={0} y={0} width={W} height={reveal} />
        </clipPath>
      </defs>
      <g clipPath="url(#mc-reveal)" opacity={0.92}>
        <circle cx={cx} cy={cy} r={r * breathe} fill="url(#mc-sun)" />
        {[0, 1, 2, 3].map((i) => {
          const y = cy - 40 + i * 46 - ((frame * 0.4) % 46);
          return <rect key={i} x={cx - r - 10} y={y} width={r * 2 + 20} height={Math.max(2, 4 + ((y - cy + 60) / r) * 22)} fill={p.background} />;
        })}
      </g>
    </svg>
  );
}

function Envelope({ size, p }: { size: number; p: P }) {
  return (
    <svg width={size} height={size * 0.7} viewBox="-24 -17 48 34" style={{ overflow: 'visible' }}>
      <rect x={-22} y={-15} width={44} height={30} rx={4} fill={p.textColor} stroke={p.background} strokeWidth={2} />
      <path d="M-20 -13 L0 3 L20 -13" fill="none" stroke={p.background} strokeWidth={2.4} strokeLinejoin="round" />
      <circle cx={0} cy={3} r={4.5} fill={p.accent2} />
    </svg>
  );
}

export default function MigrationClinic(p: P) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const dark = isDark(p.background);

  // Intro wipe: the scan bar travels down and reveals the frame behind it.
  const wipeT = prog(frame, 0, 40, ease.inOutSoft);
  const wipeY = mix(-20, H + 20, wipeT);
  // Exit wipe: the bar sweeps down again and the frame above it falls back to the background.
  const exitT = prog(frame, EXIT, 40, ease.inOut);
  const exitY = mix(-20, H + 20, exitT);

  const flash = keys(frame, [HIT - 2, HIT + 2, HIT + 30], [0, 1, 0], [ease.out, ease.outSoft]);
  const shock = prog(frame, HIT, 70, ease.out);
  const push = mix(1, 1.04, prog(frame, HIT, EXIT - HIT, ease.inOutSoft));
  const shake = frame >= HIT && frame < HIT + 14 ? Math.sin(frame * 2.3) * (1 - (frame - HIT) / 14) * 6 : 0;

  const TITLE = p.title.length > 18 ? 150 : 180;
  const titleStyle = {
    position: 'absolute' as const,
    left: 120,
    top: 196,
    width: 1500,
    ...displayFace('climate'),
    fontSize: TITLE,
    lineHeight: 0.98,
    letterSpacing: '-0.02em',
    color: p.textColor,
  };

  const agenda = [p.agenda1, p.agenda2, p.agenda3].filter(Boolean);
  const hostIn = prog(frame, AGENDA, 50, ease.inOutSoft); // scan-in of the photo
  const hostCard = { x: 1300, y: 560, w: 480, h: 320 };
  const env = prog(frame, CTA, 70, ease.inOutSoft);
  const [ex, ey] = bezierPoint(env, [640, 1000], [1000, 920], [1220, 480], [2020, 140]);

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.familjen }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.06 : 0.1, size: 44, y: -frame * 0.15, color: dark ? '255,233,214' : '46,42,36' }}
        lift={dark ? 'rgba(255,200,160,0.05)' : 'rgba(255,255,255,0.5)'}
        glows={[
          { x: SUN.x, y: SUN.y, size: 1400, color: hexA(p.accent, 0.35), opacity: 0.6 + 0.2 * Math.sin(frame / 40) + flash * 0.4 },
          { x: 200, y: 1000, size: 1200, color: hexA(p.accent2, 0.3), opacity: 0.6 },
        ]}
        grain={0}
        vignette={dark ? 0.5 : 0.1}
      />

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px ${shake * 0.4}px` }}>
        <Sun frame={frame} p={p} reveal={wipeY} />
        {/* Dunes / horizon with the scan-light line */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <path d={`M0 ${H - 150} C 400 ${H - 190}, 800 ${H - 120}, 1200 ${H - 150} S 1700 ${H - 200}, ${W} ${H - 160} L ${W} ${H} L 0 ${H} Z`} fill={p.surface} opacity={Math.min(1, wipeT * 2)} />
          <rect x={0} y={H - 154} width={W * prog(frame, 20, 60, ease.out)} height={3} fill={p.accent} opacity={0.7} />
        </svg>
        <Dust frame={frame} width={width} height={height} count={50} color={p.pop} seed={4} speed={0.7} opacity={0.35} maxSize={5} />

        {/* Shockwave from the sun on the hit */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <circle cx={SUN.x} cy={SUN.y} r={SUN.r + 20 + shock * 900} fill="none" stroke={p.pop} strokeWidth={mix(8, 1, shock)} opacity={frame >= HIT ? (1 - shock) * 0.7 : 0} />
        </svg>
        <Streaks frame={frame} start={HIT} dur={46} direction="out" count={140} width={W} height={H} cx={SUN.x} cy={SUN.y} seed={9} intensity={0.9} color={p.accent} highlight={p.pop} />

        {/* Eyebrow */}
        <div
          style={{
            position: 'absolute',
            left: 120,
            top: 112,
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            fontFamily: FONTS.spacemono,
            fontSize: 30,
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            color: dark ? p.accent : p.textColor,
            opacity: prog(frame, 24, 24),
            translate: `${mix(-30, 0, prog(frame, 24, 30))}px 0`,
          }}
        >
          <span style={{ width: 18, height: 18, borderRadius: '50%', background: p.accent2, boxShadow: `0 0 ${12 + 10 * Math.abs(Math.sin(frame / 15))}px ${p.accent2}` }} />
          {p.eyebrow}
        </div>

        {/* Date chip, right-anchored, pops on beat 3 */}
        <div
          style={{
            position: 'absolute',
            right: 120,
            top: 96,
            display: 'flex',
            gap: 0,
            fontFamily: FONTS.spacemono,
            fontSize: 34,
            fontWeight: 700,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            scale: String(prog(frame, T.beats(2), 22, ease.backOut)),
            transformOrigin: 'right center',
            boxShadow: `8px 8px 0 ${p.accent2}`,
          }}
        >
          <span style={{ padding: '16px 24px', background: p.textColor, color: p.background }}>{p.date}</span>
          <span style={{ padding: '16px 24px', background: p.accent, color: dark ? p.background : '#FFFFFF' }}>{p.time}</span>
        </div>

        {/* Title on the downbeat */}
        {frame >= HIT - 2 && (
          <>
            <SweepReveal frame={frame} start={HIT} dur={30} blur={18} angle={180} style={titleStyle}>
              <span style={{ textShadow: `${TITLE * 0.045}px ${TITLE * 0.045}px 0 ${p.accent}` }}>{p.title}</span>
            </SweepReveal>
            <Glint frame={frame} start={CTA + T.beat} dur={44} style={titleStyle}>
              {p.title}
            </Glint>
          </>
        )}
        <WordsIn
          text={p.subtitle}
          frame={frame}
          start={HIT + 30}
          stagger={3}
          style={{ position: 'absolute', left: 124, top: 196 + TITLE * 0.98 * 2 + 30, width: 1100, fontSize: 46, fontWeight: 500, opacity: 0.9 }}
        />

        {/* Agenda: one row per beat */}
        {agenda.map((a, i) => {
          const at = AGENDA + i * T.beat;
          const t = prog(frame, at, 24, ease.out);
          const tick = prog(frame, at + 6, 16, ease.out);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 120,
                top: 640 + i * 92,
                display: 'flex',
                alignItems: 'center',
                gap: 26,
                opacity: t,
                translate: `${mix(-40, 0, t)}px 0`,
                filter: t < 1 ? `blur(${(1 - t) * 8}px)` : undefined,
              }}
            >
              <span style={{ fontFamily: FONTS.spacemono, fontSize: 30, color: dark ? p.accent : p.textColor, width: 64 }}>{`0${i + 1}`}</span>
              <svg width={44} height={44} viewBox="0 0 44 44">
                <circle cx={22} cy={22} r={20} fill={p.pop} />
                <path d="M12 23 L19 30 L32 15" fill="none" stroke={p.background} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={34} strokeDashoffset={34 * (1 - tick)} />
              </svg>
              <span style={{ fontSize: 46, fontWeight: 500, whiteSpace: 'nowrap' }}>{a}</span>
            </div>
          );
        })}

        {/* Host card: the photo is scanned in, bar and all */}
        <div style={{ position: 'absolute', left: hostCard.x, top: hostCard.y, width: hostCard.w, opacity: frame >= AGENDA ? 1 : 0 }}>
          <div
            style={{
              position: 'relative',
              width: hostCard.w,
              height: hostCard.h,
              borderRadius: 10,
              overflow: 'hidden',
              background: p.surface,
              boxShadow: `14px 14px 0 ${p.accent2}, 0 40px 80px rgba(0,0,0,0.35)`,
              clipPath: `inset(0 0 ${(1 - hostIn) * 100}% 0)`,
            }}
          >
            {p.hostPhoto ? (
              <Img src={p.hostPhoto} style={{ width: '100%', height: '100%', objectFit: 'cover', scale: String(mix(1.08, 1, prog(frame, AGENDA, 200, ease.out))) }} />
            ) : (
              <div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', background: `linear-gradient(160deg, ${p.surface}, ${p.background})` }}>
                <span style={{ ...displayFace('climate'), fontSize: 170, color: p.accent, textShadow: `8px 8px 0 ${p.accent2}` }}>
                  {p.host
                    .split(' ')
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)}
                </span>
              </div>
            )}
            {/* toner duotone wash */}
            <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, transparent 50%, ${hexA(p.background, 0.55)})` }} />
          </div>
          {hostIn > 0 && hostIn < 1 && <ScanBar x={-30} y={hostCard.h * hostIn} width={hostCard.w + 60} p={p} thick={6} />}
          <div style={{ marginTop: 34, fontSize: 50, fontWeight: 700, opacity: prog(frame, AGENDA + 30, 24), translate: `0 ${mix(16, 0, prog(frame, AGENDA + 30, 30))}px` }}>{p.host}</div>
          <div style={{ marginTop: 4, fontFamily: FONTS.spacemono, fontSize: 26, letterSpacing: '0.01em', whiteSpace: 'nowrap', opacity: prog(frame, AGENDA + 36, 24) * 0.8 }}>{p.hostRole}</div>
        </div>

        {/* A sent envelope streaks across on the CTA bar */}
        {env > 0 && env < 1 && (
          <div style={{ position: 'absolute', left: ex - 60, top: ey - 42, rotate: `${mix(10, -18, env)}deg`, filter: `drop-shadow(-30px 10px 18px ${hexA(p.accent, 0.6)})` }}>
            <Envelope size={120} p={p} />
          </div>
        )}

        {/* CTA */}
        <div
          style={{
            position: 'absolute',
            left: 120,
            top: 930,
            padding: '20px 34px',
            fontSize: 40,
            fontWeight: 700,
            color: dark ? p.background : '#FFFFFF',
            background: dark ? p.accent : p.textColor,
            boxShadow: `8px 8px 0 ${dark ? p.pop : p.accent}`,
            borderRadius: 8,
            whiteSpace: 'nowrap',
            scale: String(prog(frame, CTA, 24, ease.backOut)),
            transformOrigin: 'left center',
            opacity: clamp(prog(frame, CTA, 8)),
          }}
        >
          {p.cta} →
        </div>
      </AbsoluteFill>

      {/* Intro wipe: the unrevealed part of the frame stays background colour */}
      {wipeT < 1 && <div style={{ position: 'absolute', left: 0, right: 0, top: wipeY, bottom: 0, background: p.background }} />}
      {wipeT > 0 && wipeT < 1 && <ScanBar x={0} y={wipeY} width={W} p={p} thick={8} />}
      {/* Exit wipe */}
      {exitT > 0 && <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: exitY, background: p.background }} />}
      {exitT > 0 && exitT < 1 && <ScanBar x={0} y={exitY} width={W} p={p} thick={8} />}

      <AbsoluteFill style={{ background: `radial-gradient(circle at 81% 71%, ${hexA(p.pop, flash * 0.9)} 0%, ${hexA(p.accent, flash * 0.5)} 25%, transparent 60%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.06} vignette={dark ? 0.4 : 0.1} frame={frame} />
    </AbsoluteFill>
  );
}
