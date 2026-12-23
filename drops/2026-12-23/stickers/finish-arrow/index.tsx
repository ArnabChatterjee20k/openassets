import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Finish Arrow',
  description: 'A hand-drawn arrow with a loop, for pointing at a “Start your streak” button, a price or a stat on the landing page.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#2F6F8F', ink: '#2F6F8F', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#17242E' },
  ember: { ink: '#E4572E' },
  ink: { ink: '#17242E' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function FinishArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Arrow">
      <Line
        shape={sk.arrow(
          [[32, 92], [70, 70], [112, 72], [146, 98], [150, 132], [126, 146], [110, 128], [126, 104], [164, 104], [196, 132], [214, 178]],
          26,
        )}
        weight={p.weight * 1.3}
      />
    </Sticker>
  );
}
