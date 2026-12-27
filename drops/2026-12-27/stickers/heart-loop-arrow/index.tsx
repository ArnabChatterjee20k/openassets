import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Heart Loop Arrow',
  description: 'An arrow that ties a heart on its way to the point. Aim it at the RSVP button, a date or a map.',
  tags: ['wedding', 'arrow', 'heart', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF7A59', accent: '#FF7A59', ink: '#FF7A59' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#06303F' },
  'die-cut': { border: true },
  lagoon: { ink: '#1B7FA6' },
  mint: { ink: '#12B892' },
};

export default function HeartLoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Heart Loop Arrow">
      <Line
        shape={sk.arrow(
          [
            [28, 164], [52, 180], [82, 178], [108, 158],
            // up the right lobe, over, and back down the left one
            [142, 118], [152, 84], [138, 62], [116, 66], [105, 90],
            [94, 66], [72, 62], [58, 84], [70, 120], [108, 158],
            [140, 184], [178, 190], [222, 170],
          ],
          30,
        )}
        weight={p.weight * 1.45}
      />
    </Sticker>
  );
}
