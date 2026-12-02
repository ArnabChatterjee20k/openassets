import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Point Arrow',
  description: 'A swooping hand-drawn arrow with a little loop, for pointing at a pricing tier, a "verified" badge or the Start free button.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF2E88', ink: '#FF2E88', style: 'marker' }).extend({});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#3A0A66' },
  ultraviolet: { ink: '#B026FF' },
  lamp: { ink: '#FFD600', style: 'crayon' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function PointArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Arrow">
      <Line
        shape={sk.arrow(
          [[34, 74], [70, 66], [108, 80], [132, 112], [128, 142], [104, 148], [96, 128], [116, 112], [150, 122], [180, 150], [206, 186]],
          28,
        )}
        weight={p.weight * 1.3}
      />
    </Sticker>
  );
}
