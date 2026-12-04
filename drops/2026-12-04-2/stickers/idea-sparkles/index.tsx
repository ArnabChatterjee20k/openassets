import type { z } from 'zod';
import { color } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Idea Sparkles',
  description: 'A cluster of three crayon sparkles to drop beside a fresh idea, a "Filed!" badge or a new royalty payout.',
  tags: ['sparkle', 'shine', 'new', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF7EB6', accent: '#8A7BFF', ink: '#8C2D63' }).extend({
  spark: color('Small spark').default('#4FD1C5'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#3A1F4A' },
  'die-cut': { border: true },
  sorbet: { fill: '#FFB627', accent: '#FF4F6D', spark: '#7B2CBF', ink: '#7A3A12' },
  lilac: { fill: '#D6CCEC', accent: '#5E4AE3', spark: '#F49CBB', ink: '#231942' },
};

export default function IdeaSparkles(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(112, 140, 86, 0.3)} />
      <Doodle shape={sk.sparkle(190, 70, 42, 0.32)} fill={p.accent} />
      <Doodle shape={sk.sparkle(196, 196, 28, 0.34)} fill={p.spark} />
      <Doodle shape={sk.circle(52, 60, 9)} fill={p.accent} hatch={false} />
    </Sticker>
  );
}
