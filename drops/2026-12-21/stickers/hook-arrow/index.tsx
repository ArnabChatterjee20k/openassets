import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Hook Arrow',
  description: 'A hooked hand-drawn arrow that swings down and points right, for pointing at a rank number, a CTA or a pricing tier.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D4FF3A', ink: '#1F6B5E', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  lime: { ink: '#C2EE1F' },
  pencil: { style: 'pencil', ink: '#1F4A3A' },
  ink: { ink: '#0D1B1E' },
  coral: { ink: '#FF5A36' },
  'die-cut': { border: true, style: 'crayon', ink: '#1F4A3A' },
};

export default function HookArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Arrow">
      <Line
        shape={sk.arrow(
          [[58, 40], [52, 80], [56, 124], [74, 164], [108, 192], [152, 202], [196, 192], [224, 176]],
          30,
        )}
        weight={p.weight * 1.4}
      />
    </Sticker>
  );
}
