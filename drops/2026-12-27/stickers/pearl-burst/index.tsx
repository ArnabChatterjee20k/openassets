import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Pearl Burst',
  description: 'A pearl throwing off light and little bubbles. Drop it beside a new feature, a yes, or a headline.',
  tags: ['wedding', 'burst', 'sparkle', 'pearl', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D9FFF5', accent: '#2EDDB4', ink: '#0B4F5E' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  coral: { fill: '#FFE3D6', accent: '#FF7A59', ink: '#7A2A18' },
  lilac: { fill: '#F3EAFF', accent: '#A78BFA', ink: '#3A2470' },
};

export default function PearlBurst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  // Ten tapered rays, long and short, with a gap round the pearl.
  const ray = (i: number): Pt[] => {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const [r0, r1, w] = i % 2 ? [60, 88, 10] : [59, 106, 14];
    const n = a + Math.PI / 2;
    const c = (r: number, k: number): Pt => [128 + Math.cos(a) * r + Math.cos(n) * k, 128 + Math.sin(a) * r + Math.sin(n) * k];
    return [c(r0, -w * 0.25), c((r0 + r1) / 2, -w * 0.75), c(r1 - 6, -w), c(r1, 0), c(r1 - 6, w), c((r0 + r1) / 2, w * 0.75), c(r0, w * 0.25)];
  };
  return (
    <Sticker p={p} label="Pearl Burst">
      <Doodle shape={sk.circle(128, 128, 44)} />
      <Doodle shape={sk.curve([[96, 140], [114, 158], [142, 158], [162, 136], [160, 152], [140, 168], [112, 166]], true)} fill={tint(p.accent, 0.35)} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(113, 110, 12, 7, -38)} fill="#FFFFFF" outline={false} hatch={false} />
      {Array.from({ length: 10 }, (_, i) => (
        <Doodle key={i} shape={sk.curve(ray(i), true)} fill={p.accent} weight={p.weight * 0.75} />
      ))}
      <Line shape={sk.circle(212, 62, 9)} weight={p.weight * 0.8} />
      <Line shape={sk.circle(46, 196, 7)} weight={p.weight * 0.8} />
    </Sticker>
  );
}
