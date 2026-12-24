import type { CSSProperties } from 'react';
import { z } from 'zod';
import { color, font, image, text, textarea, toggle } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Grain, displayFace, hexA, rand, shade } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Palm Springs Getaway',
  description: 'Destination banner: a neon-tube headline with dates and a from-price, beside a mid-century poolside motel under a striped sun.',
  tags: ['travel', 'destination', 'offer', 'motel', 'mid-century', 'social'],
};

export const schema = z.object({
  brand: text('Brand').default('Vacancy'),
  line1: text('Headline, line 1').default('Palm'),
  line2: text('Headline, line 2').default('Springs'),
  body: textarea('Body').default('Four nights by the pool, flights and a car included. Leave Friday, be floating by three.'),
  dates: text('Dates').default('Jan 15 – 19, 2027'),
  cta: text('Button (empty to hide)').default('Plan this trip'),
  priceLabel: text('Price label').default('from'),
  price: text('Price (empty to hide)').default('$389'),
  sign: text('Motel sign').default('Motel'),
  font: font('Headline font').default('monoton'),
  background: color('Plaster').default('#F4E9D8'),
  sand: color('Sand').default('#E6C99A'),
  ink: color('Text').default('#2E2A24'),
  accent: color('Neon').default('#D96C3D'),
  accent2: color('Pool shade').default('#2C7873'),
  pop: color('Sun and bulbs').default('#E9B44C'),
  night: toggle('Night').default(false),
  photo: image('Photo in place of the illustration (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'after-dark': { night: true, background: '#2B1B2E', sand: '#6B4257', ink: '#FFE9D6', accent: '#FF8E5E', accent2: '#3F8F92', pop: '#FFD27F', body: 'Late flights, later check-in. Four nights by the lit pool, car included.' },
  'lisbon-riso': { line1: 'Lisbon', line2: 'Calling', font: 'syne', background: '#F4EFE6', sand: '#F6C9DA', ink: '#1F2A6B', accent: '#E8368F', accent2: '#0078BF', pop: '#FFD91A', sign: 'Hotel', price: '€214', dates: 'Mar 4 – 8, 2027', body: 'Four nights above the river with breakfast and a tram pass.' },
  'marfa-clay': { line1: 'Marfa', line2: 'Texas', font: 'shrikhand', background: '#F1E4D3', sand: '#DDA777', ink: '#3B1F14', accent: '#C8553D', accent2: '#4F6D58', pop: '#F2A541', sign: 'Lodge', price: '$275', dates: 'Feb 12 – 15, 2027', body: 'Three nights, one long road and more stars than you packed for.' },
  'headline-only': { body: '', price: '', cta: '', dates: 'Winter escapes 2027' },
};

type P = z.infer<typeof schema> & BannerSize;

/** Atomic starburst path: long spokes on the axes, short ones between. */
const burst = (R: number, waist = 0.26, mid = 0.66) =>
  Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8;
    const r = i % 2 ? R * waist : i % 4 === 0 ? R : R * mid;
    return `${(Math.sin(a) * r).toFixed(1)},${(-Math.cos(a) * r).toFixed(1)}`;
  }).join(' ');

function Palm({ x, y, h, lean = 0, p, s = 1 }: { x: number; y: number; h: number; lean?: number; p: P; s?: number }) {
  const leaf = p.night ? shade(p.accent2, -0.45) : p.accent2;
  const tx = x + lean;
  const ty = y - h;
  return (
    <g>
      <path d={`M${x - 6 * s} ${y} Q${x + lean * 0.2} ${y - h * 0.5} ${tx - 3 * s} ${ty} L${tx + 3 * s} ${ty} Q${x + lean * 0.2 + 10 * s} ${y - h * 0.5} ${x + 6 * s} ${y}Z`} fill={shade(p.ink, p.night ? -0.75 : 0.12)} />
      {[-172, -146, -112, -72, -38, -10, 16, 164].map((a, i) => (
        // Each frond arcs out and droops; the notched underside reads as leaflets.
        <g key={a} transform={`translate(${tx} ${ty}) rotate(${a}) scale(${s} ${s * (a < -90 || a > 90 ? -1 : 1)})`}>
          <path d="M0 0 Q34 -20 82 14 L70 13 L66 22 L56 12 L50 22 L41 9 L33 18 L26 6 L18 13 Z" fill={i % 2 ? leaf : shade(leaf, p.night ? 0.14 : -0.22)} />
        </g>
      ))}
    </g>
  );
}

/** Poolside motel on an 800 × 640 stage. The ground meets the frame at the bottom. */
function Motel({ p }: { p: P }) {
  const wall = p.night ? shade(p.sand, 0.15) : shade(p.background, 0.55);
  const shadow = hexA(p.night ? '#0d0612' : p.ink, p.night ? 0.45 : 0.2);
  const roof = p.accent;
  const glass = p.night ? p.pop : shade(p.accent2, 0.35);
  const far = p.night ? shade(p.sand, -0.45) : shade(p.sand, -0.12);
  const near = p.night ? shade(p.sand, -0.6) : shade(p.accent, 0.35);
  const ground = p.night ? shade(p.sand, -0.25) : p.sand;
  return (
    <g>
      {/* Striped sun or moon */}
      <clipPath id="ps-sun"><circle cx="452" cy="232" r="168" /></clipPath>
      <g clipPath="url(#ps-sun)">
        <rect x="270" y="50" width="370" height="370" fill={p.pop} />
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x="270" y={236 + i * 30} width="370" height={5 + i * 4} fill={p.background} />)}
      </g>
      {/* Desert ranges */}
      <path d="M-700 420 L-520 350 L-380 388 L-210 318 L-70 372 L60 300 L150 344 L250 282 L372 356 L470 312 L590 366 L700 306 L860 372 L1010 322 L1200 390 L1500 340 V470 H-700Z" fill={far} />
      <path d="M-700 440 L-430 398 L-250 424 L-60 386 L110 422 L260 380 L420 420 L560 392 L740 428 L900 388 L1120 424 L1500 396 V480 H-700Z" fill={near} />
      <rect x="-700" y="432" width="2200" height="700" fill={ground} />

      <Palm x={150} y={440} h={252} lean={-24} p={p} s={1.1} />
      <Palm x={702} y={440} h={214} lean={22} p={p} s={0.95} />

      {/* Motel: breeze-block wall, glazed rooms, butterfly roof */}
      <path d="M196 440 L700 440 L742 468 L220 468Z" fill={shadow} />
      <rect x="196" y="306" width="506" height="134" fill={wall} />
      <rect x="196" y="306" width="506" height="26" fill={shadow} />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${340 + i * 118} 0)`}>
          <rect x="0" y="334" width="62" height="78" fill={glass} />
          <path d="M0 334 H62 L40 412 H0Z" fill="#ffffff" opacity={p.night ? 0.22 : 0.28} />
          <path d="M31 334 V412 M0 412 H62" stroke={p.ink} strokeWidth="3" opacity={p.night ? 0.35 : 1} />
          <rect x="70" y="334" width="34" height="106" fill={[p.accent, p.pop, p.accent2][i]} />
          <circle cx="98" cy="390" r="3" fill={wall} />
          <rect x="80" y="346" width="14" height="14" fill={wall} opacity="0.85" />
        </g>
      ))}
      <g>
        <rect x="196" y="332" width="124" height="108" fill={p.accent2} />
        {Array.from({ length: 24 }, (_, i) => (
          <g key={i} transform={`translate(${206 + (i % 6) * 20.5} ${345 + Math.floor(i / 6) * 27})`}>
            <circle cx="0" cy="0" r="8" fill={wall} />
            <path d="M0 -8 Q2.5 0 0 8 Q-2.5 0 0 -8 M-8 0 Q0 2.5 8 0 Q0 -2.5 -8 0" fill={p.accent2} />
          </g>
        ))}
      </g>
      <path d="M160 268 L430 306 L736 256 L742 274 L430 326 L156 286Z" fill={roof} />
      <path d="M156 286 L430 326 L742 274 L742 280 L430 334 L156 293Z" fill={shade(roof, -0.4)} />

      {/* Roadside sign: post, boomerang board, starburst */}
      <rect x="250" y="112" width="12" height="190" fill={shade(p.ink, p.night ? -0.7 : 0.1)} />
      <rect x="290" y="150" width="8" height="150" fill={shade(p.ink, p.night ? -0.7 : 0.1)} />
      <path d="M166 142 Q160 108 196 106 L352 92 Q376 92 370 116 L352 176 Q346 196 322 194 L192 188 Q172 186 170 168Z" fill={p.accent2} stroke={p.night ? p.pop : p.ink} strokeWidth="4" />
      <text x="268" y="164" textAnchor="middle" fontFamily={FONTS.monoton} fontSize={p.sign.length > 5 ? 34 : 46} fill={p.night ? '#FFE9D6' : p.background} transform="rotate(-3 268 150)">{p.sign.toUpperCase()}</text>
      <polygon points={burst(46)} fill={p.accent} stroke={p.background} strokeWidth="3" transform="translate(256 74)" />
      <circle cx="256" cy="74" r="7" fill={p.pop} />

      {/* Kidney pool, with its coping, light and a swimmer's ring */}
      <path d="M268 520 C330 470 462 500 540 484 C660 462 772 494 752 556 C730 622 600 600 508 616 C390 636 250 622 228 576 C220 554 240 538 268 520Z" fill={wall} />
      <path d="M284 528 C340 486 466 514 546 498 C650 478 746 504 730 552 C710 604 598 586 506 602 C396 620 268 608 250 570 C246 552 262 542 284 528Z" fill={p.night ? shade(p.accent2, 0.3) : shade(p.accent2, 0.18)} />
      <path d="M284 528 C340 486 466 514 546 498 C650 478 746 504 730 552 C728 540 640 500 552 516 C470 530 340 504 268 562 C254 580 244 556 284 528Z" fill={shade(p.accent2, -0.25)} opacity="0.65" />
      <g stroke="#ffffff" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.6">
        <path d="M360 560 q14 -8 28 0 t28 0" />
        <path d="M600 552 q12 -7 24 0 t24 0" />
        <path d="M430 588 q12 -7 24 0 t24 0" />
      </g>
      <g transform="translate(528 548)">
        <ellipse cx="0" cy="0" rx="36" ry="18" fill="none" stroke={p.background} strokeWidth="15" />
        <ellipse cx="0" cy="0" rx="36" ry="18" fill="none" stroke={p.accent} strokeWidth="15" strokeDasharray="22 22" />
      </g>

      {/* Lounger and parasol */}
      <ellipse cx="148" cy="560" rx="104" ry="16" fill={shadow} />
      <path d="M84 546 L176 546 L222 512" stroke={p.accent} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M96 548 L88 568 M172 548 L180 568" stroke={shade(p.ink, 0.1)} strokeWidth="5" strokeLinecap="round" />
      <path d="M118 562 L118 418" stroke={shade(p.ink, 0.1)} strokeWidth="5" />
      <path d="M26 440 Q118 356 210 440 Q187 428 164 440 Q141 428 118 440 Q95 428 72 440 Q49 428 26 440Z" fill={p.background} />
      <path d="M72 440 Q84 392 118 398 Q152 392 164 440 Q141 428 118 440 Q95 428 72 440Z" fill={p.pop} />
      <circle cx="118" cy="395" r="5" fill={p.accent} />
    </g>
  );
}

export default function PalmSpringsGetaway(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;

  // Art stage: 800 × 640 units, anchored to the right (or the top when stacked).
  const k = stacked ? Math.min((W / 800) * 0.98, (H * 0.59) / 640) : strip ? H / 560 : Math.min(H / 640, (W * 0.6) / 800);
  const artX = stacked ? (W - 800 * k) / 2 : W - 800 * k + (strip ? -H * 0.12 : 24 * k);
  const artY = stacked ? H * 0.592 - 640 * k : strip ? -36 * k : H - 640 * k;
  const pad = stacked ? W * 0.075 : strip ? H * 0.13 : W * 0.05;
  const colW = stacked ? W - pad * 2 : strip ? W * 0.5 : W * 0.44;

  // Headline fits its column: a rough width per character for each face.
  // Square and portrait run both words on one line to leave room for the pool.
  const longest = stacked ? p.line1.length + p.line2.length + 1 : Math.max(p.line1.length, p.line2.length, 1);
  const wide = p.font === 'monoton' ? 0.755 : p.font === 'syne' ? 0.84 : 0.62;
  const head = Math.min(H * (strip ? 0.3 : 0.215), (colW * (strip ? 0.9 : 0.99)) / (longest * wide));
  const copy = stacked ? W * 0.0265 : strip ? H * 0.062 : Math.min(W * 0.0176, H * 0.035);
  const caps = p.font === 'monoton';
  const neon: CSSProperties = p.night ? { textShadow: `0 0 ${head * 0.06}px ${p.accent}, 0 0 ${head * 0.28}px ${hexA(p.accent, 0.55)}` } : {};
  const badge = stacked ? W * 0.105 : strip ? H * 0.21 : H * 0.135;
  const badgeX = stacked ? W * 0.865 : strip ? W - H * 0.25 : W - badge * 1.25;
  const badgeY = stacked ? H * 0.13 : strip ? H * 0.27 : H * 0.2;

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.background, color: p.ink, fontFamily: FONTS.syne }}>
      {/* Warm light from the sun's side, over the plaster */}
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 60% 80% at ${stacked ? '55% 25%' : '76% 38%'}, ${hexA(p.pop, p.night ? 0.28 : 0.38)}, transparent 72%)` }} />
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        {p.night && Array.from({ length: 60 }, (_, i) => <circle key={i} cx={rand(i * 3.1) * W} cy={rand(i * 7.3) * H * 0.55} r={(0.6 + rand(i) * 1.4) * (H / 630)} fill={p.ink} opacity={0.3 + rand(i * 2) * 0.6} />)}
        {/* Plain ground carries on under the copy at every size */}
        {!p.photo && (
          <g transform={`translate(${artX} ${artY}) scale(${k})`}>
            <Motel p={p} />
          </g>
        )}
      </svg>
      {p.photo && (
        <img src={p.photo} alt="" style={{ position: 'absolute', objectFit: 'cover', ...(stacked ? { left: 0, top: 0, width: W, height: H * 0.55 } : { right: 0, top: 0, width: W * 0.5, height: H, borderRadius: `${H * 0.5}px 0 0 ${H * 0.12}px` }) }} />
      )}
      {/* Copy panel: a boomerang of plaster that the scene slides behind */}
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        {stacked ? (
          <path d={`M0 ${H * 0.565} Q${W * 0.32} ${H * 0.61} ${W * 0.62} ${H * 0.575} T${W} ${H * 0.56} V${H} H0Z`} fill={p.background} />
        ) : (
          <path d={`M0 0 H${pad + colW * (strip ? 0.98 : 1.0)} Q${pad + colW * 1.12} ${H * 0.42} ${pad + colW * (strip ? 1.0 : 0.94)} ${H} H0Z`} fill={p.background} />
        )}
      </svg>
      <Grain opacity={p.night ? 0.22 : 0.3} />

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { top: H * 0.625, bottom: H * 0.04 } : { top: 0, bottom: 0 }),
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: copy * 0.6, fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: copy * 0.92, letterSpacing: '0.08em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
          <svg viewBox="-50 -50 100 100" width={copy * 1.9} height={copy * 1.9} style={{ flex: 'none' }}>
            <polygon points={burst(48)} fill={p.accent} />
            <circle r="9" fill={p.pop} />
          </svg>
          <span>{p.brand}</span>
          <span style={{ width: copy * 1.6, height: 2, background: p.ink, opacity: 0.5 }} />
          <span style={{ fontWeight: 400 }}>{p.dates}</span>
        </div>
        <div style={{ ...displayFace(p.font), ...neon, fontSize: head, lineHeight: caps ? 1.08 : 0.98, letterSpacing: caps ? '0' : '-0.03em', color: p.accent, marginTop: copy * (strip ? 0.4 : 0.9), whiteSpace: 'nowrap', textTransform: caps ? 'uppercase' : 'none', ...(stacked ? { display: 'flex', gap: head * 0.42 } : {}) }}>
          <div>{p.line1}</div>
          <div>{p.line2}</div>
        </div>
        {!strip && p.body && <div style={{ fontSize: copy * 1.16, fontWeight: 400, lineHeight: 1.42, marginTop: copy * 0.8, maxWidth: stacked ? colW : colW * 0.78 }}>{p.body}</div>}
        {!strip && p.cta && (
          <div style={{ marginTop: copy * (stacked ? 1.1 : 1.6) }}>
            <span style={{ display: 'inline-block', padding: `${copy * 0.72}px ${copy * 1.5}px`, background: p.ink, color: p.background, fontWeight: 700, fontSize: copy * 1.12, borderRadius: `${copy * 1.4}px ${copy * 0.4}px ${copy * 1.4}px ${copy * 0.4}px`, boxShadow: `${copy * 0.3}px ${copy * 0.3}px 0 ${p.pop}` }}>{p.cta}</span>
          </div>
        )}
      </div>

      {p.price && (
        <div style={{ position: 'absolute', left: badgeX - badge * 1.05, top: badgeY - badge * 1.05, width: badge * 2.1, height: badge * 2.1, rotate: '8deg' }}>
          <svg viewBox="-105 -105 210 210" width="100%" height="100%" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
            <polygon transform="translate(7 8)" fill={hexA(p.night ? '#0d0612' : p.ink, 0.35)} points={spiky(100)} />
            <polygon fill={p.accent2} points={spiky(100)} />
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: p.night ? p.ink : p.background, lineHeight: 1 }}>
            <span style={{ fontFamily: FONTS.spacemono, fontSize: badge * 0.23 }}>{p.priceLabel}</span>
            <span style={{ fontWeight: 700, fontSize: badge * Math.min(0.54, 2.2 / Math.max(p.price.length, 1)), letterSpacing: '-0.04em', marginTop: badge * 0.04 }}>{p.price}</span>
          </div>
        </div>
      )}
    </div>
  );
}

/** Price badge outline: sixteen shallow points. */
const spiky = (R: number) =>
  Array.from({ length: 32 }, (_, i) => {
    const a = (i * Math.PI) / 16;
    const r = i % 2 ? R * 0.84 : R;
    return `${(Math.sin(a) * r).toFixed(1)},${(-Math.cos(a) * r).toFixed(1)}`;
  }).join(' ');
