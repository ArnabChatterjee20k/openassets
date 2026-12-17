import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Percent Off Tag',
  description: 'A swinging crayon price tag with a hand-drawn % sign, for pricing pages and "83% cheaper" callouts.',
  tags: ['price', 'tag', 'discount', 'pricing', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF8E5E', accent: '#FFE9D6', ink: '#6A2A1C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  rose: { fill: '#E5487A', accent: '#FFD27F', ink: '#5A1030' },
  gold: { fill: '#FFD27F', accent: '#45293F', ink: '#7A4A16' },
};

// Tag rotated ~ -28° so it hangs from its string at top-left.
const rot = (x: number, y: number): [number, number] => {
  const a = (-28 * Math.PI) / 180;
  const cx = 138, cy = 140;
  const dx = x - cx, dy = y - cy;
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
};

export default function PriceTag(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const tag = [rot(52, 140), rot(92, 92), rot(224, 92), rot(224, 188), rot(92, 188)];
  const hole = rot(86, 140);
  const slashA = rot(200, 100);
  const slashB = rot(128, 180);
  return (
    <Sticker p={p} label="Percent off tag">
      {/* string first, looping off the top */}
      <Line shape={sk.curve([[hole[0], hole[1]], [hole[0] - 14, hole[1] - 30], [40, 40], [62, 26]])} weight={p.weight * 0.7} />
      <Doodle shape={sk.poly(tag)} />
      <Doodle shape={sk.circle(hole[0], hole[1], 7)} fill={p.ink} outline={false} hatch={false} />
      {/* the % sign: two rings and a long slash */}
      <Line shape={sk.circle(rot(140, 114)[0], rot(140, 114)[1], 14)} weight={p.weight * 1.3} ink={p.accent} />
      <Line shape={sk.circle(rot(188, 166)[0], rot(188, 166)[1], 14)} weight={p.weight * 1.3} ink={p.accent} />
      <Line shape={sk.curve([slashA, slashB])} weight={p.weight * 1.4} ink={p.accent} />
    </Sticker>
  );
}
