import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Rewind Arrow',
  description: 'A hand-drawn arrow that loops back on itself, for pointing from 2026 to "every year before it" on landing pages and posts.',
  tags: ['arrow', 'rewind', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#C8553D', ink: '#C8553D', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#3B1F14' },
  ink: { ink: '#3B1F14' },
  sage: { ink: '#4F6D58' },
  'die-cut': { border: true, style: 'crayon' },
};

// Sweeps right, loops back over itself counter-clockwise, and points left (back in time).
const PATH: Pt[] = [
  [214, 170], [176, 180], [136, 176], [104, 156], [96, 124], [112, 96], [142, 90], [160, 108], [154, 134], [124, 146], [84, 138], [52, 116], [34, 92],
];

export default function RewindArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Rewind arrow">
      <Line shape={sk.arrow(PATH, 28)} weight={p.weight * 1.3} />
    </Sticker>
  );
}
