import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Grain, clamp, displayFace, ease, mix, prog, tempo } from '@/kit';
import { Cord, even, knottedLine, morph, type Pt } from './cord';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Customer Quote',
  category: 'quote',
  description: 'Square testimonial for a feed post: a typing bubble opens into the quote, a knotted cord is pulled straight to reveal the punchline, then the customer and their star rating arrive.',
  tags: ['quote', 'testimonial', 'review', 'customer', 'stars', 'square', 'social'],
};

const FPS = 60;
const T = tempo(FPS, 120); // beat = 30 frames, bar = 120
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  quote: textarea('Quote').default('We cleared 312 tickets before lunch.'),
  punch: text('Punchline').default('Nobody cried.'),
  name: text('Customer').default('Dana Okafor'),
  role: text('Role & company').default('Head of Support, Fernway Bikes'),
  stars: num(0, 5, 1, 'Stars').default(5),
  portrait: image('Portrait (optional)').default(''),
  logo: image('Logo (optional)').default(''),
  font: font('Quote font').default('chakra'),
  background: color('Background').default('#00B3A4'),
  card: color('Bubble').default('#FFF6E9'),
  ink: color('Ink').default('#1A1A2E'),
  accent: color('Cord').default('#FF6F91'),
  pop: color('Stars').default('#FFC93C'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  pink: { background: '#FF8FAA', accent: '#00B3A4', quote: 'Our first reply used to take nine hours.', punch: 'Now it takes four.', name: 'Tomás Rey', role: 'Owner, Casa Rey Ceramics' },
  riso: { font: 'syne', background: '#5CB4E8', card: '#F4EFE6', ink: '#1F2A6B', accent: '#FF48B0', pop: '#FFE800' },
  'mid-century': { font: 'bricolage', background: '#D96C3D', card: '#F4E9D8', ink: '#2E2A24', accent: '#2C9A8F', pop: '#E9B44C', quote: 'I stopped answering email in the bath.', punch: 'My wife noticed.', name: 'Henrik Lund', role: 'Founder, Lund Lamps' },
  'no-stars': { stars: 0, background: '#FFC93C', accent: '#FF6F91', quote: 'Customers write back to say thank you.', punch: 'To a help desk.', name: 'Aiko Mori', role: 'CX Lead, Paper & Pine' },
};

type P = z.infer<typeof schema>;
const W = video.width, H = video.height;
const [B2, B3, B4, B5, END] = [1, 2, 3, 4, 5].map((n) => T.bars(n));
const PULL = B3 + T.beats(1); // the knot is pulled on beat 2 of bar 3

/** Speech bubble outline for any box, with the tail near its lower left corner. */
function bubblePath(x: number, y: number, w: number, h: number, r: number, tail: number) {
  const b = y + h, tx = x + Math.min(w * 0.2, 120);
  return `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${b - r}A${r} ${r} 0 0 1 ${x + w - r} ${b}H${tx + 92}L${tx - 14} ${b + tail}L${tx + 14} ${b}H${x + r}A${r} ${r} 0 0 1 ${x} ${b - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
}

export default function CustomerQuote(p: P) {
  const frame = useCurrentFrame();
  const face = displayFace(p.font);

  const pop = prog(frame, 0, 22, ease.backOut);
  const open = prog(frame, B2 - 6, 26, ease.out) * (1 - prog(frame, END - 44, 22, ease.inOut));
  const gone = prog(frame, END - 14, 14, ease.in);
  const up = prog(frame, B4 - 8, 32, ease.inOut) * (1 - prog(frame, END - 48, 24, ease.inOut));
  const content = 1 - prog(frame, END - 44, 7, ease.linear);

  // Bubble box: typing size → quote size. It sits centred until the customer arrives.
  const bw = mix(430, 920, open), bh = mix(236, 664, open);
  const bx = W / 2 - bw / 2;
  const by = mix(410, mix(178, 84, up), open);
  const breathe = Math.sin(frame / 32) * 3;

  // Cord, in card space.
  const N = 130;
  const lineY = by + 596;
  const tied = even(knottedLine(150, 930, lineY, 540, 92), N);
  const level = Array.from({ length: N + 1 }, (_, i): Pt => [150 + (i / N) * 780, lineY]);
  const drawn = prog(frame, B3 - 22, 40, ease.inOutSoft);
  const strain = frame > B3 + 14 && frame < PULL ? Math.sin(frame * 1.7) * 3 : 0;
  const pull = prog(frame, PULL, 18, ease.snap);
  const twang = frame > PULL + 8 ? Math.exp(-(frame - PULL - 8) / 12) * Math.sin((frame - PULL - 8) * 0.85) * 20 : 0;
  const cord = morph(tied, level, pull)
    .slice(0, Math.max(2, Math.round(drawn * N) + 1))
    .map(([x, y]): Pt => [x + strain, y + twang * Math.sin(((x - 150) / 780) * Math.PI)]);

  const words = p.quote.split(' ').filter(Boolean);
  const wideFace = ['syne', 'unbounded', 'dela', 'rubikmono', 'climate', 'archivo', 'bungee'].includes(p.font) ? 0.74 : 1;
  const qSize = (p.quote.length > 90 ? 62 : p.quote.length > 58 ? 78 : 96) * wideFace;
  const pSize = Math.min(124, 780 / (Math.max(6, p.punch.length) * (wideFace < 1 ? 0.83 : 0.55)));
  const initials = p.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
  const who = prog(frame, B4, 26, ease.out);
  const starAt = (i: number) => B4 + T.beats(1) + i * T.beats(0.5);

  /** Typing dots hop on the beat, one after another. */
  const hop = (i: number) => {
    const u = (((frame - i * T.beats(0.5)) / T.beats(2)) % 1 + 1) % 1;
    return u < 0.32 && frame > i * T.beats(0.5) ? Math.sin((u / 0.32) * Math.PI) * -58 : 0;
  };
  const dots = clamp(1 - open * 3);

  return (
    <AbsoluteFill style={{ background: p.background, color: p.ink, overflow: 'hidden', fontFamily: FONTS.sora }}>
      {/* Squiggle laminate, always drifting */}
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <pattern id="cq-lam" width="216" height="190" patternUnits="userSpaceOnUse" patternTransform={`translate(${frame * 0.4} ${-frame * 0.6})`}>
            <g fill="none" stroke={p.ink} strokeOpacity="0.17" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 50l20-20 18 22 20-20M130 32l11 25 25-9 9 27M50 140l25-14 9 27 27-11M164 136l-7 27 27 2-4 18" />
            </g>
          </pattern>
        </defs>
        <rect width={W} height={H} fill="url(#cq-lam)" />
      </svg>

      <AbsoluteFill style={{ scale: String(pop * (1 - gone)), transformOrigin: '50% 49%', translate: `0 ${breathe}px` }}>
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }} strokeLinejoin="round">
          <path d={bubblePath(bx, by, bw, bh, mix(70, 56, open), mix(72, 66, open))} transform="translate(18 18)" fill={p.ink} stroke={p.ink} strokeWidth="8" />
          <path d={bubblePath(bx, by, bw, bh, mix(70, 56, open), mix(72, 66, open))} fill={p.card} stroke={p.ink} strokeWidth="9" />
          {dots > 0 && (
            <g stroke={p.ink} strokeWidth="8" opacity={dots} transform={`translate(540 ${by + bh / 2 + 6})`}>
              <circle cx={-112} cy={hop(0)} r="40" fill={p.accent} />
              <rect x={-37} y={hop(1) - 37} width="74" height="74" fill={p.background} transform={`rotate(${hop(1) * 1.55} 0 ${hop(1)})`} />
              <path d={`M112 ${hop(2) - 44}L158 ${hop(2) + 38}H66Z`} fill={p.pop} />
            </g>
          )}
        </svg>

        {frame >= B2 - 6 && (
          <AbsoluteFill style={{ opacity: content }}>
            {/* Quote mark: two cut wedges, not a font glyph */}
            <svg width="130" height="86" viewBox="0 0 130 86" style={{ position: 'absolute', left: 140, top: by + 44, scale: String(prog(frame, B2 + 4, 20, ease.backOut)), transformOrigin: '0 100%' }}>
              <path d="M8 80V38L32 6H54L42 38H54V80ZM72 80V38L96 6H118L106 38H118V80Z" fill={p.accent} stroke={p.ink} strokeWidth="7" strokeLinejoin="round" />
            </svg>
            {p.logo && <Img src={p.logo} style={{ position: 'absolute', right: 140, top: by + 48, height: 74, maxWidth: 300, objectFit: 'contain', opacity: prog(frame, B2 + 10, 20) }} />}
            <div style={{ position: 'absolute', left: 146, width: 800, top: by + 150, ...face, fontSize: qSize, lineHeight: 1.02, letterSpacing: '-0.035em' }}>
              {words.map((w, i) => {
                const t = prog(frame, B2 + 2 + i * 7, 20, ease.out);
                return (
                  <span key={i} style={{ display: 'inline-block', marginRight: '0.24em', opacity: clamp(t * 2), translate: `0 ${(1 - t) * 46}px`, rotate: `${(1 - t) * 5}deg` }}>
                    {w}
                  </span>
                );
              })}
            </div>
            {/* The punchline rises out of the cord as it snaps straight */}
            <div style={{ position: 'absolute', left: 146, width: 820, top: by + 596 - 22 - pSize * 1.16, height: pSize * 1.16, overflow: 'hidden' }}>
              <div style={{ ...face, fontSize: pSize, lineHeight: 1.16, letterSpacing: '-0.04em', whiteSpace: 'nowrap', translate: `0 ${(1 - prog(frame, PULL + 6, 24, ease.out)) * 110}%` }}>{p.punch}</div>
            </div>
            <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>{drawn > 0 && <Cord pts={cord} w={22} color={p.accent} ink={p.ink} />}</svg>
          </AbsoluteFill>
        )}
      </AbsoluteFill>

      {/* Customer */}
      {frame >= B4 && (
        <div style={{ position: 'absolute', left: 84, top: 836, width: 912, height: 180, translate: `0 ${mix(300, 0, who) + prog(frame, END - 66, 24, ease.in) * 320}px`, display: 'flex', alignItems: 'center', gap: 40 }}>
          <div style={{ width: 172, height: 172, flex: 'none', boxSizing: 'border-box', border: `8px solid ${p.ink}`, boxShadow: `12px 12px 0 ${p.ink}`, background: p.accent, overflow: 'hidden', display: 'grid', placeItems: 'center' }}>
            {p.portrait ? <Img src={p.portrait} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ ...face, fontSize: wideFace < 1 ? 52 : 88, letterSpacing: '-0.04em', lineHeight: 1 }}>{initials}</span>}
          </div>
          {/* Solid ground behind the words, so the laminate never runs through them */}
          <div style={{ minWidth: 0, background: p.background, padding: '6px 24px 2px 0' }}>
            <div style={{ ...face, fontSize: 60 * wideFace, lineHeight: 1, letterSpacing: '-0.03em' }}>{p.name}</div>
            <div style={{ fontWeight: 600, fontSize: Math.min(44, 672 / (p.role.length * 0.56)), letterSpacing: '-0.02em', lineHeight: 1.25, marginTop: 4, whiteSpace: 'nowrap' }}>{p.role}</div>
            {p.stars > 0 && (
              <svg width="330" height="62" viewBox="0 0 330 62" style={{ marginTop: 6, overflow: 'visible', display: 'block' }}>
                {Array.from({ length: p.stars }, (_, i) => {
                  const s = prog(frame, starAt(i), 16, ease.backOut);
                  const wavePop = frame > B5 ? Math.max(0, Math.sin(((frame - B5) / T.beats(2)) * Math.PI * 2 - i * 0.7)) * 0.16 : 0;
                  const d = Array.from({ length: 10 }, (_, k) => {
                    const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? 12.5 : 27;
                    return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
                  }).join('L');
                  return <path key={i} d={`M${d}Z`} transform={`translate(${30 + i * 64} 33) rotate(${(1 - s) * -70}) scale(${s * (1 + wavePop)})`} fill={p.pop} stroke={p.ink} strokeWidth="6" strokeLinejoin="round" />;
                })}
              </svg>
            )}
          </div>
        </div>
      )}
      <Grain opacity={0.1} frame={frame} />
    </AbsoluteFill>
  );
}
