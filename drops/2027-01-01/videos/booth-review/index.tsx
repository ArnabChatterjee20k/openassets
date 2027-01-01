import { useMemo } from 'react';
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, select, text, textarea } from '@/lib/params';
import { FONTS, type FontKey } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { clamp, displayFace, ease, hexA, keys, mix, prog, shade, tempo } from '@/kit';
import { Friend, StampArt, WHO, ditherPath, type Inks, type Look } from './art';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Booth Review',
  category: 'quote',
  description: 'Square customer-quote post: the reviewer’s photo sticker slaps on with a flash, the quote types itself out, a glow pen rings the words that matter and the stars stamp in.',
  tags: ['quote', 'testimonial', 'review', 'square', 'social proof', 'typewriter', 'stars'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  quote: textarea('Quote').default('We went in for one sheet. We came out an hour later with nine.'),
  highlight: text('Words to ring (as in the quote)').default('with nine.'),
  name: text('Who said it').default('Jo Adeyemi'),
  detail: text('About them').default('here for a birthday, stayed for the glitter pens'),
  header: text('Page header').default('Visitor book'),
  brand: text('Your link').default('blinked.example'),
  stars: num(0, 5, 1, 'Stars').default(5),
  photo: image('Reviewer photo (optional)').default(''),
  face: select(WHO, 'Drawn face, if no photo').default('jo'),
  font: font('Quote font').default('vt323'),
  background: color('Background').default('#FFC7DF'),
  paper: color('Page').default('#FFFAFC'),
  textColor: color('Text').default('#3A1F4A'),
  accent: color('Accent').default('#FF6FAE'),
  accent2: color('Second accent').default('#8A7BFF'),
  pop: color('Pop').default('#4FD1C5'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'blink-club': {
    quote: 'I blinked in all four. They printed it anyway and I love it.', highlight: 'I love it.', name: 'Sam Whitlock', detail: 'eyes shut since 1998', face: 'sam',
    background: '#CFC8FF', accent: '#8A7BFF', accent2: '#FF6FAE', textColor: '#2A1A55',
  },
  'late-night': {
    quote: 'Four of us, one stool, zero dignity. Best £8 of the night.', highlight: 'Best £8', name: 'Mina Sato', detail: 'Friday, 11:40 pm', face: 'mina',
    background: '#2B1248', paper: '#190A2B', textColor: '#FFEFFA', accent: '#FF5CA8', accent2: '#9B7BFF', pop: '#5CF2DE',
  },
  'hair-salon': {
    quote: 'I asked for pink. She asked how pink. That is a good sign.', highlight: 'how pink.', name: 'Ade Martins', detail: 'colour and cut, every eight weeks', header: 'From the chair', brand: 'tuft.example', face: 'ade', font: 'bricolage',
    background: '#FFDCA8', paper: '#FFFBF2', textColor: '#4A2412', accent: '#FF7A5C', accent2: '#2F9E8F', pop: '#FFC93C',
  },
};

type P = z.infer<typeof schema>;

const ADVANCE: Partial<Record<FontKey, number>> = { vt323: 0.405, pressstart: 1, silkscreen: 0.8, mono: 0.6, spacemono: 0.61, majormono: 0.62, anton: 0.48, bebas: 0.42, shoulders: 0.45, unbounded: 0.78, dela: 0.85, rubikmono: 0.86, bungee: 0.74, climate: 1, nabla: 0.7, archivo: 0.68 };
const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
};

// ---- timing: slap on beat 1, flash on beat 3, type over bars 2-3, mark in bar 4
const SLAP = 6;
const SNAP = T.beats(2);
const MOVE = T.beats(3);
const TYPE = T.bars(1);
const TYPE_END = T.bars(3) - T.beat;
const MARK = T.bars(3);
const FEED = T.bars(5) - 34;

const S = 1080;
const PAGE = { x: 60, y: 132, w: 960, h: 888 };
const QUOTE = { x: 70, y: 228, w: 830, h: 450 };
const CELL = 20;

/** A hand-drawn ring in a w x h box. Scaled in the numbers, not by the SVG, so the stroke can draw on evenly. */
const RING = [[58, 8], [14, 12], [-2, 34], [3, 56], [8, 84], [60, 97], [112, 94], [168, 91], [202, 72], [197, 44], [192, 14], [130, 2], [74, 5], [30, 8], [6, 22], [5, 44], [4, 70], [40, 88], [84, 92]];
const penRing = (w: number, h: number) => RING.map(([x, y], i) => `${i === 0 ? 'M' : i % 3 === 1 ? 'C' : ' '}${((x / 200) * w).toFixed(1)} ${((y / 100) * h).toFixed(1)}`).join('');

/** Greedy word wrap, so each line can be typed and the highlight kept on one row. */
function wrap(words: { w: string; hot: boolean }[], max: number) {
  const lines: { w: string; hot: boolean }[][] = [[]];
  let n = 0;
  for (const word of words) {
    if (n && n + 1 + word.w.length > max) {
      lines.push([]);
      n = 0;
    }
    lines[lines.length - 1].push(word);
    n += word.w.length + (n ? 1 : 0);
  }
  return lines;
}

export default function BoothReview(p: P) {
  const frame = useCurrentFrame();
  const dark = isDark(p.paper);
  const c: Inks = { ink: dark ? '#3A1F4A' : p.textColor, accent: p.accent, accent2: p.accent2, pop: p.pop };
  const shadow = dark ? '#05000F' : p.textColor;

  // Gingham that drifts one tile per loop, over a dithered falloff.
  const drift = (frame / video.durationInFrames) * 160;
  const falloff = useMemo(() => ditherPath(S / CELL, S / CELL, (u, v) => (u * 0.45 + v) * 0.85 - 0.5), []);

  // ---- the quote, set to fill its box
  const at = p.highlight ? p.quote.indexOf(p.highlight) : -1;
  const parts: [string, boolean][] = at < 0 ? [[p.quote, false]] : [[p.quote.slice(0, at), false], [p.highlight, true], [p.quote.slice(at + p.highlight.length), false]];
  const words = parts.flatMap(([s, hot]): { w: string; hot: boolean }[] => (hot ? [{ w: s, hot }] : s.split(/\s+/).filter(Boolean).map((w) => ({ w, hot }))));
  const adv = ADVANCE[p.font] ?? 0.54;
  const LH = p.font === 'vt323' ? 0.84 : 1.12;
  let size = 156;
  let lines = wrap(words, Math.floor(QUOTE.w / (size * adv)));
  const fits = () => lines.length * size * LH <= QUOTE.h && lines.every((l) => l.map((w) => w.w).join(' ').length * size * adv <= QUOTE.w);
  while (!fits() && size > 48) {
    size -= 4;
    lines = wrap(words, Math.floor(QUOTE.w / (size * adv)));
  }
  const total = lines.reduce((n, l) => n + l.map((w) => w.w).join(' ').length, 0);
  const typed = Math.floor(clamp((frame - TYPE) / (TYPE_END - TYPE)) * total);

  // ---- the sticker: slaps on large in the middle, then moves to the page's corner
  const slap = prog(frame, SLAP, 20, ease.out);
  const go = prog(frame, MOVE, 32, ease.inOut);
  const big = 660;
  const small = 300;
  const d = mix(big, small, go);
  const cx = mix(S / 2, 214, go);
  const cy = mix(S / 2 - 30, 196, go) + Math.sin(frame / 30) * 5;
  const flash = keys(frame, [SNAP - 1, SNAP + 2, SNAP + 26], [0, 1, 0], [ease.out, ease.outSoft]);
  const thud = keys(frame, [SLAP + 12, SLAP + 17, SLAP + 34], [0, 1, 0], ease.outSoft);

  // Eyes: shut in the slap, wide for the flash, then the odd blink and a wink at the stars.
  const look: Look = frame < SNAP - 14 ? 'shut' : frame < SNAP + 30 ? 'open' : frame > MARK + T.beat ? 'wink' : frame % 84 < 7 ? 'shut' : 'open';
  const pageIn = prog(frame, MOVE - 4, 34, ease.out);
  const feed = prog(frame, FEED, 34, ease.in);
  const ring = prog(frame, MARK, 34, ease.inOutSoft);

  let seen = 0;
  return (
    <AbsoluteFill style={{ background: p.background, color: p.textColor, fontFamily: FONTS.mono, overflow: 'hidden' }}>
      <svg width={S} height={S} style={{ position: 'absolute', inset: 0 }} shapeRendering="crispEdges">
        <defs>
          <pattern id="br-g" width={160} height={160} patternUnits="userSpaceOnUse" patternTransform={`translate(${drift} ${drift})`}>
            <path d="M0 0H80V160H0Z" fill={dark ? shade(p.background, 0.1) : '#FFFDFE'} opacity={0.38} />
            <path d="M0 0H160V80H0Z" fill={dark ? shade(p.background, 0.1) : '#FFFDFE'} opacity={0.38} />
          </pattern>
        </defs>
        <rect width={S} height={S} fill="url(#br-g)" />
        <path d={falloff} transform={`scale(${CELL})`} fill={p.accent} opacity={dark ? 0.35 : 0.55} />
      </svg>

      {/* Everything on the page feeds up and out together, like paper leaving the printer */}
      <div style={{ position: 'absolute', inset: 0, translate: `0 ${-feed * 1260}px` }}>
        {/* Page */}
        <div style={{ position: 'absolute', left: PAGE.x, top: PAGE.y, width: PAGE.w, height: PAGE.h, translate: `0 ${mix(1100, 0, pageIn)}px`, rotate: `${mix(5, -1, pageIn)}deg` }}>
          <div style={{ position: 'absolute', inset: 0, background: p.accent2, translate: '18px 20px' }} />
          <div style={{ position: 'absolute', inset: 0, background: p.paper, boxShadow: `0 30px 70px ${hexA(shadow, 0.22)}` }} />
          {/* Sprocket holes down the right-hand edge */}
          {Array.from({ length: 15 }, (_, i) => (
            <div key={i} style={{ position: 'absolute', right: 20, top: 30 + i * 58, width: 20, height: 20, background: p.background }} />
          ))}

          {/* Header and stars */}
          <div style={{ position: 'absolute', left: 340, top: 44, fontFamily: FONTS.silkscreen, fontSize: 32, lineHeight: 1 }}>{p.header}</div>
          <svg width={560} height={100} style={{ position: 'absolute', left: 340, top: 92, overflow: 'visible' }}>
            {Array.from({ length: p.stars }, (_, i) => {
              const t = prog(frame, MARK + T.beat + (i * T.beat) / 2, 15, ease.backOut);
              const idle = prog(frame, TYPE + i * 5, 14);
              const hop = keys(frame, [T.bars(4) + T.beat + i * 5, T.bars(4) + T.beat + i * 5 + 8, T.bars(4) + T.beat + i * 5 + 24], [0, -16, 0], ease.outSoft);
              return (
                <g key={i} transform={`translate(${40 + i * 98} 50)`}>
                  {/* Empty slot until the stamp lands */}
                  <g opacity={t >= 1 ? 0 : idle * 0.16}>
                    <StampArt kind="star" size={72} fill={p.textColor} edge={p.paper} />
                  </g>
                  {t > 0 && (
                    <g transform={`translate(0 ${hop}) rotate(${(1 - t) * 60}) scale(${mix(2.4, 1, t)})`} opacity={clamp(t * 2)}>
                      <StampArt kind="star" size={82} fill={p.accent} edge={p.paper} />
                    </g>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Quote */}
          <div style={{ position: 'absolute', left: QUOTE.x, top: QUOTE.y, width: QUOTE.w, height: QUOTE.h, display: 'flex', flexDirection: 'column', justifyContent: 'center', ...displayFace(p.font), fontSize: size, lineHeight: LH }}>
            {lines.map((l, i) => (
              <div key={i} style={{ whiteSpace: 'nowrap' }}>
                {l.map((word, j) => {
                  const start = seen;
                  seen += word.w.length + (j < l.length - 1 ? 1 : 0);
                  const n = clamp(typed - start, 0, word.w.length);
                  const cursor = typed >= start && typed < seen + (j === l.length - 1 ? 0 : 0) && frame >= TYPE && typed < total;
                  return (
                    <span key={j}>
                      <span style={{ position: 'relative', display: 'inline-block' }}>
                        {word.hot && (
                          <svg width={1} height={1} style={{ position: 'absolute', left: -size * 0.24, top: -size * 0.02, overflow: 'visible' }}>
                            {/* Gone round nearly twice, like a real pen */}
                            {[[0.2, 0.34], [0.085, 1]].map(([w, o], k) => (
                              <path
                                key={k}
                                d={penRing(word.w.length * size * adv + size * 0.48, size * LH * 1.08)}
                                fill="none"
                                stroke={p.accent}
                                strokeOpacity={o}
                                strokeWidth={size * w}
                                strokeLinecap="round"
                                pathLength={1}
                                strokeDasharray="1 1"
                                strokeDashoffset={1 - ring}
                                opacity={ring > 0.001 ? 1 : 0}
                              />
                            ))}
                          </svg>
                        )}
                        <span style={{ position: 'relative' }}>
                          {word.w.slice(0, n)}
                          <span style={{ opacity: 0 }}>{word.w.slice(n)}</span>
                        </span>
                        {cursor && <span style={{ position: 'absolute', left: `${(n / word.w.length) * 100}%`, top: size * LH * 0.14, width: size * 0.34, height: size * 0.62, background: p.accent2 }} />}
                      </span>
                      {j < l.length - 1 ? ' ' : ''}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Who */}
          <div style={{ position: 'absolute', left: QUOTE.x, right: 70, bottom: 54 }}>
            <div style={{ height: 6, width: 830, backgroundImage: `linear-gradient(90deg, ${p.textColor} 50%, transparent 50%)`, backgroundSize: '24px 6px', marginBottom: 26, clipPath: `inset(0 ${100 - prog(frame, TYPE_END - 20, 40, ease.inOutSoft) * 100}% 0 0)` }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 30 }}>
              <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.1, whiteSpace: 'nowrap', opacity: prog(frame, TYPE_END, 20), translate: `0 ${mix(22, 0, prog(frame, TYPE_END, 24))}px` }}>{p.name}</div>
              <div style={{ fontFamily: FONTS.silkscreen, fontSize: 26, lineHeight: 1, whiteSpace: 'nowrap', marginRight: 20, opacity: prog(frame, MARK, 20) }}>{p.brand}</div>
            </div>
            <div style={{ fontSize: p.detail.length > 40 ? 28 : 32, lineHeight: 1.3, marginTop: 8, whiteSpace: 'nowrap', opacity: prog(frame, TYPE_END + 8, 20), translate: `0 ${mix(22, 0, prog(frame, TYPE_END + 8, 24))}px` }}>{p.detail}</div>
          </div>
        </div>

        {/* Reviewer's photo sticker */}
        <div
          style={{
            position: 'absolute',
            left: cx - d / 2,
            top: cy - d / 2,
            width: d,
            height: d,
            padding: d * 0.05,
            background: '#FFFDFE',
            borderRadius: d * 0.17,
            scale: String(mix(1.9, 1, slap) * (1 - thud * 0.03)),
            opacity: clamp(slap * 3),
            rotate: `${mix(-16, 4, slap) + mix(0, -10, go) + Math.sin(frame / 38) * 1.4}deg`,
            boxShadow: `0 ${mix(70, 14, slap) * (d / big) + 8}px ${mix(120, 46, slap) * (d / big) + 14}px ${hexA(shadow, 0.34)}`,
          }}
        >
          <div style={{ width: '100%', height: '100%', borderRadius: d * 0.125, overflow: 'hidden', background: p.accent2 }}>
            {p.photo ? (
              <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <svg viewBox="0 0 260 260" width="100%" height="100%" style={{ display: 'block' }}>
                <g fill="#FFFDFE" opacity={0.26}>
                  {Array.from({ length: 10 }, (_, i) => {
                    const a = (i / 10) * Math.PI * 2 + frame / 190;
                    const b = a + Math.PI / 10;
                    return <path key={i} d={`M130 140L${130 + Math.cos(a) * 260} ${140 + Math.sin(a) * 260}L${130 + Math.cos(b) * 260} ${140 + Math.sin(b) * 260}Z`} />;
                  })}
                </g>
                <g transform={`translate(130 ${146 + Math.sin(frame / 17) * 2.5}) rotate(${Math.sin(frame / 23) * 3}) scale(1.16)`}>
                  <Friend who={p.face} look={look} mouth={frame < SNAP - 14 ? 'flat' : 'grin'} c={c} />
                </g>
                <g transform={`translate(38 42) rotate(${-12 + Math.sin(frame / 20) * 8}) scale(${prog(frame, SNAP + 12, 16, ease.backOut)})`}>
                  <StampArt kind="heart" size={46} fill={p.accent} />
                </g>
                <g transform={`translate(222 222) rotate(${Math.sin(frame / 24) * 12}) scale(${prog(frame, SNAP + 18, 16, ease.backOut)})`}>
                  <StampArt kind="spark" size={44} fill={p.pop} />
                </g>
              </svg>
            )}
          </div>
        </div>
      </div>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 46%, ${hexA('#FFFDFE', flash)} 0%, ${hexA('#FFFDFE', flash * 0.75)} 45%, ${hexA('#FFFDFE', flash * 0.3)} 100%)` }} />
    </AbsoluteFill>
  );
}
