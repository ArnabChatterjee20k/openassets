import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Key and Tag',
  description: 'A chunky front-door key with a heart tag on a string, for move-in days, handovers and "it’s yours" posts.',
  tags: ['key', 'house key', 'move in', 'real estate', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFC861', accent: '#E5487A', ink: '#6B3320' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  rose: { fill: '#FF9DB0', accent: '#FFC861', ink: '#7A2340' },
  sage: { fill: '#A9C79A', accent: '#FF8E5E', ink: '#2F4632' },
};

// Drawn level with the bow on the left, then turned 45 degrees.
const turn = (pts: Pt[]): Pt[] => {
  const c = Math.SQRT1_2;
  return pts.map(([x, y]): Pt => [90 + (x - y) * c, 92 + (x + y) * c]);
};
const BLADE: Pt[] = [[38, -13], [158, -13], [168, 0], [158, 13], [150, 13], [150, 40], [130, 40], [130, 24], [116, 24], [116, 34], [96, 34], [96, 13], [38, 13]];

export default function KeyAndTag(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="House key with a heart tag">
      <Doodle shape={sk.poly(turn(BLADE))} />
      <Doodle shape={sk.circle(90, 92, 55)} />
      <Doodle shape={sk.circle(90, 92, 40)} fill={tint(p.fill, 0.35)} outline={false} />
      {/* Keyhole eye: round top, flared foot. */}
      <Doodle shape={sk.poly([[86, 88], [94, 88], [106, 122], [74, 122]])} fill={p.ink} hatch={false} weight={p.weight * 0.6} />
      <Doodle shape={sk.circle(90, 80, 15)} fill={p.ink} hatch={false} weight={p.weight * 0.6} />
      {/* String from the bow's rim down into the notch of the heart */}
      <Doodle shape={sk.heart(190, 104, 36)} fill={p.accent} />
      <Line shape={sk.curve([[126, 52], [146, 34], [172, 36], [186, 56], [190, 88]])} weight={p.weight * 0.9} />
      <Line shape={[sk.curve([[34, 160], [48, 148]]), sk.curve([[52, 186], [62, 168]]), sk.curve([[26, 134], [38, 128]])]} ink={p.accent} />
    </Sticker>
  );
}
