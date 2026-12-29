import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, WordsIn, clamp, displayFace, ease, keys, mix, prog, shade, tempo } from '@/kit';
import { Specs } from './specs';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Second Pair Promo',
  category: 'promo',
  description: 'Story promo built on the optician’s question: a test lens clicks a giant 1 into focus, then a 2, then red floods the frame with “Both.” Two priced frames, dates and a button follow.',
  tags: ['promo', 'sale', 'eyewear', 'optician', 'half price', 'story'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120.
const T = tempo(60, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: 60, durationInFrames: T.bars(5) };

export const schema = z.object({
  brand: text('Brand').default('Unsquint'),
  label: text('Label').default('Second Pair Week'),
  askOne: text('First question').default('Better with one?'),
  askTwo: text('Second question').default('Or with two?'),
  answer: text('Answer').default('Both.'),
  offer: text('Offer').default('The second pair is half price.'),
  item1: text('First pair').default('No. 4 Round'),
  price1: text('First price').default('$145'),
  item2: text('Second pair').default('No. 7 Square'),
  price2: text('Second price').default('$72.50'),
  was2: text('Second price before').default('$145'),
  dates: text('Dates').default('11–17 January'),
  cta: text('Button').default('Book at unsquint.example'),
  photo1: image('First pair photo (optional)').default(''),
  photo2: image('Second pair photo (optional)').default(''),
  font: font('Headline font').default('instrument'),
  background: color('Background').default('#F5F5F0'),
  surface: color('Tiles').default('#E6E6E1'),
  ink: color('Text').default('#0A0A0A'),
  accent: color('Signal colour').default('#E3000F'),
  onAccent: color('Text on signal').default('#FFFFFF'),
  frame2: color('Second frame').default('#1B1B1D'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'sun-and-screen': {
    label: 'Sun + Screen', askOne: 'One for indoors?', askTwo: 'One for outdoors?', answer: 'Yes.', offer: 'Add sunglasses for half price.', item1: 'No. 7 Clear', item2: 'No. 4 Sun', price1: '$145', was2: '$165', price2: '$82.50', dates: 'Until 30 June',
    background: '#FFF8E1', surface: '#FFE9A8', ink: '#1C2B1A', accent: '#FF7A00', onAccent: '#1C2B1A', frame2: '#2BB24C',
  },
  'for-two-people': {
    label: 'Bring Someone', askOne: 'A pair for you?', askTwo: 'A pair for them?', offer: 'Bring a friend, split the saving.', dates: '1–14 February', background: '#E9EEF1', surface: '#D3DDE3', ink: '#17242E', accent: '#2F6F8F', frame2: '#E4572E',
  },
  'black-tie': { background: '#0D0D0F', surface: '#1F1F23', ink: '#F3EDE2', accent: '#C9A45C', onAccent: '#0D0D0F', frame2: '#8E8A82', label: 'Gold Edition', price1: '$320', was2: '$320', price2: '$160' },
};

type P = z.infer<typeof schema>;

const W = 1080;
const H = 1920;
const M = 84; // margin
const LENS = { x: 540, y: 850, r: 372 };
const HIT = T.bars(2);
const SHOP = T.bars(3);
const CLOSE = T.bars(4);
const STEPS = [58, 34, 14, 0]; // blur after each click of the dial

/** Blur of the test numeral: steps down on each beat, like lenses dropping in. */
const blurAt = (f: number, start: number) => {
  let b = STEPS[0];
  for (let i = 1; i < STEPS.length; i++) b = mix(b, STEPS[i], prog(f, start + i * T.beat - 3, 9, ease.out));
  return b;
};
const size = (s: string, max: number, w: number, em = 0.42) => Math.min(max, w / Math.max(1, s.length * em));

/** Dark templates need dark glass, or the pale numerals wash out. */
const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1, 7), 16);
  return ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 < 110;
};

/** The optician's test lens: a graduated dial that turns one notch per beat. */
function TestLens({ frame, p }: { frame: number; p: P }) {
  const turns = Array.from({ length: 8 }, (_, i) => prog(frame, i * T.beat - 3, 12, ease.backOut)).reduce((a, b) => a + b, 0);
  const click = Math.exp(-((frame % T.beat) / 7)) * (frame < HIT ? 1 : 0);
  const { x, y, r } = LENS;
  const enter = prog(frame, 0, 26, ease.out);
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      <g transform={`translate(${x} ${y}) scale(${mix(1.25, 1, enter) * (1 + click * 0.012)})`} opacity={clamp(enter * 1.6)}>
        <g transform={`rotate(${turns * 15 - 15})`}>
          {Array.from({ length: 72 }, (_, i) => {
            const big = i % 6 === 0;
            const a = (i * 5 * Math.PI) / 180;
            const a0 = r + 74;
            const a1 = a0 + (big ? 38 : 20);
            return <line key={i} x1={Math.sin(a) * a0} y1={-Math.cos(a) * a0} x2={Math.sin(a) * a1} y2={-Math.cos(a) * a1} stroke={p.ink} strokeWidth={big ? 5 : 2.5} />;
          })}
        </g>
        {/* Fixed pointer, always at the top */}
        <path d={`M-17,${-r - 142}H17L0,${-r - 114}Z`} fill={p.accent} />
        <circle r={r + 26} fill="none" stroke={p.accent} strokeWidth={52} />
        <circle r={r + 41} fill="none" stroke="#FFFFFF" strokeOpacity={0.4} strokeWidth={4} pathLength={100} strokeDasharray="22 78" strokeDashoffset={-54} strokeLinecap="round" />
        <circle r={r + 2} fill="none" stroke={shade(p.accent, -0.4)} strokeWidth={7} />
      </g>
    </svg>
  );
}

/** One loose lens dropping into place, on the beats between the numerals' sharpening. */
function DropLens({ frame, at, p }: { frame: number; at: number; p: P }) {
  const t = prog(frame, at - 14, 14, ease.in);
  const gone = prog(frame, at, 16, ease.out);
  if (frame < at - 14 || gone >= 1) return null;
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
      <circle cx={LENS.x + mix(720, 0, t)} cy={LENS.y} r={LENS.r} fill="#FFFFFF" fillOpacity={0.28 * (1 - gone)} stroke={p.ink} strokeOpacity={0.55 * (1 - gone)} strokeWidth={5} />
    </svg>
  );
}

function Tile({ p, y, h, local, item, price, was, shape, tone, photo, id, frame }: { p: P; y: number; h: number; local: number; item: string; price: string; was?: string; shape: 'round' | 'square'; tone: string; photo: string; id: string; frame: number }) {
  const t = prog(local, 0, 34, ease.out);
  const strike = prog(local, 26, 16, ease.inOut);
  const priceIn = prog(local, was ? 34 : 14, 26, ease.out);
  const sweep = ((frame - SHOP + (was ? 40 : 0)) % 150) / 90;
  return (
    <div style={{ position: 'absolute', left: M, width: W - M * 2, top: y, height: h, translate: `0 ${mix(130, 0, t)}px`, opacity: clamp(t * 1.5) }}>
      <div style={{ position: 'absolute', inset: '0 0 118px 0', background: p.surface, overflow: 'hidden' }}>
        {photo ? (
          <Img src={photo} style={{ width: '100%', height: '100%', objectFit: 'cover', scale: String(mix(1.12, 1.02, prog(local, 0, 240, ease.outSoft))) }} />
        ) : (
          <svg width={W - M * 2} height={h - 118} viewBox={`${-(W - M * 2) / 2} ${-(h - 118) / 2} ${W - M * 2} ${h - 118}`}>
            <defs>
              <filter id={`${id}-sh`} x="-30%" y="-200%" width="160%" height="500%">
                <feGaussianBlur stdDeviation="16" />
              </filter>
            </defs>
            <ellipse cx="0" cy={h * 0.29} rx="300" ry="15" fill="#0A0A0A" opacity="0.28" filter={`url(#${id}-sh)`} />
            <g transform={`translate(0 ${Math.sin(frame / 34 + (was ? 2 : 0)) * 7 - 6}) rotate(${mix(was ? 7 : -7, 0, prog(local, 0, 60, ease.out))}) scale(${mix(0.86, 1, t)})`}>
              <Specs r={136} color={tone} shape={shape} id={id} sweep={sweep} lens={isDark(p.background) ? shade(p.surface, 0.14) : '#FFFFFF'} />
            </g>
          </svg>
        )}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 100, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span style={{ fontFamily: FONTS.familjen, fontWeight: 500, fontSize: 50 }}>{item}</span>
        <span style={{ display: 'flex', alignItems: 'baseline', gap: 26 }}>
          {was && (
            <span style={{ position: 'relative', fontFamily: FONTS.spacemono, fontSize: 44, opacity: 0.7 }}>
              {was}
              <span style={{ position: 'absolute', left: -6, right: -6, top: '54%', height: 5, background: p.ink, transformOrigin: '0 50%', scale: `${strike} 1` }} />
            </span>
          )}
          <span style={{ ...displayFace(p.font, { italic: false }), fontSize: 104, lineHeight: 0.8, letterSpacing: '-0.02em', color: was ? p.accent : p.ink, opacity: clamp(priceIn * 1.5), translate: `0 ${mix(28, 0, priceIn)}px`, filter: priceIn < 1 ? `blur(${(1 - priceIn) * 12}px)` : undefined }}>{price}</span>
        </span>
      </div>
    </div>
  );
}

export default function SecondPairPromo(p: P) {
  const frame = useCurrentFrame();
  const second = frame >= T.bars(1);
  const start = second ? T.bars(1) : 0;
  const blur = blurAt(frame, start);
  const ask = second ? p.askTwo : p.askOne;

  // Red leaves the rim and fills the frame on the downbeat of bar 3.
  const flood = prog(frame, HIT - 8, 26, ease.inOut);
  const paper = prog(frame, SHOP - 6, 34, ease.inOut);
  const close = prog(frame, CLOSE - 4, 32, ease.out);
  const slam = prog(frame, HIT + 2, 24, ease.out);
  const drift = Math.sin(frame / 40);

  const header = (fg: string) => (
    <div style={{ position: 'absolute', left: M, right: M, top: 112, color: fg }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingBottom: 20 }}>
        <span style={{ ...displayFace(p.font, { italic: false }), fontSize: 74, lineHeight: 1, letterSpacing: '-0.015em' }}>{p.brand}</span>
        <span style={{ fontFamily: FONTS.spacemono, fontSize: 38 }}>{p.label}</span>
      </div>
      <div style={{ height: 4, background: fg, transformOrigin: '0 50%', scale: `${prog(frame, 0, 40, ease.inOutSoft)} 1` }} />
    </div>
  );

  return (
    <AbsoluteFill style={{ background: p.background, color: p.ink }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 50% at 50% ${44 + drift * 2}%, ${shade(p.background, isDark(p.background) ? 0.3 : 0.7)} 0%, transparent 70%), linear-gradient(180deg, transparent 55%, ${p.surface} 100%)` }} />

      {/* Bars 1 and 2: the question */}
      {frame < HIT + 20 && (
        <>
          <div style={{ position: 'absolute', left: LENS.x - LENS.r, top: LENS.y - LENS.r, width: LENS.r * 2, height: LENS.r * 2, borderRadius: '50%', overflow: 'hidden', background: shade(p.background, isDark(p.background) ? 0.1 : 0.6) }}>
            <div
              style={{
                position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', ...displayFace(p.font, { italic: false }), fontSize: 760, lineHeight: 1,
                filter: `blur(${blur}px)`, scale: String(1 + blur * 0.0035 + (frame - start) * 0.0004), translate: `${blur * 0.5 * drift}px -34px`,
              }}
            >
              {second ? 2 : 1}
            </div>
          </div>
          {[1, 2, 3, 5, 6, 7].map((b) => (
            <DropLens key={b} frame={frame} at={b * T.beat} p={p} />
          ))}
          <TestLens frame={frame} p={p} />
          <WordsIn text={ask} frame={frame} start={start + 6} stagger={5} rise={36} style={{ position: 'absolute', left: M, right: M, top: 1420, justifyContent: 'center', ...displayFace(p.font), fontSize: size(ask, 164, W - M * 2), lineHeight: 1, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }} />
          {header(p.ink)}
        </>
      )}

      {/* Bar 3: the answer */}
      {flood > 0 && frame < SHOP + 40 && (
        <AbsoluteFill style={{ clipPath: `circle(${mix(LENS.r * 0.2, 1500, flood)}px at ${LENS.x}px ${LENS.y}px)`, background: `radial-gradient(circle at 50% 44%, ${shade(p.accent, 0.08)} 0%, ${p.accent} 45%, ${shade(p.accent, -0.14)} 100%)`, color: p.onAccent }}>
          {header(p.onAccent)}
          <div style={{ position: 'absolute', left: 0, width: W, top: 560, textAlign: 'center', ...displayFace(p.font), fontSize: size(p.answer, 540, W * 0.96, 0.4), lineHeight: 0.9, letterSpacing: '-0.035em', whiteSpace: 'nowrap', scale: String(mix(1.5, 1, slam) + (frame - HIT) * 0.00025), filter: slam < 1 ? `blur(${(1 - slam) * 34}px)` : undefined }}>{p.answer}</div>
          <WordsIn text={p.offer} frame={frame} start={HIT + T.beat} stagger={4} style={{ position: 'absolute', left: M, right: M, top: 1120, justifyContent: 'center', textAlign: 'center', ...displayFace(p.font, { italic: false }), fontSize: size(p.offer, 118, (W - M * 2) * 1.9), lineHeight: 1.02, letterSpacing: '-0.015em' }} />
          {/* Two pairs arrive from either side and stack up */}
          <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
            {[0, 1].map((i) => {
              const t = prog(frame, HIT + 10 + i * 15, 40, ease.out);
              return (
                <g key={i} transform={`translate(${mix(i ? 1700 : -620, i ? 640 : 440, t)} ${1520 + i * 190 + Math.sin(frame / 30 + i * 2) * 6}) rotate(${mix(i ? 24 : -24, i ? 4 : -4, t)})`}>
                  <Specs r={92} color={p.onAccent} shape={i ? 'square' : 'round'} id={`fl${i}`} lens={p.accent} sweep={clamp((frame - HIT - 50 - i * 12) / 40)} />
                </g>
              );
            })}
          </svg>
        </AbsoluteFill>
      )}

      {/* Bars 4 and 5: the two pairs, then when and where */}
      {paper > 0 && (
        <AbsoluteFill style={{ translate: `0 ${mix(H, 0, paper)}px`, background: `linear-gradient(180deg, ${p.background} 60%, ${shade(p.background, -0.04)})` }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, color: p.ink }}>{header(p.ink)}</div>
          <Tile p={p} y={262} h={560} local={frame - SHOP - 12} item={p.item1} price={p.price1} shape="round" tone={p.accent} photo={p.photo1} id="t1" frame={frame} />
          <Tile p={p} y={858} h={560} local={frame - SHOP - T.beat - 6} item={p.item2} price={p.price2} was={p.was2} shape="square" tone={p.frame2} photo={p.photo2} id="t2" frame={frame} />
          <div style={{ position: 'absolute', left: M, right: M, top: 1462, height: 9, background: p.accent, transformOrigin: '0 50%', scale: `${prog(frame, CLOSE - 10, 34, ease.inOutSoft)} 1` }} />
          <div style={{ position: 'absolute', left: M, right: M, top: 1494, ...displayFace(p.font), fontSize: size(p.dates, 150, W - M * 2), lineHeight: 1, letterSpacing: '-0.02em', wordSpacing: '0.14em', whiteSpace: 'nowrap', opacity: clamp(close * 1.5), filter: close < 1 ? `blur(${(1 - close) * 26}px)` : undefined, translate: `0 ${mix(40, 0, close)}px` }}>{p.dates}</div>
          <div
            style={{
              position: 'absolute', left: M, right: M, top: 1672, height: 124, display: 'flex', alignItems: 'center', justifyContent: 'center', background: p.ink, color: p.background, fontFamily: FONTS.familjen, fontWeight: 700, fontSize: size(p.cta, 54, W - M * 2 - 80, 0.54),
              clipPath: `inset(0 ${mix(100, 0, prog(frame, CLOSE + T.beat * 0.5, 30, ease.inOutSoft))}% 0 0)`,
            }}
          >
            {p.cta}
            {/* a bar of light crosses the button once, like a lens */}
            <div style={{ position: 'absolute', top: -40, bottom: -40, width: 70, left: mix(-160, W, prog(frame, CLOSE + T.beat * 2, 44, ease.inOut)), background: p.background, opacity: 0.28, rotate: '24deg' }} />
          </div>
        </AbsoluteFill>
      )}
      {/* One-frame lift of light on the hit */}
      <AbsoluteFill style={{ background: '#FFFFFF', opacity: keys(frame, [HIT - 3, HIT + 1, HIT + 14], [0, 0.14, 0]) }} />
      <FilmOverlay frame={frame} grain={0.06} vignette={0} />
    </AbsoluteFill>
  );
}
