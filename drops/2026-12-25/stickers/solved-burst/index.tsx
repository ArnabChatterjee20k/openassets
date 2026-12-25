import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Solved Burst',
  description: 'A crayon starburst with a fat tick, for solved tickets, inbox zero and "all fixed" messages.',
  tags: ['check', 'solved', 'burst', 'success', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFC93C', accent: '#00B3A4', ink: '#2B1B3D' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  pink: { fill: '#FF8FAA', accent: '#FFF6E9' },
  teal: { fill: '#3CCBBD', accent: '#FFC93C' },
};

// A tick with sawn-off ends, drawn as a filled bar.
const TICK: Pt[] = [[74, 132], [94, 110], [118, 134], [164, 78], [187, 97], [121, 178]];

export default function SolvedBurst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Solved burst">
      <Doodle shape={sk.burst(128, 128, 102, 76, 11)} />
      <Doodle shape={sk.poly(TICK)} fill={p.accent} />
    </Sticker>
  );
}
