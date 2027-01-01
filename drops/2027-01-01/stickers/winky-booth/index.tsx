import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';
import { color } from '@/lib/params';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Winky Booth',
  description: 'The Blinked mascot: a photo booth with one lens open, one shutter shut and a photo strip for a tongue.',
  tags: ['mascot', 'photo booth', 'wink', 'character', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF9CC8', accent: '#A99EFF', ink: '#5A2A63' }).extend({
  paper: color('Face').default('#FFF8FB'),
  glint: color('Lens').default('#4FD1C5'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#E58AB6', ink: '#4A3A55' },
  'die-cut': { border: true },
  citrus: { fill: '#FFB04D', accent: '#FF7FA8', ink: '#7A3A12', glint: '#2BB24C' },
  midnight: { fill: '#8A7BFF', accent: '#FF9CC8', ink: '#2A1A55', glint: '#FFD84D', border: true },
};

export default function WinkyBooth(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Winking photo booth">
      <Doodle shape={sk.rect(70, 206, 30, 22, 8)} fill={p.accent} />
      <Doodle shape={sk.rect(156, 206, 30, 22, 8)} fill={p.accent} />
      <Doodle shape={sk.rect(46, 62, 164, 152, 26)} />
      {/* Lamp on the roof */}
      <Doodle shape={sk.rect(92, 32, 72, 32, 14)} fill={p.accent} />
      {/* Face panel */}
      <Doodle shape={sk.rect(66, 82, 124, 84, 20)} fill={p.paper} hatch={false} />
      <Doodle shape={sk.circle(99, 116, 19)} fill={p.glint} />
      <Doodle shape={sk.circle(99, 116, 7)} fill={p.ink} outline={false} hatch={false} />
      <Line shape={sk.curve([[139, 120], [147, 111], [157, 108], [167, 111], [175, 120]])} weight={p.weight * 1.15} />
      <Doodle shape={sk.ellipse(80, 145, 9, 6)} fill={p.fill} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(176, 145, 9, 6)} fill={p.fill} outline={false} hatch={false} />
      {/* The strip sticks out like a tongue */}
      <Doodle shape={sk.poly([[110, 150], [146, 150], [150, 218], [114, 220]])} fill={p.paper} hatch={false} />
      <Doodle shape={sk.rect(118, 158, 22, 20, 3)} fill={p.accent} weight={p.weight * 0.6} />
      <Doodle shape={sk.rect(121, 187, 22, 20, 3)} fill={p.fill} weight={p.weight * 0.6} />
      <Line shape={sk.curve([[98, 148], [128, 151], [158, 148]])} weight={p.weight * 1.3} />
    </Sticker>
  );
}
