import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Grain, displayFace, hexA } from '@/kit';
import { Cord, knot, smooth, type Pt } from './cord';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Help Center Hero',
  description: 'Help-center header with a search field and popular topics. A knotted cord drops into a chat bubble and leaves as one straight line under the headline.',
  tags: ['help center', 'support', 'faq', 'search', 'hero', 'memphis'],
};

export const schema = z.object({
  eyebrow: text().default('unknot help center'),
  headline: text().default('Tangled up? Get a straight answer.'),
  placeholder: text('Search text').default('Ask about orders, refunds, logins'),
  button: text('Button (empty to hide)').default('Search'),
  topics: text('Topics, comma separated').default('Track an order, Reset password, Change plan'),
  question: text('Question tag').default("Where's my refund??"),
  answer: text('Answer').default('Refund sent. It lands on Friday.'),
  answerLabel: text('Answer label').default('solved in 4 min'),
  font: font('Headline font').default('chakra'),
  background: color().default('#FFF6E9'),
  surface: color('Laminate').default('#FFD9C7'),
  ink: color('Ink').default('#1A1A2E'),
  accent: color('Cord').default('#FF6F91'),
  accent2: color('Bubble').default('#00B3A4'),
  pop: color('Funnel & tick').default('#FFC93C'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  riso: { font: 'syne', background: '#F4EFE6', surface: '#E3D9F0', ink: '#1F2A6B', accent: '#FF48B0', accent2: '#5CB4E8', pop: '#FFE800' },
  'night-shift': { background: '#24003D', surface: '#3D0F5C', ink: '#FBEFFF', accent: '#FF2E88', accent2: '#B98CFF', pop: '#FFD600', headline: 'Up late? So are we.', question: 'It is 3 AM. Hello??', answer: 'Hi! Priya here. What broke?', answerLabel: 'answered in 40 sec' },
  'mid-century': { font: 'bricolage', background: '#F4E9D8', surface: '#E6CFA8', ink: '#2E2A24', accent: '#D96C3D', accent2: '#5FA69F', pop: '#E9B44C' },
  'bike-shop': {
    eyebrow: 'fernway bikes support', headline: 'Fix it, swap it, send it back.', placeholder: 'Try “brakes squeak”', topics: 'Book a repair, Returns, Size guide',
    question: 'Why does it squeak??', answer: 'Dry pads. We posted you a set.', background: '#FFF8E1', surface: '#FFE08A', ink: '#1C2B1A', accent: '#FF7A00', accent2: '#5CC97A', pop: '#FF8FB4',
  },
};

type P = z.infer<typeof schema> & BannerSize;

const luma = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

export default function HelpCenterHero(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  // On dark palettes the "ink" is light, so type on coloured parts needs the background instead.
  const dark = luma(p.background) < 120;
  const line = dark ? '#160024' : p.ink;

  const pad = stacked ? W * 0.075 : W * 0.055;
  const floor = Math.round(H * (stacked ? 0.485 : strip ? 0.87 : 0.86));
  const s = (floor * (stacked ? 0.92 : strip ? 0.93 : 0.92)) / 590;
  const cx = stacked ? W * 0.62 : strip ? W * 0.82 : W * 0.765;
  const colW = stacked ? W - pad * 2 : strip ? W * 0.58 : cx - 262 * s - pad - W * 0.015;
  // Wide faces need a smaller size to keep the same line breaks.
  const wide = ['syne', 'unbounded', 'dela', 'rubikmono', 'climate', 'archivo', 'bungee'].includes(p.font) ? 0.72 : 1;
  const base = stacked ? W * 0.088 : Math.min(H * (strip ? 0.18 : 0.14), colW * (strip ? 0.09 : 0.125));
  const head = base * wide;
  const small = Math.max(base * (strip ? 0.31 : 0.32), 14);
  const paper = dark ? '#FBEFFF' : '#FFFDF8';
  const topics = p.topics.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 3);
  const cw = 24;

  // Scene units: floor at y = 0, one unit = s px, x = 0 at cx.
  const left = -cx / s - 40;
  const tangle: Pt[] = [[62, -452], [36, -432], [-4, -424], ...knot(-70, -506, 92).reverse(), [-44, -414], [-66, -384], [-70, -330]];
  const out: Pt[] = [[60, -60], [40, -26], [6, -15], [left, -15]];
  const bubble = 'M-150-338H150A52 52 0 0 1 202-286V-150A52 52 0 0 1 150-98H-62L-146-46L-132-98H-150A52 52 0 0 1-202-150V-286A52 52 0 0 1-150-338Z';
  const at = (x: number, y: number) => ({ left: cx + x * s, top: floor + y * s });

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.background, color: p.ink, fontFamily: FONTS.sora }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          {/* Squiggle laminate */}
          <pattern id="hc-lam" width="96" height="84" patternUnits="userSpaceOnUse" patternTransform={`scale(${s * 1.05})`}>
            <g fill="none" stroke={dark ? p.accent2 : p.ink} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity={dark ? 0.4 : 0.16}>
              <path d="M8 22l9-9 8 10 9-9" />
              <path d="M58 14l5 11 11-4 4 12" />
              <path d="M22 62l11-6 4 12 12-5" />
              <path d="M72 60l-3 12 12 1-2 10" />
            </g>
          </pattern>
          <pattern id="hc-floor" width="92" height="60" patternUnits="userSpaceOnUse" patternTransform={`translate(0 ${floor}) scale(${s * 0.95})`}>
            <g fill="none" stroke={dark ? p.accent2 : p.background} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 28l8-9 8 9 8-9" />
              <path d="M58 44l9-6 5 10 10-5" />
              <path d="M62 8l4 8 9-3" />
            </g>
          </pattern>
        </defs>
        {/* Floor slab */}
        <rect x={0} y={floor} width={W} height={stacked ? H * 0.03 : H - floor} fill={line} />
        {!stacked && <rect x={0} y={floor} width={W} height={H - floor} fill="url(#hc-floor)" />}
        <g transform={`translate(${cx} ${floor}) scale(${s})`}>
          <path d="M-262 0V-328A262 262 0 0 1 262-328V0Z" fill={p.surface} />
        </g>
        <path d={`M${cx - 262 * s} ${floor}V${floor - 328 * s}A${262 * s} ${262 * s} 0 0 1 ${cx + 262 * s} ${floor - 328 * s}V${floor}Z`} fill="url(#hc-lam)" />

        <g transform={`translate(${cx} ${floor}) scale(${s})`} strokeLinejoin="round">
          {/* Outlet drum: the cord leaves here, straight */}
          <g stroke={line} strokeWidth="6">
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x="24" y={-100 + i * 25} width="112" height="25" fill={i % 2 ? '#FFF6E9' : line} />
            ))}
          </g>
          <Cord pts={smooth(out, 26)} w={cw} color={p.accent} ink={line} />
          <rect x="24" y="-100" width="112" height="50" fill={line} />
          <rect x="27" y="-78" width="106" height="24" fill="#FFF6E9" />
          {/* Wedge and ball that hold the bubble up */}
          <path d="M150 0L176-98H232L206 0Z" fill={p.accent} stroke={line} strokeWidth="6" />

          {/* Bubble with a hard shadow */}
          <path d={bubble} transform="translate(13 13)" fill={line} />
          <path d={bubble} fill={p.accent2} stroke={line} strokeWidth="7" />

          {/* Knot, then the funnel it drops into */}
          <Cord pts={smooth(tangle, 7)} w={cw} color={p.accent} ink={line} />
          <path d="M-134-402H-6L-32-338H-108Z" fill={p.pop} stroke={line} strokeWidth="6" />
          <path d="M-107-402L-94-338M-79-402L-76-338M-52-402L-58-338M-28-402L-42-338" stroke={line} strokeWidth="6" />
          <rect x="-144" y="-412" width="148" height="16" rx="3" fill={line} />

          {/* Tick */}
          <circle cx="190" cy="-112" r="46" fill={line} transform="translate(6 6)" />
          <circle cx="190" cy="-112" r="46" fill={p.pop} stroke={line} strokeWidth="6" />
          <path d="M168-112L185-94L214-130" fill="none" stroke={line} strokeWidth="12" strokeLinecap="square" strokeLinejoin="miter" />
        </g>
      </svg>

      {/* Question tag, held beside the knot */}
      {p.question && (
        <div style={{ position: 'absolute', right: W - (cx + 268 * s), top: floor - 512 * s, maxWidth: 250 * s, padding: `${9 * s}px ${15 * s}px`, background: paper, color: line, border: `${5 * s}px solid ${line}`, boxShadow: `${7 * s}px ${7 * s}px 0 ${line}`, fontWeight: 600, fontSize: 25 * s, lineHeight: 1.12, rotate: '4deg' }}>
          {p.question}
        </div>
      )}
      {/* The answer, set level */}
      <div style={{ position: 'absolute', ...at(-172, -318), width: 340 * s, height: 200 * s, display: 'flex', flexDirection: 'column', justifyContent: 'center', color: line }}>
        <div style={{ fontFamily: FONTS.majormono, fontSize: 25 * s, letterSpacing: '-0.05em', whiteSpace: 'nowrap', marginBottom: 10 * s, fontWeight: 400, WebkitTextStroke: `${0.9 * s}px ${line}` }}>{p.answerLabel}</div>
        <div style={{ ...displayFace(p.font), fontSize: (p.answer.length > 34 ? 36 : 44) * s * wide, lineHeight: 1.06, letterSpacing: '-0.02em' }}>{p.answer}</div>
      </div>

      {/* Copy */}
      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          top: stacked ? floor + H * 0.03 : 0,
          height: stacked ? H - floor - H * 0.03 : floor - 20 * s,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        {/* On the square the name moves up beside the knot, where there is room. */}
        <div style={{ display: 'flex', alignItems: 'center', gap: small * 0.7, ...(stacked ? { position: 'absolute' as const, left: 0, top: -floor - H * 0.03 + pad, width: W * 0.2, lineHeight: 1.3 } : {}) }}>
          {p.logo && <img src={p.logo} alt="" style={{ height: small * 1.9, objectFit: 'contain' }} />}
          <span style={{ fontFamily: FONTS.majormono, fontSize: small * 0.95, WebkitTextStroke: `0.4px ${p.ink}` }}>{p.eyebrow}</span>
        </div>
        <div style={{ ...displayFace(p.font), fontSize: head, lineHeight: 0.98, letterSpacing: '-0.035em', marginTop: small * 0.65, textWrap: 'balance' }}>{p.headline}</div>
        <div style={{ display: 'flex', alignItems: 'stretch', marginTop: small * (strip ? 0.95 : 1.25), maxWidth: strip ? colW * 0.72 : colW * 0.98, border: `${Math.max(2, small * 0.14)}px solid ${line}`, background: paper, boxShadow: `${small * 0.3}px ${small * 0.3}px 0 ${dark ? p.accent2 : line}`, color: line }}>
          <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: small * 0.5, padding: `${small * 0.66}px ${small * 0.75}px`, fontSize: small * 0.92 }}>
            <svg viewBox="0 0 24 24" width={small * 1.15} height={small * 1.15} fill="none" stroke={line} strokeWidth="3.2" style={{ flex: 'none' }}>
              <circle cx="10" cy="10" r="7" />
              <path d="M15.5 15.5L22 22" />
            </svg>
            <span style={{ opacity: 0.78, lineHeight: 1.4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.placeholder}</span>
          </div>
          {p.button && <div style={{ display: 'flex', alignItems: 'center', padding: `0 ${small * 1.05}px`, background: p.accent, borderLeft: `${Math.max(2, small * 0.14)}px solid ${line}`, fontWeight: 800, fontSize: small * 0.92 }}>{p.button}</div>}
        </div>
        {!strip && topics.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: small * 0.55, marginTop: small * 1.05, fontSize: small * 0.8, fontWeight: 600 }}>
            {topics.map((t) => (
              <span key={t} style={{ padding: `${small * 0.32}px ${small * 0.6}px`, border: `${Math.max(1.5, small * 0.09)}px solid ${hexA(p.ink, 0.9)}`, background: p.surface, whiteSpace: 'nowrap' }}>{t}</span>
            ))}
          </div>
        )}
      </div>
      <Grain opacity={0.12} />
    </div>
  );
}
