import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Search Loupe',
  description: 'A chunky vermilion magnifying glass with a yellow query triangle caught in the lens, for search features and "find it by describing it" headlines.',
  tags: ['search', 'magnifier', 'loupe', 'find', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D9381E', accent: '#F2B90F', ink: '#5E1409' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  cobalt: { fill: '#1D4E9E', accent: '#F2B90F', ink: '#0E2650' },
  sunny: { fill: '#F2B90F', accent: '#D9381E', ink: '#6B4A00' },
};

// A rectangle rotated about its own centre: the handle.
const bar = (cx: number, cy: number, w: number, h: number, deg: number): Pt[] => {
  const a = (deg * Math.PI) / 180;
  return ([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]] as Pt[]).map(([x, y]): Pt => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]);
};

export default function SearchLoupe(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Search loupe">
      {/* handle first, the ring sits over its end */}
      <Doodle shape={sk.poly(bar(184, 186, 92, 34, 45))} fill={tint(p.fill, -0.3)} />
      <Doodle shape={sk.circle(108, 108, 82)} />
      {/* lens */}
      <Doodle shape={sk.circle(108, 108, 56)} fill="#F2EBDD" hatch={false} />
      {/* the query, caught in the glass */}
      <Doodle shape={sk.poly([[108, 76], [140, 134], [76, 134]])} fill={p.accent} />
      {/* glare */}
      <Line shape={sk.arc(108, 108, 42, 200, 250)} weight={p.weight * 0.9} ink="#FFFFFF" />
    </Sticker>
  );
}
