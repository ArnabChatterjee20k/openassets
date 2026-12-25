import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Pre-save Arrow',
  description: 'A swooping arrow that leaves a little heart and lands on the pre-save button.',
  tags: ['arrow', 'pointer', 'pre-save', 'annotation', 'doodle', 'music'],
};

export const schema = stickerSchema({ fill: '#C8553D', accent: '#F2A541', ink: '#7A2A1B' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#3B1F14' },
  'die-cut': { border: true },
  sage: { fill: '#F2A541', accent: '#F2A541', ink: '#3E5A48' },
  cherry: { fill: '#FF48B0', accent: '#FFE800', ink: '#1F2A6B' },
};

export default function PreSaveArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Arrow leaving a heart">
      <Doodle shape={sk.heart(66, 72, 38)} />
      <Line
        shape={sk.arrow([[108, 62], [152, 50], [194, 66], [204, 104], [178, 132], [142, 126], [138, 98], [166, 90], [188, 118], [186, 164], [164, 212]], 40)}
        weight={p.weight * 1.7}
      />
    </Sticker>
  );
}
