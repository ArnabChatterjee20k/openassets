import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'This Way Arrow',
  description: 'A fat swooping motel-sign arrow with marquee bulbs, for pointing at a search box, a price or a Book button.',
  tags: ['arrow', 'pointer', 'motel sign', 'travel', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E8794A', accent: '#FFE2A0', ink: '#6E2A12' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  pool: { fill: '#3F9A92', accent: '#FFF1CF', ink: '#12403C' },
  rose: { fill: '#F09BA8', accent: '#FFF3D6', ink: '#7A2338' },
};

// One closed outline: the tail starts top left, swings under, and points right.
const ARROW: Pt[] = [
  [34, 48], [82, 44], [92, 84], [112, 112], [144, 124], [152, 124],
  [150, 88], [226, 146], [154, 212], [153, 174], [138, 174],
  [96, 164], [60, 130], [42, 92],
];
const BULBS: Pt[] = [[62, 68], [70, 98], [92, 130], [124, 147], [158, 150], [190, 147]];

export default function ThisWayArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Arrow">
      <Doodle shape={sk.poly(ARROW)} />
      {BULBS.map(([x, y], i) => (
        <Doodle key={i} shape={sk.circle(x, y, 8)} fill={p.accent} weight={p.weight * 0.55} hatch={false} />
      ))}
    </Sticker>
  );
}
