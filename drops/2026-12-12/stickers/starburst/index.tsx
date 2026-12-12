import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Clean Starburst',
  description: 'A mid-century atomic starburst in crayon: the "squeaky clean" sparkle to stamp on before/after shots, done states and prices.',
  tags: ['starburst', 'sparkle', 'clean', 'mark', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E9B44C', accent: '#D96C3D', ink: '#6B4712' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  teal: { fill: '#7FC1B8', accent: '#2C7873', ink: '#173E3B' },
  tomato: { fill: '#E98A5F', accent: '#F4E9D8', ink: '#5A2A14' },
};

export default function Starburst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Starburst">
      {/* Long eight-point atomic star, then a short one turned between its rays */}
      <Doodle shape={sk.star(122, 134, 94, 30, 8, -90)} />
      <Doodle shape={sk.star(122, 134, 52, 24, 8, -67.5)} fill={p.accent} />
      <Doodle shape={sk.circle(122, 134, 13)} fill={p.fill} />
      {/* A little sparkle kicked off to the corner */}
      <Doodle shape={sk.sparkle(204, 52, 24)} />
      <Doodle shape={sk.circle(214, 96, 6)} fill={p.accent} hatch={false} />
    </Sticker>
  );
}
