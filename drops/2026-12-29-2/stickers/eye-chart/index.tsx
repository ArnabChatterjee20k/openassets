import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Eye Chart',
  description: 'An optician’s wall chart on a nail: a big E, two rows that shrink, and the red line you are asked to read.',
  tags: ['eye chart', 'eye test', 'optician', 'letters', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFFDF6', accent: '#E3000F', ink: '#1C1C1E' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  frost: { fill: '#CFE0E8', accent: '#E4572E', ink: '#17242E' },
  mustard: { fill: '#F6D365', accent: '#1D4E9E', ink: '#2B2413' },
};

/** A block letter E, w × h, stroke s. */
const letterE = (x: number, y: number, w: number, h: number, s: number): Pt[] => [
  [x, y], [x + w, y], [x + w, y + s], [x + s, y + s], [x + s, y + (h - s) / 2], [x + w * 0.88, y + (h - s) / 2],
  [x + w * 0.88, y + (h + s) / 2], [x + s, y + (h + s) / 2], [x + s, y + h - s], [x + w, y + h - s], [x + w, y + h], [x, y + h],
];

export default function EyeChart(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const w = p.weight;
  return (
    <Sticker p={p} label="Eye chart">
      <Line shape={sk.poly([[86, 62], [128, 34], [170, 62]], { closed: false })} />
      <Doodle shape={sk.rect(54, 60, 148, 172, 8)} />
      <Doodle shape={sk.poly(letterE(98, 76, 60, 68, 13))} fill={p.ink} hatch={p.style === 'pencil'} outline={p.style === 'pencil'} />
      {/* F and P, then a row too small to read: just marks */}
      <Line shape={[sk.poly([[90, 186], [90, 156], [108, 156]], { closed: false }), sk.poly([[90, 170], [104, 170]], { closed: false })]} weight={w * 0.95} />
      <Line shape={[sk.poly([[142, 187], [142, 156]], { closed: false }), sk.curve([[142, 156], [154, 155], [163, 159], [164, 166], [156, 172], [142, 173]])]} weight={w * 0.95} />
      <Line shape={sk.curve([[74, 200], [100, 199], [128, 198], [156, 199], [184, 201]])} ink={p.accent} weight={w * 1.3} />
      <Line shape={[0, 1, 2, 3].map((i) => sk.poly([[84 + i * 25, 217], [97 + i * 25, 216]], { closed: false }))} weight={w * 0.9} />
      <Doodle shape={sk.circle(128, 32, 8)} fill={p.accent} hatch={false} weight={w * 0.6} />
    </Sticker>
  );
}
