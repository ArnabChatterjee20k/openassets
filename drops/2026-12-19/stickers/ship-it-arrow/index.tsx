import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Ship-It Arrow',
  description: 'A launch-trajectory arrow with a loop-the-loop, for pointing at a "Deploy" button or a command on a landing page.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF48B0', ink: '#FF48B0', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#1F2A6B' },
  blue: { ink: '#0078BF' },
  navy: { ink: '#1F2A6B' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function ShipItArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Arrow">
      <Line
        shape={sk.arrow(
          [[28, 212], [64, 196], [98, 168], [120, 132], [116, 96], [90, 84], [70, 104], [82, 136], [120, 146], [160, 124], [194, 86], [220, 40]],
          32,
        )}
        weight={p.weight * 1.7}
      />
      {/* little speed ticks under the take-off */}
      <Line shape={[sk.poly([[40, 236], [62, 228]], { closed: false }), sk.poly([[74, 222], [92, 212]], { closed: false })]} weight={p.weight * 0.8} />
    </Sticker>
  );
}
