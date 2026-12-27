import { useLayoutEffect, useRef } from 'react';
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS, type FontKey } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, WordsIn, clamp, displayFace, ease, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'One Million Evenings',
  category: 'milestone',
  description: 'Milestone story: one sun fills the frame, then every beat the camera pulls back and the number gains a zero until the suns become halftone dots that draw one huge sunset.',
  tags: ['milestone', 'thank you', 'story', 'vertical', 'counter', 'halftone'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  goal: text('Number').default('1,000,000'),
  label: text('What it counts').default('evenings given back'),
  message: textarea('Message').default('That many times, someone closed the laptop at six and let Gloam finish.'),
  thanks: text('Thank-you line').default('Thank you for logging off.'),
  signature: text('Signature').default('gloam 12 january 2027'),
  photo: image('Team photo (optional)').default(''),
  font: font('Number font').default('syne'),
  sky: color('Paper').default('#FFEDE1'),
  sun: color('Sun').default('#FF4F6D'),
  hills: color('Hills').default('#7B2CBF'),
  haze: color('Sky dots').default('#FF9E8A'),
  pop: color('Last light').default('#FFB627'),
  ink: color('Text').default('#3D0E2A'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'ten-thousand': { goal: '10,000', label: 'teams on board', message: 'From a two-person bakery in Porto to a hospital rota in Leeds.', thanks: 'Thank you, all of you.', sky: '#EEF1E6', sun: '#E85D3F', hills: '#4F7A3A', haze: '#B8CC8E', pop: '#F2B632', ink: '#1E2A1A' },
  midnight: { sky: '#2B1B2E', sun: '#FF8E5E', hills: '#E5487A', haze: '#7A4A6E', pop: '#FFD27F', ink: '#FFE9D6' },
  riso: { font: 'archivo', goal: '250,000', label: 'drafts approved', message: 'And not one was sent without a yes.', thanks: 'Thanks for reading them.', sky: '#F4EFE6', sun: '#FF48B0', hills: '#0078BF', haze: '#7FC4E8', pop: '#FFE800', ink: '#1F2A6B' },
};

type P = z.infer<typeof schema>;

const W = 1080;
const H = 1920;
const PIC = 1210; // the picture ends here; type lives below
const HIT = T.bars(2); // the full number lands
const WIDE: Partial<Record<FontKey, number>> = { syne: 0.89, unbounded: 0.95, archivo: 0.72, anton: 0.47, bebas: 0.43, bricolage: 0.58 };

/** 1, 10, 100 … then the goal itself. */
const steps = (goal: string) => {
  const digits = goal.replace(/\D/g, '');
  const n = Math.max(2, digits.length);
  return Array.from({ length: n }, (_, i) => (i === n - 1 ? goal : (10 ** i).toLocaleString('en-US')));
};

/** The sunset each dot samples: which ink, and how big (0..1). */
function sample(x: number, y: number, sunY: number, t: number): [0 | 1 | 2 | 3, number] {
  const horizon = 850;
  const cx = W / 2;
  const hill = y > horizon - 150 * Math.max(0, 1 - Math.abs(x - 930) / 300) - 80 * Math.max(0, 1 - Math.abs(x - 60) / 330);
  if (y < horizon) {
    if (hill) return [1, 0.94];
    if (Math.hypot(x - cx, y - sunY) < 338) return [0, 1];
    const v = y / horizon;
    // A band of last light high on the right, the rest is haze thickening toward the water.
    if (y > 150 && y < 235 && x > 610 + (y - 150) * 0.8) return [3, 0.72];
    return [2, 0.16 + v * 0.52];
  }
  // Reflection: bars that shorten as they come closer and slide with the swell.
  const d = (y - horizon) / (PIC - horizon);
  const band = Math.floor(d * 6);
  const half = 350 * (1 - d * 0.72) + Math.sin(t * 2.2 + band * 1.9) * 46;
  if (band % 2 === 0 && Math.abs(x - cx - Math.sin(t * 1.4 + band) * 22) < half) return [band === 2 ? 3 : 0, 0.92];
  return [2, 0.3 + 0.12 * Math.sin(x / 90 + t * 2 + y / 40)];
}

function Dots({ f, p, end, starts }: { f: number; p: P; end: number; starts: number[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const cols = keys(
    f,
    [0, ...starts.slice(1).flatMap((s) => [s - 6, s + 16])],
    [1, ...starts.slice(1).flatMap((_, i) => {
      const at = (k: number) => 37 ** (k / (starts.length - 1));
      return [at(i), at(i + 1)];
    })],
    ease.inOut,
  ) * (f < starts[1] - 6 ? 1 + Math.sin(f / 16) * 0.012 : 1);

  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, W, PIC);
    const cell = W / cols;
    const oy = 640;
    const inks = [p.sun, p.hills, p.haze, p.pop];
    const picture = clamp((cols - 4) / 24);
    const wave = prog(f, HIT, 70, ease.out) * 1500;
    const sunY = 610 + prog(f, HIT, end - HIT, ease.inOutSoft) * 190;
    const t = (f - HIT) / FPS;
    const nx = Math.ceil(cols / 2) + 1;
    const ny = Math.ceil(oy / cell) + 1;
    for (let gy = -ny; gy <= ny; gy++)
      for (let gx = -nx; gx <= nx; gx++) {
        const x = W / 2 + gx * cell;
        const y = oy + gy * cell;
        if (y < -cell || y > PIC + cell) continue;
        const id = (gx + 60) * 131 + gy + 90;
        const [ink, tone] = sample(x, y, sunY, Math.max(0, t));
        // Each sun takes its place in the picture at its own moment during the pull-back.
        const placed = clamp((picture * 1.5 - rand(id) * 0.5) / 0.5);
        const early = gx === 0 && gy === 0 ? 0 : [0, 0, 3, 0, 2][Math.floor(rand(id * 1.7) * 5)];
        const dist = Math.hypot(x - W / 2, y - 610);
        const crest = f >= HIT ? Math.exp(-(((dist - wave) / 120) ** 2)) * (1 - prog(f, HIT, 70)) : 0;
        const leave = prog(f, end - 34 + (y / PIC) * 12, 20, ease.in);
        const arrive = f < 26 ? ease.backOut(clamp(f / 26)) : 1;
        const radius = cell * 0.5 * mix(0.8, Math.sqrt(tone) * 0.94, placed) * (1 + crest * 0.75) * (1 - leave) * arrive;
        if (radius < 0.3) continue;
        ctx.fillStyle = inks[placed > 0.5 ? ink : early];
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
  });

  const cell = W / cols;
  const r = cell * 0.4;
  return (
    <>
      <canvas ref={ref} width={W} height={PIC} style={{ position: 'absolute', left: 0, top: 0, width: W, height: PIC }} />
      {p.photo && r > 12 && (
        <Img src={p.photo} style={{ position: 'absolute', left: W / 2 - r * 0.86, top: 640 - r * 0.86, width: r * 1.72, height: r * 1.72, borderRadius: '50%', objectFit: 'cover', scale: String(prog(f, 6, 26, ease.backOut)) }} />
      )}
    </>
  );
}

export default function OneMillionEvenings(p: P) {
  const f = useCurrentFrame();
  const { durationInFrames: end } = useVideoConfig();
  const list = steps(p.goal);
  const starts = list.map((_, i) => (i === 0 ? 0 : HIT - (list.length - 1 - i) * T.beat));
  const now = starts.filter((s) => f >= s).length - 1;

  const units = [...p.goal].reduce((n, ch) => n + (/\d/.test(ch) ? 1 : 0.42), 0);
  // Capped so short numbers leave room for the message and the thank-you below.
  const size = Math.min(162,(W - 164) / (units * (WIDE[p.font] ?? 0.62)));
  const out = prog(f, end - 30, 26, ease.in);
  const punch = keys(f, [HIT, HIT + 5, HIT + 34], [0, 1, 0], [ease.out, ease.outSoft]);
  const face = { ...displayFace(p.font), fontSize: size, lineHeight: 1, letterSpacing: '-0.045em', whiteSpace: 'nowrap' as const };
  const boxH = size * 1.16;
  const top = PIC + 44;

  return (
    <AbsoluteFill style={{ backgroundColor: p.sky, color: p.ink, fontFamily: FONTS.bricolage, overflow: 'hidden' }}>
      <Dots f={f} p={p} end={end} starts={starts} />
      {/* Paper edge under the picture */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: PIC, bottom: 0, background: p.sky }} />

      <div style={{ position: 'absolute', inset: 0, opacity: 1 - out, translate: `0 ${out * 24}px` }}>
        {/* The number rolls up one place per beat */}
        <div style={{ position: 'absolute', left: 72, right: 0, top, height: boxH, overflow: 'hidden', scale: String(1 + punch * 0.045), transformOrigin: '0 50%' }}>
          {list.map((s, i) => {
            if (i < now - 1 || i > now) return null;
            const come = i === 0 ? prog(f, 8, 26, ease.out) : prog(f, starts[i], 14, ease.out);
            const go = i < now ? prog(f, starts[i + 1], 12, ease.out) : 0;
            return (
              <div key={i} style={{ ...face, position: 'absolute', left: 0, top: size * 0.04, color: i === list.length - 1 && punch > 0.4 ? p.sun : p.ink, translate: `0 ${(1 - come) * boxH - go * boxH}px` }}>
                {s}
              </div>
            );
          })}
        </div>
        <div style={{ position: 'absolute', left: 78, top: top + boxH + 14, fontFamily: FONTS.majormono, fontSize: Math.min(54, 900 / (p.label.length * 0.62)), lineHeight: 1, WebkitTextStroke: `1.6px ${p.ink}`, opacity: prog(f, 16, 24) }}>{p.label}</div>

        <WordsIn text={p.message} frame={f} start={HIT + T.beats(2)} stagger={3} style={{ position: 'absolute', left: 78, width: 900, top: top + boxH + 100, fontSize: 48, fontWeight: 400, lineHeight: 1.24, letterSpacing: '-0.01em' }} />

        <div style={{ position: 'absolute', left: 78, right: 78, bottom: 84, display: 'flex', alignItems: 'center', gap: 28 }}>
          {p.photo && <Img src={p.photo} style={{ width: 124, height: 124, borderRadius: '50%', objectFit: 'cover', scale: String(prog(f, HIT + T.beats(5), 24, ease.backOut)) }} />}
          <div>
            <WordsIn text={p.thanks} frame={f} start={HIT + T.beats(5)} stagger={4} style={{ ...displayFace('bricolage'), fontSize: p.photo ? 54 : 64, lineHeight: 1.1, letterSpacing: '-0.03em' }} />
            <div style={{ fontFamily: FONTS.majormono, fontSize: 34, lineHeight: 1, marginTop: 20, WebkitTextStroke: `1.1px ${p.ink}`, opacity: prog(f, HIT + T.beats(6), 24) }}>{p.signature}</div>
          </div>
        </div>
      </div>
      <FilmOverlay grain={0.1} vignette={0} frame={f} />
    </AbsoluteFill>
  );
}
