import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt, type Shape } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Lane Rope Underline',
  description: 'A string of fat lane floats riding a wave, to run under a headline or between two sections.',
  tags: ['underline', 'divider', 'lane', 'pool', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFF6EA', accent: '#FF7A59', ink: '#0B4354' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil', fill: '#B9D8D6' },
  'die-cut': { border: true },
  lagoon: { fill: '#D6FFF5', accent: '#17C7A8' },
  'deep-end': { fill: '#FFE08A', accent: '#1B7FC6', ink: '#0A2B4A' },
};

const FLOATS = [48, 88, 128, 168, 208];
const ride = (x: number) => 122 + Math.sin(((x - 8) / 240) * Math.PI * 2) * 15;

/** A rounded float, turned to follow the rope. */
function float(x: number): Shape {
  const y = ride(x);
  const a = Math.atan((ride(x + 8) - ride(x - 8)) / 16);
  const { pts, closed } = sk.rect(-14, -28, 28, 56, 11);
  return { closed, pts: pts.map(([u, v]): Pt => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]) };
}

export default function LaneRope(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const rope = Array.from({ length: 24 }, (_, i): Pt => [14 + i * 9.9, ride(14 + i * 9.9)]);
  return (
    <Sticker p={p} label="Lane rope">
      <Line shape={sk.curve(rope)} weight={p.weight * 1.1} />
      {FLOATS.map((x, i) => (
        <Doodle key={x} shape={float(x)} fill={i % 2 ? p.fill : p.accent} />
      ))}
    </Sticker>
  );
}
