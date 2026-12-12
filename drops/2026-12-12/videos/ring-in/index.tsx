import type { CSSProperties } from 'react';
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Dust, FilmOverlay, Glint, SweepReveal, WordsIn, clamp, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Ring In Promo',
  category: 'promo',
  description:
    'Vertical promo for Housecall: a rotary phone rings on the beat, friends pop onto the party line with their chores, a shared sprint timer races to zero, a starburst hits “All clean.” and the CTA lands.',
  tags: ['promo', 'story', 'reel', 'app', 'call', 'cleaning', 'vertical'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120 frames. 4 bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  brand: text('Brand').default('Housecall'),
  eyebrow: text('Eyebrow').default('Clean together'),
  line1: text('Opening line').default('Chores go faster'),
  line2: text('Opening line (accent)').default('with a friend on.'),
  ringLine: text('Party-line title').default('Ring your people.'),
  friend1: text('Friend 1 · chore').default('Priya · dishes'),
  friend2: text('Friend 2 · chore').default('Theo · laundry'),
  friend3: text('Friend 3 · chore').default('Maya · floors'),
  sprintMinutes: text('Sprint length (mm:ss)').default('25:00'),
  doneLine: text('Done line').default('All clean.'),
  doneNote: text('Handwritten note').default('and we caught up!'),
  cta: text('Call to action').default('Start a Housecall, free'),
  url: text('Store line').default('iOS & Android · housecall.app'),
  screenshot: image('App screenshot (optional)').default(''),
  background: color('Background').default('#F4E9D8'),
  surface: color('Surface').default('#E6D3B3'),
  ink: color('Ink').default('#2E2A24'),
  accent: color('Accent').default('#D96C3D'),
  accent2: color('Cord / timer').default('#2C7873'),
  pop: color('Pop').default('#E9B44C'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'late-night': { background: '#2B1B2E', surface: '#45293F', ink: '#FFE9D6', accent: '#FF8E5E', accent2: '#5FB8AE', pop: '#FFD27F', line1: 'Midnight laundry', line2: 'is better shared.', doneNote: 'Theo fell asleep first' },
  matcha: { background: '#EEF1E6', surface: '#DCE3CC', ink: '#1E2A1A', accent: '#6A8D3A', accent2: '#C9A227', pop: '#E85D3F', ringLine: 'Call the flat.', friend3: 'Ines · bathroom' },
  bauhaus: { background: '#F2EBDD', surface: '#E4D9C4', ink: '#111111', accent: '#D9381E', accent2: '#1D4E9E', pop: '#F2B90F', line1: 'Move-out clean?', line2: 'Don’t go it alone.', doneLine: 'Deposit back.' },
};

type P = z.infer<typeof schema>;

const W = 1080;
const H = 1920;
const CX = W / 2;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
};

/** Mix a hex colour toward black (t < 0) or white (t > 0). */
function shade(hex: string, t: number) {
  const n = parseInt(hex.slice(1), 16);
  const to = t > 0 ? 255 : 0;
  const k = Math.abs(t);
  const ch = (v: number) => Math.round(v + (to - v) * k).toString(16).padStart(2, '0');
  return `#${ch((n >> 16) & 255)}${ch((n >> 8) & 255)}${ch(n & 255)}`;
}

function starburst(cx: number, cy: number, R: number, r: number, n = 8, rot = -Math.PI / 2) {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (i / (n * 2)) * Math.PI * 2;
    const k = i % 2 ? r : R;
    d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * k).toFixed(1)},${(cy + Math.sin(a) * k).toFixed(1)}`;
  }
  return d + 'Z';
}

/** Coiled phone cord between two points. */
function coil(x1: number, y1: number, x2: number, y2: number, loops: number, r: number) {
  const dx = x2 - x1, dy = y2 - y1;
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const N = loops * 18;
  let d = '';
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const a = t * loops * Math.PI * 2;
    const k = Math.min(1, t * 8, (1 - t) * 8);
    const along = -Math.sin(a) * r * 0.6 * k;
    const across = Math.cos(a) * r * k - r * k;
    d += `${i ? 'L' : 'M'}${(x1 + dx * t + ux * along + nx * across).toFixed(1)},${(y1 + dy * t + uy * along + ny * across).toFixed(1)}`;
  }
  return d;
}

/** Damped shake after a ring at `at`. */
const ringShake = (frame: number, at: number) => {
  const l = frame - at;
  if (l < 0 || l > 26) return 0;
  return Math.sin(l * 1.9) * Math.exp(-l / 9);
};

/** The mid-century rotary phone, flat with an offset ink shadow. viewBox 400 × 300. */
function PhoneArt({ p, ring, size, style }: { p: P; ring: number; size: number; style?: CSSProperties }) {
  const body = 'M62,272 C38,272 36,252 48,234 L112,122 C122,104 140,96 160,96 L240,96 C260,96 278,104 288,122 L352,234 C364,252 362,272 338,272 Z';
  const handset = 'M36,96 C34,58 70,40 104,50 L122,58 L278,58 L296,50 C330,40 366,58 364,96 C362,114 336,120 316,110 L298,100 L102,100 L84,110 C64,120 38,114 36,96 Z';
  const lift = Math.abs(ring) * 16;
  return (
    <svg viewBox="0 0 400 300" width={size} height={size * 0.75} style={{ overflow: 'visible', ...style }}>
      <g transform="translate(10 10)" fill={p.ink}>
        <path d={body} />
      </g>
      <path d={body} fill={p.accent} stroke={p.ink} strokeWidth={6} strokeLinejoin="round" />
      <path d="M70,250 L330,250" stroke={shade(p.accent, -0.25)} strokeWidth={6} strokeLinecap="round" />
      {/* dial */}
      <circle cx={200} cy={184} r={64} fill={p.background} stroke={p.ink} strokeWidth={6} />
      {Array.from({ length: 10 }, (_, i) => {
        const a = ((-230 + i * 28) * Math.PI) / 180;
        return <circle key={i} cx={200 + Math.cos(a) * 42} cy={184 + Math.sin(a) * 42} r={9} fill={p.surface} stroke={p.ink} strokeWidth={4} />;
      })}
      <circle cx={200} cy={184} r={18} fill={p.pop} stroke={p.ink} strokeWidth={5} />
      {/* handset rattles on the ring */}
      <g transform={`translate(0 ${-lift}) rotate(${ring * 7} 200 80)`}>
        <g transform="translate(10 10)">
          <path d={handset} fill={p.ink} />
        </g>
        <path d={handset} fill={shade(p.accent, -0.12)} stroke={p.ink} strokeWidth={6} strokeLinejoin="round" />
      </g>
    </svg>
  );
}

function Disc({ x, y, r, fill, label, p, scale = 1, ring = 0 }: { x: number; y: number; r: number; fill: string; label: string; p: P; scale?: number; ring?: number }) {
  if (scale <= 0.001) return null;
  const initial = (label.trim()[0] ?? '?').toUpperCase();
  const light = fill === p.pop || !isDark(fill);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, scale: String(scale), rotate: `${ring * 6}deg` }}>
      <div style={{ position: 'absolute', inset: 0, translate: `${r * 0.09}px ${r * 0.09}px`, borderRadius: '50%', background: p.ink }} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          background: fill,
          border: `${Math.max(4, r * 0.07)}px solid ${p.ink}`,
          display: 'grid',
          placeItems: 'center',
          fontFamily: FONTS.youngserif,
          fontSize: r * 1.05,
          lineHeight: 1,
          paddingTop: r * 0.08,
          color: light ? p.ink : '#FBF5EA',
        }}
      >
        {initial}
      </div>
      <div style={{ position: 'absolute', right: r * 0.02, top: r * 0.02, width: r * 0.42, height: r * 0.42, borderRadius: '50%', background: p.accent2, border: `${Math.max(3, r * 0.06)}px solid ${p.ink}` }} />
    </div>
  );
}

function Chip({ label, x, y, p, t, size = 44 }: { label: string; x: number; y: number; p: P; t: number; size?: number }) {
  if (!label || t <= 0) return null;
  const [name, chore] = label.split('·').map((s) => s.trim());
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        translate: `-50% ${mix(24, 0, t)}px`,
        opacity: clamp(t * 1.5),
        display: 'flex',
        gap: size * 0.4,
        alignItems: 'baseline',
        padding: `${size * 0.3}px ${size * 0.62}px`,
        borderRadius: 999,
        background: isDark(p.background) ? p.surface : '#FBF5EA',
        border: `4px solid ${p.ink}`,
        boxShadow: `6px 6px 0 ${p.ink}`,
        fontFamily: FONTS.familjen,
        fontWeight: 700,
        fontSize: size,
        color: p.ink,
        whiteSpace: 'nowrap',
      }}
    >
      {name}
      {chore && <span style={{ fontWeight: 400, opacity: 0.75 }}>{chore}</span>}
    </div>
  );
}

const parseClock = (s: string) => {
  const [m, sec] = s.split(':').map((v) => parseInt(v, 10));
  const total = (Number.isFinite(m) ? m : 25) * 60 + (Number.isFinite(sec) ? sec : 0);
  return total > 0 ? total : 1500;
};
const fmtClock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export default function RingIn(p: P) {
  const frame = useCurrentFrame();
  const { durationInFrames: END } = useVideoConfig();
  const dark = isDark(p.background);

  // Beat map
  const B1 = 0; // phone rings
  const B2 = T.bars(1); // party line
  const B3 = T.bars(2); // sprint
  const HIT = T.bars(2) + T.beats(3); // timer hits zero: starburst
  const B4 = T.bars(3); // CTA

  // Global: slow push + exit fade
  const push = mix(1, 1.04, prog(frame, 0, END, ease.inOutSoft));
  const exit = prog(frame, END - 22, 22, ease.in);
  const hitShake = frame >= HIT && frame < HIT + 20 ? Math.sin((frame - HIT) * 2.2) * Math.exp(-(frame - HIT) / 6) * 10 : 0;

  // ---- Scene A: the phone rings ----
  const aIn = prog(frame, 2, 26, ease.out);
  const aOut = prog(frame, B2 - 14, 18, ease.in);
  const ring = ringShake(frame, B1 + 8) + ringShake(frame, B1 + T.beat + 8) * 1.1 + ringShake(frame, B1 + T.beats(2) + 8) * 0.8;
  const phoneY = 640;

  // ---- Scene B: party line ----
  const bOn = frame >= B2 - 6 && frame < B3 + 10;
  const bOut = prog(frame, B3 - 12, 18, ease.in);
  const you = { x: CX, y: 840 };
  const friends = [
    { label: p.friend1, x: 250, y: 1190, c: p.accent, at: B2 + T.beats(0.5) },
    { label: p.friend2, x: 830, y: 1190, c: p.accent2, at: B2 + T.beats(1.5) },
    { label: p.friend3, x: CX, y: 1440, c: p.pop, at: B2 + T.beats(2.5) },
  ];

  // ---- Scene C: sprint ----
  const cIn = prog(frame, B3 - 4, 28, ease.out);
  const cOut = prog(frame, B4 - 10, 20, ease.in);
  const total = parseClock(p.sprintMinutes);
  const run = prog(frame, B3 + 14, HIT - (B3 + 14), ease.inOut);
  const left = total * (1 - run);
  const R = 300;
  const ringY = 820;
  const circ = 2 * Math.PI * R * 0.84;
  const flash = keys(frame, [HIT - 2, HIT + 3, HIT + 30], [0, 1, 0], [ease.out, ease.outSoft]);
  const burst = prog(frame, HIT, 26, ease.backOut);
  const shock = prog(frame, HIT, 50, ease.out);

  // ---- Scene D: CTA ----
  const dIn = prog(frame, B4 - 4, 30, ease.out);
  const ctaPop = prog(frame, B4 + T.beats(1), 22, ease.backOut);

  const headStyle: CSSProperties = { fontFamily: FONTS.youngserif, fontSize: 112, lineHeight: 1.02, letterSpacing: '-0.03em', textAlign: 'center' };

  return (
    <AbsoluteFill style={{ background: p.background, color: p.ink, overflow: 'hidden' }}>
      {/* paper: lift, Girard dot grid drifting up, kraft disc */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at 50% 42%, ${hexA('#FFFFFF', dark ? 0.05 : 0.5)} 0%, transparent 70%)` }} />
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(circle, ${hexA(p.ink, dark ? 0.14 : 0.11)} 2px, transparent 3px)`,
          backgroundSize: '54px 54px',
          backgroundPosition: `0px ${-frame * 0.3}px`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: CX - 470,
          top: 820 - 470,
          width: 940,
          height: 940,
          borderRadius: '50%',
          background: p.surface,
          scale: String(mix(0.9, 1, prog(frame, 0, 40)) * (1 + Math.sin(frame / 40) * 0.012)),
        }}
      />
      <Dust frame={frame} width={W} height={H} count={26} color={p.pop} seed={4} speed={0.7} opacity={0.6} maxSize={8} />

      <AbsoluteFill style={{ scale: String(push), translate: `${hitShake}px ${hitShake * 0.4}px`, opacity: 1 - exit }}>
        {/* Eyebrow, always on */}
        <div
          style={{
            position: 'absolute',
            top: 150,
            width: W,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 18,
            fontFamily: FONTS.familjen,
            fontWeight: 700,
            fontSize: 34,
            letterSpacing: '0.26em',
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
            opacity: prog(frame, 0, 24),
          }}
        >
          <span style={{ width: 22, height: 22, borderRadius: '50%', background: p.accent, border: `4px solid ${p.ink}`, opacity: 0.6 + 0.4 * Math.abs(Math.sin(frame / 15)) }} />
          {p.brand} · {p.eyebrow}
        </div>

        {/* ===== Scene A ===== */}
        {frame < B2 + 8 && (
          <>
            {/* bell lines */}
            <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
              {[-1, 1].map((s) =>
                [0, 1, 2].map((k) => {
                  const a = ((s < 0 ? 200 : -20) + s * -k * 22) * (Math.PI / 180);
                  const vis = clamp(Math.abs(ring) * 2);
                  const r1 = 300, r2 = 360 + Math.abs(ring) * 30;
                  return (
                    <line
                      key={`${s}${k}`}
                      x1={CX + Math.cos(a) * r1}
                      y1={phoneY - 20 + Math.sin(a) * r1 * 0.8}
                      x2={CX + Math.cos(a) * r2}
                      y2={phoneY - 20 + Math.sin(a) * r2 * 0.8}
                      stroke={p.ink}
                      strokeWidth={12}
                      strokeLinecap="round"
                      opacity={vis * (1 - aOut)}
                    />
                  );
                }),
              )}
            </svg>
            <div
              style={{
                position: 'absolute',
                left: CX - 300,
                top: phoneY - 225,
                width: 600,
                opacity: aIn * (1 - aOut),
                scale: String(mix(0.86, 1, aIn) * mix(1, 0.6, aOut)),
                translate: `${ring * 10}px ${mix(60, 0, aIn) + mix(0, 160, aOut)}px`,
              }}
            >
              <PhoneArt p={p} ring={ring} size={600} />
            </div>
            <div style={{ position: 'absolute', top: 1080, left: 80, width: W - 160, opacity: 1 - aOut, translate: `0 ${-aOut * 40}px` }}>
              <WordsIn text={p.line1} frame={frame} start={10} stagger={5} dur={22} rise={30} style={{ ...headStyle, justifyContent: 'center' }} />
              <WordsIn text={p.line2} frame={frame} start={T.beat + 4} stagger={5} dur={22} rise={30} style={{ ...headStyle, justifyContent: 'center', color: p.accent }} />
              <div
                style={{
                  fontFamily: FONTS.caveat,
                  fontWeight: 700,
                  fontSize: 66,
                  color: p.accent2,
                  textAlign: 'center',
                  marginTop: 40,
                  rotate: '-3deg',
                  opacity: prog(frame, T.beats(2.5), 18),
                }}
              >
                ring ring!
              </div>
            </div>
          </>
        )}

        {/* ===== Scene B ===== */}
        {bOn && (
          <div style={{ position: 'absolute', inset: 0, opacity: 1 - bOut, translate: `0 ${-bOut * 50}px` }}>
            <SweepReveal frame={frame} start={B2 + 2} dur={30} style={{ position: 'absolute', top: 300, width: W, ...headStyle }}>
              {p.ringLine}
            </SweepReveal>
            <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
              {friends.map((f, i) => {
                const t = prog(frame, f.at - 10, 24, ease.inOutSoft);
                const d = coil(you.x, you.y, f.x, f.y, 7, 20);
                return (
                  <path key={i} d={d} fill="none" stroke={p.accent2} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t} />
                );
              })}
            </svg>
            {/* you: the phone itself, at the hub of the party line */}
            {(() => {
              const s = prog(frame, B2 - 6, 22, ease.backOut);
              const rr = ringShake(frame, B2 + T.beats(3));
              return (
                <div style={{ position: 'absolute', left: you.x - 150, top: you.y - 150, width: 300, height: 300, scale: String(s) }}>
                  <div style={{ position: 'absolute', inset: 0, translate: '12px 12px', borderRadius: '50%', background: p.ink }} />
                  <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: dark ? p.surface : '#FBF5EA', border: `8px solid ${p.ink}`, display: 'grid', placeItems: 'center' }}>
                    <PhoneArt p={p} ring={rr} size={210} style={{ marginTop: 20 }} />
                  </div>
                  <div style={{ position: 'absolute', top: -30, left: 270, fontFamily: FONTS.caveat, fontWeight: 700, fontSize: 56, color: p.accent2, rotate: '8deg', whiteSpace: 'nowrap' }}>← you</div>
                </div>
              );
            })()}
            {friends.map((f, i) => {
              const s = prog(frame, f.at, 18, ease.backOut);
              return (
                <div key={i}>
                  {/* pop ring */}
                  <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
                    <circle cx={f.x} cy={f.y} r={110 + prog(frame, f.at, 30) * 110} fill="none" stroke={f.c} strokeWidth={6} opacity={frame >= f.at ? (1 - prog(frame, f.at, 30)) * 0.8 : 0} />
                  </svg>
                  <Disc x={f.x} y={f.y} r={104} fill={f.c} label={f.label} p={p} scale={s} />
                  <Chip label={f.label} x={f.x} y={f.y + 128} p={p} t={prog(frame, f.at + 6, 18)} />
                </div>
              );
            })}
          </div>
        )}

        {/* ===== Scene C ===== */}
        {frame >= B3 - 6 && frame < B4 + 14 && (
          <div style={{ position: 'absolute', inset: 0, opacity: cIn * (1 - cOut), scale: String(mix(0.92, 1, cIn) * mix(1, 0.9, cOut)) }}>
            <svg style={{ position: 'absolute', inset: 0, overflow: 'visible' }} width={W} height={H}>
              {/* starburst behind the ring on the hit */}
              <g transform={`translate(${CX} ${ringY}) rotate(${frame * 0.4}) scale(${burst})`}>
                <path d={starburst(0, 0, 500, 150, 8)} fill={p.pop} stroke={p.ink} strokeWidth={8} strokeLinejoin="round" />
              </g>
              <circle cx={CX} cy={ringY} r={R + 20 + shock * 420} fill="none" stroke={p.accent} strokeWidth={mix(14, 1, shock)} opacity={frame >= HIT ? (1 - shock) * 0.8 : 0} />
              {/* ring with offset shadow */}
              <circle cx={CX + 14} cy={ringY + 14} r={R} fill={p.ink} />
              <circle cx={CX} cy={ringY} r={R} fill={dark ? p.surface : '#FBF5EA'} stroke={p.ink} strokeWidth={8} />
              <circle cx={CX} cy={ringY} r={R * 0.84} fill="none" stroke={hexA(p.accent2, 0.18)} strokeWidth={34} />
              <circle
                cx={CX}
                cy={ringY}
                r={R * 0.84}
                fill="none"
                stroke={p.accent}
                strokeWidth={34}
                strokeLinecap="round"
                strokeDasharray={`${circ * Math.max(0.001, 1 - run)} ${circ}`}
                transform={`rotate(-90 ${CX} ${ringY})`}
              />
              {Array.from({ length: 12 }, (_, i) => {
                const a = (i / 12) * Math.PI * 2;
                const r1 = R * 0.62, r2 = R * (i % 3 ? 0.67 : 0.7);
                return <line key={i} x1={CX + Math.cos(a) * r1} y1={ringY + Math.sin(a) * r1} x2={CX + Math.cos(a) * r2} y2={ringY + Math.sin(a) * r2} stroke={p.ink} strokeWidth={6} strokeLinecap="round" />;
              })}
            </svg>
            <div style={{ position: 'absolute', top: ringY - 92, width: W, textAlign: 'center', fontFamily: FONTS.youngserif, fontSize: 150, lineHeight: 1, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}>
              {fmtClock(left)}
            </div>
            <div style={{ position: 'absolute', top: ringY + 80, width: W, textAlign: 'center', fontFamily: FONTS.caveat, fontWeight: 700, fontSize: 52, color: p.accent2 }}>
              {frame < HIT ? 'sprint together' : 'time!'}
            </div>
            {/* friends orbiting the ring */}
            {friends.map((f, i) => {
              const a = -Math.PI / 2 + (i / 3) * Math.PI * 2 + (frame - B3) * 0.012;
              return <Disc key={i} x={CX + Math.cos(a) * (R + 60)} y={ringY + Math.sin(a) * (R + 60)} r={58} fill={f.c} label={f.label} p={p} scale={prog(frame, B3 + i * 5, 18, ease.backOut)} />;
            })}
            {/* checklist ticks on beats */}
            <div style={{ position: 'absolute', top: 1270, left: 0, width: W, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
              {frame < HIT + 2 &&
                friends.map((f, i) => {
                  const done = prog(frame, B3 + T.beats(0.5 + i * 0.85), 12, ease.backOut);
                  const [name, chore] = f.label.split('·').map((s) => s.trim());
                  return (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 22, fontFamily: FONTS.familjen, fontSize: 48, opacity: prog(frame, B3 + i * 5, 18) }}>
                      <span style={{ width: 52, height: 52, borderRadius: 14, border: `5px solid ${p.ink}`, background: done > 0 ? p.accent2 : 'transparent', display: 'grid', placeItems: 'center', color: '#FBF5EA', fontSize: 40, fontWeight: 700 }}>
                        <span style={{ scale: String(done) }}>✓</span>
                      </span>
                      <span style={{ fontWeight: 700 }}>{name}</span>
                      <span style={{ textDecoration: done > 0.5 ? 'line-through' : 'none', textDecorationThickness: 4, opacity: 0.8 }}>{chore}</span>
                    </div>
                  );
                })}
            </div>
            {frame >= HIT && (
              <>
                <SweepReveal frame={frame} start={HIT + 2} dur={24} style={{ position: 'absolute', top: 1400, width: W, ...headStyle, fontSize: 150, color: p.ink }}>
                  {p.doneLine}
                </SweepReveal>
                <div style={{ position: 'absolute', top: 1580, width: W, textAlign: 'center', fontFamily: FONTS.caveat, fontWeight: 700, fontSize: 64, color: p.accent, rotate: '-3deg', opacity: prog(frame, HIT + 14, 16) }}>
                  {p.doneNote}
                </div>
              </>
            )}
          </div>
        )}

        {/* ===== Scene D: CTA ===== */}
        {frame >= B4 - 4 && (
          <div style={{ position: 'absolute', inset: 0, opacity: dIn }}>
            <SweepReveal frame={frame} start={B4} dur={30} style={{ position: 'absolute', top: 250, width: W, ...headStyle, fontSize: 170 }}>
              {p.brand}
            </SweepReveal>
            <Glint frame={frame} start={B4 + T.beats(2)} dur={36} style={{ position: 'absolute', top: 250, width: W, ...headStyle, fontSize: 170 }}>
              {p.brand}
            </Glint>
            {/* phone frame with the app (or a mini room UI) */}
            <div
              style={{
                position: 'absolute',
                left: CX - 250,
                top: 520,
                width: 500,
                height: 860,
                borderRadius: 64,
                background: p.ink,
                padding: 18,
                boxShadow: `18px 18px 0 ${hexA(p.ink, 0.25)}`,
                translate: `0 ${mix(120, 0, dIn) + Math.sin(frame / 30) * 6}px`,
                rotate: `${mix(6, -2, dIn)}deg`,
              }}
            >
              <div style={{ width: '100%', height: '100%', borderRadius: 48, overflow: 'hidden', background: dark ? p.surface : '#FBF5EA', position: 'relative' }}>
                {p.screenshot ? (
                  <Img src={p.screenshot} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <MiniRoom p={p} frame={frame} start={B4} />
                )}
              </div>
            </div>
            <div style={{ position: 'absolute', top: 1500, width: W, display: 'flex', justifyContent: 'center' }}>
              <div
                style={{
                  padding: '30px 56px',
                  borderRadius: 999,
                  background: p.accent,
                  color: '#FBF5EA',
                  border: `6px solid ${p.ink}`,
                  boxShadow: `10px 10px 0 ${p.ink}`,
                  fontFamily: FONTS.familjen,
                  fontWeight: 700,
                  fontSize: 54,
                  whiteSpace: 'nowrap',
                  scale: String(ctaPop),
                }}
              >
                {p.cta} →
              </div>
            </div>
            <div style={{ position: 'absolute', top: 1670, width: W, textAlign: 'center', fontFamily: FONTS.familjen, fontSize: 44, fontWeight: 500, opacity: prog(frame, B4 + T.beats(1.5), 20) }}>{p.url}</div>
          </div>
        )}
      </AbsoluteFill>

      {/* hit flash, multiplied warm light */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 43%, ${hexA(p.pop, flash * 0.9)} 0%, ${hexA(p.pop, flash * 0.35)} 35%, transparent 70%)`, mixBlendMode: dark ? 'screen' : 'multiply' }} />
      <FilmOverlay grain={0.06} vignette={dark ? 0.45 : 0.18} frame={frame} />
    </AbsoluteFill>
  );
}

/** A tiny in-app room screen for the phone mock when no screenshot is given. */
function MiniRoom({ p, frame, start }: { p: P; frame: number; start: number }) {
  const rows = [p.friend1, p.friend2, p.friend3];
  const cols = [p.accent, p.accent2, p.pop];
  return (
    <div style={{ position: 'absolute', inset: 0, padding: '64px 34px', fontFamily: FONTS.familjen, color: p.ink }}>
      <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', opacity: 0.7 }}>Room · live</div>
      <div style={{ fontFamily: FONTS.youngserif, fontSize: 54, lineHeight: 1.05, marginTop: 12 }}>Sunday Reset</div>
      <div style={{ marginTop: 30, borderRadius: 32, background: p.surface, padding: '28px 0', textAlign: 'center', border: `4px solid ${p.ink}` }}>
        <div style={{ fontFamily: FONTS.youngserif, fontSize: 96, lineHeight: 1 }}>{p.sprintMinutes}</div>
        <div style={{ fontFamily: FONTS.caveat, fontWeight: 700, fontSize: 36, color: p.accent2 }}>next sprint</div>
      </div>
      {rows.map((r, i) => {
        const t = prog(frame, start + 10 + i * 6, 20, ease.out);
        const [name, chore] = r.split('·').map((s) => s.trim());
        const bars = Array.from({ length: 4 }, (_, k) => 10 + Math.abs(Math.sin(frame / (6 + k) + i * 2 + rand(k))) * 22);
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 26, opacity: t, translate: `${mix(30, 0, t)}px 0` }}>
            <div style={{ width: 70, height: 70, borderRadius: '50%', background: cols[i], border: `4px solid ${p.ink}`, display: 'grid', placeItems: 'center', fontFamily: FONTS.youngserif, fontSize: 36, color: i === 2 ? p.ink : '#FBF5EA' }}>{(name?.[0] ?? '?').toUpperCase()}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 32, fontWeight: 700 }}>{name}</div>
              <div style={{ fontSize: 26, opacity: 0.7 }}>{chore}</div>
            </div>
            <div style={{ display: 'flex', gap: 5, alignItems: 'center', height: 36 }}>
              {bars.map((h, k) => (
                <div key={k} style={{ width: 7, height: h, borderRadius: 4, background: p.accent2 }} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
