import { z } from 'zod';
import { color } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Five to Midnight',
  description: 'A twin-bell alarm clock showing five minutes to midnight, both bells going. For deadlines, reminders and last-chance posts.',
  tags: ['clock', 'alarm', 'deadline', 'timer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#B07BE0', accent: '#FFC247', ink: '#3B1466' }).extend({
  face: color('Dial').default('#FFF6EC'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#8D63B5' },
  'die-cut': { border: true },
  raspberry: { fill: '#FF6B80', accent: '#FFC247', ink: '#6E1238' },
  mint: { fill: '#7CCFB5', accent: '#FF8A7A', ink: '#144A44', face: '#F4FFF9' },
};

export default function AlarmClock(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Alarm clock at five to midnight">
      <Line shape={[sk.curve([[84, 196], [70, 220]]), sk.curve([[172, 196], [186, 220]])]} weight={p.weight * 1.9} />
      <Line shape={sk.arc(128, 48, 16, 180, 360)} weight={p.weight * 1.2} />
      <Doodle shape={sk.ellipse(74, 64, 32, 24, -38)} fill={p.accent} />
      <Doodle shape={sk.ellipse(182, 64, 32, 24, 38)} fill={p.accent} />
      <Doodle shape={sk.circle(128, 136, 76)} />
      <Doodle shape={sk.circle(128, 136, 55)} fill={p.face} hatch={false} />
      <Line shape={[sk.curve([[128, 90], [128, 97]]), sk.curve([[174, 136], [167, 136]]), sk.curve([[128, 182], [128, 175]]), sk.curve([[82, 136], [89, 136]])]} weight={p.weight * 0.8} />
      {/* Hour hand almost on twelve, minute hand on eleven. */}
      <Line shape={sk.curve([[130, 144], [128, 124], [126, 108]])} weight={p.weight * 1.6} />
      <Line shape={sk.curve([[132, 144], [118, 118], [104, 95]])} weight={p.weight * 1.25} />
      <Doodle shape={sk.circle(130, 142, 8)} fill={p.accent} hatch={false} weight={p.weight * 0.8} />
      {/* Ringing. */}
      <Line shape={[sk.curve([[34, 84], [27, 70], [30, 54]]), sk.curve([[222, 84], [229, 70], [226, 54]])]} weight={p.weight * 1.1} />
    </Sticker>
  );
}
