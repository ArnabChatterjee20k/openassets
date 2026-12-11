import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Clapperboard',
  description: 'A chunky crayon clapperboard with its striped stick snapped open and a play button on the slate, for "take one" and new-video moments.',
  tags: ['clapperboard', 'film', 'video', 'scene', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFE066', accent: '#FF7A00', ink: '#6B3F00' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  lime: { fill: '#B7EB8F', accent: '#FF3D7F', ink: '#1F5A2A' },
  grapefruit: { fill: '#FFB3C7', accent: '#2BB24C', ink: '#7A1238' },
};

// The stick hinges at its left end and is tilted up about 16°.
const rot = (x: number, y: number): Pt => {
  const a = (-16 * Math.PI) / 180;
  const ox = 40, oy = 110;
  return [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)];
};

export default function Clapperboard(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const stick = [rot(40, 80), rot(222, 80), rot(222, 110), rot(40, 110)];
  // Diagonal stripes across the stick.
  const stripes = [70, 118, 166].map((x) => [rot(x, 80), rot(x + 24, 80), rot(x + 10, 110), rot(x - 14, 110)]);
  return (
    <Sticker p={p} label="Clapperboard">
      {/* slate body */}
      <Doodle shape={sk.rect(40, 110, 176, 112, 10)} />
      {/* stick */}
      <Doodle shape={sk.poly(stick)} fill={p.accent} />
      {stripes.map((s, i) => (
        <Doodle key={i} shape={sk.poly(s)} fill={p.fill} outline={false} />
      ))}
      {/* play triangle and slate lines */}
      <Doodle shape={sk.poly([[100, 136], [100, 196], [150, 166]])} fill={p.accent} />
      <Line shape={[sk.curve([[166, 146], [196, 146]]), sk.curve([[166, 168], [196, 168]]), sk.curve([[166, 190], [186, 190]])]} weight={p.weight * 0.8} />
    </Sticker>
  );
}
