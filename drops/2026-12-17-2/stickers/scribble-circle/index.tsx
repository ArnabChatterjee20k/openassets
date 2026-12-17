import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A quick marker loop drawn round twice, for circling the $9 price, a stat or a headline word.',
  tags: ['circle', 'highlight', 'annotation', 'marker', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E5487A', ink: '#E5487A', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#4A2A3E' },
  coral: { ink: '#FF8E5E' },
  gold: { ink: '#E0A93A', style: 'crayon' },
  'die-cut': { border: true, style: 'crayon' },
};

// A tilted ellipse that goes round ~1.3 times, drifting outward so the passes don't overlap exactly.
const loop = (): Pt[] => {
  const pts: Pt[] = [];
  const n = 56;
  const tilt = -0.14;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = -2.6 + t * Math.PI * 2 * 1.3;
    const grow = 0.92 + t * 0.16;
    const x = Math.cos(a) * 96 * grow + t * 10;
    const y = Math.sin(a) * 64 * grow - t * 8;
    pts.push([124 + x * Math.cos(tilt) - y * Math.sin(tilt), 134 + x * Math.sin(tilt) + y * Math.cos(tilt)]);
  }
  return pts;
};

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={sk.curve(loop())} weight={p.weight * 1.25} />
    </Sticker>
  );
}
