import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text, toggle } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Dust, FilmOverlay, clamp, displayFace, ease, hexA, mix, prog, rand, shade, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Speaker Lower Third',
  category: 'lower-third',
  description:
    'Lower third for telethons, livestreams and impact films: a ground line runs out, a heart-shaped pixel tree grows on it, the name types on, and a live total counts up. Folds away on the last beat.',
  tags: ['lower third', 'name tag', 'telethon', 'livestream', 'fundraising', 'nonprofit', 'speaker'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames. 6 s = 3 bars.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(3) };

export const schema = z.object({
  name: text('Name').default('Ines Okonkwo'),
  role: text('Role').default('Nursery lead, Understory'),
  showTotal: toggle('Show running total').default(true),
  total: num(0, 1000000, 10, 'Total raised').default(31240),
  currency: text('Currency sign').default('$'),
  totalLabel: text('After the total').default('raised of $48,000'),
  progress: num(0, 100, 1, 'Leaves lit (% of goal)').default(65),
  headshot: image('Headshot (optional)').default(''),
  footage: image('Background still (optional)').default(''),
  font: font('Name font').default('vt323'),
  plate: color('Plate').default('#0E1A14'),
  ink: color('Text').default('#EAF2DC'),
  accent: color('Lit leaves').default('#B5E550'),
  accent2: color('Trunk & ground').default('#4E8A5B'),
  pop: color('Total').default('#FF9F43'),
});

// A pixel portrait, so the "with photo" layout can be previewed.
const FACE = ['............', '...hhhhhh...', '..hhhhhhhh..', '..hhssssh...', '..hsssssh...', '..sksssks...', '..sssssss...', '...ssssss...', '....sss.....', '..vvvsvvvv..', '.vvvvvvvvvv.', '.vvvvvvvvvv.'];
const TONE: Record<string, string> = { h: '#2B1B14', s: '#C98A5E', k: '#2B1B14', v: '#FF9F43' };
const SAMPLE_HEADSHOT = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" shape-rendering="crispEdges"><rect width="12" height="12" fill="#4E8A5B"/>${FACE.flatMap((r, y) => [...r].map((c, x) => (TONE[c] ? `<rect x="${x}" y="${y}" width="1" height="1" fill="${TONE[c]}"/>` : ''))).join('')}</svg>`,
)}`;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'with-photo': { headshot: SAMPLE_HEADSHOT, name: 'Tomas Reyes', role: 'Volunteer since 2024', total: 38900, progress: 81 },
  'name-only': { showTotal: false, name: 'Dr. Hana Lindqvist', role: 'Forest ecologist, Harrow Ridge', progress: 100 },
  matcha: { plate: '#EEF1E6', ink: '#1E2A1A', accent: '#6A8D3A', accent2: '#8FA873', pop: '#D9512F', font: 'bricolage' },
  dusk: { plate: '#2B1B2E', ink: '#FFE9D6', accent: '#FF8E5E', accent2: '#A0557A', pop: '#FFD27F', name: 'Marcus Bell', role: 'Matching donor' },
};

type P = z.infer<typeof schema>;
type Cell = { x: number; y: number };

// ---- heart tree on a 15-cell grid ----
const MID = 7;
const CROWN = 13;
const ROWS = 18;
const wood: Cell[] = [];
for (let y = 7; y < ROWS; y++) {
  const half = y === ROWS - 1 ? 2 : y > 10 ? 1 : 0;
  for (let x = MID - half; x <= MID + half; x++) wood.push({ x, y });
}
for (let i = 1; i <= 3; i++) wood.push({ x: MID - i, y: 10 - i }, { x: MID + i, y: 9 - i });
const isWood = new Set(wood.map((c) => `${c.x},${c.y}`));
const leaves: Cell[] = [];
for (let y = 0; y < CROWN; y++)
  for (let x = 0; x < MID * 2 + 1; x++) {
    const u = ((x - MID) / MID) * 1.2;
    const v = 1.22 - (y / (CROWN - 1)) * 2.26;
    if ((u * u + v * v - 1) ** 3 - u * u * v * v * v <= 0 && !isWood.has(`${x},${y}`)) leaves.push({ x, y });
  }
leaves.sort((a, b) => b.y + rand(b.x * 7 + b.y) * 2 - (a.y + rand(a.x * 7 + a.y) * 2));

function HeartTree({ p, frame, start, out, s }: { p: P; frame: number; start: number; out: number; s: number }) {
  const lit = Math.round((leaves.length * p.progress) / 100);
  const gap = s * 0.12;
  const cell = (c: Cell, key: string, fill: string, delay: number, hollow = false) => {
    const k = prog(frame, start + delay, 12, ease.backOut) * (1 - prog(frame, out + (ROWS - c.y) * -0.6 + 12, 10, ease.in));
    if (k <= 0.01) return null;
    const d = (s - gap) * k;
    const inset = (s - d) / 2;
    return <rect key={key} x={c.x * s + inset} y={c.y * s + inset} width={d} height={d} fill={hollow ? shade(p.accent2, -0.3) : fill} stroke={hollow ? shade(p.accent2, 0.2) : 'none'} strokeWidth={hollow ? 1.5 : 0} />;
  };
  return (
    <svg width={s * (MID * 2 + 1)} height={s * ROWS} style={{ overflow: 'visible', display: 'block' }}>
      {wood.map((c, i) => cell(c, `w${i}`, shade(p.accent2, c.x > MID ? -0.35 : c.y > 12 ? 0 : -0.2), (ROWS - c.y) * 1.3))}
      {leaves.map((c, i) => {
        // Leaves catch the light one at a time, so the hold never freezes.
        const tw = Math.max(0, Math.sin(frame / 16 + rand(i * 5.1) * 40)) ** 6 * 0.4;
        // On beat 8 a band of light runs through the crown and hops the lit leaves up a touch.
        const band = Math.max(0, 1 - Math.abs(c.x + (CROWN - c.y) * 0.5 - mix(-4, 26, (frame - T.beats(8)) / 44)) / 2.6);
        const l = (MID - c.x) * 0.03 + (6 - c.y) * 0.025 + (rand(i * 3.3) - 0.5) * 0.3 + tw + band * 0.6;
        return cell(i < lit ? { x: c.x, y: c.y - band * 0.45 } : c, `l${i}`, shade(p.accent, clamp(l, -0.4, 0.72)),12 + (CROWN - c.y) * 1.5 + rand(i) * 9, i >= lit);
      })}
    </svg>
  );
}

const PINE = ['..#..', '.###.', '.###.', '#####', '#####', '..#..'];
const pinePath = (x: number, y: number, s: number) =>
  PINE.flatMap((r, j) => [...r].map((c, i) => (c === '#' ? `M${x + i * s} ${y - (PINE.length - j) * s}h${s + 0.5}v${s + 0.5}h${-s - 0.5}z` : ''))).join('');

/** Stand-in footage: a pixel forest at night, in slow parallax. */
function Stage({ p, frame, W, H }: { p: P; frame: number; W: number; H: number }) {
  if (p.footage) return <Img src={p.footage} style={{ position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover' }} />;
  const layers = [
    { s: 9, y: 560, c: shade(p.accent2, -0.45), v: 0.12, a: 0.55 },
    { s: 15, y: 700, c: shade(p.accent2, -0.58), v: 0.26, a: 0.75 },
    { s: 26, y: 960, c: shade(p.accent2, -0.72), v: 0.5, a: 1 },
  ];
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${shade(p.accent2, -0.74)} 0%, ${shade(p.accent2, -0.36)} 58%, ${shade(p.accent2, -0.7)} 100%)` }}>
      <div style={{ position: 'absolute', left: 700, top: -160, width: 1500, height: 1500, background: `radial-gradient(circle, ${hexA(p.pop, 0.38 + 0.05 * Math.sin(frame / 40))} 0%, ${hexA(p.pop, 0.16)} 26%, ${hexA(p.pop, 0.05)} 46%, ${hexA(p.pop, 0)} 68%)` }} />
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        {layers.map((l, k) => {
          const step = l.s * 6;
          const n = Math.ceil(W / step) + 3;
          return (
            <g key={k} opacity={l.a} transform={`translate(${-frame * l.v} 0)`}>
              <path d={Array.from({ length: n }, (_, i) => pinePath(Math.round(i * step + rand(i + k * 50) * l.s * 2), l.y + Math.round(rand(i * 3 + k) * 3) * l.s, l.s * (rand(i + k * 9) > 0.6 ? 1.5 : 1))).join('')} fill={l.c} />
              <rect x={0} y={l.y - 1} width={W + 300} height={H} fill={l.c} />
            </g>
          );
        })}
      </svg>
      <Dust frame={frame} width={W} height={H} count={34} color={p.accent} seed={8} speed={0.8} opacity={0.6} maxSize={5} />
    </AbsoluteFill>
  );
}

export default function SpeakerLowerThird(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const OUT = video.durationInFrames - 48;

  const S = 19;
  const left = 110;
  const ground = H - 118;
  const treeW = S * (MID * 2 + 1);
  const photo = !!p.headshot;
  const PH = 208;
  const plateX = left + treeW + 26;
  const textX = 34 + (photo ? PH + 8 : 0);

  const pixel = p.font === 'vt323';
  const NAME = (pixel ? 146 : 100) * Math.min(1, 19 / Math.max(1, p.name.length));
  const nameW = p.name.length * NAME * (pixel ? 0.4 : 0.6);
  const roleW = p.role.length * 44 * 0.6;
  const plateW = Math.min(W - plateX - 110, Math.max(nameW + 60, roleW, 560) + textX + 44);
  const plateH = PH;

  const line = prog(frame, 0, 30, ease.inOutSoft) * (1 - prog(frame, OUT + 22, 22, ease.in));
  const open = prog(frame, T.beat, 28, ease.inOutSoft) * (1 - prog(frame, OUT + 6, 24, ease.in));
  const typedN = clamp(Math.floor((frame - T.beats(2)) / 2.4), 0, p.name.length);
  const roleIn = prog(frame, T.beats(3), 26, ease.out);
  const chip = prog(frame, T.beats(5), 22, ease.backOut) * (1 - prog(frame, OUT, 16, ease.in));
  const count = Math.round((p.total * prog(frame, T.beats(5), 78, ease.outSoft)) / 10) * 10;
  const locked = prog(frame, T.beats(5) + 70, 10) * (1 - prog(frame, T.beats(5) + 84, 30));
  const cursor = frame > T.beats(1.5) && frame < OUT && Math.floor(frame / 18) % 2 === 0;
  const lineW = plateX + plateW - left + 40;

  return (
    <AbsoluteFill style={{ fontFamily: FONTS.mono }}>
      <Stage p={p} frame={frame} W={W} H={H} />
      <AbsoluteFill style={{ background: `linear-gradient(0deg, ${hexA('#050A07', 0.6)} 0%, transparent 42%)`, opacity: open }} />

      {/* Plate, opening away from the tree */}
      <div style={{ position: 'absolute', left: plateX, top: ground - plateH, width: plateW, height: plateH, background: p.plate, clipPath: `inset(0 ${(1 - open) * 100}% 0 0)` }}>
        {photo && <Img src={p.headshot} style={{ position: 'absolute', left: 0, top: 0, width: PH, height: PH, objectFit: 'cover' }} />}
        <div style={{ position: 'absolute', left: textX, top: pixel ? 0 : 16, height: 128, display: 'flex', alignItems: 'center', ...displayFace(p.font), fontSize: NAME, lineHeight: 1, letterSpacing: pixel ? 0 : '-0.03em', color: p.ink, whiteSpace: 'pre' }}>
          {p.name.slice(0, typedN)}
          <span style={{ width: NAME * 0.34, height: NAME * 0.6, marginLeft: 8, background: p.accent, opacity: cursor ? 1 : 0 }} />
        </div>
        <div style={{ position: 'absolute', left: textX, bottom: 22, fontSize: 44, lineHeight: 1.2, color: p.ink, whiteSpace: 'nowrap', opacity: roleIn, translate: `0 ${(1 - roleIn) * 22}px` }}>{p.role}</div>
      </div>

      {/* Running total, standing on the plate */}
      {p.showTotal && (
        <div style={{ position: 'absolute', left: plateX, top: ground - plateH - 92, height: 92, padding: '0 28px', display: 'flex', alignItems: 'center', gap: 22, background: p.pop, color: '#1B140A', whiteSpace: 'nowrap', transformOrigin: 'left bottom', scale: `1 ${chip}`, filter: `brightness(${1 + locked * 0.25})` }}>
          <span style={{ fontFamily: FONTS.vt323, fontSize: 96, lineHeight: 0.8, minWidth: `${(p.currency + p.total.toLocaleString('en-US')).length * 0.4}em` }}>
            {p.currency}
            {count.toLocaleString('en-US')}
          </span>
          <span style={{ fontSize: 44, fontWeight: 700, letterSpacing: '-0.03em' }}>{p.totalLabel}</span>
          {/* The same light carries on across the total. */}
          <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, bottom: 0, width: 90, left: `${mix(-20, 115, prog(frame, T.beats(8) + 26, 44, ease.inOutSoft))}%`, background: hexA('#FFF6E4', 0.45), transform: 'skewX(-24deg)' }} />
          </div>
        </div>
      )}

      {/* Ground: a solid run, then loose pixels at the end of it */}
      <div style={{ position: 'absolute', left, top: ground, width: lineW * line, height: S, background: p.accent2 }} />
      {Array.from({ length: 7 }, (_, i) => {
        const k = prog(frame, 20 + i * 3, 12, ease.backOut) * (1 - prog(frame, OUT + 14, 14, ease.in));
        return <div key={i} style={{ position: 'absolute', left: left + lineW + 12 + i * (22 + i * 3), top: ground, width: S, height: S, background: i === 3 ? p.accent : p.accent2, scale: String(k), opacity: 1 - i * 0.1 }} />;
      })}

      <div style={{ position: 'absolute', left, top: ground - ROWS * S, filter: `drop-shadow(0 0 ${22 + 8 * Math.sin(frame / 30)}px ${hexA(p.accent, 0.35 * mix(0, 1, open))})` }}>
        <HeartTree p={p} frame={frame} start={18} out={OUT} s={S} />
      </div>

      <FilmOverlay grain={0.045} vignette={0.3} frame={frame} />
    </AbsoluteFill>
  );
}
