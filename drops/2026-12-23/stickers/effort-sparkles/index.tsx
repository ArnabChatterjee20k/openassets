import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Effort Sparkles',
  description: 'Three frosty crayon sparkles with an ember spark, to scatter around headlines, new features and finished workouts.',
  tags: ['sparkle', 'highlight', 'new', 'doodle'],
};

export const schema = stickerSchema({ fill: '#A7C4D4', accent: '#E4572E', ink: '#1F4456' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  ember: { fill: '#F7A27F', accent: '#2F6F8F', ink: '#6E2412' },
  gold: { fill: '#F2CF6B', accent: '#2F6F8F', ink: '#6A4C0A' },
};

export default function EffortSparkles(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(112, 140, 80)} />
      <Doodle shape={sk.sparkle(194, 66, 34)} fill={p.accent} />
      <Doodle shape={sk.sparkle(200, 184, 22)} />
      <Doodle shape={sk.circle(52, 56, 9)} fill={p.accent} hatch={false} />
    </Sticker>
  );
}
