import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt, type Shape } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Cherry Locks',
  description: 'A pair of cherries on one stem, each with a keyhole. A sweet way to say "private" on a settings page or a post.',
  tags: ['cherry', 'lock', 'keyhole', 'private', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E3173E', accent: '#7FB069', ink: '#5A0F1C' }).extend({});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#D9465F', accent: '#8BAA78' },
  'die-cut': { border: true },
  amarena: { fill: '#8E2A5C', accent: '#C9A45C', ink: '#2F0A1E' },
  peach: { fill: '#FF9E7A', accent: '#4F8F6B', ink: '#7A2E22' },
};

/** One closed keyhole outline: round head, flared foot. */
const keyhole = (x: number, y: number, s: number): Shape => {
  const head = Array.from({ length: 9 }, (_, i): Pt => {
    const a = ((125 + i * 36.25) * Math.PI) / 180;
    return [x + Math.cos(a) * 13 * s, y - 9 * s + Math.sin(a) * 13 * s];
  });
  return sk.poly([...head, [x + 14 * s, y + 25 * s], [x - 14 * s, y + 25 * s]]);
};

export default function CherryLocks(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const cream = '#FFE8E0';
  const shine = tint(p.fill, 0.7);
  return (
    <Sticker p={p} label="Two cherries with keyholes">
      <Line shape={sk.curve([[76, 132], [90, 84], [116, 54], [146, 36], [156, 32]])} weight={p.weight * 1.4} />
      <Line shape={sk.curve([[178, 148], [178, 98], [166, 62], [146, 36], [140, 30]])} weight={p.weight * 1.4} />
      <Doodle shape={sk.curve([[146, 37], [168, 24], [202, 24], [228, 44], [206, 60], [172, 58]], true)} fill={p.accent} />
      <Line shape={sk.curve([[160, 40], [184, 40], [208, 43]])} weight={p.weight * 0.6} />
      <Doodle shape={sk.circle(80, 168, 54)} />
      <Doodle shape={keyhole(84, 164, 1.05)} fill={cream} hatch={false} weight={p.weight * 0.7} />
      <Line shape={sk.arc(80, 168, 39, 185, 235)} ink={shine} />
      <Doodle shape={sk.circle(179, 180, 49)} />
      <Doodle shape={keyhole(183, 176, 0.95)} fill={cream} hatch={false} weight={p.weight * 0.7} />
      <Line shape={sk.arc(179, 180, 35, 185, 235)} ink={shine} />
    </Sticker>
  );
}
