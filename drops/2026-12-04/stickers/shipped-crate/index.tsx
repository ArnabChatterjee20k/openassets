import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Shipped Crate',
  description: 'A wooden-slat tangerine crate with a green "done" check stamped on it: a ticket that made it off the line.',
  tags: ['crate', 'shipped', 'done', 'package', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF9A3D', accent: '#2BB24C', ink: '#6B2E00' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  kraft: { fill: '#D9A86C', accent: '#FF3D7F', ink: '#4A2C12' },
  lemon: { fill: '#FFD23F', accent: '#FF7A00', ink: '#6B4A00' },
};

export default function ShippedCrate(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Shipped crate">
      {/* a 3/4 box: front, side and lid */}
      <Doodle shape={sk.poly([[34, 104], [164, 104], [164, 222], [34, 222]])} />
      <Doodle shape={sk.poly([[164, 104], [216, 76], [216, 190], [164, 222]])} fill={tint(p.fill, -0.18)} />
      <Doodle shape={sk.poly([[34, 104], [86, 76], [216, 76], [164, 104]])} fill={tint(p.fill, 0.3)} hatch={false} />
      {/* slats on the front */}
      <Line shape={[sk.curve([[36, 144], [162, 144]]), sk.curve([[36, 184], [162, 184]])]} weight={p.weight * 0.7} />
      <Line shape={[sk.curve([[166, 142], [214, 116]]), sk.curve([[166, 182], [214, 156]])]} weight={p.weight * 0.6} />
      {/* the stamp: a green disc with a check, on the front face */}
      <Doodle shape={sk.circle(99, 163, 40)} fill={p.accent} hatch={false} />
      <Line shape={sk.poly([[78, 164], [94, 182], [122, 142]], { closed: false })} ink="#FFF8E1" weight={p.weight * 1.6} />
    </Sticker>
  );
}
