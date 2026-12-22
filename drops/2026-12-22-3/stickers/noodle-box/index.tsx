import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Noodle Box',
  description: 'A takeout noodle carton with a wire handle, chopsticks and noodles spilling over the top.',
  tags: ['takeout', 'noodles', 'food', 'delivery', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFEDE0', accent: '#FF4D00', ink: '#6B2A12' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  kraft: { fill: '#D9A86C', accent: '#FF2E63', ink: '#4A2A10' },
  mint: { fill: '#D7F2E3', accent: '#2BB24C', ink: '#1C3B28' },
};

export default function NoodleBox(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Noodle box">
      {/* chopsticks behind the carton */}
      <Line shape={[sk.poly([[150, 104], [206, 30]], { closed: false }), sk.poly([[164, 108], [226, 46]], { closed: false })]} weight={p.weight * 1.3} />
      {/* noodles heaped above the rim */}
      <Doodle shape={sk.cloud(128, 84, 128, 72, 6)} fill="#FFD27A" />
      {/* carton: tapers to the base */}
      <Doodle shape={sk.poly([[60, 100], [196, 100], [176, 222], [80, 222]])} />
      {/* front flaps folded open */}
      <Doodle shape={sk.poly([[60, 100], [96, 100], [74, 76]])} />
      <Doodle shape={sk.poly([[160, 100], [196, 100], [184, 74]])} />
      {/* a flame stamp on the front */}
      <Doodle shape={sk.circle(128, 160, 26)} fill={p.accent} />
      <Doodle shape={sk.drop(128, 166, 14)} fill="#FFB000" outline={false} hatch={false} />
      {/* wire handle */}
      <Line shape={sk.arc(128, 104, 58, 200, 340)} weight={p.weight * 0.7} />
    </Sticker>
  );
}
