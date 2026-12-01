import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Accuracy Curve',
  description: 'A hand-drawn training chart: the accuracy line climbs and lands on a gold star. For "it learned!" posts and results slides.',
  tags: ['chart', 'accuracy', 'training', 'graph', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F2B90F', accent: '#1D4E9E', ink: '#2A2622' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  vermilion: { accent: '#D9381E', fill: '#F2B90F', ink: '#4A1A10' },
  matcha: { accent: '#6A8D3A', fill: '#E85D3F', ink: '#1E2A1A' },
};

export default function AccuracyCurve(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Accuracy chart">
      {/* paper card behind the chart */}
      <Doodle shape={sk.rect(28, 52, 192, 170, 18)} fill="#E4D9C4" />
      {/* soft fill under the curve */}
      <Doodle shape={sk.poly([[60, 196], [60, 182], [88, 172], [108, 152], [124, 158], [146, 122], [170, 100], [190, 88], [190, 196]])} fill={tint(p.accent, 0.62)} outline={false} hatch={false} />
      {/* axes */}
      <Line shape={sk.poly([[54, 72], [54, 198], [204, 198]], { closed: false })} weight={p.weight * 0.9} />
      {/* the learning curve: a slow start, a wobble, then up */}
      <Line shape={sk.curve([[60, 182], [88, 172], [108, 152], [124, 158], [146, 122], [170, 100], [186, 86]])} ink={p.accent} weight={p.weight * 1.6} />
      <Doodle shape={sk.star(194, 68, 44, 19)} />
    </Sticker>
  );
}
