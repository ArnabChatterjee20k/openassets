import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Flight Path',
  description: 'An arrow that wanders the way a moth flies, with the moth still at the start of it. Points at a booking button or a date.',
  tags: ['arrow', 'moth', 'pointer', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#B9E35A', accent: '#FF9F43', ink: '#24452B' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  dusk: { fill: '#FFD27F', accent: '#E5487A', ink: '#5A2348' },
  'lamp-orange': { fill: '#FFE3A8', accent: '#FF9F43', ink: '#C4560F' },
};

export default function FlightPath(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Flight path arrow">
      <Line
        shape={sk.arrow(
          [[78, 122], [90, 146], [122, 160], [164, 154], [192, 128], [188, 96], [160, 90], [146, 116], [152, 156], [178, 190], [214, 214]],
          34,
        )}
        weight={p.weight * 1.45}
      />
      {/* The moth that flew it: two small wings, two big ones, a body, two antennae. */}
      {[1, -1].map((s) => (
        <Doodle key={s} shape={sk.curve([[76 + 4 * s, 84], [76 + 28 * s, 88], [76 + 32 * s, 106], [76 + 18 * s, 120], [76 + 5 * s, 104]], true)} fill={p.accent} weight={p.weight * 0.65} />
      ))}
      {[1, -1].map((s) => (
        <Doodle key={s} shape={sk.curve([[76 + 4 * s, 70], [76 + 24 * s, 44], [76 + 52 * s, 38], [76 + 52 * s, 62], [76 + 42 * s, 86], [76 + 6 * s, 88]], true)} weight={p.weight * 0.65} />
      ))}
      <Line shape={[sk.curve([[73, 60], [66, 42], [56, 32]]), sk.curve([[79, 60], [86, 42], [96, 32]])]} weight={p.weight * 0.8} />
      <Doodle shape={sk.ellipse(76, 82, 7, 25)} fill={p.accent} weight={p.weight * 0.65} hatch={false} />
    </Sticker>
  );
}
