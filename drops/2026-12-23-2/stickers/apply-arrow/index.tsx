import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Apply Arrow',
  description: 'A loopy hand-drawn arrow that swoops down to point at an "Apply now" button or a role on a careers page.',
  tags: ['arrow', 'annotation', 'pointer', 'cta', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF7A00', ink: '#FF7A00', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#1C2B1A' },
  leaf: { ink: '#2BB24C' },
  grapefruit: { ink: '#FF3D7F', style: 'crayon' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function ApplyArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Apply arrow">
      <Line
        shape={sk.arrow(
          [[30, 62], [72, 48], [118, 54], [150, 78], [150, 108], [126, 120], [108, 104], [120, 80], [156, 76], [190, 98], [208, 134], [214, 178], [206, 214]],
          28,
        )}
        weight={p.weight * 1.35}
      />
    </Sticker>
  );
}
