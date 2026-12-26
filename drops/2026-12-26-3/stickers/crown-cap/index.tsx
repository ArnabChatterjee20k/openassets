import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt, type Shape } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Crown Cap',
  description: 'A crayon bottle cap with crimped teeth and a keyhole in the middle: the "sealed" stamp for finished tasks and trust pages.',
  tags: ['seal', 'bottle cap', 'keyhole', 'badge', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E3173E', accent: '#FFE8E0', ink: '#5A0F1C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.3 },
  pencil: { style: 'pencil', fill: '#D9465F' },
  'die-cut': { border: true },
  amber: { fill: '#F7B32B', accent: '#FFF3D6', ink: '#7A4A00' },
  teal: { fill: '#3FA7A0', accent: '#EAF4EF', ink: '#16302F' },
};

const cap = (cx: number, cy: number, R: number, teeth: number): Shape => ({
  pts: Array.from({ length: teeth * 6 }, (_, i): Pt => {
    const a = (i / (teeth * 6)) * Math.PI * 2;
    const r = R * (0.94 + 0.065 * Math.cos(a * teeth));
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  }),
  closed: true,
});

export default function CrownCap(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Bottle cap with a keyhole">
      <Doodle shape={cap(128, 130, 100, 15)} />
      <Doodle shape={sk.circle(128, 130, 65)} fill={p.accent} />
      <Doodle shape={sk.circle(128, 116, 19)} fill={p.ink} hatch={false} />
      <Doodle shape={sk.poly([[120, 126], [136, 126], [145, 166], [111, 166]])} fill={p.ink} hatch={false} />
      <Line shape={sk.arc(128, 130, 78, 200, 250)} ink={tint(p.fill, 0.75)} />
    </Sticker>
  );
}
