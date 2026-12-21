import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Dumbbell',
  description: 'A chunky crayon dumbbell with lift lines, for strength logs, workout tips and "new PR" posts.',
  tags: ['gym', 'strength', 'dumbbell', 'workout', 'doodle'],
};

export const schema = stickerSchema({ fill: '#5C8AFF', accent: '#FF5C8A', ink: '#1C2E7A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  sunny: { fill: '#FFE45C', accent: '#00D1A0', ink: '#6B4A00' },
  candy: { fill: '#FF8FB1', accent: '#8A7BFF', ink: '#6E0F2E' },
};

export default function Dumbbell(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Dumbbell">
      {/* Bar first so the plates sit over its ends */}
      <Doodle shape={sk.rect(66, 136, 124, 20, 8)} fill="#D9D4C7" hatch={false} />
      <Doodle shape={sk.rect(30, 92, 34, 108, 12)} />
      <Doodle shape={sk.rect(192, 92, 34, 108, 12)} />
      <Doodle shape={sk.rect(62, 108, 22, 76, 8)} fill={p.accent} />
      <Doodle shape={sk.rect(172, 108, 22, 76, 8)} fill={p.accent} />
      {/* Lift lines above */}
      <Line shape={[sk.poly([[92, 70], [100, 48]], { closed: false }), sk.poly([[128, 66], [128, 40]], { closed: false }), sk.poly([[164, 70], [156, 48]], { closed: false })]} weight={p.weight * 0.9} />
    </Sticker>
  );
}
