import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sparkle Trio',
  description: 'Three crayon sparkles in bulb gold and coral: the "magic" mark for the child’s name, a new feature or a price.',
  tags: ['sparkle', 'magic', 'stars', 'doodle', 'christmas'],
};

export const schema = stickerSchema({ fill: '#FFB627', accent: '#FF4F6D', ink: '#6B2A12' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  plum: { fill: '#B98AF0', accent: '#FFB627', ink: '#3A1458' },
  frost: { fill: '#BFE6F2', accent: '#FF4F6D', ink: '#1F3E57' },
};

export default function SparkleTrio(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(110, 140, 82, 0.3)} />
      <Doodle shape={sk.sparkle(194, 70, 40, 0.3)} fill={p.accent} />
      <Doodle shape={sk.sparkle(196, 190, 26, 0.32)} />
      {/* tiny flick lines off the big one */}
      <Line shape={[sk.curve([[46, 52], [64, 74]]), sk.curve([[28, 96], [52, 100]]), sk.curve([[86, 34], [92, 58]])]} weight={p.weight * 0.9} />
    </Sticker>
  );
}
