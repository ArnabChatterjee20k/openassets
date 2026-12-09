import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Loop Arrow',
  description: 'A looping marker arrow that points at the "Start my company" button, a price or a filing deadline.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle', 'cta'],
};

export const schema = stickerSchema({ fill: '#FF00E5', ink: '#FF00E5', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#2A2A2A' },
  acid: { ink: '#7A9C00' },
  cyan: { ink: '#00A8B5' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function LoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Arrow">
      <Line
        shape={sk.arrow(
          [[34, 74], [72, 66], [112, 76], [138, 102], [134, 134], [110, 146], [94, 128], [108, 104], [142, 100], [176, 118], [200, 152], [214, 192]],
          28,
        )}
        weight={p.weight * 1.3}
      />
    </Sticker>
  );
}
