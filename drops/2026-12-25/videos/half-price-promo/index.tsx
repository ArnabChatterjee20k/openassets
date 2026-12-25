import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Grain, clamp, displayFace, ease, keys, mix, prog, rand, tempo } from '@/kit';
import { Cord, even, morph, smooth, type Pt } from './cord';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Half-Price Promo',
  category: 'promo',
  description: 'Story-format sale spot for a software plan: questions pile up, a cord is pulled straight and the pile snaps into a solved list. Then the discount, old and new price, and a coupon code land on the beat.',
  tags: ['promo', 'sale', 'discount', 'saas', 'coupon', 'story', 'vertical'],
};

const FPS = 60;
const T = tempo(FPS, 120); // beat = 30 frames, bar = 120
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  count: num(10, 999, 1, 'Pile-up number').default(312),
  problem: text('Problem').default('open tickets?'),
  fix: text('Fix').default('Straighten them out.'),
  questions: text('Questions, split with |').default("Where's my refund??|It says error 403|Wrong size, help|Is anyone there?|Cancel my order!!"),
  solved: text('Solved label').default('solved'),
  screenshot: image('App screenshot (optional)').default(''),
  eyebrow: text('Offer name').default('new year offer'),
  discount: text('Discount').default('50%'),
  off: text('Discount word').default('off'),
  terms: text('Terms').default('your first 3 months'),
  oldPrice: text('Old price').default('$29'),
  newPrice: text('New price').default('$14.50'),
  unit: text('Price unit').default('per agent, per month'),
  code: text('Code').default('STRAIGHT50'),
  ends: text('Deadline').default('Ends January 31'),
  url: text('Link').default('unknot.help'),
  font: font('Headline font').default('chakra'),
  background: color().default('#FFF6E9'),
  surface: color('Laminate').default('#FFE3D3'),
  ink: color('Ink').default('#1A1A2E'),
  accent: color('Cord & stage').default('#FF6F91'),
  accent2: color('Solved').default('#00B3A4'),
  pop: color('Price & ticket').default('#FFC93C'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  riso: { font: 'syne', background: '#F4EFE6', surface: '#EAE2D3', ink: '#1F2A6B', accent: '#FF7CC8', accent2: '#5CB4E8', pop: '#FFE800' },
  citrus: { font: 'bricolage', background: '#FFF8E1', surface: '#FFE9A8', ink: '#1C2B1A', accent: '#FF8A1F', accent2: '#4CC46A', pop: '#FFE14D' },
  'annual-plan': { count: 48, problem: 'tabs open?', fix: 'Try one inbox.', questions: 'Which spreadsheet?|Who replied to Ana?|Is this one paid?|Lost the thread|Check the other inbox', eyebrow: 'annual plan', discount: '30%', terms: 'when you pay yearly', oldPrice: '$348', newPrice: '$244', unit: 'per agent, per year', code: 'YEARLY30', ends: 'Ends February 14', accent: '#00B3A4', accent2: '#FF6F91' },
  'mid-century': { background: '#F4E9D8', surface: '#E6D3B3', ink: '#2E2A24', accent: '#E07B4C', accent2: '#5FA69F', pop: '#F0C25C' },
};

type P = z.infer<typeof schema>;
const W = video.width, H = video.height;
const [B2, B3, B4, B5, END] = [1, 2, 3, 4, 5].map((n) => T.bars(n));

const SCATTER = [[-110, 670, -7], [90, 870, 5], [-70, 1080, 4], [110, 1275, -6], [-80, 1480, 7]];

/** Squiggle laminate, drifting slowly so holds stay alive. */
function Laminate({ id, c, bg, opacity, y }: { id: string; c: string; bg: string; opacity: number; y: number }) {
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <pattern id={id} width="216" height="190" patternUnits="userSpaceOnUse" patternTransform={`translate(${y * 0.3} ${y})`}>
          <g fill="none" stroke={c} strokeOpacity={opacity} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 50l20-20 18 22 20-20M130 32l11 25 25-9 9 27M50 140l25-14 9 27 27-11M164 136l-7 27 27 2-4 18" />
          </g>
        </pattern>
      </defs>
      <rect width={W} height={H} fill={bg} />
      <rect width={W} height={H} fill={`url(#${id})`} />
    </svg>
  );
}

/** One question: thrown on the pile, then filed as a solved row. */
function Question({ q, i, frame, p }: { q: string; i: number; frame: number; p: P }) {
  const at = i * T.beats(0.5);
  const land = prog(frame, at, 14, ease.backOut);
  const file = prog(frame, B2 + i * 3, 26, ease.out);
  const tick = prog(frame, B2 + 30 + i * T.beats(0.25), 14, ease.backOut);
  const [dx, y, r] = SCATTER[i];
  const jitter = frame < B2 ? Math.sin(frame / 5 + i * 2) * 2.2 * land : 0;
  const w = mix(Math.min(860, 170 + q.length * 30), 880, file);
  const done = clamp(tick);
  const bg = [p.accent, p.surface, p.pop, p.surface, p.accent][i];
  return (
    <div
      style={{
        position: 'absolute',
        left: W / 2 + mix(dx, 0, file) - w / 2,
        top: mix(y, 660 + i * 200, file) + (1 - land) * -160,
        width: w,
        height: 146,
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        gap: 26,
        padding: '0 34px',
        rotate: `${mix(r + jitter, 0, file)}deg`,
        scale: String(mix(1.25, 1, land)),
        opacity: clamp(land * 3),
        background: file > 0.4 ? p.background : bg,
        border: `7px solid ${p.ink}`,
        boxShadow: `12px 12px 0 ${p.ink}`,
        fontFamily: FONTS.sora,
        fontWeight: 600,
        fontSize: 46,
        whiteSpace: 'nowrap',
        color: p.ink,
      }}
    >
      <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'clip', opacity: mix(1, 0.62, done) }}>{q}</span>
      {file > 0 && (
        <span style={{ display: 'flex', alignItems: 'center', gap: 14, scale: String(tick), opacity: done, background: p.accent2, border: `5px solid ${p.ink}`, padding: '10px 18px', fontWeight: 800, fontSize: 34 }}>
          <svg width="34" height="30" viewBox="0 0 34 30"><path d="M3 15L13 25L31 4" fill="none" stroke={p.ink} strokeWidth="7" /></svg>
          {p.solved}
        </span>
      )}
    </div>
  );
}

export default function HalfPricePromo(p: P) {
  const frame = useCurrentFrame();
  const questions = p.questions.split('|').map((q) => q.trim()).filter(Boolean).slice(0, 5);

  // ---- Cord: scribbled over the pile, then yanked straight under the headline.
  const N = 190;
  const mess = even(
    smooth(
      Array.from({ length: 90 }, (_, i): Pt => {
        const a = (i / 89) * Math.PI * 2;
        return [W / 2 + Math.sin(a * 3 + 0.6) * 430 + Math.sin(a * 7) * 40, 1110 + Math.sin(a * 4 + 0.2) * 440 + Math.cos(a * 5) * 70];
      }),
      16,
    ),
    N,
  );
  const straight = Array.from({ length: N + 1 }, (_, i): Pt => [-60 + (i / N) * (W + 120), 566]);
  const drawn = prog(frame, T.beats(1.5), T.beats(2.4), ease.inOutSoft);
  const yank = prog(frame, B2 - 4, 26, ease.snap);
  const twang = frame > B2 + 8 ? Math.exp(-(frame - B2 - 8) / 14) * Math.sin((frame - B2 - 8) * 0.9) * 26 : 0;
  const cord = morph(mess, straight, yank)
    .slice(0, Math.max(2, Math.round(drawn * N) + 1))
    .map(([x, y]): Pt => [x, y + twang * Math.sin((x / W) * Math.PI)]);

  // ---- Stage 2: the cord swells into a full pink stage on the downbeat of bar 3.
  const swell = prog(frame, B3 - 12, 16, ease.in);
  const stage = frame >= B3 + 4;
  const slam = prog(frame, B3, 12, ease.in);
  const hit = B3 + 12;
  const shake = frame >= hit ? Math.exp(-(frame - hit) / 7) * 22 : 0;
  const lift = prog(frame, B4 - 10, 34, ease.inOut); // discount moves up for the price
  const strike = prog(frame, B4 + T.beats(1), 12, ease.inOut);
  const drop = prog(frame, B4 + T.beats(2) - 9, 9, ease.in);
  const landed = B4 + T.beats(2);
  const thud = frame >= landed ? Math.exp(-(frame - landed) / 6) * 12 : 0;
  const ticket = prog(frame, B5, 26, ease.out);
  const cta = prog(frame, B5 + T.beats(1), 18, ease.backOut);
  const bye = prog(frame, END - 20, 20, ease.in);

  const n = Math.round(p.count * prog(frame, 0, T.beats(3), ease.outSoft));
  const flip = prog(frame, B2, 18, ease.out);
  const big = displayFace(p.font);
  const pct = (p.discount.length > 3 ? 350 : 440) * (['syne', 'unbounded', 'dela', 'rubikmono', 'climate', 'archivo', 'bungee'].includes(p.font) ? 0.72 : 1);
  const wideFace = ['syne', 'unbounded', 'dela', 'rubikmono', 'climate', 'archivo', 'bungee'].includes(p.font) ? 0.74 : 1;
  // Fit by estimated advance per character, so wide faces and long strings stay on their boards.
  const price = Math.min(252, 770 / (Math.max(1, p.newPrice.length) * (wideFace < 1 ? 0.8 : 0.52)));
  const codeSize = Math.min(100, 575 / (Math.max(1, p.code.length) * (wideFace < 1 ? 1.08 : 0.655)));

  return (
    <AbsoluteFill style={{ background: p.background, color: p.ink, overflow: 'hidden', fontFamily: FONTS.sora }}>
      {!stage && (
        <AbsoluteFill>
          <Laminate id="hp-a" c={p.ink} bg={p.background} opacity={0.1} y={frame * 0.7} />
          {/* Headline: the count climbs, then flips to the fix */}
          <div style={{ position: 'absolute', left: 100, top: 190, width: 880, height: 330, overflow: 'hidden' }}>
            <div style={{ position: 'absolute', inset: 0, translate: `0 ${-flip * 360}px` }}>
              <div style={{ ...big, fontSize: 236, lineHeight: 0.9, letterSpacing: '-0.05em', fontVariantNumeric: 'tabular-nums' }}>{n}</div>
              <div style={{ ...big, fontSize: 100, lineHeight: 1.02, letterSpacing: '-0.03em' }}>{p.problem}</div>
            </div>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 8, translate: `0 ${(1 - flip) * 360}px`, ...big, fontSize: p.fix.length > 22 ? 118 : 142, lineHeight: 0.94, letterSpacing: '-0.04em' }}>{p.fix}</div>
          </div>
          {p.screenshot && (
            <div style={{ position: 'absolute', left: 100, top: 660, width: 880, height: 900, boxSizing: 'border-box', border: `7px solid ${p.ink}`, boxShadow: `14px 14px 0 ${p.ink}`, background: p.surface, opacity: clamp(prog(frame, B2 + 10, 8)), translate: `0 ${mix(240, 0, prog(frame, B2 + 10, 30))}px`, zIndex: 2, overflow: 'hidden' }}>
              <Img src={p.screenshot} style={{ width: '100%', height: '100%', objectFit: 'cover', scale: String(mix(1.08, 1, prog(frame, B2 + 10, 100))) }} />
            </div>
          )}
          {questions.map((q, i) => (
            <Question key={i} q={q} i={i} frame={frame} p={p} />
          ))}
          <svg width={W} height={H} style={{ position: 'absolute', inset: 0, zIndex: 3 }}>
            {drawn > 0 && <Cord pts={cord} w={30} color={p.accent} ink={p.ink} />}
          </svg>
          <div style={{ position: 'absolute', left: 0, width: W, top: mix(566, 0, swell), height: mix(0, H, swell), background: p.accent, zIndex: 4 }} />
        </AbsoluteFill>
      )}

      {stage && (
        <AbsoluteFill style={{ translate: `${Math.sin(frame * 2.1) * shake * 0.5}px ${Math.cos(frame * 1.7) * shake + thud}px` }}>
          <div style={{ position: 'absolute', inset: -40, background: p.accent }} />
          <Laminate id="hp-b" c={p.ink} bg={p.accent} opacity={0.13} y={-frame * 0.9} />

          {/* Discount: slams in, then makes room for the price */}
          <div style={{ position: 'absolute', left: 0, width: W, top: 250, transformOrigin: '50% 0%', translate: `0 ${mix(330, 0, lift)}px`, scale: String(mix(1, 0.76, lift)) }}>
            <div style={{ position: 'relative', height: 480, scale: String(mix(2.6, 1, slam)), opacity: clamp(slam * 2.5) }}>
              <div style={{ position: 'absolute', width: W, top: 0, textAlign: 'center', ...big, fontSize: pct, lineHeight: 1, letterSpacing: '-0.06em', color: p.background, textShadow: Array.from({ length: 11 }, (_, k) => `${(k + 1) * 2}px ${(k + 1) * 2}px 0 ${p.ink}`).join(','), WebkitTextStroke: `10px ${p.ink}`, paintOrder: 'stroke fill' }}>
                {p.discount}
              </div>
            </div>
            <div style={{ position: 'absolute', right: 96, top: 400, padding: '4px 40px 14px', background: p.accent2, border: `8px solid ${p.ink}`, boxShadow: `12px 12px 0 ${p.ink}`, ...big, fontSize: 124, lineHeight: 1, rotate: `${mix(24, -5, prog(frame, hit + 12, 20, ease.backOut)) + Math.sin(frame / 26) * 1.2}deg`, scale: String(prog(frame, hit + 12, 16, ease.backOut)) }}>
              {p.off}
            </div>
          </div>
          <div style={{ position: 'absolute', left: 100, right: 100, top: 172, display: 'flex', justifyContent: 'center' }}>
            <span style={{ background: p.ink, color: p.background, padding: '14px 28px 18px', fontFamily: FONTS.majormono, fontSize: 48, lineHeight: 1, letterSpacing: '-0.04em', WebkitTextStroke: `1.2px ${p.background}`, scale: `${prog(frame, B3 + T.beats(1), 16, ease.out)} 1` }}>{p.eyebrow}</span>
          </div>
          <div style={{ position: 'absolute', left: 100, width: 880, top: mix(1150, 700, lift), textAlign: 'center', fontWeight: 800, fontSize: 62, letterSpacing: '-0.02em', opacity: prog(frame, B3 + T.beats(2), 14), translate: `0 ${mix(50, 0, prog(frame, B3 + T.beats(2), 24))}px` }}>{p.terms}</div>

          {/* Price board */}
          <div style={{ position: 'absolute', left: 100, width: 880, top: 830, height: 420, boxSizing: 'border-box', background: p.background, border: `8px solid ${p.ink}`, boxShadow: `16px 16px 0 ${p.ink}`, translate: `0 ${mix(1200, 0, prog(frame, B4 - 4, 30, ease.out))}px` }}>
            <div style={{ position: 'absolute', left: 48, top: 18, ...big, fontSize: 92, lineHeight: 1.1 }}>
              {p.oldPrice}
              <div style={{ position: 'absolute', left: -14, right: -14, top: '50%', height: 16, background: p.accent2, rotate: '-8deg', transformOrigin: '0 50%', scale: `${strike} 1` }} />
            </div>
            <div style={{ position: 'absolute', left: 44, bottom: 14, ...big, fontSize: price, lineHeight: 1, letterSpacing: '-0.055em', whiteSpace: 'nowrap', transformOrigin: '0 100%', scale: String(mix(1.7, 1, drop)), opacity: clamp(drop * 2) }}>{p.newPrice}</div>
            <div style={{ position: 'absolute', right: 40, top: 38, fontSize: 44, letterSpacing: '-0.02em', fontWeight: 600, opacity: prog(frame, landed + 8, 16) }}>{p.unit}</div>
          </div>
          {/* Sparks where the price lands: the only burst in the film */}
          <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
            {Array.from({ length: 14 }, (_, i) => {
              const u = prog(frame, landed, 34 + rand(i) * 14, ease.out);
              if (u <= 0 || u >= 1) return null;
              const side = i % 2 ? 1 : -1;
              const x = W / 2 + side * (420 + u * (60 + rand(i * 3.3) * 160));
              const y = 1060 + (rand(i * 7.1) - 0.5) * 380 - u * 120;
              return <rect key={i} x={x - 16} y={y - 16} width={32} height={32} fill={i % 3 ? p.pop : p.accent2} stroke={p.ink} strokeWidth={6} transform={`rotate(${u * 220 * side} ${x} ${y}) `} opacity={u > 0.85 ? (1 - u) / 0.15 : 1} />;
            })}
          </svg>

          {/* Coupon: a ticket stub on a striped shelf */}
          <div style={{ position: 'absolute', left: 100, width: 880, top: 1330, translate: `${mix(1100, 0, ticket)}px 0`, rotate: `${Math.sin(frame / 34) * 0.7}deg` }}>
            <svg width="904" height="220" viewBox="0 0 904 220" style={{ position: 'absolute', overflow: 'visible' }}>
              {[14, 0].map((d) => (
                <path key={d} transform={`translate(${d} ${d})`} d="M4 4H876V72A34 34 0 0 0 876 140V206H4V140A34 34 0 0 0 4 72Z" fill={d ? p.ink : p.pop} stroke={p.ink} strokeWidth="8" strokeLinejoin="round" />
              ))}
              <path d="M214 18V196" stroke={p.ink} strokeWidth="7" strokeDasharray="16 14" />
            </svg>
            <div style={{ position: 'absolute', left: 56, top: 66, width: 150, fontFamily: FONTS.majormono, fontSize: 44, lineHeight: 1.7, WebkitTextStroke: `1px ${p.ink}` }}>code</div>
            <div style={{ position: 'absolute', left: 226, width: 600, top: 47, textAlign: 'center', ...big, fontSize: codeSize, whiteSpace: 'nowrap', lineHeight: `${110}px`, letterSpacing: '-0.02em' }}>{p.code}</div>
          </div>
          <div style={{ position: 'absolute', left: 100, width: 880, top: 1592, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 40, lineHeight: 1.1, opacity: clamp(cta * 2), scale: String(mix(0.86, 1, cta)) }}>
            <span style={{ fontWeight: 800, fontSize: 44, letterSpacing: '-0.02em' }}>{p.ends}</span>
            <span style={{ background: p.ink, color: p.background, padding: '26px 38px 30px', ...big, fontSize: 56, lineHeight: 1, scale: String(1 + Math.max(0, Math.sin(((frame - B5) / T.beats(2)) * Math.PI * 2)) * 0.03) }}>{p.url}</span>
          </div>
          {/* The answer: one straight cord along the floor */}
          <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
            <Cord pts={even([[-60 - ((frame * 1.2) % 25.5), 1776], [W + 80, 1776]], 60)} w={30} color={p.background} ink={p.ink} />
          </svg>
        </AbsoluteFill>
      )}

      {/* Exit: the first scene's cream drops back over, so the story loops */}
      <div style={{ position: 'absolute', left: 0, width: W, top: 0, height: H * bye, background: p.background, borderBottom: bye > 0 ? `10px solid ${p.ink}` : undefined }} />
      <AbsoluteFill style={{ background: p.background, opacity: keys(frame, [hit - 1, hit, hit + 9], [0, 0.7, 0], ease.linear) }} />
      <Grain opacity={0.1} frame={frame} />
    </AbsoluteFill>
  );
}
