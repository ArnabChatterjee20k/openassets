// Transit-diagram pipework: a route becomes a dense polyline with rounded 45-degree
// bends, so parallel pipes, partial fills and points along it are simple maths.
import { mix, shade } from '@/kit';

export type V = [number, number];

/** Round every corner of a route and sample it densely. */
export function trace(pts: V[], r: number): V[] {
  const out: V[] = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const [p, c, n] = [pts[i - 1], pts[i], pts[i + 1]];
    const a = Math.hypot(p[0] - c[0], p[1] - c[1]);
    const b = Math.hypot(n[0] - c[0], n[1] - c[1]);
    const k = Math.min(r, a / 2, b / 2);
    const s: V = [c[0] + ((p[0] - c[0]) * k) / a, c[1] + ((p[1] - c[1]) * k) / a];
    const e: V = [c[0] + ((n[0] - c[0]) * k) / b, c[1] + ((n[1] - c[1]) * k) / b];
    for (let j = 0; j <= 14; j++) {
      const t = j / 14;
      out.push([(1 - t) ** 2 * s[0] + 2 * (1 - t) * t * c[0] + t * t * e[0], (1 - t) ** 2 * s[1] + 2 * (1 - t) * t * c[1] + t * t * e[1]]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

/** The same route shifted sideways by `d` (positive = right-hand side of travel). */
export function beside(line: V[], d: number): V[] {
  return line.map(([x, y], i) => {
    const a = line[Math.max(0, i - 1)];
    const b = line[Math.min(line.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [x - ((b[1] - a[1]) / l) * d, y + ((b[0] - a[0]) / l) * d];
  });
}

export const lengthOf = (line: V[]) => line.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) : 0), 0);

/** Point and heading (radians) at fraction `u` of the route. */
export function at(line: V[], u: number): { x: number; y: number; a: number } {
  let left = Math.min(1, Math.max(0, u)) * lengthOf(line);
  for (let i = 1; i < line.length; i++) {
    const [p, q] = [line[i - 1], line[i]];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (left <= l || i === line.length - 1) {
      const t = l ? Math.min(1, left / l) : 0;
      return { x: mix(p[0], q[0], t), y: mix(p[1], q[1], t), a: Math.atan2(q[1] - p[1], q[0] - p[0]) };
    }
    left -= l;
  }
  return { x: line[0][0], y: line[0][1], a: 0 };
}

/** The stretch of a route between fractions u0 and u1. */
export function stretch(line: V[], u0: number, u1: number): V[] {
  const total = lengthOf(line);
  const s = at(line, u0);
  const e = at(line, u1);
  const mid: V[] = [];
  let run = 0;
  for (let i = 1; i < line.length; i++) {
    run += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
    if (run > u0 * total && run < u1 * total) mid.push(line[i]);
  }
  return [[s.x, s.y], ...mid, [e.x, e.y]];
}

export const d = (line: V[]) => 'M' + line.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');

/** A round pipe lit from the upper left. */
export function Tube({ line, w, color, shine = 0.6, cap = 'butt' }: { line: V[]; w: number; color: string; shine?: number; cap?: 'butt' | 'round' }) {
  const path = d(line);
  const layers: [number, string][] = [
    [1, shade(color, -0.5)],
    [0.9, shade(color, -0.24)],
    [0.7, color],
    [0.42, shade(color, 0.16 * (0.4 + shine))],
    [0.13, shade(color, shine)],
  ];
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap={cap}>
      {layers.map(([k, c], i) => (
        <path key={i} d={path} stroke={c} strokeWidth={w * k} transform={`translate(${-(1 - k) * w * 0.12} ${-(1 - k) * w * 0.2})`} />
      ))}
    </g>
  );
}

/** A bolted joint round the pipe at fraction `u`. */
export function Collar({ line, u, w, color }: { line: V[]; u: number; w: number; color: string }) {
  const p = at(line, u);
  const h = w * 1.2;
  const l = w * 0.34;
  return (
    <g transform={`translate(${p.x} ${p.y}) rotate(${(p.a * 180) / Math.PI})`}>
      <rect x={-l / 2} y={-h / 2} width={l} height={h} rx={w * 0.07} fill={shade(color, -0.5)} />
      <rect x={-l / 2} y={-h / 2 + h * 0.05} width={l} height={h * 0.74} rx={w * 0.06} fill={shade(color, -0.18)} />
      <rect x={-l / 2} y={-h / 2 + h * 0.13} width={l} height={h * 0.42} rx={w * 0.05} fill={shade(color, 0.08)} />
      <rect x={-l / 2} y={-h / 2 + h * 0.22} width={l} height={h * 0.1} fill={shade(color, 0.5)} />
    </g>
  );
}

/** Interchange marker: a white capsule laid across every pipe at the stop. */
export function Stop({ line, u, span, w, fill, ink, scale = 1 }: { line: V[]; u: number; span: number; w: number; fill: string; ink: string; scale?: number }) {
  const p = at(line, u);
  return (
    <g transform={`translate(${p.x} ${p.y}) rotate(${(p.a * 180) / Math.PI}) scale(${scale})`}>
      <rect x={-w / 2 + w * 0.08} y={-span / 2 + w * 0.12} width={w} height={span} rx={w / 2} fill="#000000" opacity="0.35" />
      <rect x={-w / 2} y={-span / 2} width={w} height={span} rx={w / 2} fill={fill} stroke={ink} strokeWidth={w * 0.17} />
    </g>
  );
}

/** The H mark: flow up one side, return down the other, a home joining them. */
export function Mark({ size, flow, back }: { size: number; flow: string; back: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: 'block', flex: 'none' }}>
      <defs>
        <linearGradient id={`hm-${flow.slice(1)}-${back.slice(1)}`} x1="0" x2="1">
          <stop offset="0.2" stopColor={flow} />
          <stop offset="0.8" stopColor={back} />
        </linearGradient>
      </defs>
      <rect x="22" y="38" width="56" height="24" fill={`url(#hm-${flow.slice(1)}-${back.slice(1)})`} />
      <rect x="10" y="4" width="26" height="92" rx="6" fill={flow} />
      <rect x="64" y="4" width="26" height="92" rx="6" fill={back} />
    </svg>
  );
}
