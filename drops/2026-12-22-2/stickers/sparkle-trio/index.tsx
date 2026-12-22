import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sparkle Trio',
  description: 'Three crayon sparkles and a dot, to make a "New session added" or "Free" label shine.',
  tags: ['sparkle', 'shine', 'new', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F49CBB', accent: '#2EC4B6', ink: '#5A1F45' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  violet: { fill: '#B9ACF7', accent: '#F49CBB', ink: '#2E2163' },
  gold: { fill: '#F2D98A', accent: '#E8D9B5', ink: '#5A4310' },
};

export default function SparkleTrio(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(104, 136, 82)} />
      <Doodle shape={sk.sparkle(196, 62, 40)} fill={p.accent} />
      <Doodle shape={sk.sparkle(200, 196, 28)} />
      <Doodle shape={sk.circle(46, 52, 10)} fill={p.accent} />
    </Sticker>
  );
}
