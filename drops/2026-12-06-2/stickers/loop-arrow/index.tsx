import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Loop Arrow',
  description: 'A looping hand-drawn arrow for pointing at the price, the child’s name or the "Make their video" button.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle', 'christmas'],
};

export const schema = stickerSchema({ fill: '#FF4F6D', ink: '#FF4F6D', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#3D0E2A' },
  plum: { ink: '#7B2CBF' },
  mulberry: { ink: '#3D0E2A', style: 'crayon' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function LoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Loop arrow">
      <Line
        shape={sk.arrow(
          [[34, 196], [62, 186], [96, 172], [126, 150], [138, 118], [126, 92], [102, 90], [94, 112], [110, 132], [146, 136], [180, 118], [206, 86], [222, 56]],
          28,
        )}
        weight={p.weight * 1.3}
      />
    </Sticker>
  );
}
