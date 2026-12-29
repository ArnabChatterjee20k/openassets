import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Look Here Arrow',
  description: 'A red arrow that dips, loops once and lands on what you should be looking at: a price, a frame, a button.',
  tags: ['arrow', 'pointer', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E3000F', accent: '#8C8C88', ink: '#E3000F' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil', ink: '#0A0A0A' },
  'die-cut': { border: true },
  ink: { ink: '#0A0A0A' },
  moss: { ink: '#5D7F33' },
};

export default function LookHereArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Arrow">
      <Line
        shape={sk.arrow([[34, 62], [58, 100], [98, 124], [140, 118], [158, 88], [140, 66], [116, 80], [116, 116], [140, 152], [176, 182], [214, 200]], 40)}
        weight={p.weight * 1.7}
      />
    </Sticker>
  );
}
