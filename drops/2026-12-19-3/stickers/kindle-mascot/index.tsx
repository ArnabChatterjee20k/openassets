import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Kindle the Flame',
  description: "Kiln's mascot: a cheerful crayon flame with a warm inner glow, for empty states, onboarding and \"archive running\" moments.",
  tags: ['mascot', 'flame', 'kiln', 'character', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF7A2E', accent: '#FFC94A', ink: '#7A1E08' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  hotpink: { fill: '#FF5C86', accent: '#FFD1DC', ink: '#7A0F2E' },
  blueflame: { fill: '#4FA8FF', accent: '#C9F1FF', ink: '#123A6B' },
};

// Outer flame: a round belly with three licking tongues on top.
// Paired points at each tip keep the tongues pointed after smoothing.
const OUTER: Pt[] = [
  [128, 230], [80, 220], [48, 190], [38, 150], [46, 112], [58, 80], [60, 76], [76, 104], [92, 112],
  [96, 80], [112, 48], [130, 22], [133, 22], [144, 56], [158, 80], [178, 48], [181, 48], [194, 90], [210, 130],
  [216, 172], [198, 208], [166, 226],
];
// Inner glow, where the face lives, with its own little tip.
const INNER: Pt[] = [
  [128, 216], [98, 208], [80, 184], [84, 152], [100, 128], [116, 106], [128, 90], [130, 90], [146, 116],
  [164, 142], [174, 180], [158, 208],
];

export default function KindleMascot(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Kindle the flame">
      <Doodle shape={sk.curve(OUTER, true)} />
      <Doodle shape={sk.curve(INNER, true)} fill={p.accent} />
      {/* face */}
      <Doodle shape={sk.ellipse(112, 170, 6, 9)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(146, 170, 6, 9)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(98, 188, 10, 6)} fill={tint(p.fill, -0.18)} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(160, 188, 10, 6)} fill={tint(p.fill, -0.18)} outline={false} hatch={false} />
      <Line shape={sk.arc(129, 182, 13, 25, 155)} weight={p.weight * 0.8} />
      {/* a little spark flicking off */}
      <Doodle shape={sk.sparkle(222, 40, 22)} fill={p.accent} />
    </Sticker>
  );
}
