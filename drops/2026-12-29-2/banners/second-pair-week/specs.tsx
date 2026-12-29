// Front view of the round and square frames, drawn around the middle of the bridge.
import { shade } from '@/kit';

export type FrameShape = 'round' | 'square';

/** Lens centre and rim width, as multiples of the lens radius. */
export const LENS_X = 1.36;
export const RIM = 0.19;

/** Lens outline of radius r at (cx, cy). */
export function lensPath(shape: FrameShape, cx: number, cy: number, r: number) {
  if (shape === 'round') return `M${cx - r},${cy}a${r},${r} 0 1 0 ${r * 2},0a${r},${r} 0 1 0 ${-r * 2},0Z`;
  const w = r * 1.04;
  const h = r * 0.86;
  const k = r * 0.42;
  return `M${cx - w + k},${cy - h}H${cx + w - k}Q${cx + w},${cy - h} ${cx + w},${cy - h + k}V${cy + h - k * 1.3}Q${cx + w},${cy + h} ${cx + w - k * 1.3},${cy + h}H${cx - w + k * 1.3}Q${cx - w},${cy + h} ${cx - w},${cy + h - k * 1.3}V${cy - h + k}Q${cx - w},${cy - h} ${cx - w + k},${cy - h}Z`;
}

/** The frame only; put whatever the lenses show underneath it. `id` keeps defs unique. */
export function Specs({ r, color, shape = 'round', id, glare = 0.5 }: { r: number; color: string; shape?: FrameShape; id: string; glare?: number }) {
  const o = r * (1 + RIM);
  const edge = r * LENS_X + (shape === 'round' ? o : o * 1.04);
  const front = `${[-1, 1].map((s) => lensPath(shape, s * r * LENS_X, 0, o)).join('')}${[-1, 1].map((s) => lensPath(shape, s * r * LENS_X, 0, r)).join('')}`;
  // The bridge stops inside the rims; square rims have straight inner sides, so it is shorter.
  const [bx, by] = shape === 'round' ? [r * 0.4, r * 0.36] : [r * 0.24, r * 0.22];
  const bridge = `M${-bx},${-r * 0.34}C${-r * 0.2},${-r * 0.56} ${r * 0.2},${-r * 0.56} ${bx},${-r * 0.34}L${by},${-r * 0.06}C${r * 0.16},${-r * 0.3} ${-r * 0.16},${-r * 0.3} ${-by},${-r * 0.06}Z`;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-f`} x1="0" y1="0" x2="0.25" y2="1">
          <stop offset="0" stopColor={shade(color, 0.12)} />
          <stop offset="0.45" stopColor={color} />
          <stop offset="1" stopColor={shade(color, -0.24)} />
        </linearGradient>
        {[-1, 1].map((s) => (
          <clipPath key={s} id={`${id}-l${s}`}>
            <path d={lensPath(shape, s * r * LENS_X, 0, r)} />
          </clipPath>
        ))}
      </defs>
      {[-1, 1].map((s) => (
        <g key={s} clipPath={`url(#${id}-l${s})`}>
          {/* Two bars of reflected window, and the rim's own shadow on the glass */}
          <g fill="#FFFFFF" opacity={glare} transform={`translate(${s * r * LENS_X} 0) rotate(32)`}>
            <rect x={r * 0.42} y={-r * 1.5} width={r * 0.2} height={r * 3} />
            <rect x={r * 0.7} y={-r * 1.5} width={r * 0.07} height={r * 3} />
          </g>
          <path d={lensPath(shape, s * r * LENS_X, r * 0.035, r * 1.01)} fill="none" stroke="#0A0A0A" strokeOpacity="0.2" strokeWidth={r * 0.07} />
        </g>
      ))}
      {[-1, 1].map((s) => (
        <path key={s} d={`M${s * (edge - r * 0.16)},${-r * 0.42}H${s * (edge + r * 0.13)}V${-r * 0.1}H${s * (edge - r * 0.08)}Z`} fill={shade(color, -0.12)} strokeLinejoin="round" stroke={shade(color, -0.12)} strokeWidth={r * 0.05} />
      ))}
      <path d={bridge} fill={`url(#${id}-f)`} />
      <path d={front} fillRule="evenodd" fill={`url(#${id}-f)`} />
      {/* Polished edge: a light line along the top of each rim, a dark one underneath */}
      {[-1, 1].map((s) => (
        <g key={s} fill="none">
          <path d={lensPath(shape, s * r * LENS_X, 0, r * (1 + RIM * 0.78))} stroke="#FFFFFF" strokeWidth={r * 0.022} strokeOpacity="0.55" pathLength={100} strokeDasharray="0 6 32 62" />
          <path d={lensPath(shape, s * r * LENS_X, 0, r * 1.015)} stroke={shade(color, -0.45)} strokeWidth={r * 0.03} strokeOpacity="0.7" />
          {[-0.33, -0.2].map((y) => (
            <circle key={y} cx={s * (edge + r * 0.01)} cy={r * y} r={r * 0.026} fill="#F2F2F2" />
          ))}
        </g>
      ))}
    </g>
  );
}
