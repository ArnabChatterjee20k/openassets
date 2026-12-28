import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Fountain Pen',
  description: 'A fat fountain pen finishing its line with a flourish, for "write your first issue" prompts and author notes.',
  tags: ['pen', 'writing', 'fountain pen', 'author', 'draft', 'doodle'],
};

export const schema = stickerSchema({ fill: '#8DB152', accent: '#E9C24F', ink: '#2C421F' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  scarlet: { fill: '#F0785A', accent: '#FFE1B0', ink: '#6B1E12' },
  frost: { fill: '#8FB8CC', accent: '#F2B8A0', ink: '#17384C' },
};

/** Pen-local point (y runs down the barrel to the nib) in sticker space: the pen leans right. */
const LEAN = (36 * Math.PI) / 180;
const at = (x: number, y: number): Pt => [138 + x * Math.cos(LEAN) - y * Math.sin(LEAN), 116 + x * Math.sin(LEAN) + y * Math.cos(LEAN)];

export default function FountainPen(p: z.infer<typeof schema>) {
  return (
    <Sticker p={p} label="Fountain pen drawing a line">
      <Doodle shape={sk.poly([at(-25, -74), at(25, -74), at(27, 22), at(-27, 22)])} />
      <Doodle shape={sk.curve([at(-24, -74), at(-22, -94), at(0, -104), at(22, -94), at(24, -74)], true)} fill={p.accent} />
      <Doodle shape={sk.poly([at(-28, 4), at(28, 4), at(28, 24), at(-28, 24)])} fill={p.accent} />
      <Doodle shape={sk.poly([at(-20, 24), at(20, 24), at(23, 50), at(0, 96), at(-23, 50)])} fill="#FBF6E6" hatch={false} />
      <Line shape={sk.curve([at(0, 90), at(0, 60)])} weight={p.weight * 0.8} />
      <Doodle shape={sk.circle(...at(0, 52), 5)} fill={p.ink} outline={false} hatch={false} />
      <Line shape={sk.curve([at(13, -60), at(14, -36), at(14, -12)])} ink="#FBF6E6" weight={p.weight * 1.2} />
      <Line shape={sk.curve([[30, 212], [52, 224], [80, 200], [104, 222], [130, 202], [156, 222], [182, 204], [206, 218], [230, 206]])} weight={p.weight * 1.2} />
    </Sticker>
  );
}
