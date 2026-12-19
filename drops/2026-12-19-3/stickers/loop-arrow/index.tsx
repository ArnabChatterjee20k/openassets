import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Loop Arrow',
  description: 'A swooping marker arrow with one loop, for pointing at the install command, a price or the "Keep forever" toggle.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF4D00', ink: '#FF4D00', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#3B1206' },
  amber: { ink: '#FFB000' },
  pink: { ink: '#FF2E63' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function LoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Arrow">
      <Line
        shape={sk.arrow(
          [[34, 64], [82, 44], [132, 52], [166, 82], [160, 120], [130, 128], [120, 104], [144, 88], [182, 100], [206, 138], [212, 200]],
          28,
        )}
        weight={p.weight * 1.7}
      />
    </Sticker>
  );
}
