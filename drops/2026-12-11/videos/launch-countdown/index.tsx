import type { CSSProperties } from 'react';
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, SweepReveal, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Launch Day Countdown',
  category: 'countdown',
  description:
    'Vertical launch-day countdown styled as a transit departure board: split-flap digits flip on the beat while a train bullet rides the route line station by station, then "Now boarding" lands with a flash, shockwave and citrus-slice confetti.',
  tags: ['countdown', 'launch', 'story', 'vertical', 'departure board', 'transit'],
};

// 60 fps, 120 BPM: beat = 30 frames, bar = 120. 5 bars = 10 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  board: text('Board label').default('Next departure'),
  event: text('Event').default('Reelway Live'),
  when: text('Time / date').default('Dec 18 · 10:00 PT'),
  platform: text('Platform line').default('Platform: your chat'),
  from: num(3, 5, 1, 'Count from').default(5),
  unit: text('Under the digits').default('Boarding in'),
  hit1: text('Hit line 1').default('Now'),
  hit2: text('Hit line 2 (accent)').default('boarding'),
  sub: text('Sub-copy').default('Reelway is live in your chat.'),
  cta: text('Call to action').default('reelway.app/live'),
  photo: image('Host photo or logo (optional)').default(''),
  font: font('Headline font').default('shoulders'),
  background: color().default('#FFF8E1'),
  surface: color().default('#FFE9A8'),
  ink: color('Ink').default('#1C2B1A'),
  accent: color().default('#FF7A00'),
  accent2: color('Second line').default('#2BB24C'),
  pop: color('Pop').default('#FF3D7F'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'three-two-one': { from: 3, unit: 'Doors open in', event: 'Chat Edits', when: 'Today · 9:00 ET' },
  'night-line': { background: '#0E1A14', surface: '#18291F', ink: '#EAF2DC', accent: '#B5E550', accent2: '#FF9F43', pop: '#FF3D7F' },
  'mid-century': { background: '#F4E9D8', surface: '#E6D3B3', ink: '#2E2A24', accent: '#D96C3D', accent2: '#2C7873', pop: '#E9B44C', font: 'anton', hit1: "We're", hit2: 'live' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

const W = video.width;
const H = video.height;
const HIT = T.bars(3); // downbeat of bar 4
const STEP = T.beats(2); // one digit every two beats
const END = video.durationInFrames;

/** Split-flap tile: the top half folds down over the old digit, the new bottom half unfolds. */
function Flap({ p, frame, digits, start }: { p: P; frame: number; digits: string[]; start: number }) {
  const w = 600;
  const h = 720;
  const idx = clamp(Math.floor((frame - start) / STEP), 0, digits.length - 1);
  const local = frame - (start + idx * STEP);
  const cur = digits[idx];
  const prev = idx > 0 ? digits[idx - 1] : digits[0];
  const flipping = idx > 0 && local < 12;
  const fold = flipping ? clamp(local / 6) : 1; // top half of prev folding down
  const unfold = flipping ? clamp((local - 6) / 6) : 1; // bottom half of cur unfolding
  const dark = isDark(p.background);
  const tileBg = dark ? p.surface : p.ink;
  const digitColor = dark ? p.ink : '#FFF8E1';
  const face: CSSProperties = { ...displayFace(p.font), fontSize: 640, lineHeight: `${h}px`, width: w, height: h, textAlign: 'center', color: digitColor, position: 'absolute', left: 0, top: 0 };
  const half = (top: boolean, ch: string, extra?: CSSProperties) => (
    <div style={{ position: 'absolute', left: 0, top: top ? 0 : h / 2, width: w, height: h / 2, overflow: 'hidden', background: tileBg, borderRadius: top ? '36px 36px 0 0' : '0 0 36px 36px', ...extra }}>
      <div style={{ ...face, top: top ? 0 : -h / 2 }}>{ch}</div>
      <div style={{ position: 'absolute', inset: 0, background: top ? 'linear-gradient(180deg, rgba(255,255,255,0.06), rgba(0,0,0,0.18))' : 'linear-gradient(180deg, rgba(0,0,0,0.25), rgba(255,255,255,0.03))' }} />
    </div>
  );
  return (
    <div style={{ position: 'relative', width: w, height: h, filter: `drop-shadow(18px 18px 0 ${p.accent})` }}>
      {/* static: new top, old bottom (until the new bottom unfolds over it) */}
      {half(true, cur)}
      {half(false, flipping ? prev : cur)}
      {flipping && fold < 1 && half(true, prev, { transformOrigin: 'center bottom', transform: `perspective(1600px) rotateX(${-fold * 90}deg)` })}
      {flipping && unfold > 0 && half(false, cur, { transformOrigin: 'center top', transform: `perspective(1600px) rotateX(${(1 - unfold) * 90}deg)` })}
      {/* split line + hinge pins */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: h / 2 - 3, height: 6, background: p.background }} />
      {[-1, 1].map((s) => (
        <div key={s} style={{ position: 'absolute', top: h / 2 - 22, [s < 0 ? 'left' : 'right']: -14, width: 28, height: 44, borderRadius: 8, background: p.accent, border: `4px solid ${p.ink}` }} />
      ))}
    </div>
  );
}

/** Horizontal route with one station per digit plus the launch stop; a bullet rides it. */
function Route({ p, frame, n, start, y }: { p: P; frame: number; n: number; start: number; y: number }) {
  const x0 = 120;
  const x1 = W - 120;
  const stops = n + 1;
  const step = (x1 - x0) / (stops - 1);
  // The bullet eases from station to station on each flip, reaching the last stop at the hit.
  let pos = 0;
  for (let i = 1; i < stops; i++) pos += prog(frame, start + i * STEP - 14, 16, ease.inOut);
  const bx = x0 + pos * step;
  const dark = isDark(p.background);
  return (
    <>
      <svg width={W} height={260} style={{ position: 'absolute', left: 0, top: y - 60 }}>
        <line x1={x0} y1={60} x2={x1} y2={60} stroke={hexA(p.ink, 0.15)} strokeWidth={22} strokeLinecap="round" />
        <line x1={x0} y1={60} x2={bx} y2={60} stroke={p.accent2} strokeWidth={22} strokeLinecap="round" />
        {Array.from({ length: stops }, (_, i) => {
          const x = x0 + i * step;
          const last = i === stops - 1;
          const on = pos >= i - 0.01;
          return (
            <g key={i}>
              <circle cx={x} cy={60} r={last ? 26 : 16} fill={on ? (last ? p.pop : p.accent2) : dark ? p.background : '#FFFDF5'} stroke={p.ink} strokeWidth={5} />
              <text x={x} y={168} textAnchor="middle" fontFamily={FONTS.mono} fontWeight={700} fontSize={40} fill={p.ink} opacity={on ? 1 : 0.4}>
                {last ? 'GO' : String(n - i)}
              </text>
            </g>
          );
        })}
      </svg>
      {/* the train bullet */}
      <div style={{ position: 'absolute', left: bx - 56, top: y - 56, width: 112, height: 112, borderRadius: '50%', background: p.accent, border: `6px solid ${p.ink}`, overflow: 'hidden', display: 'grid', placeItems: 'center', boxShadow: `6px 6px 0 ${p.ink}` }}>
        {p.photo ? (
          <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <div style={{ width: 0, height: 0, borderTop: '22px solid transparent', borderBottom: '22px solid transparent', borderLeft: '34px solid #FFF8E1', marginLeft: 10 }} />
        )}
      </div>
    </>
  );
}

/** Citrus-slice confetti with drag and terminal velocity: arcs high, hangs, drifts down. */
function Confetti({ p, frame, start }: { p: P; frame: number; start: number }) {
  const t = frame - start;
  if (t < 0) return null;
  const colors = [p.accent, p.accent2, p.pop, p.surface];
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      {Array.from({ length: 34 }, (_, i) => {
        const r = (k: number) => rand(i * 7.31 + k);
        const k = 0.045;
        const ang = -Math.PI / 2 + (r(1) - 0.5) * 2.2;
        const sp = 22 + r(2) * 26;
        const vx = Math.cos(ang) * sp;
        const vy = Math.sin(ang) * sp;
        const vt = 2.2 + r(3) * 1.6;
        const e = (1 - Math.exp(-k * t)) / k;
        const x = W / 2 + vx * e + Math.sin(t / 18 + i) * 14;
        const y = 1000 + (vy - vt) * e + vt * t;
        const size = 22 + r(4) * 26;
        const c = colors[i % colors.length];
        const spin = (r(5) - 0.5) * 8 * t;
        const squash = Math.abs(Math.cos(t / (10 + r(6) * 10) + i));
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${spin}) scale(1 ${0.35 + 0.65 * squash})`} opacity={1 - prog(frame, END - 30, 30)}>
            <circle r={size / 2} fill={c} stroke={p.ink} strokeWidth={3} />
            {i % 2 === 0 && <circle r={size / 2 - 6} fill="none" stroke="#FFF8E1" strokeWidth={2} strokeDasharray="3 5" />}
            {i % 2 === 0 && [0, 60, 120].map((a) => <line key={a} x1={0} y1={-(size / 2 - 6)} x2={0} y2={size / 2 - 6} stroke="#FFF8E1" strokeWidth={2} transform={`rotate(${a})`} />)}
          </g>
        );
      })}
    </svg>
  );
}

export default function LaunchCountdown(p: P) {
  const frame = useCurrentFrame();
  const dark = isDark(p.background);
  const n = p.from;
  const digits = Array.from({ length: n }, (_, i) => String(n - i));
  const start = HIT - n * STEP; // first digit lands so the last one hands over to the hit on the downbeat
  const board = prog(frame, 0, 36, ease.out);
  const tileIn = prog(frame, Math.min(start - 24, 12), 30, ease.out);
  const tileOut = prog(frame, HIT - 4, 16, ease.in);
  const shock = prog(frame, HIT, 60, ease.out);
  const flash = keys(frame, [HIT - 2, HIT + 2, HIT + 30], [0, 1, 0], [ease.out, ease.outSoft]);
  const shake = frame >= HIT && frame < HIT + 16 ? Math.sin(frame * 2.7) * (1 - (frame - HIT) / 16) * 14 : 0;
  const outro = prog(frame, END - 30, 30, ease.in);
  const beatPulse = frame < HIT ? Math.exp(-((frame - start) % T.beat) / 8) : 0;

  const HIT_SIZE = Math.min(250, 1700 / Math.max(p.hit1.length, p.hit2.length, 4));
  const hitTop = 720;
  const hitFace: CSSProperties = { ...displayFace(p.font), fontSize: HIT_SIZE, lineHeight: 0.88, textTransform: 'uppercase', textAlign: 'center', width: W, position: 'absolute', left: 0, whiteSpace: 'nowrap' };

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.08 : 0.16, size: 46, y: -frame * 0.2, color: dark ? '255,255,255' : '28,43,26' }}
        lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.7)'}
        glows={[
          { x: W / 2, y: 1000, size: 1500, color: hexA(p.accent, 0.45), opacity: 0.35 + 0.12 * Math.sin(frame / 40) + beatPulse * 0.15 + flash * 0.5 },
          { x: 0, y: 1800, size: 1200, color: hexA(p.accent2, 0.35), opacity: 0.45 },
        ]}
        grain={0}
        vignette={dark ? 0.5 : 0.12}
      />

      <AbsoluteFill style={{ opacity: 1 - outro, translate: `${shake}px ${shake * 0.5}px`, scale: String(mix(1, 1.03, prog(frame, 0, END, ease.inOutSoft))) }}>
        {/* route lines framing the story */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <path d="M -40 1790 H 240 L 400 1950 V 1990" fill="none" stroke={p.accent} strokeWidth={56} strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - prog(frame, 0, 90, ease.inOutSoft)} />
          <path d="M 1120 1770 H 900 L 780 1890 V 1990" fill="none" stroke={p.accent2} strokeWidth={56} strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - prog(frame, 10, 90, ease.inOutSoft)} />
        </svg>
        <Dust frame={frame} width={W} height={H} count={36} color={p.accent} seed={4} speed={0.8} opacity={dark ? 0.5 : 0.35} maxSize={6} />

        {/* departure board */}
        <div style={{ position: 'absolute', left: 80, right: 80, top: 150, translate: `0 ${mix(-260, 0, board)}px`, opacity: board, background: dark ? p.surface : p.ink, color: dark ? p.ink : '#FFF8E1', borderRadius: 28, padding: '30px 40px 34px', boxShadow: `14px 14px 0 ${p.accent}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontFamily: FONTS.mono, fontWeight: 700, fontSize: 34, letterSpacing: '0.24em', textTransform: 'uppercase' }}>
            <span style={{ width: 54, height: 54, borderRadius: '50%', background: p.accent, display: 'grid', placeItems: 'center', ...displayFace('shoulders'), fontSize: 36, letterSpacing: 0, color: '#FFF8E1' }}>R</span>
            {p.board}
            <span style={{ marginLeft: 'auto', width: 18, height: 18, borderRadius: '50%', background: p.accent2, opacity: 0.4 + 0.6 * (Math.floor(frame / 20) % 2) }} />
          </div>
          <div style={{ ...displayFace(p.font), fontSize: p.event.length > 14 ? 118 : 150, lineHeight: 1, textTransform: 'uppercase', marginTop: 18, whiteSpace: 'nowrap' }}>{p.event}</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16, fontFamily: FONTS.mono, fontSize: 40, fontWeight: 700, color: dark ? p.accent : p.surface }}>
            <span>{p.when.toUpperCase()}</span>
          </div>
          <div style={{ fontFamily: FONTS.outfit, fontSize: 44, fontWeight: 500, marginTop: 6, opacity: 0.85 }}>{p.platform}</div>
        </div>

        {/* split-flap countdown */}
        {frame < HIT + 20 && (
          <div style={{ position: 'absolute', left: (W - 600) / 2, top: 640, opacity: tileIn * (1 - tileOut), scale: String(mix(0.9, 1, tileIn) * mix(1, 0.6, tileOut) * (1 + beatPulse * 0.015)) }}>
            <Flap p={p} frame={frame} digits={digits} start={start} />
            <div style={{ position: 'absolute', left: -100, width: 800, top: 760, textAlign: 'center', fontFamily: FONTS.mono, fontWeight: 700, fontSize: 40, letterSpacing: '0.3em', textTransform: 'uppercase' }}>{p.unit}</div>
          </div>
        )}

        <Route p={p} frame={frame} n={n} start={start} y={1560} />

        {/* the hit */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <circle cx={W / 2} cy={1000} r={420 + shock * 900} fill="none" stroke={p.accent} strokeWidth={mix(22, 2, shock)} opacity={frame >= HIT ? (1 - shock) * 0.9 : 0} />
          <circle cx={W / 2} cy={1000} r={420 + prog(frame, HIT + 6, 60) * 600} fill="none" stroke={p.pop} strokeWidth={5} opacity={frame >= HIT + 6 ? (1 - prog(frame, HIT + 6, 60)) * 0.8 : 0} />
        </svg>
        {frame >= HIT && (
          <>
            <SweepReveal frame={frame} start={HIT + 2} dur={26} style={{ ...hitFace, top: hitTop }}>
              {p.hit1}
            </SweepReveal>
            <SweepReveal frame={frame} start={HIT + 8} dur={26} style={{ ...hitFace, top: hitTop + HIT_SIZE * 0.88, color: p.accent, textShadow: `${HIT_SIZE * 0.035}px ${HIT_SIZE * 0.035}px 0 ${p.ink}` }}>
              {p.hit2}
            </SweepReveal>
            <Glint frame={frame} start={T.bars(4)} dur={44} style={{ ...hitFace, top: hitTop + HIT_SIZE * 0.88 }}>
              {p.hit2}
            </Glint>
            <div style={{ position: 'absolute', width: W, top: hitTop + HIT_SIZE * 1.86 + 30, textAlign: 'center', fontFamily: FONTS.outfit, fontWeight: 500, fontSize: 54, opacity: prog(frame, HIT + T.beat, 20), translate: `0 ${mix(24, 0, prog(frame, HIT + T.beat, 26))}px` }}>{p.sub}</div>
            <div style={{ position: 'absolute', width: W, top: hitTop + HIT_SIZE * 1.86 + 130, display: 'flex', justifyContent: 'center' }}>
              <div style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 44, padding: '24px 44px', borderRadius: 16, background: p.ink, color: dark ? p.background : '#FFF8E1', boxShadow: `8px 8px 0 ${p.accent}`, scale: String(prog(frame, HIT + T.beats(2), 24, ease.backOut)), opacity: clamp(prog(frame, HIT + T.beats(2), 8)) }}>
                {p.cta} →
              </div>
            </div>
          </>
        )}
        <Confetti p={p} frame={frame} start={HIT} />
      </AbsoluteFill>

      {/* warm bloom on the hit */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 52%, ${hexA(p.surface, flash * 0.95)} 0%, ${hexA(p.accent, flash * 0.4)} 32%, transparent 66%)`, pointerEvents: 'none' }} />
      <FilmOverlay grain={0.05} vignette={dark ? 0.4 : 0.12} frame={frame} />
    </AbsoluteFill>
  );
}
