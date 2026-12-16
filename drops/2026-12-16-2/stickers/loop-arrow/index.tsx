import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Loop Arrow',
  description: 'A looping marker arrow for pointing at a price, a teammate card or the Hire button on a landing page.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF5C8A', ink: '#E62E6B', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#1E1A12' },
  cornflower: { ink: '#2F5CE0' },
  ink: { ink: '#141414' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function LoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Loop arrow">
      <Line
        shape={sk.arrow(
          [[30, 196], [64, 178], [98, 156], [126, 126], [132, 96], [116, 78], [94, 86], [92, 112], [116, 130], [154, 132], [190, 116], [222, 86]],
          28,
        )}
        weight={p.weight * 1.35}
      />
    </Sticker>
  );
}
