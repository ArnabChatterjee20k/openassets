import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Water Bottle',
  description: 'A tall crayon sports bottle, half full, with a drop beside it, for hydration reminders and habit trackers.',
  tags: ['water', 'hydration', 'bottle', 'habit', 'doodle'],
};

export const schema = stickerSchema({ fill: '#DCE7EE', accent: '#2F6F8F', ink: '#1F3E50' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  ember: { fill: '#F9E2D6', accent: '#E4572E', ink: '#6B2715' },
  matcha: { fill: '#E8EEDC', accent: '#6A8D3A', ink: '#2E3F1C' },
};

export default function WaterBottle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Water bottle">
      {/* body, water, cap */}
      <Doodle shape={sk.rect(82, 70, 92, 160, 30)} />
      <Doodle shape={sk.rect(86, 140, 84, 86, 26)} fill={p.accent} />
      <Doodle shape={sk.rect(96, 36, 64, 38, 10)} fill={p.ink} hatch={false} />
      <Line shape={sk.arc(158, 55, 17, -75, 75)} weight={p.weight * 0.9} />
      {/* level marks */}
      <Line shape={sk.poly([[150, 100], [166, 100]], { closed: false })} weight={p.weight * 0.6} />
      <Line shape={sk.poly([[150, 120], [166, 120]], { closed: false })} weight={p.weight * 0.6} />
      {/* shine + a drop */}
      <Doodle shape={sk.rect(96, 160, 10, 44, 5)} fill="#FFFFFF" outline={false} hatch={false} />
      <Doodle shape={sk.drop(212, 186, 20)} fill={p.accent} />
    </Sticker>
  );
}
