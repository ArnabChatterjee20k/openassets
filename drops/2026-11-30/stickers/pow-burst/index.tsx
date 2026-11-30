import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Pow Burst',
  description: 'A jagged sun-yellow burst with a flamingo core and speed ticks, for "Inbox zero!" moments, prices and launch-day callouts.',
  tags: ['burst', 'pow', 'callout', 'memphis', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFC93C', accent: '#FF6F91', ink: '#6B3A1E' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  teal: { fill: '#5FD6CB', accent: '#FFC93C', ink: '#0B5A53' },
  flamingo: { fill: '#FF8FAB', accent: '#FFE08A', ink: '#7A1F3D' },
};

export default function PowBurst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Burst">
      <Doodle shape={sk.burst(128, 130, 96, 66, 11)} />
      <Doodle shape={sk.circle(128, 130, 38)} fill={p.accent} />
      <Doodle shape={sk.sparkle(128, 130, 22)} fill="#FFF6E9" hatch={false} />
      {/* Speed ticks outside the burst */}
      <Line shape={[sk.poly([[30, 54], [46, 66]], { closed: false }), sk.poly([[214, 206], [228, 218]], { closed: false }), sk.poly([[218, 48], [204, 62]], { closed: false })]} weight={p.weight * 0.9} />
    </Sticker>
  );
}
