import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Paper Plane',
  description: 'A folded paper plane looping off on holiday, for "time off" callouts and out-of-office posts.',
  tags: ['time off', 'vacation', 'plane', 'doodle', 'out of office'],
};

export const schema = stickerSchema({ fill: '#8FD0F5', accent: '#0078BF', ink: '#1F2A6B' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  pink: { fill: '#FFB3DA', accent: '#FF48B0', ink: '#6B1F4E' },
  sunny: { fill: '#FFF07A', accent: '#F2B90F', ink: '#5A4200' },
};

export default function PaperPlane(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Paper plane">
      {/* Dashed flight trail first, behind the plane */}
      <Line shape={sk.curve([[30, 222], [58, 210], [80, 188], [70, 164], [48, 170], [52, 194], [84, 200], [104, 190]])} weight={p.weight * 0.8} />
      {/* Far wing (darker), then the near wing on top */}
      <Doodle shape={sk.poly([[228, 34], [112, 140], [126, 214]])} fill={p.accent} />
      <Doodle shape={sk.poly([[228, 34], [40, 108], [112, 140]])} />
      <Doodle shape={sk.poly([[228, 34], [112, 140], [150, 168]])} fill={tint(p.fill, -0.14)} />
      {/* Speed ticks */}
      <Line shape={sk.poly([[192, 150], [222, 136]], { closed: false })} weight={p.weight * 0.8} />
      <Line shape={sk.poly([[178, 184], [208, 172]], { closed: false })} weight={p.weight * 0.8} />
    </Sticker>
  );
}
