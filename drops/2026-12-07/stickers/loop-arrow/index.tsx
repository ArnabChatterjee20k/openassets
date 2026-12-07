import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Loop Arrow',
  description: 'A looping marker arrow for pointing at an answer, a price or the "Try Sumline" button.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF2E88', ink: '#FF2E88', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#3A0A5C' },
  uv: { ink: '#9B1FE8' },
  amber: { ink: '#E0A800', style: 'crayon' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function LoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Loop arrow">
      <Line
        shape={sk.arrow(
          [[30, 196], [64, 178], [100, 160], [128, 132], [134, 100], [116, 84], [96, 96], [104, 124], [138, 140], [176, 132], [206, 108], [224, 74]],
          28,
        )}
        weight={p.weight * 1.35}
      />
    </Sticker>
  );
}
