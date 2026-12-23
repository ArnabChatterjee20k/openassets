import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Gloss Sparkles',
  description: 'One fat silver sparkle and two small ones, for anything freshly rendered, finished or new.',
  tags: ['sparkle', 'shine', 'new', 'chrome', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D3DCF2', accent: '#FF3DB4', ink: '#2B3A8C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#8FA2DB' },
  'die-cut': { border: true },
  aqua: { fill: '#5A74FF', accent: '#C8FF4D', ink: '#1B2A7A' },
  citrus: { fill: '#FFC53D', accent: '#FF7A00', ink: '#7A3A00' },
};

export default function GlossSparkles(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(112, 134, 92, 0.42)} />
      <Doodle shape={sk.curve([[98, 88], [106, 92], [98, 116], [78, 128], [74, 122], [92, 110]], true)} fill={tint(p.fill, 0.75)} outline={false} hatch={false} />
      <Doodle shape={sk.sparkle(196, 66, 38, 0.42)} fill={p.accent} ink={tint(p.accent, -0.45)} />
      <Doodle shape={sk.sparkle(202, 196, 25, 0.42)} fill={p.accent} ink={tint(p.accent, -0.45)} />
      <Line shape={[sk.curve([[44, 52], [56, 66]]), sk.curve([[76, 34], [80, 50]])]} weight={p.weight * 1.1} />
    </Sticker>
  );
}
