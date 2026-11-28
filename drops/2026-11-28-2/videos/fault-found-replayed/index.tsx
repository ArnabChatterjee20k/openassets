import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, SweepReveal, WordsIn, clamp, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Fault Found & Replayed',
  category: 'tech',
  description:
    'Tech explainer for a deterministic simulator: a million runs fill a grid on the beat, one cell flips orange (the fault), a seeded timeline rewinds and replays to the exact millisecond, the fix turns it blue, then the CTA.',
  tags: ['tech', 'devtools', 'simulation', 'testing', 'explainer', 'product'],
};

const FPS = 60;
const T = tempo(FPS, 120); // 1 beat = 30 frames, 1 bar = 120
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  eyebrow: text().default('Coldrun · Simulation report'),
  runs: text('Runs simulated').default('1,204,388'),
  seed: text('Seed').default('0x5F3A'),
  fault: text('Fault found').default('Network partition'),
  faultTime: text('Fault timestamp').default('03:12.441'),
  replayWord: text('Replay word').default('REPLAY'),
  replayLine: text('Replay line').default('Same seed. Same bug. Every time.'),
  verifyWord: text('Verify word').default('VERIFIED'),
  fixLine: text('Fix line').default('Patched, then re-run across 1,204,388 scenarios.'),
  product: text('Product name').default('COLDRUN'),
  tagline: text().default('Deterministic simulation for mission-critical software'),
  cta: text('Call to action').default('coldrun.dev/start'),
  screenshot: image('Logo or screenshot (optional)').default(''),
  background: color().default('#E9EEF1'),
  surface: color('Panels').default('#F6F9FB'),
  ink: color('Text').default('#17242E'),
  accent: color().default('#2F6F8F'),
  accent2: color('Passing runs').default('#A7C4D4'),
  pop: color('Fault').default('#E4572E'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'night-shift': { background: '#101B23', surface: '#1B2C38', ink: '#E9EEF1', accent: '#7FC4E4', accent2: '#2F6F8F', pop: '#FF6B3D' },
  'deep-sea': { background: '#021B26', surface: '#06303F', ink: '#E6FFFA', accent: '#2EF2C4', accent2: '#1B7FA6', pop: '#FF7A59', fault: 'Clock skew', faultTime: '07:44.019', seed: '0x91C2' },
  riso: { background: '#F4EFE6', surface: '#FBF8F2', ink: '#1F2A6B', accent: '#0078BF', accent2: '#9CC8E6', pop: '#FF48B0', fault: 'Disk full on replica 2' },
};

type P = z.infer<typeof schema>;

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

// Beat map
const HIT = T.bars(1); // 120: the fault cell flips
const REPLAY = T.bars(2); // 240: rewind + replay
const FIX = T.bars(3); // 360: verified
const OUTRO = T.bars(4); // 480: CTA
const END = T.bars(5);

// Run grid geometry
const COLS = 26;
const ROWS = 13;
const CELL = 32;
const GX = 970;
const GY = 400;
const FAIL_C = 18;
const FAIL_R = 5;

/** 0..1 envelope: in over `inD` frames from `a`, out over `outD` frames ending at `b`. */
const env = (f: number, a: number, b: number, inD = 16, outD = 14) => Math.min(prog(f, a, inD, ease.out), 1 - prog(f, b - outD, outD, ease.in));

function RunGrid({ f, p }: { f: number; p: P }) {
  const vis = 1 - prog(f, REPLAY - 4, 16, ease.in);
  if (vis <= 0) return null;
  const dim = prog(f, HIT + 10, 30, ease.inOut);
  const shades = [p.accent2, hexA(p.accent2, 0.7), hexA(p.accent2, 0.5), hexA(p.accent, 0.5)];
  const fx = GX + FAIL_C * CELL + CELL / 2;
  const fy = GY + FAIL_R * CELL + CELL / 2;
  const ring = prog(f, HIT, 50, ease.out);
  const ring2 = prog(f, HIT + 8, 60, ease.out);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: vis, filter: vis < 1 ? `blur(${(1 - vis) * 12}px)` : undefined }}>
      <svg style={{ position: 'absolute', inset: 0 }} width={1920} height={1080}>
        {Array.from({ length: COLS * ROWS }, (_, i) => {
          const c = Math.floor(i / ROWS);
          const r = i % ROWS;
          // Cells fill column by column across the first bar, on a slight per-cell jitter.
          const at = 8 + (c / COLS) * (HIT - 30) + rand(i * 2.3) * 10;
          const t = prog(f, at, 14, ease.backOut);
          if (t <= 0) return null;
          const fail = c === FAIL_C && r === FAIL_R;
          const isFail = fail && f >= HIT;
          const s = (isFail ? 1 + keys(f, [HIT, HIT + 6, HIT + 24], [0, 0.45, 0.12], [ease.out, ease.outSoft]) : 1) * clamp(t * 1.1, 0, 1.15);
          const fill = isFail ? p.pop : shades[Math.floor(rand(i * 3.7 + 1) * (rand(i * 1.3) > 0.9 ? 4 : 3))];
          const x = GX + c * CELL + CELL / 2;
          const y = GY + r * CELL + CELL / 2;
          const sz = CELL * 0.78 * s;
          return <rect key={i} x={x - sz / 2} y={y - sz / 2} width={sz} height={sz} rx={sz * 0.18} fill={fill} opacity={isFail ? 1 : 1 - dim * 0.55} />;
        })}
        {f >= HIT && (
          <>
            <circle cx={fx} cy={fy} r={CELL * 0.9 + ring * 420} fill="none" stroke={p.pop} strokeWidth={mix(8, 0.5, ring)} opacity={(1 - ring) * 0.8} />
            <circle cx={fx} cy={fy} r={CELL * 0.9 + ring2 * 260} fill="none" stroke={p.pop} strokeWidth={mix(3, 0.5, ring2)} opacity={(1 - ring2) * 0.6} />
            <circle cx={fx} cy={fy} r={CELL * (0.95 + Math.sin(f / 9) * 0.06)} fill="none" stroke={p.pop} strokeWidth={4} opacity={prog(f, HIT + 6, 10)} />
          </>
        )}
      </svg>
      {/* fault callout */}
      <div
        style={{
          position: 'absolute',
          right: 1920 - (fx + CELL * 0.7),
          top: fy - CELL * 1.2 - 118,
          padding: '18px 26px',
          borderRadius: 14,
          background: p.ink,
          color: lum(p.ink) > 140 ? p.background : '#F6F9FB',
          fontFamily: FONTS.spacemono,
          whiteSpace: 'nowrap',
          boxShadow: `0 20px 50px ${hexA('#000000', 0.22)}`,
          opacity: prog(f, HIT + 10, 12),
          scale: String(mix(0.85, 1, prog(f, HIT + 10, 22, ease.backOut))),
          transformOrigin: 'right bottom',
        }}
      >
        <div style={{ fontSize: 26, letterSpacing: '0.18em', color: p.pop, fontWeight: 700 }}>● FAULT · SEED {p.seed}</div>
        <div style={{ fontSize: 40, fontWeight: 700, marginTop: 6 }}>
          {p.fault} @ {p.faultTime}
        </div>
      </div>
    </div>
  );
}

function Counter({ f, p }: { f: number; p: P }) {
  const vis = 1 - prog(f, REPLAY - 4, 16, ease.in);
  if (vis <= 0) return null;
  const total = parseInt(p.runs.replace(/\D/g, ''), 10) || 0;
  const n = Math.round(total * prog(f, 6, HIT - 10, ease.inOutSoft));
  const sep = p.runs.includes(',') ? 'en-US' : 'de-DE';
  const inT = prog(f, 0, 24, ease.out);
  return (
    <div style={{ position: 'absolute', left: 120, top: 430, width: 760, opacity: inT * vis, translate: `0 ${mix(30, 0, inT)}px` }}>
      <div style={{ fontFamily: FONTS.spacemono, fontSize: 30, letterSpacing: '0.3em', color: p.accent, fontWeight: 700 }}>RUNS SIMULATED</div>
      <div style={{ fontFamily: FONTS.syne, fontWeight: 700, fontSize: 104, letterSpacing: '-0.04em', lineHeight: 1.05, marginTop: 10, color: p.ink, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{n.toLocaleString(sep)}</div>
      <div style={{ fontFamily: FONTS.spacemono, fontSize: 30, color: p.ink, opacity: 0.7, marginTop: 16, letterSpacing: '0.06em' }}>
        seed sweep · {Math.round(mix(0, 64, prog(f, 6, HIT - 10)))} workers
      </div>
      <div
        style={{
          marginTop: 40,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 16,
          padding: '16px 28px',
          borderRadius: 999,
          background: hexA(p.pop, 0.12),
          border: `2px solid ${p.pop}`,
          fontFamily: FONTS.spacemono,
          fontWeight: 700,
          fontSize: 34,
          color: p.ink,
          opacity: prog(f, HIT + 16, 12),
          scale: String(mix(0.7, 1, prog(f, HIT + 16, 22, ease.backOut))),
          transformOrigin: 'left center',
        }}
      >
        <span style={{ width: 18, height: 18, borderRadius: '50%', background: p.pop }} />1 failure found
      </div>
    </div>
  );
}

/** The replay: three service lanes with message traffic, a playhead that rewinds then replays to the fault. */
function Timeline({ f, p }: { f: number; p: P }) {
  const vis = env(f, REPLAY + 2, OUTRO + 10, 20, 18);
  if (vis <= 0) return null;
  const L = 200;
  const R = 1720;
  const lanes = ['API', 'QUEUE', 'DB'];
  const ly = (i: number) => 600 + i * 110;
  const faultU = 0.74;
  // playhead: starts at the fault (where we found it), rewinds to 0, replays forward to the fault.
  // After the fix, the verification run carries on past the fault to the end of the trace.
  const u =
    f < REPLAY + 40
      ? mix(faultU, 0, prog(f, REPLAY + 10, 30, ease.inOut))
      : f < FIX + 30
        ? mix(0, faultU, prog(f, REPLAY + 46, 64, ease.inOutSoft))
        : mix(faultU, 1, prog(f, FIX + 30, 80, ease.inOutSoft));
  const px = mix(L, R, u);
  const fixed = f >= FIX + 12;
  const fxX = mix(L, R, faultU);
  const totalMs = 3 * 60000 + 12441;
  const ms = Math.round(Math.min(u, faultU) / faultU * totalMs + Math.max(0, u - faultU) * 4 * 60000);
  const stamp = `${String(Math.floor(ms / 60000)).padStart(2, '0')}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')}.${String(ms % 1000).padStart(3, '0')}`;
  const msgs = Array.from({ length: 22 }, (_, i) => {
    let uu = 0.03 + (i / 22) * 0.93 + rand(i * 4.1) * 0.02;
    if (Math.abs(uu - faultU) < 0.035) uu += 0.07; // keep the fault mark clear
    uu = Math.min(uu, 0.98);
    const a = Math.floor(rand(i * 2.9) * 3);
    const b = (a + 1 + Math.floor(rand(i * 6.3) * 2)) % 3;
    return { x: mix(L, R, uu), a, b };
  });
  const landed = f >= REPLAY + 108;
  const land = prog(f, REPLAY + 108, 30, ease.out);
  const check = prog(f, FIX + 12, 24, ease.backOut);
  const mark = fixed ? p.accent : p.pop;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: vis, translate: `0 ${mix(40, 0, vis)}px` }}>
      <div style={{ position: 'absolute', left: L - 60, top: 530, width: R - L + 120, height: 380, borderRadius: 28, background: hexA(p.surface, 0.85), border: `1px solid ${hexA(p.ink, 0.1)}`, boxShadow: `0 30px 80px ${hexA(p.accent, 0.16)}` }} />
      <svg style={{ position: 'absolute', inset: 0 }} width={1920} height={1080}>
        {lanes.map((_, i) => (
          <line key={i} x1={L} x2={R} y1={ly(i)} y2={ly(i)} stroke={hexA(p.ink, 0.18)} strokeWidth={2} strokeDasharray="2 10" strokeLinecap="round" />
        ))}
        {msgs.map((m, i) => {
          const lit = px >= m.x;
          return (
            <g key={i} opacity={lit ? 1 : 0.35}>
              <line x1={m.x} y1={ly(m.a)} x2={m.x + 22} y2={ly(m.b)} stroke={lit ? p.accent : p.accent2} strokeWidth={4} strokeLinecap="round" />
              <circle cx={m.x} cy={ly(m.a)} r={9} fill={lit ? p.accent : p.accent2} />
              <circle cx={m.x + 22} cy={ly(m.b)} r={6} fill={lit ? p.accent : p.accent2} />
            </g>
          );
        })}
        {/* the fault: a cut link between QUEUE and DB */}
        <line x1={fxX - 30} y1={ly(1)} x2={fxX - 6} y2={ly(1) + 44} stroke={mark} strokeWidth={6} strokeLinecap="round" />
        <line x1={fxX + 6} y1={ly(2) - 44} x2={fxX + 30} y2={ly(2)} stroke={mark} strokeWidth={6} strokeLinecap="round" />
        <circle cx={fxX} cy={ly(1.5)} r={34} fill={fixed ? p.accent : p.pop} opacity={0.14 + (landed ? 0.2 * (1 - land) : 0)} />
        <circle cx={fxX} cy={ly(1.5)} r={22} fill={fixed ? p.accent : p.pop} />
        {!fixed ? (
          <path d={`M${fxX - 8},${ly(1.5) - 8} L${fxX + 8},${ly(1.5) + 8} M${fxX + 8},${ly(1.5) - 8} L${fxX - 8},${ly(1.5) + 8}`} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
        ) : (
          <path d={`M${fxX - 10},${ly(1.5)} L${fxX - 2},${ly(1.5) + 8} L${fxX + 11},${ly(1.5) - 8}`} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={check} />
        )}
        {landed && <circle cx={fxX} cy={ly(1.5)} r={30 + land * 200} fill="none" stroke={p.pop} strokeWidth={mix(6, 0.5, land)} opacity={(1 - land) * 0.7} />}
        {fixed && <circle cx={fxX} cy={ly(1.5)} r={30 + check * 160} fill="none" stroke={p.accent} strokeWidth={mix(6, 0.5, check)} opacity={(1 - prog(f, FIX + 12, 40)) * 0.7} />}
        {/* playhead */}
        <line x1={px} x2={px} y1={560} y2={880} stroke={p.ink} strokeWidth={3} />
        <circle cx={px} cy={560} r={10} fill={p.ink} />
      </svg>
      {lanes.map((name, i) => (
        <div key={name} style={{ position: 'absolute', left: L - 40, top: ly(i) - 46, fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 24, letterSpacing: '0.2em', color: hexA(p.ink, 0.55) }}>
          {name}
        </div>
      ))}
      <div style={{ position: 'absolute', left: px - 140, width: 280, top: 494, textAlign: 'center', fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 34, color: p.ink, fontVariantNumeric: 'tabular-nums' }}>t={stamp}</div>
    </div>
  );
}

function BigWord({ f, word, line, at, until, col, p }: { f: number; word: string; line: string; at: number; until: number; col: string; p: P }) {
  if (f < at - 2 || f > until) return null;
  const out = prog(f, until - 14, 14, ease.in);
  const size = word.length > 8 ? 190 : 230;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - out, translate: `0 ${-out * 40}px` }}>
      <SweepReveal frame={f} start={at} dur={30} style={{ position: 'absolute', left: 0, width: 1920, top: 180, textAlign: 'center', fontFamily: FONTS.monoton, fontSize: size * 0.92, lineHeight: 1, color: col, whiteSpace: 'nowrap', letterSpacing: '0.02em' }}>
        {word}
      </SweepReveal>
      <WordsIn text={line} frame={f} start={at + 26} stagger={5} style={{ position: 'absolute', left: 160, width: 1600, top: 180 + size * 0.92 + 18, justifyContent: 'center', fontFamily: FONTS.syne, fontWeight: 700, fontSize: 60, letterSpacing: '-0.02em', color: p.ink }} />
    </div>
  );
}

function Outro({ f, p }: { f: number; p: P }) {
  if (f < OUTRO + 4) return null;
  const has = !!p.screenshot;
  const inT = prog(f, OUTRO + 10, 34, ease.out);
  const cta = prog(f, OUTRO + T.beats(1) + 10, 26, ease.backOut);
  const size = p.product.length > 8 ? 170 : 210;
  const cx = has ? 1240 : 960;
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      {has && (
        <Img
          src={p.screenshot}
          style={{
            position: 'absolute',
            left: 120,
            top: 250,
            width: 640,
            height: 580,
            objectFit: 'contain',
            borderRadius: 24,
            background: p.surface,
            boxShadow: `0 40px 90px ${hexA(p.accent, 0.3)}`,
            opacity: inT,
            translate: `${mix(-60, 0, inT)}px ${Math.sin(f / 40) * 6}px`,
            rotate: `${mix(-4, -2, inT)}deg`,
          }}
        />
      )}
      {/* proof chip: the same run grid motif, all passing */}
      <div style={{ position: 'absolute', left: cx - 600, width: 1200, top: has ? 230 : 230, display: 'flex', justifyContent: 'center', opacity: prog(f, OUTRO + 6, 18), translate: `0 ${mix(20, 0, prog(f, OUTRO + 6, 24))}px` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '14px 26px', borderRadius: 999, background: hexA(p.surface, 0.9), border: `1px solid ${hexA(p.ink, 0.12)}`, fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 30, color: p.ink }}>
          <span style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 9px)', gap: 3 }}>
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i} style={{ width: 9, height: 9, borderRadius: 2, background: i === 8 ? p.accent : p.accent2, opacity: prog(f, OUTRO + 10 + i * 2, 8) }} />
            ))}
          </span>
          {p.runs} runs · 0 failures
        </div>
      </div>
      <SweepReveal frame={f} start={OUTRO + 10} dur={34} style={{ position: 'absolute', left: cx - 800, width: 1600, top: 350, textAlign: 'center', fontFamily: FONTS.monoton, fontSize: has ? size * 0.75 : size, lineHeight: 1, color: p.accent, whiteSpace: 'nowrap' }}>
        {p.product}
      </SweepReveal>
      <div style={{ position: 'absolute', left: cx - 700, width: 1400, top: has ? 520 : 580, textAlign: 'center', fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 30, letterSpacing: '0.22em', textTransform: 'uppercase', color: p.ink, opacity: prog(f, OUTRO + 30, 20) }}>
        {p.tagline}
      </div>
      <div style={{ position: 'absolute', left: cx - 600, width: 1200, top: has ? 610 : 680, display: 'flex', justifyContent: 'center' }}>
        <div
          style={{
            padding: '24px 46px',
            borderRadius: 999,
            fontFamily: FONTS.syne,
            fontWeight: 800,
            fontSize: 48,
            color: lum(p.ink) > 140 ? p.background : '#F6F9FB',
            background: p.ink,
            boxShadow: `8px 8px 0 ${p.pop}`,
            scale: String(cta),
            opacity: clamp(cta * 2),
          }}
        >
          {p.cta} →
        </div>
      </div>
    </div>
  );
}

export default function FaultFoundReplayed(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = lum(p.background) < 120;
  const flash = keys(frame, [HIT - 1, HIT + 3, HIT + 30], [0, 1, 0], [ease.out, ease.outSoft]);
  const shakeK = Math.exp(-Math.max(0, frame - HIT) / 8) * (frame >= HIT ? 1 : 0);
  const shake = `${Math.sin(frame * 2.1) * 10 * shakeK}px ${Math.cos(frame * 1.7) * 8 * shakeK}px`;
  const push = mix(1, 1.04, prog(frame, 0, END, ease.inOutSoft));
  const exit = prog(frame, END - 30, 30, ease.inOut);
  const sceneOut = prog(frame, OUTRO - 8, 18, ease.in); // middle scenes leave before the CTA
  const fxX = GX + FAIL_C * CELL + CELL / 2;
  const fxY = GY + FAIL_R * CELL + CELL / 2;

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.07 : 0.12, size: 44, y: -frame * 0.15, color: dark ? '255,255,255' : '23,36,46' }}
        lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.75)'}
        glows={[
          { x: 1300, y: 520, size: 1600, color: hexA(p.accent2, dark ? 0.3 : 0.6), opacity: 0.8 + 0.15 * Math.sin(frame / 40) },
          { x: fxX, y: fxY, size: 900, color: hexA(p.pop, 0.35), opacity: frame >= HIT ? keys(frame, [HIT, HIT + 20, REPLAY], [0, 1, 0.3]) : 0 },
          { x: 200, y: 1000, size: 1200, color: hexA(p.accent, 0.25), opacity: 0.6 },
        ]}
        grain={0}
        vignette={dark ? 0.5 : 0.12}
      />
      <Dust frame={frame} width={W} height={H} count={50} color={dark ? '#FFFFFF' : p.accent} seed={4} speed={0.6} opacity={dark ? 0.5 : 0.28} maxSize={5} />

      <AbsoluteFill style={{ scale: String(push), translate: shake, opacity: 1 - exit }}>
        {/* eyebrow, always on */}
        <div style={{ position: 'absolute', left: 120, top: 100, display: 'flex', alignItems: 'center', gap: 18, fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 28, letterSpacing: '0.3em', textTransform: 'uppercase', color: p.accent, opacity: prog(frame, 0, 20) * (1 - sceneOut) }}>
          <span style={{ width: 54, height: 3, background: p.pop }} />
          {p.eyebrow}
          <span style={{ color: hexA(p.ink, 0.5), letterSpacing: '0.12em' }}>· SEED {p.seed}</span>
        </div>

        <div style={{ position: 'absolute', inset: 0, opacity: 1 - sceneOut }}>
          <Counter f={frame} p={p} />
          <RunGrid f={frame} p={p} />
          <Timeline f={frame} p={p} />
          <BigWord f={frame} word={p.replayWord} line={p.replayLine} at={REPLAY + 6} until={FIX + 2} col={p.pop} p={p} />
          <BigWord f={frame} word={p.verifyWord} line={p.fixLine} at={FIX + 8} until={OUTRO} col={p.accent} p={p} />
        </div>
        <Outro f={frame} p={p} />
      </AbsoluteFill>

      {/* fault flash, screen-blended from the failing cell */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${fxX}px ${fxY}px, ${hexA(p.pop, flash * 0.55)} 0%, ${hexA(p.pop, flash * 0.15)} 30%, transparent 60%)`, mixBlendMode: dark ? 'screen' : 'multiply' }} />
      <FilmOverlay grain={0.05} vignette={dark ? 0.35 : 0.1} frame={frame} />
    </AbsoluteFill>
  );
}
