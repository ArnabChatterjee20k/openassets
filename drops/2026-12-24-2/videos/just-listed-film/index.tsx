import type { ReactNode } from 'react';
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Dust, FilmOverlay, Glint, Streaks, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, shade, tempo } from '@/kit';
import { LitHouse, arch, type HouseColors, type Lamps } from './house';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Just Listed Film',
  category: 'announcement',
  description: 'New-listing announcement: a dark house lights one window per beat, the front door opens on JUST LISTED, then the street number rolls in with price, facts and the open-house date.',
  tags: ['real estate', 'just listed', 'announcement', 'listing', 'property', 'open house'],
};

// 60 fps on a 120 BPM grid: one beat is 30 frames, one bar 120.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  headline: text('Headline').default('Just listed'),
  number: text('Street number').default('1420'),
  street: text('Street').default('Juniper Row'),
  price: text('Price').default('$685,000'),
  facts: text('Facts').default('3 bd / 2 ba / 1,840 sq ft'),
  invite: text('Invite').default('Open house Sat Jan 9, 4:30 pm'),
  agent: text('Agency').default('latchlight.homes'),
  photo: image('Listing photo (optional)').default(''),
  font: font('Sign font').default('bungee'),
  background: color('Sky').default('#2B1B2E'),
  surface: color('Shadowed walls').default('#6A3F5C'),
  horizon: color('Horizon').default('#C2446F'),
  textColor: color('Text and plaster').default('#FFE9D6'),
  accent: color('Roof').default('#FF8E5E'),
  accent2: color('Door and sign').default('#E5487A'),
  light: color('Window light').default('#FFD27F'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'price-drop': { headline: 'New price', number: '88', street: 'Harbour Steps', price: '$549,000', facts: '2 bd / 2 ba / 1,120 sq ft', invite: 'Viewings Sat and Sun from 10 am', background: '#021B26', surface: '#14525F', horizon: '#1B7FA6', textColor: '#E6FFFA', accent: '#FF7A59', accent2: '#0FA08A', light: '#FFE08A' },
  sold: { headline: 'Sold', price: '11 days, 4 offers', facts: 'sold above asking', invite: 'Ask what yours is worth', background: '#2A0A10', surface: '#6B2230', horizon: '#A8243B', textColor: '#FFE8E0', accent: '#F5A47C', accent2: '#E3173E', light: '#F7B32B' },
  'to-let': { headline: 'To let', number: '27', street: 'Tern Quay', price: '£1,950 a month', facts: '2 bed / 1 bath / from 1 Feb', invite: 'Viewings Thursday from 5 pm', font: 'dela', background: '#14281F', surface: '#41624E', horizon: '#A9824A', textColor: '#FFF3E0', accent: '#EE8A5E', accent2: '#C9463D', light: '#FFD98C' },
  'private-sale': { headline: 'Private sale', number: '7', street: 'Orchard Mews', price: 'Price on request', facts: '5 bd / 4 ba / 4,200 sq ft', invite: 'By appointment only', font: 'gloock', background: '#0D0D0F', surface: '#3A352C', horizon: '#5C4A28', textColor: '#F3EDE2', accent: '#C9A45C', accent2: '#7A6233', light: '#F2DDA4' },
};

type P = z.infer<typeof schema>;

const W = 1920;
const H = 1080;
const HIT = T.bars(1); // door opens, headline lands
const MOVE = T.bars(2) - 14; // camera starts early so it settles on the downbeat
const DETAILS = T.bars(2);
const PRICE = T.bars(3);
const LAST = T.bars(4);
const END = video.durationInFrames;

/** A lamp that stutters once as it comes on, and goes out late in the film. */
const lamp = (frame: number, on: number, out: number) => keys(frame, [on, on + 3, on + 6, on + 14], [0, 0.8, 0.25, 1], ease.out) * (1 - prog(frame, out, 5, ease.out));

const SOFT = 'linear-gradient(180deg, transparent 0%, black 13%, black 90%, transparent 101%)';

/** A neighbour drives past while the house is still dark. */
function PassingCar({ frame, p }: { frame: number; p: P }) {
  const t = prog(frame, -16, 124, ease.linear);
  if (t >= 1) return null;
  const x = mix(-420, W + 700, t);
  const body = shade(p.background, -0.55);
  return (
    <g transform={`translate(${x} ${1046 + Math.sin(frame / 5) * 1.5})`}>
      <path d="M196 -52L980 -118V34L196 -30Z" fill="url(#jf-beam)" />
      <path d="M-190 -8V-52C-186 -76 -160 -80 -128 -84L-78 -132C-70 -140 -58 -144 -44 -144H52C68 -144 78 -138 88 -128L128 -86L178 -76C196 -72 200 -58 200 -44V-8Z" fill={body} />
      <path d="M-104 -86L-64 -124H-6V-86ZM10 -86V-124H54L94 -86Z" fill={shade(p.surface, -0.25)} />
      {[-112, 118].map((w) => (
        <g key={w} transform={`translate(${w} -8)`}>
          <circle r="38" fill={shade(p.background, -0.7)} />
          <circle r="17" fill={shade(p.surface, 0.1)} />
        </g>
      ))}
      <path d="M184 -66H200V-42H184Z" fill={p.light} />
      <path d="M-192 -60H-180V-40H-192Z" fill={p.accent2} />
    </g>
  );
}

/** Street number: each digit spins like an odometer and stops left to right. */
function Odometer({ value, frame, start, size, p }: { value: string; frame: number; start: number; size: number; p: P }) {
  const h = size * 0.98;
  return (
    // The mask softens digits rolling over the edge, then opens up for the drop shadow.
    <div style={{ display: 'flex', ...displayFace(p.font), fontSize: size, lineHeight: `${h}px`, letterSpacing: '-0.02em', color: p.textColor, ...(frame < start + 80 ? { maskImage: SOFT, WebkitMaskImage: SOFT } : {}) }}>
      {[...value].map((ch, i) => {
        const turns = 9 + i * 3;
        const t = prog(frame, start + i * 5, 46 + i * 8, ease.out);
        const digit = /\d/.test(ch);
        const spin = digit ? Array.from({ length: turns + 1 }, (_, j) => String((Number(ch) + 10 * turns - j) % 10)) : [ch];
        const blur = digit ? clamp((1 - t) * 14, 0, 7) : 0;
        return (
          <span key={i} style={{ position: 'relative', display: 'inline-block', height: h, overflow: 'hidden', opacity: clamp((frame - start - i * 5) / 6) }}>
            {/* The final digit sets the column width */}
            <span style={{ visibility: 'hidden' }}>{ch}</span>
            {spin.map((c, j) => {
              const y = digit ? ((1 - t) * turns - j) * h : (1 - t) * h;
              return Math.abs(y) < h * 1.2 ? (
                <span key={j} style={{ position: 'absolute', left: 0, right: 0, top: 0, textAlign: 'center', translate: `0 ${y}px`, filter: blur > 0.4 ? `blur(${blur}px)` : undefined, textShadow: `${size * 0.032}px ${size * 0.032}px 0 ${p.accent2}` }}>{c}</span>
              ) : null;
            })}
          </span>
        );
      })}
    </div>
  );
}

const Rise = ({ frame, at, children, style }: { frame: number; at: number; children: ReactNode; style?: React.CSSProperties }) => {
  const t = prog(frame, at, 26, ease.out);
  return <div style={{ ...style, opacity: clamp(t * 1.5), translate: `0 ${(1 - t) * 34}px`, filter: t < 1 ? `blur(${(1 - t) * 8}px)` : undefined }}>{children}</div>;
};

export default function JustListedFilm(p: P) {
  const frame = useCurrentFrame();
  const c: HouseColors = { background: p.background, surface: p.surface, plaster: p.textColor, roof: p.accent, bloom: p.accent2, light: p.light };

  const lamps: Lamps = {
    tower: lamp(frame, T.beats(1), END - 66),
    wing: lamp(frame, T.beats(2), END - 58),
    living: lamp(frame, T.beats(3), END - 50),
    porch: lamp(frame, HIT - 4, END - 40),
    door: prog(frame, HIT - 6, 10, ease.out) * (1 - prog(frame, END - 34, 8)),
  };
  const open = prog(frame, HIT - 6, 34, ease.out) * (1 - prog(frame, END - 44, 14, ease.inOut));

  // Camera: slow push in the dark, a kick on the hit, then a slide to the right.
  const m = prog(frame, MOVE, 50, ease.inOut);
  const push = mix(1, 1.05, prog(frame, 0, HIT, ease.inOutSoft)) + 0.02 * keys(frame, [HIT - 2, HIT + 5, HIT + 40], [0, 1, 0], ease.out) + 0.025 * prog(frame, DETAILS, END - DETAILS, ease.linear);
  const shake = frame >= HIT ? Math.max(0, 1 - (frame - HIT) / 22) : 0;
  const sx = (rand(frame * 1.3) - 0.5) * 14 * shake;
  const sy = (rand(frame * 2.9) - 0.5) * 10 * shake;
  const k = mix(1.12, 1.0, m) * push;
  const ground = mix(986, 948, m);
  const artX = mix(960 - 560 * k, 1392 - 500 * k, m) + sx;
  const artY = ground - 610 * k + sy;
  const doorX = artX + 560 * k;
  const doorY = artY + 520 * k;

  const flash = keys(frame, [HIT - 3, HIT + 3, HIT + 34], [0, 1, 0], [ease.out, ease.outSoft]);
  const fade = prog(frame, END - 22, 22, ease.inOut);
  const tail = 1 - prog(frame, END - 42, 24, ease.in);

  // Headline rises from behind the roof line, letter by letter.
  const letters = [...p.headline.toUpperCase()];
  const per = p.font === 'gloock' ? 0.66 : p.font === 'dela' ? 0.86 : 0.735;
  const head = Math.min(270, 1700 / (letters.length * per));
  const lift = prog(frame, MOVE - 6, 34, ease.in);

  const numSize = Math.min(290, 800 / Math.max(2.4, p.number.length * 0.7));
  const streetSize = Math.min(86, 790 / (p.street.length * per));
  const priceSize = Math.min(118, 800 / (p.price.length * 0.56));
  const swing = frame >= DETAILS ? Math.exp(-(frame - DETAILS) / 46) * Math.sin((frame - DETAILS) / 9) * 9 : 0;
  const signDrop = prog(frame, DETAILS - 4, 26, ease.out);

  // Optional photo: the doorway's light grows into an arched picture frame.
  const photo = !!p.photo;
  const g = photo ? prog(frame, MOVE + 8, 52, ease.inOut) : 0;
  const pic = { x: mix(doorX, 1400, g), y: mix(artY + 612 * k, 990, g), w: mix(100 * k, 720, g), h: mix(180 * k, 830, g) };

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.outfit }}>
      {/* Sky: the last of the sunset drains toward the horizon as the lamps come on */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${p.background} 0%, ${shade(p.background, 0.06)} ${mix(22, 36, prog(frame, 0, END, ease.linear))}%, ${p.horizon} 80%, ${p.accent} 104%)` }} />
      <AbsoluteFill style={{ background: p.background, opacity: mix(0.42, 0, prog(frame, 0, HIT + 20, ease.inOutSoft)) }} />
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        {Array.from({ length: 90 }, (_, i) => (
          <circle key={i} cx={(rand(i * 3.1) * W + frame * 0.06) % W} cy={rand(i * 7.3) * 560} r={1.1 + rand(i) * 2} fill={p.textColor} opacity={(0.3 + rand(i * 2) * 0.5) * (0.65 + 0.35 * Math.sin(frame / (14 + (i % 9) * 3) + i))} />
        ))}
      </svg>

      {/* Headline sits between the sky and the house */}
      {frame >= HIT - 8 && frame < DETAILS + 24 && (
        <div style={{ position: 'absolute', left: 0, width: W, top: 224 - head / 2, display: 'flex', justifyContent: 'center', ...displayFace(p.font), fontSize: head, lineHeight: 1, whiteSpace: 'pre' }}>
          {letters.map((ch, i) => {
            const t = prog(frame, HIT - 6 + Math.abs(i - (letters.length - 1) / 2) * 1.6, 30, ease.backOut);
            return (
              <span key={i} style={{ display: 'inline-block', color: p.textColor, translate: `0 ${mix(560, 0, t) - lift * 520 - Math.sin(frame / 16 + i * 0.5) * 5}px`, textShadow: `${head * 0.035}px ${head * 0.035}px 0 ${p.accent2}, 0 0 ${head * 0.5}px ${hexA(p.light, 0.35)}` }}>{ch}</span>
            );
          })}
        </div>
      )}

      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <g transform={`translate(${mix(artX * 0.4, artX * 0.7, 0.5)} ${artY}) scale(${k})`}>
          <path d="M-3000 540C-2600 460 -2200 500 -1800 470S-1000 520 -640 450S-120 400 120 460S640 380 900 440S1500 500 1900 450S2700 500 3000 460V620H-3000Z" fill={shade(p.horizon, -0.42)} />
          <path d="M-3000 580C-2500 520 -2000 570 -1500 540S-800 560 -480 510S0 540 300 530S900 500 1200 540S2200 520 3000 560V640H-3000Z" fill={shade(p.surface, -0.42)} />
          {Array.from({ length: 60 }, (_, i) => (
            <rect key={i} x={-1700 + rand(i * 2.7) * 3800} y={566 + rand(i * 6.1) * 30} width="6" height="7" fill={p.light} opacity={(0.35 + rand(i) * 0.6) * clamp((frame - rand(i * 9) * 200) / 10)} />
          ))}
        </g>
        <g transform={`translate(${artX} ${artY}) scale(${k})`} opacity={1 - g * 0.85}>
          <LitHouse c={c} lamps={lamps} open={open} frame={frame} />
        </g>
        <defs>
          <linearGradient id="jf-beam" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={p.light} stopOpacity="0.6" />
            <stop offset="1" stopColor={p.light} stopOpacity="0" />
          </linearGradient>
        </defs>
        <PassingCar frame={frame} p={p} />
        {photo && g > 0 && (
          <>
            <clipPath id="jf-photo"><path d={arch(pic.x, pic.y, pic.w, pic.h)} /></clipPath>
            <path d={arch(pic.x, pic.y + 10, pic.w + 34 * g, pic.h + 28 * g)} fill={p.accent} />
            <path d={arch(pic.x, pic.y, pic.w, pic.h)} fill={p.light} />
          </>
        )}
      </svg>
      {photo && g > 0 && (
        <AbsoluteFill style={{ clipPath: 'url(#jf-photo)', opacity: prog(frame, MOVE + 34, 26, ease.inOutSoft) }}>
          <Img src={p.photo} style={{ position: 'absolute', left: pic.x - pic.w / 2, top: pic.y - pic.h, width: pic.w, height: pic.h, objectFit: 'cover', scale: String(mix(1.12, 1, prog(frame, MOVE, END - MOVE, ease.outSoft))) }} />
        </AbsoluteFill>
      )}

      {/* The doorway throws light across the frame on the hit */}
      <Streaks frame={frame} start={HIT - 2} dur={46} direction="out" count={130} width={W} height={H} cx={doorX} cy={doorY} seed={8} intensity={0.8} color={p.light} highlight={p.accent} />
      <Dust frame={frame} width={W} height={H} count={34} color={p.light} seed={4} opacity={0.4 * lamps.porch} speed={1.2} maxSize={5} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${doorX}px ${doorY}px, ${hexA(p.light, flash)} 0%, ${hexA(p.accent, flash * 0.55)} 24%, transparent 62%)`, mixBlendMode: 'screen' }} />

      {/* Details column */}
      {frame >= DETAILS - 6 && (
        <>
          <AbsoluteFill style={{ background: `linear-gradient(90deg, ${hexA(p.background, 0.8)} 0%, ${hexA(p.background, 0.55)} 34%, transparent 54%)`, opacity: m }} />
          <AbsoluteFill style={{ opacity: tail }}>
            <div style={{ position: 'absolute', left: 116, top: 0, transformOrigin: '50% 0', rotate: `${swing}deg`, translate: `0 ${(signDrop - 1) * 200}px` }}>
              {[40, -40].map((x) => <span key={x} style={{ position: 'absolute', top: -60, height: 132, width: 5, background: p.textColor, opacity: 0.8, ...(x > 0 ? { left: x } : { right: -x }) }} />)}
              <div style={{ marginTop: 70, padding: '18px 32px', borderRadius: 12, ...displayFace(p.font), fontSize: 46, lineHeight: 1, textTransform: 'uppercase', whiteSpace: 'nowrap', color: '#FFF6EC', background: p.accent2, boxShadow: `inset 0 0 0 4px ${hexA('#FFF6EC', 0.28)}, 0 16px 40px rgba(0,0,0,0.35)` }}>{p.headline}</div>
            </div>
            <div style={{ position: 'absolute', left: 112, top: 214, height: numSize, display: 'flex', alignItems: 'center' }}>
              <Odometer value={p.number} frame={frame} start={DETAILS} size={numSize} p={p} />
              <Glint frame={frame} start={LAST} dur={44} style={{ position: 'absolute', left: 0, top: 0, ...displayFace(p.font), fontSize: numSize, lineHeight: `${numSize * 0.98}px`, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>{p.number}</Glint>
            </div>
            <Rise frame={frame} at={DETAILS + T.beats(1)} style={{ position: 'absolute', left: 116, top: 238 + numSize, ...displayFace(p.font), fontSize: streetSize, lineHeight: 1, whiteSpace: 'nowrap', textTransform: p.font === 'gloock' ? 'none' : 'uppercase', color: p.accent }}>{p.street}</Rise>
            <WordsIn text={p.facts} frame={frame} start={DETAILS + T.beats(2)} stagger={3} style={{ position: 'absolute', left: 116, top: 344 + numSize, width: 900, fontFamily: FONTS.vt323, fontSize: 60, lineHeight: 1, color: p.light }} />
            <Rise frame={frame} at={PRICE} style={{ position: 'absolute', left: 112, top: 436 + numSize, fontWeight: 800, fontSize: priceSize, lineHeight: 1, letterSpacing: '-0.04em', whiteSpace: 'nowrap' }}>{p.price}</Rise>
            <div style={{ position: 'absolute', left: 116, top: 590 + numSize, display: 'flex', alignItems: 'center', transformOrigin: '0 50%', scale: String(prog(frame, PRICE + T.beats(1), 26, ease.backOut)), opacity: clamp((frame - PRICE - T.beats(1)) / 6) }}>
              <div style={{ padding: '22px 38px 20px', borderRadius: '44px 44px 10px 10px', background: p.light, color: shade(p.background, -0.2), fontWeight: 800, fontSize: 44, lineHeight: 1, whiteSpace: 'nowrap', boxShadow: `0 0 ${60 + Math.sin(frame / 14) * 24}px ${hexA(p.light, 0.42)}` }}>{p.invite}</div>
            </div>
            <Rise frame={frame} at={PRICE + T.beats(2)} style={{ position: 'absolute', right: 96, top: 92, fontWeight: 500, fontSize: 44, lineHeight: 1 }}>{p.agent}</Rise>
          </AbsoluteFill>
        </>
      )}

      <AbsoluteFill style={{ background: shade(p.background, -0.5), opacity: fade }} />
      <FilmOverlay grain={0.06} vignette={0.35} frame={frame} />
    </AbsoluteFill>
  );
}
