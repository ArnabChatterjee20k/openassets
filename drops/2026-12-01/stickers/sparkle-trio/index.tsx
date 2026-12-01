import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sparkle Trio',
  description: 'Three crayon sparkles for "model ready!" moments, new-feature badges and celebratory posts.',
  tags: ['sparkle', 'shine', 'new', 'celebrate', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F2B90F', accent: '#D9381E', ink: '#7A5300' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  cobalt: { fill: '#8FB3EA', accent: '#1D4E9E', ink: '#163C78' },
  riso: { fill: '#FF8CC8', accent: '#0078BF', ink: '#7A1F52' },
};

export default function SparkleTrio(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(110, 138, 84, 0.3)} />
      <Doodle shape={sk.sparkle(194, 70, 36, 0.3)} fill={p.accent} />
      <Doodle shape={sk.sparkle(196, 196, 24, 0.32)} />
    </Sticker>
  );
}
