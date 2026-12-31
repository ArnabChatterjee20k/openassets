import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, textarea, toggle } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, shade, tempo } from '@/kit';
import { GroomerTop } from './groomer';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'First Tracks New Year Card',
  category: 'greeting',
  description: 'New Year greeting for members and customers: a snow groomer drives back and forth from above and presses HAPPY NEW YEAR and the date into fresh snow, then your message arrives. Skiers take the first tracks.',
  tags: ['new year', 'greeting', 'card', 'winter', 'club', 'story', 'vertical'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  line1: text('Line 1').default('Happy'),
  line2: text('Line 2').default('New'),
  line3: text('Line 3').default('Year'),
  year: text('Year').default('2027'),
  message: textarea('Message').default('Mill Loop is groomed and open from seven on New Year’s Day. Come and take the first tracks.'),
  from: text('Signed').default('Everyone at Storlia Nordic, and Berta'),
  photo: image('Photo (optional)').default(''),
  font: font('Big lettering').default('monoton'),
  snow: color('Snow').default('#EEF3F6'),
  grooves: color('Grooves').default('#A7C4D4'),
  letters: color('Lettering').default('#1F4F69'),
  yearColor: color('Year').default('#E4572E'),
  machine: color('Groomer').default('#E4572E'),
  textColor: color('Message').default('#17242E'),
  skiers: toggle('Skiers').default(true),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  midnight: { snow: '#12262F', grooves: '#2C5663', letters: '#D6F0EE', yearColor: '#FFB65C', machine: '#FF6A3A', textColor: '#EAF4EF' },
  'pink-dawn': { snow: '#FFEFE8', grooves: '#F3B9A8', letters: '#7A2150', yearColor: '#E4452E', machine: '#E4452E', textColor: '#3D0E2A' },
  'thank-you': { line1: 'Thank', line2: 'you', line3: 'all', year: '412', message: '412 members kept 62 km of trail open this winter. Your 2027 pass is ready in the app.', from: 'The Storlia Nordic committee', snow: '#F1F4E8', grooves: '#C3D3A4', letters: '#3B5B2A', yearColor: '#C9552F', textColor: '#1E2A1A' },
  bold: { font: 'unbounded', letters: '#17242E', yearColor: '#2F6F8F' },
};

type P = z.infer<typeof schema>;

const W = 1080;
// Each pass: centre line, height, direction, start frame and duration.
const PASSES = [
  { y: 300, h: 256, dir: 1, at: 4, dur: 62 },
  { y: 572, h: 256, dir: -1, at: 40, dur: 62 },
  { y: 844, h: 256, dir: 1, at: 76, dur: 62 },
  { y: 1200, h: 416, dir: -1, at: T.beats(4), dur: 74 },
];

/** Skier from above, double-poling along +x. */
function Skier({ frame, jacket, dark }: { frame: number; jacket: string; dark: string }) {
  const pole = Math.sin(frame / 9);
  return (
    <g>
      <ellipse cx={-6} cy={14} rx={62} ry={20} fill="#17364A" opacity={0.16} />
      {[-12, 12].map((y) => <rect key={y} x={-72} y={y - 3.5} width={146} height={7} rx={3.5} fill={dark} />)}
      {[-1, 1].map((s) => (
        <g key={s} stroke={dark} strokeLinecap="round">
          <line x1={18 + pole * 16} y1={s * 34} x2={-46 + pole * 30} y2={s * 48} strokeWidth={4} />
          <line x1={2} y1={s * 16} x2={20 + pole * 16} y2={s * 33} strokeWidth={13} stroke={jacket} />
        </g>
      ))}
      <ellipse cx={0} cy={0} rx={18} ry={25} fill={jacket} />
      <circle cx={8} cy={0} r={13} fill={shade(jacket, -0.35)} />
      <circle cx={8} cy={0} r={5} fill="#ffffff" />
    </g>
  );
}

export default function FirstTracksNewYear(p: P) {
  const frame = useCurrentFrame();
  const { height: H } = useVideoConfig();
  const end = video.durationInFrames;
  const bright = parseInt(p.snow.slice(1, 3), 16) > 128;
  const lines = [p.line1, p.line2, p.line3, p.year];
  const lift = bright ? shade(p.snow, 0.55) : shade(p.snow, 0.06);

  // A slow drift of the camera, plus a soft knock when the year is finished.
  const land = PASSES[3].at + PASSES[3].dur - 8;
  const knock = keys(frame, [land - 2, land + 4, land + 24], [0, 1, 0], [ease.out, ease.outSoft]);
  const push = mix(1.05, 1, prog(frame, 0, end, ease.inOutSoft)) + knock * 0.012;
  const outro = prog(frame, end - 26, 26, ease.inOut);

  const sizeFor = (s: string, h: number) => Math.min(h * (p.font === 'monoton' ? 0.86 : 0.72), 960 / (Math.max(2, s.length) * (p.font === 'monoton' ? 0.86 : 0.92)));
  const msgAt = T.bars(2) - 6;
  const hasPhoto = !!p.photo;

  return (
    <AbsoluteFill style={{ background: p.snow, color: p.textColor, overflow: 'hidden' }}>
      <AbsoluteFill style={{ scale: String(push), opacity: 1 - outro }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <defs>
            <radialGradient id="ft-light" cx="0.3" cy="0.1" r="1">
              <stop offset="0" stopColor={lift} />
              <stop offset="1" stopColor={p.snow} />
            </radialGradient>
            {PASSES.map((q, i) => {
              const u = prog(frame, q.at, q.dur, ease.linear);
              const x = mix(-260, W + 260, u) - 120; // the comb trails the machine's centre
              return (
                <clipPath key={i} id={`ft-c${i}`}>
                  {q.dir > 0 ? <rect x={-80} y={q.y - q.h / 2} width={Math.max(0, x + 80)} height={q.h} /> : <rect x={W - x} y={q.y - q.h / 2} width={Math.max(0, x + 80)} height={q.h} />}
                </clipPath>
              );
            })}
          </defs>
          <rect x={-60} y={-60} width={W + 120} height={H + 120} fill="url(#ft-light)" />
          {/* Untouched snow: soft humps with a shaded side */}
          {Array.from({ length: 90 }, (_, i) => {
            const x = rand(i * 3.3) * W, y = rand(i * 8.9 + 2) * H, r = 14 + rand(i * 5.1) * 40;
            return <path key={i} d={`M${x - r},${y} q${r},${r * 0.62} ${r * 2},0 q${-r},${r * 0.26} ${-r * 2},0`} fill={p.grooves} opacity={0.34} />;
          })}

          {PASSES.map((q, i) => {
            const n = Math.round(q.h / 21);
            return (
              <g key={i} clipPath={`url(#ft-c${i})`}>
                <rect x={-60} y={q.y - q.h / 2} width={W + 120} height={q.h} fill={lift} />
                {Array.from({ length: n }, (_, k) => (
                  <rect key={k} x={-60} y={q.y - q.h / 2 + ((k + 0.28) * q.h) / n} width={W + 120} height={(q.h / n) * 0.44} rx={3} fill={p.grooves} />
                ))}
              </g>
            );
          })}

          {/* Snowfall keeps the hold alive; it passes behind the lettering so it never bites into a word */}
          {Array.from({ length: 44 }, (_, i) => {
            const depth = 0.4 + rand(i * 2.7) * 0.6;
            const y = ((rand(i * 9.7) * (H + 60) + frame * (1.6 + depth * 2.6)) % (H + 60)) - 30;
            const x = rand(i * 4.1) * W + Math.sin(frame / 38 + i) * 22 * depth;
            return <circle key={i} cx={x} cy={y} r={2.5 + depth * 5} fill="#ffffff" stroke={bright ? hexA(p.letters, 0.16) : 'none'} strokeWidth={1.5} opacity={(bright ? 0.95 : 0.55) * clamp((1500 - y) / 120)} />;
          })}

          {PASSES.map((q, i) => {
            const s = sizeFor(lines[i], q.h);
            return (
              <g key={i} clipPath={`url(#ft-c${i})`}>
                {/* Lettering, with a smooth margin of snow pressed around it */}
                <text
                  x={W / 2}
                  y={q.y + s * (p.font === 'monoton' ? 0.37 : 0.36)}
                  textAnchor="middle"
                  style={{ ...displayFace(p.font), fontSize: s }}
                  fill={i === 3 ? p.yearColor : p.letters}
                  stroke={lift}
                  strokeWidth={s * 0.2}
                  strokeLinejoin="round"
                  paintOrder="stroke"
                >
                  {lines[i]}
                </text>
              </g>
            );
          })}

          {/* First tracks: two skiers glide along the groove under the year */}
          {p.skiers &&
            [0, 1].map((k) => {
              const u = prog(frame, T.beats(7) + k * 26, 170, ease.linear);
              const x = mix(-140, W + 200, u);
              const y = 1446 + k * 0;
              if (u <= 0 || u >= 1) return null;
              return (
                <g key={k}>
                  {[-12, 12].map((o) => <rect key={o} x={-60} y={y + o - 3} width={Math.max(0, x)} height={6} fill={p.letters} opacity={0.35 * (1 - prog(frame, 400, 50))} />)}
                  <g transform={`translate(${x} ${y})`}><Skier frame={frame + k * 14} jacket={k ? p.letters : p.machine} dark={bright ? '#17242E' : '#D6E6EC'} /></g>
                </g>
              );
            })}

          {/* Berta, one pass at a time, throwing snow off the blade */}
          {PASSES.map((q, i) => {
            const u = prog(frame, q.at, q.dur, ease.linear);
            if (u <= 0 || u >= 1) return null;
            const x = mix(-260, W + 260, u);
            const k = q.h / 232;
            return (
              <g key={i} transform={`translate(${q.dir > 0 ? x : W - x} ${q.y}) scale(${q.dir * k} ${k})`}>
                {Array.from({ length: 16 }, (_, j) => {
                  const v = ((frame * (0.028 + rand(j) * 0.02) + rand(j * 4.7)) % 1 + 1) % 1;
                  const side = j % 2 ? 1 : -1;
                  return <circle key={j} cx={150 + v * 60} cy={side * (60 + rand(j * 2.3) * 60 + v * 40)} r={(5 + rand(j * 6.1) * 11) * (1 - v)} fill={bright ? '#ffffff' : '#CFE6EA'} />;
                })}
                <GroomerTop body={p.machine} frame={frame} glow={bright ? 0.6 : 1} id={`ft-g${i}`} />
              </g>
            );
          })}
        </svg>

        {/* Message */}
        <div style={{ position: 'absolute', left: 84, right: 84, top: 1530, display: 'flex', gap: 40, alignItems: 'flex-start' }}>
          {hasPhoto && (
            <div style={{ flex: 'none', width: 270, height: 270, borderRadius: 20, border: `12px solid ${bright ? '#ffffff' : '#EAF4EF'}`, overflow: 'hidden', boxShadow: `0 18px 40px ${hexA('#17364A', 0.25)}`, rotate: `${mix(-14, -4, prog(frame, msgAt, 36, ease.backOut))}deg`, scale: String(prog(frame, msgAt, 34, ease.backOut)) }}>
              <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          )}
          <div style={{ flex: 1 }}>
            <WordsIn
              text={p.message}
              frame={frame}
              start={msgAt}
              stagger={3}
              style={{ fontFamily: FONTS.syne, fontWeight: 700, fontSize: hasPhoto ? 41 : p.message.length > 110 ? 46 : 52, lineHeight: 1.22, letterSpacing: '-0.01em' }}
            />
            <div style={{ fontFamily: FONTS.spacemono, fontSize: hasPhoto ? 27 : 33, marginTop: 26, opacity: prog(frame, T.beats(11), 26), translate: `0 ${mix(18, 0, prog(frame, T.beats(11), 30))}px` }}>{p.from}</div>
          </div>
        </div>
      </AbsoluteFill>

      <FilmOverlay grain={0.09} vignette={bright ? 0.07 : 0.4} frame={frame} />
    </AbsoluteFill>
  );
}
