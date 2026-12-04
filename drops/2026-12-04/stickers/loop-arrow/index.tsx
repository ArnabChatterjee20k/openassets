import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Loop Arrow',
  description: 'A looping marker arrow for pointing at the "Start your factory" button, a price or a feature on the Millrun landing page.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF7A00', ink: '#FF7A00', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#1C2B1A' },
  leaf: { ink: '#1C2B1A' },
  lime: { ink: '#2BB24C' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function LoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Loop arrow">
      <Line
        shape={sk.arrow(
          [[30, 212], [62, 196], [98, 172], [128, 136], [140, 96], [128, 62], [100, 54], [80, 78], [88, 118], [124, 142], [168, 140], [204, 112], [226, 78]],
          34,
        )}
        weight={p.weight * 1.9}
      />
    </Sticker>
  );
}
