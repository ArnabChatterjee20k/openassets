import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Soap Bottle',
  description: 'A chunky detergent jug with a handle and a big cap, for refill offers and Soap Club posts.',
  tags: ['detergent', 'soap', 'bottle', 'laundry', 'doodle'],
};

export const schema = stickerSchema({ fill: '#8F7EF2', accent: '#F49CBB', ink: '#231942' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  teal: { fill: '#4FD0C3', accent: '#FFD9E6', ink: '#14403F' },
  citrus: { fill: '#FF9A3D', accent: '#FFF1C9', ink: '#4A240C' },
};

const jug: Pt[] = [
  [92, 82], [72, 96], [56, 122], [52, 164], [56, 206], [70, 222], [128, 225], [186, 222], [200, 206], [204, 160], [200, 118], [184, 92], [158, 82],
];

export default function SoapBottle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Detergent bottle">
      <Doodle shape={sk.curve(jug, true)} />
      {/* Handle hole */}
      <Doodle shape={sk.ellipse(170, 124, 13, 24, -14)} fill="#FBF8FF" hatch={false} />
      {/* Label with a drop */}
      <Doodle shape={sk.rect(70, 132, 80, 76, 16)} fill="#FBF8FF" hatch={false} weight={p.weight * 0.8} />
      <Doodle shape={sk.drop(110, 169, 27)} fill={p.accent} weight={p.weight * 0.8} />
      {/* Neck and cap */}
      <Doodle shape={sk.rect(94, 66, 62, 20, 7)} fill={tint(p.fill, 0.25)} />
      <Doodle shape={sk.rect(86, 28, 78, 42, 11)} fill={p.accent} />
      <Line shape={[106, 125, 144].map((x) => sk.curve([[x, 39], [x + 1, 48], [x, 58]]))} weight={p.weight * 0.7} />
      {/* Shine */}
      <Line shape={sk.curve([[70, 128], [78, 112], [90, 102]])} ink="#FBF8FF" weight={p.weight * 0.9} />
    </Sticker>
  );
}
