import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Loop Arrow',
  description: 'A looping hand-drawn arrow for pointing at the "Snap your sketch" button, a price or a royalty number on the Napkin landing page.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF7EB6', ink: '#E2559A', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#3A1F4A' },
  violet: { ink: '#6E5CF0' },
  plum: { ink: '#3A1F4A', style: 'crayon' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function LoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Loop arrow">
      <Line
        shape={sk.arrow(
          [[34, 196], [64, 176], [100, 160], [134, 136], [146, 104], [132, 80], [108, 84], [104, 110], [126, 128], [164, 128], [198, 108], [222, 74]],
          28,
        )}
        weight={p.weight * 1.35}
      />
    </Sticker>
  );
}
