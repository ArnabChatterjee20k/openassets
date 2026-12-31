import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Spin Arrow',
  description: 'An arrow that goes once round the drum, then points at whatever you put beside it.',
  tags: ['arrow', 'spin', 'pointer', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#5E4AE3', ink: '#5E4AE3', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#231942' },
  pink: { ink: '#E8628F' },
  teal: { ink: '#1FA79A' },
  'die-cut': { border: true, style: 'crayon' },
};

// One and a bit turns, opening out and leaving the drum at the bottom, so the
// exit to the right carries straight on from the curve.
const turn: Pt[] = Array.from({ length: 27 }, (_, i): Pt => {
  const t = i / 26;
  const a = (170 - t * 430) * (Math.PI / 180);
  const r = 24 + t * 64;
  return [112 + Math.cos(a) * r, 118 + Math.sin(a) * r];
});
const path: Pt[] = [...turn, [136, 206], [176, 200], [226, 178]];

export default function SpinArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Spinning arrow">
      <Line shape={sk.arrow(path, 34)} weight={p.weight * 1.7} />
    </Sticker>
  );
}
