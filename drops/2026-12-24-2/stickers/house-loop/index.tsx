import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'House Loop',
  description: 'A scribble circle in the shape of a house. Drop it round a price, a face or an address on a flyer.',
  tags: ['circle', 'highlight', 'frame', 'house', 'real estate', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF8E5E', accent: '#FFB43F', ink: '#EE6A36' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil', ink: '#2B1B2E', accent: '#2B1B2E' },
  'die-cut': { border: true },
  bougainvillea: { ink: '#E5487A', accent: '#FF8E5E' },
  plum: { ink: '#5A2A55', accent: '#E5487A' },
};

// One pen line: up the left wall, over the roof, round the floor and out past the start.
const LAP: Pt[] = [[54, 206], [50, 160], [48, 112], [30, 122], [78, 78], [128, 34], [176, 74], [226, 120], [208, 112], [208, 162], [204, 210], [130, 214], [40, 212]];
// A second, looser lap inside it.
const LAP2: Pt[] = [[62, 170], [62, 114], [94, 78], [130, 50], [170, 88], [196, 118], [196, 160], [192, 198], [128, 201], [68, 198]];

export default function HouseLoop(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="House-shaped scribble loop">
      <Line shape={sk.poly(LAP, { closed: false })} weight={p.weight * 1.35} />
      <Line shape={sk.poly(LAP2, { closed: false })} ink={p.accent} weight={p.weight * 0.9} />
    </Sticker>
  );
}
