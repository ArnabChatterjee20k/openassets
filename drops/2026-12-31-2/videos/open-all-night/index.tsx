import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, shade, tempo } from '@/kit';
import { Bubble, HOLE, Washer, type Look } from './washer';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Open All Night',
  category: 'announcement',
  description: 'Announcement story for new opening hours: the old closing time goes round in a washer until it is gone, the camera dives through the door, and the new hours light up word by word in neon.',
  tags: ['announcement', 'opening hours', 'launderette', 'neon', 'story', 'vertical', 'local business'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.beats(18) };

export const schema = z.object({
  before: text('Before: line').default('We used to close at'),
  old: text('Before: in the drum').default('9PM'),
  turn: text('The turn').default('Not any more.'),
  clockFrom: text('Machine clock, start').default('21:00'),
  clockTo: text('Machine clock, end').default('00:00'),
  word1: text('Sign, word 1').default('Open'),
  word2: text('Sign, word 2').default('all'),
  word3: text('Sign, word 3').default('night'),
  headline: text('Detail').default('Late Load now runs 24 hours at 41 Carver Street.'),
  fact1: text('Fact 1').default('From Fri 15 Jan'),
  fact2: text('Fact 2').default('Wash £4.50'),
  fact3: text('Fact 3').default('18 washers'),
  photo: image('Shop photo (optional)').default(''),
  font: font('Sign lettering').default('bungee'),
  background: color('Tiles').default('#E9E3F5'),
  night: color('Night').default('#1B1238'),
  ink: color('Ink').default('#231942'),
  turnColor: color('The turn, colour').default('#5E4AE3'),
  machine: color('Machine').default('#B9A9F0'),
  accent: color('Panel and neon 1').default('#7C66FF'),
  accent2: color('Neon 2').default('#FF8FB8'),
  pop: color('Neon 3 and display').default('#3FE0CF'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'late-kitchen': { clockFrom: '22:00', clockTo: '03:00', turnColor: '#C4122F',before: 'The kitchen shut at', old: '10', turn: 'You were hungry.', word1: 'Hot', word2: 'till', word3: 'three', headline: 'Marlow Diner now serves the full menu until 3am, Thursday to Saturday.', fact1: 'From Thu 21 Jan', fact2: 'No booking', fact3: 'Bar till 4', background: '#F9DDD2', night: '#2A0710', ink: '#3A0B16', machine: '#F08A7A', accent: '#FF4D6A', accent2: '#FFC23D', pop: '#FFE8D6' },
  'sunday-hours': { clockFrom: '10:00', clockTo: '16:00', turnColor: '#3F7A1C',before: 'On Sundays we were', old: 'SHUT', turn: 'Sorry about that.', word1: 'Now', word2: 'open', word3: 'Sundays', headline: 'Fernway Cycles is open every Sunday from ten until four.', fact1: 'From 17 Jan', fact2: 'Free safety check', fact3: '10 to 4', background: '#E6EDD6', night: '#10231A', ink: '#1E2A1A', machine: '#A9C97E', accent: '#9BE564', accent2: '#FFB84D', pop: '#F4FFE0', font: 'rubikmono' },
  teal: { turnColor: '#0F7F86', background: '#D6EFEA', night: '#032430', ink: '#0B2F38', machine: '#7CC7BE', accent: '#2EF2C4', accent2: '#FF9A7A', pop: '#FFE9A8' },
};

type P = z.infer<typeof schema>;

/** 'HH:MM' to minutes; anything unreadable counts as midnight. */
const minutes = (s: string) => {
  const [h, m] = s.split(':').map((v) => parseInt(v, 10) || 0);
  return (h ?? 0) * 60 + (m ?? 0);
};

const DIVE =T.bars(1.5); // camera starts to fall into the drum
const HIT = T.bars(2);
const DETAIL = T.bars(3);
const K = 2.42; // washer scale
const WX = (1080 - 400 * K) / 2 - 8;
const WY = 520;

/** On, off, on: a tube catching. 0..1 brightness after `at`. */
const strike = (frame: number, at: number) => (frame < at ? 0 : keys(frame, [at, at + 2, at + 5, at + 8, at + 11, at + 16], [0, 1, 0.15, 0.9, 0.35, 1], ease.linear));

export default function OpenAllNight(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const end = video.durationInFrames;
  const look: Look = { body: p.machine, ring: '#FBF9FF', panel: p.accent, glass: p.night, ink: p.ink, led: p.pop, knob: p.accent2, cloth: [p.accent2, '#FFF4DE', p.accent], sock: p.pop };

  // The drum: a lazy rock, then an accelerating spin from bar 2.
  const wind = clamp((frame - T.bars(1)) / (HIT - T.bars(1)));
  const turn = frame / 260 + wind ** 3 * 6;
  const speed = clamp((wind - 0.35) * 1.9);
  const water = keys(frame, [40, 130, 190], [0, 0.42, 0], ease.inOut);
  const dive = prog(frame, DIVE, HIT - DIVE, ease.in);
  const zoom = mix(mix(1.03, 1.09, prog(frame, 0, DIVE, ease.linear)), 7.2, dive);
  const enter = prog(frame, 0, 34, ease.out);
  const rattle = speed * (1 - dive) * 6;
  const hx = WX + HOLE.x * K, hy = WY + HOLE.y * K;
  // The panel clock runs from the old hour to the new one, past midnight if it must.
  const from = minutes(p.clockFrom), to = minutes(p.clockTo);
  const mins = Math.round(mix(from, to <= from ? to + 1440 : to,ease.inOut(clamp((frame - T.beats(3)) / (DIVE - T.beats(3)))))) % 1440;
  const clock = `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
  const wide = p.font === 'bungee' ? 0.73 : 0.94;
  const oldSize = Math.min(92, 218 / (Math.max(1, p.old.length) * wide));
  const oldGone = clamp((wind - 0.62) * 4);

  // Night: the sign.
  const hasPhoto = !!p.photo;
  const lifted = prog(frame, DETAIL - 10, 44, ease.inOutSoft);
  const signs = [p.word1, p.word2, p.word3];
  const cols = [p.accent2, p.pop, p.accent];
  const sizes = signs.map((s) => Math.min(380, 850 / (Math.max(1, s.length) * wide)));
  const lead = 0.83;
  const total = sizes.reduce((a, b) => a + b * lead, 0);
  const flash = keys(frame, [HIT - 3, HIT + 1, HIT + 28], [0, 1, 0], [ease.out, ease.outSoft]);
  const shock = prog(frame, HIT, 54);
  const hum = 1 - 0.07 * Math.max(0, Math.sin(frame / 7)) - (frame > HIT + 150 && frame % 97 < 4 ? 0.35 : 0);
  const outro = prog(frame, end - 26, 26, ease.inOut);
  const signScale = mix(1, 0.95, lifted) * mix(1, 1.025, prog(frame, HIT, end - HIT, ease.linear));
  const signTop = mix((H - total) / 2 - 40, (hasPhoto ? 230 : 300) + Math.max(0, 750 - total) * 0.5, lifted);
  const tile = 120;

  return (
    <AbsoluteFill style={{ background: p.background, overflow: 'hidden', fontFamily: FONTS.outfit }}>
      <AbsoluteFill style={{ clipPath: outro > 0 ? `circle(${mix(112, 0, outro)}% at 50% 42%)` : undefined, background: p.background }}>
        {frame < HIT && (
          <AbsoluteFill style={{ transformOrigin: `${hx}px ${hy}px`, scale: String(zoom) }}>
            <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
              {Array.from({ length: 9 * 16 }, (_, i) => {
                const v = rand(i * 3.7 + 4);
                return <rect key={i} x={(i % 9) * tile} y={Math.floor(i / 9) * tile} width={tile} height={tile} fill={v > 0.88 ? shade(p.background, 0.5) : v < 0.08 ? shade(p.background, -0.05) : p.background} stroke={shade(p.background, -0.08)} strokeWidth={4} />;
              })}
              <rect y={1730} width={W} height={190} fill={shade(p.background, -0.14)} />
              {Array.from({ length: 8 }, (_, i) => <polygon key={i} points={`${i * 240 - 200},1730 ${i * 240 - 80},1730 ${i * 240 - 180},1920 ${i * 240 - 300},1920`} fill={p.accent} opacity={0.35} />)}
              <rect y={1722} width={W} height={12} fill={p.ink} />
              <g transform={`translate(${WX + Math.sin(frame * 1.9) * rattle} ${WY + mix(1500, 0, enter) + Math.cos(frame * 2.3) * rattle}) scale(${K})`}>
                <Washer
                  id="oan"
                  look={look}
                  display={clock}
                  turn={turn}
                  speed={speed}
                  water={water}
                  pieces={4}
                  glow={1}
                  inDrum={
                    <g transform={`translate(${HOLE.x} ${HOLE.y}) rotate(${Math.sin(frame / 22) * 7 * (1 - wind) + wind ** 3 * 6 * 360}) scale(${mix(1, 0.5, oldGone)})`} opacity={1 - oldGone}>
                      <text textAnchor="middle" y={oldSize * 0.36} style={{ ...displayFace(p.font), fontSize: oldSize }} fill="#FFFFFF" stroke={p.ink} strokeWidth={16} paintOrder="stroke" strokeLinejoin="round">{p.old.toUpperCase()}</text>
                    </g>
                  }
                />
              </g>
              {/* Suds escaping while it works */}
              {Array.from({ length: 16 }, (_, i) => {
                const at = 44 + i * 9;
                const u = clamp((frame - at) / 110);
                if (u <= 0 || u >= 1) return null;
                return <Bubble key={i} x={mix(180, 900, rand(i * 4.1)) + Math.sin(frame / 14 + i) * 18} y={mix(545, 408 + rand(i * 2.2) * 60, ease.outSoft(u))} r={(12 + rand(i * 7.3) * 26) * Math.min(1, u * 6)} c={i % 3 ? '#FFFFFF' : p.accent2} ink={p.ink} o={1 - clamp((u - 0.85) / 0.15)} />;
              })}
            </svg>
            <div style={{ position: 'absolute', left: 80, right: 80, top: 150, color: p.ink, ...displayFace(p.font), textTransform: 'uppercase', textAlign: 'center', fontSize: 98, lineHeight: 1, letterSpacing: '-0.01em' }}>
              <div style={{ opacity: 1 - prog(frame, T.beats(4) - 8, 10, ease.in), translate: `0 ${-60 * prog(frame, T.beats(4) - 8, 10, ease.in)}px` }}>
                <WordsIn text={p.before} frame={frame} start={12} stagger={5} rise={50} style={{ justifyContent: 'center' }} />
              </div>
              <div style={{ position: 'absolute', inset: 0, color: p.turnColor }}>
                <WordsIn text={p.turn} frame={frame} start={T.beats(4)} stagger={5} dur={20} rise={60} style={{ justifyContent: 'center', opacity: frame < T.beats(4) ? 0 : 1 }} />
              </div>
            </div>
          </AbsoluteFill>
        )}

        {frame >= HIT && (
          <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${mix(46, 34, lifted)}%, ${shade(p.night, 0.17)} 0%, ${p.night} 58%, ${shade(p.night, -0.45)} 100%)` }}>
            {/* We are inside the drum: its perforations keep turning */}
            <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
              <g transform={`translate(${W / 2} ${mix(H * 0.46, H * 0.36, lifted)}) rotate(${frame * 0.16 + (1 - prog(frame, HIT, 90)) * -160})`}>
                {[620, 760, 900, 1040, 1180].flatMap((r, j) => Array.from({ length: 26 + j * 6 }, (_, i) => {
                  const a = (i / (26 + j * 6)) * Math.PI * 2;
                  return <circle key={`${j}-${i}`} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={13} fill={shade(p.night, mix(0.2, 0.09, lifted))} />;
                }))}
              </g>
              {shock < 1 && <circle cx={W / 2} cy={H * 0.46} r={380 + shock * 1100} fill="none" stroke={p.accent2} strokeWidth={mix(26, 1, shock)} opacity={(1 - shock) * 0.8} />}
              {Array.from({ length: 20 }, (_, i) => {
                const v = 1.1 + rand(i * 2.9) * 1.9;
                const y = ((rand(i * 5.3) * (H + 200) - (frame - HIT) * v) % (H + 200) + H + 200) % (H + 200) - 100;
                // They keep to the two edges, clear of the sign and the copy.
                const side = rand(i * 8.1) * 46 - 16;
                const x = (i % 2 ? side : W - side) + Math.sin(frame / 32 + i) * 12;
                const r = 12 + rand(i * 3.9) ** 2 * 28;
                return (
                  <g key={i} opacity={0.6}>
                    <circle cx={x} cy={y} r={r} fill={hexA(cols[i % 3], 0.1)} stroke={cols[i % 3]} strokeWidth={3} />
                    <path d={`M${x - r * 0.55},${y - r * 0.1} A${r * 0.56},${r * 0.56} 0 0 1 ${x - r * 0.1},${y - r * 0.55}`} fill="none" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
                  </g>
                );
              })}
            </svg>

            <div style={{ position: 'absolute', left: 0, width: W, top: signTop, height: total, scale: String(signScale), transformOrigin: '50% 0%' }}>
              {/* Tube frame draws round the words */}
              <svg width={W} height={total + 200} viewBox={`0 -100 ${W} ${total + 200}`} style={{ position: 'absolute', left: 0, top: -100, overflow: 'visible', filter: `drop-shadow(0 0 22px ${hexA(p.accent2, 0.75)})` }}>
                <rect x={62} y={-58} width={W - 124} height={total + 104} rx={64} fill="none" stroke={p.accent2} strokeWidth={11} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(frame, HIT + 4, 74, ease.inOut)} strokeLinecap="round" opacity={hum} />
              </svg>
              {signs.map((s, i) => {
                const on = strike(frame, HIT + i * T.beat) * hum;
                const top = sizes.slice(0, i).reduce((a, b) => a + b * lead, 0);
                const c = cols[i];
                return (
                  <div key={i} style={{ position: 'absolute', left: 0, width: W, top, textAlign: 'center', ...displayFace(p.font), fontSize: sizes[i], lineHeight: lead, textTransform: 'uppercase', whiteSpace: 'nowrap', scale: String(mix(1.09, 1, prog(frame, HIT + i * T.beat, 26))) }}>
                    {/* unlit tube */}
                    <div style={{ position: 'absolute', inset: 0, color: shade(p.night, 0.07), WebkitTextStroke: `5px ${shade(p.night, 0.26)}` }}>{s}</div>
                    <div style={{ position: 'relative', opacity: on, color: shade(c, 0.5), WebkitTextStroke: `4px ${c}`, textShadow: `0 0 26px ${hexA(c, 0.85)}, 0 0 90px ${hexA(c, 0.5)}` }}>{s}</div>
                  </div>
                );
              })}
            </div>

            {/* Details */}
            <div style={{ position: 'absolute', left: 84, right: 84, top: hasPhoto ? 1170 : 1220, display: 'flex', gap: 48, alignItems: 'center' }}>
              {hasPhoto && (
                <div style={{ flex: 'none', width: 380, height: 380, borderRadius: '50%', border: '30px solid #FBF9FF', boxShadow: `0 0 0 8px ${p.ink}, 0 0 60px ${hexA(p.accent2, 0.5)}`, overflow: 'hidden', scale: String(prog(frame, DETAIL, 34, ease.backOut)), rotate: `${mix(-90, 0, prog(frame, DETAIL, 44))}deg` }}>
                  <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              )}
              <WordsIn text={p.headline} frame={frame} start={DETAIL} stagger={3} rise={36} style={{ color: '#FBF7FF', fontWeight: 500, fontSize: hasPhoto ? 58 : p.headline.length > 60 ? 68 : 72, lineHeight: 1.14, letterSpacing: '-0.015em' }} />
            </div>
            <div style={{ position: 'absolute', left: 84, right: 84, top: hasPhoto ? 1620 : 1510, display: 'flex', flexWrap: 'wrap', gap: 22 }}>
              {[p.fact1, p.fact2, p.fact3].filter(Boolean).map((s, i) => {
                const at = DETAIL + T.beats(1 + i);
                return (
                  <div key={i} style={{ fontFamily: FONTS.vt323, fontSize: 66, lineHeight: 1, padding: '14px 28px 16px', borderRadius: 18, background: shade(p.night, -0.45), border: `5px solid ${cols[(i + 1) % 3]}`, color: shade(cols[(i + 1) % 3], 0.35), scale: String(prog(frame, at, 24, ease.backOut)), opacity: clamp((frame - at) / 5) }}>
                    {s}
                  </div>
                );
              })}
            </div>
          </AbsoluteFill>
        )}
        <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 46%, ${hexA('#FFFFFF', flash)} 0%, ${hexA(p.accent2, flash * 0.7)} 30%, transparent 75%)` }} />
      </AbsoluteFill>
      <FilmOverlay grain={0.07} vignette={frame < HIT ? 0.06 : 0.3 * (1 - outro)} frame={frame} />
    </AbsoluteFill>
  );
}
