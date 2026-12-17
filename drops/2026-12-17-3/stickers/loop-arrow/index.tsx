import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Loop Arrow',
  description: 'A gold marker arrow that loops once and points at the "Ask for a widget" button on the Lapel landing page.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle', 'cta'],
};

export const schema = stickerSchema({ fill: '#C9A45C', ink: '#B88E3E', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#3B3326' },
  ivory: { ink: '#E8D9B5', border: true },
  'swiss-red': { ink: '#E3000F' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function LoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Loop arrow">
      <Line
        shape={sk.arrow(
          [[30, 72], [66, 64], [104, 74], [134, 98], [146, 130], [132, 156], [106, 158], [98, 136], [118, 118], [154, 124], [186, 146], [212, 180], [224, 206]],
          28,
        )}
        weight={p.weight * 1.35}
      />
    </Sticker>
  );
}
