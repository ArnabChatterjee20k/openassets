import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, select, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, WordsIn, clamp, displayFace, ease, mix, prog, rand, shade, tempo } from '@/kit';
import { popPath, type Bite } from './pop';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Launch Countdown',
  category: 'countdown',
  description: 'Story-format countdown: a giant ice pop with the days left pressed into it loses a bite per number, until only the stick is left and the launch date is printed on it.',
  tags: ['countdown', 'launch', 'story', 'teaser', 'date reveal', 'productivity'],
};

// 60 fps on a 120 BPM grid: a beat is 30 frames.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  lead: text('Line above the count').default('Stecco 2 opens in'),
  unit: text('Unit').default('days'),
  from: select(['5', '3'], 'Count from').default('5'),
  date: text('Printed on the stick').default('4 January'),
  title: text('Reveal title').default('Stecco 2 is here.'),
  details: text('Details').default('Monday, 9 am. Three things a day, now shared.'),
  cta: text('Call to action').default('Save your spot'),
  note: text('Handwritten note').default('stecco.example'),
  font: font('Headline font').default('youngserif'),
  pop: color('Pop').default('#FF4F6D'),
  numeral: color('Numeral').default('#FFF3E8'),
  panel1: color('Panel 1').default('#FFB627'),
  panel2: color('Panel 2').default('#FFC2AE'),
  panel3: color('Panel 3').default('#5B1E9A'),
  background: color('Reveal background').default('#FFEDE1'),
  ink: color('Text').default('#3D0E2A'),
  stick: color('Stick').default('#EFC08A'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'three-two-one': { from: '3', lead: 'Doors open in', unit: 'hours', date: '9 pm tonight', title: 'The beta is open.', details: 'First 500 people keep Plus free for a year.', cta: 'Get in line' },
  'enrolment-closes': {
    lead: 'Enrolment closes in', date: '15 January', title: 'Last call.', details: 'Spring cohort, 40 seats. We start on the 18th.', cta: 'Apply today', note: 'fieldnotes.example', font: 'gloock',
    pop: '#E85D3F', panel1: '#C9DB8C', panel2: '#F3D9A0', panel3: '#2F5B3C', background: '#EEF1E6', ink: '#1E2A1A', numeral: '#FFF8E8',
  },
  'winter-sale': {
    lead: 'Winter sale starts in', date: '2 January', title: '30% off. All of it.', details: 'In store and online. Ends Sunday the 10th, at midnight.', cta: 'Set a reminder', note: 'halden & co', font: 'dmserif',
    pop: '#2F7FA8', panel1: '#BFD9E4', panel2: '#F4C9B4', panel3: '#17344A', background: '#E9EEF1', ink: '#17242E', stick: '#E3BE92',
  },
};

type P = z.infer<typeof schema>;

const W = video.width;
const H = video.height;
const HIT = T.bars(2.5); // the last bite
const END = video.durationInFrames;
const PW = 780;
const PH = 1270;
const POP_Y = 440;
const CX = W / 2;

// Bites in the order they are taken; the numeral lives in the part eaten last.
const BITES: Bite[] = [[0.47, 0.02, 0.35], [-0.44, 0.05, 0.36], [0.04, 0.1, 0.4], [0.56, 0.56, 0.26]];

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return (((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) / 255;
};

/** Ice chips thrown from a bite: burst out, then fall. */
function Chips({ frame, at, x, y, seed, color, n = 22, power = 1 }: { frame: number; at: number; x: number; y: number; seed: number; color: string; n?: number; power?: number }) {
  const t = (frame - at) / FPS;
  if (t < 0 || t > 1.1) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const r = (k: number) => rand(i * 7.3 + seed * 13.1 + k);
        const a = -Math.PI / 2 + (r(1) - 0.5) * 3.6;
        const v = (500 + r(2) * 1100) * power;
        const drag = (1 - Math.exp(-t * 3.2)) / 3.2;
        const s = (12 + r(3) * 30) * (1 - clamp((t - 0.7) / 0.4));
        const px = x + Math.cos(a) * v * drag;
        const py = y + Math.sin(a) * v * drag + 1250 * t * t;
        const turn = r(4) * 360 + t * 500 * (r(5) - 0.5);
        return <rect key={i} x={px - s / 2} y={py - s / 2} width={s} height={s * (0.6 + r(6) * 0.5)} rx={s * 0.22} fill={i % 3 ? color : shade(color, 0.6)} transform={`rotate(${turn} ${px} ${py})`} />;
      })}
    </g>
  );
}

export default function LaunchCountdown(p: P) {
  const frame = useCurrentFrame();
  const count = Number(p.from);
  const seg = count === 5 ? T.beats(2) : T.beats(3);
  const begin = HIT - seg * count;
  const step = clamp(Math.floor((frame - begin) / seg), 0, count - 1);
  const panels = [p.panel1, p.panel2, p.panel3];
  const biteAt = (k: number) => begin + seg * (k + 1);
  // With three numbers, each chomp is a double.
  const bites = BITES.map((b, i): Bite => {
    const k = count === 5 ? i : Math.floor(i / 2);
    const late = count === 5 ? 0 : (i % 2) * 6;
    return [b[0], b[1], b[2] * prog(frame, biteAt(k) + late - 1, 7, ease.outSoft)];
  }).filter((b) => b[2] > 0.001);

  const enter = prog(frame, 0, 34, ease.outSoft);
  const local = (frame - begin) % seg; // frames since the last number
  const since = frame < begin ? 99 : local;
  // Recoil after each bite, then a lean into the next one.
  const recoil = step > 0 ? Math.exp(-since / 7) * Math.sin(since * 0.55) : 0;
  const lean = frame >= begin && frame < HIT ? ease.in(clamp((local - seg + 14) / 14)) : 0;
  const side = step % 2 ? -1 : 1;
  const gone = frame >= HIT;
  const popPathD = popPath(PW, PH, bites);
  const fgOn = (i: number) => (lum(panels[i % 3]) > 0.5 ? p.ink : p.background);

  // The reveal: the stick drops, turns level and grows until its lettering fills the width.
  const turn = prog(frame, HIT + 12, 44, ease.backOut);
  const grow = prog(frame, HIT + 12, 40, ease.inOutSoft);
  const settle = Math.sin((frame - HIT) / 34) * prog(frame, HIT + 60, 60);
  const exit = prog(frame, END - 26, 26, ease.in);
  const flash = gone ? 1 - prog(frame, HIT, 20, ease.outSoft) : 0;
  const stickW = mix(150, 230, grow);
  const stickL = mix(820, 930, grow);
  const stickY = mix(POP_Y + PH - 110 + 410, 720, grow) + settle * 9;
  const dateSize = Math.min(190, 1480 / Math.max(6, p.date.length));
  const TITLE = Math.min(142, 1980 / Math.max(8, p.title.length));
  const discTurn = frame * 0.12;

  return (
    <AbsoluteFill style={{ background: panels[0], overflow: 'hidden', fontFamily: FONTS.familjen, color: p.ink }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <clipPath id="lc-pop">
            <path d={popPathD} />
          </clipPath>
          <filter id="lc-soft" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="34" />
          </filter>
        </defs>

        {/* Panels: each bite floods the board with the next colour from where it was taken */}
        {Array.from({ length: count }, (_, k) => {
          if (k > 0 && frame < biteAt(k - 1)) return null;
          const c = panels[k % 3];
          const [bx, by] = BITES[Math.min(3, Math.max(0, k - 1))];
          const r = k === 0 ? 3000 : mix(80, 2300, prog(frame, biteAt(k - 1), 30, ease.outSoft));
          const id = `lc-panel${k}`;
          return (
            <g key={k}>
              <clipPath id={id}>
                <circle cx={CX + bx * PW} cy={POP_Y + by * PW} r={r} />
              </clipPath>
              <g clipPath={`url(#${id})`}>
                <rect width={W} height={H} fill={c} />
                <circle cx={k % 2 ? 190 : 900} cy={1120 + Math.sin(frame / 38) * 26} r={560} fill={shade(c, 0.24)} opacity={0.75} />
              </g>
            </g>
          );
        })}
        {gone && <rect width={W} height={H} fill={p.background} opacity={prog(frame, HIT, 6)} />}

        {/* Reveal board: a turning paper sun behind the stick */}
        {gone && (
          <g transform={`translate(${CX} 720) scale(${prog(frame, HIT + 2, 46, ease.outSoft)})`}>
            <circle r={496} fill={shade(p.panel1, 0.1)} />
            <g transform={`rotate(${discTurn})`}>
              {Array.from({ length: 18 }, (_, i) => (
                <path key={i} d="M-60 -480 L0 -592 L60 -480 Z" fill={shade(p.panel1, 0.1)} transform={`rotate(${i * 20})`} />
              ))}
            </g>
            <circle r={372} fill={p.panel2} opacity={0.75} />
          </g>
        )}

        {/* The pop */}
        {!gone && (
          <g transform={`translate(${CX} ${POP_Y + mix(1500, 0, enter)}) rotate(${recoil * 5 * side - lean * 3.5 * side + Math.sin(frame / 30) * 0.8} 0 ${PH + 300}) scale(${1 + recoil * 0.02} ${1 - recoil * 0.03 - lean * 0.02})`}>
            <path d={popPathD} transform="translate(46 60)" fill={shade(panels[step % 3], -0.5)} opacity={0.26} filter="url(#lc-soft)" />
            <rect x={-75} y={PH - 110} width={150} height={820} rx={75} fill={p.stick} />
            <rect x={24} y={PH} width={36} height={520} rx={18} fill={shade(p.stick, -0.14)} />
            {/* Drips swell and let go between bites */}
            {[[-0.31, 0.11, 0], [0.2, 0.07, 0.45], [0.36, 0.13, 0.75]].map(([x, len, ph], i) => {
              const u = (frame / 96 + ph) % 1;
              const swell = Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.5);
              const fall = clamp((u - 0.62) / 0.38);
              return (
                <g key={i} fill={i === 0 ? p.pop : shade(p.pop, -0.16)}>
                  <rect x={x * PW - 30} y={PH - 120} width={60} height={120 + len * PW * (0.5 + swell * 0.5) * (1 - fall * 0.5)} rx={30} />
                  {fall > 0 && <ellipse cx={x * PW} cy={PH + len * PW + fall * fall * 560} rx={21} ry={27 + fall * 8} />}
                </g>
              );
            })}
            {bites.length > 0 && <path d={popPath(PW, PH, bites, 0.05)} fill={shade(p.pop, 0.62)} />}
            <path d={popPathD} fill={p.pop} />
            <g clipPath="url(#lc-pop)">
              <path d={`M${PW * 0.5} 0 V${PH} H${-PW * 0.42} Q${PW * 0.37} ${PH * 0.98} ${PW * 0.38} ${PH * 0.8} V${PW * 0.5} Q${PW * 0.36} ${PW * 0.16} ${PW * 0.12} 0 Z`} fill={shade(p.pop, -0.2)} opacity={0.55} />
              <path d={`M${-PW * 0.4} ${PW * 0.72} V${PW * 0.5} A${PW * 0.4} ${PW * 0.4} 0 0 1 ${-PW * 0.17} ${PW * 0.14}`} stroke={shade(p.pop, 0.3)} strokeWidth={PW * 0.05} strokeLinecap="round" fill="none" />
              <circle cx={-PW * 0.4} cy={PW * 0.83} r={PW * 0.026} fill={shade(p.pop, 0.3)} />
              {/* The numeral, pressed in: dark upper lip, bright face */}
              {(() => {
                const pop = step === 0 ? prog(frame, 14, 26, ease.backOut) : prog(frame, begin + seg * step + 2, 18, ease.backOut);
                const n = count - step;
                const common = { textAnchor: 'middle' as const, fontFamily: displayFace(p.font).fontFamily, fontSize: 780, fontWeight: displayFace(p.font).fontWeight, fontStyle: displayFace(p.font).fontStyle };
                // Young Serif has old-style figures: 3, 4 and 5 hang below the line, so lift them.
                const hang = p.font === 'youngserif' && n > 2 ? 165 : 0;
                return (
                  <g transform={`translate(-14 ${PH * 0.625 - hang}) scale(${mix(0.55, 1, pop)}) rotate(${(1 - pop) * -14 * side})`} opacity={clamp(pop * 3)}>
                    <text {...common} y={222} x={-9} fill={shade(p.pop, -0.42)}>{n}</text>
                    <text {...common} y={234} fill={p.numeral}>{n}</text>
                  </g>
                );
              })()}
              <text x={-14} y={PH - 78} textAnchor="middle" fontFamily={FONTS.caveat} fontWeight={700} fontSize={118} fill={p.numeral}>
                {count - step === 1 ? p.unit.replace(/s$/, '') : p.unit}
              </text>
            </g>
          </g>
        )}

        {/* Chips fly on every bite; the last one takes the whole pop with it */}
        {Array.from({ length: count - 1 }, (_, k) => {
          const b = BITES[count === 5 ? k : k * 2];
          return <Chips key={k} frame={frame} at={biteAt(k)} x={CX + b[0] * PW * 0.8} y={POP_Y + b[1] * PW + 120} seed={k + 3} color={p.pop} />;
        })}
        <Chips frame={frame} at={HIT} x={CX} y={1240} seed={41} color={p.pop} n={64} power={2.1} />

        {/* The stick: what the whole count was hiding */}
        {gone && (
          <g transform={`translate(${CX} ${stickY + exit * 1500}) rotate(${mix(0, 86 - settle * 1.4, turn) + exit * 60})`}>
            <rect x={-stickW / 2 + 16} y={-stickL / 2 + 6} width={stickW} height={stickL} rx={stickW / 2} fill={shade(p.panel1, -0.55)} opacity={0.32 * grow} filter="url(#lc-soft)" />
            <rect x={-stickW / 2} y={-stickL / 2} width={stickW} height={stickL} rx={stickW / 2} fill={p.stick} />
            <path d={`M${stickW * 0.36} ${-stickL * 0.34} V${stickL * 0.34}`} stroke={shade(p.stick, -0.14)} strokeWidth={stickW * 0.1} strokeLinecap="round" />
            <path d={`M${-stickW * 0.33} ${-stickL * 0.3} V${stickL * 0.1} M${-stickW * 0.25} ${stickL * 0.16} V${stickL * 0.36} M${stickW * 0.24} ${-stickL * 0.4} V${-stickL * 0.2}`} stroke={shade(p.stick, -0.18)} strokeWidth={5} strokeLinecap="round" fill="none" />
            <text transform="rotate(-90)" textAnchor="middle" y={dateSize * 0.31} fontFamily={FONTS.caveat} fontWeight={700} fontSize={dateSize} fill={shade(p.stick, -0.7)} opacity={prog(frame, HIT + 22, 18)}>
              {p.date}
            </text>
          </g>
        )}
      </svg>

      {/* Line above the count */}
      {!gone && (
        <div style={{ position: 'absolute', left: 80, right: 80, top: 172, textAlign: 'center', ...displayFace(p.font), fontSize: Math.min(110, 1640 / Math.max(10, p.lead.length)), lineHeight: 1, letterSpacing: '-0.03em', color: fgOn(step), translate: `0 ${mix(-160, 0, prog(frame, 6, 30))}px`, opacity: prog(frame, 6, 20) }}>
          {p.lead}
        </div>
      )}

      {/* Reveal copy */}
      {gone && (
        <div style={{ position: 'absolute', inset: 0, opacity: 1 - exit, translate: `0 ${exit * 60}px` }}>
          {p.logo && <Img src={p.logo} style={{ position: 'absolute', left: W / 2 - 170, top: 56, width: 340, height: 64, objectFit: 'contain', opacity: prog(frame, HIT + 40, 24) }} />}
          <WordsIn text={p.title} frame={frame} start={HIT + T.beats(2)} stagger={5} dur={26} rise={50} style={{ position: 'absolute', left: 70, right: 70, top: 1340, justifyContent: 'center', ...displayFace(p.font), fontSize: TITLE, lineHeight: 1, letterSpacing: '-0.035em' }} />
          <WordsIn text={p.details} frame={frame} start={HIT + T.beats(3)} stagger={3} style={{ position: 'absolute', left: 130, right: 130, top: 1340 + TITLE * 1.24, justifyContent: 'center', textAlign: 'center', fontSize: 52, fontWeight: 500, lineHeight: 1.25 }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: 1690, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 44 }}>
            <span style={{ padding: '30px 52px', borderRadius: 28, background: p.ink, color: p.background, fontWeight: 700, fontSize: 50, lineHeight: 1, whiteSpace: 'nowrap', scale: String(prog(frame, HIT + T.beats(4), 26, ease.backOut) * (1 + 0.025 * Math.max(0, Math.sin(((frame - HIT) / T.beats(2)) * Math.PI * 2)))) }}>{p.cta}</span>
            <span style={{ fontFamily: FONTS.caveat, fontWeight: 700, fontSize: 66, lineHeight: 1, rotate: '-4deg', opacity: prog(frame, HIT + T.beats(5), 20), translate: `${mix(-30, 0, prog(frame, HIT + T.beats(5), 26))}px 0` }}>{p.note}</span>
          </div>
        </div>
      )}

      <AbsoluteFill style={{ background: p.numeral, opacity: flash * 0.85 }} />
      <FilmOverlay grain={0.09} vignette={0} frame={frame} />
    </AbsoluteFill>
  );
}
