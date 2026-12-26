import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Wax Underline',
  description: 'A thick wax smear that runs into three drips, to underline a word in a headline or a review quote.',
  tags: ['underline', 'drip', 'wax', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F0B24A', accent: '#FFF6DF', ink: '#5A3A12' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  tallow: { fill: '#F6EBD2', accent: '#FFFFFF', ink: '#4A3216' },
  ember: { fill: '#FF6A3D', accent: '#FFE7D6', ink: '#5C1D10' },
};

export default function WaxUnderline(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Dripping wax underline">
      <Doodle
        shape={sk.curve(
          [
            [28, 98], [44, 84], [90, 80], [150, 74], [206, 70], [228, 82], [226, 100], [210, 110],
            [203, 122], [202, 142], [194, 152], [185, 142], [184, 122], [174, 112], [150, 114],
            [140, 126], [139, 164], [138, 186], [127, 198], [116, 186], [115, 160], [113, 128], [103, 118], [88, 120],
            [80, 130], [79, 148], [71, 158], [62, 148], [61, 130], [52, 120], [34, 116],
          ],
          true,
        )}
      />
      {/* Wet highlights. */}
      <Line shape={sk.curve([[50, 98], [92, 93], [130, 90]])} ink={p.accent} weight={p.weight * 0.9} />
      <Line shape={sk.curve([[126, 150], [127, 178]])} ink={p.accent} weight={p.weight * 0.8} />
      {/* The drop that got away. */}
      <Doodle shape={sk.drop(194, 188, 18)} fill={tint(p.fill, 0.12)} />
    </Sticker>
  );
}
