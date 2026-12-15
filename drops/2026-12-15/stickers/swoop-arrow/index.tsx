import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Swoop Arrow',
  description: 'A looping marker arrow for pointing at an install command, a version number or a "Read the docs" button.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#3D5AFE', ink: '#3D5AFE', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#22283A' },
  pink: { ink: '#FF3DB4' },
  graphite: { ink: '#101219' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function SwoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Arrow">
      <Line
        shape={sk.arrow(
          [[30, 70], [74, 66], [118, 82], [148, 112], [140, 146], [108, 148], [104, 120], [134, 104], [176, 118], [204, 152], [222, 196]],
          28,
        )}
        weight={p.weight * 1.4}
      />
    </Sticker>
  );
}
