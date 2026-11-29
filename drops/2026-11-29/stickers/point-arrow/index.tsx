import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Point Arrow',
  description: 'A swooping hand-drawn arrow with a loop, for pointing at the "Try free" button or the play head on the Fathom landing page.',
  tags: ['fathom', 'arrow', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF7A59', accent: '#2EF2C4', ink: '#FF7A59', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#0B4A5A' },
  biolume: { ink: '#14B892' },
  deep: { ink: '#0B4A5A', style: 'crayon' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function PointArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Arrow">
      <Line
        shape={sk.arrow(
          [[30, 196], [58, 170], [92, 154], [124, 142], [150, 118], [148, 86], [124, 76], [106, 96], [118, 124], [152, 134], [188, 120], [214, 90], [226, 62]],
          28,
        )}
        weight={p.weight * 1.35}
      />
    </Sticker>
  );
}
