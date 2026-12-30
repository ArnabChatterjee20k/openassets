import { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { color, font, image, text } from '@/lib/params';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, shade, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Line 1 Launch',
  category: 'launch',
  description: 'Vertical launch film: heat enters a cold pipe, races through the street plan lighting one stop after another and every home it passes, then the camera pulls back and the whole route turns out to be the logo.',
  tags: ['launch', 'opening', 'utility', 'map', 'route', 'transit', 'logo reveal', 'vertical', 'story'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames. 10 s = 5 bars.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  opener: text('Opening line').default('This pipe was cold'),
  stops: text('Six stops, separated by commas').default('Dunmore Glassworks, Quay Street, Market Hall, Tanner Baths, Library, Elm Rise'),
  readings: text('Reading at each stop, separated by commas').default('82 °C, 82 °C, 81 °C, 81 °C, 80 °C, 80 °C'),
  line1: text('Headline, line 1').default('Heat is now'),
  line2: text('Headline, line 2').default('arriving'),
  date: text('Date').default('Line 1 opens Monday 1 February'),
  cta: text('Call to action').default('hotfoot.example'),
  photo: image('Photo at the last stop (optional)').default(''),
  font: font('Headline font').default('shoulders'),
  background: color('Streets').default('#1A0A06'),
  plate: color('Blocks').default('#2E120B'),
  ink: color('Text').default('#FFEDE0'),
  cold: color('Cold pipe').default('#7A3A27'),
  flow: color('Flow pipe').default('#FF4D00'),
  back: color('Return pipe').default('#FFB000'),
  homes: color('Lit homes').default('#FFC45C'),
});

const street = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#F7B267"/><circle cx="146" cy="58" r="22" fill="#FFF0CF"/><path d="M0 200V96L34 66L68 96L102 66L136 96L170 66L204 96V200Z" fill="#A8432A"/><path d="M0 200V104H200V200Z" fill="#C8553D"/><g fill="#FFE9B8"><path d="M20 118H46V146H20ZM88 118H114V146H88ZM156 118H182V146H156Z"/></g><g fill="#3B1F14"><path d="M54 128H74V178H54ZM122 128H142V178H122Z"/></g><rect y="178" width="200" height="22" fill="#5B3A2C"/></svg>`,
)}`;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'with-photo': { photo: street },
  daylight: { background: '#F7F3EA', plate: '#E6DFCF', ink: '#17130F', cold: '#B3ADA0', flow: '#E3230F', back: '#FF9A1F', homes: '#FF8A1F' },
  'line-2-blueprint': {
    background: '#0F3B8C', plate: '#1A4CA6', ink: '#FFFFFF', cold: '#5C82C9', flow: '#FFDD00', back: '#8FC0FF', homes: '#FFF0A0',
    opener: 'Line 2 starts here', stops: 'Market Hall, Cooper Lane, Northgate, Mill School, The Heights, Weir Park', line1: 'Four more', line2: 'streets warm', date: 'Line 2 opens Monday 4 October',
  },
  fibre: {
    background: '#12001F', plate: '#260A3D', ink: '#FBEFFF', cold: '#5A3A78', flow: '#FF2E88', back: '#B026FF', homes: '#FFD0F0',
    opener: 'This street was slow', stops: 'Exchange House, Dock Road, The Arcade, Lido, College, Hill Top', readings: '1 Gb, 1 Gb, 1 Gb, 1 Gb, 1 Gb, 1 Gb', line1: 'Fast is', line2: 'now arriving', date: 'Switch-on Monday 1 March', cta: 'hilltopfibre.example',
  },
};

type P = z.infer<typeof schema>;

// World: an H, 1600 between stems, 2440 tall. The heat runs up the left stem,
// over the crossbar and up the right one.
const SX = 800;
const SY = 1220;
const STEP = T.beats(1.5);
const FIRST = T.beats(2);
const STOP_AT = [0, 1, 2, 3, 4, 5].map((i) => FIRST + i * STEP); // 60, 105 … 285
const STOP_POS: [number, number][] = [[-SX, 1000], [-SX, 500], [-SX, 0], [0, 0], [SX, -500], [SX, -1000]];
const PULL = STOP_AT[5] + 12;
const CARD = T.bars(3); // 360: the mark lands, the headline starts

/** Route waypoints with the frame the heat reaches each. The corner takes its share of the leg. */
const LEGS: [number, number, number][] = [
  [-SX, SY, T.beats(1)],
  [...STOP_POS[0], STOP_AT[0]],
  [...STOP_POS[1], STOP_AT[1]],
  [...STOP_POS[2], STOP_AT[2]],
  [...STOP_POS[3], STOP_AT[3]],
  [SX, 0, STOP_AT[3] + STEP * 0.6],
  [...STOP_POS[4], STOP_AT[4]],
  [...STOP_POS[5], STOP_AT[5]],
  [SX, -SY, STOP_AT[5] + 18],
];

function front(f: number): [number, number] {
  if (f <= LEGS[0][2]) return [LEGS[0][0], LEGS[0][1]];
  for (let i = 1; i < LEGS.length; i++) {
    const [a, b] = [LEGS[i - 1], LEGS[i]];
    if (f <= b[2]) {
      const t = (f - a[2]) / (b[2] - a[2]);
      return [mix(a[0], b[0], t), mix(a[1], b[1], t)];
    }
  }
  const e = LEGS[LEGS.length - 1];
  return [e[0], e[1]];
}

/** Camera target: the front, averaged over a window so corners become curves. */
function follow(f: number): [number, number] {
  let x = 0;
  let y = 0;
  for (let k = -8; k <= 8; k++) {
    const p = front(f - 2 + k * 3.4);
    x += p[0];
    y += p[1];
  }
  return [x / 17, y / 17];
}

interface Block { x: number; y: number; w: number; h: number; cut: number; homes: { x: number; y: number; w: number; h: number; at: number }[] }

/** Street plan: blocks fill the land between the pipe corridors; each holds a few homes. */
function plan(): Block[] {
  const samples = Array.from({ length: 90 }, (_, i) => {
    const f = LEGS[0][2] + i * 3;
    return [...front(f), f] as [number, number, number];
  });
  const split = (from: number, to: number, size: number, seed: number) => {
    const n = Math.max(1, Math.round((to - from) / size));
    const cuts = Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * (i + (i && i < n ? (rand(seed + i * 3.7) - 0.5) * 0.44 : 0))) / n);
    return cuts.slice(1).map((c, i) => [cuts[i], c] as [number, number]);
  };
  const cols = [...split(-2500, -SX - 120, 300, 3), ...split(-SX + 120, SX - 120, 300, 11), ...split(SX + 120, 2500, 300, 23)];
  const rows = [...split(-2700, -120, 270, 5), ...split(120, 5600, 270, 31)];
  // Quiet ground where the stop names are set.
  const quiet = (x: number, y: number, w: number, h: number) =>
    STOP_POS.some(([sx, sy], i) => {
      const [qx, qy, qw, qh] = i === 3 ? [sx - 420, sy + 100, 840, 420] : i < 3 ? [sx + 90, sy - 190, 780, 400] : [sx - 870, sy - 190, 780, 400];
      return x < qx + qw && x + w > qx && y < qy + qh && y + h > qy;
    });
  return cols.flatMap(([x0, x1], i) =>
    rows.map(([y0, y1], j) => {
      const [x, y, w, h] = [x0 + 17, y0 + 17, x1 - x0 - 34, y1 - y0 - 34];
      const id = i * 41 + j;
      const homes: Block['homes'] = [];
      if (!quiet(x, y, w, h) && y < 1900 && rand(id * 1.7) > 0.12) {
        const nx = Math.max(2, Math.round(w / 74));
        const ny = Math.max(1, Math.round(h / 96));
        for (let a = 0; a < nx; a++)
          for (let b = 0; b < ny; b++) {
            if (rand(id * 5.3 + a * 2.9 + b * 7.1) < 0.2) continue;
            const hx = x + ((a + 0.5) * w) / nx;
            const hy = y + ((b + 0.5) * h) / ny;
            let at = Infinity;
            for (const [sx, sy, f] of samples) at = Math.min(at, f + Math.hypot(sx - hx, sy - hy) * 0.075);
            homes.push({ x: hx - 17, y: hy - 17, w: 34, h: 34, at: at + rand(id + a * 11 + b * 17) * 16 });
          }
      }
      return { x, y, w, h, cut: rand(id * 9.1) > 0.8 ? 60 : 0, homes };
    }),
  );
}

/** A straight pipe with round shading. `lit` 0..1 fills it from the first point. */
function Pipe({ from, to, w, cold, hot, lit }: { from: [number, number]; to: [number, number]; w: number; cold: string; hot: string; lit: number }) {
  const end: [number, number] = [mix(from[0], to[0], lit), mix(from[1], to[1], lit)];
  const draw = (e: [number, number], c: string) =>
    ([[1, shade(c, -0.5)], [0.9, shade(c, -0.22)], [0.7, c], [0.42, shade(c, 0.14)], [0.13, shade(c, 0.55)]] as [number, string][]).map(([k, col], i) => (
      <line key={i} x1={from[0]} y1={from[1]} x2={e[0]} y2={e[1]} stroke={col} strokeWidth={w * k} transform={from[0] === to[0] ? `translate(${-(1 - k) * w * 0.2} 0)` : `translate(0 ${-(1 - k) * w * 0.2})`} />
    ));
  return (
    <g>
      {lit < 1 && draw(to, cold)}
      {lit > 0.001 && draw(end, hot)}
    </g>
  );
}

const between = (f: number, a: number, b: number) => clamp((f - a) / (b - a));

export default function Line1Launch(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const blocks = useMemo(plan, []);
  const names = p.stops.split(',').map((s) => s.trim());
  const reads = p.readings.split(',').map((s) => s.trim());
  const end = video.durationInFrames;

  // Camera
  const pull = prog(frame, PULL, CARD - PULL + 6, ease.inOut);
  const [fx, fy] = follow(frame);
  const side = clamp((fx + SX) / (SX * 2)); // 0 on the left stem, 1 on the right
  const near = 1.32 + 0.1 * keys(frame, [0, T.beats(2), T.bars(1)], [1.6, 0.6, 0], ease.inOutSoft);
  const zoom = Math.exp(mix(Math.log(near), Math.log(0.305), pull)) * mix(1, 1.035, prog(frame, CARD, end - CARD, ease.linear));
  const cx = mix(fx + mix(215, -215, ease.inOutSoft(side)), 0, pull);
  const cy = mix(fy - 40, 350 / 0.305, pull);
  const out = prog(frame, end - 26, 24, ease.in);

  // The pipe swells into the mark as the camera leaves.
  const swell = prog(frame, PULL + 14, CARD - PULL, ease.inOut);
  const w = mix(112, 540, swell);
  const warm = keys(frame, [CARD - 4, CARD + 4, CARD + 50], [0, 1, 0], [ease.out, ease.outSoft]);

  const [hx, hy] = front(frame);
  const leftLow = between(frame, LEGS[0][2], STOP_AT[2]); // eased by legs below
  const leftLit = frame < STOP_AT[2] ? clamp((SY - hy) / SY) : 1;
  const crossLit = frame < STOP_AT[2] ? 0 : clamp((hx + SX) / (SX * 2));
  const rightLit = hx >= SX - 1 ? clamp(-hy / SY) : 0;
  const branch = prog(frame, STOP_AT[5] - 10, 60, ease.inOutSoft);
  const running = frame > LEGS[0][2] && frame < STOP_AT[5] + 18;
  const isLight = parseInt(p.background.slice(1, 3), 16) > 180;

  const headSize = Math.min(236, (W - 150) / (Math.max(p.line1.length, p.line2.length) * 0.47));
  const headline = { ...displayFace(p.font), fontSize: headSize, lineHeight: 0.86, letterSpacing: '-0.012em', textTransform: 'uppercase' as const, whiteSpace: 'nowrap' as const };
  const openIn = (i: number) => prog(frame, 2 + i * 5, 22, ease.out) * (1 - prog(frame, T.beats(2) - 9 + i * 2, 14, ease.in));

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink, overflow: 'hidden' }}>
      <AbsoluteFill style={{ opacity: 1 - out }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <radialGradient id="ll-heat">
              <stop offset="0" stopColor={p.flow} stopOpacity="0.75" />
              <stop offset="0.4" stopColor={p.flow} stopOpacity="0.25" />
              <stop offset="1" stopColor={p.flow} stopOpacity="0" />
            </radialGradient>
            <radialGradient id="ll-core">
              <stop offset="0" stopColor="#FFFFFF" stopOpacity="1" />
              <stop offset="0.35" stopColor={shade(p.back, 0.5)} stopOpacity="0.8" />
              <stop offset="1" stopColor={p.flow} stopOpacity="0" />
            </radialGradient>
            <linearGradient id="ll-cross" gradientUnits="userSpaceOnUse" x1={-SX + 200} y1="0" x2={SX - 200} y2="0">
              <stop offset="0" stopColor={p.flow} />
              <stop offset="1" stopColor={p.back} />
            </linearGradient>
            <clipPath id="ll-photo">
              <circle r="100" />
            </clipPath>
          </defs>
          <g transform={`translate(${W / 2} ${H / 2}) scale(${zoom}) translate(${-cx} ${-cy})`}>
            {/* Street plan */}
            <g fill={p.plate}>
              {blocks.map((b, i) => (
                <path key={i} d={`M${b.x} ${b.y}H${b.x + b.w - b.cut}L${b.x + b.w} ${b.y + b.cut}V${b.y + b.h}H${b.x}Z`} />
              ))}
            </g>
            {/* Warm ground: a lamp of heat round the front, and what it leaves behind */}
            {STOP_POS.map(([x, y], i) => {
              const k = prog(frame, STOP_AT[i], 40, ease.out);
              return k > 0 && <circle key={i} cx={x} cy={y} r={620} fill="url(#ll-heat)" opacity={k * (isLight ? 0.3 : 0.55)} />;
            })}
            {running && <circle cx={hx} cy={hy} r={760} fill="url(#ll-heat)" opacity={isLight ? 0.5 : 0.9} />}
            {warm > 0 && <circle r={3400} fill="url(#ll-heat)" opacity={warm * 0.8} />}
            {/* Homes switch on as the heat goes by */}
            <g>
              {blocks.flatMap((b, i) =>
                b.homes.map((h, j) => {
                  const k = prog(frame, h.at, 12, ease.out);
                  const tw = k >= 1 && rand(i * 3.1 + j) > 0.86 ? 0.72 + 0.28 * Math.sin(frame / 9 + i + j) : 1;
                  return (
                    <g key={`${i}-${j}`}>
                      <rect x={h.x} y={h.y} width={h.w} height={h.h} rx={5} fill={shade(p.plate, isLight ? -0.09 : 0.09)} />
                      {k > 0 && <rect x={h.x - (1 - k) * 8} y={h.y - (1 - k) * 8} width={h.w + (1 - k) * 16} height={h.h + (1 - k) * 16} rx={5} fill={p.homes} opacity={k * tw * mix(1, 0.62, pull)} />}
                    </g>
                  );
                }),
              )}
            </g>
            {/* Pipes: shadow, crossbar, stems */}
            <g stroke="#000000" strokeWidth={w * 1.08} opacity={isLight ? 0.16 : 0.4} transform={`translate(${w * 0.1} ${w * 0.18})`}>
              <line x1={-SX} y1={SY} x2={-SX} y2={-SY} />
              <line x1={SX} y1={SY} x2={SX} y2={-SY} />
              <line x1={-SX} y1={0} x2={SX} y2={0} />
            </g>
            <Pipe from={[-SX, 0]} to={[SX, 0]} w={mix(w, w * 0.92, swell)} cold={p.cold} hot={p.flow} lit={crossLit} />
            {crossLit > 0.001 && (
              <g opacity={swell}>
                <line x1={-SX} y1={-0.1} x2={mix(-SX, SX, crossLit)} y2={0.1} stroke="url(#ll-cross)" strokeWidth={w * 0.92} />
                <line x1={-SX} y1={w * 0.39} x2={SX} y2={w * 0.39} stroke="#2A0800" strokeWidth={w * 0.14} opacity="0.32" />
                <line x1={-SX} y1={-w * 0.43} x2={SX} y2={-w * 0.43} stroke="#2A0800" strokeWidth={w * 0.06} opacity="0.3" />
                <line x1={-SX} y1={-w * 0.17} x2={SX} y2={-w * 0.17} stroke="#FFFFFF" strokeWidth={w * 0.12} opacity="0.5" />
              </g>
            )}
            <Pipe from={[-SX, 0]} to={[-SX, -SY]} w={w} cold={p.cold} hot={p.flow} lit={branch} />
            <Pipe from={[-SX, SY]} to={[-SX, 0]} w={w} cold={p.cold} hot={p.flow} lit={leftLow > 0 ? leftLit : 0} />
            <Pipe from={[SX, 0]} to={[SX, SY]} w={w} cold={p.cold} hot={p.back} lit={branch} />
            <Pipe from={[SX, 0]} to={[SX, -SY]} w={w} cold={p.cold} hot={p.back} lit={rightLit} />
            {/* The stems' halves meet without a seam once lit */}
            {branch >= 0.999 && (
              <>
                <Pipe from={[-SX, SY]} to={[-SX, -SY]} w={w} cold={p.cold} hot={p.flow} lit={1} />
                <Pipe from={[SX, SY]} to={[SX, -SY]} w={w} cold={p.cold} hot={p.back} lit={1} />
              </>
            )}
            {running && (
              <g>
                <circle cx={hx} cy={hy} r={150} fill="url(#ll-core)" />
                <circle cx={hx} cy={hy} r={34} fill="#FFFFFF" />
              </g>
            )}
            {/* Stops and names */}
            {STOP_POS.map(([x, y], i) => {
              const away = prog(frame, PULL - 4, 26, ease.in);
              const wait = prog(frame, STOP_AT[i] - 60, 20) * (1 - away);
              const k = prog(frame, STOP_AT[i], 22, ease.backOut);
              const ring = prog(frame, STOP_AT[i], 44, ease.out);
              const horizontal = i === 3;
              const right = i > 3;
              const inn = prog(frame, STOP_AT[i] - 4, 24, ease.out);
              const photo = i === 5 && p.photo;
              const words = (names[i] ?? '').toUpperCase().split(' ');
              const lines = words.length > 1 ? [words.slice(0, -1).join(' '), words[words.length - 1]] : words;
              const size = Math.min(photo ? 130 : 150, (photo ? 340 : 415) / (Math.max(...lines.map((l) => l.length), 1) * 0.455));
              const lx = horizontal ? x : x + (right ? (photo ? -196 : -124) : 124);
              // Names at the junction and on the crossbar hang below the pipe.
              const top = horizontal || i === 2 ? y + 116 + size * 0.8 : y + size * 0.36 - ((lines.length - 1) * size * 0.84) / 2 + (i === 1 ? 110 : 0); // keep clear of the name under the junction
              return (
                <g key={i}>
                  {ring > 0 && ring < 1 && <circle cx={x} cy={y} r={90 + ring * 330} fill="none" stroke={p.back} strokeWidth={16 * (1 - ring)} opacity={(1 - ring) * 0.9} />}
                  {!photo && (0.72 * wait + 0.28 * k) * (1 - away) > 0.08 && (
                    <g transform={`translate(${x} ${y}) rotate(${horizontal ? 90 : 0}) scale(${(0.72 * wait + 0.28 * k) * (1 - away)})`}>
                      <rect x={-104} y={-37} width={208} height={74} rx={37} fill={k > 0.3 ? '#FFF6EC' : shade(p.cold, 0.25)} stroke={isLight ? p.ink : p.background} strokeWidth={15} />
                    </g>
                  )}
                  {inn > 0 && away < 1 && (
                    <g transform={`translate(${(1 - inn) * (right ? 60 : horizontal ? 0 : -60)} ${horizontal ? (1 - inn) * -40 : 0})`} opacity={clamp(inn * 1.3) * (1 - away) * (1 - prog(frame, (STOP_AT[i + 1] ?? end) - 11, 12, ease.inSoft))} textAnchor={horizontal ? 'middle' : right ? 'end' : 'start'}>
                      {lines.map((l, j) => (
                        <text key={j} x={lx} y={top + j * size * 0.84} fill={p.ink} style={{ fontFamily: displayFace(p.font).fontFamily, fontWeight: displayFace(p.font).fontWeight, fontSize: size, letterSpacing: '-0.01em' }}>
                          {l}
                        </text>
                      ))}
                      <text x={lx + (horizontal ? 0 : right ? -3 : 3)} y={top + (lines.length - 1) * size * 0.84 + 58} fill={isLight ? p.flow : p.back} style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 40 }}>
                        {reads[i] ?? ''}
                      </text>
                    </g>
                  )}
                  {photo && (
                    <g transform={`translate(${x} ${y}) scale(${Math.max(0.0001, k * mix(1.5, 4.4, pull))})`}>
                      <circle r="112" fill="#FFF6EC" />
                      <image href={p.photo} x="-100" y="-100" width="200" height="200" preserveAspectRatio="xMidYMid slice" clipPath="url(#ll-photo)" />
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        {/* Quiet ground for the end card */}
        <AbsoluteFill style={{ background: `linear-gradient(180deg, ${hexA(p.background, 0)} 52%, ${hexA(p.background, 0.94)} 60%, ${p.background} 100%)`, opacity: prog(frame, CARD - 24, 34, ease.inOutSoft) }} />

        {/* Opening line, set beside the cold pipe */}
        {frame < T.beats(3) + 10 && (
          <div style={{ position: 'absolute', left: 420, top: 300, ...headline, fontSize: 168, whiteSpace: 'normal', width: 600 }}>
            {p.opener.split(' ').map((word, i) => (
              <span key={i} style={{ display: 'inline-block', marginRight: '0.2em', opacity: clamp(openIn(i) * 1.3), translate: `0 ${(1 - prog(frame, 2 + i * 5, 22, ease.out)) * 50 - prog(frame, T.beats(2) - 9 + i * 2, 14, ease.in) * 40}px` }}>
                {word}
              </span>
            ))}
          </div>
        )}

        {/* End card */}
        {frame > CARD - 6 && (
          <div style={{ position: 'absolute', left: 0, right: 0, top: 1056, textAlign: 'center' }}>
            {[p.line1, p.line2].map((l, i) => {
              const k = prog(frame, CARD + i * 8, 34, ease.out);
              return (
                <div key={i} style={{ ...headline, overflow: 'hidden', paddingTop: headSize * 0.04 }}>
                  <div style={{ translate: `0 ${(1 - k) * 105}%` }}>{l}</div>
                </div>
              );
            })}
            <WordsIn text={p.date} frame={frame} start={CARD + T.beats(1)} style={{ justifyContent: 'center', marginTop: 44, fontFamily: FONTS.outfit, fontWeight: 500, fontSize: p.date.length > 32 ? 50 : 60, lineHeight: 1.15 }} />
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 52 }}>
              <div style={{ position: 'relative', overflow: 'hidden', fontFamily: FONTS.outfit, fontWeight: 800, fontSize: 56, lineHeight: 1, padding: '32px 52px 36px', borderRadius: 18, background: p.ink, color: p.background, scale: String(prog(frame, CARD + T.beats(2), 26, ease.backOut)) }}>
                {p.cta}
                {/* The line runs under the address too */}
                <div style={{ position: 'absolute', left: 0, bottom: 0, height: 10, width: '100%', background: `linear-gradient(90deg, ${p.flow}, ${p.back})`, transformOrigin: '0 50%', scale: `${prog(frame, CARD + T.beats(3), 50, ease.inOutSoft)} 1` }} />
              </div>
            </div>
          </div>
        )}
      </AbsoluteFill>
      <FilmOverlay grain={isLight ? 0.04 : 0.08} vignette={isLight ? 0 : 0.32} frame={frame} />
    </AbsoluteFill>
  );
}
