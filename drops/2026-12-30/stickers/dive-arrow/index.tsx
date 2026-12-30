import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Dive Arrow',
  description: 'An arrow that takes off, arcs over and dives into two strokes of water. Points down at a button, a date or a price.',
  tags: ['arrow', 'dive', 'pointer', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#7CF5DB', accent: '#12B8A6', ink: '#FF6A45' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil', ink: '#0B4354', accent: '#0B4354' },
  'die-cut': { border: true },
  'deep-end': { ink: '#0B4354', accent: '#1B9FC6' },
  heatwave: { ink: '#D9381E', accent: '#F2A541' },
};

export default function DiveArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Diving arrow">
      <Line shape={sk.arrow([[34, 122], [54, 78], [90, 46], [130, 40], [162, 64], [176, 106], [179, 166]], 36)} weight={p.weight * 1.7} />
      {/* The water it lands in, parted where the tip goes through. */}
      <Line shape={[sk.wave(34, 186, 104, 8, 2), sk.wave(108, 214, 114, 8, 2)]} ink={p.accent} weight={p.weight * 1.3} />
    </Sticker>
  );
}
