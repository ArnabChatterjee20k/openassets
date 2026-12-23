import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Streaks, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Downloads Milestone',
  category: 'milestone',
  description: 'Square milestone post: ribbons of cloakroom tickets race past while a ticket-machine counter rolls up, locks on your number and tears off in a burst of stubs.',
  tags: ['podcast', 'milestone', 'counter', 'downloads', 'thank you', 'social'],
};

// 60 fps, 120 BPM: one beat = 30 frames, four bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  show: text('Show name').default('Coat Check'),
  lead: text('Lead-in').default('You just checked in'),
  count: num(100, 9999000, 100, 'Milestone').default(100000),
  unit: text('Unit').default('downloads'),
  thanks: text('Thank-you line').default('Thanks for hanging with us.'),
  stat: text('Small print').default('12 episodes · 41 countries'),
  cover: image('Cover art (optional)').default(''),
  font: font('Number font').default('dela'),
  background: color('Room').default('#12001F'),
  surface: color('Ribbons').default('#3A0A5C'),
  accent: color('Light 1').default('#B026FF'),
  accent2: color('Light 2').default('#FF2E88'),
  ticket: color('Ticket').default('#FFD600'),
  textColor: color('Text').default('#FBEFFF'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  acid: { background: '#0B0B0B', surface: '#2A2A2A', accent: '#5BE024', accent2: '#FF00E5', ticket: '#C6FF00', textColor: '#F0FFE0', count: 1000000, unit: 'plays', stat: '3 seasons · 64 episodes' },
  'cherry-cola': { background: '#2A0A10', surface: '#5E1524', accent: '#E3173E', accent2: '#FF7A5C', ticket: '#F7B32B', textColor: '#FFE8E0', font: 'shrikhand', show: 'Second Shift', lead: 'Table for', count: 25000, unit: 'subscribers', thanks: 'Thanks for staying up late.', stat: 'New episode every Monday' },
  'sunset-sorbet': { background: '#FFEDE1', surface: '#FFC2AE', accent: '#FF8A5C', accent2: '#FF4F6D', ticket: '#FFB627', textColor: '#3D0E2A', font: 'unbounded', show: 'Slow Mornings', lead: 'We just reached', count: 10000, unit: 'listeners', thanks: 'You make mornings better.', stat: 'Season 2 starts May 4' },
};

type P = z.infer<typeof schema>;

const HIT = T.bars(2); // bar 3 downbeat: the counter locks
const ROLL = T.beats(1); // the counter starts

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** A digit wheel showing `pos` (fractional: 3.5 is halfway between 3 and 4). */
function Wheel({ pos, blur, size, dim }: { pos: number; blur: number; size: number; dim: boolean }) {
  const row = size * 1.12;
  const base = Math.floor(pos);
  const frac = pos - base;
  return (
    <div style={{ position: 'relative', width: size * 0.77, height: row, overflow: 'hidden', opacity: dim ? 0.2 : 1 }}>
      <div style={{ position: 'absolute', inset: 0, translate: `0 ${-frac * row}px`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
        {[0, 1].map((k) => (
          <div key={k} style={{ position: 'absolute', top: k * row, width: '100%', height: row, lineHeight: `${row}px`, textAlign: 'center' }}>
            {(((base + k) % 10) + 10) % 10}
          </div>
        ))}
      </div>
    </div>
  );
}

/** A long strip of perforated tickets with running serial numbers. */
function Ribbon({ y, angle, offset, from, p, tone, size = 1 }: { y: number; angle: number; offset: number; from: number; p: P; tone: number; size?: number }) {
  const w = 250 * size;
  const h = 112 * size;
  const first = Math.floor(offset / w);
  const fill = [p.surface, p.accent2, p.accent][tone];
  const ink = tone === 0 ? hexA(p.textColor, 0.55) : p.background;
  return (
    <div style={{ position: 'absolute', left: -260, top: y, width: 1600, height: h, rotate: `${angle}deg`, boxShadow: `0 16px 40px ${hexA('#05000A', isDark(p.background) ? 0.5 : 0.12)}` }}>
      {Array.from({ length: Math.ceil(1600 / w) + 2 }, (_, i) => {
        const n = first + i;
        return (
          <div key={i} style={{ position: 'absolute', left: n * w - offset, top: 0, width: w + 1, height: h, background: fill, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 * size, fontFamily: FONTS.chakra, fontWeight: 700, fontSize: 38 * size, letterSpacing: '0.06em', color: ink }}>
            <div style={{ position: 'absolute', left: 0, top: 6, bottom: 6, borderLeft: `${4 * size}px dashed ${tone === 0 ? hexA(p.background, 0.8) : hexA(p.background, 0.7)}` }} />
            <svg width={56 * size} height={54 * size} viewBox="0 0 56 54">
              {[18, 40, 28, 52, 34, 20].map((b, k) => (
                <rect key={k} x={k * 10} y={27 - b / 2} width={5} height={b} fill={ink} />
              ))}
            </svg>
            {String(Math.abs(from + n) % 100000).padStart(5, '0')}
          </div>
        );
      })}
    </div>
  );
}

const TW = 940;
const TH = 372;
const STUB = 176; // width of the tear-off stub on the right
const mainPath = `M20,0 H${TW - STUB - 22} A22,22 0 0 0 ${TW - STUB},22 V${TH - 22} A22,22 0 0 0 ${TW - STUB - 22},${TH} H20 A20,20 0 0 1 0,${TH - 20} V${TH / 2 + 34} A34,34 0 0 0 0,${TH / 2 - 34} V20 A20,20 0 0 1 20,0 Z`;
const stubPath = `M22,0 H${STUB - 20} A20,20 0 0 1 ${STUB},20 V${TH / 2 - 34} A34,34 0 0 0 ${STUB},${TH / 2 + 34} V${TH - 20} A20,20 0 0 1 ${STUB - 20},${TH} H22 A22,22 0 0 0 0,${TH - 22} V22 A22,22 0 0 0 22,0 Z`;

export default function DownloadsMilestone(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const END = video.durationInFrames;
  const dark = isDark(p.background);
  const print = dark ? p.background : p.textColor;
  const cx = W / 2;
  const cy = 520;

  const roll = prog(frame, ROLL, HIT - ROLL, ease.inOutSoft);
  const target = Math.round(p.count);
  const value = target * roll;
  const speed = Math.abs(target * (prog(frame + 1, ROLL, HIT - ROLL, ease.inOutSoft) - roll)); // counts per frame
  const digits = String(target).length;
  const places = Math.max(digits, 4);
  const commas = Math.floor((places - 1) / 3);
  const SIZE = Math.min(190, (TW - STUB - 84) / (places * 0.77 + commas * 0.3));

  const enter = prog(frame, 4, 34, ease.out);
  const flash = keys(frame, [HIT - 2, HIT + 2, HIT + 34], [0, 1, 0], [ease.out, ease.outSoft]);
  const shock = prog(frame, HIT, 56, ease.out);
  const punch = frame >= HIT ? 1 + 0.09 * Math.exp(-(frame - HIT) / 9) * Math.cos((frame - HIT) / 4) : mix(1, 1.03, prog(frame, HIT - 40, 40, ease.in));
  const tension = frame < HIT ? prog(frame, HIT - 50, 50, ease.in) : 0;
  const shake = tension * Math.sin(frame * 2.7) * 4 + (frame >= HIT ? Math.sin(frame * 2.1) * Math.max(0, 1 - (frame - HIT) / 18) * 12 : 0);
  const tear = prog(frame, HIT, 30, ease.out);
  const out = prog(frame, END - 26, 26, ease.in);
  const push = mix(1, 1.04, prog(frame, 0, END, ease.linear));
  // Ribbons race while the counter runs, then coast.
  const run = frame * 2.2 + 2600 * prog(frame, 0, HIT + 40, ease.inOutSoft);

  const up = (start: number, d = 26) => ({ opacity: prog(frame, start, 14), translate: `0 ${mix(34, 0, prog(frame, start, d))}px` });

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, overflow: 'hidden' }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={false}
        lift={dark ? hexA(p.accent, 0.12) : 'rgba(255,255,255,0.6)'}
        glows={
          dark
            ? [
                { x: cx, y: cy, size: mix(900, 1500, shock), color: hexA(p.accent, 0.7), opacity: 0.5 + 0.35 * tension + 0.2 * shock },
                { x: 960, y: 1040, size: 900, color: hexA(p.accent2, 0.6), opacity: 0.45 + 0.1 * Math.sin(frame / 28) },
              ]
            : []
        }
        grain={0}
        vignette={0}
      />

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px ${shake * 0.5}px`, opacity: 1 - out }}>
        {/* ticket ribbons */}
        <div style={{ position: 'absolute', inset: 0, opacity: enter }}>
          <Ribbon y={36} angle={-9} offset={run * 0.8} from={48210} p={p} tone={0} />
          <Ribbon y={870} angle={-9} offset={9000 - run * 0.9} from={61554} p={p} tone={0} />
          <Ribbon y={690} angle={7} offset={run * 1.15 + 300} from={99870} p={p} tone={1} size={0.82} />
          <Ribbon y={250} angle={7} offset={9000 - run} from={20416} p={p} tone={2} size={0.82} />
        </div>
        {/* quiet the ribbons behind the copy */}
        <AbsoluteFill style={{ background: `linear-gradient(180deg, ${hexA(p.background, 0.86)} 0%, ${hexA(p.background, 0.62)} 27%, ${hexA(p.background, 0.05)} 42%, ${hexA(p.background, 0.1)} 62%, ${hexA(p.background, 0.8)} 76%, ${hexA(p.background, 0.92)} 100%)` }} />
        <Dust frame={frame} width={W} height={H} count={34} color={dark ? p.accent2 : p.accent} seed={3} speed={1} opacity={0.4} maxSize={6} />

        {/* shock rings start outside the ticket */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          {frame >= HIT && (
            <>
              <circle cx={cx} cy={cy} r={500 + shock * 420} fill="none" stroke={p.textColor} strokeWidth={mix(14, 1, shock)} opacity={(1 - shock) * 0.8} />
              <circle cx={cx} cy={cy} r={480 + prog(frame, HIT + 7, 60) * 420} fill="none" stroke={p.accent2} strokeWidth={8} opacity={1 - prog(frame, HIT + 7, 60)} />
            </>
          )}
        </svg>
        <Streaks frame={frame} start={HIT} dur={44} direction="out" count={130} width={W} height={H} cx={cx} cy={cy} seed={4} color={dark ? p.accent : p.accent2} highlight={p.ticket} />

        {/* header */}
        <div style={{ position: 'absolute', zIndex: 3, top: 96, left: 80, right: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26 }}>
          {p.cover && (
            <div style={{ width: 132, height: 132, borderRadius: 14, overflow: 'hidden', boxShadow: `9px 9px 0 ${p.accent2}`, rotate: '-4deg', scale: String(prog(frame, 6, 26, ease.backOut)), flex: 'none' }}>
              <Img src={p.cover} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          )}
          <div style={{ textAlign: p.cover ? 'left' : 'center' }}>
            <div style={{ fontFamily: FONTS.chakra, fontWeight: 700, fontSize: 44, letterSpacing: '0.18em', textTransform: 'uppercase', color: dark ? p.ticket : p.accent2, ...up(8) }}>{p.show}</div>
            <WordsIn text={p.lead} frame={frame} start={16} style={{ marginTop: 8, fontFamily: FONTS.familjen, fontWeight: 700, fontSize: 68, lineHeight: 1.1, letterSpacing: '-0.02em', justifyContent: p.cover ? 'flex-start' : 'center' }} />
          </div>
        </div>

        {/* burst of torn stubs, behind the ticket */}
        {frame >= HIT &&
          Array.from({ length: 44 }, (_, i) => {
            const t = (frame - HIT) / FPS;
            const a = -Math.PI / 2 + (rand(i * 2.3 + 1) - 0.5) * 4.4;
            const v = 1100 + rand(i * 5.1) * 1300;
            const drag = 2.7;
            const x = cx + (Math.cos(a) * v * (1 - Math.exp(-drag * t))) / drag + Math.sin(t * 2.6 + i) * 24;
            const y = cy + (Math.sin(a) * v * (1 - Math.exp(-drag * t))) / drag + (110 + rand(i) * 90) * t;
            const s = 0.7 + rand(i * 9.7) * 0.8;
            const c = [p.ticket, p.accent2, p.accent, p.textColor][i % 4];
            return (
              <svg key={i} width={64 * s} height={36 * s} viewBox="0 0 64 36" style={{ position: 'absolute', left: x - 32 * s, top: y - 18 * s, rotate: `${i * 47 + t * (rand(i * 4.4) - 0.5) * 420}deg`, scale: `1 ${0.35 + 0.65 * Math.abs(Math.cos(t * (2 + rand(i * 6.6) * 3) + i))}`, opacity: clamp(t * 12) * (1 - 0.85 * clamp((310 - y) / 60) * clamp((400 - Math.abs(x - cx)) / 60)) }}>
                <path d="M4,0 H60 Q64,0 64,4 V12 A6,6 0 0 0 64,24 V32 Q64,36 60,36 H4 Q0,36 0,32 V24 A6,6 0 0 0 0,12 V4 Q0,0 4,0 Z" fill={c} />
                <path d="M20,4 V32" stroke={print} strokeWidth={3} strokeDasharray="4 4" opacity={0.6} />
              </svg>
            );
          })}

        {/* the counter ticket */}
        <div style={{ position: 'absolute', left: cx - TW / 2, top: cy - TH / 2, width: TW, height: TH, rotate: `${mix(-14, -4, enter) + Math.sin(frame / 44) * 0.7}deg`, scale: String(mix(0.7, 0.98, enter) * mix(1, 0.95, tear) * punch), translate: `${tear * -34}px ${mix(700, 0, enter)}px` }}>
          <svg width={TW} height={TH} style={{ position: 'absolute', overflow: 'visible' }}>
            <path d={mainPath} transform="translate(16 20)" fill={dark ? '#05000A' : p.textColor} opacity={dark ? 0.6 : 0.85} />
            <path d={mainPath} fill={p.ticket} />
            <path d={`M20,0 H420 L250,${TH} H20 A20,20 0 0 1 0,${TH - 20} V${TH / 2 + 34} A34,34 0 0 0 0,${TH / 2 - 34} V20 A20,20 0 0 1 20,0 Z`} fill="#fff" opacity={0.15} />
          </svg>
          <div style={{ position: 'absolute', left: 60, top: 34, width: TW - STUB - 100, display: 'flex', justifyContent: 'space-between', fontFamily: FONTS.chakra, fontWeight: 700, fontSize: 30, letterSpacing: '0.12em', textTransform: 'uppercase', color: print, whiteSpace: 'nowrap' }}>
            <span>Now serving</span>
            <span style={{ opacity: 0.7 }}>No.</span>
          </div>
          <div style={{ position: 'absolute', left: 40, width: TW - STUB - 60, top: 78, height: 214, display: 'flex', alignItems: 'center', justifyContent: 'center', ...displayFace(p.font), fontSize: SIZE, color: print }}>
            {Array.from({ length: places }, (_, k) => {
              const d = places - 1 - k;
              const unit = 10 ** d;
              const v = value / unit;
              const f = v - Math.floor(v);
              // A wheel only carries as the ones to its right roll past 9s, like a mechanical counter.
              // One absolute window for every wheel, so the leading digits turn over together and never misread.
              const window = Math.min(1, Math.max(1, p.count * 0.0003) / unit);
              const pos = Math.floor(v) + (roll < 1 ? ease.inOut(clamp((f - (1 - window)) / window)) : 0);
              const spin = speed / unit;
              const comma = d > 0 && d % 3 === 0;
              return (
                <div key={k} style={{ display: 'flex' }}>
                  <Wheel pos={pos} size={SIZE} blur={Math.min(9, spin * 5)} dim={pos < 0.5} />
                  {comma && <span style={{ width: SIZE * 0.3, lineHeight: `${SIZE * 1.12}px`, textAlign: 'center', opacity: value < unit ? 0.2 : 1 }}>,</span>}
                </div>
              );
            })}
          </div>
          <div style={{ position: 'absolute', left: 60, bottom: 28, width: TW - STUB - 100, textAlign: 'center', fontFamily: FONTS.familjen, fontWeight: 700, fontSize: 60, lineHeight: 1, letterSpacing: '-0.01em', color: print }}>{p.unit}</div>

          {/* tear-off stub with the waveform barcode */}
          <div style={{ position: 'absolute', left: TW - STUB, top: 0, width: STUB, height: TH, transformOrigin: '0% 100%', rotate: `${tear * 7}deg`, translate: `${tear * 20}px ${tear * 14}px` }}>
            <svg width={STUB} height={TH} style={{ overflow: 'visible' }}>
              <path d={stubPath} transform="translate(16 20)" fill={dark ? '#05000A' : p.textColor} opacity={dark ? 0.6 : 0.85} />
              <path d={stubPath} fill={p.ticket} />
              <line x1={0} x2={0} y1={30} y2={TH - 30} stroke={print} strokeWidth={5} strokeDasharray="13 12" opacity={1 - tear} />
              {Array.from({ length: 15 }, (_, i) => {
                const live = 0.5 + 0.5 * Math.sin(frame / 7 + i * 1.3) * Math.cos(frame / 19 - i * 0.6);
                const w = 28 + 84 * (0.35 * rand(i * 3.9 + 2) + 0.65 * live) * Math.sin(((i + 1) / 16) * Math.PI) ** 0.5;
                return <rect key={i} x={STUB / 2 - w / 2 + 4} y={54 + i * 18.4} width={w} height={i % 3 ? 7 : 11} fill={print} />;
              })}
            </svg>
          </div>
        </div>

        {/* thank-you, once it locks */}
        <div style={{ position: 'absolute', left: 60, right: 60, top: 800, textAlign: 'center' }}>
          <WordsIn text={p.thanks} frame={frame} start={HIT + T.beats(1)} stagger={5} style={{ justifyContent: 'center', ...displayFace(p.font), fontSize: Math.min(66, 1360 / p.thanks.length), lineHeight: 1.15, letterSpacing: '-0.02em' }} />
          <div style={{ marginTop: 20, fontFamily: FONTS.chakra, fontWeight: 700, fontSize: 44, letterSpacing: '0.05em', color: dark ? p.textColor : p.textColor, ...up(HIT + T.beats(2.5)) }}>{p.stat}</div>
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 48%, ${hexA('#FFF4FF', flash * 0.85)} 0%, ${hexA(p.accent2, flash * 0.5)} 40%, transparent 80%)`, mixBlendMode: dark ? 'screen' : 'normal', pointerEvents: 'none' }} />
      <FilmOverlay grain={0.05} vignette={dark ? 0.5 : 0.08} frame={frame} />
    </AbsoluteFill>
  );
}
