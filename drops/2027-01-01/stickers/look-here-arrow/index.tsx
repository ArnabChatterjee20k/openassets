import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Look Here Arrow',
  description: 'A bouncing arrow with an open eye at its tail, for pointing at the lens, a price or a button.',
  tags: ['arrow', 'pointer', 'eye', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFF8FB', accent: '#4FD1C5', ink: '#8A4FD0' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#4A3A55' },
  'die-cut': { border: true },
  bubblegum: { ink: '#E8468F', accent: '#8A7BFF' },
  plum: { ink: '#3A1F4A', accent: '#FF9CC8', border: true },
};

export default function LookHereArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Arrow with an eye">
      {/* The line of sight leaves from behind the eye */}
      <Line shape={sk.arrow([[130, 104], [172, 100], [204, 120], [206, 156], [176, 176], [144, 164], [146, 138], [174, 136], [196, 166], [204, 220]], 38)} weight={p.weight * 1.6} />
      {/* Eye, looking towards the arrow */}
      <Doodle shape={sk.curve([[26, 106], [50, 78], [84, 66], [118, 78], [142, 106], [118, 132], [84, 142], [50, 132]], true)} hatch={false} />
      <Doodle shape={sk.circle(94, 104, 25)} fill={p.accent} />
      <Doodle shape={sk.circle(98, 104, 10)} fill={p.ink} outline={false} hatch={false} />
      <Line shape={[sk.curve([[46, 68], [34, 48]]), sk.curve([[84, 54], [84, 29]]), sk.curve([[122, 68], [134, 48]])]} weight={p.weight * 1.2} />
    </Sticker>
  );
}
