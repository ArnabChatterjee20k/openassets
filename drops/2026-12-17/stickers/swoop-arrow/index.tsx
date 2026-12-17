import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Swoop Arrow',
  description: 'A long swooping marker arrow that dips and rises to point at a CTA, a plot or a price.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#2F6F8F', ink: '#2F6F8F', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#17242E' },
  lamp: { ink: '#E4572E' },
  ink: { ink: '#17242E' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function SwoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Swoop arrow">
      <Line
        shape={sk.arrow(
          [[34, 58], [52, 118], [92, 168], [146, 186], [192, 160], [218, 108]],
          28,
        )}
        weight={p.weight * 1.4}
      />
      {/* motion ticks at the tail */}
      <Line shape={[sk.poly([[22, 92], [34, 98]], { closed: false }), sk.poly([[26, 126], [40, 128]], { closed: false })]} weight={p.weight * 0.9} />
    </Sticker>
  );
}
