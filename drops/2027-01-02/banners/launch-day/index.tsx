import type { CSSProperties } from 'react';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS, type FontKey } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { FilmOverlay, displayFace, hexA, shade } from '@/kit';
import { Block, Blocks, at, camera, onPage, poly, spell, type Cam, type Faces } from './blocks';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Launch Day Banner',
  description: 'Launch banner for a notes app with a built-in agent: the question lies flat on the page as a plan, and the answer stands up out of it in solid blocks with one yellow cube as the dot.',
  tags: ['launch', 'notes app', 'mac', 'ai agent', 'productivity', 'social'],
};

export const schema = z.object({
  brand: text('Brand').default('tittle'),
  when: text('Date line').default('Out 12 January'),
  headline: textarea('Headline (new line = line break)').default('Your note\nanswers\nback.'),
  body: textarea('Body').default('Ask on any line. Your agent writes the answer on the next one.'),
  cta: text('Button (empty to hide)').default('Get it for Mac'),
  noteTitle: text('Note title').default('Porto trip'),
  noteLine: text('Note line').default('Hotel booked, 3 nights'),
  question: text('Question').default('When do we fly?'),
  answer: text('Answer (1 short word)').default('friday'),
  source: text('Source line').default('From: Call with Ines'),
  font: font('Headline font').default('nabla'),
  background: color('Background').default('#0F3B8C'),
  sheet: color('Sheet').default('#1A55BD'),
  textColor: color('Text and lines').default('#EAF2FF'),
  face: color('Block front').default('#FFFFFF'),
  side: color('Block side').default('#7FB2FF'),
  pop: color('The dot').default('#FFDD00'),
  logo: image('Logo (replaces the brand name)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'works-offline': {
    when: 'New in 1.2', headline: 'No wifi?\nStill\nanswers.', body: 'The agent now runs on your Mac. Your notes never leave it.', cta: 'Update now',
    noteTitle: 'Night train', noteLine: 'Coach 14, bunk 61', question: 'Is breakfast included?', answer: 'yes', source: 'From: Ticket, page 2',
    background: '#F2EBDD', sheet: '#FFFDF6', textColor: '#111111', face: '#D9381E', side: '#8F1F0E', pop: '#F2B90F',
  },
  'student-price': {
    when: 'Students, $3 a month', headline: 'Your notes\nknow\nthis one.', body: 'Ask your own lecture notes. Every answer links to the page.', cta: 'Get student price',
    noteTitle: 'Cell biology', noteLine: 'Exam: room B12', question: 'Who found mitosis?', answer: 'flemming', source: 'From: Lecture 4', font: 'rubikmono',
    background: '#0E1A14', sheet: '#1D3A2A', textColor: '#EAF2DC', face: '#B5E550', side: '#4E8A5B', pop: '#FF9F43',
  },
  'team-notes': {
    when: 'Tittle for teams', headline: 'Stop asking\naround.', body: 'Ask the meeting notes. They were there.', cta: 'Start a team',
    noteTitle: 'Budget call', noteLine: 'Nadia, Tom, Ines', question: 'What did we agree?', answer: '€4,200', source: 'From: 9 December',
    background: '#E9E3F5', sheet: '#FBF9FF', textColor: '#231942', face: '#5E4AE3', side: '#33249A', pop: '#F49CBB',
  },
  'no-button': { cta: '', when: 'Free for 50 answers a month', background: '#2A0A10', sheet: '#5A1524', textColor: '#FFE8E0', face: '#FFE8E0', side: '#E3173E', pop: '#F7B32B' },
};

type P = z.infer<typeof schema> & BannerSize;

/** Nabla ships as a colour font, but not every browser paints it: force one flat colour and build the depth here. */
const NABLA_CSS = `@font-palette-values --tt-flat { font-family: 'Nabla'; override-colors: ${Array.from({ length: 32 }, (_, i) => `${i} currentColor`).join(', ')}; }`;
const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};
const blend = (a: string, b: string, t: number) => {
  const [x, y] = [a, b].map((h) => parseInt(h.slice(1), 16));
  return `#${[16, 8, 0].map((s) => Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t).toString(16).padStart(2, '0')).join('')}`;
};
/** Average advance of the wide faces, in em, so any headline font fits its column. */
const WIDE: Partial<Record<FontKey, number>> = { nabla: 0.62, rubikmono: 0.86, unbounded: 0.84, pressstart: 1, bungee: 0.74, dela: 0.78, archivo: 0.68, climate: 1.1, monoton: 0.85, syne: 0.76, bebas: 0.42, anton: 0.46, shoulders: 0.5 };

function title(key: FontKey, size: number, face: string, side: string): CSSProperties {
  const d = Math.max(2, Math.round(size * 0.07));
  return {
    ...displayFace(key),
    ...(key === 'nabla' ? ({ fontPalette: '--tt-flat', letterSpacing: '0.015em' } as CSSProperties) : { letterSpacing: key === 'rubikmono' ? '-0.05em' : '-0.03em' }),
    fontSize: size,
    lineHeight: key === 'nabla' ? 1.02 : 1.04,
    color: face,
    textShadow: Array.from({ length: d }, (_, i) => `${-(i + 1) * 0.55}px ${i + 1}px 0 ${side}`).join(', '),
    whiteSpace: 'nowrap',
  };
}

const U = 21;
const SHEET = { w: 640, h: 500 };

/** The note: everything typed lies flat, the answer stands up. Drawn in its own 800 × 620 box. */
function Note({ p }: { p: P }) {
  const cam: Cam = camera(21, 50);
  const dark = isDark(p.background);
  const ink = isDark(p.sheet) ? p.textColor : p.textColor;
  const faces: Faces = { front: p.face, top: blend(p.face, p.side, 0.42), side: blend(p.side, p.sheet, 0.28) };
  const dot: Faces = { front: p.pop, top: shade(p.pop, 0.4), side: shade(p.pop, -0.28) };
  const hasDot = spell(p.answer).hasDot;
  // Without an i to dot, the cube becomes the full stop.
  const width = spell(p.answer).width;
  const u = Math.min(U, 540 / (width + (hasDot ? 0 : 2)));
  const ax = 50, ay = 404;
  const t = (x: number, y: number, size: number, s: string, o: CSSProperties & { stroke?: string } = {}) => (
    <text transform={onPage(cam, x, y)} fontFamily={FONTS.rubikmono} fontSize={Math.min(size, 540 / (s.length * 0.84))} letterSpacing="-0.02em" fill={ink} style={o}>{s}</text>
  );
  const sx = -94, sy = 212; // world origin in the box
  return (
    <svg viewBox="0 0 800 620" width="100%" height="100%" style={{ display: 'block', overflow: 'visible' }}>
      <defs>
        <filter id="ld-soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="16" /></filter>
        <filter id="ld-near" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3.5" /></filter>
        <linearGradient id="ld-sheet" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={shade(p.sheet, 0.1)} />
          <stop offset="1" stopColor={shade(p.sheet, dark ? -0.16 : -0.05)} />
        </linearGradient>
      </defs>
      <g transform={`translate(${sx + 110} ${sy})`}>
        {/* cast shadow, then a pad of pages */}
        <polygon points={poly(cam, [[-10, 50, -60], [SHEET.w + 40, 50, -60], [SHEET.w + 40, SHEET.h + 60, -60], [-10, SHEET.h + 60, -60]])} fill="#000" opacity={dark ? 0.42 : 0.2} filter="url(#ld-soft)" />
        {[3, 2, 1].map((k) => (
          <Block key={k} cam={cam} p={[k * 3, SHEET.h + k * 2, -k * 13]} s={[SHEET.w, SHEET.h, 9]} faces={{ front: shade(p.sheet, -0.3), top: shade(p.sheet, -0.12), side: shade(p.sheet, -0.45) }} />
        ))}
        <Block cam={cam} p={[0, SHEET.h, -9]} s={[SHEET.w, SHEET.h, 9]} faces={{ front: shade(p.sheet, -0.22), top: 'url(#ld-sheet)', side: shade(p.sheet, -0.38) }} />
        {/* drafting grid and ruled lines */}
        <g transform={onPage(cam)} stroke={ink} fill="none">
          <g strokeWidth="0.8" opacity="0.13">
            {Array.from({ length: 30 }, (_, i) => <line key={i} x1={(i + 1) * 20} x2={(i + 1) * 20} y1={0} y2={SHEET.h} />)}
            {Array.from({ length: 21 }, (_, i) => <line key={`h${i}`} y1={(i + 1) * 20} y2={(i + 1) * 20} x1={0} x2={SHEET.w} />)}
          </g>
          <rect x="14" y="14" width={SHEET.w - 28} height={SHEET.h - 28} strokeWidth="2" opacity="0.5" />
        </g>
        {t(40, 70, 36, p.noteTitle)}
        {t(40, 112, 22, p.noteLine, { opacity: 0.72 })}
        {/* the question: a plan, outlines only */}
        {t(40, 178, 50, p.question, { fill: 'none', stroke: ink, strokeWidth: 2.4 } as CSSProperties)}
        {/* footprint of the answer, drawn before it was built */}
        <g transform={onPage(cam)} fill="none" stroke={ink} strokeWidth="2">
          <rect x={ax - 12} y={ay - u * 1.3 - 12} width={width * u + 24} height={u * 1.3 + 24} strokeDasharray="10 7" opacity="0.75" />
          <path d={`M${ax - 12} ${ay + 30}H${ax + width * u + 12}M${ax - 12} ${ay + 22}v16M${ax + width * u + 12} ${ay + 22}v16`} opacity="0.75" />
        </g>
        <polygon points={poly(cam, [[ax + 6, ay, 0], [ax + width * u + 62, ay + 30, 0], [ax + width * u + 62, ay - u * 2 + 26, 0], [ax + 20, ay - u * 2, 0]])} fill="#000" opacity="0.34" filter="url(#ld-near)" />
        {t(40, ay + 74, 22, p.source, { opacity: 0.85 })}
        <Blocks cam={cam} word={p.answer} p={[ax, ay, 0]} u={u} faces={faces} dot={dot} />
        {!hasDot && <Block cam={cam} p={[ax + (width + 1) * u, ay, 0]} s={[u, u * 2, u]} faces={dot} />}
      </g>
    </svg>
  );
}

export default function LaunchDay(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const pad = stacked ? W * 0.065 : strip ? W * 0.035 : W * 0.055;
  const lines = p.headline.split('\n').filter(Boolean);
  const shown = strip ? (lines.length > 2 ? [lines[0], lines.slice(1).join(' ')] : lines) : stacked && lines.length > 2 ? [lines[0], lines.slice(1).join(' ')] : lines;
  const colW = stacked ? W - pad * 2 : W * (strip ? 0.5 : 0.415);
  const longest = Math.max(...shown.map((l) => l.length));
  const head = Math.min(stacked ? H * 0.102 : H * (strip ? 0.25 : lines.length > 2 ? 0.146 : 0.18), colW / (longest * (WIDE[p.font] ?? 0.58)));
  const small = stacked ? W * 0.03 : strip ? H * 0.07 : Math.max(H * 0.036, 15);
  const label = Math.round(small * 0.82);
  const dark = isDark(p.background);
  const titleFace = dark ? p.face : p.textColor;
  const titleSide = dark ? p.side : p.face;
  const grid = (s: number, a: number) => `linear-gradient(${hexA(p.textColor, a)} 1px, transparent 1px) 0 0 / ${s}px ${s}px, linear-gradient(90deg, ${hexA(p.textColor, a)} 1px, transparent 1px) 0 0 / ${s}px ${s}px`;
  const cell = Math.round(Math.min(W, H) / 27);
  // The hero keeps its 800:620 shape.
  const hero = stacked ? { w: W * 0.66, x: W * 0.2, y: -H * 0.05 } : strip ? { w: H * 1.75, x: W - H * 1.75 - pad, y: -H * 0.2 } : { w: W * 0.57, x: W * 0.425, y: (H - W * 0.57 * 0.775) / 2 };

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.background, color: p.textColor }}>
      <style>{NABLA_CSS}</style>
      <div style={{ position: 'absolute', inset: 0, background: `${grid(cell, dark ? 0.06 : 0.07)}, ${grid(cell * 5, dark ? 0.1 : 0.12)}` }} />
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 48% 70% at ${stacked ? '50% 32%' : '74% 50%'}, ${hexA(dark ? p.side : '#ffffff', dark ? 0.3 : 0.75)}, transparent 75%)` }} />
      <FilmOverlay grain={dark ? 0.06 : 0.035} vignette={dark ? 0.34 : 0.06} />
      <div style={{ position: 'absolute', left: hero.x, top: hero.y, width: hero.w, height: hero.w * 0.775 }}><Note p={p} /></div>

      <div style={{ position: 'absolute', left: pad, width: colW, top: stacked ? undefined : 0, bottom: stacked ? pad : 0, height: stacked ? undefined : H, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {!strip && (
          <div style={{ display: 'flex', alignItems: 'center', gap: small * 1.1, marginBottom: small * (stacked ? 0.9 : 1.5) }}>
            {p.logo ? <img src={p.logo} alt="" style={{ height: small * 2.2, objectFit: 'contain' }} /> : <Wordmark p={p} h={small * 2.1} />}
            <span style={{ fontFamily: FONTS.pressstart, fontSize: label, lineHeight: 1.3, borderLeft: `2px solid ${hexA(p.textColor, 0.5)}`, paddingLeft: small * 1.1 }}>{p.when}</span>
          </div>
        )}
        {shown.map((l) => <div key={l} style={title(p.font, head, titleFace, titleSide)}>{l}</div>)}
        {!strip && <div style={{ fontFamily: FONTS.rubikmono, fontSize: small * 0.92, lineHeight: 1.42, letterSpacing: '-0.03em', marginTop: small * 1.3, maxWidth: stacked ? undefined : colW * 0.97 }}>{p.body}</div>}
        <div style={{ display: 'flex', alignItems: 'center', gap: small * 1.2, marginTop: small * (strip ? 0.9 : 1.5) }}>
          {p.cta && <span style={{ fontFamily: FONTS.rubikmono, fontSize: small, letterSpacing: '-0.03em', whiteSpace: 'nowrap', padding: `${small * 0.75}px ${small * 1.2}px`, color: dark ? p.background : '#FFFFFF', background: dark ? p.textColor : p.textColor, boxShadow: `${-small * 0.22}px ${small * 0.4}px 0 ${titleSide}` }}>{p.cta}</span>}
          {strip && <span style={{ fontFamily: FONTS.pressstart, fontSize: label, whiteSpace: 'nowrap' }}>{p.when}</span>}
        </div>
      </div>
    </div>
  );
}

/** The brand name in flat blocks, its dot in the pop colour. */
function Wordmark({ p, h }: { p: P; h: number }) {
  const { cells, width } = spell(p.brand);
  const low = Math.min(0, ...cells.map((k) => k.r));
  const rows = 7 - low;
  return (
    <svg viewBox={`0 0 ${width} ${rows}`} height={h} width={(h * width) / rows} shapeRendering="crispEdges" role="img" aria-label={p.brand}>
      {cells.map((k) => <rect key={k.n} x={k.c} y={6 - k.r} width="1.02" height="1.02" fill={k.dot ? p.pop : p.textColor} />)}
    </svg>
  );
}
