import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Dab the Helper',
  description: 'Dab Hand\'s original mascot: a stubby helper with a gripper for a hat, carrying a hot mug and waving. For welcome screens and posts.',
  tags: ['mascot', 'robot', 'helper', 'mug', 'doodle'],
};

export const schema = stickerSchema({ fill: '#7CCBC4', accent: '#D4FF3A', ink: '#1B4D49' }).extend({});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#3FA7A0', accent: '#B9D936' },
  'die-cut': { border: true },
  brick: { fill: '#FF9A78', accent: '#FFE27A', ink: '#7A2A14' },
  lilac: { fill: '#B7A6F2', accent: '#FFD3E1', ink: '#3B2C74' },
};

const mirror = (pts: Pt[]): Pt[] => pts.map(([x, y]): Pt => [248 - x, y]);
// Gripper on the head: each jaw leans out, then bends in to pinch the mug.
const ARM: Pt[] = [[94, 128], [110, 120], [80, 84], [62, 94]];
const JAW: Pt[] = [[60, 90], [80, 92], [96, 62], [94, 42], [80, 44]];

export default function DabTheHelper(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Dab the helper">
      {/* mug, held overhead */}
      <Line shape={[sk.curve([[114, 34], [110, 27], [115, 20]]), sk.curve([[134, 34], [130, 27], [135, 20]])]} weight={p.weight * 0.7} />
      <Doodle shape={sk.rect(94, 42, 60, 50, 9)} fill={p.accent} />
      <Doodle shape={sk.poly(ARM)} />
      <Doodle shape={sk.poly(mirror(ARM))} />
      <Doodle shape={sk.poly(JAW)} />
      <Doodle shape={sk.poly(mirror(JAW))} />
      <Doodle shape={sk.circle(71, 92, 11)} fill={p.accent} hatch={false} />
      <Doodle shape={sk.circle(177, 92, 11)} fill={p.accent} hatch={false} />
      {/* legs, then body */}
      <Doodle shape={sk.rect(84, 200, 28, 30, 9)} />
      <Doodle shape={sk.rect(136, 200, 28, 30, 9)} />
      <Line shape={sk.curve([[190, 172], [208, 168], [218, 152], [216, 134]])} weight={p.weight * 1.9} />
      <Line shape={sk.curve([[58, 172], [42, 180], [36, 196]])} weight={p.weight * 1.9} />
      <Doodle shape={sk.rect(56, 118, 136, 94, 30)} />
      {/* face */}
      <Doodle shape={sk.circle(102, 156, 15)} fill="#FFFDF0" hatch={false} />
      <Doodle shape={sk.circle(148, 156, 15)} fill="#FFFDF0" hatch={false} />
      <Line shape={[sk.poly([[103, 149], [103, 154]], { closed: false }), sk.poly([[149, 149], [149, 154]], { closed: false })]} weight={p.weight * 1.9} />
      <Line shape={sk.arc(125, 176, 15, 25, 155)} weight={p.weight * 0.9} />
    </Sticker>
  );
}
