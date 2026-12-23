import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Ember the Streak Flame',
  description: 'Fjell’s streak mascot: a cheerful crayon flame with a warm core, for streak screens, push notifications and “don’t break the chain” posts.',
  tags: ['mascot', 'streak', 'flame', 'fitness', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F07A52', accent: '#FFD2B3', ink: '#7A2A14' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  frost: { fill: '#8DB6CB', accent: '#E3EEF3', ink: '#1F4456' },
  matcha: { fill: '#9DBB63', accent: '#E8F0D2', ink: '#33461C' },
};

// Outer flame: a round belly with three licks (left, tall centre, right).
// Doubled points at each tip keep them pointed after smoothing.
const FLAME: [number, number][] = [
  [128, 228], [176, 218], [206, 186], [212, 146], [204, 112], [194, 72], [192, 70], [176, 100], [160, 90],
  [148, 54], [138, 20], [136, 20], [118, 64], [104, 96], [92, 84], [72, 50], [70, 52], [60, 98], [48, 146], [52, 190], [80, 218],
];
const CORE: [number, number][] = [
  [128, 214], [158, 206], [174, 180], [168, 150], [150, 152], [134, 116], [132, 114], [116, 148], [100, 140], [88, 170], [98, 204],
];

export default function EmberMascot(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Ember the streak flame">
      <Doodle shape={sk.curve(FLAME, true)} />
      <Doodle shape={sk.curve(CORE, true)} fill={p.accent} />
      {/* face */}
      <Doodle shape={sk.ellipse(104, 186, 10, 6)} fill="#F6A08C" outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(156, 186, 10, 6)} fill="#F6A08C" outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(112, 166, 5.5, 8)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(146, 166, 5.5, 8)} fill={p.ink} outline={false} hatch={false} />
      <Line shape={sk.arc(129, 180, 13, 25, 155)} weight={p.weight * 0.75} />
      {/* a spark rising off the top */}
      <Doodle shape={sk.drop(204, 40, 13)} fill={p.accent} />
    </Sticker>
  );
}
