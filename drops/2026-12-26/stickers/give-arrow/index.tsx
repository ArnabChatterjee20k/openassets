import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Give Arrow',
  description: 'A growing vine that turns into an arrow, for pointing at the donate button or the match deadline.',
  tags: ['arrow', 'pointer', 'vine', 'leaf', 'donate', 'doodle'],
};

export const schema = stickerSchema({ fill: '#B5E550', accent: '#FF9F43', ink: '#24503A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  dusk: { fill: '#FFD27F', accent: '#FF8E5E', ink: '#7A2350' },
  riso: { fill: '#FFE800', accent: '#FF48B0', ink: '#1F2A6B' },
};

export default function GiveArrow(p: z.infer<typeof schema>) {
  return (
    <Sticker p={p} label="Vine arrow">
      <Line
        shape={sk.arrow([[42, 60], [58, 104], [98, 136], [144, 130], [160, 94], [138, 62], [104, 74], [98, 116], [122, 164], [168, 194], [222, 202]], 46)}
        weight={p.weight * 2}
      />
      {/* Leaves sit on the stem where a real vine would throw them. */}
      <Doodle shape={sk.curve([[74, 116], [46, 124], [30, 154], [34, 174], [60, 164], [78, 138]], true)} />
      <Doodle shape={sk.curve([[134, 170], [106, 176], [88, 204], [92, 226], [120, 218], [138, 194]], true)} />
      <Doodle shape={sk.circle(44, 46, 18)} fill={p.accent} />
    </Sticker>
  );
}
