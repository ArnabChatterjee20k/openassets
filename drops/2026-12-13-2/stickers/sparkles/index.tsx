import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sparkles',
  description: 'A cluster of three crayon sparkles, for highlighting a top song, a streak or a new personal record.',
  tags: ['sparkle', 'highlight', 'new', 'shine', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F2A541', accent: '#C8553D', ink: '#6B3A0C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  terracotta: { fill: '#D86C52', accent: '#F2A541', ink: '#4E1D12' },
  sage: { fill: '#86A68F', accent: '#F2A541', ink: '#24372B' },
};

export default function Sparkles(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(110, 138, 84, 0.3)} />
      <Doodle shape={sk.sparkle(196, 66, 38, 0.3)} fill={p.accent} />
      <Doodle shape={sk.sparkle(194, 192, 24, 0.32)} />
    </Sticker>
  );
}
