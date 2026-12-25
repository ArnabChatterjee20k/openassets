import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Roof Guitar',
  description: 'A small-bodied acoustic guitar mid-strum, for live session and tour posts.',
  tags: ['guitar', 'acoustic', 'live', 'session', 'music', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F2A541', accent: '#C8553D', ink: '#5A2115' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  sage: { fill: '#8FB09A', accent: '#4F6D58', ink: '#2A4033' },
  cola: { fill: '#E3173E', accent: '#F5C6AA', ink: '#3F0A14' },
};

// Drawn along its own axis (u toward the headstock, v across), then turned 45°.
const A = -Math.PI / 4;
const at = (u: number, v: number): Pt => [98 + Math.cos(A) * u - Math.sin(A) * v, 156 + Math.sin(A) * u + Math.cos(A) * v];
const path = (list: Pt[]) => list.map(([u, v]) => at(u, v));

const SIDE: Pt[] = [[-66, 14], [-58, 44], [-32, 59], [-4, 52], [12, 36], [26, 34], [42, 42], [60, 36], [70, 16]];
const body: Pt[] = [...path(SIDE), ...path([...SIDE].reverse().map(([u, v]): Pt => [u, -v]))];

export default function RoofGuitar(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const hole = at(20, 0);
  return (
    <Sticker p={p} label="Acoustic guitar">
      <Doodle shape={sk.curve(body, true)} />
      <Doodle shape={sk.poly(path([[52, -9], [146, -8], [146, 8], [52, 9]]))} fill={p.accent} />
      <Doodle shape={sk.poly(path([[144, -13], [176, -16], [180, 12], [144, 13]]))} fill={p.accent} />
      <Doodle shape={sk.circle(hole[0], hole[1], 17)} fill={p.ink} hatch={false} />
      <Doodle shape={sk.poly(path([[-40, -21], [-29, -21], [-29, 21], [-40, 21]]))} fill={p.accent} />
      <Line shape={[-4, 4].map((v) => sk.curve(path([[-34, v], [50, v], [144, v]])))} weight={p.weight * 0.45} />
      {/* Strum marks. */}
      <Line shape={[sk.arc(...at(-10, 0), 86, 8, 38), sk.arc(...at(-10, 0), 104, 12, 32)]} weight={p.weight * 1.1} />
      <Line shape={[sk.arc(...at(-10, 0), 86, 232, 262)]} weight={p.weight * 1.1} />
    </Sticker>
  );
}
