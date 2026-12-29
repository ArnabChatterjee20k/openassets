import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Round Frames',
  description: 'The No. 4 round frames in signal red, arms up, with shine on both lenses.',
  tags: ['glasses', 'eyewear', 'frames', 'optician', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E3000F', accent: '#DCE9EC', ink: '#4A0A0E' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  sunglasses: { fill: '#2A2A2C', accent: '#6E7F6A', ink: '#0A0A0A' },
  tortoise: { fill: '#B8702E', accent: '#FFF0D0', ink: '#3B1F0C' },
};

export default function RoundFrames(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Round glasses">
      {/* Arms go up and away behind the front. */}
      <Doodle shape={sk.curve([[26, 150], [27, 122], [29, 94], [34, 72], [48, 56], [68, 48], [88, 50], [91, 60], [84, 67], [66, 66], [52, 74], [46, 90], [44, 112], [42, 150]], true)} />
      <Doodle shape={sk.curve([[230, 150], [229, 122], [227, 94], [222, 72], [208, 56], [188, 48], [168, 50], [165, 60], [172, 67], [190, 66], [204, 74], [210, 90], [212, 112], [214, 150]], true)} />
      <Doodle shape={sk.curve([[106, 142], [116, 130], [128, 126], [140, 130], [150, 142], [150, 156], [140, 146], [128, 142], [116, 146], [106, 156]], true)} />
      <Doodle shape={sk.circle(74, 158, 50)} />
      <Doodle shape={sk.circle(182, 158, 50)} />
      <Doodle shape={sk.circle(74, 158, 35)} fill={p.accent} hatch={false} weight={p.weight * 0.75} />
      <Doodle shape={sk.circle(182, 158, 35)} fill={p.accent} hatch={false} weight={p.weight * 0.75} />
      <Line shape={[sk.poly([[56, 168], [76, 140]], { closed: false }), sk.poly([[74, 172], [84, 158]], { closed: false }), sk.poly([[164, 168], [184, 140]], { closed: false }), sk.poly([[182, 172], [192, 158]], { closed: false })]} ink="#FFFFFF" weight={p.weight * 1.1} />
    </Sticker>
  );
}
