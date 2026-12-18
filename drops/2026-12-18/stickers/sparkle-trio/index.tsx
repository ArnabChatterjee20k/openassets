import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sparkle Trio',
  description: 'Three crayon sparkles with a little flick, for the "magic happened" moment next to a finished task.',
  tags: ['sparkle', 'magic', 'ai', 'doodle', 'mark'],
};

export const schema = stickerSchema({ fill: '#B9A8F5', accent: '#F49CBB', ink: '#3B2A8C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  mint: { fill: '#8FE3D9', accent: '#B9A8F5', ink: '#17685F' },
  sorbet: { fill: '#FFB3A0', accent: '#FFD36E', ink: '#7A2340' },
};

export default function SparkleTrio(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(110, 140, 82)} />
      <Doodle shape={sk.sparkle(196, 66, 36)} fill={p.accent} />
      <Doodle shape={sk.sparkle(200, 190, 24)} fill={p.accent} />
      {/* small flick marks around the big one */}
      <Line shape={sk.curve([[40, 48], [52, 62]])} weight={p.weight * 0.8} />
      <Line shape={sk.curve([[62, 34], [68, 52]])} weight={p.weight * 0.8} />
    </Sticker>
  );
}
