import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Loop Arrow',
  description: 'A loopy marker arrow for pointing at an ad score, a price or the "Score my ad" button on a landing page.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF4F6D', ink: '#FF4F6D', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#3D0E2A' },
  plum: { ink: '#3D0E2A' },
  grape: { ink: '#7B2CBF', style: 'crayon' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function LoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Loop arrow">
      <Line
        shape={sk.arrow(
          [[34, 196], [64, 186], [98, 166], [124, 136], [128, 104], [112, 86], [92, 96], [96, 124], [126, 140], [166, 134], [198, 110], [222, 70]],
          28,
        )}
        weight={p.weight * 1.35}
      />
    </Sticker>
  );
}
