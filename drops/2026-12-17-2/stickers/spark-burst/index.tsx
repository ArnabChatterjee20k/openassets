import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Spark Burst',
  description: 'A lamp-gold starburst with two little sparkles and pop lines, for "new", "save 83%" or launch-day callouts.',
  tags: ['burst', 'sparkle', 'callout', 'new', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFD27F', accent: '#FF8E5E', ink: '#8A4B2A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  rose: { fill: '#F4A3BE', accent: '#FFD27F', ink: '#7A1F45' },
  dusk: { fill: '#FF8E5E', accent: '#FFE9D6', ink: '#5A2338' },
};

export default function SparkBurst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Spark burst">
      <Doodle shape={sk.burst(116, 136, 88, 64, 14)} />
      <Doodle shape={sk.circle(116, 136, 30)} fill={p.accent} hatch={false} />
      <Doodle shape={sk.sparkle(204, 58, 28)} fill={p.accent} />
      <Doodle shape={sk.sparkle(214, 206, 16)} fill={p.fill} />
      {/* pop lines off the top-left */}
      <Line shape={[sk.curve([[34, 52], [52, 70]]), sk.curve([[64, 30], [72, 52]]), sk.curve([[22, 86], [44, 92]])]} weight={p.weight * 0.9} />
    </Sticker>
  );
}
