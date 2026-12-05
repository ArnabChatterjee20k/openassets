import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Acid Sparkles',
  description: 'Three crayon sparkles in acid green and cyan, for "new" badges, the unlock moment and launch posts.',
  tags: ['sparkle', 'shine', 'new', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D4FF4A', accent: '#7FF6FF', ink: '#2A3600' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  magenta: { fill: '#FF8CF2', accent: '#FFE45C', ink: '#4A0042' },
  gold: { fill: '#FFD27A', accent: '#FFFFFF', ink: '#5A3A00' },
};

export default function AcidSparkles(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(108, 134, 78, 0.28)} />
      <Doodle shape={sk.sparkle(190, 66, 34, 0.3)} fill={p.accent} />
      <Doodle shape={sk.sparkle(196, 190, 24, 0.3)} fill={p.accent} />
      <Doodle shape={sk.circle(52, 56, 8)} fill={p.accent} hatch={false} />
    </Sticker>
  );
}
