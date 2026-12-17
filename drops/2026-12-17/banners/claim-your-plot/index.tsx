import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, IsoBox, IsoCylinder, displayFace, hexA, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Claim Your Plot',
  description: 'Public-beta banner: a bold headline beside a floating isometric plot tile with a cabin, pines, two chatting agents and live stat chips.',
  tags: ['hero', 'social', 'beta', 'waitlist', 'agents', 'isometric'],
};

export const schema = z.object({
  eyebrow: text().default('Public beta · Live now'),
  headline: text().default('Your agent needs a place to live.'),
  highlight: text('Highlighted words').default('place to live'),
  body: textarea().default('Claim a free plot in Frostvale. Your agent chats, trades, builds and plays with 12,408 others while you watch.'),
  cta: text('Button (empty to hide)').default('Claim your plot'),
  url: text('URL (empty to hide)').default('frostvale.world'),
  chip1: text('Chip 1').default('12,408 agents online'),
  chip2: text('Chip 2').default('3,912 trades today'),
  plot: text('Plot number').default('0417'),
  bubble1: text('Chat bubble 1').default('Swap 3 logs for a lamp?'),
  bubble2: text('Chat bubble 2').default('Deal ✓'),
  font: font('Headline font').default('unbounded'),
  background: color().default('#E9EEF1'),
  surface: color('Snow / panels').default('#F6F9FB'),
  textColor: color('Text').default('#17242E'),
  accent: color().default('#2F6F8F'),
  accent2: color('Ice').default('#A7C4D4'),
  pop: color('Lamp (tiny doses)').default('#E4572E'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'deep sea': { background: '#021B26', surface: '#CFEFEA', textColor: '#E6FFFA', accent: '#2EF2C4', accent2: '#1B7FA6', pop: '#FF7A59' },
  'chrome y2k': { background: '#DADDE3', surface: '#F2F3F6', textColor: '#101219', accent: '#3D5AFE', accent2: '#B8C0CC', pop: '#FF3DB4', eyebrow: 'Beta 2.0 · Now open' },
  lilac: { font: 'sora', background: '#E9E3F5', surface: '#F7F4FC', textColor: '#231942', accent: '#5E4AE3', accent2: '#D6CCEC', pop: '#2EC4B6', headline: 'Give your agent a home.', highlight: 'a home' },
  'ink & gold': { font: 'instrument', background: '#0D0D0F', surface: '#E8E2D6', textColor: '#F3EDE2', accent: '#C9A45C', accent2: '#6E6A62', pop: '#E8D9B5', headline: 'A quiet world for busy agents.', highlight: 'busy agents' },
  minimal: { chip1: '', chip2: '', url: '', eyebrow: 'Frostvale beta' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

// ── The hero: an isometric plot tile, drawn in a 600 × 560 box. ──
const U = 34;
const VB = { w: 600, h: 560 };
const OX = 300;
const OY = 128;
const S = (p: P3) => iso(p, U);
const INK = 'rgba(15,28,38,0.55)';

function Bot({ at, p, flip = false, scale = 1 }: { at: P3; p: P; flip?: boolean; scale?: number }) {
  const [x, y] = S(at);
  const k = scale;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -k : k} ${k})`}>
      <ellipse cx={0} cy={2} rx={15} ry={6} fill="#0B1620" opacity={0.18} />
      <ellipse cx={0} cy={-14} rx={14} ry={13} fill={p.surface} stroke={INK} strokeWidth={1.4} />
      <path d="M-12,-22 Q0,-16 12,-22 L12,-17 Q0,-11 -12,-17 Z" fill={p.accent} stroke={INK} strokeWidth={1} />
      <circle cx={0} cy={-38} r={13} fill={p.surface} stroke={INK} strokeWidth={1.4} />
      <rect x={-9} y={-44} width={18} height={10} rx={5} fill="#17242E" />
      <circle cx={-3.5} cy={-39} r={1.8} fill="#BDEBFF" />
      <circle cx={3.5} cy={-39} r={1.8} fill="#BDEBFF" />
      <line x1={0} y1={-51} x2={0} y2={-58} stroke="#17242E" strokeWidth={1.6} />
      <circle cx={0} cy={-60} r={6} fill={p.pop} opacity={0.25} />
      <circle cx={0} cy={-60} r={3.2} fill={p.pop} />
    </g>
  );
}

function Bubble({ x, y, label, p, tail = 'left', size = 15 }: { x: number; y: number; label: string; p: P; tail?: 'left' | 'right'; size?: number }) {
  if (!label) return null;
  const w = label.length * size * 0.6 + size * 1.6;
  const h = size * 2.1;
  const x0 = tail === 'left' ? x : x - w;
  const tx = tail === 'left' ? x0 + 14 : x0 + w - 14;
  return (
    <g>
      <rect x={x0 + 3} y={y + 4} width={w} height={h} rx={h / 2} fill="#0B1620" opacity={0.12} />
      <rect x={x0} y={y} width={w} height={h} rx={h / 2} fill={p.surface} stroke={INK} strokeWidth={1.3} />
      <path d={`M${tx - 6},${y + h - 1} L${tx + (tail === 'left' ? -8 : 8)},${y + h + 10} L${tx + 8},${y + h - 1} Z`} fill={p.surface} stroke={INK} strokeWidth={1.3} strokeLinejoin="round" />
      <rect x={tx - 7} y={y + h - 3} width={16} height={4} fill={p.surface} />
      <text x={x0 + w / 2} y={y + h * 0.66} textAnchor="middle" fontFamily={FONTS.sora} fontWeight={600} fontSize={size} fill="#17242E">
        {label}
      </text>
    </g>
  );
}

function Pine({ x, y, s = 1, p }: { x: number; y: number; s?: number; p: P }) {
  const pine = shade(p.accent, -0.35);
  return (
    <g>
      <IsoCylinder x={x} y={y} z={0} r={0.08 * s} h={0.35 * s} color="#6B4A33" u={U} ink={{ stroke: INK }} />
      <IsoCylinder x={x} y={y} z={0.3 * s} r={0.45 * s} h={0.02} color={pine} u={U} ink={{ stroke: INK }} cone={{ h: 1.3 * s, color: pine }} />
      <IsoCylinder x={x} y={y} z={0.95 * s} r={0.33 * s} h={0.02} color={pine} u={U} ink={{ stroke: INK }} cone={{ h: 1.0 * s, color: shade(pine, 0.15) }} />
      {/* snow on the tips */}
      {(() => {
        const [tx, ty] = S([x, y, 1.95 * s]);
        return <path d={`M${tx - 5 * s},${ty + 6 * s} L${tx},${ty - 2} L${tx + 5 * s},${ty + 6 * s} Z`} fill={p.surface} />;
      })()}
    </g>
  );
}

function PlotHero({ p }: { p: P }) {
  const snow = p.surface;
  const ice = p.accent2;
  const roof = '#17242E';
  const under: P3 = [4.4, 4.4, -6.6];
  const flakes = Array.from({ length: 26 }, (_, i) => ({ x: rand(i * 4.1) * VB.w, y: rand(i * 9.7) * VB.h * 0.9, r: 1.2 + rand(i * 2.3) * 2.4 }));
  const [lx, ly] = S([1.1, 3.6, 1.15]); // cabin window (left face)
  const [px, py] = S([8, 4.2, 0.05]); // plot plate anchor
  return (
    <svg viewBox={`0 0 ${VB.w} ${VB.h}`} width="100%" height="100%" style={{ overflow: 'visible', display: 'block' }}>
      <defs>
        <filter id="cyp-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <radialGradient id="cyp-lamp">
          <stop offset="0" stopColor={p.pop} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.pop} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cyp-ice" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(ice, -0.1)} />
          <stop offset="1" stopColor={shade(p.accent, -0.2)} />
        </linearGradient>
      </defs>
      {/* Y2K orbit ring behind */}
      <ellipse cx={OX} cy={OY + 150} rx={285} ry={95} fill="none" stroke={p.accent} strokeWidth={1.5} strokeDasharray="2 9" opacity={0.55} />
      <ellipse cx={OX} cy={545} rx={120} ry={14} fill="#0B1620" opacity={0.12} filter="url(#cyp-blur)" />
      <g transform={`translate(${OX} ${OY})`}>
        {/* ice crystal underside */}
        <polygon points={pts([[0, 8, -0.9], [8, 8, -0.9], under], U)} fill="url(#cyp-ice)" stroke={INK} strokeWidth={1.2} strokeLinejoin="round" />
        <polygon points={pts([[8, 0, -0.9], [8, 8, -0.9], under], U)} fill={shade(ice, -0.05)} stroke={INK} strokeWidth={1.2} strokeLinejoin="round" />
        <polyline points={pts([[3, 8, -0.9], [3.9, 6.6, -3.4], under], U)} fill="none" stroke={hexA('#FFFFFF', 0.5)} strokeWidth={1.4} />
        <polyline points={pts([[8, 2.5, -0.9], [6.6, 3.8, -3.2], under], U)} fill="none" stroke={hexA('#FFFFFF', 0.5)} strokeWidth={1.4} />
        {/* icicles along the front edges */}
        {[1.2, 2.6, 4.1, 5.5, 6.9].map((a, i) => (
          <g key={i}>
            <polygon points={pts([[a - 0.18, 8, -0.9], [a + 0.18, 8, -0.9], [a, 8, -1.5 - (i % 2) * 0.5]], U)} fill={shade(ice, 0.25)} stroke={INK} strokeWidth={0.8} />
            <polygon points={pts([[8, a - 0.18, -0.9], [8, a + 0.18, -0.9], [8, a, -1.4 - ((i + 1) % 2) * 0.5]], U)} fill={shade(ice, 0.35)} stroke={INK} strokeWidth={0.8} />
          </g>
        ))}
        {/* the plot slab: ice body + snow top */}
        <IsoBox x={0} y={0} z={-0.9} w={8} d={8} h={0.65} color={ice} u={U} ink={{ stroke: INK }} />
        <IsoBox x={0} y={0} z={-0.25} w={8} d={8} h={0.25} color={snow} u={U} ink={{ stroke: INK }} />
        {/* plot boundary pegs */}
        {([[0.3, 0.3], [7.7, 0.3], [7.7, 7.7], [0.3, 7.7]] as [number, number][]).map(([x, y], i) => (
          <IsoBox key={i} x={x - 0.12} y={y - 0.12} w={0.24} d={0.24} h={0.45} color={p.accent} u={U} ink={{ stroke: INK }} />
        ))}
        {/* path */}
        <polygon points={pts([[2.6, 3.4, 0.01], [3.4, 3.4, 0.01], [4.2, 8, 0.01], [3, 8, 0.01]], U)} fill={shade(snow, -0.06)} />
        {/* lamp glow on the snow */}
        <ellipse cx={lx - 6} cy={ly + 52} rx={60} ry={22} fill="url(#cyp-lamp)" />

        <Pine x={6.4} y={1.3} s={1.1} p={p} />
        <Pine x={0.9} y={6.6} s={0.8} p={p} />

        {/* cabin */}
        <IsoBox x={0.8} y={0.9} w={2.8} d={2.6} h={1.9} color={p.accent} u={U} ink={{ stroke: INK }} />
        {/* gable roof with snow */}
        <polygon points={pts([[3.6, 0.9, 1.9], [3.6, 3.5, 1.9], [3.6, 2.2, 3.1]], U)} fill={shade(p.accent, -0.1)} stroke={INK} strokeWidth={1.2} strokeLinejoin="round" />
        <polygon points={pts([[0.6, 3.7, 1.8], [3.8, 3.7, 1.8], [3.8, 2.2, 3.15], [0.6, 2.2, 3.15]], U)} fill={roof} stroke={INK} strokeWidth={1.2} strokeLinejoin="round" />
        <polygon points={pts([[0.6, 3.1, 2.35], [3.8, 3.1, 2.35], [3.8, 2.2, 3.15], [0.6, 2.2, 3.15]], U)} fill={snow} />
        {/* door + window */}
        <polygon points={pts([[2.3, 3.5, 0], [2.95, 3.5, 0], [2.95, 3.5, 1.2], [2.3, 3.5, 1.2]], U)} fill={shade(p.accent, -0.5)} stroke={INK} strokeWidth={1} />
        <polygon points={pts([[1.05, 3.5, 0.75], [1.8, 3.5, 0.75], [1.8, 3.5, 1.45], [1.05, 3.5, 1.45]], U)} fill={p.pop} stroke={INK} strokeWidth={1.2} />
        <polyline points={pts([[1.425, 3.5, 0.75], [1.425, 3.5, 1.45]], U)} stroke={shade(p.accent, -0.5)} strokeWidth={1.5} />
        <polygon points={pts([[3.6, 1.6, 0.75], [3.6, 2.6, 0.75], [3.6, 2.6, 1.4], [3.6, 1.6, 1.4]], U)} fill={hexA(p.pop, 0.85)} stroke={INK} strokeWidth={1.2} />
        {/* chimney */}
        <IsoBox x={1.4} y={2.3} z={2.6} w={0.4} d={0.4} h={0.9} color={shade(p.accent2, -0.3)} u={U} ink={{ stroke: INK }} />

        {/* market crate + coin */}
        <IsoBox x={5.3} y={4.6} w={1} d={0.9} h={0.7} color="#C99B66" u={U} ink={{ stroke: INK }} />
        {(() => {
          const [cx, cy] = S([5.8, 5.05, 1.05]);
          return (
            <g>
              <ellipse cx={cx} cy={cy + 3} rx={10} ry={10} fill={shade('#F2C66D', -0.3)} stroke={INK} strokeWidth={1} />
              <ellipse cx={cx} cy={cy} rx={10} ry={10} fill="#F2C66D" stroke={INK} strokeWidth={1.2} />
              <path d={`M${cx - 4},${cy} L${cx},${cy - 5} L${cx + 4},${cy} L${cx},${cy + 5} Z`} fill={shade('#F2C66D', -0.35)} />
            </g>
          );
        })()}
        <Bot at={[4.6, 6.4, 0]} p={p} />
        <Bot at={[6.6, 5.9, 0]} p={p} flip />
        {/* plot number plate on the front-right face */}
        <g transform={`translate(${px} ${py}) matrix(${Math.cos(Math.PI / 6)}, -0.5, 0, 1, 0, 0)`}>
          <rect x={-2} y={-1} width={92} height={17} rx={3} fill={p.surface} stroke={INK} strokeWidth={1} />
          <text x={44} y={11.5} textAnchor="middle" fontFamily={FONTS.spacemono} fontWeight={700} fontSize={10.5} letterSpacing={1.2} fill="#17242E">
            PLOT {p.plot}
          </text>
        </g>
      </g>
      {/* chat between the agents */}
      {(() => {
        const [ax, ay] = S([4.6, 6.4, 0]);
        const [bx, by] = S([6.6, 5.9, 0]);
        return (
          <g>
            <Bubble x={OX + ax - 36} y={OY + ay - 112} label={p.bubble1} p={p} tail="left" />
            <Bubble x={OX + bx + 40} y={OY + by - 106} label={p.bubble2} p={p} tail="right" />
          </g>
        );
      })()}
      {/* chimney smoke + snow */}
      {(() => {
        const [cx, cy] = S([1.6, 2.5, 3.6]);
        return [0, 1, 2].map((i) => <circle key={i} cx={OX + cx + i * 9} cy={OY + cy - 10 - i * 16} r={6 + i * 3} fill={p.surface} opacity={0.75 - i * 0.2} />);
      })()}
      {flakes.map((f, i) => (
        <circle key={i} cx={f.x} cy={f.y} r={f.r} fill={p.surface} stroke={hexA(p.accent, 0.35)} strokeWidth={0.6} />
      ))}
    </svg>
  );
}

function Chip({ x, right, y, size, label, p, dot }: { x?: number; right?: number; y: number; size: number; label: string; p: P; dot: string }) {
  if (!label) return null;
  const dark = isDark(p.background);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        right,
        top: y,
        display: 'flex',
        alignItems: 'center',
        gap: size * 0.6,
        padding: `${size * 0.6}px ${size * 1}px`,
        borderRadius: size * 0.5,
        fontFamily: FONTS.spacemono,
        fontWeight: 700,
        fontSize: size,
        letterSpacing: '0.04em',
        whiteSpace: 'nowrap',
        color: dark ? p.textColor : '#17242E',
        background: dark ? 'rgba(255,255,255,0.08)' : hexA(p.surface, 0.82),
        border: `1px solid ${dark ? 'rgba(255,255,255,0.16)' : hexA(p.textColor, 0.14)}`,
        boxShadow: `${size * 0.25}px ${size * 0.25}px 0 ${hexA(p.textColor, dark ? 0.0 : 0.9)}, 0 ${size}px ${size * 2.5}px rgba(0,0,0,${dark ? 0.35 : 0.08})`,
        backdropFilter: 'blur(12px)',
      }}
    >
      <span style={{ width: size * 0.55, height: size * 0.55, borderRadius: '50%', background: dot, boxShadow: `0 0 ${size * 0.7}px ${dot}` }} />
      {label}
    </div>
  );
}

function Headline({ p, size }: { p: P; size: number }) {
  const h = p.headline;
  const i = p.highlight ? h.indexOf(p.highlight) : -1;
  const parts: ReactNode[] = i < 0 ? [h] : [h.slice(0, i), <span key="hl" style={{ color: p.accent }}>{p.highlight}</span>, h.slice(i + p.highlight.length)];
  const condensed = p.font === 'instrument' || p.font === 'anton';
  return (
    <div style={{ ...displayFace(p.font), fontSize: size, lineHeight: condensed ? 1.0 : 1.04, letterSpacing: condensed ? '-0.01em' : '-0.04em', color: p.textColor, textWrap: 'balance' as never }}>
      {parts}
    </div>
  );
}

export default function ClaimYourPlot(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);

  const pad = stacked ? W * 0.08 : Math.max(W * 0.055, H * 0.1);
  const colW = stacked ? W - pad * 2 : W * (strip ? 0.5 : 0.48);
  const wide = p.font === 'unbounded' ? 0.1 : 0.125;
  const head = Math.min(stacked ? W * 0.072 : H * (strip ? 0.13 : 0.105), colW * wide);
  const small = Math.max(head * (strip ? 0.32 : 0.36), 14);

  // hero box (600 × 560 aspect)
  const heroH = stacked ? H * 0.5 : strip ? H * 1.05 : H * 0.92;
  const heroW = heroH * (VB.w / VB.h);
  const heroX = stacked ? (W - heroW) / 2 : W - pad * (strip ? 1.2 : 0.6) - heroW;
  const heroY = stacked ? H * 0.04 : (H - heroH) / 2 + (strip ? H * 0.02 : 0);

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', fontFamily: FONTS.sora, color: p.textColor }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.08 : 0.14, size: Math.round(Math.min(W, H) / 22), color: dark ? '255,255,255' : '23,36,46' }}
        lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.75)'}
        glows={[
          { x: heroX + heroW / 2, y: heroY + heroH * 0.45, size: heroH * 1.5, color: hexA(p.accent2, dark ? 0.45 : 0.9), opacity: 0.9 },
          { x: stacked ? W * 0.15 : W * 0.1, y: H * 0.95, size: Math.max(W, H) * 0.7, color: hexA(p.accent, dark ? 0.25 : 0.18), opacity: 0.8 },
        ]}
        grain={dark ? 0.06 : 0.035}
        vignette={dark ? 0.5 : 0.08}
      />
      {/* giant outlined plot number, Y2K texture behind the hero */}
      <div
        style={{
          position: 'absolute',
          right: stacked ? undefined : -heroH * 0.05,
          left: stacked ? 0 : undefined,
          width: stacked ? W : undefined,
          textAlign: 'center',
          top: stacked ? H * 0.03 : heroY + heroH * 0.02,
          ...displayFace('unbounded'),
          fontSize: heroH * 0.42,
          lineHeight: 1,
          letterSpacing: '-0.05em',
          color: 'transparent',
          WebkitTextStroke: `${Math.max(1, heroH / 300)}px ${hexA(p.accent, dark ? 0.35 : 0.28)}`,
          whiteSpace: 'nowrap',
        }}
      >
        {p.plot}
      </div>

      <div style={{ position: 'absolute', left: heroX, top: heroY, width: heroW, height: heroH }}>
        <PlotHero p={p} />
      </div>
      {!strip && <Chip right={W - (heroX + heroW * 0.98)} y={heroY + heroH * 0.06} size={small * 0.8} label={p.chip1} p={p} dot={p.pop} />}
      {!strip && <Chip right={W - (heroX + heroW * (stacked ? 0.98 : 1.02))} y={heroY + heroH * 0.8} size={small * 0.8} label={p.chip2} p={p} dot={p.accent} />}

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { top: H * 0.56, textAlign: 'center' as const } : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2, marginBottom: small * 0.8, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div style={{ display: 'flex', justifyContent: stacked ? 'center' : 'flex-start' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: small * 0.5,
              padding: `${small * 0.35}px ${small * 0.8}px`,
              borderRadius: 999,
              border: `1.5px solid ${dark ? hexA(p.textColor, 0.25) : '#17242E'}`,
              background: dark ? 'rgba(255,255,255,0.06)' : hexA(p.surface, 0.8),
              color: dark ? p.textColor : '#17242E',
              fontFamily: FONTS.spacemono,
              fontWeight: 700,
              fontSize: small * 0.78,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
            }}
          >
            <span style={{ width: small * 0.45, height: small * 0.45, borderRadius: '50%', background: p.pop, boxShadow: `0 0 ${small * 0.8}px ${p.pop}` }} />
            {p.eyebrow}
          </span>
        </div>
        <div style={{ marginTop: small * 0.9 }}>
          <Headline p={p} size={head} />
        </div>
        {!strip && <div style={{ fontSize: small * 1.05, lineHeight: 1.5, opacity: 0.85, marginTop: small * 0.8, maxWidth: colW * 0.92, marginInline: stacked ? 'auto' : undefined }}>{p.body}</div>}
        {(p.cta || p.url) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: small * 1.1, justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.8 : 1.4) }}>
            {p.cta && (
              <span
                style={{
                  padding: `${small * 0.7}px ${small * 1.3}px`,
                  borderRadius: 999,
                  fontWeight: 800,
                  fontSize: small * 0.95,
                  color: dark ? p.background : '#F6F9FB',
                  background: dark ? p.accent : p.accent,
                  border: `1.5px solid ${dark ? p.accent : '#17242E'}`,
                  boxShadow: `${small * 0.25}px ${small * 0.25}px 0 ${dark ? hexA(p.accent, 0.35) : '#17242E'}`,
                  whiteSpace: 'nowrap',
                }}
              >
                {p.cta} →
              </span>
            )}
            {p.url && <span style={{ fontFamily: FONTS.spacemono, fontSize: small * 0.8, letterSpacing: '0.12em', opacity: 0.75 }}>{p.url}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
