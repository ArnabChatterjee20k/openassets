import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Pool Float',
  description: 'A striped swim ring bobbing on the water, for beach stays, weekend deals and out-of-office posts.',
  tags: ['pool', 'summer', 'swim ring', 'vacation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFF1D4', accent: '#E8794A', ink: '#5E2B18' }).extend({});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  lemon: { accent: '#F2BE55', ink: '#6B4210' },
  pool: { accent: '#3F9A92', ink: '#143F3B' },
};

const C: Pt = [128, 112];
const at = (deg: number, r: number): Pt => [C[0] + Math.cos((deg * Math.PI) / 180) * r, C[1] + Math.sin((deg * Math.PI) / 180) * r * 0.9];

/** One coloured segment of the ring between two angles. */
function wedge(from: number, to: number): Pt[] {
  const n = 6;
  const outer = Array.from({ length: n + 1 }, (_, i) => at(from + ((to - from) * i) / n, 86));
  const inner = Array.from({ length: n + 1 }, (_, i) => at(to - ((to - from) * i) / n, 38));
  return [...outer, ...inner];
}

export default function PoolFloat(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Pool float">
      <Doodle shape={sk.ellipse(C[0], C[1], 86, 78)} />
      {[-70, 20, 110, 200].map((a) => (
        <Doodle key={a} shape={sk.poly(wedge(a, a + 42), { sharp: true })} fill={p.accent} weight={p.weight * 0.6} />
      ))}
      <Doodle shape={sk.ellipse(C[0], C[1], 38, 34)} fill="#7CC4BC" />
      {/* Waves lapping the front of the ring. */}
      <Line shape={[sk.wave(34, 196, 188, 7, 4), sk.wave(66, 216, 122, 6, 3)]} ink="#2C7873" weight={p.weight * 1.1} />
    </Sticker>
  );
}
