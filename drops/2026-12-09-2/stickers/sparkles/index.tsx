import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sparkles',
  description: 'Three crayon sparkles (one red, two paper) to scatter beside "New", a feature name or a finished take.',
  tags: ['sparkle', 'new', 'highlight', 'doodle', 'eyeline'],
};

export const schema = stickerSchema({ fill: '#F2554F', accent: '#F4EFE2', ink: '#6B0A10' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  graphite: { fill: '#4A4A48', accent: '#E3000F', ink: '#111111' },
  frost: { fill: '#7FB2D0', accent: '#F4EFE2', ink: '#17324A' },
};

export default function Sparkles(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(112, 140, 80)} />
      <Doodle shape={sk.sparkle(192, 66, 34)} fill={p.accent} />
      <Doodle shape={sk.sparkle(198, 188, 22)} fill={p.accent} />
    </Sticker>
  );
}
