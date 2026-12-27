import type { CSSProperties } from 'react';
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, bezierPoint, clamp, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';
import { BODY, DepthText, Jelly, LABEL, NablaPalette, PixelHeart, Shafts, blend, titleStyle } from './sea';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Vow Quote',
  category: 'quote',
  description: 'A square film of one line from the vows. Two jellyfish drift in from opposite sides and meet over the words as the big phrase lights up. Takes an optional photo of the couple.',
  tags: ['wedding', 'quote', 'vows', 'anniversary', 'thank you', 'social'],
};

const FPS = 60;
const T = tempo(FPS, 100); // beat = 36 frames, bar = 144
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text('Label').default('From the vows'),
  lead: text('Line before').default('I would swim'),
  phrase: text('Big phrase').default('Every ocean'),
  tail: textarea('Line after').default('with you. And I hate getting my hair wet.'),
  names: text('Signed').default('Ines, to Oskar'),
  date: text('Date').default('12.06.2027'),
  photo: image('Couple photo (optional)').default(''),
  font: font('Phrase font').default('nabla'),
  background: color('Water').default('#021B26'),
  surface: color('Light from above').default('#1B7FA6'),
  ink: color('Text').default('#E6FFFA'),
  accent: color('First jellyfish').default('#2EF2C4'),
  pop: color('Second jellyfish').default('#FF7A59'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  dusk: { background: '#2B1B2E', surface: '#B0486F', ink: '#FFE9D6', accent: '#FFB48A', pop: '#FFD27F', eyebrow: 'Read at the ceremony', lead: 'You are still', phrase: 'My best idea', tail: 'and I once put crisps in a sandwich.', names: 'Tom, to Priya', date: '20.08.2027' },
  'black-tie': { font: 'bodoni', background: '#0D0D0F', surface: '#6E5A30', ink: '#F3EDE2', accent: '#E8D9B5', pop: '#C24A58', lead: 'I promise you', phrase: 'The last word', tail: 'at least every other Tuesday.', names: 'Jules, to Amara', date: '09.10.2027' },
  lilac: { background: '#231942', surface: '#7C68E8', ink: '#F7F0FF', accent: '#F9B8D4', pop: '#2EC4B6', eyebrow: 'One year on', lead: 'I would still', phrase: 'Say yes', tail: 'before you finished asking.', names: 'Hana, to Mei', date: '04.04.2028' },
};

type P = z.infer<typeof schema>;
type Pair = [number, number];

const W = 1080;
const H = 1080;
const HIT = T.bars(1); // the phrase lands
const MEET = T.bars(2); // the jellyfish touch
const END = T.bars(4);

function lines(s: string, max: number) {
  const out: string[] = [];
  for (const w of s.trim().split(/\s+/)) {
    const last = out[out.length - 1];
    if (last && last.length + 1 + w.length <= max) out[out.length - 1] = `${last} ${w}`;
    else out.push(w);
  }
  return out;
}

export default function VowQuote(p: P) {
  const frame = useCurrentFrame();
  const phase = (frame / T.bar) * Math.PI * 2; // one slow pulse per bar
  const out = prog(frame, END - 34, 34, ease.inOut);
  const flash = keys(frame, [HIT - 2, HIT + 3, HIT + 30], [0, 1, 0], [ease.out, ease.outSoft]);
  const kiss = keys(frame, [MEET - 2, MEET + 3, MEET + 40], [0, 1, 0], [ease.out, ease.outSoft]);
  const push = mix(1, 1.045, prog(frame, 0, END, ease.linear));

  // Each jellyfish has its own way in; both end shoulder to shoulder at the top.
  const spread = p.photo ? 172 : 58;
  const path = (side: -1 | 1, f: number): Pair => {
    const t = ease.inOutSoft(clamp(f / MEET));
    const from: [Pair, Pair, Pair, Pair] =
      side < 0
        ? [[-70, 880], [130, 720], [20, 90], [W / 2 - spread, 142]]
        : [[W + 80, 740], [950, 640], [1070, 60], [W / 2 + spread, 142]];
    const [x, y] = bezierPoint(t, ...from);
    const settle = prog(f, MEET, 80, ease.inOutSoft);
    return [x + Math.sin(f / 38 + side) * 9 * (1 - settle * 0.7), y + Math.sin(f / 30 + side * 2) * 10 - out * 260];
  };
  const [lx, ly] = path(-1, frame);
  const [rx, ry] = path(1, frame);
  const near = prog(frame, MEET - 70, 80, ease.inOutSoft);
  const trail = (side: -1 | 1, c: string) =>
    Array.from({ length: 26 }, (_, i) => {
      const ago = (i + 1) * 5 + rand(i * 3.1 + side) * 4;
      if (frame - ago < 0) return null;
      const [x, y] = path(side, frame - ago);
      const life = 1 - i / 26;
      const r = 2 + rand(i * 5.7) * 5 * life;
      const dx = (rand(i * 9.1 + side) - 0.5) * 70 * (1 - life * 0.6);
      return i % 3 === 0 ? (
        <rect key={i} x={x + dx} y={y + 60 + ago * 0.5} width={r * 1.8} height={r * 1.8} fill={c} opacity={life * 0.7} />
      ) : (
        <circle key={i} cx={x + dx} cy={y + 50 + ago * 0.5} r={r} fill={c} opacity={life * 0.75} />
      );
    });

  const big = lines(p.phrase, p.phrase.length > 12 ? 9 : 7);
  const longest = Math.max(...big.map((l) => l.length));
  const size = Math.min(900 / (longest * (p.font === 'nabla' ? 0.62 : 0.72)), 384 / big.length, 236);
  const leadSize = Math.min(58, 900 / (p.lead.length * 0.86));
  const tail = lines(p.tail, 21);
  const tailSize = Math.min(46, 900 / (Math.max(...tail.map((l) => l.length)) * 0.86), 140 / tail.length);
  const face = blend(p.accent, p.pop, prog(frame, MEET, 40, ease.inOutSoft));
  const centre: CSSProperties = { display: 'flex', flexDirection: 'column', alignItems: 'center' };

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink }}>
      <NablaPalette />
      <Backdrop
        base={p.background}
        frame={frame}
        grid={false}
        grain={0}
        vignette={0}
        lift={hexA(p.surface, 0.14)}
        glows={[
          { x: lx, y: ly, size: 760, color: hexA(p.accent, 0.42), opacity: 0.7 + 0.25 * Math.sin(phase) },
          { x: rx, y: ry, size: 700, color: hexA(p.pop, 0.36), opacity: 0.7 + 0.25 * Math.sin(phase + 1) },
          { x: W / 2, y: 560, size: 1200, color: hexA(p.surface, 0.5), opacity: prog(frame, HIT, 60) * 0.7 },
        ]}
      />
      <AbsoluteFill style={{ scale: String(push), opacity: 1 - out }}>
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <Shafts w={W} h={H} color={p.surface} phase={frame / 90} opacity={0.55 * prog(frame, 0, 50)} id="vq" />
        </svg>
        <Dust frame={frame} width={W} height={H} count={54} color={p.accent} seed={8} opacity={0.42} speed={1.5} maxSize={5} />

        {/* Rings leave the phrase when it lands, and the pair when they touch. */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          {[HIT, HIT + 8].map((at, i) => {
            const t = prog(frame, at, 64);
            return frame >= at && <circle key={at} cx={W / 2} cy={510} r={330 + t * 480} fill="none" stroke={i ? p.ink : p.accent} strokeWidth={mix(7, 0.5, t)} opacity={(1 - t) * 0.5} />;
          })}
          {[MEET, MEET + T.beat].map((at) => {
            const t = prog(frame, at, 60);
            return frame >= at && <circle key={at} cx={W / 2} cy={186} r={(p.photo ? 250 : 165) + t * 300} fill="none" stroke={p.pop} strokeWidth={mix(6, 0.5, t)} opacity={(1 - t) * 0.55} />;
          })}
        </svg>
        <Streaks frame={frame} start={HIT} dur={42} direction="out" count={90} width={W} height={H} cy={510} seed={4} intensity={0.7} color={p.accent} highlight={p.ink} />

        {/* Photo in a porthole between them. */}
        {p.photo && (
          <div style={{ position: 'absolute', left: W / 2 - 112, top: 56, width: 224, height: 224, borderRadius: '50%', border: `10px solid ${p.ink}`, boxShadow: `0 0 0 6px ${blend(p.surface, p.background, 0.4)}, 0 0 60px ${hexA(p.accent, 0.5)}`, overflow: 'hidden', scale: String(prog(frame, T.beats(3), 32, ease.backOut)) }}>
            <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        )}

        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          {trail(-1, p.accent)}
          {trail(1, p.pop)}
          <Jelly x={lx} y={ly} s={1.02} phase={phase * 2} rot={mix(26, p.photo ? 6 : 15, near)} color={p.accent} ink={p.ink} id="vq-l" />
          <Jelly x={rx} y={ry} s={0.94} phase={phase * 2 + 0.6} rot={mix(-24, p.photo ? -6 : -15, near)} color={p.pop} ink={p.ink} id="vq-r" />
        </svg>

        {/* Pixel hearts float off when they meet. */}
        {Array.from({ length: 9 }, (_, i) => {
          const at = MEET + (i % 5) * 7 + Math.floor(i / 5) * T.beats(4);
          const t = prog(frame, at, 100, ease.outSoft);
          if (frame < at || t >= 1) return null;
          const a = -Math.PI / 2 + (rand(i * 4.3) - 0.5) * 2.7;
          const d = 90 + t * (110 + rand(i) * 150);
          return (
            <div key={i} style={{ position: 'absolute', left: W / 2 + Math.cos(a) * d * 1.5 - 20, top: 170 + Math.sin(a) * d * 0.62, opacity: clamp((1 - t) * 3), scale: String(prog(frame, at, 16, ease.backOut)) }}>
              <PixelHeart size={26 + rand(i * 7) * 26} color={i % 3 ? p.pop : p.accent} shine={p.ink} />
            </div>
          );
        })}

        {/* Label while the pair are still on their way. */}
        <div style={{ position: 'absolute', left: 0, width: W, top: 128, textAlign: 'center', fontFamily: LABEL, fontSize: Math.min(36, 820 / p.eyebrow.length), color: p.accent, textTransform: 'uppercase', opacity: prog(frame, 14, 20) * (1 - prog(frame, HIT - 18, 18, ease.in)), translate: `0 ${mix(18, 0, prog(frame, 14, 26))}px` }}>{p.eyebrow}</div>

        {/* Words */}
        <div style={{ position: 'absolute', left: 0, width: W, top: 344, height: 596, ...centre, justifyContent: 'center' }}>
          <div style={{ display: 'flex', gap: leadSize * 0.7, fontFamily: BODY, fontSize: leadSize, lineHeight: 1, textTransform: 'uppercase', whiteSpace: 'nowrap', marginBottom: 26 }}>
            {p.lead.split(' ').map((w, i) => {
              const t = prog(frame, T.beats(1.5) + i * T.beat * 0.5, 26);
              return (
                <span key={i} style={{ opacity: clamp(t * 1.5), translate: `0 ${(1 - t) * 34}px`, filter: t < 1 ? `blur(${(1 - t) * 8}px)` : undefined }}>
                  {w}
                </span>
              );
            })}
          </div>
          <div style={{ ...centre, position: 'relative' }}>
            {big.map((l, i) => {
              const at = HIT + i * 6;
              const t = prog(frame, at, 24, ease.backOut);
              return (
                <div key={i} style={{ position: 'relative', scale: String(mix(1.5, 1, t) * (1 + kiss * 0.03)), opacity: clamp(prog(frame, at, 8)), marginTop: i ? -size * 0.03 : 0 }}>
                  <DepthText font={p.font} size={size} face={face} top={p.ink} side={blend(p.surface, p.accent, 0.12)} edge={p.background}>
                    {l}
                  </DepthText>
                  {[MEET + 6, T.bars(3) + 6].map((g) => (
                    <Glint key={g} frame={frame} start={g + i * 8} dur={44} style={{ position: 'absolute', left: 0, top: 0, ...titleStyle(p.font, size) }}>
                      {l}
                    </Glint>
                  ))}
                </div>
              );
            })}
          </div>
          <div style={{ ...centre, marginTop: 28, fontFamily: BODY, fontSize: tailSize, lineHeight: 1.28, textTransform: 'uppercase' }}>
            {tail.map((l, r) => {
              const before = tail.slice(0, r).join(' ').split(' ').filter(Boolean).length;
              return (
                <div key={r} style={{ display: 'flex', gap: tailSize * 0.68, whiteSpace: 'nowrap' }}>
                  {l.split(' ').map((w, i) => {
                    const t = prog(frame, HIT + T.beats(1.5) + (before + i) * 9, 24);
                    return (
                      <span key={i} style={{ opacity: clamp(t * 1.5), translate: `0 ${(1 - t) * 26}px`, filter: t < 1 ? `blur(${(1 - t) * 7}px)` : undefined }}>
                        {w}
                      </span>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        {/* Signature */}
        <div style={{ position: 'absolute', left: 0, width: W, top: 966, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, fontFamily: LABEL, fontSize: Math.min(30, 800 / (p.names.length + p.date.length + 2)), whiteSpace: 'nowrap' }}>
          {[p.names, '', p.date].map((s, i) => {
            const t = prog(frame, MEET + T.beat + i * 7, 26, ease.backOut);
            const st: CSSProperties = { opacity: clamp(prog(frame, MEET + T.beat + i * 7, 12)), translate: `0 ${(1 - t) * 30}px`, color: i === 2 ? p.accent : p.ink };
            return i === 1 ? <PixelHeart key={i} size={38} color={p.pop} shine={p.ink} style={{ ...st, scale: String(1 + 0.12 * Math.max(0, Math.sin((frame / T.beat) * Math.PI * 2))) }} /> : s ? <span key={i} style={st}>{s}</span> : null;
          })}
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 47%, ${hexA(p.ink, flash * 0.85)} 0%, ${hexA(p.accent, flash * 0.5)} 26%, transparent 62%)`, mixBlendMode: 'screen' }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 17%, ${hexA(p.ink, kiss * 0.7)} 0%, ${hexA(p.pop, kiss * 0.45)} 18%, transparent 44%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.06} vignette={0.45} frame={frame} />
    </AbsoluteFill>
  );
}
