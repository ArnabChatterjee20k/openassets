// Shared sea-floor art: the hinged clam with its pearl ring, jellyfish, light
// shafts, kelp, pixel hearts and the Nabla title treatment.
import type { CSSProperties, ReactNode } from 'react';
import { FONTS, type FontKey } from '@/lib/fonts';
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

/** Extruded title: foam at the top of the letters, `face` below, `side` as depth. */
export function DepthText({ children, font = 'nabla', size, face, top, side, edge, depth = 0.085, style }: { children: ReactNode; font?: FontKey; size: number; face: string; top: string; side: string; edge: string; depth?: number; style?: CSSProperties }) {
  const n = Math.max(3, Math.round(size * depth));
  const iso = font === 'nabla';
  // Nabla's face is an isometric right-hand plane, so its depth runs up and left.
  const [dx, dy] = iso ? [-0.87, -0.5] : [0.8, 0.8];
  const shadow = [
    ...Array.from({ length: n }, (_, i) => `${(dx * (i + 1)).toFixed(1)}px ${(dy * (i + 1)).toFixed(1)}px 0 ${blend(side, edge, (i / n) * 0.55)}`),
    `${(dx * n * 0.4).toFixed(1)}px ${(size * 0.09).toFixed(1)}px ${(size * 0.12).toFixed(1)}px ${hexA(edge, 0.8)}`,
  ].join(', ');
  const base = { ...displayFace(font), ...(iso ? { fontPalette: '--op-flat', letterSpacing: '0.02em' } : { letterSpacing: '-0.01em' }), fontSize: size, lineHeight: 1, whiteSpace: 'nowrap', textTransform: 'uppercase' } as CSSProperties;
  const mask = 'linear-gradient(180deg, black 22%, transparent 74%)';
  return (
    <div style={{ position: 'relative', display: 'inline-block', ...base, ...style }}>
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
const ribAngle = (i: number) => mix(0.1, Math.PI - 0.1, i / RIBS);
const radius = (a: number, k = 1) => R * k * (0.8 + 0.2 * Math.sin(a) ** 1.2);
const at = (a: number, k = 1, bump = 1): [number, number] => [-Math.cos(a) * radius(a, k) * bump, -Math.sin(a) * radius(a, k) * bump];
const f1 = (n: number) => n.toFixed(1);

/** Scalloped fan opening upward from a hinge at 0,0. */
function fan(k = 1, hinge = 30) {
  let d = `M${-hinge * k},0 L${at(ribAngle(0), k).map(f1).join(',')}`;
  for (let i = 0; i < RIBS; i++) {
    const c = at((ribAngle(i) + ribAngle(i + 1)) / 2, k, 1.13);
    d += ` Q${c.map(f1).join(',')} ${at(ribAngle(i + 1), k).map(f1).join(',')}`;
  }
  return `${d} L${hinge * k},0 Z`;
}
const FAN = fan();

function Ribs({ dark, light, inside }: { dark: string; light: string; inside: boolean }) {
  return (
    <>
      {Array.from({ length: RIBS }, (_, i) => {
        // One soft highlight per flute, and a groove between flutes.
        const a = (ribAngle(i) + ribAngle(i + 1)) / 2;
        const [x, y] = at(a, 0.98);
        const [lx, ly] = at(a - 0.07, 0.98);
        const [rx, ry] = at(a + 0.07, 0.98);
        return <path key={i} d={`M${x * 0.2},${y * 0.2} L${lx},${ly} Q${x * 1.05},${y * 1.05} ${rx},${ry} Z`} fill={light} opacity={inside ? 0.3 : 0.42} />;
      })}
      {Array.from({ length: RIBS - 1 }, (_, i) => {
        const [x, y] = at(ribAngle(i + 1));
        return <path key={i} d={`M${x * 0.13},${y * 0.13} L${x},${y}`} stroke={dark} strokeWidth={inside ? 3.5 : 5} strokeLinecap="round" opacity={0.6} />;
      })}
      {[0.86, 0.7, 0.5].map((k) => (
        <path key={k} d={fan(k, 10)} fill="none" stroke={light} strokeWidth={2} opacity={0.22} />
      ))}
    </>
  );
}

/**
 * The clam, hinge at (x, y), about 400 px wide at s = 1. `open` 0 is shut, 1 is
 * wide open; the lid really swings through edge-on. `glow` is the pearl's light.
 */
export function Clam({ x, y, s, open, glow, c, photo, id = 'cl', ring = 1 }: { x: number; y: number; s: number; open: number; glow: number; c: SeaColors; photo?: string; id?: string; /** 1 standing, 0 sunk into the cushion. */ ring?: number }) {
  const lid = mix(0.6, -1, clamp(open, 0, 1.08));
  const up = lid < 0;
  const out = c.accent2;
  const deep = blend(out, c.background, 0.62);
  const line = blend(c.background, '#000000', 0.25);
  const lit = blend(c.ink, c.accent, 0.35);
  const lidEl = (
    <g transform={`translate(0 ${up ? 0 : -6}) scale(1 ${up ? -lid : -lid})`}>
      {/* rim thickness */}
      <path d={FAN} fill={blend(out, c.ink, 0.25)} stroke={line} strokeWidth={7} strokeLinejoin="round" transform={up ? 'scale(1.045)' : 'scale(1.03)'} />
      <path d={FAN} fill={up ? `url(#${id}-in)` : `url(#${id}-out)`} />
      <Ribs dark={up ? blend(out, c.background, 0.35) : deep} light={up ? lit : blend(out, c.ink, 0.5)} inside={up} />
      {up && <path d={FAN} fill={`url(#${id}-lit)`} opacity={glow} />}
    </g>
  );
  // The ring folds down while the lid is still too low to clear it.
  const stand = ring * clamp((-lid - 0.25) / 0.6);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <radialGradient id={`${id}-in`} gradientUnits="userSpaceOnUse" cx="0" cy="-40" r="215">
          <stop offset="0" stopColor={blend(out, c.ink, 0.42)} />
          <stop offset="0.55" stopColor={out} />
          <stop offset="1" stopColor={blend(out, c.surface, 0.55)} />
        </radialGradient>
        <radialGradient id={`${id}-lit`} gradientUnits="userSpaceOnUse" cx="0" cy="-62" r="170">
          <stop offset="0" stopColor={c.accent} stopOpacity="0.95" />
          <stop offset="0.45" stopColor={c.accent} stopOpacity="0.4" />
          <stop offset="1" stopColor={c.accent} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-out`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="-200">
          <stop offset="0" stopColor={blend(out, c.ink, 0.3)} />
          <stop offset="1" stopColor={blend(out, c.background, 0.3)} />
        </linearGradient>
        <radialGradient id={`${id}-pearl`} cx="0.36" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.4" stopColor={blend(c.ink, c.accent, 0.18)} />
          <stop offset="0.8" stopColor={blend(c.accent, c.ink, 0.25)} />
          <stop offset="1" stopColor={blend(c.accent, c.accent2, 0.6)} />
        </radialGradient>
        <radialGradient id={`${id}-halo`}>
          <stop offset="0" stopColor={c.ink} stopOpacity="0.9" />
          <stop offset="0.25" stopColor={c.accent} stopOpacity="0.55" />
          <stop offset="1" stopColor={c.accent} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-band`} x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stopColor={c.ink} />
          <stop offset="0.4" stopColor={blend(c.ink, c.accent2, 0.5)} />
          <stop offset="0.7" stopColor={c.ink} />
          <stop offset="1" stopColor={blend(c.accent2, c.background, 0.2)} />
        </linearGradient>
        <clipPath id={`${id}-photo`}>
          <circle r="82" />
        </clipPath>
      </defs>
      {up && lidEl}
      {/* Lower valve: outside, then the lit inside. */}
      <g transform="translate(0 52) scale(1.02 -0.6)">
        <path d={FAN} fill={blend(out, c.background, 0.42)} stroke={line} strokeWidth={7} strokeLinejoin="round" />
        <Ribs dark={line} light={blend(out, c.ink, 0.25)} inside={false} />
      </g>
      <g transform="scale(1.03 -0.6)">
        <path d={FAN} fill={blend(out, c.surface, 0.45)} stroke={line} strokeWidth={6} strokeLinejoin="round" />
        {up && <path d={fan(0.93)} fill={`url(#${id}-in)`} />}
        {up && <Ribs dark={blend(out, c.background, 0.35)} light={lit} inside />}
        {up && <ellipse cx="0" cy="-72" rx="150" ry="78" fill={`url(#${id}-halo)`} opacity={glow * 0.55} />}
      </g>
      {up && (
        <g>
          {/* cushion */}
          <ellipse cx="0" cy="66" rx="92" ry="31" fill={blend(c.pop, c.background, 0.55)} />
          <ellipse cx="0" cy="58" rx="90" ry="29" fill={c.pop} />
          <ellipse cx="-14" cy="50" rx="62" ry="14" fill={blend(c.pop, c.ink, 0.4)} opacity="0.55" />
          <ellipse cx="0" cy="56" rx="36" ry="8" fill={blend(c.pop, c.background, 0.6)} />
          {stand > 0.01 && <g transform={`translate(0 58) scale(${stand.toFixed(3)}) translate(0 -58)`}>
          {photo ? (
            <g transform="translate(0 -42)">
              <circle r="150" fill={`url(#${id}-halo)`} opacity={glow} />
              <circle r="93" fill={`url(#${id}-band)`} stroke={line} strokeWidth="4" />
              <image href={photo} x="-82" y="-82" width="164" height="164" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id}-photo)`} />
            </g>
          ) : (
            <>
              <ellipse cx="0" cy="4" rx="47" ry="52" fill="none" stroke={line} strokeWidth="19" />
              <ellipse cx="0" cy="4" rx="47" ry="52" fill="none" stroke={`url(#${id}-band)`} strokeWidth="13" />
              <path d="M-38,-22 A47,52 0 0 0 -40,26" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
              <circle cx="0" cy="-74" r="170" fill={`url(#${id}-halo)`} opacity={glow * 0.85} />
              <path d="M-26,-54 Q0,-28 26,-54 L18,-40 Q0,-30 -18,-40 Z" fill={c.ink} stroke={line} strokeWidth="3" />
              <circle cx="0" cy="-76" r="37" fill={`url(#${id}-pearl)`} stroke={blend(c.accent2, c.background, 0.5)} strokeWidth="3" />
              <ellipse cx="-13" cy="-90" rx="10" ry="6.5" fill="#FFFFFF" transform="rotate(-35 -13 -90)" />
              <path d="M22,-58 A32,32 0 0 1 -6,-46" fill="none" stroke={c.ink} strokeWidth="3.5" strokeLinecap="round" opacity="0.75" />
            </>
          )}
          </g>}
        </g>
      )}
      {!up && lidEl}
      {/* hinge knuckle */}
      {!up && <rect x="-38" y="-13" width="76" height="17" rx="8" fill={deep} stroke={line} strokeWidth="4" />}
    </g>
  );
}

// ---- Jellyfish -------------------------------------------------------------------
/** `phase` (radians) drives the bell's pulse and the tentacles' sway. */
export function Jelly({ x, y, s, phase, color, ink, rot = 0, opacity = 1, id }: { x: number; y: number; s: number; phase: number; color: string; ink: string; rot?: number; opacity?: number; id: string }) {
  const p = Math.sin(phase);
  const w = 60 * (1 + p * 0.08);
  const h = 62 * (1 - p * 0.07);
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
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={opacity}>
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
      <ellipse cx={-w * 0.42} cy={-h * 0.58} rx="12" ry="6" transform={`rotate(-42 ${-w * 0.42} ${-h * 0.58})`} fill={ink} opacity="0.85" />
    </g>
  );
}

// ---- Setting ----------------------------------------------------------------------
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
          const x = w * (0.04 + i * 0.16) + Math.sin(phase + i * 1.7) * w * 0.012;
          const b = w * (0.03 + rand(i * 5.3) * 0.05);
          const lean = w * (0.1 + i * 0.012);
          return <polygon key={i} points={`${x},-20 ${x + b * 0.6},-20 ${x - lean + b * 2},${h * (0.75 + rand(i) * 0.3)} ${x - lean - b},${h * (0.75 + rand(i) * 0.3)}`} fill={`url(#${id}-sh)`} opacity={0.35 + 0.5 * rand(i * 9.1) + 0.12 * Math.sin(phase * 2 + i)} />;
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
        const bx = px(t);
        const by = y - h * t;
        const sway = Math.sin(phase + i + k) * 0.12;
        return <path key={i} d={`M${f1(bx)},${f1(by)} q${f1(side * l * 0.7)},${f1(l * (0.12 + sway))} ${f1(side * l)},${f1(-l * (0.62 - sway))} q${f1(-side * l * 0.65)},${f1(l * 0.1)} ${f1(-side * l)},${f1(l * (0.62 - sway))} Z`} fill={color} />;
      })}
    </g>
  );
}

/** Branching fan coral, rooted at (x, y). */
export function FanCoral({ x, y, s, color }: { x: number; y: number; s: number; color: string }) {
  const out: ReactNode[] = [];
  const grow = (x0: number, y0: number, a: number, len: number, w: number, d: number, key: string) => {
    const x1 = x0 + Math.cos(a) * len;
    const y1 = y0 + Math.sin(a) * len;
    out.push(<path key={key} d={`M${f1(x0)},${f1(y0)} L${f1(x1)},${f1(y1)}`} strokeWidth={w} />);
    if (d === 0) return;
    const j = (rand(x1 * 0.37 + d) - 0.5) * 0.22;
    grow(x1, y1, a - 0.38 + j, len * 0.8, w * 0.74, d - 1, `${key}l`);
    grow(x1, y1, a + 0.38 + j, len * 0.8, w * 0.74, d - 1, `${key}r`);
  };
  grow(0, 0, -Math.PI / 2, 34, 11, 5, 'b');
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={color} strokeLinecap="round" fill="none">
      {out}
    </g>
  );
}
