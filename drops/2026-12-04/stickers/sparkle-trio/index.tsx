import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sparkle Trio',
  description: 'Three crayon sparkles, big to small, to make a "just shipped" moment or a fresh feature card feel new.',
  tags: ['sparkle', 'new', 'shine', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFD23F', accent: '#FF7A00', ink: '#7A4A00' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  grapefruit: { fill: '#FF8FB1', accent: '#FFD23F', ink: '#7A1238' },
  lime: { fill: '#8EE07A', accent: '#FFF8E1', ink: '#1C4A22' },
};

export default function SparkleTrio(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(106, 136, 80, 0.3)} />
      <Doodle shape={sk.sparkle(190, 70, 36, 0.32)} fill={p.accent} />
      <Doodle shape={sk.sparkle(194, 190, 24, 0.34)} />
    </Sticker>
  );
}
