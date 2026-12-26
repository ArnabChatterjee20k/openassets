// The Crimp crown cap, seen from above. Drawn around (0, 0) inside any <svg>.
import type { ReactNode } from 'react';
import { shade } from '@/kit';

const TAU = Math.PI * 2;
const f = (n: number) => n.toFixed(2);

/** Wavy outline with `teeth` rounded crimps. */
function capOutline(r: number, teeth = 21, depth = 0.045) {
  const n = teeth * 10;
  return (
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * TAU;
      const k = r * (1 - depth + depth * Math.cos(a * teeth));
      return `${i ? 'L' : 'M'}${f(Math.cos(a) * k)} ${f(Math.sin(a) * k)}`;
    }).join('') + 'Z'
  );
}

/** `spin` turns the crimped rim; the gel highlight stays with the light. */
export function Cap({ r, color, face, id, teeth = 21, spin = 0, children }: { r: number; color: string; face: string; id: string; teeth?: number; spin?: number; children?: ReactNode }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-rim`} gradientUnits="userSpaceOnUse" x1={-r * 0.7} y1={-r} x2={r * 0.6} y2={r} gradientTransform={`rotate(${-spin})`}>
          <stop offset="0" stopColor={shade(color, 0.45)} />
          <stop offset="0.45" stopColor={color} />
          <stop offset="1" stopColor={shade(color, -0.45)} />
        </linearGradient>
        <linearGradient id={`${id}-top`} x1="0.2" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor={shade(color, 0.22)} />
          <stop offset="0.5" stopColor={color} />
          <stop offset="1" stopColor={shade(color, -0.22)} />
        </linearGradient>
      </defs>
      <g transform={`rotate(${spin})`}>
        <path d={capOutline(r, teeth)} fill={`url(#${id}-rim)`} />
        {/* Each crimp: a lit ridge and a shaded valley. */}
        {Array.from({ length: teeth }, (_, i) => {
          const a = (i / teeth) * TAU;
          const h = Math.PI / teeth;
          const p = (ang: number, k: number) => `${f(Math.cos(ang) * r * k)} ${f(Math.sin(ang) * r * k)}`;
          const lit = 0.5 + 0.5 * Math.cos(a + (spin * Math.PI) / 180 + 2.2);
          return (
            <g key={i}>
              <path d={`M${p(a + h * 0.45, 0.8)}L${p(a + h * 0.62, 0.925)}L${p(a + h * 1.38, 0.925)}L${p(a + h * 1.55, 0.8)}Z`} fill={shade(color, -0.6)} opacity={0.5} />
              <path d={`M${p(a - h * 0.2, 0.82)}L${p(a - h * 0.22, 0.965)}L${p(a + h * 0.16, 0.965)}L${p(a + h * 0.1, 0.82)}Z`} fill="#ffffff" opacity={0.12 + lit * 0.5} />
            </g>
          );
        })}
      </g>
      <circle r={r * 0.82} fill={`url(#${id}-top)`} stroke={shade(color, -0.4)} strokeWidth={r * 0.012} />
      <circle r={r * 0.8} fill="none" stroke="#ffffff" strokeOpacity={0.35} strokeWidth={r * 0.014} />
      <circle r={r * 0.53} fill={face} stroke={shade(color, -0.45)} strokeWidth={r * 0.03} />
      {children}
      {/* Gel highlight. */}
      <path d={`M${f(-r * 0.68)} ${f(-r * 0.16)}A${f(r * 0.7)} ${f(r * 0.7)} 0 0 1 ${f(-r * 0.05)} ${f(-r * 0.7)}`} fill="none" stroke="#ffffff" strokeOpacity={0.6} strokeWidth={r * 0.06} strokeLinecap="round" />
      <circle cx={r * 0.12} cy={-r * 0.695} r={r * 0.03} fill="#ffffff" fillOpacity={0.6} />
    </g>
  );
}
