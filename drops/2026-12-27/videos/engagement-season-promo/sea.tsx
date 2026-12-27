// Art for the promo: the hinged clam, jellyfish, kelp, light shafts, pixel heart
// and the Nabla title treatment.
import type { CSSProperties, ReactNode } from 'react';
import type { FontKey } from '@/lib/fonts';
import { clamp, displayFace, hexA, mix, rand, shade } from '@/kit';

export interface SeaColors {
  background: string;
  surface: string;
  ink: string;
  accent: string;
  accent2: string;
  pop: string;
}

/** Blend two hex colours. */
export function blend(a: string, b: string, t: number) {
  const p = (h: string, s: number) => (parseInt(h.slice(1), 16) >> s) & 255;
  return '#' + [16, 8, 0].map((s) => Math.round(mix(p(a, s), p(b, s), t)).toString(16).padStart(2, '0')).join('');
}

// ---- Type ---------------------------------------------------------------------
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

// ---- Clam -----------------------------------------------------------------------
const RIBS = 9;
const R = 200;
const f1 = (n: number) => n.toFixed(1);
const ribAngle = (i: number) => mix(0.1, Math.PI - 0.1, i / RIBS);
const radius = (a: number, k = 1) => R * k * (0.8 + 0.2 * Math.sin(a) ** 1.2);
const at = (a: number, k = 1, bump = 1): [number, number] => [-Math.cos(a) * radius(a, k) * bump, -Math.sin(a) * radius(a, k) * bump];

/** Scalloped fan opening upward from a hinge at 0,0. */
function fan(k = 1, hinge = 30) {
  let d = `M${-hinge * k},0 L${at(ribAngle(0), k).map(f1).join(',')}`;
  for (let i = 0; i < RIBS; i++) d += ` Q${at((ribAngle(i) + ribAngle(i + 1)) / 2, k, 1.13).map(f1).join(',')} ${at(ribAngle(i + 1), k).map(f1).join(',')}`;
  return `${d} L${hinge * k},0 Z`;
}
const FAN = fan();
const INNER = fan(0.93);

function Ribs({ dark, light, inside }: { dark: string; light: string; inside: boolean }) {
  return (
    <>
      {Array.from({ length: RIBS }, (_, i) => {
        const a = (ribAngle(i) + ribAngle(i + 1)) / 2;
        const [x, y] = at(a, 0.98);
        return <path key={i} d={`M${x * 0.2},${y * 0.2} L${at(a - 0.07, 0.98).join(',')} Q${x * 1.05},${y * 1.05} ${at(a + 0.07, 0.98).join(',')} Z`} fill={light} opacity={inside ? 0.3 : 0.42} />;
      })}
      {Array.from({ length: RIBS - 1 }, (_, i) => {
        const [x, y] = at(ribAngle(i + 1));
        return <path key={i} d={`M${x * 0.13},${y * 0.13} L${x},${y}`} stroke={dark} strokeWidth={inside ? 3.5 : 5} strokeLinecap="round" opacity={0.6} />;
      })}
    </>
  );
}

/**
 * The clam, hinge at (x, y), about 400 px wide at s = 1. `open` 0 is shut, 1 is
 * wide open; the lid really swings through edge-on. `ring` 1 stands, 0 is sunk
 * into the cushion. `leak` is light escaping from the closed shell.
 */
export function Clam({ x, y, s, sy = 1, open, glow, ring = 1, leak = 0, tilt = 0, c }: { x: number; y: number; s: number; sy?: number; open: number; glow: number; ring?: number; leak?: number; tilt?: number; c: SeaColors }) {
  const lid = mix(0.6, -1, clamp(open, 0, 1.08));
  const up = lid < 0;
  const out = c.accent2;
  const deep = blend(out, c.background, 0.62);
  const line = blend(c.background, '#000000', 0.25);
  const lit = blend(c.ink, c.accent, 0.35);
  const stand = ring * clamp((-lid - 0.25) / 0.6);
  const lidEl = (
    <g transform={`translate(0 ${up ? 0 : -6}) scale(1 ${-lid})`}>
      <path d={FAN} fill={blend(out, c.ink, 0.25)} stroke={line} strokeWidth={7} strokeLinejoin="round" transform={up ? 'scale(1.045)' : 'scale(1.03)'} />
      <path d={FAN} fill={up ? 'url(#cl-in)' : 'url(#cl-out)'} />
      <Ribs dark={up ? blend(out, c.background, 0.35) : deep} light={up ? lit : blend(out, c.ink, 0.5)} inside={up} />
      {up && <path d={FAN} fill="url(#cl-lit)" opacity={glow} />}
    </g>
  );
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) rotate(${tilt.toFixed(2)}) scale(${(s * (2 - sy)).toFixed(3)} ${(s * sy).toFixed(3)})`}>
      <defs>
        <radialGradient id="cl-in" gradientUnits="userSpaceOnUse" cx="0" cy="-40" r="215">
          <stop offset="0" stopColor={blend(out, c.ink, 0.42)} />
          <stop offset="0.55" stopColor={out} />
          <stop offset="1" stopColor={blend(out, c.surface, 0.55)} />
        </radialGradient>
        <radialGradient id="cl-lit" gradientUnits="userSpaceOnUse" cx="0" cy="-62" r="170">
          <stop offset="0" stopColor={c.accent} stopOpacity="0.95" />
          <stop offset="0.45" stopColor={c.accent} stopOpacity="0.4" />
          <stop offset="1" stopColor={c.accent} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cl-out" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="-200">
          <stop offset="0" stopColor={blend(out, c.ink, 0.3)} />
          <stop offset="1" stopColor={blend(out, c.background, 0.3)} />
        </linearGradient>
        <radialGradient id="cl-pearl" cx="0.36" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.4" stopColor={blend(c.ink, c.accent, 0.18)} />
          <stop offset="0.8" stopColor={blend(c.accent, c.ink, 0.25)} />
          <stop offset="1" stopColor={blend(c.accent, c.accent2, 0.6)} />
        </radialGradient>
        <radialGradient id="cl-halo">
          <stop offset="0" stopColor={c.ink} stopOpacity="0.9" />
          <stop offset="0.25" stopColor={c.accent} stopOpacity="0.55" />
          <stop offset="1" stopColor={c.accent} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cl-band" x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stopColor={c.ink} />
          <stop offset="0.4" stopColor={blend(c.ink, c.accent2, 0.5)} />
          <stop offset="0.7" stopColor={c.ink} />
          <stop offset="1" stopColor={blend(c.accent2, c.background, 0.2)} />
        </linearGradient>
      </defs>
      {up && lidEl}
      <g transform="translate(0 52) scale(1.02 -0.6)">
        <path d={FAN} fill={blend(out, c.background, 0.42)} stroke={line} strokeWidth={7} strokeLinejoin="round" />
        <Ribs dark={line} light={blend(out, c.ink, 0.25)} inside={false} />
      </g>
      <g transform="scale(1.03 -0.6)">
        <path d={FAN} fill={blend(blend(out, c.surface, 0.45), c.accent, leak)} stroke={line} strokeWidth={6} strokeLinejoin="round" />
        {up && <path d={INNER} fill="url(#cl-in)" />}
        {up && <Ribs dark={blend(out, c.background, 0.35)} light={lit} inside />}
        {up && <ellipse cx="0" cy="-72" rx="150" ry="78" fill="url(#cl-halo)" opacity={glow * 0.55} />}
      </g>
      {up && (
        <g>
          <ellipse cx="0" cy="66" rx="92" ry="31" fill={blend(c.pop, c.background, 0.55)} />
          <ellipse cx="0" cy="58" rx="90" ry="29" fill={c.pop} />
          <ellipse cx="-14" cy="50" rx="62" ry="14" fill={blend(c.pop, c.ink, 0.4)} opacity="0.55" />
          <ellipse cx="0" cy="56" rx="36" ry="8" fill={blend(c.pop, c.background, 0.6)} />
          {stand > 0.01 && (
            <g transform={`translate(0 58) scale(${stand.toFixed(3)}) translate(0 -58)`}>
              <ellipse cx="0" cy="4" rx="47" ry="52" fill="none" stroke={line} strokeWidth="19" />
              <ellipse cx="0" cy="4" rx="47" ry="52" fill="none" stroke="url(#cl-band)" strokeWidth="13" />
              <path d="M-38,-22 A47,52 0 0 0 -40,26" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
              <circle cx="0" cy="-74" r="170" fill="url(#cl-halo)" opacity={glow * 0.85} />
              <path d="M-26,-54 Q0,-28 26,-54 L18,-40 Q0,-30 -18,-40 Z" fill={c.ink} stroke={line} strokeWidth="3" />
              <circle cx="0" cy="-76" r="37" fill="url(#cl-pearl)" stroke={blend(c.accent2, c.background, 0.5)} strokeWidth="3" />
              <ellipse cx="-13" cy="-90" rx="10" ry="6.5" fill="#FFFFFF" transform="rotate(-35 -13 -90)" />
              <path d="M22,-58 A32,32 0 0 1 -6,-46" fill="none" stroke={c.ink} strokeWidth="3.5" strokeLinecap="round" opacity="0.75" />
            </g>
          )}
        </g>
      )}
      {!up && lidEl}
      {!up && <rect x="-38" y="-13" width="76" height="17" rx="8" fill={deep} stroke={line} strokeWidth="4" />}
    </g>
  );
}

// ---- Jellyfish -------------------------------------------------------------------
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
      <ellipse cx={-w * 0.42} cy={-h * 0.58} rx="12" ry="6" transform={`rotate(-42 ${f1(-w * 0.42)} ${f1(-h * 0.58)})`} fill={ink} opacity="0.85" />
    </g>
  );
}

// ---- Setting ----------------------------------------------------------------------
/** Light falling from the surface. */
export function Shafts({ w, h, color, phase = 0, opacity = 0.3 }: { w: number; h: number; color: string; phase?: number; opacity?: number }) {
  return (
    <g opacity={opacity} style={{ mixBlendMode: 'screen' }}>
      <defs>
        <linearGradient id="sh-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.9" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
        <filter id="sh-b" x="-30%" y="-10%" width="160%" height="120%">
          <feGaussianBlur stdDeviation={w * 0.012} />
        </filter>
      </defs>
      <g filter="url(#sh-b)">
        {Array.from({ length: 6 }, (_, i) => {
          const x = w * (0.08 + i * 0.19) + Math.sin(phase + i * 1.7) * w * 0.025;
          const b = w * (0.05 + rand(i * 5.3) * 0.06);
          const lean = w * (0.18 + i * 0.02);
          const foot = h * (0.65 + rand(i) * 0.25);
          return <polygon key={i} points={`${f1(x)},-20 ${f1(x + b * 0.6)},-20 ${f1(x - lean + b * 2)},${f1(foot)} ${f1(x - lean - b)},${f1(foot)}`} fill="url(#sh-g)" opacity={0.35 + 0.5 * rand(i * 9.1) + 0.14 * Math.sin(phase * 2 + i)} />;
        })}
      </g>
    </g>
  );
}

/** One blade of kelp with alternating leaves, rooted at (x, y). */
export function Kelp({ x, y, h, color, phase, k = 0 }: { x: number; y: number; h: number; color: string; phase: number; k?: number }) {
  const n = 9;
  const px = (t: number) => x + Math.sin(t * 3.2 + phase + k) * h * 0.075 * t;
  let d = `M${f1(px(0))},${y}`;
  for (let i = 1; i <= n; i++) d += ` L${f1(px(i / n))},${f1(y - (h * i) / n)}`;
  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={h * 0.024} strokeLinecap="round" strokeLinejoin="round" />
      {Array.from({ length: n - 1 }, (_, i) => {
        const t = (i + 1.3) / n;
        const side = i % 2 ? 1 : -1;
        const l = h * 0.17 * (1 - t * 0.45);
        const sway = Math.sin(phase + i + k) * 0.12;
        return <path key={i} d={`M${f1(px(t))},${f1(y - h * t)} q${f1(side * l * 0.7)},${f1(l * (0.12 + sway))} ${f1(side * l)},${f1(-l * (0.62 - sway))} q${f1(-side * l * 0.65)},${f1(l * 0.1)} ${f1(-side * l)},${f1(l * (0.62 - sway))} Z`} fill={color} />;
      })}
    </g>
  );
}
