import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt, type Shape } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Paper Snowflake',
  description: 'A chunky six-armed snowflake with a yellow star at its centre, for winter collection labels and post corners.',
  tags: ['snowflake', 'winter', 'holiday', 'doodle'],
};

export const schema = stickerSchema({ fill: '#A9CDF6', accent: '#FFD91A', ink: '#1C55AB' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  berry: { fill: '#FFC2B8', accent: '#FFF1DC', ink: '#B3203A' },
  spruce: { fill: '#BFE3C8', accent: '#FFD27F', ink: '#1F6B49' },
};

const at = (deg: number, r: number): Pt => {
  const a = (deg * Math.PI) / 180;
  return [128 + Math.cos(a) * r, 128 + Math.sin(a) * r];
};

/** One arm: the spine, and a chevron near its tip. */
function arm(deg: number): Shape[] {
  const [bx, by] = at(deg, 62);
  const wing = (d: number): Pt => {
    const a = ((deg + d) * Math.PI) / 180;
    return [bx + Math.cos(a) * 32, by + Math.sin(a) * 32];
  };
  return [sk.curve([at(deg, 34), at(deg, 66), at(deg, 98)]), sk.poly([wing(46), [bx, by], wing(-46)], { closed: false })];
}

export default function PaperSnowflake(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Snowflake">
      {[-90, -30, 30, 90, 150, 210].map((d) => (
        <Line key={d} shape={arm(d)} weight={p.weight * 1.7} />
      ))}
      <Doodle shape={sk.star(128, 128, 46, 36, 6, -60)} />
      <Doodle shape={sk.star(128, 129, 25, 12)} fill={p.accent} weight={p.weight * 0.7} hatch={false} />
    </Sticker>
  );
}
