import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sold Sign',
  description: 'A hand-lettered SOLD board hanging from a yard post, tufts of grass at its foot. For closing-day posts and sold listings.',
  tags: ['sold', 'yard sign', 'for sale', 'real estate', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E5487A', accent: '#FFE0BD', ink: '#4A1E38' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  tile: { fill: '#F07A45', accent: '#FFF0D8', ink: '#5A2415' },
  sage: { fill: '#5E8C6A', accent: '#FBEBC8', ink: '#22382A' },
};

export default function SoldSign(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  // Pencil has no solid fill, so the letters need the dark ink there.
  const letters = p.style === 'pencil' ? p.ink : tint(p.accent, 0.45);
  return (
    <Sticker p={p} label="Sold yard sign">
      <Doodle shape={sk.rect(40, 34, 20, 186, 4)} fill={p.accent} />
      <Doodle shape={sk.rect(32, 46, 188, 19, 4)} fill={p.accent} />
      <Line shape={[sk.curve([[90, 66], [90, 92]]), sk.curve([[198, 66], [198, 92]])]} weight={p.weight * 0.8} />
      <Doodle shape={sk.rect(70, 92, 152, 86, 9)} />
      {/* S O L D */}
      <Line
        shape={[
          sk.curve([[106, 116], [96, 110], [86, 117], [90, 131], [103, 138], [104, 152], [94, 159], [84, 153]]),
          sk.ellipse(132, 135, 12, 24),
          sk.poly([[158, 111], [158, 158], [176, 158]], { closed: false }),
          sk.curve([[188, 111], [188, 135], [188, 159], [200, 155], [209, 135], [200, 115], [187, 111]]),
        ]}
        ink={letters}
        weight={p.weight * 1.5}
      />
      {/* Grass at the foot of the post */}
      <Line shape={sk.poly([[14, 224], [20, 202], [28, 222], [36, 194], [44, 222], [54, 200], [62, 222], [74, 194], [80, 222], [94, 206], [98, 224]], { closed: false })} ink={p.fill} weight={p.weight * 1.1} />
    </Sticker>
  );
}
