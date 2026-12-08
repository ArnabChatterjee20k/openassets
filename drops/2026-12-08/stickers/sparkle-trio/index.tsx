import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sparkle Trio',
  description: 'Three crayon sparkles with little motion ticks, for "new" badges, launch posts and the moment a link turns safe.',
  tags: ['sparkle', 'shine', 'new', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFDD00', accent: '#9CC4FF', ink: '#173C86' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  cherry: { fill: '#FF6B6B', accent: '#FFD2A8', ink: '#6E1220' },
  moss: { fill: '#B5E550', accent: '#FF9F43', ink: '#24452C' },
};

export default function SparkleTrio(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(112, 136, 78)} />
      <Doodle shape={sk.sparkle(196, 70, 36)} fill={p.accent} />
      <Doodle shape={sk.sparkle(194, 192, 24)} fill={p.accent} />
      {/* tiny motion ticks around the big star */}
      <Line shape={[sk.curve([[40, 60], [54, 74]]), sk.curve([[30, 96], [48, 100]]), sk.curve([[60, 34], [66, 52]])]} weight={p.weight * 0.85} />
    </Sticker>
  );
}
