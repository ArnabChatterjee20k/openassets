import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Enroll Arrow',
  description: 'A crayon arrow that swoops down and lands with three little ticks, for pointing at the enroll button or the price.',
  tags: ['arrow', 'enroll', 'pointer', 'cta', 'doodle'],
};

export const schema = stickerSchema({ fill: '#3D5AFE', accent: '#FF3DB4', ink: '#3D5AFE' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#232B57' },
  'die-cut': { border: true },
  ink: { ink: '#101219', accent: '#3D5AFE' },
  citrus: { ink: '#FF7A00', accent: '#2BB24C' },
};

export default function EnrollArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Arrow">
      <Line shape={sk.curve([[34, 62], [76, 36], [124, 34], [160, 58], [174, 98], [168, 142], [154, 184]])} weight={p.weight * 2} />
      <Line shape={{ pts: [[112, 142], [130, 164], [153, 188], [178, 170], [206, 154]], closed: false, sharp: true }} weight={p.weight * 2} />
      {/* landing ticks, fanned round the tip */}
      <Line shape={[sk.curve([[112, 200], [92, 212]]), sk.curve([[150, 212], [148, 232]]), sk.curve([[188, 200], [208, 212]])]} ink={p.accent} weight={p.weight * 1.6} />
    </Sticker>
  );
}
