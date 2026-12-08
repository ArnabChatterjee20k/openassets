import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Loop Arrow',
  description: 'A looping marker arrow for pointing at a short link, a "Shorten" button or a pricing tier on the Kerf landing page.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFDD00', ink: '#FFDD00', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  chalk: { ink: '#EAF2FF', style: 'crayon' },
  blueprint: { ink: '#1B4FB5' },
  pencil: { style: 'pencil', ink: '#16336E' },
  'die-cut': { border: true, ink: '#1B4FB5', style: 'crayon' },
};

export default function LoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Loop arrow">
      <Line
        shape={sk.arrow(
          [[30, 82], [64, 70], [104, 76], [134, 98], [140, 130], [118, 148], [96, 132], [106, 104], [140, 96], [176, 112], [200, 144], [214, 184]],
          28,
        )}
        weight={p.weight * 1.35}
      />
    </Sticker>
  );
}
