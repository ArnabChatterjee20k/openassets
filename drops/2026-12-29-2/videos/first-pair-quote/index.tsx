import { useMemo } from 'react';
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, WordsIn, clamp, displayFace, ease, keys, mix, prog, rand, shade, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'First Pair Quote',
  category: 'quote',
  description: 'A customer quote in two halves. The first is out of focus beside a soft grey-green blur; on the downbeat a red lens clicks in, the blur turns out to be a tree, and the second half is sharp.',
  tags: ['quote', 'testimonial', 'review', 'eyewear', 'optician', 'customer story'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120.
const T = tempo(60, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: 60, durationInFrames: T.bars(5) };

export const schema = z.object({
  before: textarea('Quote, first half (blurred)').default('I thought trees were just green clouds.'),
  after: textarea('Quote, second half (sharp)').default('Then I saw the leaves.'),
  name: text('Name').default('Maren Oduya'),
  detail: text('About them').default('First pair at 34'),
  brand: text('Brand').default('Unsquint'),
  portrait: image('Portrait (optional)').default(''),
  picture: image('Picture in the lens (optional)').default(''),
  font: font('Quote font').default('instrument'),
  background: color('Background').default('#F5F5F0'),
  surface: color('Backdrop').default('#DEDED8'),
  ink: color('Text').default('#0A0A0A'),
  accent: color('Lens rim and one leaf').default('#E3000F'),
  leaf: color('Leaves').default('#5E7A57'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'night-driver': {
    before: 'After dark, every tree was smoke.', after: 'Now I can count leaves.', name: 'Tomasz Wilk', detail: 'Night driving lenses', background: '#0D0D0F', surface: '#26262B', ink: '#F3EDE2', accent: '#C9A45C', leaf: '#8D8A80',
  },
  autumn: { before: 'October used to be one big orange smudge.', after: 'It has edges.', name: 'Ines Carvalho', detail: 'Second pair, No. 9', background: '#F2EBDD', surface: '#E4D9C4', ink: '#111111', accent: '#1D4E9E', leaf: '#C9722B' },
  blossom: { before: 'I said the tree looked fluffy.', after: 'My daughter said: Mum, flowers.', name: 'Yuki Tanabe', detail: 'Varifocals, week one', background: '#FDF3F8', surface: '#F3DCE8', ink: '#3A1F4A', accent: '#8A3FFC', leaf: '#EE86B7' },
};

type P = z.infer<typeof schema>;

const W = 1920;
const H = 1080;
const L = { x: 1405, y: 500, r: 372 };
const CLICK = T.bars(2);
const NAME = T.bars(3);
const FALL = T.bars(3) + T.beat;

interface Leaf { x: number; y: number; a: number; s: number; tone: number; ph: number }

/** Leaves packed into a crown made of overlapping lobes, back (dark) to front (light). */
function crown(): Leaf[] {
  const lobes: [number, number, number][] = [[0, -90, 250], [-205, 10, 185], [215, 0, 190], [-110, -215, 175], [130, -225, 170], [-60, 95, 190], [110, 105, 175], [0, -290, 130]];
  const out: Leaf[] = [];
  for (let layer = 0; layer < 3; layer++)
    lobes.forEach(([lx, ly, lr], k) => {
      const n = Math.round(((lr * lr) / 480) * (layer === 0 ? 1.15 : 0.72));
      for (let i = 0; i < n; i++) {
        const seed = layer * 1000 + k * 171 + i * 1.37;
        const a = rand(seed) * Math.PI * 2;
        const d = Math.sqrt(rand(seed + 0.31)) * lr * (1 - layer * 0.08);
        const x = lx + Math.cos(a) * d;
        const y = ly + Math.sin(a) * d - layer * 14;
        // Light falls from the upper left of each lobe.
        const lit = clamp(0.5 - ((x - lx) * 0.5 + (y - ly) * 0.8) / (lr * 2));
        out.push({ x, y, a: rand(seed + 0.7) * 360, s: 0.75 + rand(seed + 0.9) * 0.6, tone: clamp(layer * 0.24 + lit * 0.42 + rand(seed + 1.1) * 0.16), ph: rand(seed + 1.7) * 6.28 });
      }
    });
  return out;
}

const LEAF = 'M0,-17C9,-10 11,3 0,17C-11,3 -9,-10 0,-17Z';

function Tree({ leaves, frame, p, still }: { leaves: Leaf[]; frame: number; p: P; still?: boolean }) {
  const gust = Math.sin(frame / 37) * 0.6 + Math.sin(frame / 61 + 1) * 0.4;
  const tones = useMemo(() => Array.from({ length: 9 }, (_, i) => shade(p.leaf, mix(-0.55, 0.42, i / 8))), [p.leaf]);
  const bark = shade(p.leaf, -0.66);
  // It lets go, swings down and comes to rest against the inside of the rim.
  const fall = clamp((frame - FALL) / 170);
  const swing = Math.sin(fall * Math.PI * 3) * Math.min(1, fall * 4);
  const red = { x: -92 + swing * 48 - fall * 34, y: 40 + fall * fall * 130 + fall * 150, a: 24 + swing * 58 + fall * 40 + (fall ? 0 : gust * 9) };
  return (
    <g transform={`translate(${L.x} ${L.y})`}>
      <g fill={bark} stroke={bark} strokeLinecap="round" strokeLinejoin="round">
        <path d="M-44,640C-30,470 -28,330 -34,180L-6,60L30,190C26,330 34,470 58,640Z" />
        <g fill="none">
          <path d="M-14,250C-60,170 -130,120 -196,30" strokeWidth="22" />
          <path d="M12,230C60,150 130,110 206,16" strokeWidth="20" />
          <path d="M-4,140C-20,40 -60,-80 -104,-190" strokeWidth="16" />
          <path d="M8,120C30,20 80,-90 122,-190" strokeWidth="15" />
        </g>
      </g>
      {leaves.map((l, i) => {
        const sway = still ? 0 : gust * 5 + Math.sin(frame / 14 + l.ph) * 9;
        return <path key={i} d={LEAF} fill={tones[Math.round(l.tone * 8)]} transform={`translate(${(l.x + (still ? 0 : gust * (4 - l.y * 0.012))).toFixed(1)} ${l.y.toFixed(1)}) rotate(${(l.a + sway).toFixed(1)}) scale(${l.s.toFixed(2)})`} />;
      })}
      {/* The one red leaf: it lets go once you can see it. */}
      <g transform={`translate(${red.x} ${red.y}) rotate(${red.a}) scale(1.75)`}>
        <path d={LEAF} fill={p.accent} />
        <path d="M0,-13V24" stroke={shade(p.accent, -0.4)} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
}

/** Rough line count and size for a quote set in a column. */
function fit(s: string, w: number, h: number, max: number, em: number) {
  for (let size = max; size > 40; size -= 2) {
    let lines = 1;
    let used = 0;
    for (const word of s.split(' ')) {
      const len = word.length * em * size;
      if (used && used + len > w) {
        lines++;
        used = 0;
      }
      used += len + size * 0.24;
    }
    if (lines * size * 0.98 <= h) return { size, lines };
  }
  return { size: 40, lines: 1 };
}

export default function FirstPairQuote(p: P) {
  const frame = useCurrentFrame();
  const leaves = useMemo(crown, []);
  const end = video.durationInFrames;

  // The rim flies in from in front of the camera and seats on the downbeat.
  const seat = prog(frame, CLICK - 26, 26, ease.in);
  const settle = keys(frame, [CLICK, CLICK + 5, CLICK + 22], [0, 1, 0], [ease.out, ease.outSoft]);
  const rimScale = mix(3.4, 1, seat) - settle * 0.03;
  const sharp = prog(frame, CLICK - 2, 10, ease.out);
  const push = mix(1, 1.035, prog(frame, CLICK, end - CLICK, ease.inOutSoft));
  const glint = prog(frame, CLICK + 14, 60, ease.inOut);
  const em = p.font === 'instrument' ? 0.43 : 0.56;
  const a = fit(p.before, 780, 330, 148, em);
  const b = fit(p.after, 780, 340, 178, em);
  const top = 178;
  const named = prog(frame, NAME, 34, ease.out);
  const softness = mix(6 + Math.sin(frame / 22) * 2.2, 0, sharp);
  // Dark templates get dark glass, so pale leaves stand out against it.
  const rgb = parseInt(p.background.slice(1, 7), 16);
  const dark = ((rgb >> 16) & 255) * 0.3 + ((rgb >> 8) & 255) * 0.59 + (rgb & 255) * 0.11 < 110;
  const picture = (extra: object) => <Img src={p.picture} style={{ position: 'absolute', left: L.x - 470, top: L.y - 470, width: 940, height: 940, objectFit: 'cover', ...extra }} />;

  return (
    <AbsoluteFill style={{ background: p.background, color: p.ink }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle 900px at ${L.x}px ${L.y - 60}px, ${shade(p.background, dark ? 0.22 : 0.7)} 0%, transparent 60%), linear-gradient(90deg, transparent 38%, ${p.surface} 100%)` }} />

      <AbsoluteFill style={{ scale: String(push), transformOrigin: `${L.x}px ${L.y}px` }}>
        {/* The world without glasses */}
        <AbsoluteFill style={{ filter: `blur(${34 + Math.sin(frame / 30) * 4}px)`, opacity: prog(frame, 0, 40, ease.outSoft) * mix(1, 0.62, sharp) }}>
          {p.picture ? picture({}) : (
            <svg width={W} height={H} style={{ position: 'absolute', overflow: 'visible' }}>
              <Tree leaves={leaves} frame={frame} p={p} still />
            </svg>
          )}
        </AbsoluteFill>

        {/* The world with them */}
        {frame > CLICK - 4 && (
          <AbsoluteFill style={{ clipPath: `circle(${L.r}px at ${L.x}px ${L.y}px)`, opacity: sharp }}>
            <AbsoluteFill style={{ background: shade(p.background, dark ? 0.08 : 0.55) }} />
            {p.picture ? picture({ filter: `blur(${(1 - sharp) * 20}px)` }) : (
              <svg width={W} height={H} style={{ position: 'absolute', filter: sharp < 1 ? `blur(${(1 - sharp) * 20}px)` : undefined }}>
                <Tree leaves={leaves} frame={frame} p={p} />
              </svg>
            )}
            <div style={{ position: 'absolute', left: L.x - L.r + mix(-420, 1000, glint), top: L.y - 600, width: 120, height: 1200, background: '#FFFFFF', opacity: 0.4, rotate: '28deg' }} />
            <div style={{ position: 'absolute', left: L.x - L.r + mix(-260, 1160, glint), top: L.y - 600, width: 34, height: 1200, background: '#FFFFFF', opacity: 0.35, rotate: '28deg' }} />
          </AbsoluteFill>
        )}

        {frame > CLICK - 26 && (
          <svg width={W} height={H} style={{ position: 'absolute', overflow: 'visible', opacity: clamp(seat * 5), filter: seat < 1 ? `blur(${(1 - seat) * 26}px)` : undefined }}>
            <defs>
              <linearGradient id="fpq-rim" x1="0" y1="0" x2="0.3" y2="1">
                <stop offset="0" stopColor={shade(p.accent, 0.14)} />
                <stop offset="0.5" stopColor={p.accent} />
                <stop offset="1" stopColor={shade(p.accent, -0.26)} />
              </linearGradient>
              <filter id="fpq-sh" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="22" />
              </filter>
            </defs>
            <g transform={`translate(${L.x} ${L.y}) scale(${rimScale})`}>
              <circle cx="18" cy="34" r={L.r + 28} fill="none" stroke="#0A0A0A" strokeOpacity="0.28" strokeWidth="52" filter="url(#fpq-sh)" />
              {/* The bridge and the next rim run off the right edge: this is one half of a pair. */}
              <path d="M388,-120C440,-186 500,-186 560,-120L560,-34C500,-104 440,-104 388,-34Z" fill="url(#fpq-rim)" />
              <circle cx="858" cy="0" r={L.r + 32} fill="none" stroke="url(#fpq-rim)" strokeWidth="64" />
              <circle r={L.r + 32} fill="none" stroke="url(#fpq-rim)" strokeWidth="64" />
              <circle r={L.r + 48} fill="none" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="5" pathLength={100} strokeDasharray="20 80" strokeDashoffset="-56" strokeLinecap="round" />
              <circle r={L.r + 3} fill="none" stroke={shade(p.accent, -0.45)} strokeWidth="7" />
            </g>
          </svg>
        )}
      </AbsoluteFill>

      {/* Copy */}
      <div style={{ position: 'absolute', left: 110, top: 84, display: 'flex', alignItems: 'baseline', ...displayFace(p.font, { italic: false }), fontSize: 58, lineHeight: 1, letterSpacing: '-0.015em', opacity: prog(frame, 0, 30) }}>{p.brand}</div>
      <div style={{ position: 'absolute', left: 110, width: 810, top, display: 'flex', flexDirection: 'column', gap: 44 }}>
      <WordsIn
        text={p.before}
        frame={frame}
        start={8}
        stagger={9}
        dur={30}
        style={{ ...displayFace(p.font, { italic: false }), fontSize: a.size, lineHeight: 0.98, letterSpacing: '-0.02em', filter: softness > 0.1 ? `blur(${softness}px)` : undefined, opacity: mix(0.82, 0.55, sharp) }}
      />
      {frame >= CLICK - 2 && (
        <WordsIn
          text={p.after}
          frame={frame}
          start={CLICK}
          stagger={6}
          dur={26}
          rise={40}
          style={{ ...displayFace(p.font, { italic: true }), fontSize: b.size, lineHeight: 0.98, letterSpacing: '-0.025em' }}
        />
      )}
      </div>

      {/* The red line under the row you were meant to read, then who said it */}
      <div style={{ position: 'absolute', left: 110, top: 850, width: 780, height: 8, background: p.accent, transformOrigin: '0 50%', scale: `${prog(frame, NAME - 14, 36, ease.inOutSoft)} 1` }} />
      <div style={{ position: 'absolute', left: 110, top: 884, width: 780, display: 'flex', alignItems: 'center', gap: 30, opacity: clamp(named * 1.4), translate: `0 ${mix(30, 0, named)}px` }}>
        {p.portrait && <Img src={p.portrait} style={{ width: 116, height: 116, borderRadius: '50%', objectFit: 'cover', border: `9px solid ${p.accent}`, boxSizing: 'border-box' }} />}
        <div style={{ flex: 1, display: 'flex', flexDirection: p.portrait ? 'column' : 'row', justifyContent: 'space-between', alignItems: p.portrait ? 'flex-start' : 'baseline', fontFamily: FONTS.familjen, fontSize: 48, lineHeight: 1.15 }}>
          <span style={{ fontWeight: 700 }}>{p.name}</span>
          <span style={{ fontWeight: 400 }}>{p.detail}</span>
        </div>
      </div>
      <FilmOverlay frame={frame} grain={0.06} vignette={0} />
    </AbsoluteFill>
  );
}
