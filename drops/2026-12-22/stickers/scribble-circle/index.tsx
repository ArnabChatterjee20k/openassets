import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A quick double-loop marker circle to ring a date on a calendar screenshot or a key word in a headline.',
  tags: ['circle', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#0078BF', ink: '#0078BF', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pink: { ink: '#FF48B0' },
  pencil: { style: 'pencil', ink: '#1F2A6B' },
  yellow: { ink: '#F2C500', weight: 9 },
  'die-cut': { border: true, style: 'crayon', ink: '#FF48B0' },
};

// One continuous loop that goes round ~1.8 times and drifts, like a hurried pen.
const loop = Array.from({ length: 46 }, (_, i): [number, number] => {
  const t = i / 45;
  const a = -2.6 + t * Math.PI * 2 * 1.8;
  const rx = 98 - t * 10;
  const ry = 66 - t * 6;
  return [128 + Math.cos(a) * rx + t * 8, 128 + Math.sin(a) * ry - t * 10 + Math.cos(a) * 6];
});

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={sk.curve(loop)} weight={p.weight * 1.2} />
    </Sticker>
  );
}
