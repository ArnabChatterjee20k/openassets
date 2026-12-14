import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Squiggle Arrow',
  description: 'A Memphis zigzag that shoots off into an arrow, for pointing at a CTA, a price or a new feature.',
  tags: ['arrow', 'squiggle', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF6F91', ink: '#FF6F91', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#1A1A2E' },
  teal: { ink: '#00B3A4' },
  ink: { ink: '#1A1A2E' },
  'die-cut': { border: true, style: 'crayon' },
};

/** A sine squiggle along a rising diagonal, densely sampled so smoothing keeps its waves, then a straight run into the head. */
function squiggle(): Pt[] {
  const a: Pt = [34, 204];
  const b: Pt = [158, 120];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uy] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const [nx, ny] = [-uy, ux];
  const waves = 3.5;
  const n = 56;
  const pts = Array.from({ length: n + 1 }, (_, i): Pt => {
    const t = i / n;
    const amp = 22 * Math.sin(Math.PI * Math.min(1, t * 1.15)) + 4;
    const w = Math.sin(t * waves * Math.PI * 2) * amp;
    return [a[0] + ux * len * t + nx * w, a[1] + uy * len * t + ny * w];
  });
  return [...pts, [186, 98], [218, 60]];
}

export default function SquiggleArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Squiggle arrow">
      <Line shape={sk.arrow(squiggle(), 34)} weight={p.weight * 1.4} />
    </Sticker>
  );
}
