import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Starburst',
  description: 'A jagged gold starburst with a sparkle in the middle, for “new”, pricing callouts and launch posts.',
  tags: ['burst', 'callout', 'new', 'badge', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E2C27C', accent: '#F3EDE2', ink: '#5A431A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#3E2F14' },
  'die-cut': { border: true },
  noir: { fill: '#2A2826', accent: '#C9A45C', ink: '#0F0E0C' },
  coral: { fill: '#FF9A7A', accent: '#FFF1D6', ink: '#8A3220' },
};

const seg = (a: Pt, b: Pt) => sk.poly([a, b], { closed: false, sharp: false });

export default function Starburst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Starburst">
      <Doodle shape={sk.burst(128, 130, 100, 74, 13)} />
      <Doodle shape={sk.sparkle(128, 130, 50, 0.28)} fill={p.accent} hatch={false} />
      {/* Little motion ticks around the burst */}
      <Line shape={[seg([30, 34], [48, 52]), seg([228, 216], [210, 198]), seg([226, 38], [208, 56])]} weight={p.weight * 0.8} />
    </Sticker>
  );
}
