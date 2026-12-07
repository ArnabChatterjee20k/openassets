import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Spark Burst',
  description: 'A chunky chrome-yellow burst with a vermilion core and a little sparkle, for "New", "Open weights" and "0.92 match" callouts.',
  tags: ['burst', 'new', 'highlight', 'sparkle', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F2B90F', accent: '#D9381E', ink: '#6B4A00' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  cobalt: { fill: '#5C86D6', accent: '#F2B90F', ink: '#0E2650' },
  vermilion: { fill: '#E86A4F', accent: '#F2EBDD', ink: '#5E1409' },
};

export default function SparkBurst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Spark burst">
      <Doodle shape={sk.burst(118, 142, 90, 66, 14)} />
      <Doodle shape={sk.circle(118, 142, 38)} fill={p.accent} />
      <Doodle shape={sk.sparkle(216, 46, 28)} fill={p.fill} />
      {/* action ticks fanning off the top right */}
      <Line shape={[sk.curve([[188, 92], [210, 82]]), sk.curve([[200, 122], [226, 120]]), sk.curve([[170, 70], [180, 50]])]} weight={p.weight * 0.85} />
    </Sticker>
  );
}
