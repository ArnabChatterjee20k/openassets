// The kit's ice pop as flat SVG: a round-shouldered body with scalloped bites, a lit
// left shoulder, a shaded right side and drips. Origin: top centre of the pop.
import type { ReactNode } from 'react';
import { mix, shade } from '@/kit';

type V2 = [number, number];
/** Centre and radius of a bite, as fractions of the pop's width. */
export type Bite = [number, number, number];

function outline(w: number, h: number): V2[] {
  const R = w / 2;
  const r = w * 0.13;
  const pts: V2[] = [];
  const arc = (x: number, y: number, rad: number, a0: number, a1: number, n: number) => {
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      pts.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad]);
    }
  };
  arc(-R + r, h - r, r, Math.PI / 2, Math.PI, 8);
  for (let i = 1; i < 30; i++) pts.push([-R, mix(h - r, R, i / 30)]);
  arc(0, R, R, Math.PI, Math.PI * 2, 90);
  for (let i = 1; i < 60; i++) pts.push([R, mix(R, h - r, i / 60)]);
  arc(R - r, h - r, r, 0, Math.PI / 2, 8);
  return pts;
}

function bitten(pts: V2[], cx: number, cy: number, R: number, tooth: number): V2[] {
  const hit = pts.map(([x, y]) => Math.hypot(x - cx, y - cy) < R);
  const first = hit.indexOf(true);
  if (first < 0) return pts;
  const last = hit.lastIndexOf(true);
  const angle = ([x, y]: V2) => Math.atan2(y - cy, x - cx);
  const a0 = angle(pts[first]);
  let a1 = angle(pts[last]);
  // The outline runs clockwise, so the cut runs anticlockwise through the pop.
  if (a1 > a0) a1 -= Math.PI * 2;
  const teeth = Math.max(2, Math.round((Math.abs(a1 - a0) * R) / (tooth * 2.6)));
  const n = teeth * 10;
  const cut = Array.from({ length: n + 1 }, (_, i): V2 => {
    const t = i / n;
    const a = mix(a0, a1, t);
    const r = R + tooth * Math.abs(Math.sin(t * teeth * Math.PI));
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
  return [...pts.slice(0, first), ...cut, ...pts.slice(last + 1)];
}

const toPath = (pts: V2[]) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;

export function popPath(w: number, h: number, bites: Bite[] = [], trim = 0) {
  return toPath(bites.reduce((pts, [x, y, r]) => bitten(pts, x * w, y * w, (r - trim) * w, w * 0.045), outline(w, h)));
}

/** A stick, from `y` down to `y + len`, with its grain and room for a word burnt into it. */
export function Stick({ w, y = 0, len, color }: { w: number; y?: number; len: number; color: string }) {
  return (
    <g>
      <rect x={-w / 2} y={y} width={w} height={len} rx={w / 2} fill={color} />
      <rect x={w * 0.22} y={y + w * 0.2} width={w * 0.28} height={len - w * 0.5} rx={w * 0.14} fill={shade(color, -0.14)} />
      <path d={`M${-w * 0.22} ${y + w} V${y + len * 0.62} M${-w * 0.02} ${y + len * 0.3} V${y + len - w * 0.7}`} stroke={shade(color, -0.2)} strokeWidth={w * 0.035} strokeLinecap="round" fill="none" />
    </g>
  );
}

export function Pop({ id, w, h, color, bites = [], drips = [], children }: { id: string; w: number; h: number; color: string; bites?: Bite[]; drips?: [number, number][]; children?: ReactNode }) {
  const d = popPath(w, h, bites);
  const dark = shade(color, -0.2);
  const light = shade(color, 0.3);
  return (
    <g>
      <defs>
        <clipPath id={`${id}-c`}>
          <path d={d} />
        </clipPath>
      </defs>
      {drips.map(([x, len], i) => {
        const dw = w * 0.085;
        return <rect key={i} x={x * w - dw / 2} y={h - w * 0.2} width={dw} height={w * 0.2 + len * w} rx={dw / 2} fill={x > 0.25 ? dark : color} />;
      })}
      {/* Paler ice showing inside the bite */}
      {bites.length > 0 && <path d={popPath(w, h, bites, 0.055)} fill={shade(color, 0.62)} />}
      <path d={d} fill={color} />
      <g clipPath={`url(#${id}-c)`}>
        {/* Right side turned away from the light */}
        <path d={`M${w * 0.5} 0 V${h} H${-w * 0.42} Q${w * 0.36} ${h * 0.98} ${w * 0.37} ${h * 0.78} V${w * 0.5} Q${w * 0.36} ${w * 0.16} ${w * 0.12} 0 Z`} fill={dark} opacity={0.55} />
        {/* Lit shoulder */}
        <path d={`M${-w * 0.385} ${w * 0.66} V${w * 0.5} A${w * 0.385} ${w * 0.385} 0 0 1 ${-w * 0.16} ${w * 0.15}`} stroke={light} strokeWidth={w * 0.055} strokeLinecap="round" fill="none" />
        <circle cx={-w * 0.385} cy={w * 0.78} r={w * 0.0275} fill={light} />
      </g>
      {children}
    </g>
  );
}

/** A task pressed into the pop: ring (or tick) and a name. `on` 0..1 draws the tick. */
export function Row({ x, y, w, label, on, ink, tick, font, size }: { x: number; y: number; w: number; label: string; on: number; ink: string; tick: string; font: string; size: number }) {
  const r = w * 0.062;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="none" stroke={ink} strokeWidth={w * 0.022} opacity={0.95} />
      {on > 0 && (
        <path d={`M${-r * 0.8} ${-r * 0.1} L${-r * 0.1} ${r * 0.65} L${r * 1.35} ${-r * 1.15}`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - on} stroke={tick} strokeWidth={w * 0.05} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      )}
      <text x={r * 2.1} y={size * 0.34} fontFamily={font} fontWeight={700} fontSize={size} fill={ink} letterSpacing="-0.01em">
        {label}
      </text>
    </g>
  );
}
