import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';
import { color } from '@/lib/params';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Flash Burst',
  description: 'A camera flash going off: a spiky burst with a bright middle and sparks, for prices and new-in labels.',
  tags: ['flash', 'burst', 'price', 'highlight', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFE27A', accent: '#FF9CC8', ink: '#5A2A63' }).extend({
  core: color('Centre').default('#FFFBEF'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#E0BE4D', ink: '#4A3A55' },
  'die-cut': { border: true },
  bubblegum: { fill: '#FF9CC8', accent: '#8A7BFF', core: '#FFF3F9' },
  mint: { fill: '#8FE3DA', accent: '#FF6FAE', core: '#F3FFFD', ink: '#1F4F58', border: true },
};

/** Long and short rays in turn: a flash going off, not a round sun. */
const rays = (long: number, short: number, dip: number) =>
  Array.from({ length: 16 }, (_, i): [number, number] => {
    const a = -Math.PI / 2 + (i / 16) * Math.PI * 2;
    const r = i % 2 ? dip : i % 4 ? short : long;
    return [128 + Math.cos(a) * r, 128 + Math.sin(a) * r];
  });

export default function FlashBurst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Flash burst">
      <Doodle shape={sk.poly(rays(100, 78, 50))} />
      <Doodle shape={sk.sparkle(128, 128, 44, 0.42)} fill={p.core} hatch={false} weight={p.weight * 0.8} />
      {/* Loose sparks between the long rays */}
      <Doodle shape={sk.sparkle(206, 50, 20)} fill={p.accent} weight={p.weight * 0.8} />
      <Doodle shape={sk.sparkle(48, 204, 17)} fill={p.accent} weight={p.weight * 0.8} />    </Sticker>
  );
}
