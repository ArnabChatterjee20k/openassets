import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Pointing Arrow',
  description: 'A swooping marker arrow with a little loop, for pointing at a price, a payout total or the "Open an account" button.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF7EB6', accent: '#4FD1C5', ink: '#E2468F', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#3A1F4A' },
  lilac: { ink: '#6E5BE8', accent: '#FF7EB6' },
  plum: { ink: '#3A1F4A', accent: '#FF7EB6' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function PointingArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Pointing arrow">
      <Line
        shape={sk.arrow(
          [[30, 70], [62, 46], [104, 42], [136, 64], [142, 98], [122, 118], [98, 106], [104, 78], [138, 70], [176, 92], [200, 134], [208, 196]],
          34,
        )}
        weight={p.weight * 1.35}
      />
      {/* tiny accent spark where the arrow lands */}
      <Doodle shape={sk.sparkle(160, 214, 18)} fill={p.accent} hatch={false} weight={p.weight * 0.6} />
    </Sticker>
  );
}
