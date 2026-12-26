// Melting type. The sliver of each letter that touches the baseline is stretched
// straight down, then cut into drip shapes. Drips therefore only ever grow out of
// real strokes. `amount` can change every frame, so the wax runs.
import type { CSSProperties } from 'react';
import { rand } from '@/kit';

/** Drip outlines hanging from `y0`: a fillet, a thin waist and a round bead at the end. */
function dripPath(count: number, size: number, y0: number, amount: number, seed: number) {
  let d = '';
  let x = size * 0.16;
  for (let i = 0; i < count; i++) {
    const r = (k: number) => rand(seed * 17.3 + i * 5.7 + k * 2.1);
    const big = r(1) > 0.6;
    const len = size * (big ? 0.24 + r(2) * 0.2 : 0.07 + r(2) * 0.1) * amount;
    const w = size * (0.05 + r(3) * 0.022) * (big ? 1 : 0.85);
    const end = y0 + len;
    const n = (v: number) => v.toFixed(1);
    d += `M${n(x - w * 2)} ${n(y0 - size * 0.05)} L${n(x + w * 2)} ${n(y0 - size * 0.05)} L${n(x + w * 2)} ${n(y0)} Q${n(x + w * 0.8)} ${n(y0 + len * 0.12)} ${n(x + w * 0.72)} ${n(y0 + len * 0.5)} L${n(x + w)} ${n(end - w)} A${n(w)} ${n(w)} 0 0 1 ${n(x - w)} ${n(end - w)} L${n(x - w * 0.72)} ${n(y0 + len * 0.5)} Q${n(x - w * 0.8)} ${n(y0 + len * 0.12)} ${n(x - w * 2)} ${n(y0)} Z `;
    x += size * (0.24 + r(4) * 0.2);
  }
  return d;
}

/** Where each numeral stands on the shelf, as fractions of its width: drips start here. */
const FEET: Record<string, number[]> = { '0': [0.36, 0.52, 0.66], '1': [0.42, 0.62], '2': [0.2, 0.42, 0.78], '3': [0.34, 0.5, 0.64], '4': [0.66, 0.78], '5': [0.34, 0.5, 0.62], '6': [0.36, 0.52, 0.66], '7': [0.36, 0.5], '8': [0.34, 0.5, 0.66], '9': [0.36, 0.5, 0.62] };

/** One big numeral. Its base is curved, so the drips are solid shapes rooted inside the glyph. */
export function WaxDigit({ text, size, color, amount, seed = 1, baseline = 0.86 }: { text: string; size: number; color: string; amount: number; seed?: number; baseline?: number }) {
  const root = size * 0.05;
  return (
    <span style={{ position: 'relative', display: 'block', width: 'max-content', whiteSpace: 'pre', color }}>
      {text}
      {amount > 0.02 &&
        (FEET[text] ?? []).map((x, i) => {
          const r = (k: number) => rand(seed * 11.7 + i * 6.3 + k * 2.9);
          const w = size * (0.026 + r(1) * 0.014);
          // Neighbours alternate long and short, so the row never looks combed.
          const len = root + size * ((i + seed) % 2 ? 0.17 + r(2) * 0.1 : 0.06 + r(2) * 0.05) * amount;
          const mid = len * 0.55;
          return (
            <svg key={i} aria-hidden width="1" height="1" style={{ position: 'absolute', left: `${x * 100}%`, top: size * baseline - root, overflow: 'visible' }}>
              <path d={`M${-w * 2.4} 0 H${w * 2.4} C${w * 1.2} ${root} ${w * 0.75} ${root * 1.1} ${w * 0.75} ${Math.max(root, mid)} L${w} ${len} A${w} ${w} 0 0 1 ${-w} ${len} L${-w * 0.75} ${Math.max(root, mid)} C${-w * 0.75} ${root * 1.1} ${-w * 1.2} ${root} ${-w * 2.4} 0 Z`} fill={color} />
            </svg>
          );
        })}
    </span>
  );
}

export function WaxText({ text, size, lineHeight, color, amount, seed = 1, baseline = 0.86, style }: { text: string; size: number; lineHeight: number; color: string; amount: number; seed?: number; baseline?: number; style?: CSSProperties }) {
  const box = size * lineHeight;
  const base = box * 0.5 + size * (baseline - 0.5);
  // A thin sliver doubled five times: thin enough that slanted strokes don't show steps.
  // The slice is twice as tall as the first step, because letters can end a little above the line.
  const step = size * 0.018;
  const band = step * 2.4;
  const shifts = [1, 1.9, 3.7, 7, 8].map((k) => `drop-shadow(0 ${(step * k).toFixed(1)}px 0 ${color})`).join(' ');
  return (
    <span style={{ position: 'relative', display: 'block', width: 'max-content', whiteSpace: 'pre', color, ...style }}>
      {text}
      {amount > 0.3 && (
        <span aria-hidden style={{ position: 'absolute', left: 0, top: 0, clipPath: `path("${dripPath(Math.ceil(text.length * 4), size, base - 1, amount, seed)}")` }}>
          <span style={{ display: 'block', filter: shifts }}>
            <span style={{ display: 'block', clipPath: `path("M-20 ${base - band} H${size * text.length * 1.4} V${base} H-20 Z")` }}>{text}</span>
          </span>
        </span>
      )}
    </span>
  );
}
