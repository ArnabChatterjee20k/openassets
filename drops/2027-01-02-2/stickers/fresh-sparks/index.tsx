import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Fresh Sparks',
  description: 'A fan of fat glaze drops bursting upward. Stand it on top of anything that just got made.',
  tags: ['burst', 'new', 'celebrate', 'highlight', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F2A541', accent: '#C8553D', ink: '#5A2F12' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  glaze: { fill: '#8FB39A', accent: '#F1E4D3', ink: '#1F3326' },
  lilac: { fill: '#F49CBB', accent: '#5E4AE3', ink: '#231942' },
};

// Five fat drops on a fan, long ones alternating with short ones.
const RAYS = Array.from({ length: 5 }, (_, i) => {
  const deg = -162 + i * 36;
  const a = (deg * Math.PI) / 180;
  const long = i % 2 === 0;
  const mid = long ? 98 : 84;
  return { x: 128 + Math.cos(a) * mid * 0.84, y: 178 + Math.sin(a) * mid, len: long ? 40 : 28, wide: long ? 19 : 17, deg, long };
});

export default function FreshSparks(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Burst of sparks">
      {RAYS.map((r, i) => (
        <Doodle key={i} shape={sk.ellipse(r.x, r.y, r.len, r.wide, r.deg)} fill={r.long ? p.fill : p.accent} />
      ))}
      <Doodle shape={sk.sparkle(128, 182, 44, 0.36)} fill={p.accent} />
    </Sticker>
  );
}
