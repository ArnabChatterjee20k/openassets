import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sparkles',
  description: 'A cluster of three crayon sparkles for the moment the session connects: tuck it beside a headline or a screenshot.',
  tags: ['sparkle', 'shine', 'new', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F7B32B', accent: '#FFE8E0', ink: '#7A3A12' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#E3A43A', ink: '#5A1420' },
  'die-cut': { border: true },
  cola: { fill: '#E3173E', accent: '#F5C6AA', ink: '#5A1420' },
  blueprint: { fill: '#7FB2FF', accent: '#EAF2FF', ink: '#0F3B8C' },
};

export default function Sparkles(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(112, 140, 82, 0.26)} />
      <Doodle shape={sk.sparkle(194, 68, 38, 0.3)} fill={p.accent} />
      <Doodle shape={sk.sparkle(196, 196, 26, 0.3)} />
      {/* tiny motion ticks */}
      <Line shape={sk.poly([[46, 54], [60, 70]], { closed: false })} weight={p.weight * 0.8} />
      <Line shape={sk.poly([[36, 92], [56, 96]], { closed: false })} weight={p.weight * 0.8} />
    </Sticker>
  );
}
