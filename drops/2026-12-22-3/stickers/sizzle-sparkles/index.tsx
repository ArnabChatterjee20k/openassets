import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sizzle Sparkles',
  description: 'A cluster of three hand-drawn sparkles for "fresh", "new" and "just landed" moments around dishes and headlines.',
  tags: ['sparkle', 'shine', 'new', 'accent', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFB000', accent: '#FF2E63', ink: '#6B2A08' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  flame: { fill: '#FF4D00', accent: '#FFB000', ink: '#5A1600' },
  cream: { fill: '#FFEDE0', accent: '#FF4D00', ink: '#5A2A18' },
};

export default function SizzleSparkles(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(104, 138, 78, 0.3)} />
      <Doodle shape={sk.sparkle(190, 70, 38, 0.3)} fill={p.accent} />
      <Doodle shape={sk.sparkle(196, 186, 26, 0.32)} />
      <Doodle shape={sk.circle(50, 62, 9)} fill={p.accent} hatch={false} />
    </Sticker>
  );
}
