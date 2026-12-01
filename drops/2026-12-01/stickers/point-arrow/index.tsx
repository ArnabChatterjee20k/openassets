import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Point Arrow',
  description: 'A swooping hand-drawn arrow with a little loop, for pointing at an accuracy score, a price or the App Store button.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle', 'marker'],
};

export const schema = stickerSchema({ fill: '#D9381E', ink: '#D9381E', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#2A2622' },
  cobalt: { ink: '#1D4E9E' },
  ink: { ink: '#1E1A16', style: 'crayon' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function PointArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Arrow">
      <Line
        shape={sk.arrow(
          [[30, 60], [68, 54], [106, 68], [136, 98], [140, 134], [116, 146], [102, 126], [122, 108], [160, 116], [192, 146], [216, 196]],
          34,
        )}
        weight={p.weight * 1.7}
      />
    </Sticker>
  );
}
