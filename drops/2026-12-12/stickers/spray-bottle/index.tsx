import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Spray Bottle',
  description: 'A teal crayon spray bottle misting little sparkles, for "spray & wipe" chores and bathroom-day posts.',
  tags: ['spray', 'cleaning', 'bathroom', 'chore', 'doodle'],
};

export const schema = stickerSchema({ fill: '#2C7873', accent: '#D96C3D', ink: '#123532' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  mint: { fill: '#8CC7B5', accent: '#E9B44C', ink: '#1F4A3F' },
  tomato: { fill: '#D96C3D', accent: '#2C7873', ink: '#4F2210' },
};

export default function SprayBottle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Spray bottle">
      {/* Bottle body */}
      <Doodle shape={sk.curve([[78, 228], [166, 228], [172, 214], [172, 142], [158, 120], [92, 120], [74, 142], [72, 214]], true)} />
      {/* Neck */}
      <Doodle shape={sk.rect(98, 96, 52, 28, 5)} fill={tint(p.accent, 0.55)} hatch={false} />
      {/* Trigger head with nozzle */}
      <Doodle shape={sk.poly([[88, 98], [88, 66], [112, 48], [172, 48], [190, 56], [190, 72], [150, 74], [150, 98]])} fill={p.accent} />
      <Line shape={sk.curve([[130, 76], [120, 96], [124, 112], [134, 108]])} />
      {/* Label */}
      <Doodle shape={sk.rect(92, 150, 62, 50, 8)} fill="#F4E9D8" hatch={false} weight={p.weight * 0.7} />
      <Doodle shape={sk.sparkle(123, 175, 16)} fill="#E9B44C" hatch={false} weight={p.weight * 0.6} />
      {/* Mist */}
      <Doodle shape={sk.sparkle(214, 50, 18)} fill="#E9B44C" hatch={false} />
      <Doodle shape={sk.sparkle(214, 96, 12)} fill="#E9B44C" hatch={false} />
      <Doodle shape={sk.circle(206, 72, 5)} fill={p.fill} hatch={false} />
      <Doodle shape={sk.circle(228, 76, 4)} fill={p.fill} hatch={false} />
    </Sticker>
  );
}
