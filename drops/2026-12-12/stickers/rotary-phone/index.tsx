import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Rotary Phone',
  description: 'A chunky crayon rotary phone with a curly cord: the Housecall "ring your people" doodle.',
  tags: ['phone', 'rotary', 'call', 'retro', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D96C3D', accent: '#F4E9D8', ink: '#4F2210' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  teal: { fill: '#2C7873', accent: '#F4E9D8', ink: '#123532' },
  mustard: { fill: '#E9B44C', accent: '#FFF6E6', ink: '#5E3E0C' },
};

/** Little coil of cord trailing off the side of the base. */
function coil(): Pt[] {
  const out: Pt[] = [];
  const loops = 4;
  const N = loops * 16;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const a = t * loops * Math.PI * 2;
    // Runs from the base's left side out and down to the corner.
    out.push([48 - t * 22 + Math.sin(a) * 6, 180 + t * 44 - Math.cos(a) * 10 + 10]);
  }
  return out;
}

export default function RotaryPhone(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const holes = Array.from({ length: 8 }, (_, i) => {
    const a = ((-200 + i * 30) * Math.PI) / 180;
    return [128 + Math.cos(a) * 25, 164 + Math.sin(a) * 25] as Pt;
  });
  return (
    <Sticker p={p} label="Rotary phone">
      <Line shape={sk.curve(coil())} weight={p.weight * 0.8} />
      {/* Body: a soft trapezoid, wide at the base */}
      <Doodle shape={sk.curve([[40, 214], [216, 214], [214, 198], [194, 126], [176, 114], [80, 114], [62, 126], [42, 198]], true)} />
      {/* Handset resting in the cradle */}
      <Doodle
        shape={sk.curve([[30, 112], [32, 76], [62, 62], [92, 72], [100, 86], [156, 86], [164, 72], [194, 62], [224, 76], [226, 112], [196, 120], [172, 104], [84, 104], [60, 120]], true)}
        fill={tint(p.fill, -0.12)}
      />
      {/* Dial plate */}
      <Doodle shape={sk.circle(128, 164, 38)} fill={p.accent} />
      {holes.map(([x, y], i) => (
        <Doodle key={i} shape={sk.circle(x, y, 5)} fill={tint(p.fill, 0.35)} hatch={false} weight={p.weight * 0.5} />
      ))}
      <Doodle shape={sk.circle(128, 164, 11)} fill={p.fill} hatch={false} />
      {/* Ring lines bursting off the ear cups */}
      <Line
        shape={[
          sk.poly([[34, 58], [20, 42]], { closed: false }),
          sk.poly([[54, 48], [48, 26]], { closed: false }),
          sk.poly([[222, 58], [236, 42]], { closed: false }),
          sk.poly([[202, 48], [208, 26]], { closed: false }),
        ]}
        weight={p.weight * 0.8}
      />
    </Sticker>
  );
}
