import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Listen Arrow',
  description: 'A hand-drawn arrow that starts as a sound wave and swoops into its head, for pointing at a play button or a "Listen now" link.',
  tags: ['arrow', 'annotation', 'listen', 'cta', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF2E88', accent: '#B026FF', ink: '#FF2E88' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#4A0A6B', accent: '#4A0A6B' },
  'die-cut': { border: true },
  uv: { ink: '#B026FF', accent: '#FF2E88' },
  ink: { ink: '#24003D', accent: '#FFB800' },
};

export default function ListenArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Listen arrow">
      {/* the shaft leaves as a sound wave, then swoops into the head */}
      <Line
        shape={sk.arrow([[30, 92], [42, 74], [56, 112], [72, 50], [90, 122], [108, 62], [124, 98], [148, 80], [180, 88], [204, 120], [212, 162], [204, 218]], 44)}
        weight={p.weight * 1.8}
      />
      <Line shape={[sk.curve([[146, 128], [166, 136], [176, 156]]), sk.curve([[122, 146], [144, 156], [154, 180]])]} ink={p.accent} weight={p.weight * 1.4} />
    </Sticker>
  );
}
