import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Cassette',
  description: 'A chunky crayon mixtape with a scribbled paper label, for the every-year-before-it archive pages.',
  tags: ['music', 'cassette', 'mixtape', 'retro', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F2A541', accent: '#F7EBDD', ink: '#5A2E10' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  terracotta: { fill: '#D86C52', accent: '#F7EBDD', ink: '#5A2416' },
  sage: { fill: '#86A68F', accent: '#F3EAD9', ink: '#2A4032' },
};

export default function Cassette(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const dark = tint(p.ink, 0.1);
  return (
    <Sticker p={p} label="Cassette">
      <Doodle shape={sk.rect(30, 58, 196, 136, 16)} />
      {/* paper label */}
      <Doodle shape={sk.rect(48, 72, 160, 72, 8)} fill={p.accent} hatch={false} />
      {/* tape window with two reels */}
      <Doodle shape={sk.rect(78, 98, 100, 34, 14)} fill={dark} hatch={false} />
      <Doodle shape={sk.circle(102, 115, 11)} fill={p.accent} hatch={false} />
      <Doodle shape={sk.circle(154, 115, 11)} fill={p.accent} hatch={false} />
      {/* bottom bridge */}
      <Doodle shape={sk.poly([[70, 194], [84, 164], [172, 164], [186, 194]])} fill={tint(p.fill, -0.15)} />
      {/* handwriting on the label */}
      <Line shape={sk.wave(60, 86, 60, 3, 3)} weight={p.weight * 0.55} />
      <Line shape={sk.curve([[140, 80], [150, 92]])} weight={p.weight * 0.55} />
    </Sticker>
  );
}
