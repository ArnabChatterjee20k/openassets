import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sparkle Trio',
  description: 'Three crayon sparkles for "new teammate" moments, launch posts and the corner of a hero headline.',
  tags: ['sparkle', 'new', 'shine', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFE45C', accent: '#FF5C8A', ink: '#6B5200' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  mint: { fill: '#7CF0D0', accent: '#5C8AFF', ink: '#0B5B48' },
  pink: { fill: '#FF8FB0', accent: '#FFE45C', ink: '#7A1035' },
};

export default function SparkleTrio(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(110, 140, 84)} />
      <Doodle shape={sk.sparkle(196, 70, 40)} fill={p.accent} />
      <Doodle shape={sk.sparkle(200, 200, 26)} fill={p.accent} />
    </Sticker>
  );
}
