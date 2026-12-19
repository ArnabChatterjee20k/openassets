import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Spark Trio',
  description: 'Three crayon embers with little flick lines, to scatter around headlines, "new" badges and launch posts.',
  tags: ['sparkle', 'ember', 'new', 'highlight', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFB000', accent: '#FF4D00', ink: '#6B2A0A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  pink: { fill: '#FF8FB0', accent: '#FF2E63', ink: '#6E1230' },
  gold: { fill: '#E8D9B5', accent: '#C9A45C', ink: '#2B2418' },
};

export default function SparkTrio(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparks">
      <Doodle shape={sk.sparkle(110, 140, 80)} />
      <Doodle shape={sk.sparkle(194, 66, 36)} fill={p.accent} />
      <Doodle shape={sk.sparkle(198, 190, 24)} fill={p.accent} />
      {/* flick lines off the big spark */}
      <Line shape={[sk.curve([[36, 54], [54, 72]]), sk.curve([[58, 34], [68, 56]]), sk.curve([[24, 84], [46, 92]])]} weight={p.weight * 0.9} />
    </Sticker>
  );
}
