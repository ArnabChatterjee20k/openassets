import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Loop Arrow',
  description: 'A looping fluoro-pink arrow for pointing at "who\'s out", a date or the Add to Slack button.',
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

export default function LoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Loop arrow">
      <Line
        shape={sk.arrow(
          [[30, 206], [64, 192], [100, 176], [134, 150], [150, 112], [138, 74], [104, 66], [84, 94], [96, 130], [134, 144], [178, 132], [208, 102], [226, 64]],
          28,
        )}
        weight={p.weight * 1.35}
      />
    </Sticker>
  );
}
