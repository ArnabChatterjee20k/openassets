import type { CSSProperties } from 'react';
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text, textarea } from '@/lib/params';
import { FONTS, type FontKey } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, shade, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'A Thousand Notes',
  category: 'milestone',
  description: 'Milestone story for a user, a team or a shop: every note, order or episode lands as one floor of a tower while the count runs, then the camera pulls back to show the whole thing with a dimension line.',
  tags: ['milestone', 'celebration', 'counter', 'story', 'notes app', 'year in review'],
};

// 60 fps on a 120 BPM grid: a beat is 30 frames, a bar 120.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  total: num(10, 100000, 1, 'The number').default(1000),
  unit: text('What they are').default('notes, Ines!'),
  titles: textarea('Titles on the spines (one per line, first to latest)').default("Porto trip\nThings to ask Dad\nBread, attempt 4\nCall with Nadia\nGift ideas\nWhy the sink leaks\nTalk outline\nBooks to borrow\nFlat 3B viewing\nRun plan\nDream, 3 a.m.\nBudget 2027\nPaint colours\nWords I like\nLease questions"),
  firstLabel: text('Label at the bottom').default('4 January 2025'),
  lastLabel: text('Label at the top').default('Today'),
  message: textarea('Message').default('Two years of thinking, in one folder.'),
  next: text('Last line').default('No. 1,001 is blank.'),
  photo: image('Photo (optional)').default(''),
  font: font('Number font').default('nabla'),
  background: color('Background').default('#0F3B8C'),
  textColor: color('Text and lines').default('#EAF2FF'),
  paper: color('Note colour 1').default('#FFFFFF'),
  paper2: color('Note colour 2').default('#7FB2FF'),
  paper3: color('Note colour 3').default('#1F5CC9'),
  spine: color('Ink on light notes').default('#0F3B8C'),
  pop: color('The cube').default('#FFDD00'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'shop-orders': {
    total: 500, unit: 'orders sent', titles: 'Mug, speckled\nBowl set, blue\nMug, speckled\nVase no. 2\nEgg cups\nPlate, large\nTeapot, green\nMug, speckled\nSoap dish\nJug, small', firstLabel: 'Our first mug', lastLabel: 'This morning', message: 'All of them packed on one kitchen table.', next: 'The kiln is on.', font: 'rubikmono',
    background: '#E9DFC9', textColor: '#111111', paper: '#FFFDF6', paper2: '#F2B90F', paper3: '#D9381E', spine: '#111111', pop: '#1D4E9E',
  },
  'podcast-episodes': {
    total: 250, unit: 'episodes', titles: 'The long ferry\nA bad map\nSalt\nNight buses\nThe last lamp\nWho owns fog?\nTwo bridges\nA quiet port\nGull trouble\nThe wrong pier', firstLabel: 'Recorded in a cupboard', lastLabel: 'Out now', message: 'Thank you for every single commute.', next: 'See you Thursday.',
    background: '#2A0A10', textColor: '#FFE8E0', paper: '#FFE8E0', paper2: '#F5A58C', paper3: '#A5162F', spine: '#4A0F1A', pop: '#F7B32B',
  },
  'lessons-done': {
    total: 365, unit: 'lessons', titles: 'Ordering coffee\nThe past tense\nAt the vet\nNumbers\nRude words\nDirections\nFood, part 2\nOn the phone\nWeather talk\nA short story', firstLabel: 'You said "hello"', lastLabel: 'You told a joke', message: 'A year of Portuguese, one a day.', next: 'Tomorrow: lesson 366.',
    background: '#0E1A14', textColor: '#EAF2DC', paper: '#EAF2DC', paper2: '#B5E550', paper3: '#33704A', spine: '#13291D', pop: '#FF9F43',
  },
};

type P = z.infer<typeof schema>;
type V2 = [number, number];
type V3 = [number, number, number];

const HIT = T.bars(2);
const SAY = T.bars(3);
const NEXT = T.bars(4);
const W = 760, D = 520, H = 76;

/** When each floor lands. One a beat, then two, then whole armfuls at a time. */
const LANDS: number[] = (() => {
  const out = [-20, T.beats(1), T.beats(2), T.beats(3), T.beats(4)];
  for (let i = 1; i <= 4; i++) out.push(T.beats(4 + i / 2));
  for (let b = 1; b <= 7; b++) for (let k = 0; k < 5; k++) out.push(T.beats(6 + b / 4) + k * 1.2 - 4);
  out.push(HIT);
  return out;
})();
const N = LANDS.length;

const NABLA_CSS = `@font-palette-values --tt-flat { font-family: 'Nabla'; override-colors: ${Array.from({ length: 32 }, (_, i) => `${i} currentColor`).join(', ')}; }`;
const WIDE: Partial<Record<FontKey, number>> = { nabla: 0.6, rubikmono: 0.84, unbounded: 0.84, pressstart: 1, bungee: 0.74, dela: 0.78, archivo: 0.68, climate: 1.1, monoton: 0.85, syne: 0.76, bebas: 0.42, anton: 0.46, shoulders: 0.5 };
const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};
const ADV = 0.83;

/** Orthographic camera: turn round the page, tilt down on it. */
const view = (turn: number, tilt: number) => {
  const a = (turn * Math.PI) / 180, e = (tilt * Math.PI) / 180;
  const X: V2 = [Math.cos(a), -Math.sin(a) * Math.sin(e)], Y: V2 = [Math.sin(a), Math.cos(a) * Math.sin(e)], Z: V2 = [0, -Math.cos(e)];
  const at = ([x, y, z]: V3): V2 => [X[0] * x + Y[0] * y, X[1] * x + Y[1] * y + Z[1] * z];
  return { X, Y, Z, at, poly: (ps: V3[]) => ps.map((p) => at(p).map((n) => n.toFixed(1)).join(',')).join(' ') };
};
type View = ReturnType<typeof view>;

function Slab({ v, p, s, c, pale }: { v: View; p: V3; s: V3; c: string; pale?: boolean }) {
  const [x, y, z] = p, [w, d, h] = s;
  const line = (f: string) => ({ fill: f, stroke: f, strokeWidth: 0.8, strokeLinejoin: 'round' as const });
  return (
    <>
      <polygon points={v.poly([[x, y, z], [x, y - d, z], [x, y - d, z + h], [x, y, z + h]])} {...line(shade(c, pale ? -0.28 : -0.34))} />
      <polygon points={v.poly([[x, y, z + h], [x + w, y, z + h], [x + w, y - d, z + h], [x, y - d, z + h]])} {...line(shade(c, pale ? 0.45 : -0.1))} />
      <polygon points={v.poly([[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]])} {...line(c)} />
    </>
  );
}

export default function AThousandNotes(p: P) {
  const frame = useCurrentFrame();
  const end = video.durationInFrames;
  const dark = isDark(p.background);
  const titles = p.titles.split('\n').map((s) => s.trim()).filter(Boolean);
  const papers = [p.paper, p.paper2, p.paper3];

  // ---- camera: ride the top of the tower, then pull back ----
  const pull = prog(frame, HIT + 20, 62, ease.inOut);
  const v = view(mix(25, 21, pull) + Math.sin(frame / 70) * 1.2 - prog(frame, HIT, end - HIT, ease.linear) * 3, mix(38, 30, pull));
  const top = keys(frame, [0, T.beats(2), T.beats(4), T.beats(6), T.beats(6) + 6, HIT - 6, HIT + 4], [0.6, 2.2, 4.8, 9.4, 13, N - 1, N], [ease.inOut, ease.linear, ease.linear, ease.linear, ease.linear, ease.out]);
  const thump = frame >= HIT ? Math.exp(-(frame - HIT) / 8) * Math.sin((frame - HIT) * 1.1) : 0;
  const thump2 = frame >= NEXT + 12 ? Math.exp(-(frame - NEXT - 12) / 8) * Math.sin((frame - NEXT - 12) * 1.1) : 0;
  const towerH = N * H * -v.Z[1];
  const farZoom = 1010 / (towerH + 120);
  const zoom = mix(1.04, farZoom, pull) * (1 + prog(frame, HIT + 82, 300, ease.linear) * 0.03);
  const focus = v.at([W / 2, -D / 2, mix(top * H, 0, pull)]);
  const tx = mix(540, 300, pull) - focus[0] * zoom;
  const ty = mix(1130, 1690, pull) - focus[1] * zoom + thump * 22 + thump2 * 8;
  const S = (q: V3): V2 => { const a = v.at(q); return [tx + a[0] * zoom, ty + a[1] * zoom]; };

  // ---- count: slow at first, then it runs away ----
  const landed = LANDS.filter((t) => t <= frame).length;
  const run = clamp((landed - 1) / (N - 1));
  const count = frame >= HIT ? p.total : Math.max(landed, Math.min(p.total - 1, Math.round(p.total ** (run ** 0.92))));
  const shown = count.toLocaleString('en-US');
  const full = p.total.toLocaleString('en-US');
  const tick = LANDS.filter((t) => t <= frame).pop() ?? 0;
  const bump = 1 + (frame < HIT ? 0.035 * Math.exp(-(frame - tick) / 4) : 0.1 * Math.exp(-(frame - HIT) / 9));
  const digits = Math.min(330, 940 / (full.length * (WIDE[p.font] ?? 0.58)));
  const face = dark ? p.paper : p.textColor;
  const side = dark ? p.paper2 : p.paper3;

  const nextIn = frame >= NEXT - 14;
  const exit = prog(frame, end - 30, 28, ease.in);
  const offs = (i: number): V2 => [(rand(i * 3.3) - 0.5) * 46, (rand(i * 7.1) - 0.5) * 14];

  // ---- the cube ----
  const cs = mix(104, 150, pull);
  const topZ = N * H;
  const fall = prog(frame, HIT - 14, 15, ease.in);
  const hop = (t0: number, dur: number, h: number) => (frame > t0 && frame < t0 + dur ? Math.sin(((frame - t0) / dur) * Math.PI) * h : 0);
  const lift = nextIn ? prog(frame, NEXT - 12, 14, ease.out) * (H + 8) : 0;
  const cubeZ = topZ + (1 - fall) * 900 + lift + hop(NEXT - 14, 30, 620) + hop(SAY, 26, 240) + hop(SAY + 60, 26, 240);
  const sq = frame > HIT ? Math.max(0, thump) * 0.35 + Math.max(0, thump2) * 0.25 : 0;

  const order = Array.from({ length: N }, (_, i) => i);
  const ringT = prog(frame, HIT, 46);
  const grid = (() => {
    let d = '';
    for (let i = -14; i <= 22; i++) {
      const a = v.at([i * 150, -2400, 0]), b = v.at([i * 150, 2400, 0]), c = v.at([-2400, i * 150 - 600, 0]), e = v.at([3300, i * 150 - 600, 0]);
      d += `M${a}L${b}M${c}L${e}`;
    }
    return d;
  })();

  const label = (t0: number): CSSProperties => ({ opacity: prog(frame, t0, 18), translate: `${(1 - prog(frame, t0, 24)) * 40}px 0` });
  const base = S([W, 0, 0]), peak = S([W, 0, topZ]);
  const lineX = base[0] + 46;
  const draw = prog(frame, HIT + 66, 34, ease.inOutSoft);
  const textX = lineX + 42;
  const colW = 1080 - textX - 64;
  const size = (s: string, max: number, lines = 1) => Math.min(max, (colW * lines * 0.94) / (Math.max(6, s.length) * ADV));

  // Largest size at which the message, wrapped, ends clear of the sign-off box.
  const words = p.message.split(' ');
  // Fixed measurements (tower about 960 tall, column 460 wide), so the size never steps during the camera push.
  const room = 960 * (p.photo ? 0.2 : 0.42) - 44, sayW = 460;
  let say = Math.min(p.photo ? 44 : 62, sayW / (Math.max(1, ...words.map((w) => w.length)) * ADV));
  for (; say > 24; say -= 2) {
    let lines = 1, run = 0;
    for (const w of words) {
      const len = w.length * ADV * say;
      if (run && run + len > sayW) { lines++; run = 0; }
      run += len + ADV * say;
    }
    if (lines * say * 1.16 <= room) break;
  }

  return (
    <AbsoluteFill style={{ background: p.background, color: p.textColor, overflow: 'hidden', fontFamily: FONTS.rubikmono, letterSpacing: '-0.03em' }}>
      <style>{NABLA_CSS}</style>
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(${hexA(p.textColor, 0.07)} 2px, transparent 2px), linear-gradient(90deg, ${hexA(p.textColor, 0.07)} 2px, transparent 2px)`, backgroundSize: '72px 72px', backgroundPosition: `36px ${(top * 26).toFixed(1)}px` }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 46% at ${mix(50, 30, pull)}% 60%, ${hexA(dark ? p.paper2 : '#FFFFFF', dark ? 0.32 : 0.7)}, transparent 78%)` }} />

      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: 1 - exit, translate: `0 ${exit * 90}px` }}>
        <defs>
          <filter id="tn-soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="30" /></filter>
        </defs>
        <g transform={`translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${zoom.toFixed(4)})`}>
          {(top < 9 || pull > 0) && (
            <>
              <path d={grid} fill="none" stroke={p.textColor} strokeWidth={2 / Math.max(zoom, 0.5)} opacity={0.2} />
              <polygon points={v.poly([[30, 20, 0], [W + 380, 120, 0], [W + 380, -D + 120, 0], [90, -D, 0]])} fill="#000" opacity="0.42" filter="url(#tn-soft)" />
            </>
          )}
          {order.map((i) => {
            const t0 = LANDS[i];
            const f = prog(frame, t0 - 13, 13, ease.in);
            if (frame < t0 - 13) return null;
            const z = i * H + (1 - f) * 1150;
            // Skip floors that are off screen while riding the top.
            if (pull === 0 && i < top - 13) return null;
            const [ox, oy] = offs(i);
            const c = papers[i % 3];
            const on = isDark(c) ? '#FFFFFF' : p.spine;
            const s = titles[i % titles.length];
            const q = v.at([ox + 42, oy, z + 20]);
            const fs = Math.min(50, (W - 84) / (s.length * ADV));
            return (
              <g key={i}>
                <Slab v={v} p={[ox, oy, z]} s={[W, D, H - 7]} c={c} />
                {/* title printed on the front edge */}
                <text transform={`matrix(${v.X[0]} ${v.X[1]} 0 ${-v.Z[1]} ${q[0]} ${q[1]})`} fontFamily={FONTS.rubikmono} fontSize={fs} letterSpacing="-0.02em" fill={on}>{s}</text>
                {/* what's written on the page, seen while it is on top */}
                {i >= landed - 2 && pull < 1 && (
                  <g transform={`matrix(${v.X[0]} ${v.X[1]} ${v.Y[0]} ${v.Y[1]} ${v.at([ox, oy - D, z + H - 7]).join(' ')})`} stroke={on} strokeWidth="13" strokeLinecap="square" opacity="0.55">
                    <path d={`M60 76h${260 + rand(i) * 200}M60 150h${420 + rand(i + 9) * 180}M60 206h${300 + rand(i + 4) * 280}M60 262h${160 + rand(i + 2) * 200}`} />
                  </g>
                )}
              </g>
            );
          })}
          {/* the blank next one */}
          {nextIn && (() => {
            const f = prog(frame, NEXT - 2, 14, ease.in);
            return <Slab v={v} p={[mix(-900, 0, prog(frame, NEXT - 14, 22)), 0, topZ + (1 - f) * 160]} s={[W, D, H - 7]} c={p.paper} />;
          })()}
          {/* landing ring */}
          {frame >= HIT && ringT < 1 && (() => {
            const r = 200 + ringT * 1100;
            return <polygon points={v.poly([[W / 2 - r, -D / 2 - r * 0.7, topZ], [W / 2 + r, -D / 2 - r * 0.7, topZ], [W / 2 + r, -D / 2 + r * 0.7, topZ], [W / 2 - r, -D / 2 + r * 0.7, topZ]])} fill="none" stroke={p.pop} strokeWidth={mix(18, 2, ringT)} opacity={1 - ringT} />;
          })()}
          {frame >= HIT - 14 && <Slab v={v} p={[W / 2 - cs / 2, -D / 2 + cs / 2, cubeZ]} s={[cs * (1 + sq * 0.5), cs, cs * (1 - sq)]} c={p.pop} pale />}
        </g>

        {/* dimension line */}
        <g stroke={p.textColor} strokeWidth="5" fill="none" opacity={draw > 0 ? 1 : 0}>
          <path d={`M${lineX} ${base[1]}V${mix(base[1], peak[1], draw)}`} />
          <path d={`M${lineX - 18} ${base[1]}h36`} />
          {draw > 0.98 && <path d={`M${lineX - 18} ${peak[1]}h36`} />}
          {Array.from({ length: 9 }, (_, i) => (i + 1) / 10).filter((k) => k < draw).map((k) => <path key={k} d={`M${lineX - 8} ${mix(base[1], peak[1], k)}h16`} strokeWidth="3" />)}
        </g>
      </svg>

      {/* shade behind the headline while sheets fall past it */}
      <AbsoluteFill style={{ background: `linear-gradient(${p.background} 14%, ${hexA(p.background, 0.86)} 34%, transparent 44%)`, opacity: (1 - pull) * 0.94 }} />

      {/* the number */}
      <div style={{ position: 'absolute', left: 70, right: 40, top: 124, opacity: 1 - exit, translate: `0 ${-exit * 60}px` }}>
        <div style={{ ...displayFace(p.font), ...(p.font === 'nabla' ? ({ fontPalette: '--tt-flat', letterSpacing: '0' } as CSSProperties) : { letterSpacing: '-0.05em' }), fontSize: digits, lineHeight: 1, color: face, whiteSpace: 'nowrap', transformOrigin: '0 80%', scale: String(bump), textShadow: Array.from({ length: 20 }, (_, i) => `${-(i + 1) * 0.55}px ${i + 1}px 0 ${side}`).join(', ') }}>{shown}</div>
        <div style={{ fontSize: Math.min(88, 930 / (p.unit.length * ADV)), lineHeight: 1.1, marginTop: p.font === 'nabla' ? 26 + digits * 0.15 : 30, whiteSpace: 'nowrap', textShadow: `0 0 30px ${p.background}` }}>{p.unit}</div>
      </div>

      {/* beside the tower */}
      {frame > HIT + 60 && (
        <div style={{ position: 'absolute', inset: 0, opacity: 1 - exit }}>
          <div style={{ position: 'absolute', left: textX, top: peak[1] - 24, width: colW, ...label(HIT + 92) }}>
            <div style={{ fontSize: size(p.lastLabel, 50, p.lastLabel.length > 14 ? 1.8 : 1), lineHeight: 1.12 }}>{p.lastLabel}</div>
          </div>
          <div style={{ position: 'absolute', left: textX, bottom: 1920 - base[1] - 16, width: colW, ...label(HIT + 72) }}>
            <div style={{ fontSize: size(p.firstLabel, 50, p.firstLabel.length > 14 ? 1.8 : 1), lineHeight: 1.12 }}>{p.firstLabel}</div>
          </div>
          {p.photo && (
            <div style={{ position: 'absolute', left: textX, top: peak[1] + 130, width: Math.min(400, colW), height: 330, padding: 14, background: '#FFFFFF', scale: String(prog(frame, SAY - 20, 22, ease.backOut)), rotate: '-2deg', boxShadow: `-10px 16px 0 ${hexA('#000000', 0.25)}` }}>
              <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            </div>
          )}
          <div style={{ position: 'absolute', left: textX, top: p.photo ? mix(peak[1], base[1], 0.6) : mix(peak[1], base[1], 0.27), width: colW }}>
            <WordsIn text={p.message} frame={frame} start={SAY} stagger={5} rise={40} style={{ fontSize: say, lineHeight: 1.16 }} />
          </div>
          <div style={{ position: 'absolute', left: textX, top: mix(peak[1], base[1], p.photo ? 0.8 : 0.69), width: colW }}>
            <span style={{ display: 'inline-block', fontSize: size(p.next, 50, 1.7), lineHeight: 1.16, padding: '20px 26px', color: dark ? p.background : '#FFFFFF', background: p.textColor, boxShadow: `-8px 13px 0 ${side}`, transformOrigin: '0 50%', scale: String(prog(frame, NEXT + 10, 20, ease.backOut)) }}>{p.next}</span>
          </div>
        </div>
      )}
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 56%, ${hexA('#FFFFFF', keys(frame, [HIT - 1, HIT + 3, HIT + 26], [0, 0.5, 0]))}, transparent 62%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={dark ? 0.05 : 0.03} vignette={dark ? 0.28 : 0.05} frame={frame} />
    </AbsoluteFill>
  );
}
