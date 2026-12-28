import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Double Underline',
  description: 'Two quick strokes and a flick, to go under the one word that matters in a headline.',
  tags: ['underline', 'emphasis', 'swoosh', 'headline', 'mark', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E85D3F', accent: '#D9AF2E', ink: '#E85D3F' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  leaf: { ink: '#5F8234', accent: '#E85D3F' },
  ink: { ink: '#1E2A1A', accent: '#6A8D3A' },
};

export default function DoubleUnderline(p: z.infer<typeof schema>) {
  return (
    <Sticker p={p} label="Double underline">
      <Line shape={sk.curve([[62, 158], [112, 150], [160, 150], [202, 158]])} ink={p.accent} weight={p.weight * 2.2} />
      {/* One stroke out, turn, and back: the way a hand really does it. */}
      <Line shape={sk.curve([[26, 116], [76, 101], [134, 94], [196, 93], [228, 98], [222, 106], [176, 113], [112, 124], [52, 142]])} weight={p.weight * 2.4} />
    </Sticker>
  );
}
