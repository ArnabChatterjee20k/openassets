import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Look Here Arrow',
  description: 'A looping marker arrow that swoops up to point at the notch, the camera or a CTA, the "look here" mark of the Eyeline kit.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle', 'eyeline'],
};

export const schema = stickerSchema({ fill: '#E3000F', ink: '#E3000F', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#2A2A28' },
  ink: { ink: '#1A1A1A' },
  frost: { ink: '#2F6F8F' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function LookHereArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Look here arrow">
      {/* Starts low-left, loops once, then shoots up-right toward the lens. */}
      <Line
        shape={sk.arrow(
          [[30, 222], [70, 208], [112, 184], [134, 146], [120, 104], [84, 96], [64, 128], [86, 162], [134, 166], [172, 136], [198, 92], [214, 40]],
          32,
        )}
        weight={p.weight * 1.6}
      />
    </Sticker>
  );
}
