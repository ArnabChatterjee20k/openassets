import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Airmail Arrow',
  description: 'A swooping hand-drawn arrow with a dashed flight trail, for pointing at a price, a signup field or a "Switch to Dovecote" button.',
  tags: ['arrow', 'annotation', 'pointer', 'airmail', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF8E5E', ink: '#FF8E5E', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#4A2A3E' },
  rose: { ink: '#E5487A' },
  plum: { ink: '#45293F', style: 'crayon' },
  'die-cut': { border: true, style: 'crayon' },
};

// One flight path; the first stretch is drawn as dashes like a plane's trail.
const PATH: Pt[] = [[30, 196], [56, 186], [84, 168], [104, 150], [122, 120], [118, 84], [92, 72], [70, 92], [82, 124], [124, 138], [170, 124], [204, 96], [226, 60]];

export default function AirmailArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Airmail arrow">
      {/* dashed trail */}
      <Line shape={sk.curve([[26, 206], [42, 198]])} weight={p.weight * 1.5} />
      <Line shape={sk.curve([[56, 190], [72, 180]])} weight={p.weight * 1.5} />
      <Line shape={sk.curve([[84, 170], [98, 156]])} weight={p.weight * 1.5} />
      {/* solid swoop with a loop and an open head */}
      <Line shape={sk.arrow(PATH.slice(3), 30)} weight={p.weight * 1.7} />
    </Sticker>
  );
}
