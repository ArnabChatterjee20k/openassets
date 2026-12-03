import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Underline',
  description: 'A fast double underline that loops back on itself, for stressing a headline word or a stat.',
  tags: ['underline', 'annotation', 'emphasis', 'doodle'],
};

export const schema = stickerSchema({ fill: '#C9A45C', ink: '#C9A45C', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#2B2118' },
  ink: { ink: '#1A1916' },
  red: { ink: '#E3000F' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function ScribbleUnderline(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Underline">
      <Line
        shape={sk.curve([[28, 118], [80, 110], [140, 108], [200, 112], [228, 116], [214, 130], [150, 136], [90, 140], [46, 148], [60, 156], [130, 152]])}
        weight={p.weight * 1.5}
      />
    </Sticker>
  );
}
