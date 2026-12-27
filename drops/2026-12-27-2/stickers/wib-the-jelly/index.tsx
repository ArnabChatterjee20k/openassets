import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Wib the Jelly',
  description: 'Big Spoon\'s original mascot: a leaning pink jelly with a cherry hat, marching off with a spoon.',
  tags: ['mascot', 'jelly', 'dessert', 'spoon', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF8FC3', accent: '#5FD8CD', ink: '#4A1F5C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  lime: { fill: '#B9E26B', accent: '#FF7DB8', ink: '#2E4A1E' },
  blueberry: { fill: '#9C8DFF', accent: '#FFC94D', ink: '#2B1B5C' },
};

export default function WibTheJelly(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const deep = tint(p.fill, -0.2);
  return (
    <Sticker p={p} label="A jelly with a face, carrying a spoon">
      {/* Legs mid-march. */}
      <Line shape={sk.curve([[94, 194], [88, 210], [84, 222], [70, 224]])} weight={p.weight * 1.4} />
      <Line shape={sk.curve([[134, 194], [142, 208], [156, 216], [166, 208]])} weight={p.weight * 1.4} />
      {/* Body: a fluted two-tier mould leaning into the walk. */}
      <Doodle shape={sk.curve([[52, 190], [46, 168], [56, 144], [68, 132], [70, 106], [84, 84], [108, 76], [136, 78], [156, 92], [160, 116], [158, 134], [172, 148], [178, 172], [170, 192], [148, 200], [128, 194], [110, 202], [90, 194], [70, 200]], true)} />
      <Line shape={[sk.curve([[72, 134], [92, 142], [114, 136], [136, 142], [156, 136]])]} weight={p.weight * 0.75} />
      <Doodle shape={sk.ellipse(92, 100, 6, 14, 24)} fill={tint(p.fill, 0.7)} outline={false} hatch={false} />
      {/* Cherry hat */}
      <Doodle shape={sk.circle(122, 62, 17)} fill="#F0445E" />
      <Line shape={sk.curve([[122, 46], [128, 32], [142, 26]])} weight={p.weight * 0.9} />
      {/* Face */}
      <Doodle shape={sk.ellipse(98, 157, 7, 9)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(138, 157, 7, 9)} fill={p.ink} outline={false} hatch={false} />
      <Line shape={sk.arc(118, 166, 13, 15, 165)} weight={p.weight} />
      <Doodle shape={sk.ellipse(79, 174, 11, 7)} fill={deep} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(157, 174, 11, 7)} fill={deep} outline={false} hatch={false} />
      {/* Spoon held high like a baton */}
      <Line shape={sk.curve([[190, 176], [199, 138], [207, 98]])} weight={p.weight * 2.8} />
      <Line shape={sk.curve([[190, 176], [199, 138], [207, 98]])} ink={p.accent} weight={p.weight * 1.2} />
      <Doodle shape={sk.ellipse(212, 70, 20, 30, 14)} fill={p.accent} />
      <Doodle shape={sk.ellipse(207, 64, 5, 12, 14)} fill={tint(p.accent, 0.7)} outline={false} hatch={false} />
      <Line shape={sk.curve([[173, 152], [186, 156], [199, 150]])} weight={p.weight * 1.5} />
      <Line shape={sk.curve([[50, 164], [36, 172], [30, 186]])} weight={p.weight * 1.4} />
    </Sticker>
  );
}
