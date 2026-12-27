import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Book-a-Table Arrow',
  description: 'A swooping arrow whose tail is a fork, for pointing at the booking button, the date or the address.',
  tags: ['arrow', 'fork', 'restaurant', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F2408F', accent: '#F2408F', ink: '#F2408F', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#3A1F4A' },
  plum: { ink: '#3A1F4A' },
  lilac: { ink: '#6E5CF0' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function BookATableArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const w = p.weight * 1.45;
  return (
    <Sticker p={p} label="Arrow with a fork for a tail">
      {/* Fork head, tines up-left. */}
      <Line shape={sk.curve([[58, 26], [40, 62], [36, 86], [50, 106], [76, 108], [96, 94], [116, 58]])} weight={w} />
      <Line shape={[sk.curve([[77, 34], [66, 58], [58, 80]]), sk.curve([[97, 45], [86, 68], [77, 88]])]} weight={w * 0.9} />
      {/* Handle swoops into the arrow. */}
      <Line shape={sk.arrow([[64, 104], [53, 142], [60, 178], [88, 206], [128, 212], [170, 196], [198, 164], [214, 120]], 44)} weight={w} />
    </Sticker>
  );
}
