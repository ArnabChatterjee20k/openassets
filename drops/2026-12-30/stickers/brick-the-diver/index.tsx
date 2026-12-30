import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Brick the Diver',
  description: 'Original mascot: the rubber diving brick from the bottom of the pool, finally up for air in goggles and a coral cap.',
  tags: ['mascot', 'character', 'brick', 'swimmer', 'goggles', 'doodle'],
};

export const schema = stickerSchema({ fill: '#8ADFD3', accent: '#FF7A59', ink: '#0B4354' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil', fill: '#5FB8AE' },
  'die-cut': { border: true },
  terracotta: { fill: '#E08A6A', accent: '#2C7873', ink: '#4A1D10' },
  lemon: { fill: '#FFDB70', accent: '#1B7FC6', ink: '#4A3508' },
};

// Pulled right down over the top corners, the way a real cap sits.
const cap: Pt[] = [[45, 112], [44, 88], [58, 62], [90, 44], [128, 39], [166, 44], [198, 62], [212, 88], [211, 112], [170, 105], [128, 103], [86, 105]];

export default function BrickTheDiver(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Brick, a diving brick in a swim cap">
      {/* Legs and arms go in first so the block sits over them. */}
      <Line shape={[sk.curve([[98, 180], [97, 200], [96, 216], [80, 219]]), sk.curve([[158, 180], [159, 200], [160, 216], [176, 219]])]} weight={p.weight * 1.3} />
      <Line shape={[sk.curve([[54, 158], [34, 146], [26, 122], [34, 100]]), sk.curve([[202, 152], [220, 160], [222, 178], [204, 186]])]} weight={p.weight * 1.3} />
      <Doodle shape={sk.rect(50, 103, 156, 85, 13)} />
      <Doodle shape={sk.curve(cap, true)} fill={p.accent} />
      <Line shape={sk.curve([[66, 76], [80, 63], [100, 56]])} ink="#FFFFFF" weight={p.weight * 1.1} />
      {/* Goggles: strap ends and bridge, then the lenses. */}
      <Line shape={[sk.curve([[53, 133], [62, 134], [71, 135]]), sk.curve([[122, 133], [128, 131], [134, 133]]), sk.curve([[185, 135], [194, 134], [203, 133]])]} weight={p.weight * 1.4} />
      <Doodle shape={sk.ellipse(98, 135, 25, 20)} fill="#F4FFFC" hatch={false} />
      <Doodle shape={sk.ellipse(158, 135, 25, 20)} fill="#F4FFFC" hatch={false} />
      <Doodle shape={sk.circle(103, 137, 7)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.circle(153, 137, 7)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(72, 168, 10, 6)} fill={p.accent} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(184, 168, 10, 6)} fill={p.accent} outline={false} hatch={false} />
      <Line shape={sk.arc(128, 160, 14, 15, 165)} weight={p.weight * 0.9} />
    </Sticker>
  );
}
