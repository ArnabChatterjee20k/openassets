import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A quick marker loop that goes round one and a half times, for circling "Nothing to install", a price or a feature.',
  tags: ['circle', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F7B32B', ink: '#F7B32B', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#5A1420' },
  red: { ink: '#E3173E' },
  cream: { ink: '#FFE8E0', style: 'crayon' },
  'die-cut': { border: true, style: 'crayon' },
};

// A tilted ellipse traced ~1.6 times; the radius drifts so the passes don't overlap.
const loop: Pt[] = Array.from({ length: 64 }, (_, i) => {
  const t = i / 63;
  const a = -2.6 + t * Math.PI * 2 * 1.7;
  const rx = 104 - t * 22 + Math.sin(t * 9) * 4;
  const ry = 58 + t * 22;
  const x = Math.cos(a) * rx;
  const y = Math.sin(a) * ry;
  const r = -0.16; // tilt
  return [128 + x * Math.cos(r) - y * Math.sin(r), 130 + x * Math.sin(r) + y * Math.cos(r)];
});

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={sk.curve(loop)} weight={p.weight * 1.15} />
    </Sticker>
  );
}
