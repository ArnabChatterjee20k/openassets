import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Underline',
  description: 'A fast double-back marker underline to drop under a headline or the one line on the page that matters.',
  tags: ['underline', 'annotation', 'emphasis', 'doodle', 'mark'],
};

export const schema = stickerSchema({ fill: '#FF48B0', ink: '#FF48B0', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#1F2A6B' },
  blue: { ink: '#0078BF' },
  navy: { ink: '#1F2A6B', style: 'crayon' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function ScribbleUnderline(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Underline">
      {/* one stroke: out to the right, a tight turn, and back a little lower */}
      <Line
        shape={sk.curve([[30, 118], [78, 110], [128, 114], [178, 106], [222, 104], [226, 112], [186, 128], [130, 134], [84, 140], [52, 148], [80, 152], [140, 150]])}
        weight={p.weight * 1.6}
      />
    </Sticker>
  );
}
