import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Door Bot',
  description: 'Pip, the Doorlist mascot: a small square-headed agent proudly holding up its verified pass. For onboarding, empty states and "your first agent" emails.',
  tags: ['mascot', 'robot', 'agent', 'character', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E3C8FF', accent: '#FF2E88', ink: '#3A0A66' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#D2B0FF', ink: '#2A0750' },
  'die-cut': { border: true },
  mint: { fill: '#BDF5DF', accent: '#B026FF', ink: '#0F4A3A' },
  lamp: { fill: '#FFE89A', accent: '#B026FF', ink: '#5A4100' },
};

export default function DoorBot(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Door Bot mascot">
      {/* body, then head on top */}
      <Doodle shape={sk.rect(78, 156, 76, 62, 18)} />
      <Doodle shape={sk.rect(46, 54, 128, 104, 32)} />
      {/* antenna */}
      <Line shape={sk.curve([[110, 54], [108, 36]])} />
      <Doodle shape={sk.circle(108, 30, 11)} fill={p.accent} hatch={false} />
      {/* face */}
      <Doodle shape={sk.ellipse(86, 100, 6, 9)} fill={p.ink} hatch={false} weight={p.weight * 0.9} />
      <Doodle shape={sk.ellipse(134, 100, 6, 9)} fill={p.ink} hatch={false} weight={p.weight * 0.9} />
      <Doodle shape={sk.ellipse(70, 124, 10, 6)} fill="#FF9CC8" outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(150, 124, 10, 6)} fill="#FF9CC8" outline={false} hatch={false} />
      <Line shape={sk.arc(110, 116, 14, 25, 155)} weight={p.weight * 0.8} />
      {/* the pass, held out at the side */}
      <Doodle shape={sk.poly([[182, 112], [232, 106], [238, 172], [188, 178]])} fill={p.accent} />
      <Doodle shape={sk.circle(210, 136, 15)} fill="#FFF3FA" hatch={false} />
      <Line shape={sk.poly([[202, 136], [208, 142], [218, 130]], { closed: false })} weight={p.weight * 0.8} />
      {/* arm reaching from the body, hand gripping the card's edge */}
      <Line shape={sk.curve([[150, 186], [172, 182], [190, 170]])} />
      <Doodle shape={sk.circle(192, 168, 10)} hatch={false} />
    </Sticker>
  );
}
