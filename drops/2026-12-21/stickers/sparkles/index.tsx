import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sparkles',
  description: 'A big crayon sparkle with two small ones and spark ticks, to scatter beside a new #1 rank or a fresh feature.',
  tags: ['sparkle', 'new', 'win', 'highlight', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D4FF3A', accent: '#3FA7A0', ink: '#1F4A3A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  coral: { fill: '#FF8A6B', accent: '#FFD36B', ink: '#6B2416' },
  mist: { fill: '#EAF4EF', accent: '#D4FF3A', ink: '#164845' },
};

export default function Sparkles(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(104, 140, 82, 0.28)} />
      <Doodle shape={sk.sparkle(192, 64, 32)} fill={p.accent} />
      <Doodle shape={sk.sparkle(200, 176, 24)} fill={p.accent} />
      <Line
        shape={[sk.poly([[42, 50], [56, 66]], { closed: false }), sk.poly([[30, 84], [50, 88]], { closed: false }), sk.poly([[70, 34], [74, 54]], { closed: false })]}
        weight={p.weight * 0.9}
      />
    </Sticker>
  );
}
