import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sparkle Trio',
  description: 'Three crayon sparkles for "AI-generated" moments, fresh variants and high scores.',
  tags: ['sparkle', 'ai', 'magic', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFB627', accent: '#FF4F6D', ink: '#3D0E2A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  grape: { fill: '#B98AF0', accent: '#FFB627', ink: '#3B1265' },
  coral: { fill: '#FF8A9C', accent: '#7B2CBF', ink: '#5C1230' },
};

export default function SparkleTrio(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(110, 142, 82, 0.28)} />
      <Doodle shape={sk.sparkle(194, 72, 38, 0.3)} fill={p.accent} />
      <Doodle shape={sk.sparkle(196, 194, 24, 0.32)} />
      {/* a couple of twinkle dashes off the big one */}
      <Line shape={[sk.curve([[44, 62], [58, 74]]), sk.curve([[38, 92], [56, 94]])]} weight={p.weight * 0.8} />
    </Sticker>
  );
}
