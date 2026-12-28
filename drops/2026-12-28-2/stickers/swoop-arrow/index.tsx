import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Swoop Arrow',
  description: 'A quick swooping arrow with a little loop, for pointing at a sale price, a promo code or an order-by date.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#2F6FC4', accent: '#FFD91A', ink: '#1C55AB' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#1B2F52' },
  'die-cut': { border: true },
  chalk: { ink: '#8FC1F5' },
  berry: { ink: '#C2213A' },
};

export default function SwoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Arrow">
      <Line
        shape={sk.arrow([[34, 62], [66, 40], [108, 38], [142, 62], [146, 98], [120, 116], [96, 100], [106, 74], [142, 74], [174, 108], [190, 152], [194, 214]], 38)}
        weight={p.weight * 1.8}
      />
    </Sticker>
  );
}
