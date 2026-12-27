import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Ring Bearer Crab',
  description: 'The kit\'s mascot: a small crab in a bow tie, holding up the ring and taking the job very seriously.',
  tags: ['wedding', 'crab', 'mascot', 'ring bearer', 'character', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF8F70', accent: '#2EDDB4', ink: '#74241A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  lagoon: { fill: '#6CC4E0', accent: '#FF7A59', ink: '#0B3F5E' },
  lilac: { fill: '#C4B0FF', accent: '#FFD27F', ink: '#33206B' },
};

const flip = (pts: Pt[]): Pt[] => pts.map(([x, y]): Pt => [256 - x, y]);

export default function RingBearerCrab(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const leg = (y: number, k: number): Pt[] => [[72 - k * 2, y], [44 - k * 3, y + 4], [32 + k * 3, y + 26]];
  const claw: Pt[] = [[40, 106], [26, 88], [30, 62], [50, 50], [58, 74], [72, 56], [82, 76], [74, 98], [58, 108]];
  return (
    <Sticker p={p} label="Ring Bearer Crab">
      {/* legs and arms behind the body */}
      {[0, 1, 2].map((i) => (
        <Line key={i} shape={[sk.curve(leg(158 + i * 15, i)), sk.curve(flip(leg(158 + i * 15, i)))]} weight={p.weight * 1.5} />
      ))}
      <Line shape={[sk.curve([[76, 142], [54, 128], [54, 104]]), sk.curve(flip([[76, 142], [54, 128], [54, 104]]))]} weight={p.weight * 2} />
      <Doodle shape={sk.curve(claw, true)} />
      <Doodle shape={sk.curve(flip(claw), true)} />
      {/* eye stalks */}
      <Line shape={[sk.curve([[106, 124], [104, 100]]), sk.curve([[150, 124], [152, 100]])]} weight={p.weight * 1.3} />
      {/* body */}
      <Doodle shape={sk.curve([[62, 156], [70, 130], [96, 116], [128, 112], [160, 116], [186, 130], [194, 156], [182, 188], [152, 206], [128, 208], [104, 206], [74, 188]], true)} />
      <Doodle shape={sk.circle(103, 94, 15)} fill="#FFFFFF" hatch={false} />
      <Doodle shape={sk.circle(153, 94, 15)} fill="#FFFFFF" hatch={false} />
      {/* pupils are fat pen dots, so they survive every style */}
      <Line shape={[sk.curve([[105, 92], [108, 94]]), sk.curve([[155, 92], [158, 94]])]} weight={p.weight * 2} />
      <Doodle shape={sk.ellipse(86, 148, 10, 6)} fill={tint(p.fill, -0.22)} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(170, 148, 10, 6)} fill={tint(p.fill, -0.22)} outline={false} hatch={false} />
      <Line shape={sk.curve([[108, 140], [116, 150], [128, 154], [140, 150], [148, 140]])} weight={p.weight * 0.9} />
      {/* bow tie */}
      <Doodle shape={sk.poly([[128, 194], [86, 172], [86, 218]])} fill={p.accent} weight={p.weight * 0.9} />
      <Doodle shape={sk.poly([[128, 194], [170, 172], [170, 218]])} fill={p.accent} weight={p.weight * 0.9} />
      <Doodle shape={sk.rect(118, 184, 20, 21, 7)} fill={tint(p.accent, -0.15)} weight={p.weight * 0.8} />
      {/* the ring, held up in one claw */}
      <Line shape={sk.circle(206, 48, 17)} ink="#E9A13B" weight={p.weight * 1.15} />
      <Doodle shape={sk.circle(206, 25, 10)} fill="#DFFFF6" weight={p.weight * 0.75} hatch={false} />
    </Sticker>
  );
}
