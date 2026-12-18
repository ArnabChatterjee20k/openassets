import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sign-Here Arrow',
  description: 'A swooping marker arrow with a curl, diving down-right to point at a "Sign here" line or a CTA.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF5A36', ink: '#FF5A36', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#16302F' },
  teal: { ink: '#2E8C86' },
  chartreuse: { ink: '#B8E000' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function SignHereArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Arrow">
      <Line
        shape={sk.arrow(
          [[34, 58], [80, 44], [128, 52], [160, 78], [158, 112], [132, 120], [120, 100], [140, 84], [174, 98], [196, 140], [208, 196]],
          26,
        )}
        weight={p.weight * 1.3}
      />
    </Sticker>
  );
}
