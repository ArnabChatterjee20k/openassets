import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Loop Arrow',
  description: 'A looping marker arrow for pointing at the download button, a price or "it\'s just one file" on a landing page.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF00E5', ink: '#FF00E5', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  acid: { ink: '#8FB800' },
  ink: { ink: '#1A1A1A', style: 'pencil' },
  cyan: { ink: '#00B8C4' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function LoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Arrow">
      <Line
        shape={sk.arrow(
          [[28, 214], [70, 200], [112, 170], [134, 128], [126, 86], [96, 72], [74, 96], [86, 132], [128, 148], [172, 138], [204, 104], [224, 48]],
          32,
        )}
        weight={p.weight * 1.3}
      />
    </Sticker>
  );
}
