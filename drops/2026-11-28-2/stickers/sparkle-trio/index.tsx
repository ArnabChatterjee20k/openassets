import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Frost Sparkles',
  description: 'Three crayon sparkles, one big and two small, to mark "verified", "new" or a clean run.',
  tags: ['sparkle', 'shine', 'new', 'doodle', 'mark'],
};

export const schema = stickerSchema({ fill: '#A7C4D4', accent: '#E4572E', ink: '#1F4A60' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  ember: { fill: '#F4A38A', accent: '#2F6F8F', ink: '#7A2A14' },
  midnight: { fill: '#2F6F8F', accent: '#E9EEF1', ink: '#17242E' },
};

export default function FrostSparkles(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(112, 136, 84, 0.3)} />
      <Doodle shape={sk.sparkle(196, 66, 34, 0.3)} fill={p.accent} />
      <Doodle shape={sk.sparkle(200, 196, 22, 0.32)} />
      {/* little motion ticks off the big one */}
      <Line shape={[sk.curve([[40, 54], [54, 68]]), sk.curve([[30, 92], [48, 96]])]} weight={p.weight * 0.8} />
    </Sticker>
  );
}
