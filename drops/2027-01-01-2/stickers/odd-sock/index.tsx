import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Odd Sock',
  description: 'One stripy sock with a darned heel and no partner, for laundry jobs, "still learning" notes and 404 pages.',
  tags: ['sock', 'laundry', 'chores', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F6F7DF', accent: '#FF7A52', ink: '#6E2A17' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  teal: { fill: '#E8F7E9', accent: '#3FA7A0', ink: '#14504C' },
  lilac: { fill: '#FFF0F6', accent: '#8A7BE8', ink: '#3B2C74' },
};

export default function OddSock(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Odd sock">
      <Doodle shape={sk.curve([[112, 46], [150, 42], [188, 46], [188, 86], [186, 132], [180, 170], [156, 194], [112, 212], [74, 218], [48, 204], [46, 178], [66, 162], [92, 150], [108, 128], [112, 88]], true)} />
      <Doodle shape={sk.curve([[64, 164], [82, 178], [88, 214], [66, 218], [48, 204], [46, 178]], true)} fill={p.accent} />
      <Doodle shape={sk.curve([[184, 138], [178, 172], [156, 194], [144, 178], [150, 152]], true)} fill={p.accent} />
      <Doodle shape={sk.poly([[113, 88], [188, 86], [187, 104], [112, 106]])} fill={p.accent} outline={false} />
      <Doodle shape={sk.poly([[110, 120], [186, 120], [184, 134], [106, 134]])} fill={p.accent} outline={false} />
      <Doodle shape={sk.rect(104, 36, 92, 32, 9)} fill={p.accent} />
      <Line shape={[120, 138, 156, 174].map((x) => sk.poly([[x, 45], [x, 59]], { closed: false }))} weight={p.weight * 0.6} />
    </Sticker>
  );
}
