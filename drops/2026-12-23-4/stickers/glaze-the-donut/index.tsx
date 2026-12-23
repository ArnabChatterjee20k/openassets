import { z } from 'zod';
import { color } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Glaze the Donut',
  description: 'Original mascot: an amazed donut in a mortarboard (the hole is its mouth), because everyone starts 3D by modelling a donut.',
  tags: ['mascot', 'donut', 'graduate', 'student', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF8FD2', accent: '#3D5AFE', ink: '#6B1F55' }).extend({
  dough: color('Dough').default('#F0C48A'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  blueberry: { fill: '#9FB2FF', accent: '#FF3DB4', ink: '#26307A' },
  matcha: { fill: '#B9D98A', accent: '#E85D3F', ink: '#38501F', dough: '#EBCB96' },
};

/** Icing edge: smooth over the top, with fat drips of different lengths round the bottom. */
const icing = (cx: number, cy: number, r: number): Pt[] =>
  Array.from({ length: 84 }, (_, i): Pt => {
    const a = (i / 84) * Math.PI * 2;
    const low = Math.max(0, Math.sin(a) + 0.35);
    const k = 1 + low * (0.085 * Math.sin(a * 9 + 0.6) + 0.025 * Math.sin(a * 4));
    return [cx + Math.cos(a) * r * 1.06 * k, cy + Math.sin(a) * r * 0.88 * k];
  });

const SPRINKLES: [number, number, number, string][] = [
  [60, 128, 60, '#FFE27A'], [72, 160, -20, '#8FE3D0'], [92, 188, 35, '#FFFFFF'], [124, 203, -10, '#FFE27A'], [158, 194, 40, '#8FE3D0'],
  [182, 168, -40, '#FFFFFF'], [196, 138, 20, '#FFE27A'], [74, 110, -35, '#FFFFFF'], [186, 112, 50, '#8FE3D0'],
];

export default function GlazeTheDonut(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const cap = tint(p.accent, -0.55);
  return (
    <Sticker p={p} label="Donut mascot">
      <Doodle shape={sk.ellipse(128, 158, 94, 76)} fill={p.dough} />
      <Doodle shape={sk.curve(icing(128, 144, 80), true)} />
      {SPRINKLES.map(([x, y, a, c], i) => {
        const r = (a * Math.PI) / 180;
        return <Line key={i} shape={sk.curve([[x - Math.cos(r) * 5, y - Math.sin(r) * 5], [x + Math.cos(r) * 5, y + Math.sin(r) * 5]])} ink={c} weight={p.weight * 1.3} />;
      })}
      {/* the hole is an open, impressed mouth */}
      <Doodle shape={sk.ellipse(128, 168, 20, 21)} fill={p.ink} />
      <Doodle shape={sk.ellipse(128, 179, 11, 7)} fill={tint(p.fill, -0.1)} outline={false} hatch={false} />
      {/* big eyes with a catchlight */}
      <Doodle shape={sk.ellipse(97, 134, 10, 14)} fill={p.ink} weight={p.weight * 0.5} />
      <Doodle shape={sk.ellipse(159, 134, 10, 14)} fill={p.ink} weight={p.weight * 0.5} />
      <Doodle shape={sk.circle(101, 128, 4.6)} fill="#FFFFFF" outline={false} hatch={false} />
      <Doodle shape={sk.circle(163, 128, 4.6)} fill="#FFFFFF" outline={false} hatch={false} />
      {/* mortarboard, a little crooked */}
      <Doodle shape={sk.curve([[88, 74], [128, 88], [172, 66], [174, 94], [150, 108], [116, 112], [92, 104]], true)} fill={tint(p.accent, -0.2)} ink={cap} />
      <Doodle shape={sk.poly([[52, 62], [120, 26], [208, 44], [136, 86]])} fill={p.accent} ink={cap} />
      <Line shape={sk.curve([[130, 56], [170, 58], [204, 68], [212, 92]])} ink="#FFD84D" weight={p.weight * 1.2} />
      <Doodle shape={sk.poly([[204, 92], [220, 92], [228, 126], [200, 128]])} fill="#FFD84D" ink={cap} weight={p.weight * 0.7} hatch={false} />
    </Sticker>
  );
}
