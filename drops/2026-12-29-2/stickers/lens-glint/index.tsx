import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Lens Glint',
  description: 'The twinkle off a clean lens: one big sparkle, one small, and two quick shine marks. For new frames and freshly polished anything.',
  tags: ['sparkle', 'shine', 'new', 'clean', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFFFFF', accent: '#E3000F', ink: '#1C1C1E' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  gold: { fill: '#F2CE6B', accent: '#C2701C', ink: '#5B430E' },
  frost: { fill: '#A7C4D4', accent: '#E4572E', ink: '#17242E' },
};

export default function LensGlint(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Glint">
      <Doodle shape={sk.sparkle(112, 122, 88, 0.26)} />
      <Doodle shape={sk.sparkle(196, 194, 34, 0.26)} fill={p.accent} />
      <Line shape={[sk.curve([[172, 74], [204, 42]]), sk.curve([[194, 92], [218, 68]])]} ink={p.accent} weight={p.weight * 1.5} />
    </Sticker>
  );
}
