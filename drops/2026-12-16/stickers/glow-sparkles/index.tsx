import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Glow Sparkles',
  description: 'Three crayon sparkles, one big photophore-mint and two small coral, for "AI-made" moments, new features and launch posts.',
  tags: ['sparkle', 'ai', 'new', 'magic', 'doodle'],
};

export const schema = stickerSchema({ fill: '#7CF7D8', accent: '#FF9A7E', ink: '#0E5C7A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#2EF2C4', ink: '#123845' },
  'die-cut': { border: true },
  gold: { fill: '#F2D48A', accent: '#C9A45C', ink: '#5A4520' },
  lilac: { fill: '#C9BEFF', accent: '#F49CBB', ink: '#3A2A7A' },
};

export default function GlowSparkles(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(110, 136, 86, 0.28)} />
      <Doodle shape={sk.sparkle(194, 70, 36, 0.3)} fill={p.accent} />
      <Doodle shape={sk.sparkle(196, 190, 24, 0.32)} fill={p.accent} />
      {/* a tiny shine tick on the big sparkle */}
      <Line shape={sk.arc(110, 136, 30, 200, 250)} ink={tint(p.fill, 0.75)} weight={p.weight * 0.8} />
      <Doodle shape={sk.circle(46, 62, 7)} fill={p.ink} outline={false} hatch={false} />
    </Sticker>
  );
}
