import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Lumen the Firefly',
  description: "Waymark's original mascot: a round little firefly with a glowing tail lantern, who lights each app's trail.",
  tags: ['mascot', 'firefly', 'character', 'night', 'doodle'],
};

export const schema = stickerSchema({ fill: '#8CCB5E', accent: '#FFB648', ink: '#24401F' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  fern: { fill: '#6FA97A', accent: '#FFE07A', ink: '#1C3322' },
  dusk: { fill: '#B49AE0', accent: '#FF9F6B', ink: '#3A2356' },
};

export default function LumenFirefly(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Lumen the firefly">
      {/* soft lantern halo behind everything */}
      <Doodle shape={sk.circle(186, 180, 62)} fill={tint(p.accent, 0.6)} outline={false} hatch={false} />
      {/* wings, back to front */}
      <Doodle shape={sk.ellipse(96, 70, 34, 52, -30)} fill="#F4F8EC" />
      <Doodle shape={sk.ellipse(146, 66, 30, 48, 25)} fill="#F4F8EC" />
      {/* glowing tail lantern, poking out behind the body */}
      <Doodle shape={sk.ellipse(184, 178, 46, 40, -25)} fill={p.accent} />
      <Doodle shape={sk.ellipse(196, 172, 14, 10, -25)} fill={tint(p.accent, 0.7)} outline={false} hatch={false} />
      {/* round body + head */}
      <Doodle shape={sk.circle(108, 142, 62)} />
      {/* antennae */}
      <Line shape={sk.curve([[84, 90], [60, 64], [34, 52]])} weight={p.weight * 0.8} />
      <Line shape={sk.curve([[126, 84], [156, 56], [190, 42]])} weight={p.weight * 0.8} />
      <Doodle shape={sk.circle(30, 50, 9)} fill={p.accent} />
      <Doodle shape={sk.circle(196, 40, 9)} fill={p.accent} />
      {/* face */}
      <Doodle shape={sk.circle(92, 134, 9)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.circle(130, 134, 9)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.circle(95, 131, 3)} fill="#FFFFFF" outline={false} hatch={false} />
      <Doodle shape={sk.circle(133, 131, 3)} fill="#FFFFFF" outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(78, 156, 10, 6)} fill="#F6A6A0" outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(146, 156, 10, 6)} fill="#F6A6A0" outline={false} hatch={false} />
      <Line shape={sk.arc(111, 150, 12, 30, 150)} weight={p.weight * 0.7} />
    </Sticker>
  );
}
