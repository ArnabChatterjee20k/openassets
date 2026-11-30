import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Broom',
  description: 'A chunky tilted broom sweeping up a little cloud of dust, for "Tidy now" buttons, cleanup tips and inbox-zero posts.',
  tags: ['broom', 'tidy', 'clean', 'sweep', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFC93C', accent: '#FF6F91', ink: '#6B3A1E' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  teal: { fill: '#5FD6CB', accent: '#FFC93C', ink: '#0B5A53' },
  candy: { fill: '#FFB3CB', accent: '#8A7BFF', ink: '#6A2448' },
};

// Rotate a point around (cx, cy) by `deg`.
const rot = ([x, y]: Pt, deg: number, cx = 128, cy = 128): Pt => {
  const a = (deg * Math.PI) / 180;
  return [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)];
};
const R = (pts: Pt[]) => pts.map((q) => rot(q, 28, 128, 130));

export default function Broom(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Broom">
      {/* dust puffs behind the bristles */}
      <Doodle shape={sk.cloud(64, 212, 54, 30, 5)} fill="#E9DCCB" />
      <Doodle shape={sk.cloud(104, 222, 40, 24, 4)} fill="#E9DCCB" />
      {/* handle */}
      <Doodle shape={sk.poly(R([[120, 26], [136, 26], [136, 128], [120, 128]]))} fill="#C98B5A" />
      {/* bristle head: a flared trapezoid */}
      <Doodle shape={sk.poly(R([[100, 128], [156, 128], [180, 214], [76, 214]]))} />
      {/* binding band */}
      <Doodle shape={sk.poly(R([[96, 124], [160, 124], [164, 146], [92, 146]]))} fill={p.accent} />
      {/* bristle strokes */}
      <Line
        shape={[
          sk.poly(R([[110, 154], [100, 206]]), { closed: false }),
          sk.poly(R([[128, 154], [128, 206]]), { closed: false }),
          sk.poly(R([[146, 154], [156, 206]]), { closed: false }),
        ]}
        weight={p.weight * 0.6}
      />
      <Doodle shape={sk.sparkle(206, 70, 18)} fill={p.accent} hatch={false} />
    </Sticker>
  );
}
