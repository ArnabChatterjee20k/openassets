import { z } from 'zod';
import { color } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt, type Shape } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Clay Record',
  description: 'A terracotta seven-inch sliding out of its paper sleeve, for vinyl and "out now" posts.',
  tags: ['vinyl', 'record', 'single', 'sleeve', 'music', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D9694F', accent: '#F2A541', ink: '#5A2115' }).extend({
  sleeve: color('Sleeve').default('#8FA68F'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  classic: { fill: '#5B4A45', accent: '#E3173E', ink: '#1E1412', sleeve: '#F5C6AA' },
  riso: { fill: '#FF7AC4', accent: '#FFE800', ink: '#1F2A6B', sleeve: '#7FB9E0' },
};

const BARS = [[112, 19], [126, 10], [140, 30], [154, 40], [168, 36], [182, 25], [195, 16]];
/** Leans the sleeve a few degrees around its own centre. */
const turn = (s: Shape): Shape => {
  const a = (8 * Math.PI) / 180;
  return { ...s, pts: s.pts.map(([x, y]): Pt => [90 + (x - 90) * Math.cos(a) - (y - 152) * Math.sin(a), 152 + (x - 90) * Math.sin(a) + (y - 152) * Math.cos(a)]) };
};

export default function ClayRecord(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const c: [number, number] = [164, 106];
  return (
    <Sticker p={p} label="Record in a sleeve">
      <Doodle shape={sk.circle(c[0], c[1], 72)} />
      <Line shape={[sk.arc(c[0], c[1], 56, -80, 62), sk.arc(c[0], c[1], 42, -70, 48)]} weight={p.weight * 0.6} />
      <Doodle shape={sk.circle(c[0], c[1], 25)} fill={p.accent} />
      <Doodle shape={sk.circle(c[0], c[1], 5)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={turn(sk.rect(28, 90, 124, 124, 9))} fill={p.sleeve} />
      {/* The cover: a pot made of level bars, lip to foot. */}
      <Line shape={BARS.map(([y, w]) => turn(sk.curve([[90 - w, y], [90, y], [90 + w, y]])))} ink={tint(p.sleeve, 0.85)} weight={p.weight * 1.6} />
    </Sticker>
  );
}
