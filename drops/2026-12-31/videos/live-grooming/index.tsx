import type { ReactNode } from 'react';
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, WordsIn, clamp, displayFace, ease, hexA, mix, prog, rand, shade, tempo } from '@/kit';
import { GroomerTop } from './groomer';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Live Grooming Feature Film',
  category: 'tech',
  description: 'Feature film for an app: a question sits on rough snow, a groomer drives through it and leaves the answer pressed in its tracks, then the trail shrinks onto a phone map with live status and an alert. Ends on the name and date.',
  tags: ['tech', 'feature', 'app', 'live map', 'product demo', 'winter', 'ski'],
};

// 60 fps on a 120 BPM grid. Bar 1 question, 2 groomer, 3 map, 4 status and alert, 5 name.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  question: text('Question').default('Is it groomed yet?'),
  answer: text('Answer').default('Yes'),
  headline: text('Feature headline').default('Watch the trail go down, live.'),
  row1: text('Trail 1').default('Mill Loop, 5 km'),
  row1Note: text('Trail 1 status').default('12 min ago'),
  row2: text('Trail 2').default('Lake Loop, 7.5 km'),
  row2Note: text('Trail 2 status').default('Berta is here'),
  row3: text('Trail 3').default('Ridge Loop, 15 km'),
  row3Note: text('Trail 3 status').default('due 06:40'),
  alert: text('Phone alert').default('Mill Loop is fresh'),
  brand: text('Product name').default('Corduroy'),
  closing: text('Closing line').default('At Storlia Nordic from 8 January'),
  url: text('Address').default('corduroy.example'),
  screen: image('App screenshot (optional, replaces the map)').default(''),
  display: font('Big lettering').default('monoton'),
  snow: color('Snow').default('#E9EEF1'),
  ice: color('Ice').default('#A7C4D4'),
  accent: color('Grooves and end card').default('#2F6F8F'),
  ink: color('Text').default('#17242E'),
  machine: color('Groomer').default('#E4572E'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'night-shift': { snow: '#14303A', ice: '#2F6470', accent: '#0B1C22', ink: '#EAF4EF', machine: '#FF6A3A' },
  'snow-plough': {
    question: 'Is my street clear?', headline: 'Watch the plough come to you.', row1: 'Elm Street', row1Note: '8 min ago', row2: 'Station Road', row2Note: 'plough is here', row3: 'Hill Lane', row3Note: 'due 07:15',
    alert: 'Elm Street is clear', brand: 'Ploughed', closing: 'For every town from 15 January', url: 'ploughed.example', snow: '#F2F2EC', ice: '#CFCFC6', accent: '#26262A', ink: '#141416', machine: '#F2A20C',
  },
  'pink-dawn': { snow: '#FFEDE1', ice: '#F6B9A5', accent: '#8E2A5B', ink: '#3D0E2A', machine: '#FF4F3D' },
  unbounded: { display: 'unbounded', accent: '#1F5A46', ice: '#A9CDBB', snow: '#EAF1EC', ink: '#12261E' },
};

type P = z.infer<typeof schema>;

const W = 1920;
const H = 1080;
const PHONE = { x: 1236, y: 92, w: 444, h: 896, r: 62 };

/** A closed loop on the map, from a few harmonics. u runs 0..1 round it. */
const loops = [
  { cx: 196, cy: 560, r: 120, k: [0.16, 0.9, 0.09, 2.1], start: 0.1 },
  { cx: 262, cy: 372, r: 142, k: [0.2, 2.6, 0.1, 0.4], start: 0.28 },
  { cx: 176, cy: 196, r: 112, k: [0.22, 4.1, 0.08, 1.2], start: 0.2 },
];
const onLoop = (l: (typeof loops)[number], u: number): [number, number] => {
  const a = (u + l.start) * Math.PI * 2;
  const r = l.r * (1 + l.k[0] * Math.sin(a * 2 + l.k[1]) + l.k[2] * Math.sin(a * 3 + l.k[3]));
  return [l.cx + Math.cos(a) * r * 1.08, l.cy + Math.sin(a) * r * 0.86];
};
const loopPath = (l: (typeof loops)[number], to = 1) =>
  'M' + Array.from({ length: 121 }, (_, i) => onLoop(l, (i / 120) * to).map((v) => v.toFixed(1)).join(',')).join('L');

/** A trail drawn as three grooves: wide line, then two cuts of snow through it. */
function Trail({ d, c, gap, w = 17 }: { d: string; c: string; gap: string; w?: number }) {
  const s = { fill: 'none', strokeLinejoin: 'round' as const, strokeLinecap: 'butt' as const };
  return (
    <g>
      <path d={d} {...s} stroke={gap} strokeWidth={w + 9} />
      <path d={d} {...s} stroke={c} strokeWidth={w} />
      <path d={d} {...s} stroke={gap} strokeWidth={w * 0.62} />
      <path d={d} {...s} stroke={c} strokeWidth={w * 0.24} />
    </g>
  );
}

export default function LiveGrooming(p: P) {
  const frame = useCurrentFrame();
  const light = parseInt(p.snow.slice(1, 3), 16) > 128;
  const fresh = light ? shade(p.snow, 0.6) : shade(p.snow, 0.08);
  const letters = light ? p.accent : p.ink;

  // Bar 2: the groomer crosses.
  const drive = prog(frame, T.beats(3), T.beats(4.2), ease.linear);
  const gx = mix(-420, W + 460, drive);
  const comb = gx - 270;
  // Bar 3: the whole field shrinks into the phone.
  const dock = prog(frame, T.bars(2) - 4, 46, ease.inOut);
  const box = {
    x: mix(0, PHONE.x, dock), y: mix(0, PHONE.y, dock), w: mix(W, PHONE.w, dock), h: mix(H, PHONE.h, dock), r: mix(0, PHONE.r, dock),
  };
  const mapIn = prog(frame, T.bars(2) + 14, 26, ease.inOutSoft);
  // Bar 5: grooves close over everything.
  const CLOSE = T.bars(4) - 14;
  const push = mix(1, 1.045, prog(frame, 0, T.bars(2), ease.linear));

  const qSize = Math.min(170, 1620 / (p.question.length * 0.56));
  const aSize = Math.min(430, 1500 / (Math.max(2, p.answer.length) * 0.86));
  const bSize = Math.min(290, 1640 / (Math.max(3, p.brand.length) * 0.86));

  // Map timeline
  const t1 = prog(frame, T.bars(2) + 26, 60, ease.inOutSoft);
  const t2 = prog(frame, T.bars(2) + 80, 330, ease.linear) * 0.72;
  const [bx, by] = onLoop(loops[1], t2);
  // Dark type on yellow and other light alerts, white on the rest
  const [mr, mg, mb] = [1, 3, 5].map((k) => parseInt(p.machine.slice(k, k + 2), 16));
  const onAlert = mr * 0.3 + mg * 0.59 + mb * 0.11 > 150 ? '#17242E' : '#ffffff';
  const alertIn = prog(frame, T.bars(3) + T.beats(1), 30, ease.backOut);
  const phoneFloat = Math.sin(frame / 34) * 7 * dock;

  const field: ReactNode = (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: '50%', top: '50%', translate: '-50% -50%', scale: String(push * mix(1, 0.83, dock)) }}>
      <defs>
        <clipPath id="lg-done"><rect x={-100} y={-100} width={Math.max(0, comb + 100)} height={H + 200} /></clipPath>
        <clipPath id="lg-todo"><rect x={gx + 130} y={-100} width={W + 700} height={H + 200} /></clipPath>
        <radialGradient id="lg-light" cx="0.25" cy="0.1" r="1.1">
          <stop offset="0" stopColor={fresh} />
          <stop offset="1" stopColor={p.snow} />
        </radialGradient>
      </defs>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="url(#lg-light)" />
      {/* Rough snow: humps, plus yesterday's scuffed tracks */}
      {Array.from({ length: 120 }, (_, i) => {
        const x = rand(i * 3.3) * W, y = rand(i * 8.9 + 2) * H, r = 16 + rand(i * 5.1) * 44;
        return <path key={i} d={`M${x - r},${y} q${r},${r * 0.62} ${r * 2},0 q${-r},${r * 0.26} ${-r * 2},0`} fill={p.ice} opacity={0.42} />;
      })}
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M-40,${200 + i * 230} C${400 + i * 90},${120 + i * 250} ${900 - i * 60},${420 + i * 130} 1980,${150 + i * 260}`} fill="none" stroke={p.ice} strokeWidth={7} strokeDasharray="90 26 40 60" opacity={0.5} />
      ))}

      {/* The question, driven over */}
      <g clipPath="url(#lg-todo)">
        <foreignObject x={0} y={0} width={W} height={H}>
          <div style={{ width: W, height: H, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <WordsIn text={p.question} frame={frame} start={6} stagger={T.beat / 2} dur={26} rise={50} style={{ ...displayFace('syne', { weight: 800 }), fontSize: qSize, lineHeight: 1, letterSpacing: '-0.04em', color: p.ink, justifyContent: 'center' }} />
          </div>
        </foreignObject>
      </g>

      {/* The swath behind the comb, with the answer pressed into it */}
      <g clipPath="url(#lg-done)">
        <rect x={-100} y={H / 2 - 250} width={W + 200} height={500} fill={fresh} />
        {Array.from({ length: 23 }, (_, k) => (
          <rect key={k} x={-100} y={H / 2 - 250 + ((k + 0.28) * 500) / 23} width={W + 200} height={9.5} rx={3} fill={p.ice} />
        ))}
        <text x={W / 2} y={H / 2 + aSize * 0.37} textAnchor="middle" style={{ ...displayFace(p.display), fontSize: aSize }} fill={letters} stroke={fresh} strokeWidth={aSize * 0.17} strokeLinejoin="round" paintOrder="stroke">
          {p.answer}
        </text>
      </g>
      {drive > 0 && drive < 1 && (
        <g transform={`translate(${gx} ${H / 2}) scale(2.16)`}>
          {Array.from({ length: 22 }, (_, j) => {
            const v = (((frame * (0.026 + rand(j) * 0.02) + rand(j * 4.7)) % 1) + 1) % 1;
            const s = j % 2 ? 1 : -1;
            return <circle key={j} cx={150 + v * 70} cy={s * (20 + rand(j * 2.3) * 96 + v * 44)} r={(4 + rand(j * 6.1) * 10) * (1 - v)} fill={light ? '#ffffff' : '#CFE6EA'} />;
          })}
          <GroomerTop body={p.machine} frame={frame} glow={light ? 0.6 : 1} />
        </g>
      )}
    </svg>
  );

  const map: ReactNode = p.screen ? (
    <Img src={p.screen} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: mapIn }} />
  ) : (
    <div style={{ position: 'absolute', left: 0, top: 0, width: PHONE.w, height: PHONE.h, opacity: mapIn, background: p.snow }}>
      <svg width={PHONE.w} height={PHONE.h} viewBox={`0 0 ${PHONE.w} ${PHONE.h}`} style={{ position: 'absolute', inset: 0 }}>
        {/* Contours and a lake */}
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M-20,${60 + i * 92} C90,${10 + i * 96} 190,${130 + i * 84} 470,${40 + i * 94}`} fill="none" stroke={p.ice} strokeWidth={2.5} opacity={0.6} />
        ))}
        <path d="M318,560 q60,-30 90,14 q28,60 -30,92 q-70,16 -84,-34 q-8,-50 24,-72" fill={p.ice} opacity={0.75} />
        {Array.from({ length: 26 }, (_, i) => {
          const x = 20 + rand(i * 6.7) * 400, y = 110 + rand(i * 2.9) * 590;
          return <path key={i} d={`M${x},${y - 17} l8,17 h-16 Z`} fill={p.ice} />;
        })}
        {/* Loop 3 still rough, loop 2 under way, loop 1 done */}
        <path d={loopPath(loops[2])} fill="none" stroke={shade(p.ice, light ? -0.2 : 0.2)} strokeWidth={7} strokeDasharray="4 13" strokeLinecap="round" />
        <path d={loopPath(loops[1])} fill="none" stroke={shade(p.ice, light ? -0.2 : 0.2)} strokeWidth={7} strokeDasharray="4 13" strokeLinecap="round" />
        {t2 > 0.002 && <Trail d={loopPath(loops[1], t2)} c={letters} gap={p.snow} />}
        {t1 > 0.002 && <Trail d={loopPath(loops[0], t1)} c={letters} gap={p.snow} />}
        {/* Live position */}
        <g transform={`translate(${bx} ${by})`} opacity={prog(frame, T.bars(2) + 60, 14)}>
          {[0, 0.5].map((o) => {
            const u = (frame / 60 + o) % 1;
            return <circle key={o} r={16 + u * 40} fill="none" stroke={p.machine} strokeWidth={4} opacity={1 - u} />;
          })}
          <circle r={19} fill={p.machine} stroke="#ffffff" strokeWidth={5} />
          <rect x={-8} y={-7} width={16} height={14} rx={3} fill="#ffffff" />
        </g>
      </svg>
      {/* App header */}
      <div style={{ position: 'absolute', left: 30, right: 30, top: 34, display: 'flex', justifyContent: 'space-between', fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 21, color: p.ink }}>
        <span>06:12</span>
        <span>{p.brand}</span>
      </div>
      {/* Bottom sheet */}
      <div style={{ position: 'absolute', left: 16, right: 16, bottom: 16, height: 142, borderRadius: 46, background: light ? '#ffffff' : p.accent, color: p.ink, padding: '26px 30px', translate: `0 ${mix(180, 0, prog(frame, T.bars(2) + 34, 34))}px` }}>
        <div style={{ fontFamily: FONTS.syne, fontWeight: 800, fontSize: Math.min(31, 390 / p.row2.length), letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>{p.row2}</div>
        <div style={{ height: 14, borderRadius: 7, background: hexA(p.ice, 0.6), marginTop: 20, overflow: 'hidden' }}>
          <div style={{ width: `${t2 * 100}%`, height: '100%', background: p.machine, borderRadius: 7 }} />
        </div>
      </div>
    </div>
  );

  const rows = [
    { name: p.row1, note: p.row1Note, state: 'done' },
    { name: p.row2, note: p.row2Note, state: 'live' },
    { name: p.row3, note: p.row3Note, state: 'todo' },
  ];

  return (
    <AbsoluteFill style={{ background: light ? shade(p.snow, -0.06) : shade(p.snow, -0.3), color: p.ink, overflow: 'hidden' }}>
      {/* Bars 3 and 4: ribbed backdrop behind the phone */}
      {dock > 0 && (
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <rect width={W} height={H} fill={light ? shade(p.snow, 0.35) : shade(p.snow, -0.25)} />
          {Array.from({ length: 15 }, (_, i) => {
            const u = prog(frame, T.bars(2) + 6 + i * 2, 50, ease.out);
            return <path key={i} d={`M${1010 + i * 42},${H + 40} C${1010 + i * 42},620 ${1190 + i * 42},520 ${1190 + i * 42},-40`} fill="none" stroke={p.ice} strokeWidth={19} pathLength={1} strokeDasharray={`${u} 1`} opacity={0.75} strokeDashoffset={0} />;
          })}
        </svg>
      )}

      {dock > 0.4 && (
        <div style={{ position: 'absolute', left: 120, top: 150, width: 1000 }}>
          <WordsIn text={p.headline} frame={frame} start={T.bars(2) + 22} stagger={5} rise={44} dur={30} style={{ ...displayFace('syne', { weight: 800 }), fontSize: p.headline.length > 32 ? 100 : 112, lineHeight: 0.98, letterSpacing: '-0.04em', width: 940 }} />
          <div style={{ marginTop: 62, display: 'flex', flexDirection: 'column', gap: 18 }}>
            {rows.map((r, i) => {
              const at = T.bars(3) - T.beats(1) + i * T.beat;
              const u = prog(frame, at, 28, ease.out);
              const live = r.state === 'live';
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 28, width: 900, height: 104, padding: '0 34px', borderRadius: 22, background: live ? p.ink : light ? '#ffffff' : p.snow, color: live ? (light ? '#ffffff' : p.accent) : p.ink, opacity: clamp(u * 1.6), translate: `${mix(-70, 0, u)}px 0`, whiteSpace: 'nowrap' }}>
                  <svg width={46} height={46} viewBox="0 0 46 46" style={{ flex: 'none' }}>
                    {r.state === 'todo'
                      ? [0, 1, 2].map((k) => <circle key={k} cx={9 + k * 14} cy={23} r={4} fill={shade(p.ice, -0.2)} />)
                      : live
                        ? <><circle cx={23} cy={23} r={21} fill={p.machine} opacity={0.35 + 0.35 * Math.sin(frame / 7)} /><circle cx={23} cy={23} r={12} fill={p.machine} /></>
                        : [0, 1, 2].map((k) => <rect key={k} x={4 + k * 15} y={4} width={8} height={38 * prog(frame, at + 8 + k * 4, 20)} rx={4} fill={letters} />)}
                  </svg>
                  <span style={{ fontFamily: FONTS.syne, fontWeight: 700, fontSize: 46, letterSpacing: '-0.02em', flex: 1 }}>{r.name}</span>
                  <span style={{ fontFamily: FONTS.spacemono, fontSize: 32 }}>{r.note}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* The field itself, full frame then docked in the phone */}
      <div style={{ position: 'absolute', left: box.x, top: box.y + phoneFloat, width: box.w, height: box.h, borderRadius: box.r, overflow: 'hidden', boxShadow: dock > 0 ? `0 0 0 ${15 * dock}px #101A21, 0 0 0 ${(light ? 15 : 19) * dock}px ${light ? '#101A21' : p.ice}, 0 ${50 * dock}px ${90 * dock}px ${hexA('#0C1C26', 0.35 * dock)}` : undefined }}>
        {mapIn < 1 && field}
        {mapIn > 0 && map}
      </div>

      {/* Alert drops onto the phone */}
      {alertIn > 0 && (
        <div style={{ position: 'absolute', left: PHONE.x - 130, top: PHONE.y + 78 + phoneFloat * 1.5, width: PHONE.w + 260, height: 128, borderRadius: 32, background: p.machine, color: onAlert, display: 'flex', alignItems: 'center', gap: 24, padding: '0 32px', boxSizing: 'border-box', boxShadow: `0 26px 50px ${hexA('#0C1C26', 0.35)}`, scale: String(mix(0.7, 1, alertIn)), opacity: clamp(alertIn * 2), translate: `0 ${mix(-60, 0, alertIn)}px` }}>
          <svg width={58} height={58} viewBox="0 0 58 58" style={{ flex: 'none', rotate: `${Math.sin(frame / 3) * 9 * (1 - prog(frame, T.bars(3) + T.beats(2), 40))}deg` }}>
            {[0, 1, 2, 3].map((k) => <rect key={k} x={3 + k * 14.5} y={4} width={8.5} height={50} rx={4.2} fill={onAlert} />)}
          </svg>
          <span style={{ fontFamily: FONTS.syne, fontWeight: 800, fontSize: Math.min(46, 740 / p.alert.length), letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>{p.alert}</span>
        </div>
      )}

      {/* Bar 5: grooves close, name arrives on the downbeat */}
      {frame >= CLOSE && (
        <AbsoluteFill>
          <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
            {Array.from({ length: 12 }, (_, i) => {
              const u = prog(frame, CLOSE + i * 1.4, 24, ease.inOut);
              const h = H / 12;
              const w = u * W;
              return <rect key={i} x={i % 2 ? W - w : 0} y={i * h - 0.5} width={w} height={h + 1} fill={p.accent} />;
            })}
            {/* Ribs either side of the name */}
            {Array.from({ length: 5 }, (_, i) => {
              const u = prog(frame, T.bars(4) + 10 + i * 3, 46, ease.out);
              const c = i === 0 ? p.machine : hexA(p.ice, 0.75 - i * 0.12);
              return (
                <g key={i} fill={c}>
                  <rect x={0} y={226 - i * 34} width={W * u} height={14} />
                  <rect x={W - W * u} y={H - 240 + i * 34} width={W * u} height={14} />
                </g>
              );
            })}
          </svg>
          <div style={{ position: 'absolute', left: 0, right: 0, top: H / 2 - bSize * 0.78, textAlign: 'center', ...displayFace(p.display), fontSize: bSize, lineHeight: 1.1, whiteSpace: 'nowrap', color: '#F4F8FA', clipPath: `inset(0 ${mix(100, 0, prog(frame, T.bars(4) + 4, 40, ease.inOutSoft))}% 0 0)` }}>{p.brand}</div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: H / 2 + bSize * 0.42, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 48, color: '#F4F8FA' }}>
            <span style={{ fontFamily: FONTS.syne, fontWeight: 700, fontSize: 54, letterSpacing: '-0.02em', opacity: prog(frame, T.bars(4) + T.beats(1), 24), translate: `0 ${mix(24, 0, prog(frame, T.bars(4) + T.beats(1), 28))}px` }}>{p.closing}</span>
            <span style={{ fontFamily: FONTS.spacemono, fontSize: 42, opacity: prog(frame, T.bars(4) + T.beats(1.5), 24), translate: `0 ${mix(24, 0, prog(frame, T.bars(4) + T.beats(1.5), 28))}px` }}>{p.url}</span>
          </div>
          {/* Berta keeps working along the bottom rib */}
          <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
            <g transform={`translate(${mix(-200, 2120, prog(frame, T.bars(4) + 6, 108, ease.linear))} ${226 - 2 * 34 + 7}) scale(0.62)`}>
              <GroomerTop body={p.machine} frame={frame} glow={0.7} />
            </g>
          </svg>
        </AbsoluteFill>
      )}
      <FilmOverlay grain={0.08} vignette={light ? 0.06 : 0.35} frame={frame} />
    </AbsoluteFill>
  );
}
