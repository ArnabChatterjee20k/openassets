import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sparkle Trio',
  description: 'Three mirror-ball sparkles to drop next to a fresh answer or a "new" badge.',
  tags: ['sparkle', 'shine', 'new', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFD600', accent: '#D27BFF', ink: '#5A1A7A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  hotpink: { fill: '#FF5FA8', accent: '#FFE45C', ink: '#6B0F3A' },
  ice: { fill: '#BDF4FF', accent: '#FF8EC7', ink: '#123A5C' },
};

export default function SparkleTrio(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(112, 140, 86, 0.3)} />
      <Doodle shape={sk.sparkle(196, 70, 38, 0.32)} fill={p.accent} />
      <Doodle shape={sk.sparkle(200, 196, 26, 0.34)} fill={p.accent} />
      <Doodle shape={sk.circle(52, 56, 8)} fill={p.fill} />
    </Sticker>
  );
}
