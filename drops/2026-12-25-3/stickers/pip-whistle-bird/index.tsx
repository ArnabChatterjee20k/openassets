import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Pip the Whistle Bird',
  description: 'The kit mascot: a round clay whistle in the shape of a bird, finger holes in its side, singing.',
  tags: ['mascot', 'bird', 'whistle', 'ocarina', 'music', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E07B5C', accent: '#F2A541', ink: '#5A2115' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  glaze: { fill: '#8FB09A', accent: '#F2A541', ink: '#2A4033' },
  candy: { fill: '#FF9CC7', accent: '#FFE800', ink: '#4A1F5A' },
};

export default function Pip(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Singing clay bird">
      {/* Legs first, tucked behind the body. */}
      <Line shape={[sk.curve([[104, 198], [102, 222]]), sk.curve([[90, 224], [102, 221], [116, 225]]), sk.curve([[134, 198], [136, 222]]), sk.curve([[124, 225], [136, 221], [150, 224]])]} />
      {/* One seamless body: tail is the whistle's mouthpiece. */}
      <Doodle
        shape={sk.curve(
          [[30, 112], [46, 98], [68, 122], [92, 126], [112, 106], [116, 78], [138, 58], [166, 62], [182, 84], [180, 112], [184, 142], [172, 176], [140, 200], [104, 202], [72, 184], [54, 154]],
          true,
        )}
      />
      {/* Open beak. */}
      <Doodle shape={sk.poly([[176, 72], [224, 66], [182, 96]])} fill={p.accent} weight={p.weight * 0.8} />
      <Doodle shape={sk.poly([[181, 97], [218, 114], [180, 117]])} fill={p.accent} weight={p.weight * 0.8} />
      {/* Outlined dots, so they survive the pencil style. */}
      <Doodle shape={sk.circle(152, 84, 4)} fill={p.ink} hatch={false} weight={6} />
      <Doodle shape={sk.ellipse(155, 108, 10, 7)} fill={tint(p.fill, 0.42)} outline={false} hatch={false} />
      {/* A glazed wing with the finger holes running along it, big to small. */}
      <Doodle shape={sk.curve([[156, 138], [140, 126], [112, 132], [84, 148], [66, 146], [78, 170], [108, 184], [140, 172]], true)} fill={p.accent} />
      <Doodle shape={sk.circle(134, 148, 4)} fill={p.ink} hatch={false} weight={6} />
      <Doodle shape={sk.circle(113, 156, 3)} fill={p.ink} hatch={false} weight={5} />
      <Doodle shape={sk.circle(94, 160, 2)} fill={p.ink} hatch={false} weight={4.5} />
      {/* The note it is singing. */}
      <Doodle shape={sk.ellipse(198, 44, 11, 8, -18)} fill={p.ink} hatch={false} />
      <Line shape={sk.curve([[208, 42], [208, 18], [209, 12], [218, 22], [226, 32]])} />
    </Sticker>
  );
}
