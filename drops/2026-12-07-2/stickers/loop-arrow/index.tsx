import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Loop Arrow',
  description: 'A quick marker arrow that loops once and points up-right, for pointing at the top search result, a score or the "Download weights" button.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D9381E', ink: '#D9381E', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#111111' },
  cobalt: { ink: '#1D4E9E' },
  ink: { ink: '#111111', style: 'crayon' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function LoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Loop arrow">
      <Line
        shape={sk.arrow(
          [[34, 196], [64, 200], [98, 188], [120, 164], [118, 136], [96, 128], [84, 146], [100, 166], [138, 168], [176, 140], [204, 98], [218, 64]],
          30,
        )}
        weight={p.weight * 1.35}
      />
    </Sticker>
  );
}
