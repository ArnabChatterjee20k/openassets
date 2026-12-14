import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sparkles',
  description: 'A cluster of three crayon sparkles to make a new feature, a reward or a "cashback!" moment shine.',
  tags: ['sparkle', 'new', 'shine', 'reward', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFC93C', accent: '#FF6F91', ink: '#7A4E00' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  teal: { fill: '#00B3A4', accent: '#FFC93C', ink: '#004D47' },
  coral: { fill: '#FF6F91', accent: '#00B3A4', ink: '#7A1F3A' },
};

export default function Sparkles(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(108, 140, 84, 0.3)} />
      <Doodle shape={sk.sparkle(194, 70, 36, 0.32)} fill={p.accent} />
      <Doodle shape={sk.sparkle(196, 190, 24, 0.34)} fill={p.accent} />
      <Doodle shape={sk.circle(52, 56, 9)} fill={p.ink} outline={false} hatch={false} />
    </Sticker>
  );
}
