import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: "Animator's Pencil",
  description: 'A chunky blue animation pencil mid-stroke, leaving a looping line behind it. For "the agent draws every frame" moments.',
  tags: ['pencil', 'draw', 'animation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#5FC3E6', accent: '#FF9A7E', ink: '#0B4A5E' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#1B7FA6', ink: '#123845' },
  'die-cut': { border: true },
  mint: { fill: '#2EF2C4', accent: '#FF7A59', ink: '#0B4A5E' },
  classic: { fill: '#F5C542', accent: '#F49CBB', ink: '#5A3B12' },
};

// Pencil axis runs from the tip (bottom-left) to the eraser (top-right).
const TIP: Pt = [70, 178];
const DIR: Pt = [Math.cos(-0.72), Math.sin(-0.72)];
const N: Pt = [-DIR[1], DIR[0]];
const at = (s: number, o: number): Pt => [TIP[0] + DIR[0] * s + N[0] * o, TIP[1] + DIR[1] * s + N[1] * o];
const W = 20;

export default function AnimatorsPencil(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Pencil">
      {/* body */}
      <Doodle shape={sk.poly([at(34, -W), at(150, -W), at(150, W), at(34, W)])} />
      {/* a facet line along the body */}
      <Line shape={sk.poly([at(38, 4), at(148, 4)], { closed: false })} ink={tint(p.fill, -0.3)} weight={p.weight * 0.5} />
      {/* ferrule + eraser */}
      <Doodle shape={sk.poly([at(150, -W - 2), at(170, -W - 2), at(170, W + 2), at(150, W + 2)])} fill="#C9D6DB" hatch={false} />
      <Doodle shape={sk.poly([at(170, -W), at(192, -W + 2), at(196, 0), at(192, W - 2), at(170, W)])} fill={p.accent} />
      {/* sharpened wood cone and lead */}
      <Doodle shape={sk.poly([at(34, -W), at(34, W), at(0, 0)])} fill="#F4D9B0" hatch={false} />
      <Doodle shape={sk.poly([at(12, -7), at(12, 7), at(0, 0)])} fill={p.ink} outline={false} hatch={false} />
      {/* the looping line it just drew, trailing off from the lead */}
      <Line shape={sk.curve([[66, 184], [58, 210], [36, 222], [26, 202], [44, 190], [70, 206], [96, 226], [140, 230], [188, 214], [222, 196]])} ink={tint(p.fill, -0.4)} weight={p.weight * 1.05} />
    </Sticker>
  );
}
