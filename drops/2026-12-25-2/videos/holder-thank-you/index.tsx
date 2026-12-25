import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Grain, WordsIn, clamp, displayFace, ease, mix, prog, tempo } from '@/kit';
import { Tondo, type Inks } from './tondo';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Holder Thank You',
  category: 'thank-you',
  description: 'Square thank-you post for a community: tokens drop into a grid on the beat, a counter runs to your number, a big "Thank you" lands, then your message and signature. Optional photo or artwork in the disc.',
  tags: ['thank you', 'community', 'holders', 'supporters', 'mint', 'milestone', 'web3', 'square'],
};

const FPS = 60;
const T = tempo(FPS, 120); // beat = 30 frames, bar = 120
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.bars(6) };

export const schema = z.object({
  count: num(0, 100000, 1, 'Number').default(1919),
  countLine: text('Line under the number').default('minted in 41 minutes'),
  thanks1: text('Big line 1').default('Thank'),
  thanks2: text('Big line 2').default('you'),
  message: textarea('Message').default('1,204 of you now own a piece. Some of you even queued in the rain outside Halle Neun.'),
  from: text('Signed by').default('Lena, Idris and the Tondo team'),
  note: text('Small note').default('Your tondo is in your wallet'),
  photo: image('Photo or artwork (optional)').default(''),
  logo: image('Logo (optional)').default(''),
  font: font('Big type').default('shrikhand'),
  seed: num(1, 99, 1, 'Artwork').default(12),
  background: color('Background').default('#F2B90F'),
  flood: color('Thank-you colour').default('#D9381E'),
  paper: color('Paper').default('#F2EBDD'),
  ink: color('Ink').default('#111111'),
  accent: color('Red').default('#D9381E'),
  accent2: color('Blue').default('#1D4E9E'),
  pop: color('Yellow').default('#F2B90F'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  backers: { font: 'fraunces', count: 842, countLine: 'backers in nine days', message: 'You paid for the kiln, the clay and the van. The first bowls ship on 3 March.', from: 'Marta, Studio Kom', note: 'Tracking arrives by email', background: '#E9B44C', flood: '#2C7873', paper: '#F4E9D8', ink: '#2E2A24', accent: '#D96C3D', accent2: '#2C7873', pop: '#E9B44C', seed: 57 },
  riso: { font: 'syne', background: '#FFE800', flood: '#FF48B0', paper: '#F4EFE6', ink: '#1F2A6B', accent: '#FF48B0', accent2: '#0078BF', pop: '#FFE800', seed: 8 },
  'team-of-ten': { count: 10000, countLine: 'wallets opened this year', message: 'We are ten people in one room. You made it feel a lot bigger than that.', from: 'Everyone at Tondo', note: 'See you in the new year', background: '#F2EBDD', flood: '#1D4E9E', seed: 31 },
};

type P = z.infer<typeof schema>;
const S = video.width;
const [B2, B3, B4, B6, END] = [1, 2, 3, 5, 6].map((n) => T.bars(n));
const ADVANCE: Record<string, number> = { shrikhand: 0.67, syne: 0.84, fraunces: 0.62, unbounded: 0.84, anton: 0.46, bebas: 0.42, instrument: 0.45 };
const CELL = 270;
const TR = 118; // token radius in the grid

const luma = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

/** Order the 16 cells fill in: bottom row first, two at a time from the outside in. */
const FILL = [12, 15, 13, 14, 8, 11, 9, 10, 4, 7, 5, 6, 0, 3, 1, 2];

export default function HolderThankYou(p: P) {
  const frame = useCurrentFrame();
  const face = displayFace(p.font);
  const adv = ADVANCE[p.font] ?? 0.66;
  const track = p.font === 'shrikhand' ? '-0.01em' : '-0.045em';
  const inks: Inks = { ink: p.ink, paper: '#FBF6EA', red: p.accent, blue: p.accent2, yellow: p.pop };
  const onFlood = luma(p.flood) > 165 ? p.ink : p.paper;

  // ---- Bars 1-2: grid, then two rolling rows with the number between them ----
  const split = prog(frame, B2 - 6, 30, ease.inOut);
  const rollX = Math.max(0, frame - B2) * 2.2 + split * 40;
  const run = prog(frame, B2 + 6, T.beats(2.6), ease.outSoft);
  const shown = Math.round(p.count * run).toLocaleString('en-US');
  const finalText = p.count.toLocaleString('en-US');
  const numSize = Math.min(370, 980 / (finalText.length * adv * 0.94));
  const land = frame > B2 + T.beats(2.8) ? Math.exp(-(frame - B2 - T.beats(2.8)) / 7) * 0.05 : 0;

  const tokens = FILL.map((cell, i) => {
    const row = Math.floor(cell / 4), col = cell % 4;
    const hit = 8 + Math.floor(i / 2) * 14; // two land together, about every eighth note
    const fall = 26;
    const u = clamp((frame - hit + fall) / fall);
    const y1 = CELL / 2 + row * CELL;
    const y = mix(-CELL - 60, y1, u * u);
    const age = frame - hit;
    const squash = age >= 0 ? 1 - Math.exp(-age / 7) * Math.cos(age * 0.5) * 0.16 : 1;
    // Middle rows leave through the sides; outer rows slide half off and start rolling.
    const outer = row === 0 || row === 3;
    const dir = row === 0 ? 1 : row === 3 ? -1 : row === 1 ? -1 : 1;
    const x = CELL / 2 + col * CELL;
    return { cell, row, u, x, y, squash, outer, dir };
  });

  // ---- Bar 3: flood + big thank you ------------------------------------------
  const flood = prog(frame, B3 - 8, 24, ease.inOutSoft);
  const up = prog(frame, B4 - 6, 34, ease.inOut);
  const bigLen = Math.max(p.thanks1.length, p.thanks2.length + 1.4, 3);
  const big = Math.min(385, 895 /(bigLen * adv));
  const word = (i: number) => prog(frame, B3 + i * T.beats(1), 20, ease.backOut);
  // The token rolls in and stops as the full stop.
  const stop = prog(frame, B3 + T.beats(2) - 26, 44, ease.out);

  // ---- Bars 4-6: message, signature ------------------------------------------
  const discR = mix(big * 0.17, p.photo ? 250 : 330, up);
  const line2W = p.thanks2.length * big * adv;
  const dotX = 74 + line2W + big * 0.2;
  const discX = mix(mix(S + 200, dotX, stop), p.photo ? 800 : 880, up);
  const discY = mix(540 + big * 0.62, p.photo ? 270 : 210, up);
  const ticks = [0, 1, 2, 3, 4].reduce((s, i) => s + prog(frame, B4 + T.beats(2 + i * 2), 20, ease.backOut) * 90, 0);
  const discTurn = -(1 - stop) * 420 + up * 180 + ticks;
  const small = mix(1, 0.47, up);
  const close = prog(frame, END - 22, 22, ease.in);
  const mSize = p.message.length > 110 ? 48 : 58;

  return (
    <AbsoluteFill style={{ background: p.background, color: p.ink, overflow: 'hidden', fontFamily: FONTS.outfit }}>
      {frame < B3 + 20 && (
        <>
          <svg width={S} height={S} style={{ position: 'absolute', inset: 0 }}>
            {tokens.map((t) => {
              if (t.u <= 0) return null;
              if (!t.outer) {
                const x = t.x + t.dir * split * 1150;
                return split < 1 && <Tondo key={t.cell} id={`ty-${t.cell}`} seed={p.seed + t.cell * 7} x={x} y={t.y} r={TR} inks={inks} turn={((x - t.x) / TR) * 57.3} squash={t.squash} line={6} shadow={9} />;
              }
              // Rows wrap over five cells, so a token is always arriving.
              const shift = t.dir * rollX;
              const span = CELL * 5;
              const x = ((((t.x + shift + CELL) % span) + span) % span) - CELL;
              const y = t.y + (t.row === 0 ? -1 : 1) * split * 62;
              return <Tondo key={t.cell} id={`ty-${t.cell}`} seed={p.seed + t.cell * 7} x={x} y={y} r={TR} inks={inks} turn={(shift / TR) * 57.3} squash={t.squash} line={6} shadow={9} />;
            })}
            {/* A fifth token per row fills the gap the wrap opens */}
            {frame > B2 - 6 && [0, 3].map((row) => {
              const dir = row === 0 ? 1 : -1;
              const shift = dir * rollX;
              const span = CELL * 5;
              const home = row === 0 ? -CELL / 2 : CELL * 4.5;
              const x = ((((home + shift + CELL) % span) + span) % span) - CELL;
              return <Tondo key={row} id={`ty-x${row}`} seed={p.seed + 120 + row} x={x} y={CELL / 2 + row * CELL + (row === 0 ? -62 : 62) * split} r={TR} inks={inks} turn={(shift / TR) * 57.3} line={6} shadow={9} />;
            })}
          </svg>
          {frame >= B2 && (
            <div style={{ position: 'absolute', left: 0, right: 0, top: 250, height: 580, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ ...face, fontSize: numSize, lineHeight: 0.98, letterSpacing: track, fontVariantNumeric: 'tabular-nums', scale: String(mix(0.6, 1, prog(frame, B2 + 2, 24, ease.backOut)) * (1 + land)), opacity: clamp(prog(frame, B2 + 2, 10) * 2), paddingRight: numSize * 0.04 }}>{shown}</div>
              <div style={{ fontFamily: FONTS.fraunces, fontWeight: 600, fontSize: Math.min(70, 940 / (Math.max(6, p.countLine.length) * 0.52)), lineHeight: 1.2, marginTop: 20, whiteSpace: 'nowrap', opacity: prog(frame, B2 + T.beats(1), 18), translate: `0 ${(1 - prog(frame, B2 + T.beats(1), 26)) * 40}px` }}>{p.countLine}</div>
            </div>
          )}
        </>
      )}

      {frame >= B3 - 8 && (
        <AbsoluteFill style={{ clipPath: `circle(${flood * 780 * (1 - close)}px at ${mix(540, discX, close)}px ${mix(540, discY, close)}px)`, background: p.flood, color: onFlood }}>
          {/* A quiet pair of quarters turns behind the words */}
          <svg width={S} height={S} style={{ position: 'absolute', inset: 0 }}>
            <g transform={`translate(${mix(540, 180, up)} ${mix(540, 1010, up)}) rotate(${(frame - B3) * 0.22}) scale(5.2)`} fill={p.ink} opacity={0.13}>
              <path d="M0 0H100A100 100 0 0 1 0 100Z" />
              <path d="M0 0H-100A100 100 0 0 1 0-100Z" />
            </g>
          </svg>
          <div style={{ position: 'absolute', left: 74, top: mix(540 - big * 1.02, 84, up), transformOrigin: '0 0', scale: String(small), ...face, fontSize: big, lineHeight: 0.98, letterSpacing: track, whiteSpace: 'nowrap' }}>
            {[p.thanks1, p.thanks2].map((w, i) => (
              <div key={i} style={{ transformOrigin: '20% 90%', scale: String(mix(0.3, 1, word(i))), rotate: `${(1 - word(i)) * -14}deg`, opacity: clamp(word(i) * 3) }}>{w}</div>
            ))}
          </div>
          <svg width={S} height={S} style={{ position: 'absolute', inset: 0 }}>
            {stop > 0 && <Tondo id="ty-dot" seed={p.seed} x={discX} y={discY} r={discR} inks={inks} turn={discTurn} line={mix(5, 8, up)} shadow={mix(6, 14, up)} image={p.photo && up > 0.02 ? p.photo : undefined} />}
            {[[151, 0.19, 5], [127, 0.11, 9]].map(([deg, k, s], i) => {
              const inn = prog(frame, B4 + 24 + i * 8, 28, ease.backOut);
              const a = ((deg + Math.sin(frame / 55 + i * 2) * 4) * Math.PI) / 180;
              const r = discR * k;
              const d = discR + r + 14;
              return <Tondo key={s} id={`ty-s${s}`} seed={p.seed + s * 11} x={discX + Math.cos(a) * d} y={discY + Math.sin(a) * d} r={r * inn} inks={inks} turn={frame * (i ? 0.9 : -0.7)} line={6} shadow={7} />;
            })}
          </svg>

          {frame >= B4 && (
            <>
              <WordsIn text={p.message} frame={frame} start={B4 + 14} stagger={5} dur={24} style={{ position: 'absolute', left: 74, top: 562, width: 932, fontFamily: FONTS.fraunces, fontWeight: 600, fontSize: mSize, lineHeight: 1.2 }} />
              <div style={{ position: 'absolute', left: 74, right: 74, bottom: 74 }}>
                <div style={{ height: 7, background: onFlood, width: `${prog(frame, B6 - T.beats(3), 34, ease.inOut) * 100}%` }} />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 30, marginTop: 22, opacity: prog(frame, B6 - T.beats(2), 18), translate: `0 ${(1 - prog(frame, B6 - T.beats(2), 26)) * 40}px` }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: Math.min(52, 900 / (Math.max(8, p.from.length) * 0.55)), letterSpacing: '-0.02em', lineHeight: 1.15, whiteSpace: 'nowrap' }}>{p.from}</div>
                    <div style={{ fontWeight: 500, fontSize: 44, lineHeight: 1.25, marginTop: 4 }}>{p.note}</div>
                  </div>
                  {p.logo && <Img src={p.logo} style={{ height: 96, maxWidth: 260, objectFit: 'contain' }} />}
                </div>
              </div>
            </>
          )}
        </AbsoluteFill>
      )}
      <Grain opacity={0.12} frame={frame} />
    </AbsoluteFill>
  );
}
