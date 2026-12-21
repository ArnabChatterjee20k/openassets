import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Loop Arrow',
  description: 'A looping marker arrow for pointing at a before/after scan, a measurement or the "Start free scan" button.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#5C8AFF', ink: '#2747C9', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#1E2A55' },
  pink: { ink: '#E83A6E' },
  ink: { ink: '#111111' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function LoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Loop arrow">
      <Line
        shape={sk.arrow(
          [[34, 92], [66, 108], [104, 132], [130, 160], [128, 190], [104, 196], [94, 176], [112, 156], [150, 150], [186, 160], [222, 184]],
          28,
        )}
        weight={p.weight * 1.35}
      />
    </Sticker>
  );
}
