import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Dozy the Sun',
  description: 'Dozy, the Gloam mascot: a setting sun in a nightcap, one eye open, sinking into its own reflection.',
  tags: ['mascot', 'sun', 'sleepy', 'assistant', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF6F7F', accent: '#7B2CBF', ink: '#3D0E2A' }).extend({});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil', fill: '#FF4F6D' },
  'die-cut': { border: true },
  amber: { fill: '#FFC04A', accent: '#FF4F6D' },
  moonlit: { fill: '#B9A7F0', accent: '#FF7A59', ink: '#231942' },
};

export default function Dozy(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Dozy the sun">
      {/* Short rays, left side only where the cap does not reach */}
      <Line
        shape={[[46, 72, 32, 60], [36, 106, 18, 102], [36, 142, 20, 148], [216, 142, 232, 148]].map(([a, b, c, d]) => sk.poly([[a, b], [c, d]], { closed: false }))}
        ink="#FFB627"
        weight={p.weight * 1.4}
      />
      <Doodle shape={sk.circle(124, 116, 76)} />
      {/* A small cap on the crown, its tip folded over to the right */}
      <Doodle shape={sk.curve([[84, 52], [92, 26], [120, 10], [160, 10], [196, 28], [220, 62], [226, 92], [214, 94], [200, 72], [182, 58], [176, 66], [172, 82]], true)} fill={p.accent} />
      <Doodle shape={sk.curve([[72, 48], [84, 40], [130, 48], [172, 68], [184, 82], [180, 94], [166, 96], [122, 74], [80, 66], [68, 58]], true)} fill="#FFEDE1" hatch={false} />
      <Doodle shape={sk.circle(222, 104, 15)} fill="#FFEDE1" hatch={false} />
      {/* One eye open, one shut */}
      <Doodle shape={sk.ellipse(88, 116, 8, 12)} fill={p.ink} outline={false} hatch={false} />
      <Line shape={sk.arc(146, 114, 13, 15, 165)} weight={p.weight} />
      <Doodle shape={sk.ellipse(66, 138, 12, 7)} fill="#FFB627" outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(168, 138, 12, 7)} fill="#FFB627" outline={false} hatch={false} />
      <Line shape={sk.arc(116, 132, 14, 20, 160)} weight={p.weight * 0.9} />
      {/* The water covers its chin */}
      <Doodle shape={sk.rect(18, 176, 204, 22, 11)} fill={p.accent} />
      <Doodle shape={sk.rect(48, 207, 142, 19, 9)} fill="#FFB627" />
      <Doodle shape={sk.rect(84, 234, 72, 15, 7)} fill={p.fill} />
    </Sticker>
  );
}
