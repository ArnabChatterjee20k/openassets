import { z } from 'zod';
import { color } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Chore Wheel',
  description: 'A spinning chore wheel on a stand: the small app every shared house asks for first.',
  tags: ['wheel', 'chores', 'household', 'app', 'doodle'],
};

export const schema = stickerSchema({ fill: '#C8553D', accent: '#F2A541', ink: '#3B1F14' }).extend({
  third: color('Third slice').default('#7F9E87'),
  paper: color('Pale slice').default('#F6EAD9'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  midcentury: { fill: '#2C7873', accent: '#E9B44C', third: '#D96C3D', paper: '#F4E9D8', ink: '#2E2A24' },
  lilac: { fill: '#5E4AE3', accent: '#F49CBB', third: '#2EC4B6', paper: '#F3EEFB', ink: '#231942' },
};

const CX = 128, CY = 120, R = 84;
/** Pie slice i of 6, starting at the top. */
const slice = (i: number): Pt[] => {
  const a0 = -Math.PI / 2 + (i * Math.PI) / 3 + 0.2;
  return [[CX, CY], ...Array.from({ length: 7 }, (_, k): Pt => [CX + Math.cos(a0 + (k / 6) * (Math.PI / 3)) * R, CY + Math.sin(a0 + (k / 6) * (Math.PI / 3)) * R])];
};

export default function ChoreWheel(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const fills = [p.fill, p.paper, p.third, p.fill, p.paper, p.third];
  return (
    <Sticker p={p} label="Chore wheel">
      <Doodle shape={sk.poly([[106, 180], [150, 180], [176, 228], [80, 228]])} fill={tint(p.third, -0.15)} />
      <Doodle shape={sk.circle(CX, CY, R + 6)} fill={p.paper} weight={p.weight * 1.5} />
      {fills.map((f, i) => (
        <Doodle key={i} shape={sk.poly(slice(i))} fill={f} weight={p.weight * 0.6} />
      ))}
      <Doodle shape={sk.circle(CX, CY, 17)} fill={p.paper} />
      {/* Pointer, and the wheel still moving */}
      <Doodle shape={sk.poly([[100, 12], [156, 12], [128, 68]])} fill={p.accent} weight={p.weight * 1.2} />
      <Line shape={[sk.arc(CX, CY, 108, -28, 8), sk.arc(CX, CY, 108, 152, 188)]} ink={p.fill} weight={p.weight} />
    </Sticker>
  );
}
