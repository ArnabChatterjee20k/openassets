import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Clothes Peg',
  description: 'A wooden peg gripping a washing line, for pinning a price, photo or note to a layout.',
  tags: ['peg', 'clothespin', 'pin', 'laundry', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F49CBB', accent: '#C9BEEB', ink: '#231942' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  wood: { fill: '#E2B07A', accent: '#C9CDD6', ink: '#4A2C14' },
  teal: { fill: '#4FD0C3', accent: '#FFD9E6', ink: '#14403F' },
};

/** One jaw: handles splay apart at the top, tips meet at the bottom. */
const jaw = (s: 1 | -1): Pt[] =>
  ([[2, 216], [2, 176], [11, 158], [10, 142], [3, 126], [12, 84], [32, 34], [54, 29], [64, 44], [52, 104], [45, 160], [34, 212], [16, 226]] as Pt[]).map(([x, y]): Pt => [128 + s * x, y]);

export default function ClothesPeg(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Clothes peg on a line">
      {/* The line sags either side of the grip */}
      <Line shape={sk.curve([[26, 134], [70, 145], [128, 151], [186, 145], [230, 134]])} weight={p.weight * 1.15} />
      <Doodle shape={sk.curve(jaw(-1), true)} fill={tint(p.fill, -0.1)} />
      <Doodle shape={sk.curve(jaw(1), true)} />
      {/* Spring */}
      <Doodle shape={sk.rect(82, 100, 92, 26, 12)} fill={p.accent} />
      <Line shape={[102, 119, 137, 154].map((x) => sk.curve([[x + 4, 104], [x, 113], [x - 4, 122]]))} weight={p.weight * 0.7} />
      {/* Grip ridges */}
      <Line shape={[sk.curve([[79, 50], [94, 56]]), sk.curve([[83, 64], [98, 70]]), sk.curve([[177, 50], [162, 56]]), sk.curve([[173, 64], [158, 70]])]} weight={p.weight * 0.7} />
    </Sticker>
  );
}
