import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Dust, FilmOverlay, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, shade, tempo } from '@/kit';
import { GROUND, Guest, HomeFront, LAMP, Neighbour, arch, blend, type DoorColors } from './doors';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Open House Countdown',
  category: 'countdown',
  description: 'Story countdown to a viewing: walk past front doors numbered 3, 2, 1 as each porch lamp clicks on, then the last door opens and the invite is set in the light.',
  tags: ['countdown', 'open house', 'real estate', 'invite', 'story', 'vertical'],
};

// 60 fps, 120 BPM: a door per bar, the reveal on bar four.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  eyebrow: text('Hanging sign').default('Open house in'),
  count1: text('First count').default('3'),
  label1: text('First label').default('days'),
  count2: text('Second count').default('2'),
  label2: text('Second label').default('days'),
  count3: text('Third count').default('1'),
  label3: text('Third label').default('day'),
  title1: text('Invite, line 1').default('Open'),
  title2: text('Invite, line 2').default('house'),
  date: text('Date').default('Sat Jan 9'),
  time: text('Time').default('4:30 to 7 pm'),
  address: text('Address').default('1420 Juniper Row'),
  cta: text('Button').default('latchlight.homes/1420'),
  photo: image('Listing photo (optional)').default(''),
  font: font('Number font').default('bungee'),
  background: color('Night').default('#2B1B2E'),
  surface: color('Walls').default('#6A3F5C'),
  horizon: color('Second wall').default('#A83A66'),
  textColor: color('Plaster and numbers').default('#FFE9D6'),
  accent: color('Tile').default('#FF8E5E'),
  accent2: color('Doors and sign').default('#E5487A'),
  light: color('Lamp light').default('#FFD27F'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  harbour: { background: '#021B26', surface: '#1B5E6E', horizon: '#12806F', textColor: '#E6FFFA', accent: '#FF7A59', accent2: '#0FA08A', light: '#FFE08A', address: '88 Harbour Steps', cta: 'latchlight.homes/88', date: 'Sun Jan 17', time: '10 am to noon' },
  'offers-close': { eyebrow: 'Offers close in', count1: '3', label1: 'hours', count2: '2', label2: 'hours', count3: '1', label3: 'hour', title1: 'Last', title2: 'call', date: 'Today, 5 pm', time: 'best and final', address: '1420 Juniper Row', cta: 'offers@latchlight.homes', background: '#2A0A10', surface: '#6B2230', horizon: '#A8243B', textColor: '#FFE8E0', accent: '#F5A47C', accent2: '#E3173E', light: '#F7B32B' },
  'keys-day': { eyebrow: 'You get the keys in', title1: 'Move', title2: 'in day', date: 'Fri Jan 29', time: 'from 11 am', address: '27 Tern Quay', cta: 'Congratulations, Mina and Jo', font: 'dela', background: '#14281F', surface: '#41624E', horizon: '#A9824A', textColor: '#FFF3E0', accent: '#EE8A5E', accent2: '#C9463D', light: '#FFD98C' },
};

type P = z.infer<typeof schema>;

const W = 1080;
const H = 1920;
const OPEN = T.bars(3) + T.beats(1); // the last door swings open
const END = video.durationInFrames;
const WHIP = 26; // frames each camera move takes, landing on the bar

/** Camera position in panels: whips to the next door so it settles on each bar. */
const camera = (frame: number) => [1, 2, 3].reduce((x, n) => x + prog(frame, T.bars(n) - WHIP + 6, WHIP, ease.inOut), 0);

function Count({ frame, at, value, label, lamp, p }: { frame: number; at: number; value: string; label: string; lamp: number; p: P }) {
  const wide = p.font === 'dela' ? 0.95 : 0.74;
  const size = Math.min(760, 860 / (Math.max(1, value.length) * wide));
  const labelSize = Math.min(128, 900 / (Math.max(1, label.length) * (wide + 0.02)));
  // Drops onto the wall, squashes a touch, then hangs and breathes.
  const t = prog(frame, at, 24, ease.backOut);
  const y = mix(-900, 0, t);
  const squash = keys(frame, [at + 8, at + 13, at + 30], [0, 1, 0], ease.out) * 0.05;
  const tone = blend(blend(p.background, p.textColor, 0.42), p.textColor, lamp);
  return (
    <div style={{ position: 'absolute', left: 0, width: W, top: 300, textAlign: 'center', ...displayFace(p.font), textTransform: 'uppercase', color: tone }}>
      <div style={{ height: 600, display: 'grid', placeItems: 'center', fontSize: size, lineHeight: 0.8, letterSpacing: '-0.03em', whiteSpace: 'nowrap', translate: `0 ${y - (p.font === 'dela' ? 44 : 0)}px`, scale: `${1 + squash} ${1 - squash + 0.012 * Math.sin(frame / 18) * lamp}`, transformOrigin: '50% 100%', textShadow: `${size * 0.036}px ${size * 0.036}px 0 ${blend(p.background, p.accent2, 0.35 + lamp * 0.65)}, 0 0 ${size * 0.22}px ${hexA(p.light, 0.45 * lamp)}` }}>{value}</div>
      <div style={{ fontSize: labelSize, lineHeight: 1, marginTop: 14, color: blend(blend(p.background, p.light, 0.4), p.light, lamp), opacity: clamp((frame - at - 14) / 8), translate: `0 ${mix(40, 0, prog(frame, at + 14, 22))}px` }}>{label}</div>
    </div>
  );
}

export default function OpenHouseCountdown(p: P) {
  const frame = useCurrentFrame();
  const c: DoorColors = { background: p.background, surface: p.surface, horizon: p.horizon, plaster: p.textColor, roof: p.accent, bloom: p.accent2, light: p.light };
  const cam = camera(frame);
  const speed = Math.abs(camera(frame + 1) - camera(frame - 1)) / 2; // panels per frame
  const bar = (n: number) => T.bars(n);
  const lampOn = (n: number) => keys(frame, [bar(n) + 28, bar(n) + 31, bar(n) + 34, bar(n) + 42], [0, 0.9, 0.35, 1], ease.out);
  // Each lamp snapping on gives the frame a small kick.
  const kick = [0, 1, 2].reduce((v, n) => v + keys(frame, [bar(n) + 28, bar(n) + 32, bar(n) + 50], [0, 1, 0], ease.out), 0);

  // The doorway grows from a front door into the whole frame.
  const swing = prog(frame, OPEN - 8, 30, ease.out);
  const grow = prog(frame, OPEN + 6, 48, ease.inOut);
  const out = prog(frame, END - 26, 26, ease.in);
  const w = mix(470, 1000, grow);
  const h = mix(850, 1712, grow);
  const base = mix(GROUND, 1852, grow);
  const zoom = w / 470;
  const glow = prog(frame, OPEN - 6, 24, ease.out);
  const flash = keys(frame, [OPEN - 4, OPEN + 6, OPEN + 44], [0, 0.85, 0], [ease.out, ease.outSoft]);
  const on = 0.25 + 0.75 * glow;
  const ink = shade(p.background, -0.12);

  const photo = !!p.photo;
  const longest = Math.max(p.title1.length, p.title2.length, 3);
  const title = Math.min(photo ? 150 : 214, 800 / (longest * (p.font === 'dela' ? 0.98 : 0.76)));
  const IN = OPEN + T.beats(1);
  const titleTop = photo ? 806 : 404;
  const dateTop = titleTop + title * 1.9 + (photo ? 26 : 44);
  const sway = Math.sin(frame / 30) * 1.2 + speed * 260;

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.outfit }}>
      <AbsoluteFill style={{ scale: String((1 + 0.012 * kick) * mix(1, 1.03, (frame % 120) / 120) * 1), filter: speed > 0.006 ? `blur(${Math.min(10, speed * 170)}px)` : undefined }}>
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <radialGradient id="oc-lamp">
              <stop offset="0" stopColor={p.light} stopOpacity="0.8" />
              <stop offset="0.3" stopColor={p.light} stopOpacity="0.3" />
              <stop offset="1" stopColor={p.light} stopOpacity="0" />
            </radialGradient>
          </defs>
          {[0, 1, 2].map((i) => Math.abs(i - cam) < 1.05 && (
            <g key={i} transform={`translate(${((i - cam) * W).toFixed(2)} 0)`}>
              <Neighbour i={i} c={c} on={lampOn(i)} frame={frame} />
            </g>
          ))}
          {cam > 1.95 && (
            <g transform={`translate(${((3 - cam) * W + 540 * (1 - zoom)).toFixed(2)} ${(base - GROUND * zoom).toFixed(2)}) scale(${zoom.toFixed(4)})`}>
              <HomeFront c={c} on={on} frame={frame} />
            </g>
          )}
        </svg>
        {/* Lamp light washing up the wall behind the number */}
        {[0, 1, 2].map((i) => Math.abs(i - cam) < 1.05 && (
          <div key={i} style={{ position: 'absolute', left: (i - cam) * W, top: 0, width: W, height: H, background: `radial-gradient(circle at ${LAMP.x}px ${LAMP.y}px, ${hexA(p.light, 0.42)} 0%, ${hexA(p.accent, 0.2)} 36%, transparent 78%)`, opacity: lampOn(i), mixBlendMode: 'screen' }} />
        ))}
        {[[p.count1, p.label1], [p.count2, p.label2], [p.count3, p.label3]].map(([v, l], i) => Math.abs(i - cam) < 1.05 && (
          <div key={i} style={{ position: 'absolute', inset: 0, translate: `${(i - cam) * W}px 0` }}>
            <Count frame={frame} at={i === 0 ? 4 : bar(i) - 4} value={v} label={l} lamp={lampOn(i)} p={p} />
          </div>
        ))}
      </AbsoluteFill>

      {/* The doorway of number 1420 */}
      {cam > 1.95 && (
        <AbsoluteFill style={{ translate: `${(3 - cam) * W}px 0` }}>
          <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
            <defs>
              <linearGradient id="oc-room" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={p.light} />
                <stop offset="0.55" stopColor={shade(p.light, 0.55)} />
                <stop offset="1" stopColor={shade(p.light, 0.25)} />
              </linearGradient>
              <clipPath id="oc-door"><path d={arch(540, base, w, h)} /></clipPath>
            </defs>
            <path d={arch(540, base, w, h)} fill={blend(shade(p.background, -0.3), p.light, glow)} />
            <path d={arch(540, base, w, h)} fill="url(#oc-room)" opacity={glow} />
            <g clipPath="url(#oc-door)">
              {/* Slow rays, so the light is never still */}
              {Array.from({ length: 9 }, (_, i) => {
                const a = -80 + i * 20 + Math.sin(frame / 50 + i) * 4;
                return <path key={i} transform={`translate(540 ${base - h * 0.32}) rotate(${a})`} d="M-10 0L-74 -1500H74L10 0Z" fill="#ffffff" opacity={0.13 * glow * (0.6 + 0.4 * Math.sin(frame / 24 + i * 2))} />;
              })}
              {/* Door leaf folding back on its left hinge */}
              <g transform={`translate(${540 - w / 2} 0) scale(${(1 - swing * 0.9).toFixed(3)} 1) translate(${-(540 - w / 2)} 0)`} opacity={1 - prog(frame, OPEN + 30, 16)}>
                <path d={arch(540, base, w, h)} fill={blend(shade(p.accent2, -0.5), p.accent2, on)} />
                {[0.25, 0.5, 0.75].map((t) => <path key={t} d={`M${540 - w / 2 + w * t} ${base - h}V${base}`} stroke={shade(p.accent2, -0.4)} strokeWidth={8 * zoom} />)}
                <circle cx={540 + w * 0.36} cy={base - h * 0.42} r={17 * zoom} fill={p.light} />
              </g>
            </g>
          </svg>

          {frame >= IN - 10 && (
            <div style={{ position: 'absolute', inset: 0, color: ink, textAlign: 'center' }}>
              {photo && (
                <div style={{ position: 'absolute', left: 190, top: 210, width: 700, height: 560, borderRadius: '350px 350px 24px 24px', overflow: 'hidden', border: `14px solid ${p.accent}`, opacity: clamp(prog(frame, IN - 8, 30) * 1.5), scale: String(mix(0.86, 1, prog(frame, IN - 8, 34, ease.backOut))) }}>
                  <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover', scale: String(mix(1.12, 1, prog(frame, IN - 8, END - IN))) }} />
                </div>
              )}
              {[p.title1, p.title2].map((line, i) => {
                const t = prog(frame, IN + i * 6, 28, ease.backOut);
                return (
                  <div key={i} style={{ position: 'absolute', left: 0, width: W, top: titleTop + i * title * 0.92, ...displayFace(p.font), fontSize: title, lineHeight: 1, textTransform: 'uppercase', letterSpacing: '-0.02em', whiteSpace: 'nowrap', opacity: clamp((frame - IN - i * 6) / 6), scale: String(mix(0.6, 1, t)), translate: `0 ${mix(70, 0, t)}px`, textShadow: `${title * 0.035}px ${title * 0.035}px 0 ${p.accent}` }}>{line}</div>
                );
              })}
              <WordsIn text={p.date} frame={frame} start={IN + T.beats(1)} style={{ position: 'absolute', left: 90, width: 900, top: dateTop, justifyContent: 'center', fontWeight: 800, fontSize: photo ? 108 : 124, lineHeight: 1, letterSpacing: '-0.04em' }} />
              <WordsIn text={p.time} frame={frame} start={IN + T.beats(1) + 8} style={{ position: 'absolute', left: 90, width: 900, top: dateTop + (photo ? 118 : 138), justifyContent: 'center', fontWeight: 500, fontSize: photo ? 72 : 82, lineHeight: 1, letterSpacing: '-0.02em' }} />
              <WordsIn text={p.address} frame={frame} start={IN + T.beats(2)} style={{ position: 'absolute', left: 90, width: 900, top: dateTop + (photo ? 226 : 262), justifyContent: 'center', fontFamily: FONTS.vt323, fontSize: 84, lineHeight: 1, color: shade(p.accent2, -0.32) }} />
              <div style={{ position: 'absolute', left: 0, width: W, top: dateTop + (photo ? 336 : 384), display: 'flex', justifyContent: 'center' }}>
                <div style={{ padding: '28px 48px', borderRadius: 20, background: ink, color: p.light, fontWeight: 800, fontSize: Math.min(50, 1350 / Math.max(12, p.cta.length)), lineHeight: 1, whiteSpace: 'nowrap', scale: String(prog(frame, IN + T.beats(3), 26, ease.backOut) * (1 + 0.012 * Math.sin(frame / 12))), opacity: clamp((frame - IN - T.beats(3)) / 6) }}>{p.cta}</div>
              </div>
            </div>
          )}

          {/* First guests on the threshold */}
          <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
            {[[300, 0, 0, 0.95], [432, 1, 14, 0.92], [548, 2, 22, 0.95], [800, 1, 40, 0.98]].map(([x, kind, wait, s], i) => {
              const t = prog(frame, IN + 24 + wait, 70, ease.outSoft);
              const from = x < 600 ? -240 : W + 240;
              const gx = mix(from, x, t);
              const step = Math.abs(Math.sin(frame / 6 + i)) * 12 * (1 - t);
              return (
                <g key={i} transform={`translate(${gx.toFixed(1)} ${(1853 - step).toFixed(1)}) rotate(${(Math.sin(frame / 26 + i * 2) * 1.1).toFixed(2)}) scale(${photo ? s * 0.68 : s})`}>
                  <Guest kind={kind} fill={blend(ink, p.accent2, i * 0.09)} />
                </g>
              );
            })}
          </svg>
        </AbsoluteFill>
      )}

      {/* Sign hanging from the top of the frame while we count */}
      {frame < OPEN + 30 && p.eyebrow && (
        <div style={{ position: 'absolute', left: 0, width: W, top: 0, display: 'flex', justifyContent: 'center', transformOrigin: '50% 0', rotate: `${clamp(sway, -7, 7)}deg`, translate: `0 ${mix(0, -380, prog(frame, OPEN - 10, 30, ease.in))}px` }}>
          <div style={{ position: 'relative', marginTop: 122, padding: '26px 44px', borderRadius: 16, background: p.accent2, color: '#FFF6EC', ...displayFace(p.font), fontSize: Math.min(62, 1100 / p.eyebrow.length), lineHeight: 1, textTransform: 'uppercase', whiteSpace: 'nowrap', boxShadow: `inset 0 0 0 5px ${hexA('#FFF6EC', 0.28)}, 0 18px 44px rgba(0,0,0,0.35)` }}>
            {[{ left: 54 }, { right: 54 }].map((s, i) => <span key={i} style={{ position: 'absolute', top: -140, height: 142, width: 7, background: p.textColor, opacity: 0.85, ...s }} />)}
            {p.eyebrow}
          </div>
        </div>
      )}

      <Dust frame={frame} width={W} height={H} count={30} color={frame > OPEN + 20 ? p.accent : p.light} seed={6} opacity={0.35} maxSize={6} speed={1.3} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 66%, ${hexA(shade(p.light, 0.6), flash)} 0%, ${hexA(p.light, flash * 0.7)} 30%, transparent 78%)`, mixBlendMode: 'screen' }} />
      <AbsoluteFill style={{ background: shade(p.background, -0.45), opacity: out }} />
      <FilmOverlay grain={0.05} vignette={0.3} frame={frame} />
    </AbsoluteFill>
  );
}
