import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A hasty marker ring gone round twice, to circle "basic auth off", a deadline date or a device count.',
  tags: ['circle', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E5487A', ink: '#E5487A', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#5B2B45' },
  orange: { ink: '#FF8E5E' },
  gold: { ink: '#E0A93A' },
  'die-cut': { border: true, style: 'crayon' },
};

// A loose oval drawn ~1.8 times round, drifting outward like a real hurried pen.
const LOOP: Pt[] = Array.from({ length: 44 }, (_, i) => {
  const t = i / 43;
  const a = -2.4 + t * Math.PI * 2 * 1.82;
  const grow = 1 + t * 0.2 - Math.sin(t * 9) * 0.03;
  const rx = 98 * grow;
  const ry = 62 * grow;
  const tilt = -0.14;
  const x = Math.cos(a) * rx;
  const y = Math.sin(a) * ry;
  return [128 + x * Math.cos(tilt) - y * Math.sin(tilt), 132 + x * Math.sin(tilt) + y * Math.cos(tilt) - t * 10];
});

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={sk.curve(LOOP)} weight={p.weight * 1.2} />
    </Sticker>
  );
}
