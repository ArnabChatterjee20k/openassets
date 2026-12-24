import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Loved Pin',
  description: 'A fat map pin with a little lit house in its eye, just landed on the block. For neighbourhood guides and saved homes.',
  tags: ['map pin', 'location', 'neighborhood', 'house', 'real estate', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF8458', accent: '#FFD27F', ink: '#6B2430' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  bougainvillea: { fill: '#EC5C8A', accent: '#FFE0A3', ink: '#5A1738' },
  juniper: { fill: '#5FA08C', accent: '#FFE3A8', ink: '#1F4038' },
};

// Round head sweeping down to a point. The doubled tip keeps it sharp once smoothed.
const PIN: Pt[] = [
  ...Array.from({ length: 21 }, (_, i): Pt => {
    const a = ((148 + (i / 20) * 244) * Math.PI) / 180;
    return [128 + Math.cos(a) * 72, 100 + Math.sin(a) * 72];
  }),
  [166, 172], [134, 212], [122, 212], [90, 172],
];

export default function LovedPin(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Map pin with a house inside">
      {/* Ring on the ground where it landed */}
      <Line shape={sk.curve([[84, 200], [54, 208], [50, 220], [90, 230], [128, 232], [168, 230], [206, 220], [202, 208], [172, 200]])} ink={p.fill} />
      <Doodle shape={sk.curve(PIN, true)} />
      <Doodle shape={sk.circle(128, 98, 47)} fill={tint(p.accent, 0.6)} />
      <Doodle shape={sk.poly([[128, 62], [164, 94], [154, 96], [154, 128], [102, 128], [102, 96], [92, 94]])} fill={p.accent} weight={p.weight * 0.8} />
      <Doodle shape={sk.poly([[118, 129], [118, 112], [122, 104], [128, 102], [134, 104], [138, 112], [138, 129]])} fill={p.ink} hatch={false} weight={3} />
    </Sticker>
  );
}
