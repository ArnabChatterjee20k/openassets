import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Spark Burst',
  description: 'A jagged acid starburst with two sparkles, for "NEW", "1.0" and launch-day shout-outs.',
  tags: ['burst', 'sparkle', 'new', 'launch', 'doodle'],
};

export const schema = stickerSchema({ fill: '#C6FF00', accent: '#FF00E5', ink: '#243000' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  magenta: { fill: '#FF00E5', accent: '#00F0FF', ink: '#3D0036' },
  lava: { fill: '#FFB000', accent: '#FF4D00', ink: '#3A0F00' },
};

export default function SparkBurst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Spark burst">
      <Doodle shape={sk.burst(116, 136, 88, 64, 14)} />
      <Doodle shape={sk.circle(116, 136, 30)} fill={p.accent} hatch={false} />
      <Doodle shape={sk.sparkle(206, 58, 30)} fill={p.accent} />
      <Doodle shape={sk.sparkle(216, 206, 18)} fill={p.fill} />
    </Sticker>
  );
}
