import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Loop Arrow',
  description: 'A looping hand-drawn arrow for pointing at the pairing code, a screenshot or the "Open farside.app" button.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E3173E', ink: '#E3173E', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#5A1420' },
  amber: { ink: '#F7B32B' },
  cream: { ink: '#FFE8E0', style: 'crayon' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function LoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Loop arrow">
      <Line
        shape={sk.arrow(
          [[32, 200], [66, 188], [102, 168], [134, 138], [146, 100], [130, 68], [100, 66], [86, 94], [104, 124], [144, 132], [180, 116], [204, 88], [220, 54]],
          28,
        )}
        weight={p.weight * 1.3}
      />
    </Sticker>
  );
}
