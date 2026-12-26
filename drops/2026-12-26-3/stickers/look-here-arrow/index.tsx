import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Look Here Arrow',
  description: 'A swooping crayon arrow that drops onto a target dot. Point it at a finding, a setting or a button.',
  tags: ['arrow', 'pointer', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F7B32B', accent: '#F5C6AA', ink: '#C4122F' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#5A1A26' },
  'die-cut': { border: true },
  teal: { fill: '#D4FF3A', ink: '#1F6F69' },
  cola: { fill: '#E3173E', ink: '#3F1019' },
};

export default function LookHereArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Arrow pointing at a dot">
      <Line shape={sk.arrow([[40, 74], [72, 44], [118, 36], [160, 52], [182, 88], [184, 130], [178, 158]], 34)} weight={p.weight * 1.7} />
      <Doodle shape={sk.ellipse(172, 200, 25, 18)} />
      <Line shape={[sk.poly([[132, 190], [112, 180]], { closed: false }), sk.poly([[131, 209], [108, 215]], { closed: false })]} />
      <Line shape={[sk.poly([[211, 190], [229, 180]], { closed: false }), sk.poly([[212, 209], [230, 215]], { closed: false })]} />
    </Sticker>
  );
}
