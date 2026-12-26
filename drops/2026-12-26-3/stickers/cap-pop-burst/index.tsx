import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Cap Pop Burst',
  description: 'A jagged pop burst with fizz bubbles flying off it. Put it behind a price, a "new" label or a finding count.',
  tags: ['burst', 'pop', 'new', 'highlight', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F7B32B', accent: '#E3173E', ink: '#6B1420' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  cherry: { fill: '#E3173E', accent: '#F5C6AA', ink: '#3F1019' },
  mint: { fill: '#A8E6CF', accent: '#1F8A80', ink: '#12383A' },
};

export default function CapPopBurst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Pop burst with bubbles">
      <Doodle shape={sk.burst(122, 134, 94, 60, 11)} />
      <Doodle shape={sk.burst(122, 134, 50, 32, 9)} fill={tint(p.fill, 0.65)} />
      <Doodle shape={sk.circle(204, 56, 19)} fill={p.accent} />
      <Doodle shape={sk.circle(222, 104, 9)} fill={p.accent} hatch={false} />
      <Doodle shape={sk.circle(164, 34, 10)} fill={p.accent} hatch={false} />
      <Line shape={sk.arc(204, 56, 10, 190, 270)} ink={tint(p.accent, 0.8)} weight={p.weight * 0.7} />
    </Sticker>
  );
}
