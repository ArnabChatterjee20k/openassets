import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Loot Burst',
  description: 'A coin popping out of a jagged burst, to stick on a price, a launch discount or a "new vault" notice.',
  tags: ['burst', 'coin', 'price', 'sale', 'game', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E2533A', accent: '#F7C65B', ink: '#4F1D12' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  brass: { fill: '#F6EBD2', accent: '#F0B24A', ink: '#4A3216' },
  'ghost-light': { fill: '#2EA58F', accent: '#FFE39A', ink: '#0F4A48' },
};

export default function LootBurst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Loot burst">
      <Doodle shape={sk.burst(128, 128, 102, 74, 13)} />
      <Doodle shape={sk.circle(128, 128, 54)} fill={p.accent} />
      <Line shape={sk.circle(128, 128, 41)} weight={p.weight * 0.6} />
      <Doodle shape={sk.star(128, 130, 33, 15)} fill={tint(p.accent, 0.6)} weight={p.weight * 0.85} />
    </Sticker>
  );
}
