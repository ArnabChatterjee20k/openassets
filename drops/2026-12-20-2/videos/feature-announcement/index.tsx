import type { CSSProperties } from 'react';
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Dust, FilmOverlay, Glint, SweepReveal, clamp, ease, hexA, keys, mix, prog, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Feature Announcement',
  category: 'announcement',
  description:
    'Swiss-grid feature announcement: the grid draws itself, Mynah drops in and speaks on the downbeat, the feature name lands in chunky arcade type, three capability chips tick in on beats beside a screenshot window, then the update CTA.',
  tags: ['announcement', 'feature', 'release', 'saas', 'voice', 'mac'],
};

// 60 fps on a 120 BPM grid: beat = 30 frames, bar = 120. Four bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  label: text('Top-left label').default('Mynah'),
  release: text('Top-right label').default('Release 1.4 · Dec 2026'),
  eyebrow: text().default('New in Mynah 1.4'),
  headline: textarea('Feature name (new line = break)').default('Screen\nPilot'),
  chip1: text('Capability 1').default('Clicks for you'),
  chip2: text('Capability 2').default('Fills any form'),
  chip3: text('Capability 3').default('Works in every app'),
  said: text('Voice command').default('“Book the 9:40 to Zurich.”'),
  cta: text('Call to action').default('Update now → mynah.app/1.4'),
  screenshot: image('Screenshot (optional)').default(''),
  background: color().default('#F5F5F0'),
  surface: color('Panels').default('#E6E6E1'),
  ink: color('Ink').default('#0A0A0A'),
  accent: color('Accent (Mynah)').default('#E3000F'),
  grid: color('Grid lines').default('#8C8C88'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  blueprint: { background: '#0F3B8C', surface: '#134AA8', ink: '#EAF2FF', accent: '#FFDD00', grid: '#7FB2FF' },
  acid: { background: '#0B0B0B', surface: '#1A1A1A', ink: '#F0FFE0', accent: '#C6FF00', grid: '#3A3A3A', headline: 'Voice\nMacros', chip1: 'One phrase, ten steps', chip2: 'Runs on a schedule', chip3: 'Share with your team', said: '“Do my Monday reset.”' },
  bauhaus: { background: '#F2EBDD', surface: '#E4D9C4', ink: '#111111', accent: '#1D4E9E', grid: '#B8A98C', headline: 'Speaks\n14 tongues', eyebrow: 'New in Mynah 1.5', chip1: 'Japanese & Hindi', chip2: 'Switches mid-sentence', chip3: 'Replies in your voice', said: '“Antworte auf Deutsch.”' },
};

type P = z.infer<typeof schema>;

/** Nabla's COLR layers forced to one flat colour; depth comes from a stacked extrusion. */
const NABLA_CSS = `@font-palette-values --mynah-flat { font-family: 'Nabla'; override-colors: ${Array.from({ length: 32 }, (_, i) => `${i} currentColor`).join(', ')}; }`;
const arcade = (face: string, side: string, size: number): CSSProperties =>
  ({
    fontFamily: FONTS.nabla,
    fontPalette: '--mynah-flat',
    color: face,
    fontSize: size,
    lineHeight: 0.96,
    textShadow: Array.from({ length: Math.round(size * 0.07) }, (_, i) => `${i + 1}px ${i + 1}px 0 ${side}`).join(', '),
    textTransform: 'uppercase',
    letterSpacing: '0.01em',
    whiteSpace: 'nowrap',
  }) as CSSProperties;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** Mynah: red dot, pixel eyes, chattering beak. `talk` 0..1 opens the beak. */
function Mynah({ r, p, frame, talk }: { r: number; p: P; frame: number; talk: number }) {
  const blinkAt = [70, 200, 330, 430].some((b) => frame >= b && frame < b + 6);
  const eyeH = blinkAt ? 0.12 : 1;
  const jaw = talk * (0.5 + 0.5 * Math.abs(Math.sin(frame / 3.2))) * 16;
  const k = r / 100;
  return (
    <svg width={r * 2.6} height={r * 2.6} viewBox="-130 -130 260 260" style={{ overflow: 'visible', display: 'block' }}>
      <path d="M-8,-96 C-12,-120 -28,-128 -40,-130" fill="none" stroke={p.ink} strokeWidth={8 / Math.max(k, 0.6)} strokeLinecap="round" />
      <path d="M8,-96 C10,-122 22,-132 38,-136" fill="none" stroke={p.ink} strokeWidth={8 / Math.max(k, 0.6)} strokeLinecap="round" />
      <circle r={100} fill={p.accent} stroke={p.ink} strokeWidth={5} />
      <ellipse cx={-34} cy={-46} rx={34} ry={16} fill="#ffffff" opacity={0.22} transform="rotate(-25 -34 -46)" />
      <g transform={`translate(0 -18) scale(1 ${eyeH}) translate(0 18)`}>
        <rect x={-58} y={-42} width={46} height={46} rx={8} fill="#FCFCF8" stroke={p.ink} strokeWidth={5} />
        <rect x={6} y={-42} width={46} height={46} rx={8} fill="#FCFCF8" stroke={p.ink} strokeWidth={5} />
        <rect x={-40} y={-30} width={16} height={22} rx={3} fill={p.ink} />
        <rect x={24} y={-30} width={16} height={22} rx={3} fill={p.ink} />
      </g>
      <path d="M48,14 L104,26 L46,38 Z" fill={p.ink} />
      <path d={`M46,${42} L92,${46 + jaw * 0.6} L44,${54 + jaw} Z`} fill={p.ink} />
    </svg>
  );
}

export default function FeatureAnnouncement(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = isDark(p.background);
  const END = video.durationInFrames;
  const B2 = T.bars(1);
  const B3 = T.bars(2);
  const B4 = T.bars(3);
  const PAD = 120;

  // Camera push over the whole piece, a small kick on the downbeat.
  const kick = keys(frame, [B2 - 2, B2 + 2, B2 + 20], [0, 1, 0], [ease.out, ease.outSoft]);
  const push = mix(1, 1.04, prog(frame, 0, END, ease.inOutSoft)) + kick * 0.012;
  const exit = prog(frame, END - 34, 34, ease.in);

  // Grid: 12 columns drawing down one by one.
  const cols = 12;
  const gx = (i: number) => PAD + ((W - PAD * 2) * i) / cols;

  // Mynah: drops in on beat 2 of bar 1, slides to the window corner on the downbeat of bar 2.
  const drop = prog(frame, T.beats(1) - 18, 22, ease.in);
  const land = keys(frame, [T.beats(1) + 4, T.beats(1) + 10, T.beats(1) + 22], [0, 1, 0], [ease.out, ease.outSoft]);
  const move = prog(frame, B2, 36, ease.inOut);
  const mR = mix(150, 96, move);
  const mX = mix(W / 2, 1110, move);
  const mY = mix(mix(-200, H / 2 - 30, drop), 400, move) + Math.sin(frame / 22) * 6 * move;
  const talk = clamp(prog(frame, T.beats(3), 10) - prog(frame, B4 + T.beats(2), 20)) * (frame % 60 < 44 ? 1 : 0.3);

  // Voice bars under Mynah (bar 1) → beside him (later).
  const bars = Array.from({ length: 9 }, (_, i) => {
    const base = [0.3, 0.55, 0.8, 1, 0.75, 0.9, 0.6, 0.4, 0.25][i];
    const live = 0.35 + 0.65 * Math.abs(Math.sin(frame / 5.5 + i * 0.9));
    return base * live * talk;
  });

  // Sound rings on the downbeat and each chip beat.
  const ringHits = [B2, B3, B3 + T.beat, B3 + T.beats(2), B4];
  const lines = p.headline.split('\n');
  const HEAD = Math.min(180, 900 / (Math.max(...lines.map((l) => l.length)) * 0.64));
  const chips = [p.chip1, p.chip2, p.chip3].filter(Boolean);
  const textTop = 280;

  const winL = 1110;
  const winT = 400;
  const winW = 690;
  const winH = 420;
  const winIn = prog(frame, B2 + T.beats(2), 34, ease.out);

  // Placeholder UI cursor clicking "Book" on the chip beats.
  const cur = (() => {
    const pts: [number, number][] = [[560, 120], [160, 170], [160, 250], [500, 380]];
    const at = [B3 - 20, B3, B3 + T.beat, B3 + T.beats(2)];
    let i = 0;
    while (i < at.length - 1 && frame > at[i + 1]) i++;
    const t = i >= at.length - 1 ? 1 : prog(frame, at[i] + 6, at[i + 1] - at[i] - 6, ease.inOut);
    const a = pts[i];
    const b = pts[Math.min(i + 1, pts.length - 1)];
    return [mix(a[0], b[0], t), mix(a[1], b[1], t)] as [number, number];
  })();
  const filled = (k: number) => prog(frame, B3 + T.beat * k, 16, ease.out);

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink, overflow: 'hidden' }}>
      <style>{NABLA_CSS}</style>
      <AbsoluteFill style={{ scale: String(push), translate: `0 ${-exit * 40}px`, opacity: 1 - exit }}>
        {/* ── Grid ── */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          {Array.from({ length: cols + 1 }, (_, i) => {
            const g = prog(frame, 4 + i * 3, 40, ease.inOutSoft);
            return <line key={i} x1={gx(i)} y1={0} x2={gx(i)} y2={H * g} stroke={hexA(p.grid, dark ? 0.35 : 0.4)} strokeWidth={1.5} />;
          })}
          <line x1={0} y1={200} x2={W * prog(frame, 10, 50, ease.inOutSoft)} y2={200} stroke={p.ink} strokeWidth={2} />
          <line x1={W} y1={H - 120} x2={W - W * prog(frame, 20, 50, ease.inOutSoft)} y2={H - 120} stroke={hexA(p.grid, 0.7)} strokeWidth={1.5} />
          {/* tick marks along the top rule, scrolling like a ruler */}
          {Array.from({ length: 48 }, (_, i) => {
            const x = ((i * 40 - frame * 0.6) % (W + 40) + W + 40) % (W + 40);
            return <line key={i} x1={x} y1={200} x2={x} y2={i % 4 ? 210 : 222} stroke={p.ink} strokeOpacity={0.5 * prog(frame, 30, 30)} strokeWidth={1.5} />;
          })}
          {/* sound rings */}
          {ringHits.map((h, i) => {
            const t = prog(frame, h, 50, ease.out);
            if (frame < h || t >= 1) return null;
            return <circle key={i} cx={mX} cy={mY} r={mR * 1.15 + t * 520} fill="none" stroke={p.accent} strokeWidth={mix(8, 1, t)} opacity={(1 - t) * 0.8} />;
          })}
        </svg>
        <Dust frame={frame} width={W} height={H} count={36} color={dark ? p.ink : p.grid} seed={4} speed={0.6} opacity={0.35} maxSize={4} />

        {/* ── Top labels ── */}
        <div style={{ position: 'absolute', left: PAD, top: 140, display: 'flex', alignItems: 'center', gap: 18, opacity: prog(frame, 24, 20), fontFamily: FONTS.pressstart, fontSize: 24, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          <span style={{ width: 20, height: 20, borderRadius: 10, background: p.accent }} />
          {p.label}
        </div>
        <div style={{ position: 'absolute', right: PAD, top: 140, opacity: prog(frame, 30, 20), fontFamily: FONTS.pressstart, fontSize: 24, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{p.release}</div>

        {/* ── Window with screenshot or a live placeholder UI ── */}
        <div
          style={{
            position: 'absolute',
            left: winL,
            top: winT,
            width: winW,
            height: winH,
            borderRadius: 18,
            border: `3px solid ${p.ink}`,
            background: dark ? p.surface : '#FCFCF8',
            boxShadow: `14px 14px 0 ${p.ink}`,
            overflow: 'hidden',
            opacity: winIn,
            translate: `0 ${mix(60, 0, winIn)}px`,
            filter: winIn < 1 ? `blur(${(1 - winIn) * 12}px)` : undefined,
          }}
        >
          <div style={{ height: 56, borderBottom: `3px solid ${p.ink}`, background: p.surface, display: 'flex', alignItems: 'center', gap: 12, paddingLeft: 150 }}>
            <span style={{ fontFamily: FONTS.pressstart, fontSize: 18, letterSpacing: '0.06em' }}>SWISS RAIL · BOOKING</span>
          </div>
          {p.screenshot ? (
            <Img src={p.screenshot} style={{ position: 'absolute', left: 0, top: 59, width: winW, height: winH - 59, objectFit: 'cover' }} />
          ) : (
            <div style={{ position: 'absolute', left: 0, top: 59, width: winW, height: winH - 59 }}>
              {[0, 1].map((k) => (
                <div key={k} style={{ position: 'absolute', left: 60, top: 60 + k * 90, width: 560, height: 64, borderRadius: 10, border: `3px solid ${p.ink}`, background: p.background, display: 'flex', alignItems: 'center', paddingLeft: 24, fontFamily: FONTS.rubikmono, fontSize: 26 }}>
                  <span style={{ opacity: 0.45, marginRight: 22, fontFamily: FONTS.pressstart, fontSize: 16 }}>{k ? 'TO' : 'FROM'}</span>
                  <span style={{ opacity: filled(k), translate: `${mix(-14, 0, filled(k))}px 0` }}>{k ? 'Zürich HB' : 'Basel SBB'}</span>
                  <span style={{ marginLeft: 'auto', marginRight: 22, color: p.accent, opacity: filled(k) }}>✓</span>
                </div>
              ))}
              <div
                style={{
                  position: 'absolute',
                  left: 330,
                  top: 270,
                  width: 290,
                  height: 74,
                  borderRadius: 10,
                  background: frame >= B3 + T.beats(2) ? p.accent : p.ink,
                  color: frame >= B3 + T.beats(2) ? '#FCFCF8' : p.background,
                  display: 'grid',
                  placeItems: 'center',
                  fontFamily: FONTS.rubikmono,
                  fontSize: 28,
                  scale: String(1 - keys(frame, [B3 + T.beats(2) - 2, B3 + T.beats(2) + 2, B3 + T.beats(2) + 14], [0, 0.06, 0])),
                }}
              >
                {frame >= B3 + T.beats(2) ? 'BOOKED ✓' : 'BOOK 9:40'}
              </div>
              <svg width={40} height={52} viewBox="0 0 11 16" style={{ position: 'absolute', left: cur[0], top: cur[1], overflow: 'visible', opacity: prog(frame, B3 - 24, 12) }}>
                <path d="M0,0 L0,13 L3.5,10 L6,15.5 L8.5,14.5 L6,9 L10.5,9 Z" fill="#FCFCF8" stroke={p.ink} strokeWidth={1.1} strokeLinejoin="round" />
              </svg>
            </div>
          )}
        </div>

        {/* what was said: a bubble over the window */}
        {p.said && (
          <div
            style={{
              position: 'absolute',
              right: PAD,
              top: winT - 160,
              padding: '22px 30px',
              background: p.ink,
              color: p.background,
              borderRadius: '24px 24px 6px 24px',
              fontFamily: FONTS.rubikmono,
              fontSize: 27,
              whiteSpace: 'nowrap',
              opacity: prog(frame, B2 + T.beats(3), 14),
              scale: String(mix(0.85, 1, prog(frame, B2 + T.beats(3), 22, ease.backOut))),
              transformOrigin: 'right bottom',
            }}
          >
            {p.said}
          </div>
        )}

        {/* ── Mynah ── */}
        <div
          style={{
            position: 'absolute',
            left: mX - mR * 1.3,
            top: mY - mR * 1.3,
            width: mR * 2.6,
            height: mR * 2.6,
            scale: `${1 + land * 0.12} ${1 - land * 0.14}`,
            transformOrigin: '50% 90%',
            opacity: frame < T.beats(1) - 18 ? 0 : 1,
          }}
        >
          <Mynah r={mR} p={p} frame={frame} talk={talk} />
        </div>
        {/* voice bars */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {bars.map((b, i) => {
            const bw = mix(14, 10, move);
            const gap = mix(26, 18, move);
            const x0 = mix(W / 2 - 4 * gap, mX - mR * 1.35 - 8 * gap, move);
            const cy = mix(H / 2 + 230, mY + 10, move);
            const h = 8 + b * mix(140, 90, move);
            return <rect key={i} x={x0 + i * gap - bw / 2} y={cy - h / 2} width={bw} height={h} rx={bw / 2} fill={i === 4 ? p.accent : p.ink} />;
          })}
        </svg>

        {/* ── Copy ── */}
        <div style={{ position: 'absolute', left: PAD, top: textTop, fontFamily: FONTS.pressstart, fontSize: 30, color: p.ink, letterSpacing: '0.06em', textTransform: 'uppercase', opacity: prog(frame, B2 + 6, 20), translate: `${mix(-30, 0, prog(frame, B2 + 6, 26))}px 0` }}>
          <span style={{ color: p.accent }}>■</span> {p.eyebrow}
        </div>
        {frame >= B2 && (
          <>
            <SweepReveal frame={frame} start={B2 + 4} dur={34} blur={14} style={{ position: 'absolute', left: PAD, top: textTop + 70 }}>
              <div style={arcade(p.accent, p.ink, HEAD)}>
                {lines.map((l, i) => (
                  <div key={i}>{l}</div>
                ))}
              </div>
            </SweepReveal>
            <Glint frame={frame} start={B4 + 20} dur={44} style={{ position: 'absolute', left: PAD, top: textTop + 70, ...arcade('#ffffff', 'transparent', HEAD), textShadow: 'none' }}>
              {lines.map((l, i) => (
                <div key={i}>{l}</div>
              ))}
            </Glint>
          </>
        )}

        {/* capability chips: one per beat of bar 3 */}
        {chips.map((c, i) => {
          const at = B3 + i * T.beat;
          const t = prog(frame, at, 22, ease.backOut);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: PAD,
                top: textTop + 90 + lines.length * HEAD * 0.96 + 24 + i * 76,
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                fontFamily: FONTS.rubikmono,
                fontSize: 44,
                whiteSpace: 'nowrap',
                opacity: clamp(prog(frame, at, 8) * 1.2),
                translate: `${mix(-40, 0, t)}px 0`,
              }}
            >
              <span style={{ width: 52, height: 52, borderRadius: 10, background: p.accent, color: '#FCFCF8', display: 'grid', placeItems: 'center', fontSize: 30, scale: String(t) }}>✓</span>
              {c}
            </div>
          );
        })}

        {/* CTA on the downbeat of bar 4 */}
        <div
          style={{
            position: 'absolute',
            right: PAD,
            top: winT + winH + 50,
            padding: '24px 40px',
            background: p.ink,
            color: p.background,
            borderRadius: 12,
            boxShadow: `10px 10px 0 ${p.accent}`,
            fontFamily: FONTS.rubikmono,
            fontSize: 34,
            whiteSpace: 'nowrap',
            opacity: clamp(prog(frame, B4, 10)),
            scale: String(prog(frame, B4, 26, ease.backOut)),
          }}
        >
          {p.cta}
        </div>
      </AbsoluteFill>

      {/* downbeat flash, Swiss red */}
      <AbsoluteFill style={{ background: p.accent, opacity: kick * 0.14, mixBlendMode: dark ? 'screen' : 'multiply', pointerEvents: 'none' }} />
      <FilmOverlay grain={dark ? 0.06 : 0.04} vignette={dark ? 0.4 : 0.12} frame={frame} />
    </AbsoluteFill>
  );
}
