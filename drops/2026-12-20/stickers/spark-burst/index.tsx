import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Spark Burst',
  description: 'A bubblegum starburst with a mint sparkle at its heart and two little twinkles, for "New", "0% fees" or launch-day callouts.',
  tags: ['burst', 'sparkle', 'new', 'badge', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF9CC8', accent: '#4FD1C5', ink: '#8C2D5E' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#FF7EB6', ink: '#3A1F4A' },
  'die-cut': { border: true },
  lilac: { fill: '#B9B0FF', accent: '#FF7EB6', ink: '#3E2F9A' },
  citrus: { fill: '#FFC46B', accent: '#FF3D7F', ink: '#8A4A00' },
};

export default function SparkBurst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Spark burst">
      <Doodle shape={sk.burst(124, 134, 92, 70, 14)} />
      <Doodle shape={sk.sparkle(124, 134, 46, 0.3)} fill={p.accent} />
      <Doodle shape={sk.sparkle(214, 50, 18)} fill={p.accent} hatch={false} weight={p.weight * 0.7} />
      <Doodle shape={sk.sparkle(42, 222, 13)} fill={p.fill} hatch={false} weight={p.weight * 0.7} />
      <Line shape={sk.arc(124, 134, 108, 196, 236)} weight={p.weight * 0.7} />
    </Sticker>
  );
}
