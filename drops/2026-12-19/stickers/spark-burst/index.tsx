import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Spark Burst',
  description: 'A yellow starburst with pink sparkles, for "deployed!" moments, new features and price callouts.',
  tags: ['burst', 'sparkle', 'celebration', 'new', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFE800', accent: '#FF48B0', ink: '#1F2A6B' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  pink: { fill: '#FF8CC8', accent: '#0078BF', ink: '#6E1450' },
  blue: { fill: '#7DBDEB', accent: '#FFE800', ink: '#1F2A6B' },
};

export default function SparkBurst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Spark burst">
      <Doodle shape={sk.burst(118, 136, 88, 64, 14)} />
      <Doodle shape={sk.sparkle(118, 136, 34)} fill={p.accent} hatch={false} />
      <Doodle shape={sk.sparkle(206, 50, 22)} fill={p.accent} hatch={false} />
      <Doodle shape={sk.sparkle(214, 196, 13)} fill={p.fill} hatch={false} />
    </Sticker>
  );
}
