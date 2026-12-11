import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sparkle Burst',
  description: 'One big crayon sparkle with two little ones and pop lines, for "freshly generated" moments, new features and launch posts.',
  tags: ['sparkle', 'new', 'magic', 'ai', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFD43B', accent: '#FF7A00', ink: '#8A5200' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  grapefruit: { fill: '#FF8FB1', accent: '#FFD43B', ink: '#8C1D45' },
  lime: { fill: '#9BE06A', accent: '#FF3D7F', ink: '#1F5A2A' },
};

export default function SparkleBurst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkle">
      <Doodle shape={sk.sparkle(112, 140, 88, 0.3)} />
      <Doodle shape={sk.sparkle(194, 62, 34, 0.3)} fill={p.accent} />
      <Doodle shape={sk.sparkle(200, 190, 20, 0.32)} fill={p.accent} />
      <Line shape={[sk.curve([[40, 50], [56, 66]]), sk.curve([[30, 92], [50, 96]]), sk.curve([[74, 30], [80, 50]])]} weight={p.weight * 0.9} />
    </Sticker>
  );
}
