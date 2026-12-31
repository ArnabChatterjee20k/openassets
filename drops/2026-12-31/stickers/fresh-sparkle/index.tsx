import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Fresh Snowflake',
  description: 'A fat six-armed snowflake with two sparkles, to mark whatever is new or just groomed.',
  tags: ['snowflake', 'sparkle', 'new', 'winter', 'doodle'],
};

export const schema = stickerSchema({ fill: '#CFE4EE', accent: '#E4572E', ink: '#2F6F8F' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#17242E' },
  'die-cut': { border: true },
  sunrise: { fill: '#FFD9C2', ink: '#B93E1B', accent: '#F2A541' },
  spruce: { fill: '#CFE3D2', ink: '#2C6B55', accent: '#E8B93E' },
};

const C: Pt = [116, 136];
const at = (deg: number, r: number, side = 0): Pt => {
  const a = (deg * Math.PI) / 180;
  return [C[0] + Math.cos(a) * r - Math.sin(a) * side, C[1] + Math.sin(a) * r + Math.cos(a) * side];
};

export default function FreshSparkle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const arms = [-90, -30, 30, 90, 150, 210];
  return (
    <Sticker p={p} label="Snowflake">
      <Line shape={[0, 1, 2].map((i) => sk.poly([at(arms[i], 86), at(arms[i + 3], 86)], { closed: false }))} weight={p.weight * 1.9} />
      <Line shape={arms.map((a) => sk.poly([at(a, 80, -25), at(a, 53), at(a, 80, 25)], { closed: false }))} weight={p.weight * 1.6} />
      <Doodle shape={sk.poly(arms.map((a) => at(a + 30, 27)))} />
      <Doodle shape={sk.sparkle(204, 56, 30)} fill={p.accent} hatch={false} />
      <Doodle shape={sk.sparkle(218, 204, 17)} fill={p.accent} hatch={false} />
    </Sticker>
  );
}
