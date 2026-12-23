import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Perk Sparkles',
  description: 'A cluster of crayon sparkles to make perks shine: four-day weeks, learning budget, a team trip to Madeira.',
  tags: ['sparkle', 'shine', 'perks', 'new', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFC93C', accent: '#FF3D7F', ink: '#7A4A00' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  orange: { fill: '#FF9A3C', accent: '#2BB24C', ink: '#7A3300' },
  leaf: { fill: '#7BD88F', accent: '#FFC93C', ink: '#1F5A2B' },
};

export default function PerkSparkles(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Perk sparkles">
      <Doodle shape={sk.sparkle(112, 140, 84, 0.3)} />
      <Doodle shape={sk.sparkle(196, 70, 36, 0.3)} fill={p.accent} />
      <Doodle shape={sk.sparkle(204, 190, 22, 0.3)} />
      <Doodle shape={sk.circle(52, 58, 9)} fill={p.accent} />
      <Doodle shape={sk.circle(46, 214, 6)} fill={p.ink} outline={false} hatch={false} />
    </Sticker>
  );
}
