import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Circle This',
  description: 'A loose hand-drawn ring that goes round one and a bit times, for circling a price, a shortcut or a feature on a screenshot.',
  tags: ['circle', 'annotation', 'highlight', 'doodle', 'mark'],
};

export const schema = stickerSchema({ fill: '#0078BF', ink: '#0078BF', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#1F2A6B' },
  pink: { ink: '#FF48B0' },
  navy: { ink: '#1F2A6B', style: 'crayon' },
  'die-cut': { border: true, style: 'crayon' },
};

// 1.2 turns of a tilted oval whose radius creeps outward, so the end overshoots the start.
const RING: Pt[] = Array.from({ length: 37 }, (_, i) => {
  const t = i / 36;
  const a = -2.5 + t * Math.PI * 2 * 1.3;
  const grow = 0.86 + t * 0.24;
  const x = Math.cos(a) * 92 * grow, y = Math.sin(a) * 62 * grow;
  const r = (-10 * Math.PI) / 180;
  return [128 + x * Math.cos(r) - y * Math.sin(r), 128 + x * Math.sin(r) + y * Math.cos(r)];
});

export default function CircleThis(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Circle">
      <Line shape={sk.curve(RING)} weight={p.weight * 1.4} />
    </Sticker>
  );
}
