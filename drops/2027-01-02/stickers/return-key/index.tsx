import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Return Key',
  description: 'A chunky keyboard key with a bent arrow and one yellow block: press it and the answer starts.',
  tags: ['notes', 'doodle', 'keyboard', 'return', 'enter'],
};

export const schema = stickerSchema({ fill: '#D6E6FF', accent: '#FFDD00', ink: '#0F3B8C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', wobble: 0.6 },
  'die-cut': { border: true },
  moss: { fill: '#DDF0B4', accent: '#FF9F43', ink: '#22452F' },
  cola: { fill: '#FFD9CC', accent: '#F7B32B', ink: '#8E1730' },
};

export default function ReturnKey(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Return key">
      {/* body of the key, then its dished top */}
      <Doodle shape={sk.rect(30, 46, 196, 176, 30)} fill={tint(p.ink, 0.5)} />
      <Doodle shape={sk.rect(50, 36, 156, 138, 24)} hatch={false} />
      <Line weight={p.weight * 2.1} shape={sk.poly([[164, 88], [164, 120], [92, 120]], { closed: false })} />
      <Line weight={p.weight * 2.1} shape={sk.poly([[114, 94], [86, 120], [114, 146]], { closed: false })} />
      <Doodle shape={sk.rect(151, 54, 26, 25, 3)} fill={p.accent} />
    </Sticker>
  );
}
