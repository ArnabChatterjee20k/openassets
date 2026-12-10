import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sparkle Pop',
  description: 'A cluster of three gold sparkles with tick marks, for "resolved", "shipped" and new-feature callouts.',
  tags: ['sparkle', 'shine', 'new', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E8C44E', accent: '#A8C46E', ink: '#5A4310' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  matcha: { fill: '#A8C46E', accent: '#E8C44E', ink: '#2F4318' },
  hanko: { fill: '#F28A70', accent: '#FFE2A8', ink: '#7A2416' },
};

export default function SparklePop(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(112, 140, 82)} />
      <Doodle shape={sk.sparkle(196, 70, 36)} fill={p.accent} />
      <Doodle shape={sk.sparkle(196, 196, 22)} />
      {/* tick marks: a little burst of energy off the big one */}
      <Line shape={[sk.curve([[44, 54], [58, 70]]), sk.curve([[34, 92], [52, 96]]), sk.curve([[78, 34], [84, 52]])]} weight={p.weight * 0.9} />
    </Sticker>
  );
}
