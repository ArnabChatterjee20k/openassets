import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Coffee Mug',
  description: 'A steaming crayon mug with a pink heart: the first-thing-in-the-morning moment when you open a page and write the day down.',
  tags: ['coffee', 'morning', 'mug', 'doodle', 'ritual'],
};

export const schema = stickerSchema({ fill: '#7FB8E6', accent: '#FF48B0', ink: '#1F3F6B' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#9CC6EA', ink: '#3A4A5E' },
  'die-cut': { border: true },
  'pink mug': { fill: '#FF8CC8', accent: '#FFE800', ink: '#7A1450' },
  'paper mug': { fill: '#F1E8D8', accent: '#0078BF', ink: '#5A4632' },
};

export default function CoffeeMug(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Coffee mug">
      {/* handle first so the body overlaps its ends */}
      <Line shape={sk.arc(170, 156, 28, -75, 85)} weight={p.weight * 2.4} />
      <Doodle shape={sk.rect(60, 100, 114, 124, 22)} />
      <Doodle shape={sk.ellipse(117, 104, 54, 12)} fill="#6B3E2E" hatch={false} />
      <Doodle shape={sk.heart(117, 162, 26)} fill={p.accent} hatch={false} />
      {/* steam */}
      <Line shape={sk.curve([[100, 84], [90, 74], [86, 64], [96, 56], [106, 48], [102, 38], [92, 30]])} weight={p.weight * 0.9} />
      <Line shape={sk.curve([[136, 84], [146, 74], [150, 64], [140, 56], [130, 48], [134, 38], [144, 28]])} weight={p.weight * 0.9} />
    </Sticker>
  );
}
