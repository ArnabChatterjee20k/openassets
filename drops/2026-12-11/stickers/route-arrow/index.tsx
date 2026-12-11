import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Route Arrow',
  description: 'A hand-drawn arrow that swoops through one loop and ends at a station dot, for pointing at a chat prompt, a video or a "Try it" button.',
  tags: ['arrow', 'annotation', 'pointer', 'route', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF3D7F', accent: '#FFF8E1', ink: '#E86A00', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#1C2B1A' },
  lime: { ink: '#1F8A3A', fill: '#FF7A00' },
  ink: { ink: '#1C2B1A', fill: '#FF7A00' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function RouteArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Route arrow">
      {/* station dot the route starts from */}
      <Doodle shape={sk.circle(42, 190, 15)} fill={p.fill} />
      <Doodle shape={sk.circle(42, 190, 5.5)} fill={p.accent} outline={false} hatch={false} />
      <Line
        shape={sk.arrow(
          [[58, 180], [92, 160], [124, 142], [150, 112], [148, 80], [124, 70], [108, 90], [124, 118], [162, 128], [196, 112], [222, 80]],
          28,
        )}
        weight={p.weight * 1.35}
      />
    </Sticker>
  );
}
