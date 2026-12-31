import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, shade, tempo } from '@/kit';
import { Bubble, Cloth, HOLE, Washer, type ClothKind, type Look } from './washer';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Opening Countdown',
  category: 'countdown',
  description: 'A real three-second countdown in three washing machines: each porthole lights a number, all three spin up, then the doors fly open and your headline, date and offer land in a burst of bubbles.',
  tags: ['countdown', 'grand opening', 'launderette', '3-2-1', 'launch', 'event', 'local business'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  intro: text('Before the count').default('Doors open in'),
  count1: text('Count 1').default('3'),
  count2: text('Count 2').default('2'),
  count3: text('Count 3').default('1'),
  after: text('Machine displays at the end').default('OPEN'),
  brand: text('Shop sign').default('Late Load'),
  headline: text('Headline').default('We’re open'),
  detail: text('Detail').default('41 Carver Street, day and night from Friday 15 January'),
  offer: text('Offer (empty to hide)').default('First wash free until Sunday'),
  logo: image('Logo (replaces the sign)').default(''),
  font: font('Headline font').default('bungee'),
  background: color('Tiles').default('#E9E3F5'),
  ink: color('Ink').default('#231942'),
  accent: color('Headline and panels').default('#5E4AE3'),
  machine: color('Machines').default('#B9A9F0'),
  accent2: color('Lit drum').default('#F49CBB'),
  pop: color('Displays and odd sock').default('#2EC4B6'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'midnight-drop': { background: '#1C1240', ink: '#0D0722', accent: '#FF7FB0', machine: '#6A55E8', accent2: '#FFD9E6', pop: '#4FF0DF' },
  'citrus-sale': { after: '-50%',intro: 'Sale starts in', brand: 'Pressed & Co', headline: 'Half price', detail: 'Every shirt, coat and dress, this weekend only', offer: 'Use code STEAM50', background: '#FFF3CF', ink: '#23210F', accent: '#F0520A', machine: '#FFC23D', accent2: '#FF7FA8', pop: '#4FD873' },
  'days-to-go': { after: 'SOON',intro: 'New shop, nearly', count1: '3 days', count2: '2 days', count3: '1 day', headline: 'See you there', detail: 'Opening night, 41 Carver Street, Friday 15 January', offer: 'Free cocoa from midnight', background: '#D6EFEA', ink: '#0B2F38', accent: '#0F7F86', machine: '#7CC7BE', accent2: '#FFB59E', pop: '#FFE28A' },
};

type P = z.infer<typeof schema>;

const COUNT = [T.beats(2), T.beats(4), T.beats(6)]; // one second apart
const HIT = T.beats(8);
const K = 1.32;
const GAP = 66;
const ROW = 400 * K * 3 + GAP * 2;
const X0 = (1920 - ROW) / 2 - 10;
const Y0 = 286;
const KINDS: ClothKind[] = ['tee', 'sock', 'pants', 'towel'];

export default function OpeningCountdown(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const end = video.durationInFrames;
  const current = frame >= COUNT[2] ? p.count3 : frame >= COUNT[1] ? p.count2 : p.count1;
  const dark =parseInt(p.background.slice(1, 3), 16) < 90;
  const words = dark ? '#F7F2FF' : p.ink;

  const flash = keys(frame, [HIT - 2, HIT + 2, HIT + 26], [0, 1, 0], [ease.out, ease.outSoft]);
  const kick = [...COUNT, HIT].reduce((a, at) => a + (frame >= at ? Math.exp(-(frame - at) / 9) : 0), 0);
  // After the hit the row sinks so its lids and open doors frame the headline.
  const sink = prog(frame, HIT + 6, 46, ease.inOutSoft);
  const settle = mix(1, 1.03, prog(frame, HIT + 40, end - HIT, ease.linear));
  const outro = prog(frame, end - 28, 28, ease.inOut);
  const floorY = 962;
  const tile = 120;
  const glint = prog(frame, T.bars(3.25), 46, ease.inOut);
  const head = Math.min(236, 1640 / (Math.max(4, p.headline.length) * (p.font === 'bungee' ? 0.71 : 0.9)));
  const headCSS = { ...displayFace(p.font), fontSize: head, lineHeight: 0.96, textTransform: 'uppercase' as const, whiteSpace: 'nowrap' as const, letterSpacing: '-0.015em' };

  return (
    <AbsoluteFill style={{ background: p.ink, overflow: 'hidden', fontFamily: FONTS.outfit }}>
      <AbsoluteFill style={{ clipPath: outro > 0 ? `circle(${mix(75, 0, outro)}% at 50% 46%)` : undefined, background: p.background }}>
        <AbsoluteFill style={{ scale: String(1 + kick * 0.014), translate: `${(rand(frame) - 0.5) * kick * 9}px ${(rand(frame + 50) - 0.5) * kick * 9}px` }}>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
            <defs>
              <radialGradient id="oc-l" cx="0.5" cy="0.35" r="0.7">
                <stop offset="0" stopColor={dark ? p.machine : '#FFFFFF'} stopOpacity={dark ? 0.55 : 0.8} />
                <stop offset="1" stopColor={dark ? p.machine : '#FFFFFF'} stopOpacity="0" />
              </radialGradient>
            </defs>
            {Array.from({ length: 17 * 10 }, (_, i) => {
              const v = rand(i * 3.7 + 9);
              return <rect key={i} x={(i % 17) * tile - 60} y={Math.floor(i / 17) * tile - 60} width={tile} height={tile} fill={v > 0.88 ? shade(p.background, dark ? 0.07 : 0.5) : v < 0.08 ? shade(p.background, dark ? -0.2 : -0.05) : p.background} stroke={shade(p.background, dark ? 0.1 : -0.08)} strokeWidth={3.5} />;
            })}
            <rect x={-40} y={-40} width={W + 80} height={floorY + 40} fill="url(#oc-l)" />
            <g transform={`translate(0 ${sink * 120})`}>
              <rect x={-40} y={floorY} width={W + 80} height={300} fill={shade(p.background, dark ? -0.35 : -0.14)} />
              {Array.from({ length: 12 }, (_, i) => <polygon key={i} points={`${i * 200 - 100},${floorY} ${i * 200},${floorY} ${i * 200 - 60},1080 ${i * 200 - 160},1080`} fill={p.accent} opacity={0.35} />)}
              <rect x={-40} y={floorY - 5} width={W + 80} height={10} fill={p.ink} />
            </g>

            {/* Suds and washing thrown up behind the row by the doors */}
            {frame >= HIT && Array.from({ length: 15 }, (_, i) => {
              const m = i % 3;
              const t = (frame - HIT - rand(i) * 5) / 60;
              if (t < 0) return null;
              // Drag: fast out, hang, then sink.
              // Everything is thrown outwards, so the headline is clear once it lands.
              const dir = m === 1 ? (i % 2 ? 1 : -1) : m - 1;
              const vx = dir * ((m === 1 ? 2000 : 700) + rand(i * 3.3) * 1100), vy = -1750 - rand(i * 5.7) * 900;
              const d = (1 - Math.exp(-2.6 * t)) / 2.6;
              const x = X0 + (200 + m * (400 + GAP / K)) * K + vx * d;
              const y = Y0 + HOLE.y * K + vy * d + 250 * t * t;
              if (y > H + 120) return null;
              const kind = KINDS[i % 4];
              return (
                <g key={i} transform={`translate(${x} ${y}) rotate(${(rand(i * 9.1) - 0.5) * 420 * d * 2 + i * 50}) scale(${1.35 + rand(i * 2.2) * 0.6})`}>
                  <Cloth kind={kind} c={kind === 'sock' ? p.pop : [p.accent2, '#FFF4DE', p.accent][i % 3]} ink={p.ink} w={5} />
                </g>
              );
            })}

            {[0, 1, 2].map((m) => {
              const at = COUNT[m];
              const lit = frame >= at && frame < HIT ? 1 : 0;
              const enter = prog(frame, m * 7, 32, ease.out);
              const windup = clamp((frame - (HIT - 34)) / 34);
              const open = frame >= HIT ? prog(frame, HIT - 1, 30, ease.backOut) : 0;
              const now = clamp((frame - at) / 8);
              const txt = [p.count1, p.count2, p.count3][m];
              const size = Math.min(178, 188 / (Math.max(1, txt.length) * 0.66));
              const hop = lit ? -26 * Math.sin(Math.PI * clamp((frame - at) / 16)) : 0;
              const look: Look = { body: p.machine, ring: '#FBF9FF', panel: p.accent, glass: lit ? p.accent2 : dark ? '#0D0722' : p.ink, ink: p.ink, led: p.pop, knob: p.accent2, cloth: [p.accent2, '#FFF4DE', p.accent], sock: p.pop };
              const shakeX = windup > 0 && frame < HIT ? Math.sin(frame * 2.1 + m) * windup * 6 : 0;
              const post = frame >= HIT ? (frame - HIT) / 240 : 0;
              const digits = frame < COUNT[0] ? '--' : frame >= HIT ? p.after : /^\d$/.test(current) ? `0:0${current}` : current;
              return (
                <g key={m} transform={`translate(${X0 + m * (400 * K + GAP) + shakeX} ${Y0 + mix(900, 0, enter) + hop + sink * 424}) scale(${K})`}>
                  <Washer
                    id={`oc${m}`}
                    look={look}
                    display={digits}
                    turn={frame / 150 + m * 0.3 + windup ** 2 * 1.6 + post}
                    speed={frame < HIT ? windup * 0.55 : 0}
                    water={0}
                    open={open}
                    pieces={lit ? 0 : frame >= HIT ? 2 : 5}
                    glow={lit || frame >= HIT ? 1 : 0}
                    shadow={20}
                    inDoor={
                      lit ? (
                        <g transform={`rotate(${windup ** 2 * 300}) scale(${mix(1.7, 1, ease.out(now)) * mix(1, 0.75, windup)})`} opacity={clamp(now * 3)}>
                          <text textAnchor="middle" y={size * 0.36} style={{ ...displayFace(p.font), fontSize: size, textTransform: 'uppercase' }} fill="#FFFFFF" stroke={p.ink} strokeWidth={txt.length > 2 ? 12 : 20} paintOrder="stroke" strokeLinejoin="round">{txt}</text>
                        </g>
                      ) : undefined
                    }
                  />
                  {/* Ring that leaves the door on its beat */}
                  {frame >= at && frame < at + 34 && <circle cx={HOLE.x} cy={HOLE.y} r={164 + prog(frame, at, 34) * 90} fill="none" stroke={p.accent2} strokeWidth={mix(16, 1, prog(frame, at, 34))} opacity={1 - prog(frame, at, 34)} />}
                </g>
              );
            })}

            {/* Bubbles: a few before, a burst on the hit, a steady rise after */}
            {Array.from({ length: 58 }, (_, i) => {
              const burst = i < 34;
              const t = burst ? (frame - HIT - rand(i) * 8) / 60 : 0;
              if (burst && t < 0) return null;
              const m = i % 3;
              const r = 12 + rand(i * 7.9) ** 2 * 46;
              let x: number, y: number, o = 1;
              if (burst) {
                const a = -Math.PI / 2 + (rand(i * 2.7) - 0.5) * 2.6;
                const d = (1 - Math.exp(-2.2 * t)) * (320 + rand(i * 4.3) * 640);
                x = X0 + (200 + m * (400 + GAP / K)) * K + Math.cos(a) * d + Math.sin(frame / 24 + i) * 12;
                y = Y0 + HOLE.y * K + Math.sin(a) * d - t * 46;
                o = 1 - clamp((t - 1.5 - rand(i * 6.1)) / 0.3);
              } else {
                const v = 1.4 + rand(i * 5.1) * 1.6;
                const span = H + 160;
                y = ((rand(i * 3.1) * span - frame * v) % span + span) % span - 80;
                x = (i % 2 ? rand(i * 8.3) * 260 : W - rand(i * 8.3) * 260) + Math.sin(frame / 30 + i) * 20;
                o = prog(frame, frame < HIT ? 20 : 0, 40);
              }
              return o <= 0 ? null : <Bubble key={i} x={x} y={y} r={r * (burst ? Math.min(1, t * 7) : 0.75)} c={i % 3 ? '#FFFFFF' : p.accent2} ink={p.ink} o={o} />;
            })}
          </svg>

          {/* Before */}
          {frame < HIT && (
            <div style={{ position: 'absolute', left: 0, width: W, top: 104, textAlign: 'center', color: words, ...displayFace(p.font), fontSize: 122, lineHeight: 1, textTransform: 'uppercase', letterSpacing: '-0.01em' }}>
              <WordsIn text={p.intro} frame={frame} start={8} stagger={6} rise={60} style={{ justifyContent: 'center' }} />
            </div>
          )}

          {/* After */}
          {frame >= HIT && (
            <div style={{ position: 'absolute', inset: 0, scale: String(settle), transformOrigin: '50% 34%', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 92, color: words }}>
              {p.logo ? (
                <Img src={p.logo} style={{ height: 120, objectFit: 'contain', scale: String(prog(frame, HIT + 4, 30, ease.backOut)) }} />
              ) : (
                <div style={{ ...displayFace(p.font), fontSize: 50, lineHeight: 1, textTransform: 'uppercase', padding: '20px 34px', background: p.accent2, color: p.ink, border: `7px solid ${p.ink}`, borderRadius: 20, boxShadow: `9px 9px 0 ${p.ink}`, scale: String(prog(frame, HIT + 4, 30, ease.backOut)), rotate: `${mix(-12, -2, prog(frame, HIT + 4, 40))}deg` }}>{p.brand}</div>
              )}
              <div style={{ position: 'relative', marginTop: 34, scale: String(mix(1.5, 1, prog(frame, HIT, 26, ease.out))), opacity: clamp((frame - HIT) / 5), filter: frame < HIT + 14 ? `blur(${mix(16, 0, (frame - HIT) / 14)}px)` : undefined }}>
                <div style={{ ...headCSS, color: p.accent, WebkitTextStroke: `16px ${p.ink}`, paintOrder: 'stroke fill', textShadow: `11px 13px 0 ${p.ink}` }}>{p.headline}</div>
                {glint > 0 && glint < 1 && (
                  <div style={{ ...headCSS, position: 'absolute', inset: 0, color: '#FFFFFF', opacity: 0.8, maskImage: `linear-gradient(105deg, transparent ${glint * 130 - 26}%, black ${glint * 130 - 15}%, transparent ${glint * 130 - 4}%)`, WebkitMaskImage: `linear-gradient(105deg, transparent ${glint * 130 - 26}%, black ${glint * 130 - 15}%, transparent ${glint * 130 - 4}%)` }}>{p.headline}</div>
                )}
              </div>
              <div style={{ marginTop: 22, padding: '10px 30px 12px', borderRadius: 18, background: hexA(p.background, 0.86 * prog(frame, HIT + T.beat, 20)) }}>
                <WordsIn text={p.detail} frame={frame} start={HIT + T.beat} stagger={3} style={{ fontSize: 54, fontWeight: 500, lineHeight: 1.15, justifyContent: 'center', letterSpacing: '-0.01em' }} />
              </div>
              {p.offer && (
                <div style={{ marginTop: 16, fontFamily: FONTS.vt323, fontSize: 70, lineHeight: 1, padding: '15px 34px 18px', borderRadius: 20, background: dark ? p.accent2 : p.ink, color: dark ? p.ink : '#FFFFFF', scale: String(prog(frame, HIT + T.beats(3), 26, ease.backOut) * (1 + 0.02 * Math.sin(frame / 12))), opacity: clamp((frame - HIT - T.beats(3)) / 5) }}>{p.offer}</div>
              )}
            </div>
          )}
        </AbsoluteFill>
        <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 55%, ${hexA('#FFFFFF', flash * 0.95)} 0%, ${hexA(p.accent2, flash * 0.6)} 40%, transparent 85%)` }} />
      </AbsoluteFill>
      <FilmOverlay grain={0.06} vignette={dark ? 0.3 : 0.05} frame={frame} />
    </AbsoluteFill>
  );
}
