import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Swoop Arrow',
  description: 'An S-curve arrow that swoops down to point at a CTA, a stat or a screenshot.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#C9A45C', ink: '#C9A45C', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#2B2118' },
  ink: { ink: '#1A1916' },
  red: { ink: '#E3000F' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function SwoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Arrow">
      <Line
        shape={sk.arrow(
          [[34, 52], [80, 34], [124, 52], [130, 96], [112, 136], [128, 176], [172, 196], [216, 196]],
          28,
        )}
        weight={p.weight * 1.3}
      />
    </Sticker>
  );
}
