import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Hop Arrow',
  description: 'An arrow that takes two hops before it lands. Point it at the price, the front door or the viewing button.',
  tags: ['arrow', 'annotation', 'pointer', 'real estate', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E5487A', accent: '#FF8E5E', ink: '#E5487A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil', ink: '#2B1B2E', accent: '#2B1B2E' },
  'die-cut': { border: true },
  plum: { ink: '#5A2A55', accent: '#E5487A' },
  tile: { ink: '#D9653A', accent: '#E9A93C' },
};

export default function HopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Hop arrow">
      {/* Small hop, bigger hop, landing. */}
      <Line shape={sk.curve([[28, 186], [34, 144], [52, 118], [72, 128], [84, 180]])} weight={p.weight * 1.7} />
      <Line shape={sk.arrow([[84, 180], [96, 102], [128, 44], [170, 54], [194, 118], [203, 206]], 46)} weight={p.weight * 1.7} />
      {/* Dust kicked up where it touches down. */}
      <Line shape={[sk.curve([[68, 192], [50, 206]]), sk.curve([[84, 198], [84, 220]]), sk.curve([[100, 192], [118, 206]])]} ink={p.accent} weight={p.weight * 1.25} />
    </Sticker>
  );
}
