import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sparkle Pop',
  description: 'One big yellow sparkle with two small pink ones and burst ticks, for "new" badges, launches and birthday moments.',
  tags: ['sparkle', 'new', 'celebration', 'doodle', 'burst'],
};

export const schema = stickerSchema({ fill: '#FFE800', accent: '#FF48B0', ink: '#1F2A6B' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  blue: { fill: '#8FD0F5', accent: '#FFE800' },
  bauhaus: { fill: '#F2B90F', accent: '#D9381E', ink: '#111111' },
};

export default function SparklePop(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(116, 140, 84, 0.28)} />
      <Doodle shape={sk.sparkle(196, 66, 34, 0.3)} fill={p.accent} />
      <Doodle shape={sk.sparkle(206, 190, 22, 0.32)} fill={p.accent} />
      {/* Burst ticks around the big sparkle */}
      <Line shape={sk.poly([[42, 62], [58, 78]], { closed: false })} />
      <Line shape={sk.poly([[30, 112], [50, 116]], { closed: false })} />
      <Line shape={sk.poly([[118, 30], [116, 46]], { closed: false })} />
    </Sticker>
  );
}
