import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Deal Burst',
  description: 'A crayon starburst with a flame in its heart, to slap next to deals, free-delivery offers and new menu items.',
  tags: ['burst', 'deal', 'promo', 'badge', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFB000', accent: '#FF4D00', ink: '#6B2A08' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  chili: { fill: '#FF2E63', accent: '#FFEDE0', ink: '#5C0A22' },
  citrus: { fill: '#B8E04A', accent: '#FF7A00', ink: '#2E4A10' },
};

// Flame: a teardrop with a flicked-over tip.
const FLAME: [number, number][] = [[128, 82], [144, 104], [162, 128], [164, 152], [152, 170], [128, 178], [104, 170], [92, 150], [96, 126], [110, 114], [116, 128], [124, 110]];

export default function DealBurst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Deal burst">
      <Doodle shape={sk.burst(128, 128, 100, 76, 14)} />
      <Doodle shape={sk.curve(FLAME, true)} fill={p.accent} />
      <Doodle shape={sk.drop(128, 156, 16)} fill="#FFEDE0" outline={false} hatch={false} />
    </Sticker>
  );
}
