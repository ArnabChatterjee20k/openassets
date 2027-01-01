import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Careful Egg',
  description: 'A robot hand pinching an egg without cracking it: shorthand for a gentle grip on landing pages and posts.',
  tags: ['egg', 'gripper', 'robot', 'gentle', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFF3D6', accent: '#7CCBC4', ink: '#1F5551' }).extend({});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', accent: '#3FA7A0' },
  'die-cut': { border: true },
  chartreuse: { fill: '#F1F3E4', accent: '#D4FF3A', ink: '#3E5A12' },
  brick: { fill: '#FFE7CF', accent: '#FF8157', ink: '#7A2A14' },
};

const EGG: Pt[] = Array.from({ length: 26 }, (_, i): Pt => {
  const a = -Math.PI / 2 + (i / 26) * Math.PI * 2;
  const s = Math.sin(a);
  return [128 + Math.cos(a) * 42 * (1 + s * 0.12), 172 + s * (s < 0 ? 62 : 48)];
});
const mirror = (pts: Pt[]): Pt[] => pts.map(([x, y]): Pt => [256 - x, y]);
const UPPER: Pt[] = [[96, 76], [116, 88], [74, 142], [50, 126]];
const LOWER: Pt[] = [[48, 128], [74, 126], [92, 168], [88, 194], [70, 190]];

export default function CarefulEgg(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Robot hand holding an egg">
      <Doodle shape={sk.curve(EGG, true)} />
      <Doodle shape={sk.poly(LOWER)} fill={p.accent} />
      <Doodle shape={sk.poly(mirror(LOWER))} fill={p.accent} />
      <Doodle shape={sk.poly(UPPER)} fill={p.accent} />
      <Doodle shape={sk.poly(mirror(UPPER))} fill={p.accent} />
      <Doodle shape={sk.rect(84, 42, 88, 44, 12)} fill={p.accent} />
      <Doodle shape={sk.circle(61, 129, 14)} fill={p.fill} hatch={false} />
      <Doodle shape={sk.circle(195, 129, 14)} fill={p.fill} hatch={false} />
      <Line shape={sk.curve([[108, 150], [112, 134], [122, 124]])} weight={p.weight * 0.9} />
      <Line shape={[sk.poly([[112, 64], [144, 64]], { closed: false })]} weight={p.weight} />
    </Sticker>
  );
}
