import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Flipbook',
  description: 'A fanned flipbook with a bouncing ball drawn on its pages: the oldest animation trick, for "from sketch to cartoon" sections.',
  tags: ['flipbook', 'animation', 'frames', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F3FFFB', accent: '#FF7A59', ink: '#0E5C7A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#D9F5EE', ink: '#123845' },
  'die-cut': { border: true },
  mint: { fill: '#BDF6E6', accent: '#1B7FA6', ink: '#0B4A5E' },
  riso: { fill: '#FFF1E6', accent: '#FF48B0', ink: '#1F2A6B' },
};

/** A page: a rectangle rotated around its bottom-left corner (the spine). */
const page = (deg: number, w = 150, h = 120, x0 = 54, y0 = 204): Pt[] => {
  const a = (deg * Math.PI) / 180;
  const c: Pt[] = [[0, 0], [w, 0], [w, -h], [0, -h]];
  return c.map(([x, y]) => [x0 + x * Math.cos(a) - y * Math.sin(a), y0 + x * Math.sin(a) + y * Math.cos(a)] as Pt);
};

export default function Flipbook(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const back = tint(p.fill, -0.08);
  return (
    <Sticker p={p} label="Flipbook">
      {/* back cover + fanned pages, back to front */}
      <Doodle shape={sk.poly(page(-26))} fill={back} hatch={false} />
      <Doodle shape={sk.poly(page(-16))} fill={back} hatch={false} />
      <Doodle shape={sk.poly(page(-7))} fill={p.fill} hatch={false} />
      <Doodle shape={sk.poly(page(0, 160, 128))} fill={p.fill} />
      {/* the bouncing ball's arc and the ball at its peak */}
      <Line shape={sk.curve([[74, 190], [96, 120], [124, 106], [152, 132], [170, 186]])} ink={tint(p.ink, 0.45)} weight={p.weight * 0.55} />
      <Doodle shape={sk.ellipse(170, 178, 15, 12)} fill={p.accent} />
      <Doodle shape={sk.circle(124, 104, 16)} fill={p.accent} />
      {/* speed ticks */}
      <Line shape={[sk.poly([[90, 98], [104, 92]], { closed: false }), sk.poly([[92, 116], [102, 112]], { closed: false })]} weight={p.weight * 0.7} />
    </Sticker>
  );
}
