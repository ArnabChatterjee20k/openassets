import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sparkle Trio',
  description: 'Three crayon sparkles for "it just works again" moments: the success state, the testimonial and the fixed-in-5-minutes headline.',
  tags: ['sparkle', 'success', 'highlight', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFD27F', accent: '#FF8E5E', ink: '#8A4E1E' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  rose: { fill: '#F7A1BE', accent: '#E5487A', ink: '#7A2346' },
  frost: { fill: '#BFD9E6', accent: '#2F6F8F', ink: '#17242E' },
};

export default function SparkleTrio(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(110, 140, 80)} />
      <Doodle shape={sk.sparkle(192, 66, 34)} fill={p.accent} />
      <Doodle shape={sk.sparkle(200, 186, 22)} fill={p.accent} />
    </Sticker>
  );
}
