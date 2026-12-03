import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Hash Mark',
  description: 'A chunky crayon # (markdown’s heading mark) with a little sparkle, the Hashmark brand doodle for headers and posts.',
  tags: ['hash', 'markdown', 'heading', 'brand', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E2C27C', accent: '#F3EDE2', ink: '#5A431A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#C9A45C', ink: '#3E2F14' },
  'die-cut': { border: true },
  noir: { fill: '#3A3833', accent: '#C9A45C', ink: '#151412' },
  champagne: { fill: '#F1E6C8', accent: '#C9A45C', ink: '#7A6334' },
};

export default function HashMark(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Hash mark">
      {/* Two slanted uprights first, then the crossbars over them. */}
      <Doodle shape={sk.poly([[98, 34], [136, 34], [114, 222], [76, 222]])} />
      <Doodle shape={sk.poly([[156, 34], [194, 34], [172, 222], [134, 222]])} />
      <Doodle shape={sk.poly([[46, 76], [222, 76], [218, 112], [42, 112]])} />
      <Doodle shape={sk.poly([[36, 146], [212, 146], [208, 182], [32, 182]])} />
      {/* Shine streaks and a sparkle. */}
      <Line shape={sk.poly([[56, 87], [96, 86]], { closed: false, sharp: false })} ink={p.accent} weight={p.weight * 0.8} />
      <Doodle shape={sk.sparkle(206, 46, 19)} fill={p.accent} />
    </Sticker>
  );
}
