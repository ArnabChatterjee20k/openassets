import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS, type FontKey } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { FilmOverlay, displayFace, rand, shade } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Night Swim',
  description: 'Event banner for a pool after dark: a two-word headline stands half in the water, dry and flat above the line, bent and dark in the lit water below it, with a concrete diving tower and one swimmer in a coral cap.',
  tags: ['event', 'night swim', 'pool', 'lido', 'social', 'ticket', 'brutalist'],
};

export const schema = z.object({
  brand: text('Brand').default('Slab Lido'),
  note: text('Note, top').default('First night swim since 1994'),
  line1: text('Headline, dry line').default('NIGHT'),
  line2: text('Headline, half under').default('SWIM'),
  date: text('Date').default('Fri 22 Jan'),
  time: text('Time').default('7–11 pm'),
  detail: text('Detail').default('Water 27 °C, £9'),
  cta: text('Button (empty to hide)').default('Book a spot'),
  font: font('Headline font').default('archivo'),
  background: color('Night').default('#021B26'),
  wall: color('Pool wall').default('#0B3A49'),
  concrete: color('Tower').default('#8FA9A8'),
  textColor: color('Dry type').default('#E6FFFA'),
  water: color('Water, surface').default('#2EF2C4'),
  deep: color('Water, deep').default('#06475E'),
  sunk: color('Sunk type').default('#032230'),
  cap: color('Swim cap').default('#FF7A59'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'day-ticket': {
    note: 'Opening weekend', line1: 'FIRST', line2: 'DIP', date: 'Sat 1 May', time: '6 am–8 pm', detail: 'Kids swim free', cta: 'Get day tickets',
    background: '#F2EBDD', wall: '#E0D3BA', concrete: '#C3B699', textColor: '#111111', water: '#5FA8F5', deep: '#143C86', sunk: '#0D2A66', cap: '#D9381E',
  },
  'full-moon': {
    note: 'Sound system in the deep end', line1: 'FULL', line2: 'MOON', date: 'Sun 21 Feb', time: '9 pm–late', detail: 'Over 18s, £14', cta: 'Join the list',
    background: '#12001F', wall: '#2A0A45', concrete: '#7C6A94', textColor: '#FBEFFF', water: '#C45CFF', deep: '#3A0A6B', sunk: '#1C0033', cap: '#FFD600',
  },
  'cold-club': {
    note: 'Heating off, kettle on', line1: 'COLD', line2: 'CLUB', date: 'Every Sunday', time: '7–9 am', detail: 'Water 6 °C, £4', cta: 'Sign the waiver', font: 'anton',
    background: '#E9EEF1', wall: '#CBD7DE', concrete: '#9FB0BA', textColor: '#17242E', water: '#A9D3E3', deep: '#1F5A78', sunk: '#174A63', cap: '#E4572E',
  },
  'swim-school': {
    note: 'Ten weeks, ages 5 to 85', line1: 'LEARN', line2: 'TO SWIM', date: 'From 11 Jan', time: 'Mon & Wed', detail: '£68 a course', cta: 'Find a class', font: 'dela',
    background: '#2E120B', wall: '#4A2114', concrete: '#B98468', textColor: '#FFEDE0', water: '#FFB26B', deep: '#8A2F12', sunk: '#4A1608', cap: '#2EF2C4',
  },
};

type P = z.infer<typeof schema> & BannerSize;

const luma = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

// Cap widths of Archivo Black in em; other faces scale from it. The text is then
// set to exactly the estimated length, so any font fills the same block.
const WIDE: Record<string, number> = { I: 0.4, J: 0.66, L: 0.64, E: 0.69, F: 0.65, T: 0.69, M: 0.96, W: 1.08, O: 0.82, G: 0.82, Q: 0.82, N: 0.8, H: 0.8, ' ': 0.26, '1': 0.55, '-': 0.4, '.': 0.32 };
const SCALE: Partial<Record<FontKey, number>> = { anton: 0.62, bebas: 0.56, shoulders: 0.6, dela: 1.12, unbounded: 1.2, rubikmono: 1.2, bungee: 1.02, syne: 1.1 };
const em = (s: string, f: FontKey) => Math.max(0.5, [...s.toUpperCase()].reduce((w, c) => w + (WIDE[c] ?? 0.76), 0) * (SCALE[f] ?? 0.96));
const capOf = (f: FontKey) => ({ anton: 0.86, bebas: 0.7, shoulders: 0.72, dela: 0.76 })[f as 'anton'] ?? 0.7;

/** Side view of the tower. Feet at (0, 0), y up, about 300 tall; boards reach left over the water. */
function Tower({ x, y, s, p, lit }: { x: number; y: number; s: number; p: P; lit: boolean }) {
  const c = p.concrete;
  const profile = 'M28,90 V-52 L-10,-68 V-84 H28 V-142 L-34,-164 V-180 H28 V-232 L-62,-262 V-282 H76 V90 Z';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M76,90 V-282 L96,-292 V90 Z" fill={shade(c, -0.55)} />
      <path d="M-62,-282 H76 L96,-292 H-42 Z" fill={shade(c, 0.28)} />
      <path d={profile} fill={shade(c, -0.18)} />
      {/* Board marks from the timber shuttering. */}
      <g stroke={shade(c, -0.42)} strokeWidth={0.9} opacity={0.75}>
        {[36, 44, 52, 60, 68].map((k) => (
          <line key={k} x1={k} x2={k} y1={-280} y2={90} />
        ))}
        {[-226, -150, -74, 2].map((k) => (
          <line key={k} x1={28} x2={76} y1={k} y2={k} strokeWidth={1.6} />
        ))}
      </g>
      {/* Undersides catch the light from the pool. */}
      {['M28,-232 L-62,-262 V-256 L28,-224 Z', 'M28,-142 L-34,-164 V-158 L28,-135 Z', 'M28,-52 L-10,-68 V-62 L28,-45 Z'].map((d) => (
        <path key={d} d={d} fill={p.water} opacity={lit ? 0.75 : 0.35} />
      ))}
      {[-204, -112, -22].map((k) => (
        <g key={k}>
          <circle cx={52} cy={k} r={13} fill={shade(c, -0.62)} />
          <circle cx={52} cy={k} r={13} fill={p.water} opacity={lit ? 0.85 : 0.35} />
          <path d={`M39,${k} a13,13 0 0 1 26,0 a13,10 0 0 0 -26,0`} fill={shade(c, -0.7)} opacity={0.7} />
        </g>
      ))}
      <g stroke={shade(c, 0.45)} strokeWidth={2.6} strokeLinecap="round" fill="none">
        <path d="M-52,-282 V-304 H74 V-282 M-10,-304 V-282 M32,-304 V-282" />
        <path d="M-26,-180 V-198 H26" />
        <path d="M-4,-84 V-101 H26" />
      </g>
    </g>
  );
}

/** Front-crawl swimmer moving left; (0, 0) is the waterline under the chin. Head and arm only: the body is drawn below. */
function SwimmerDry({ p }: { p: P }) {
  const skin = '#E9B796';
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {/* Arm swinging over, well clear of the head: upper arm, forearm, flat hand. */}
      <path d="M56,4 C66,-14 76,-34 80,-56" fill="none" stroke={shade(skin, -0.12)} strokeWidth={19} />
      <path d="M80,-57 C68,-76 48,-88 24,-94" fill="none" stroke={skin} strokeWidth={14} />
      <path d="M26,-101 C12,-104 -4,-102 -12,-95 C-4,-89 12,-87 25,-88 Z" fill={skin} />
      <path d="M40,6 C46,-8 62,-12 84,-4 L90,6 Z" fill={shade(skin, -0.06)} />
      <path d="M-27,6 C-30,-14 -18,-34 6,-35 C28,-35 38,-20 37,6 Z" fill={skin} />
      <path d="M-20,-14 C-15,-36 2,-44 16,-41 C34,-38 43,-22 40,2 C26,-2 0,-10 -20,-14 Z" fill={p.cap} />
      <path d="M-9,-26 C-2,-35 8,-37 16,-35" fill="none" stroke="#FFFFFF" strokeOpacity={0.75} strokeWidth={4} />
      <path d="M-14,-9 L36,-1" stroke={p.sunk} strokeWidth={4} />
      <ellipse cx={-17} cy={-8} rx={9} ry={7} fill={p.sunk} />
      <ellipse cx={-19} cy={-10} rx={3.4} ry={2.4} fill="#FFFFFF" opacity={0.8} />
    </g>
  );
}

export default function NightSwim(p: P) {
  const { width: W, height: H } = p;
  const strip = W / H > 3;
  const square = W / H < 1.3;
  const dark = luma(p.background) < 140;
  const onDeep = luma(p.deep) < 140 ? '#F2FFFC' : '#0A1A20';
  const U = Math.min(W / 1600, H / 900) * (square ? 1.32 : strip ? 1.7 : 1);
  const pad = strip ? H * 0.13 : square ? W * 0.065 : W * 0.042;

  // Headline block: both lines set to the same width, so the shorter word is taller.
  const cap = capOf(p.font);
  const [e1, e2] = [em(p.line1, p.font), em(p.line2, p.font)];
  const topRow = strip ? 0 : square ? H * 0.4 : H * 0.145;
  const room = strip ? H * 0.8 : square ? H * 0.43 : H * 0.6;
  const gap = room * 0.055;
  const maxW = strip ? W * 0.42 : square ? W * 0.765 : W * 0.68;
  const B = Math.min(maxW, (room - gap) / (cap / e1 + cap / e2));
  const [f1, f2] = [B / e1, B / e2];
  const y1 = (strip ? H * 0.1 : topRow) + f1 * cap;
  const y2 = y1 + gap + f2 * cap;
  const line = y2 - f2 * cap * 0.46; // waterline cuts the second word near its middle

  // Waterline as one gentle wave, reused for the clip, the crest and the glow.
  const wave = (x: number) => line + Math.sin((x / W) * 9.5 + 0.6) * H * 0.008 + Math.sin((x / W) * 23 + 2) * H * 0.0036;
  const crest = Array.from({ length: 81 }, (_, i) => `${i ? 'L' : 'M'}${((i / 80) * W).toFixed(1)},${wave((i / 80) * W).toFixed(1)}`).join('');

  // The whole tower fits above the line, handrail included.
  const towerS = strip ? (line * 0.94) / 306 : square ? (H * 0.55) / 300 : (line * 0.92) / 306;
  const tx = W - pad - towerS * 96;
  const sx = strip ? W * 0.76 : square ? pad + B + 48 * U : Math.max(pad + B + 46 * U, pad + B + (tx - pad - B) * 0.36);
  const ss = U * (square ? 1.02 : strip ? 0.66 : 1.25);
  const swimmerY = wave(sx);

  const word = (which: 1 | 2, fill: string): ReactNode => {
    const s = which === 1 ? p.line1 : p.line2;
    return (
      <text x={pad} y={which === 1 ? y1 : y2} textLength={B} lengthAdjust="spacingAndGlyphs" fill={fill} style={{ ...displayFace(p.font), fontSize: which === 1 ? f1 : f2 }}>
        {s.toUpperCase()}
      </text>
    );
  };
  const label = { fontFamily: FONTS.spacemono, fontWeight: 700 } as const;
  const small = strip ? H * 0.07 : 29 * U;

  // Under the water everything shifts sideways and grows a touch, as refraction does.
  const bend = `translate(${B * 0.018} 0) translate(${pad + B / 2} ${line}) scale(1.03 1.06) translate(${-(pad + B / 2)} ${-line})`;

  const facts = (
    <>
      <span style={{ ...displayFace(p.font), fontSize: strip ? H * 0.15 : square ? 56 * U : 74 * U, lineHeight: 1, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>{p.date}</span>
      <span style={{ ...label, fontSize: strip ? H * 0.078 : square ? 30 * U : 37 * U, lineHeight: 1.2, whiteSpace: 'nowrap' }}>
        {p.time}
        <br />
        {p.detail}
      </span>
    </>
  );
  const bs = strip ? H * 0.076 : square ? 31 * U : 36 * U;
  const button = p.cta && (
    <span style={{ ...label, background: onDeep, color: shade(p.deep, -0.3), fontSize: bs, lineHeight: 1, padding: `${bs * (strip ? 0.55 : 0.78)}px ${bs}px`, whiteSpace: 'nowrap', alignSelf: strip ? 'flex-start' : 'center' }}>{p.cta}</span>
  );

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.background }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, display: 'block' }}>
        <defs>
          <linearGradient id="ns-air" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={shade(p.background, dark ? -0.35 : 0.3)} />
            <stop offset="1" stopColor={dark ? shade(p.background, 0.06) : p.background} />
          </linearGradient>
          <linearGradient id="ns-water" x1="0" y1={line} x2="0" y2={H} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={p.water} />
            <stop offset={strip ? 0.55 : 0.42} stopColor={shade(p.water, -0.22)} />
            <stop offset={strip ? 1 : 0.78} stopColor={p.deep} />
            <stop offset="1" stopColor={shade(p.deep, -0.12)} />
          </linearGradient>
          <linearGradient id="ns-beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.textColor} stopOpacity={dark ? 0.3 : 0} />
            <stop offset="1" stopColor={p.textColor} stopOpacity="0" />
          </linearGradient>
          <radialGradient id="ns-lamp">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.85" />
            <stop offset="0.3" stopColor={p.water} stopOpacity="0.5" />
            <stop offset="1" stopColor={p.water} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ns-fade" x1="0" y1={line} x2="0" y2={H} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.35" stopColor="#fff" stopOpacity="0.8" />
            <stop offset={strip ? 1 : 0.66} stopColor="#fff" stopOpacity={strip ? 0.3 : 0.06} />
          </linearGradient>
          <mask id="ns-depth" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}><rect width={W} height={H} fill="url(#ns-fade)" /></mask>
          <clipPath id="ns-dry"><path d={`${crest}L${W},-10L0,-10Z`} /></clipPath>
          <clipPath id="ns-wet"><path d={`${crest}L${W},${H}L0,${H}Z`} /></clipPath>
          <filter id="ns-refract" filterUnits="userSpaceOnUse" x="0" y={line - H * 0.1} width={W} height={H - line + H * 0.1}>
            <feTurbulence type="fractalNoise" baseFrequency={`${0.0035 / U} ${0.013 / U}`} numOctaves={2} seed={8} />
            <feDisplacementMap in="SourceGraphic" scale={46 * U} xChannelSelector="R" yChannelSelector="G" />
          </filter>
          {/* Caustics: the creases of turbulent noise, kept as thin bright lines. */}
          <filter id="ns-caustic" filterUnits="userSpaceOnUse" x="0" y={line - 20} width={W} height={H - line + 20} colorInterpolationFilters="sRGB">
            <feTurbulence type="turbulence" baseFrequency={`${0.006 / U} ${0.013 / U}`} numOctaves={1} seed={21} result="n" />
            <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -9 -9 0 0 1.35" />
            <feComposite in2="SourceGraphic" operator="in" />
          </filter>
          <filter id="ns-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={16 * U} /></filter>
          <filter id="ns-blur" x="-20%" y="-300%" width="140%" height="700%"><feGaussianBlur stdDeviation={9 * U} /></filter>
        </defs>

        {/* ── Above the line ── */}
        <rect width={W} height={H} fill="url(#ns-air)" />
        {dark && [0.98, 0.82].map((k, i) => (
          <polygon key={k} points={`${W * k - 8 * U},${-20} ${W * k + 8 * U},${-20} ${W * (k - 0.3 - i * 0.16)},${line} ${W * (k - 0.62 - i * 0.14)},${line}`} fill="url(#ns-beam)" opacity={0.62 - i * 0.2} filter="url(#ns-soft)" />
        ))}
        {/* Far wall of the pool: board-marked concrete with a coping stone. */}
        <rect x={0} y={line - H * 0.15} width={W} height={H * 0.18} fill={p.wall} />
        {Array.from({ length: 60 }, (_, i) => (
          <rect key={i} x={(i / 60) * W} y={line - H * 0.128} width={W / 60} height={H * 0.16} fill={rand(i * 3.3) > 0.5 ? '#FFFFFF' : '#000000'} opacity={0.02 + rand(i * 5.1) * 0.05} />
        ))}
        <rect x={0} y={line - H * 0.15} width={W} height={H * 0.022} fill={shade(p.wall, dark ? 0.2 : 0.35)} />
        <rect x={0} y={line - H * 0.09} width={W} height={H * 0.1} fill={p.water} opacity={dark ? 0.2 : 0.12} filter="url(#ns-blur)" />
        <Tower x={tx} y={line} s={towerS} p={p} lit={dark} />
        <g clipPath="url(#ns-dry)">
          {word(1, p.textColor)}
          {word(2, p.textColor)}
        </g>

        {/* ── Below the line ── */}
        <g clipPath="url(#ns-wet)">
          <rect x={0} y={line - 40} width={W} height={H} fill="url(#ns-water)" />
          <g filter="url(#ns-refract)">
            <g stroke={p.sunk} strokeWidth={2 * U} opacity={0.16}>
              {Array.from({ length: Math.ceil(W / (62 * U)) + 1 }, (_, i) => (
                <line key={i} x1={i * 62 * U} x2={i * 62 * U} y1={line - 40} y2={H} />
              ))}
              {Array.from({ length: Math.ceil((H - line) / (62 * U)) + 1 }, (_, i) => (
                <line key={i} x1={0} x2={W} y1={line + (i + 0.4) * 62 * U} y2={line + (i + 0.4) * 62 * U} />
              ))}
            </g>
            <g transform={`translate(${14 * U} 0)`} opacity={0.62}>
              <rect x={tx + 28 * towerS} y={line - 30} width={48 * towerS} height={H} fill={p.sunk} />
            </g>
            <g transform={bend}>{word(2, p.sunk)}</g>
            {/* The swimmer's body, tinted by the water. */}
            <g transform={`translate(${sx} ${swimmerY}) scale(${ss})`} strokeLinecap="round" fill="none">
              <path d="M22,10 C70,24 120,26 168,22" stroke={shade(p.sunk, 0.12)} strokeWidth={34} />
              <path d="M160,22 C196,22 222,34 256,26 M160,26 C194,34 214,46 246,50" stroke="#C99C86" strokeWidth={13} />
              <path d="M26,18 C10,44 -20,56 -52,52" stroke="#C99C86" strokeWidth={14} />
            </g>
          </g>
          {/* Pool lamp in the wall and the light it throws. */}
          <ellipse cx={strip ? W * 0.56 : W * 0.5} cy={line + (H - line) * 0.2} rx={W * 0.3} ry={(H - line) * 0.5} fill="url(#ns-lamp)" opacity={0.34} />
          {/* Caustics die away with depth, which keeps the details at the bottom clean. */}
          <g mask="url(#ns-depth)">
            <rect x={0} y={line - 20} width={W} height={H} filter="url(#ns-caustic)" opacity={0.42} style={{ mixBlendMode: 'screen' }} />
          </g>
        </g>
        <path d={crest} fill="none" stroke="#FFFFFF" strokeOpacity={0.3} strokeWidth={16 * U} filter="url(#ns-blur)" />
        <path d={crest} fill="none" stroke={shade(p.water, 0.72)} strokeWidth={5 * U} />

        {/* Swimmer above the line, with a bow wave and drops off the hand. */}
        <g transform={`translate(${sx} ${swimmerY}) scale(${ss})`}>
          <SwimmerDry p={p} />
          <path d="M-74,4 C-60,-7 -46,-6 -34,1 C-14,10 26,9 48,2 C80,-6 130,6 190,3 C120,14 -30,18 -74,4 Z" fill={shade(p.water, 0.82)} />
          {[[-56, -12, 5], [-72, -26, 3.4], [-50, -30, 3.6], [-86, -8, 3], [-22, -80, 4.4], [-32, -64, 3], [6, -74, 3.4], [46, -72, 3], [106, -22, 3.6]].map(([x, y, r]) => (
            <circle key={x} cx={x} cy={y} r={r} fill={shade(p.water, 0.82)} />
          ))}
        </g>
        {/* Steam off the warm water. */}
        {dark && Array.from({ length: 7 }, (_, i) => (
          <ellipse key={i} cx={W * (0.06 + i * 0.15)} cy={line - H * (0.03 + rand(i * 4.4) * 0.05)} rx={W * (0.05 + rand(i) * 0.05)} ry={H * 0.014} fill="#FFFFFF" opacity={0.11} filter="url(#ns-blur)" />
        ))}
      </svg>

      <FilmOverlay grain={dark ? 0.09 : 0.06} vignette={dark ? 0.32 : 0.06} />

      {/* Top row: who, and why it is news. */}
      {!strip && (
        <div style={{ position: 'absolute', left: pad, right: square ? pad : undefined, top: square ? pad : pad * 0.72, display: 'flex', flexDirection: square ? 'column' : 'row', gap: (square ? 10 : 26) * U, alignItems: square ? 'flex-start' : 'center', color: p.textColor, ...label, fontSize: small, lineHeight: 1.2 }}>
          {p.logo ? <img src={p.logo} alt="" style={{ height: 50 * U, objectFit: 'contain' }} /> : <span style={{ background: p.textColor, color: p.background, padding: `${7 * U}px ${14 * U}px` }}>{p.brand}</span>}
          <span style={{ maxWidth: square ? W * 0.42 : undefined }}>{p.note}</span>
        </div>
      )}
      {strip ? (
        <div style={{ position: 'absolute', left: pad + B + W * 0.03, top: H * 0.1, display: 'flex', flexDirection: 'column', gap: H * 0.032, color: p.textColor }}>
          <span style={{ ...label, fontSize: small, lineHeight: 1 }}>{p.brand}</span>
          {facts}
        </div>
      ) : (
        <div style={{ position: 'absolute', left: pad, right: pad, bottom: square ? pad : pad * 0.72, display: 'flex', alignItems: 'center', gap: 34 * U, color: onDeep }}>
          {facts}
          <span style={{ flex: 1 }} />
          {button}
        </div>
      )}
      {strip && button && <div style={{ position: 'absolute', left: pad + B + W * 0.03, bottom: H * 0.1, display: 'flex' }}>{button}</div>}
    </div>
  );
}
