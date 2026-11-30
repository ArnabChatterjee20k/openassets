import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Loop Arrow',
  description: 'A looping marker arrow for pointing at "Point your copier here", a price or the setup CTA on the Tonerpost landing page.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF8E5E', ink: '#FF8E5E', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#5B2B45' },
  rose: { ink: '#E5487A' },
  plum: { ink: '#45293F' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function LoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Loop arrow">
      <Line
        shape={sk.arrow(
          [[34, 74], [72, 66], [112, 76], [140, 104], [138, 140], [112, 150], [98, 130], [114, 110], [150, 116], [178, 144], [200, 178], [214, 206]],
          28,
        )}
        weight={p.weight * 1.35}
      />
    </Sticker>
  );
}
