import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Steaming Bowl',
  description: 'A ramen bowl with a soft egg, chopsticks resting on the rim and three curls of steam.',
  tags: ['ramen', 'bowl', 'hot', 'food', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF4D00', accent: '#FFB000', ink: '#5A1600' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  chili: { fill: '#FF2E63', accent: '#FFD27A', ink: '#5C0A22' },
  teal: { fill: '#2C7873', accent: '#E9B44C', ink: '#163B38' },
};

// Bowl: flat rim, round belly, a little foot.
const BOWL: Pt[] = [[34, 132], [222, 132], [214, 164], [194, 190], [164, 206], [128, 212], [92, 206], [62, 190], [42, 164]];

/** An S-shaped steam curl rising from (x, y), `h` tall. */
const steam = (x: number, y: number, h: number) =>
  sk.curve(Array.from({ length: 9 }, (_, i): Pt => [x + Math.sin((i / 8) * Math.PI * 2) * 11, y - (i / 8) * h]));

export default function SteamingBowl(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Steaming bowl">
      {/* broth surface */}
      <Doodle shape={sk.ellipse(128, 132, 94, 18)} fill="#FFD9B0" />
      {/* half egg sitting in the broth */}
      <Doodle shape={sk.ellipse(152, 124, 26, 16)} fill="#FFF6EC" />
      <Doodle shape={sk.circle(152, 124, 9)} fill={p.accent} outline={false} hatch={false} />
      <Doodle shape={sk.curve(BOWL, true)} />
      <Doodle shape={sk.rect(100, 206, 56, 14, 5)} />
      {/* chopsticks across the rim */}
      <Line shape={[sk.poly([[60, 118], [226, 96]], { closed: false }), sk.poly([[64, 128], [230, 110]], { closed: false })]} weight={p.weight * 1.1} />
      {/* steam curls */}
      <Line
        shape={[
          steam(90, 104, 56),
          steam(124, 100, 68),
          steam(158, 98, 50),
        ]}
        weight={p.weight * 0.85}
      />
      {/* a stripe band round the belly */}
      <Line shape={sk.curve([[52, 172], [90, 186], [128, 190], [166, 186], [204, 172]])} ink={p.accent} weight={p.weight * 1.3} />
    </Sticker>
  );
}
