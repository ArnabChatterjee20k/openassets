import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Traffic Cone',
  description: 'A slightly squashed street cone, for works notices and "we are digging here" posts.',
  tags: ['traffic cone', 'roadworks', 'street', 'construction', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF6A21', accent: '#FFF1E2', ink: '#7A2208' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#E0713C', ink: '#4A2A1E' },
  'die-cut': { border: true },
  amber: { fill: '#FFC04A', accent: '#3A1A10', ink: '#6A3E04' },
  pink: { fill: '#FF6F91', accent: '#FFF6E9', ink: '#7A1636' },
};

export default function TrafficCone(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  // Sides of the cone at height y.
  const l = (y: number) => 110 - ((y - 36) / 164) * 48;
  const r = (y: number) => 146 + ((y - 36) / 164) * 50;
  const band = (a: number, b: number) => sk.poly([[l(a), a], [128, a + 8], [r(a), a], [r(b), b], [128, b + 10], [l(b), b]]);
  return (
    <Sticker p={p} label="Traffic cone">
      <Doodle shape={sk.poly([[30, 194], [226, 189], [229, 218], [33, 224]])} />
      <Doodle shape={sk.poly([[110, 36], [146, 34], [196, 199], [62, 202]])} />
      <Doodle shape={band(80, 112)} fill={p.accent} />
      <Doodle shape={band(142, 170)} fill={p.accent} />
    </Sticker>
  );
}
