import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sparkle Trio',
  description: 'Three crayon sparkles, one big neon-moss and two small amber, to scatter beside new features and launch headlines.',
  tags: ['sparkle', 'new', 'highlight', 'doodle'],
};

export const schema = stickerSchema({ fill: '#C6EE6A', accent: '#FFAE5C', ink: '#3E6420' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  ultraviolet: { fill: '#D79CFF', accent: '#FF7AB6', ink: '#5A1F7A' },
  lichen: { fill: '#EAF2DC', accent: '#B5E550', ink: '#33502A' },
};

export default function SparkleTrio(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(112, 140, 80)} />
      <Doodle shape={sk.sparkle(192, 66, 36)} fill={p.accent} />
      <Doodle shape={sk.sparkle(200, 186, 24)} fill={p.accent} />
    </Sticker>
  );
}
