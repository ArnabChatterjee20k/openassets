import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Moon Sparkles',
  description: 'A thin moon and three sparkles. Marks the dark nights in a calendar or fills an empty corner.',
  tags: ['moon', 'sparkle', 'night', 'stars', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFE39A', accent: '#B9E35A', ink: '#24452B' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  dusk: { fill: '#FFB08A', accent: '#FFD27F', ink: '#5A2348' },
  frost: { fill: '#DCE9F2', accent: '#8FC1DC', ink: '#234358' },
};

// Outer arc of a circle, then back along a tighter one through the same two tips.
const R = 88;
const C: Pt = [112, 134];
const arc = (cx: number, cy: number, r: number, from: number, to: number, n: number): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
const MOON: Pt[] = [...arc(C[0], C[1], R, 34, 300, 22), ...arc(C[0] + R * 0.4, C[1] - R * 0.12, R * 0.74, 282, 58, 16)];

export default function MoonSparkles(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Moon and sparkles">
      <Doodle shape={sk.curve(MOON, true)} />
      <Doodle shape={sk.circle(54, 146, 8)} fill={tint(p.fill, -0.14)} outline={false} hatch={false} />
      <Doodle shape={sk.circle(76, 182, 6)} fill={tint(p.fill, -0.14)} outline={false} hatch={false} />
      <Doodle shape={sk.sparkle(172, 128, 46)} fill={p.accent} />
      <Doodle shape={sk.sparkle(204, 58, 26)} fill={p.accent} />
      <Doodle shape={sk.sparkle(208, 196, 20)} fill={p.accent} />
    </Sticker>
  );
}
