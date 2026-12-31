import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Clean Sparkle',
  description: 'One big sparkle and two small ones, for anything fresh out of the wash.',
  tags: ['sparkle', 'clean', 'shine', 'new', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F49CBB', accent: '#8F7EF2', ink: '#231942' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  teal: { fill: '#4FD0C3', accent: '#F9C9DA', ink: '#14403F' },
  lemon: { fill: '#FFD84D', accent: '#FF9A3D', ink: '#4A2A0C' },
};

export default function CleanSparkle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(108, 138, 88, 0.36)} />
      <Doodle shape={sk.sparkle(194, 66, 40, 0.38)} fill={p.accent} />
      <Doodle shape={sk.sparkle(198, 194, 28, 0.4)} fill={p.accent} />
      {/* Squeak lines */}
      <Line shape={[sk.curve([[44, 66], [58, 80]]), sk.curve([[36, 212], [52, 198]])]} weight={p.weight * 1.2} />
    </Sticker>
  );
}
