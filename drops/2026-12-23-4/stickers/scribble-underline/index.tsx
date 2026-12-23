import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Underline',
  description: 'A teacher-style triple underline with a full stop, for marking the word that matters in a headline.',
  tags: ['underline', 'scribble', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF3DB4', accent: '#3D5AFE', ink: '#FF3DB4' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#232B57' },
  'die-cut': { border: true },
  aqua: { ink: '#3D5AFE', accent: '#FF3DB4' },
  ink: { ink: '#101219', accent: '#FF7A00' },
};

export default function ScribbleUnderline(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble underline">
      <Line
        shape={sk.curve([[26, 92], [90, 74], [160, 68], [228, 70], [216, 84], [130, 104], [44, 136], [58, 144], [136, 128], [214, 126], [202, 140], [140, 156], [88, 180]])}
        weight={p.weight * 2.2}
      />
      <Line shape={sk.curve([[138, 188], [146, 186]])} ink={p.accent} weight={p.weight * 3} />
    </Sticker>
  );
}
