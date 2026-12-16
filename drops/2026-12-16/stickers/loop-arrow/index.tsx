import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Loop Arrow',
  description: 'A looping marker arrow that points at a CTA, a price or a "made in 4 minutes" note on the Inkfish landing page.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#2EF2C4', ink: '#0E5C7A', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#123845' },
  coral: { ink: '#E8573A' },
  foam: { ink: '#E6FFFA', border: true },
  'die-cut': { border: true, style: 'crayon' },
};

export default function LoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Loop arrow">
      <Line
        shape={sk.arrow(
          [[28, 214], [62, 200], [100, 172], [130, 130], [130, 88], [104, 70], [80, 88], [88, 122], [126, 146], [170, 140], [204, 108], [226, 50]],
          34,
        )}
        weight={p.weight * 1.35}
      />
    </Sticker>
  );
}
