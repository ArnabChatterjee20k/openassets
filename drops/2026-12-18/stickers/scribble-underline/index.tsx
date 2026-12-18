import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Underline',
  description: 'A fast double-pass marker underline to put under "10× faster" or "it\'s done" in a headline.',
  tags: ['underline', 'emphasis', 'annotation', 'doodle', 'mark'],
};

export const schema = stickerSchema({ fill: '#E0628F', ink: '#E0628F', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon', weight: 8 },
  violet: { ink: '#5E4AE3' },
  pencil: { style: 'pencil', ink: '#231942' },
  mint: { ink: '#1E9E92', style: 'crayon' },
  'die-cut': { border: true },
};

export default function ScribbleUnderline(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Underline">
      {/* Out along the baseline, a quick hook, then back underneath, then a tail flick. */}
      <Line
        shape={sk.curve([
          [24, 112], [80, 106], [140, 102], [200, 98], [230, 98],
          [224, 108], [180, 116], [120, 124], [62, 132], [34, 140],
          [40, 148], [96, 144], [156, 140], [206, 138],
        ])}
        weight={p.weight * 1.6}
      />
    </Sticker>
  );
}
