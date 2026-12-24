import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, shade, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Fare Watch Explainer',
  category: 'tech',
  description: 'How a price tracker works, in ten seconds: a jet draws 30 days of fares, a split-flap board counts along, and the lowest price is booked.',
  tags: ['tech', 'product', 'explainer', 'price tracking', 'travel', 'chart'],
};

// 60 fps on a 120 BPM grid: a beat is 30 frames, a bar 120.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  brand: text('Brand (closing sign)').default('Vacancy'),
  step1: text('Step 1').default('We watch the fare.'),
  step2: text('Step 2').default('Every hour, for 30 days.'),
  step3: text('Step 3').default('Then we book the low.'),
  from: text('From').default('SFO'),
  to: text('To').default('PSP'),
  currency: text('Currency sign').default('$'),
  startPrice: num(50, 999, 1, 'Starting fare').default(412),
  lowPrice: num(5, 999, 1, 'Lowest fare').default(268),
  booked: text('Ticket title').default('Booked for you'),
  detail: text('Ticket detail').default('Fri Jan 15 · 9:40 AM · Seat 14A'),
  saved: text('Saving label').default('You saved'),
  cta: text('Call to action').default('Track a fare at vacancy.travel'),
  photo: image('Destination photo (optional)').default(''),
  font: font('Headline font').default('syne'),
  signFont: font('Sign font').default('monoton'),
  background: color('Plaster').default('#F4E9D8'),
  ink: color('Text').default('#2E2A24'),
  accent: color('Neon').default('#D96C3D'),
  accent2: color('Chart').default('#2C7873'),
  pop: color('Bulbs').default('#E9B44C'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'night-flight': { background: '#2B1B2E', ink: '#FFE9D6', accent: '#FF8E5E', accent2: '#8E3A63', pop: '#FFD27F', from: 'JFK', to: 'LIS', startPrice: 688, lowPrice: 431, detail: 'Thu Mar 4 · 10:15 PM · Seat 22K' },
  'budget-hop': {
    brand: 'Hopline', step1: 'We watch the seat sale.', step2: 'Every hour, for 30 days.', step3: 'Then we grab the low.', from: 'BER', to: 'VIE', currency: '€', startPrice: 129, lowPrice: 39,
    detail: 'Sat Feb 6 · 7:05 AM · Seat 4C', cta: 'Track a seat with Hopline', background: '#E9EEF1', ink: '#17242E', accent: '#E4572E', accent2: '#2F6F8F', pop: '#F2C14E', font: 'bricolage', signFont: 'unbounded',
  },
  'riso-print': { background: '#F4EFE6', ink: '#1F2A6B', accent: '#E8368F', accent2: '#0078BF', pop: '#FFD91A', font: 'dela', signFont: 'dela' },
};

type P = z.infer<typeof schema>;
const W = 1920;
const H = 1080;

// ---- Fare data ---------------------------------------------------------------
const DAYS = 30;
const LOW_DAY = 23;
/** Shape of the month: 1 = starting fare, 0 = the low. After the low it climbs again. */
const SHAPE = [1, 1.1, 1.04, 1.2, 1.32, 1.16, 0.94, 0.98, 1.12, 0.9, 0.72, 0.78, 0.66, 0.82, 0.98, 0.86, 0.62, 0.5, 0.58, 0.44, 0.3, 0.36, 0.14, 0, 0.3, 0.56, 0.84, 1.02, 1.22, 1.3, 1.44];
const X0 = 110;
const X1 = 1810;
const dayX = (d: number) => mix(X0, X1, d / DAYS);
/** Smooth value at a fractional day (Catmull-Rom, so the jet's path has no corners). */
function level(d: number) {
  const i = clamp(Math.floor(d), 0, DAYS - 1);
  const t = clamp(d - i);
  const at = (k: number) => SHAPE[clamp(k, 0, DAYS)];
  const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - e) * t * t + (3 * b - a - 3 * c + e) * t * t * t);
}
const levelY = (v: number) => 900 - v * 252;
const linePath = (from: number, to: number) => {
  const n = Math.max(1, Math.ceil((to - from) * 6));
  return Array.from({ length: n + 1 }, (_, i) => {
    const d = mix(from, to, i / n);
    return `${i ? 'L' : 'M'}${dayX(d).toFixed(1)} ${levelY(level(d)).toFixed(1)}`;
  }).join(' ');
};

// ---- Beats -------------------------------------------------------------------
const DRAW = 72; // the jet picks up the line
const HIT = T.bars(2); // it reaches the low
const TICKET = T.beats(10);
const SAVED = T.bars(3);
const SIGN = T.bars(4); // closing sign lights

/** Day the jet has reached. It eases off, then dives onto the low exactly on the hit. */
const dayAt = (f: number) => LOW_DAY * keys(f, [DRAW, DRAW + 118, HIT], [0, 0.72, 1], [ease.inOutSoft, ease.inSoft]);
function priceAt(f: number, p: P) {
  if (f < 24) return null;
  if (f >= HIT) return p.lowPrice;
  // The board refreshes every ten frames, like a mechanical one would.
  const d = dayAt(Math.floor(f / 10) * 10);
  return Math.round(p.lowPrice + (p.startPrice - p.lowPrice) * Math.max(0.02, level(d)));
}

const burst = (R: number, waist = 0.26, mid = 0.66) =>
  Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8;
    const r = i % 2 ? R * waist : i % 4 === 0 ? R : R * mid;
    return `${(Math.sin(a) * r).toFixed(1)},${(-Math.cos(a) * r).toFixed(1)}`;
  }).join(' ');

/** Side view of a jet, nose to +x, centred on the origin, about 170 wide. */
function Jet({ p, body }: { p: P; body: string }) {
  return (
    <g strokeLinejoin="round">
      <path d="M-20 -4 L-52 -46 L-34 -46 L18 -6Z" fill={shade(p.accent, -0.25)} />
      <path d="M-74 -10 L-96 -46 L-74 -46 L-46 -13Z" fill={p.accent} />
      <path d="M-88 -8 Q-70 -17 -30 -18 L46 -18 Q76 -17 86 -4 Q88 4 74 9 Q60 13 20 13 L-34 11 Q-70 6 -88 -8Z" fill={body} stroke={p.ink} strokeWidth="3.5" />
      <path d="M58 -14 Q74 -12 80 -4 L60 -4Z" fill={p.ink} />
      {[-34, -18, -2, 14, 30].map((x) => <circle key={x} cx={x} cy="-5" r="3.6" fill={p.accent2} />)}
      <path d="M8 3 L-42 42 L-20 42 L40 5Z" fill={p.accent} stroke={p.ink} strokeWidth="3" />
      <path d="M-76 -4 L-100 10 L-84 10 L-54 0Z" fill={p.accent} />
    </g>
  );
}

const FLIP = 9;
/** One split-flap tile. `at(f)` returns the character showing at frame f. */
function Flap({ at, frame, p, w, h }: { at: (f: number) => string; frame: number; p: P; w: number; h: number }) {
  const now = at(frame);
  let age = FLIP;
  for (let k = 1; k <= FLIP; k++)
    if (at(frame - k) !== now) {
      age = k - 1;
      break;
    }
  const old = age < FLIP ? at(frame - age - 1) : now;
  const t = clamp(age / (FLIP - 1));
  const face = shade(p.ink, 0.04);
  const tile = isDark(p.background) ? '#1A1016' : face;
  const letter = isDark(p.background) ? p.ink : p.background;
  const half = (ch: string, top: boolean, scaleY = 1, dim = 0) => (
    <div style={{ position: 'absolute', left: 0, top: top ? 0 : h / 2, width: w, height: h / 2, overflow: 'hidden', background: top ? shade(tile, 0.07) : tile, borderRadius: top ? '14px 14px 0 0' : '0 0 14px 14px', scale: `1 ${scaleY}`, transformOrigin: top ? '50% 100%' : '50% 0%', filter: dim ? `brightness(${1 - dim})` : undefined }}>
      <div style={{ position: 'absolute', left: 0, top: top ? 0 : -h / 2, width: w, height: h, display: 'grid', placeItems: 'center', fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: h * 0.74, lineHeight: 1, color: letter }}>{ch}</div>
    </div>
  );
  return (
    <div style={{ position: 'relative', width: w, height: h, borderRadius: 14, boxShadow: `7px 9px 0 ${hexA(p.accent2, 0.35)}` }}>
      {half(now, true)}
      {half(t < 1 ? old : now, false)}
      {t < 0.5 && half(old, true, 1 - t * 2, t * 0.7)}
      {t >= 0.5 && t < 1 && half(now, false, t * 2 - 1, (1 - t) * 0.7)}
      <div style={{ position: 'absolute', left: 0, right: 0, top: h / 2 - 2, height: 4, background: 'rgba(0,0,0,0.55)' }} />
    </div>
  );
}

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** A step headline: words rise in, then the whole line leaves upward. */
function Step({ children, frame, start, end, p }: { children: string; frame: number; start: number; end: number; p: P }) {
  if (frame < start - 1 || frame > end + 14) return null;
  const out = prog(frame, end, 13, ease.in);
  const size = children.length > 26 ? 84 : children.length > 19 ? 95 : 108;
  return (
    <div style={{ position: 'absolute', left: X0, top: 176, width: 1010, opacity: 1 - out, translate: `0 ${-out * 46}px` }}>
      <WordsIn text={children} frame={frame} start={start} stagger={4} dur={22} rise={44} style={{ ...displayFace(p.font), fontSize: size, lineHeight: 1.04, letterSpacing: '-0.035em', columnGap: '0.24em' }} />
    </div>
  );
}

/** Ticket stub that lands once the fare is booked. */
function Ticket({ frame, p }: { frame: number; p: P }) {
  if (frame < TICKET - 1) return null;
  const inn = prog(frame, TICKET, 30, ease.backOut);
  const saving = Math.round((p.startPrice - p.lowPrice) * prog(frame, SAVED, 34, ease.out));
  const paper = isDark(p.background) ? shade(p.background, 0.14) : shade(p.background, 0.6);
  return (
    <div style={{ position: 'absolute', left: X0, top: 548, width: 930, height: 396, translate: `0 ${mix(420, 0, inn) + Math.sin(frame / 34) * 4}px`, rotate: `${mix(-9, -2, inn)}deg`, filter: `drop-shadow(14px 18px 0 ${hexA(isDark(p.background) ? '#0d0612' : p.ink, 0.3)})` }}>
      <div style={{ position: 'absolute', inset: 0, background: paper, borderRadius: 26, overflow: 'hidden', maskImage: 'radial-gradient(circle 26px at 316px 0, transparent 25px, black 26px), radial-gradient(circle 26px at 316px 100%, transparent 25px, black 26px)', maskComposite: 'intersect', WebkitMaskComposite: 'source-in' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 316, height: '100%', background: p.pop, overflow: 'hidden' }}>
          {p.photo ? <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Postcard p={p} frame={frame} />}
        </div>
        <div style={{ position: 'absolute', left: 316, top: 40, bottom: 40, borderLeft: `5px dotted ${hexA(p.ink, 0.35)}` }} />
        <div style={{ position: 'absolute', left: 362, top: 36, right: 30 }}>
          <div style={{ fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 30, letterSpacing: '0.06em', color: isDark(p.background) ? p.accent : shade(p.accent, -0.3), textTransform: 'uppercase' }}>{p.booked}</div>
          <div style={{ fontFamily: FONTS.syne, fontWeight: 800, fontSize: Math.min(62, 480 /((p.from.length + p.to.length) * 0.92 + 2)), lineHeight: 1.25, letterSpacing: '-0.03em', marginTop: 4, whiteSpace: 'nowrap' }}>{p.from} <span style={{ color: p.accent }}>→</span> {p.to}</div>
          <div style={{ fontFamily: FONTS.spacemono, fontSize: 27, marginTop: 8, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>{p.detail}</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 20, marginTop: 30, opacity: prog(frame, SAVED - 6, 14), translate: `${mix(-24, 0, prog(frame, SAVED - 6, 24))}px 0` }}>
            <span style={{ fontFamily: FONTS.syne, fontWeight: 700, fontSize: Math.min(42, 380 / Math.max(4, p.saved.length)), whiteSpace: 'nowrap' }}>{p.saved}</span>
            <span style={{ fontFamily: FONTS.syne, fontWeight: 800, fontSize: 70, lineHeight: 1, color: isDark(p.background) ? p.pop : p.accent2, letterSpacing: '-0.03em' }}>{p.currency}{saving}</span>
          </div>
        </div>
        {/* Light slides across the paper once the saving has landed */}
        <div style={{ position: 'absolute', top: -60, bottom: -60, width: 150, left: mix(-260, 1100, prog(frame, SAVED + 34, 64, ease.inOutSoft)), rotate: '18deg', background: `linear-gradient(90deg, transparent, ${hexA(p.pop, 0.5)}, transparent)`, mixBlendMode: isDark(p.background) ? 'screen' : 'multiply' }} />
      </div>
    </div>
  );
}

/** Default picture on the stub: sun, hills and a palm. */
function Postcard({ p, frame }: { p: P; frame: number }) {
  return (
    <svg viewBox="0 0 316 396" width="100%" height="100%">
      <rect width="316" height="396" fill={shade(p.pop, 0.35)} />
      <circle cx="168" cy="190" r="92" fill={p.accent} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x="60" y={196 + i * 22} width="220" height={4 + i * 3} fill={shade(p.pop, 0.35)} />)}
      <path d="M0 292 L70 242 L128 278 L206 228 L316 286 V396 H0Z" fill={p.accent2} />
      <path d="M0 330 Q150 292 316 334 V396 H0Z" fill={shade(p.accent2, -0.35)} />
      <g transform={`translate(86 356) rotate(${Math.sin(frame / 40) * 1.6})`}>
        <path d="M-6 0 Q2 -90 14 -176 L20 -176 Q14 -90 8 0Z" fill={shade(p.accent2, -0.65)} />
        {[-170, -140, -100, -60, -25, 8].map((a) => (
          <path key={a} transform={`translate(17 -176) rotate(${a}) scale(0.95 ${Math.abs(a) > 90 ? -0.95 : 0.95})`} d="M0 0 Q34 -20 82 14 L66 22 L56 12 L50 22 L41 9 L33 18 L26 6 L18 13Z" fill={shade(p.accent2, -0.5)} />
        ))}
      </g>
    </svg>
  );
}

/** Closing frame: the brand as a neon sign that stutters on. */
function Closing({ frame, p }: { frame: number; p: P }) {
  const f = frame - SIGN;
  const wipe = prog(frame, SIGN - 24, 34, ease.inOut);
  if (wipe <= 0) return null;
  const on = f < 0 ? 0 : keys(f, [0, 3, 6, 10, 13, 20], [0, 0.9, 0.15, 0.7, 0.35, 1], ease.linear);
  const size = Math.min(290, 1500 / (Math.max(4, p.brand.length) * 0.88));
  const base = shade(p.accent2, -0.45);
  const cta = prog(frame, SIGN + T.beats(1), 26, ease.backOut);
  const lx = dayX(LOW_DAY);
  const ly = levelY(0);
  const glow = `0 0 ${size * 0.05}px ${p.accent}, 0 0 ${size * 0.22}px ${hexA(p.accent, 0.7)}`;
  return (
    <AbsoluteFill style={{ clipPath: `circle(${wipe * 2050}px at ${lx}px ${ly}px)`, background: `radial-gradient(ellipse 60% 70% at 50% 44%, ${shade(p.accent2, mix(-0.4, -0.1, on))}, ${base} 78%)`, color: '#FFF3DF' }}>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        {/* Breeze-block wall, catching the light */}
        {Array.from({ length: 17 * 10 }, (_, i) => {
          const x = (i % 17) * 120;
          const y = Math.floor(i / 17) * 120 - 30;
          const near = Math.exp(-(((x - 960) / 620) ** 2) - ((y - 460) / 330) ** 2);
          return <path key={i} transform={`translate(${x} ${y})`} d="M0 -52 Q16 -16 52 0 Q16 16 0 52 Q-16 16 -52 0 Q-16 -16 0 -52Z" fill="none" stroke={p.pop} strokeWidth="3" opacity={0.05 + near * on * 0.2} />;
        })}
        {[[196, 176, 74, 0], [1690, 800, 96, 1], [1610, 210, 44, 2], [330, 850, 50, 3]].map(([x, y, r, i]) => (
          <polygon key={i} points={burst(r)} fill={i % 2 ? p.accent : p.pop} transform={`translate(${x} ${y}) rotate(${frame * 0.25 * (i % 2 ? -1 : 1)}) scale(${prog(frame, SIGN + 12 + i * 6, 26, ease.backOut)})`} />
        ))}
      </svg>
      <div style={{ position: 'absolute', left: 0, width: W, top: 400 - size * 0.55, textAlign: 'center', ...displayFace(p.signFont), fontSize: size, lineHeight: 1.1, whiteSpace: 'nowrap', textTransform: 'uppercase', color: hexA('#FFF3DF', 0.13) }}>{p.brand}</div>
      <div style={{ position: 'absolute', left: 0, width: W, top: 400 - size * 0.55, textAlign: 'center', ...displayFace(p.signFont), fontSize: size, lineHeight: 1.1, whiteSpace: 'nowrap', textTransform: 'uppercase', color: shade(p.accent, 0.45), textShadow: glow, opacity: on * (0.94 + 0.06 * Math.sin(frame / 5)) }}>{p.brand}</div>
      <div style={{ position: 'absolute', left: 0, width: W, top: 640, display: 'flex', justifyContent: 'center' }}>
        <div style={{ scale: String(cta), opacity: clamp(cta * 2), background: p.pop, color: '#2A2018', fontFamily: FONTS.syne, fontWeight: 700, fontSize: 52, padding: '28px 56px 32px', borderRadius: '58px 18px 58px 18px', whiteSpace: 'nowrap' }}>{p.cta}</div>
      </div>
    </AbsoluteFill>
  );
}

export default function FareWatchExplainer(p: P) {
  const frame = useCurrentFrame();
  const end = video.durationInFrames;
  const dark = isDark(p.background);

  const day = dayAt(frame);
  const jetX = dayX(day);
  const jetY = levelY(level(day));
  const slope = (Math.atan2(levelY(level(Math.min(LOW_DAY, day + 0.35))) - levelY(level(Math.max(0, day - 0.35))), dayX(0.7) - dayX(0)) * 180) / Math.PI;
  const jetIn = prog(frame, 34, 60, ease.out);
  const hit = prog(frame, HIT, 40, ease.out);
  const pop = prog(frame, HIT, 22, ease.backOut);
  // After the hit the jet climbs away and the fare rises again without you.
  const away = prog(frame, HIT + 6, 80, ease.inSoft);
  const later = prog(frame, HIT + 20, 70, ease.inOutSoft);
  const area = prog(frame, 10, 44, ease.out);
  const shake = frame >= HIT ? Math.max(0, 1 - (frame - HIT) / 16) : 0;
  const push = mix(1, 1.035, prog(frame, 0, SIGN, ease.linear));
  const drawn = Math.max(0.01, day);

  const digits = String(Math.max(p.startPrice, Math.ceil(p.lowPrice + (p.startPrice - p.lowPrice) * 1.36))).length;
  const board = (i: number) => (f: number) => {
    const v = priceAt(f, p);
    if (v === null) return f > 6 ? '0123456789'[Math.floor(rand(Math.floor(f / 5) + i * 17) * 10)] : ' ';
    return String(v).padStart(digits, ' ')[i];
  };
  const tileW = 132;
  const boardIn = prog(frame, 4, 34, ease.out);

  return (
    <AbsoluteFill style={{ background: p.background, color: p.ink, overflow: 'hidden' }}>
      <AbsoluteFill style={{ scale: String(push), translate: `${(rand(frame) - 0.5) * 14 * shake}px ${(rand(frame + 9) - 0.5) * 14 * shake}px` }}>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 70% at 74% 46%, ${hexA(p.pop, dark ? 0.2 : 0.4)}, transparent 72%)` }} />
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          {/* A low sun behind the chart, sliced into bands */}
          <clipPath id="fw-sun"><circle cx="1464" cy="640" r="250" /></clipPath>
          <g clipPath="url(#fw-sun)" transform={`translate(0 ${mix(260, 0, prog(frame, 0, 80, ease.out))})`} opacity={dark ? 0.75 : 0.85}>
            <rect x="1200" y="380" width="530" height="530" fill={p.pop} />
            {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x="1200" y={610 + i * 38 + ((frame * 0.12) % 38)} width="530" height={7 + i * 4} fill={p.background} />)}
          </g>

          {/* Fare terrain: stacked bands that follow the line, revealed up to the jet */}
          <g transform={`translate(0 ${mix(420, 0, area)})`}>
            <path d={`${linePath(0, DAYS)} L${X1 + 300} 700 V1300 H-200 V${levelY(1)}Z`} fill={p.accent2} opacity="0.16" />
            <clipPath id="fw-drawn"><rect x="-300" y="0" width={(dayX(drawn) + 300) * prog(frame, DRAW - 32, 36, ease.outSoft)} height="1400" /></clipPath>
            <g clipPath="url(#fw-drawn)">
              {[0, 1, 2, 3].map((i) => (
                <path key={i} transform={`translate(0 ${i * 46})`} d={`M-300 ${levelY(1)} L${linePath(0, DAYS).slice(1)} L${X1 + 300} 1500 H-300Z`} fill={shade(p.accent2, [0, -0.14, -0.28, -0.42][i])} />
              ))}
            </g>
            {/* Day scale */}
            {[1, 5, 10, 15, 20, 25, 30].map((d) => (
              <g key={d} opacity={prog(frame, 26 + d, 20)}>
                <line x1={dayX(d)} x2={dayX(d)} y1="1004" y2="1018" stroke={dayX(d) < dayX(drawn) || dark ? '#FFF3DF' : p.ink} strokeWidth="3" />
                <text x={dayX(d)} y="1050" textAnchor="middle" fontFamily={FONTS.spacemono} fontSize="32" fill={dayX(d) + 30 < dayX(drawn) || dark ? '#FFF3DF' : p.ink}>{d === 1 ? 'Day 1' : d}</text>
              </g>
            ))}
          </g>

          {/* Today's cursor, so the edge of the terrain reads as "so far" */}
          {frame > DRAW && <line x1={dayX(drawn)} x2={dayX(drawn)} y1={jetY} y2="1100" stroke={p.pop} strokeWidth="6" strokeDasharray="14 10" />}

          {/* What the fare did after you booked */}
          <path d={linePath(LOW_DAY, LOW_DAY + 0.01 + (DAYS - LOW_DAY) * later)} fill="none" stroke={p.ink} strokeWidth="6" strokeDasharray="4 18" strokeLinecap="round" opacity={frame > HIT + 18 ? 0.75 : 0} />
          <path d={linePath(0, drawn)} fill="none" stroke={p.accent} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" opacity={frame >= DRAW ? 1 : 0} />

          {/* The low: ring, starburst, marker */}
          {frame >= HIT && (
            <g transform={`translate(${dayX(LOW_DAY)} ${levelY(0)})`}>
              <circle r={60 + hit * 420} fill="none" stroke={p.accent} strokeWidth={mix(16, 1, hit)} opacity={(1 - hit) * 0.9} />
              {Array.from({ length: 16 }, (_, i) => {
                const a = (i / 16) * Math.PI * 2;
                const r0 = 70 + hit * (150 + (i % 2) * 70);
                return <line key={i} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * (r0 + 60 * (1 - hit))} y2={Math.sin(a) * (r0 + 60 * (1 - hit))} stroke={i % 2 ? p.pop : p.accent} strokeWidth="8" strokeLinecap="round" opacity={hit < 1 ? 1 : 0} />;
              })}
              {/* The low keeps pinging, one ring per bar */}
              {frame > HIT + 50 && <circle r={90 + (((frame - HIT) % 60) / 60) * 130} fill="none" stroke={p.accent} strokeWidth="7" opacity={0.7 * (1 - ((frame - HIT) % 60) / 60)} />}
              <polygon points={burst(92)} fill={p.accent} stroke={p.background} strokeWidth="5" transform={`rotate(${mix(-70, 0, pop) + (frame - HIT) * 0.18}) scale(${pop * (1 + 0.04 * Math.sin(frame / 12))})`} />
              <circle r={15 * pop} fill={p.pop} stroke={p.background} strokeWidth="4" />
            </g>
          )}

          {/* Jet: flies in, rides the line, leaves */}
          <g transform={`translate(${mix(-260, jetX, jetIn) + away * 620} ${mix(levelY(1) - 200, jetY, jetIn) - 34 - away * 760 + Math.sin(frame / 9) * 3}) rotate(${mix(12, frame < DRAW ? 0 : slope * 0.75, jetIn) * (1 - Math.min(1, away * 4)) - Math.min(1, away * 4) * 38}) scale(1.12)`}>
            <Jet p={p} body={dark ? '#FFE9D6' : shade(p.background, 0.6)} />
          </g>
        </svg>

        {/* Route line above the headline */}
        <div style={{ position: 'absolute', left: X0, top: 98, display: 'flex', alignItems: 'center', gap: 22, fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 40, letterSpacing: '0.04em', opacity: prog(frame, 8, 24), translate: `${mix(-30, 0, prog(frame, 8, 30))}px 0` }}>
          <svg viewBox="-50 -50 100 100" width="54" height="54"><polygon points={burst(48)} fill={p.accent} transform={`rotate(${frame * 0.5})`} /><circle r="8" fill={p.pop} /></svg>
          {p.from} → {p.to}
        </div>
        <Step frame={frame} start={8} end={T.bars(1) - 12} p={p}>{p.step1}</Step>
        <Step frame={frame} start={T.bars(1) + 2} end={HIT - 12} p={p}>{p.step2}</Step>
        <Step frame={frame} start={HIT + 4} end={SIGN + 40} p={p}>{p.step3}</Step>

        {/* Split-flap fare board, anchored to the right edge */}
        <div style={{ position: 'absolute', right: W - X1, top: 104, display: 'flex', alignItems: 'center', gap: 14, translate: `0 ${mix(-380, 0, boardIn)}px`, scale: String(1 + 0.07 * keys(frame, [HIT, HIT + 5, HIT + 26], [0, 1, 0], [ease.out, ease.outSoft])), transformOrigin: '100% 50%' }}>
          <span style={{ fontFamily: FONTS.syne, fontWeight: 800, fontSize: 118, lineHeight: 1, marginRight: 8, color: frame >= HIT ? p.accent : p.ink }}>{p.currency}</span>
          {Array.from({ length: digits }, (_, i) => <Flap key={i} at={board(i)} frame={frame} p={p} w={tileW} h={186} />)}
        </div>

        <Ticket frame={frame} p={p} />
      </AbsoluteFill>

      <Closing frame={frame} p={p} />
      <AbsoluteFill style={{ background: shade(p.accent2, -0.7), opacity: prog(frame, end - 22, 20, ease.inOut) }} />
      <FilmOverlay grain={0.07} vignette={0.12} frame={frame} />
    </AbsoluteFill>
  );
}
