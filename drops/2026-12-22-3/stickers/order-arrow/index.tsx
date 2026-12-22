import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Order Arrow',
  description: 'A swooping hand-drawn arrow with a loop, for pointing at an "Order now" button, a price or a promo code.',
  tags: ['arrow', 'annotation', 'pointer', 'cta', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF4D00', ink: '#FF4D00', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#5A1E08' },
  amber: { ink: '#FFB000' },
  chili: { ink: '#FF2E63' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function OrderArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Order arrow">
      <Line
        shape={sk.arrow(
          [[30, 70], [74, 46], [122, 52], [156, 84], [158, 128], [126, 146], [106, 122], [128, 100], [168, 112], [198, 148], [222, 204]],
          34,
        )}
        weight={p.weight * 1.35}
      />
    </Sticker>
  );
}
