// Art for the vow film: Nabla title treatment, pixel heart, jellyfish, light shafts.
import type { CSSProperties, ReactNode } from 'react';
import { FONTS, type FontKey } from '@/lib/fonts';
import { displayFace, hexA, mix, rand, shade } from '@/kit';

/** Blend two hex colours. */
export function blend(a: string, b: string, t: number) {
  const p = (h: string, s: number) => (parseInt(h.slice(1), 16) >> s) & 255;
  return '#' + [16, 8, 0].map((s) => Math.round(mix(p(a, s), p(b, s), t)).toString(16).padStart(2, '0')).join('');
}

// Nabla is a colour font. Every layer is mapped to currentColor so the face is one
// flat colour in every browser, and the isometric depth is stacked on by hand.
const NABLA_CSS = `@font-palette-values --op-flat { font-family: 'Nabla'; override-colors: ${Array.from({ length: 32 }, (_, i) => `${i} currentColor`).join(', ')}; }`;
export const NablaPalette = () => <style>{NABLA_CSS}</style>;

export const titleStyle = (font: FontKey, size: number): CSSProperties =>
  ({ ...displayFace(font), ...(font === 'nabla' ? { fontPalette: '--op-flat', letterSpacing: '0.02em' } : { letterSpacing: '-0.01em' }), fontSize: size, lineHeight: 1, whiteSpace: 'nowrap', textTransform: 'uppercase' }) as CSSProperties;

export function DepthText({ children, font = 'nabla', size, face, top, side, edge, depth = 0.085, style }: { children: ReactNode; font?: FontKey; size: number; face: string; top: string; side: string; edge: string; depth?: number; style?: CSSProperties }) {
  const n = Math.max(3, Math.round(size * depth));
  // Nabla's face is an isometric right-hand plane, so its depth runs up and left.
  const [dx, dy] = font === 'nabla' ? [-0.87, -0.5] : [0.8, 0.8];
  const shadow = [
    ...Array.from({ length: n }, (_, i) => `${(dx * (i + 1)).toFixed(1)}px ${(dy * (i + 1)).toFixed(1)}px 0 ${blend(side, edge, (i / n) * 0.55)}`),
    `${(dx * n * 0.4).toFixed(1)}px ${(size * 0.09).toFixed(1)}px ${(size * 0.12).toFixed(1)}px ${hexA(edge, 0.8)}`,
  ].join(', ');
  const mask = 'linear-gradient(180deg, black 22%, transparent 74%)';
  return (
    <div style={{ position: 'relative', display: 'inline-block', ...titleStyle(font, size), ...style }}>
      <span style={{ color: face, textShadow: shadow }}>{children}</span>
      <span style={{ position: 'absolute', left: 0, top: 0, color: top, maskImage: mask, WebkitMaskImage: mask }}>{children}</span>
    </div>
  );
}

const HEART = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
export function PixelHeart({ size, color, shine = '#FFFFFF', style }: { size: number; color: string; shine?: string; style?: CSSProperties }) {
  return (
    <svg width={size} height={(size * 6) / 7} viewBox="0 0 7 6" shapeRendering="crispEdges" style={{ display: 'inline-block', flex: 'none', ...style }}>
      {HEART.flatMap((row, y) => [...row].map((c, x) => (c === 'X' ? <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={x === 1 && y === 1 ? shine : x > 4 || y > 3 ? shade(color, -0.18) : color} /> : null)))}
    </svg>
  );
}

const f1 = (n: number) => n.toFixed(1);

/** `phase` (radians) drives the bell's pulse and the tentacles' sway. */
export function Jelly({ x, y, s, phase, color, ink, rot = 0, id }: { x: number; y: number; s: number; phase: number; color: string; ink: string; rot?: number; id: string }) {
  const p = Math.sin(phase);
  const w = 60 * (1 + p * 0.1);
  const h = 62 * (1 - p * 0.09);
  const tent = (x0: number, len: number, k: number, amp: number) => {
    let d = `M${x0},4`;
    for (let i = 1; i <= 10; i++) {
      const t = i / 10;
      d += ` L${f1(x0 * (1 - t * 0.35) + Math.sin(t * 6 - phase + k) * amp * t)},${f1(4 + t * len)}`;
    }
    return d;
  };
  const hem = Array.from({ length: 6 }, (_, i) => {
    const x1 = w - (i * w) / 3;
    const x2 = x1 - w / 3;
    return `Q${f1((x1 + x2) / 2)},${14 + (i % 2) * 4} ${f1(x2)},2`;
  }).join(' ');
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${s})`}>
      <defs>
        <radialGradient id={`${id}-b`} cx="0.5" cy="0.75" r="0.8">
          <stop offset="0" stopColor={ink} stopOpacity="0.95" />
          <stop offset="0.35" stopColor={color} stopOpacity="0.8" />
          <stop offset="1" stopColor={color} stopOpacity="0.28" />
        </radialGradient>
        <radialGradient id={`${id}-h`}>
          <stop offset="0" stopColor={color} stopOpacity="0.5" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-t`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="190">
          <stop offset="0" stopColor={color} stopOpacity="0.95" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cy="-10" r="150" fill={`url(#${id}-h)`} />
      <g fill="none" stroke={`url(#${id}-t)`} strokeLinecap="round" strokeLinejoin="round">
        {[-46, -30, 30, 46].map((t, i) => (
          <path key={t} d={tent(t, 170 - (i % 2) * 34, i * 0.7, 13)} strokeWidth="3" />
        ))}
        {[-15, 0, 15].map((t, i) => (
          <path key={t} d={tent(t, 118 + i * 14, i * 1.3 + 2, 17)} strokeWidth="9" opacity="0.6" />
        ))}
      </g>
      <path d={`M${f1(-w)},2 C${f1(-w)},${f1(-h * 0.75)} ${f1(-w * 0.55)},${f1(-h)} 0,${f1(-h)} C${f1(w * 0.55)},${f1(-h)} ${f1(w)},${f1(-h * 0.75)} ${f1(w)},2 ${hem} Z`} fill={`url(#${id}-b)`} stroke={blend(color, ink, 0.4)} strokeWidth="2.5" strokeLinejoin="round" />
      {[-0.5, -0.17, 0.17, 0.5].map((k) => (
        <path key={k} d={`M${f1(k * w * 0.5)},${f1(-h * 0.86)} Q${f1(k * w * 1.5)},${f1(-h * 0.5)} ${f1(k * w * 1.55)},-2`} fill="none" stroke={ink} strokeWidth="1.8" opacity="0.35" />
      ))}
      <ellipse cx={-w * 0.42} cy={-h * 0.58} rx="12" ry="6" transform={`rotate(-42 ${f1(-w * 0.42)} ${f1(-h * 0.58)})`} fill={ink} opacity="0.85" />
    </g>
  );
}

/** Light falling from the surface. */
export function Shafts({ w, h, color, phase = 0, opacity = 0.3, id }: { w: number; h: number; color: string; phase?: number; opacity?: number; id: string }) {
  return (
    <g opacity={opacity} style={{ mixBlendMode: 'screen' }}>
      <defs>
        <linearGradient id={`${id}-sh`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.9" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
        <filter id={`${id}-sb`} x="-30%" y="-10%" width="160%" height="120%">
          <feGaussianBlur stdDeviation={w * 0.008} />
        </filter>
      </defs>
      <g filter={`url(#${id}-sb)`}>
        {Array.from({ length: 7 }, (_, i) => {
          const x = w * (0.04 + i * 0.16) + Math.sin(phase + i * 1.7) * w * 0.02;
          const b = w * (0.03 + rand(i * 5.3) * 0.05);
          const lean = w * (0.1 + i * 0.012);
          const foot = h * (0.75 + rand(i) * 0.3);
          return <polygon key={i} points={`${f1(x)},-20 ${f1(x + b * 0.6)},-20 ${f1(x - lean + b * 2)},${f1(foot)} ${f1(x - lean - b)},${f1(foot)}`} fill={`url(#${id}-sh)`} opacity={0.35 + 0.5 * rand(i * 9.1) + 0.14 * Math.sin(phase * 2 + i)} />;
        })}
      </g>
    </g>
  );
}

export const BODY = FONTS.rubikmono;
export const LABEL = FONTS.pressstart;
